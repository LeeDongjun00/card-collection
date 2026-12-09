import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { RoomHub, lanAddresses } from './room-server.mjs';
import { WEB_FILES } from './scripts/app-assets.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const port = Number(process.env.PORT || 5174), hub = new RoomHub({ port });
const publicFiles = new Set(WEB_FILES);
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname.startsWith('/api/')) {
      if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json') || req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) { res.writeHead(403).end(); return; }
      let raw = '';
      for await (const chunk of req) { raw += chunk; if (raw.length > 16384) { res.writeHead(413).end(); return; } }
      try {
        const result = hub.request(pathname, JSON.parse(raw), req.headers.host || 'localhost');
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(result));
      } catch (e) { res.writeHead(400, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ error: e.message })); }
      return;
    }
    if (req.method !== 'GET' || !publicFiles.has(pathname === '/' ? 'index.html' : pathname.slice(1))) { res.writeHead(404).end('Not found'); return; }
    const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!target.startsWith(root + path.sep) || !types[path.extname(target)] || pathname.split('/').some(part => part.startsWith('.'))) {
      res.writeHead(404).end('Not found');
      return;
    }
    const content = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[path.extname(target)], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end('Not found');
  }
});
server.requestTimeout = 8000;
server.listen(port, '0.0.0.0', () => console.log(`Card Club: http://127.0.0.1:${port}\nLAN: ${lanAddresses().map(ip => `http://${ip}:${port}`).join(', ')}`));
