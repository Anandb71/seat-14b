// Runs the whole app locally: static files from public/ and the same handlers Vercel runs from api/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import './scripts/env.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 1414;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };

export const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://local');
  const api = pathname.match(/^\/api\/([a-z]+)$/);
  if (api) {
    const file = path.join(ROOT, 'api', `${api[1]}.js`);
    if (!fs.existsSync(file)) return res.writeHead(404).end('No such route');
    return (await import(pathToFileURL(file))).default(req, res);
  }
  const file = path.normalize(path.join(PUBLIC, decodeURIComponent(pathname.endsWith('/') ? `${pathname}index.html` : pathname)));
  if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, () => {
    console.log(`Seat 14B is boarding at http://localhost:${PORT}`);
    if (!process.env.SARVAM_API_KEY) console.log('No SARVAM_API_KEY yet: the flight works, but typed and spoken replies will use recorded answers. See .env.example.');
  });
}
