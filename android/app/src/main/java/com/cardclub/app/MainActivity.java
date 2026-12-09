package com.cardclub.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private WebView webView;
    private RoomServer roomServer;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(24, 24, 26));
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.rgb(21, 21, 23));
        getWindow().getDecorView().setSystemUiVisibility(0);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else {
                view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            }
            return insets.consumeSystemWindowInsets();
        });
        webView = new WebView(this);
        roomServer = new RoomServer(this);
        webView.addJavascriptInterface(roomServer, "CardRoom");
        webView.setBackgroundColor(Color.rgb(24, 24, 26));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setGeolocationEnabled(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        webView.setWebViewClient(new LocalClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    Log.e("CardClub", message.sourceId() + ":" + message.lineNumber() + " " + message.message());
                }
                return true;
            }
        });
        root.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        root.requestApplyInsets();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::onBackPressed);
        }
        if (state == null || webView.restoreState(state) == null) webView.loadUrl(HOME);
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript("(() => { const dialog = document.querySelector('dialog[open]');"
            + "if (dialog) { dialog.close(); return true; }"
            + "if (location.hash && location.hash !== '#library') { location.hash = 'library'; return true; }"
            + "return false; })()", handled -> { if (!"true".equals(handled)) finish(); });
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        webView.saveState(state);
        super.onSaveInstanceState(state);
    }

    @Override
    protected void onPause() {
        roomServer.setActive(false);
        webView.evaluateJavascript("window.dispatchEvent(new Event('cardclub:pause'))", null);
        webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        if (roomServer != null) roomServer.setActive(true);
    }

    @Override
    protected void onDestroy() {
        roomServer.shutdown();
        webView.destroy();
        super.onDestroy();
    }

    private final class LocalClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String resource = uri.getPath();
            if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost()) || uri.getPort() != -1
                || resource == null || resource.contains("..") || resource.contains("\\")
                || !"GET".equals(request.getMethod())) return emptyResponse();
            if ("/".equals(resource)) resource = "/index.html";
            String mime = resource.endsWith(".js") || resource.endsWith(".mjs") ? "text/javascript"
                : resource.endsWith(".css") ? "text/css"
                : resource.endsWith(".svg") ? "image/svg+xml"
                : resource.endsWith(".webp") ? "image/webp"
                : resource.endsWith(".png") ? "image/png" : "text/html";
            try {
                return new WebResourceResponse(mime, "UTF-8", 200, "OK",
                    Collections.singletonMap("Cache-Control", "no-cache"), getAssets().open("www" + resource));
            } catch (IOException error) {
                return emptyResponse();
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if ("https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1) return false;
            if (request.isForMainFrame() && request.hasGesture()
                && ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme()))) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (android.content.ActivityNotFoundException error) {
                    Toast.makeText(MainActivity.this, "브라우저를 열 수 없습니다.", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }

        private WebResourceResponse emptyResponse() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }
}
