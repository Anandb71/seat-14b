// Runs the whole app locally: static files from public/ and the same handlers Vercel runs from api/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import './scripts/env.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 1414;
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).headers[0].headers; // the same security headers as in production
const HOST = process.env.HOST || '127.0.0.1'; // set HOST=0.0.0.0 to try it on a phone on the same Wi Fi
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };

export const server = http.createServer(async (req, res) => {
  for (const { key, value } of RULES) res.setHeader(key, value);
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname);
  } catch {
    return res.writeHead(400).end('Bad address'); // a stray % must not take the plane down
  }
  const api = pathname.match(/^\/api\/([a-z]+)$/);
  if (api) {
    const file = path.join(ROOT, 'api', `${api[1]}.js`);
    if (!fs.existsSync(file)) return res.writeHead(404).end('No such route');
    try {
      req.direct = true; // nobody stands between us and the visitor, see guard.js
      return await (await import(pathToFileURL(file))).default(req, res);
    } catch (e) {
      console.error(e);
      return res.headersSent ? res.end() : res.writeHead(500).end('Something broke on our side');
    }
  }
  if (pathname === '/film') pathname = '/film/'; // the way Vercel does it
  const file = path.normalize(path.join(PUBLIC, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  const { size } = fs.statSync(file), [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '') || []; // whoever jumps ahead in the film asks for the rest of it
  const some = Number(from) < size && Number(from) <= Number(to || size), start = some ? Number(from) : 0, end = some && to ? Math.min(Number(to), size - 1) : size - 1;
  res.writeHead(some ? 206 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, ...(some && { 'Content-Range': `bytes ${start}-${end}/${size}` }) });
  if (!size || req.method === 'HEAD') return res.end();
  fs.createReadStream(file, { start, end }).pipe(res);
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => {
    console.log(`Seat 14B is boarding at http://localhost:${PORT}`);
    if (!process.env.SARVAM_API_KEY) console.log('No SARVAM_API_KEY yet: the flight works, but typed and spoken replies will use recorded answers. See .env.example.');
  });
}
