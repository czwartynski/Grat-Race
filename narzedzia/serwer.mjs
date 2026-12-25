// Prosty serwer plików do testów: node narzedzia/serwer.mjs 8080
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KAT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +process.argv[2] || 8080;
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg' };
http.createServer((q, r) => {
  let p = path.normalize(path.join(KAT, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(KAT)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end('404'); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
}).listen(port, () => console.log('http://localhost:' + port));
