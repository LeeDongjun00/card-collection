package com.cardclub.app;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.NetworkCapabilities;
import android.webkit.JavascriptInterface;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

public final class RoomServer {
    private final Context context;
    private ServerSocket server;
    private ThreadPoolExecutor workers;
    private String invite = "", hostToken = "", guestToken = "", url = "";
    private JSONObject guest, snapshot;
    private final ArrayList<JSONObject> commands = new ArrayList<>();
    private final Set<String> queuedIds = new HashSet<>();
    private long guestSeen, hostSeen;
    private int guestRevision = -1;
    private volatile boolean active = true;
    private boolean closed = true;
    private volatile Set<String> webFiles = Collections.emptySet();

    public RoomServer(Context context) { this.context = context.getApplicationContext(); }
    private Set<String> readWebFiles() throws Exception {
        JSONArray files = new JSONObject(new String(readAsset("app-assets.json"), StandardCharsets.UTF_8)).getJSONArray("web");
        Set<String> permitted = new HashSet<>();
        for (int i = 0; i < files.length(); i++) permitted.add(files.getString(i));
        return Collections.unmodifiableSet(permitted);
    }

    private byte[] readAsset(String file) throws Exception {
        try (InputStream asset = context.getAssets().open(file); ByteArrayOutputStream data = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int count;
            while ((count = asset.read(buffer)) != -1) data.write(buffer, 0, count);
            return data.toByteArray();
        }
    }
    public void setActive(boolean value) { active = value; }
    private String token() {
        byte[] bytes = new byte[18]; new SecureRandom().nextBytes(bytes);
        return android.util.Base64.encodeToString(bytes, android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP | android.util.Base64.NO_PADDING);
    }
    private JSONObject error(String text) {
        JSONObject result = new JSONObject();
        try { result.put("error", text); } catch (Exception ignored) {}
        return result;
    }
    private String address() throws Exception {
        ConnectivityManager manager = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkCapabilities caps = manager.getNetworkCapabilities(manager.getActiveNetwork());
        LinkProperties links = manager.getLinkProperties(manager.getActiveNetwork());
        if (caps != null && links != null && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) {
            for (LinkAddress link : links.getLinkAddresses()) {
                InetAddress addr = link.getAddress();
                if (addr instanceof Inet4Address && addr.isSiteLocalAddress()) return addr.getHostAddress();
            }
        }
        for (NetworkInterface iface : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if (!iface.isUp() || iface.isLoopback() || !(iface.getName().startsWith("wlan") || iface.getName().startsWith("ap") || iface.getName().startsWith("eth"))) continue;
            for (InetAddress addr : Collections.list(iface.getInetAddresses())) if (addr instanceof Inet4Address && addr.isSiteLocalAddress()) return addr.getHostAddress();
        }
        throw new IllegalStateException("두 휴대폰을 같은 Wi-Fi에 연결해 주세요.");
    }
    @JavascriptInterface
    public synchronized String open(String ignored) {
        try {
            shutdown();
            String ip = address();
            if (webFiles.isEmpty()) webFiles = readWebFiles();
            server = new ServerSocket(0, 12, InetAddress.getByName(ip));
            invite = token(); hostToken = token(); guestToken = ""; guest = null; snapshot = null;
            guestRevision = -1; guestSeen = 0; hostSeen = System.currentTimeMillis(); closed = false; active = true;
            commands.clear(); queuedIds.clear();
            url = "http://" + ip + ":" + server.getLocalPort() + "/#join/" + invite;
            workers = new ThreadPoolExecutor(2, 8, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(24));
            final ServerSocket listening = server;
            new Thread(() -> {
                while (!listening.isClosed()) {
                    try {
                        Socket socket = listening.accept();
                        try { workers.execute(() -> handle(socket)); } catch (Exception busy) { socket.close(); }
                    } catch (Exception stopped) { break; }
                }
            }, "CardClub-room").start();
            return new JSONObject().put("invite", invite).put("token", hostToken).put("url", url).put("seat", 0).toString();
        } catch (Exception e) { shutdown(); return error(e.getMessage() == null ? "방을 만들지 못했습니다." : e.getMessage()).toString(); }
    }
    @JavascriptInterface
    public synchronized String drain(String token) {
        if (!hostToken.equals(token) || closed) return error("종료된 방입니다.").toString();
        hostSeen = System.currentTimeMillis();
        try {
            JSONObject result = new JSONObject().put("guest", guest == null ? JSONObject.NULL : guest)
                .put("guestOnline", guest != null && hostSeen - guestSeen < 10000)
                .put("guestRevision", guestRevision).put("commands", new JSONArray(commands));
            commands.clear(); return result.toString();
        } catch (Exception e) { return error("연결을 확인할 수 없습니다.").toString(); }
    }
    @JavascriptInterface
    public synchronized void publish(String token, String state) {
        if (!hostToken.equals(token) || closed || state.length() > 524288) return;
        try { snapshot = new JSONObject(state); hostSeen = System.currentTimeMillis(); } catch (Exception ignored) {}
    }
    @JavascriptInterface
    public synchronized void close(String token) { if (hostToken.equals(token)) shutdown(); }
    public synchronized void shutdown() {
        closed = true;
        try { if (server != null) server.close(); } catch (Exception ignored) {}
        if (workers != null) workers.shutdownNow();
        server = null; guest = null; snapshot = null; commands.clear(); queuedIds.clear();
    }
    private synchronized JSONObject api(String path, JSONObject body) throws Exception {
        if (closed || !invite.equals(body.optString("invite"))) return error("종료되었거나 찾을 수 없는 방입니다.");
        long now = System.currentTimeMillis();
        if (path.equals("/api/join")) {
            if (guest != null) return error("이미 다른 플레이어가 참여한 방입니다.");
            JSONObject profile = body.optJSONObject("profile");
            String name = profile == null ? "플레이어" : profile.optString("name", "플레이어").trim();
            if (name.isEmpty()) name = "플레이어";
            String avatar = profile == null ? "fox" : profile.optString("avatar", "fox");
            if (!Arrays.asList("fox", "raven", "cat", "hare").contains(avatar)) avatar = "fox";
            guest = new JSONObject().put("name", name.substring(0, Math.min(16, name.length()))).put("avatar", avatar);
            guestToken = token(); guestSeen = now;
            return new JSONObject().put("invite", invite).put("token", guestToken).put("seat", 1).put("url", url);
        }
        if (guestToken.isEmpty() || !guestToken.equals(body.optString("token"))) return error("참여 권한이 없습니다. QR로 다시 참여하세요.");
        guestSeen = now;
        if (path.equals("/api/close")) { closed = true; return new JSONObject().put("closed", true); }
        if (path.equals("/api/action")) {
            if (!active || now - hostSeen > 10000) return error("방장의 연결을 기다리고 있습니다.");
            JSONObject command = body.optJSONObject("command");
            if (command == null || command.optString("id").isEmpty() || command.optString("id").length() > 80) return error("올바르지 않은 요청입니다.");
            if (commands.size() >= 16) return error("잠시 후 다시 선택해 주세요.");
            String id = command.optString("id");
            if (!queuedIds.contains(id)) {
                if (queuedIds.size() >= 256) queuedIds.clear();
                queuedIds.add(id); commands.add(command);
            }
            return new JSONObject().put("queued", true);
        }
        if (!path.equals("/api/poll")) return error("알 수 없는 요청입니다.");
        guestRevision = body.optInt("revision", -1);
        JSONObject result;
        if (snapshot == null) result = new JSONObject().put("waiting", true);
        else if (body.optBoolean("compact") && snapshot.optInt("revision", -2) == guestRevision) {
            result = new JSONObject().put("revision", guestRevision).put("unchanged", true);
        } else result = new JSONObject(snapshot.toString());
        return result.put("hostOnline", active && now - hostSeen < 10000).put("guestOnline", true);
    }
    private String line(InputStream input) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        int ch;
        while ((ch = input.read()) >= 0 && ch != '\n') { if (out.size() > 8192) throw new IllegalArgumentException(); if (ch != '\r') out.write(ch); }
        return out.toString("US-ASCII");
    }
    private void response(OutputStream output, int status, String mime, byte[] bytes) throws Exception {
        String header = "HTTP/1.1 " + status + (status == 200 ? " OK" : " Error") + "\r\nContent-Type: " + mime
            + "\r\nContent-Length: " + bytes.length + "\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\n\r\n";
        output.write(header.getBytes(StandardCharsets.US_ASCII)); output.write(bytes); output.flush();
    }
    private void handle(Socket socket) {
        try (Socket connection = socket) {
            connection.setSoTimeout(4000);
            InputStream input = connection.getInputStream(); OutputStream output = connection.getOutputStream();
            String[] request = line(input).split(" ");
            if (request.length != 3) return;
            Map<String, String> headers = new HashMap<>();
            for (int i = 0; i < 48; i++) {
                String row = line(input); if (row.isEmpty()) break;
                int colon = row.indexOf(':'); if (colon > 0) headers.put(row.substring(0, colon).toLowerCase(java.util.Locale.ROOT), row.substring(colon + 1).trim());
            }
            String path = request[1].split("\\?", 2)[0];
            if (path.startsWith("/api/")) {
                int length = Integer.parseInt(headers.getOrDefault("content-length", "0"));
                String origin = headers.get("origin");
                if (!request[0].equals("POST") || !headers.getOrDefault("content-type", "").startsWith("application/json") || length < 2 || length > 16384 || origin != null && !origin.equals("http://" + headers.get("host"))) {
                    response(output, 403, "application/json", error("허용되지 않는 요청입니다.").toString().getBytes(StandardCharsets.UTF_8)); return;
                }
                byte[] body = new byte[length]; int read = 0;
                while (read < length) { int count = input.read(body, read, length - read); if (count < 0) return; read += count; }
                JSONObject result = api(path, new JSONObject(new String(body, StandardCharsets.UTF_8)));
                response(output, result.has("error") ? 400 : 200, "application/json; charset=utf-8", result.toString().getBytes(StandardCharsets.UTF_8));
                return;
            }
            String file = path.equals("/") ? "index.html" : path.substring(1);
            if (!request[0].equals("GET") || !webFiles.contains(file)) { response(output, 404, "text/plain", new byte[0]); return; }
            byte[] bytes = readAsset("www/" + file);
            String mime = file.endsWith(".js") || file.endsWith(".mjs") ? "text/javascript; charset=utf-8" : file.endsWith(".css") ? "text/css; charset=utf-8" : file.endsWith(".webp") ? "image/webp" : "text/html; charset=utf-8";
            response(output, 200, mime, bytes);
        } catch (Exception ignored) {}
    }
}
