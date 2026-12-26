// Does every letter reach the screen? The app is written in ten Indian languages, in hand lettered fonts, and nobody here
// can read all of them. So every line is put on a page the way the app shows it, a browser takes a picture of that page,
// and Sarvam's Document AI reads the picture back. A letter that a font cannot draw comes back wrong or not at all.
// Saaras does the same for the recordings, see record.js.
//
//   node scripts/proofread.js            all ten languages, writes docs/PROOF.md
//   node scripts/proofread.js or te      only these, prints and writes nothing
//
// Needs a key and Chrome or Chromium. CHROME says where it is, if it is somewhere unusual.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import './env.js';
import '../lib/tongues.js';
import { CAST, CAST_IDS, TONGUES, crewLines, flight } from '../public/js/cast.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY = { 'api-subscription-key': process.env.SARVAM_API_KEY || '' };
const JOBS = 'https://api.sarvam.ai/doc-ai/v1/job';
const run = promisify(execFile);
const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };

/** Everything a visitor can read in that language: the recorded lines, the answers to borrow, the crew, and the page itself. */
async function texts(tongue) {
  const { lang } = TONGUES[tongue];
  const words = (await import(`../public/js/cast/tongues/${tongue}.js`)).default;
  const own = CAST_IDS.filter((id) => CAST[id].lang === lang); // whoever speaks it anyway has no dub
  const theirs = own.flatMap((id) => [1, 2, 3].flatMap((n) => { const f = flight(id, n); return [...Object.values(f.lines), ...f.replies, ...f.replies2].map((l) => l.text); }));
  const all = [...Object.values(words).flatMap((w) => (typeof w === 'string' ? w : w?.text || '')), ...theirs, ...Object.values(crewLines(tongue)).map((l) => l.text)];
  return [...new Set(all.map((t) => t.replace(/\{\w\}/g, '7').trim()).filter((t) => /\p{L}/u.test(t)))];
}

const escape = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const sheet = (lines, lang) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><style>body{background:var(--paper);overflow:hidden}p{margin:0 0 14px;font:31px/1.5 var(--hand);color:var(--ink)}main{padding:36px 44px}</style><main lang="${lang}">${lines.map((l) => `<p>${escape(l)}</p>`).join('')}</main>`;

/** About as many lines as fit on one page. */
function pages(all) {
  const out = [[]];
  let rows = 0;
  for (const t of all) {
    const need = Math.ceil(t.length / 46) + 0.3;
    if (rows + need > 22) { out.push([]); rows = 0; }
    out.at(-1).push(t);
    rows += need;
  }
  return out;
}

async function read(png, language) {
  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(png)], { type: 'image/png' }), 'page.png');
  form.append('language', language);
  form.append('content_type', 'handwritten');
  form.append('output_format', 'md');
  const ask = async (url, o = {}) => { const r = await fetch(url, { ...o, headers: KEY, signal: AbortSignal.timeout(30_000) }); if (!r.ok) throw new Error(`Document AI ${r.status}: ${(await r.text()).slice(0, 200)}`); return r.json(); };
  const { job_id: id } = await ask(`${JOBS}/parse`, { method: 'POST', body: form });
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const { status } = await ask(`${JOBS}/${id}/status`);
    if (/failed|rejected/.test(status)) throw new Error(`Document AI: ${status}`);
    if (/completed/.test(status)) break;
  }
  const { documents } = await ask(`${JOBS}/${id}/results?format=json`);
  return documents.flatMap((d) => d.pages.flatMap((p) => p.blocks.map((b) => b.text))).join('\n');
}

const bare = (t) => t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu, '');

/** How much of a line is somewhere on the page as it was read: 1 is every letter. */
export function found(line, page) {
  const [a, b] = [bare(line), bare(page)];
  if (b.includes(a)) return 1;
  let prev = new Array(b.length + 1).fill(0); // it may begin anywhere
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return Math.max(0, 1 - Math.min(...prev) / a.length);
}

async function main(codes) {
  const asked = codes.length ? codes : Object.keys(TONGUES).filter((t) => t !== 'en');
  const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => fs.existsSync(f));
  if (!chrome || !KEY['api-subscription-key']) throw new Error('This needs a SARVAM_API_KEY and Chrome or Chromium.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'proof-'));
  const sheets = new Map();
  const server = http.createServer((req, res) => {
    const html = sheets.get(req.url);
    if (html) return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    const file = path.join(ROOT, 'public', path.normalize(req.url));
    if (!TYPES[path.extname(file)] || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] }).end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const rows = [];
  for (const tongue of asked) {
    const { lang, langName: name } = TONGUES[tongue];
    const todo = pages(await texts(tongue)).map((lines, i) => ({ lines, url: `/${tongue}/${i}`, png: path.join(dir, `${tongue}-${i}.png`) }));
    const marks = [];
    for (const p of todo) { // one browser at a time
      sheets.set(p.url, sheet(p.lines, tongue));
      await run(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1000,1360', '--virtual-time-budget=4000', `--user-data-dir=${path.join(dir, 'profile')}`, `--screenshot=${p.png}`, `http://127.0.0.1:${server.address().port}${p.url}`], { timeout: 60_000 });
    }
    const queue = [...todo];
    await Promise.all([1, 2, 3].map(async () => {
      for (let p; (p = queue.shift());) {
        const page = await read(p.png, lang).catch(() => read(p.png, lang));
        for (const line of p.lines) marks.push({ line, mark: found(line, page), page: p.url });
      }
    }));
    const right = marks.filter((m) => m.mark === 1).length;
    const nearly = marks.filter((m) => m.mark < 1 && m.mark >= 0.9).length;
    const off = marks.filter((m) => m.mark < 0.9).sort((a, b) => a.mark - b.mark);
    rows.push({ name, pages: todo.length, lines: marks.length, right, nearly, off });
    console.log(`${name}: ${marks.length} lines on ${todo.length} pages, ${right} letter for letter, ${nearly} nearly, ${off.length} to look at`);
    for (const m of off) console.log(`   ${m.mark.toFixed(2)} ${m.page} ${m.line}`);
  }
  server.close();
  console.log(`The pages are in ${dir}`);
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const codes = process.argv.slice(2);
  main(codes).then((rows) => { if (!codes.length) write(rows); }).catch((e) => { console.error(e.message); process.exitCode = 1; });
}

function write(rows) {
  const sum = (k) => rows.reduce((a, r) => a + (Array.isArray(r[k]) ? r[k].length : r[k]), 0);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  fs.writeFileSync(path.join(ROOT, 'docs', 'PROOF.md'), `# Does every letter reach the screen?

The app is written in ten Indian languages, in hand lettered fonts, and nobody here can read all of them. A font that cannot draw one conjunct would go unnoticed. So a program puts every line on a page the way the app shows it, takes a picture, and Sarvam's Document AI reads the picture back. Saaras does the same for the recordings. Made by \`node scripts/proofread.js\` on ${today}.

**${sum('right')} of ${sum('lines')} lines came back letter for letter, and ${sum('nearly')} more with nine letters of ten or better.**

| Language | Pages | Lines | Letter for letter | Nearly | To look at |
|---|---|---|---|---|---|
${rows.map((r) => `| ${r.name} | ${r.pages} | ${r.lines} | ${r.right} | ${r.nearly} | ${r.off.length} |`).join('\n')}
`);
}
