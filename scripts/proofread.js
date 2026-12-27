// Does every letter reach the screen? The app is written in ten Indian languages, in hand lettered fonts, and nobody here
// can read all of them. So every line is put on a page the way the app shows it, a browser takes a picture of that page,
// and Sarvam's Document AI reads the picture back. A letter that a font cannot draw comes back wrong or not at all.
// Saaras does the same for the recordings, see record.js.
//
//   node scripts/proofread.js            all ten languages, writes docs/PROOF.md
//   node scripts/proofread.js or te      only these, prints and writes nothing
//
// Needs a key and Chrome or Chromium. CHROME says where it is, if it is somewhere unusual.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './env.js';
import '../lib/tongues.js';
import { CAST, CAST_IDS, TONGUES, crewLines, flight } from '../public/js/cast.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY = { 'api-subscription-key': process.env.SARVAM_API_KEY || '' };
const JOBS = 'https://api.sarvam.ai/doc-ai/v1/job';
const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };

/** Everything a visitor can read in that language: the recorded lines, the answers to borrow, the crew, and the page itself. */
async function texts(tongue) {
  const { lang } = TONGUES[tongue];
  const words = (await import(`../public/js/cast/tongues/${tongue}.js`)).default;
  const own = CAST_IDS.filter((id) => CAST[id].lang === lang); // whoever speaks it anyway has no dub
  const theirs = own.flatMap((id) => [1, 2, 3].flatMap((n) => { const f = flight(id, n); return [...Object.values(f.lines), ...f.replies, ...f.replies2, ...f.repliesDid, ...f.repliesNext].map((l) => l.text); }));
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

/** One browser that takes a picture of page after page. Node speaks to it directly, so this needs no package either. */
async function camera(chrome, profile) {
  const it = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--password-store=basic', '--remote-debugging-port=0', '--window-size=1000,1360', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  const port = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(port); i++) await new Promise((r) => setTimeout(r, 200));
  const base = `http://127.0.0.1:${fs.readFileSync(port, 'utf8').split('\n')[0]}`;
  const tab = (await (await fetch(`${base}/json`)).json()).find((t) => t.type === 'page');
  const line = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok, no) => { line.onopen = ok; line.onerror = no; });
  const open = new Map();
  let n = 0, loaded = () => {};
  line.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === 'Page.loadEventFired') loaded();
    if (!m.id) return;
    const { ok, no } = open.get(m.id);
    open.delete(m.id);
    if (m.error) no(new Error(m.error.message)); else ok(m.result);
  };
  const tell = (method, params = {}) => new Promise((ok, no) => { open.set(++n, { ok, no }); line.send(JSON.stringify({ id: n, method, params })); setTimeout(no, 20_000, new Error(`the browser is stuck at ${method}`)).unref(); });
  await tell('Page.enable');
  await tell('Emulation.setDeviceMetricsOverride', { width: 1000, height: 1360, deviceScaleFactor: 1, mobile: false });
  return {
    async shoot(url, file) {
      const there = new Promise((ok) => { loaded = ok; setTimeout(ok, 15_000).unref(); }); // once in a thousand pages that message gets lost, and the page is there all the same
      await tell('Page.navigate', { url });
      await there;
      // the page is there, now every font that its letters need
      await tell('Runtime.evaluate', { awaitPromise: true, expression: `document.fonts.load(getComputedStyle(document.querySelector('p')).font, document.body.textContent).then(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(1)))))` });
      const { data } = await tell('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
    },
    close() { line.close(); it.kill(); },
  };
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

/** How much of a line is somewhere on the page as it was read (1 is every letter), and which letters were read as something else. */
export function found(line, page) {
  const [a, b] = [bare(line), bare(page)];
  if (b.includes(a)) return { mark: 1, other: [] };
  const rows = [new Array(b.length + 1).fill(0)]; // it may begin anywhere
  for (let i = 1; i <= a.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= b.length; j++) rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  const best = Math.min(...rows.at(-1));
  const other = [];
  for (let i = a.length, j = rows.at(-1).indexOf(best); i > 0;) { // the way back
    if (j > 0 && rows[i][j] === rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] !== b[j - 1]) other.push([a[i - 1], b[j - 1]]); i--; j--; }
    else if (rows[i][j] === rows[i - 1][j] + 1) other.push([a[--i], '']);
    else other.push(['', b[--j]]);
  }
  return { mark: Math.max(0, 1 - best / a.length), other };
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
  const eye = await camera(chrome, path.join(dir, 'profile'));
  const rows = [];
  for (const tongue of asked) {
    const { lang, langName: name } = TONGUES[tongue];
    const todo = pages(await texts(tongue)).map((lines, i) => ({ lines, url: `/${tongue}/${i}`, png: path.join(dir, `${tongue}-${i}.png`) }));
    const marks = [];
    for (const p of todo) {
      sheets.set(p.url, sheet(p.lines, tongue));
      await eye.shoot(`http://127.0.0.1:${server.address().port}${p.url}`, p.png);
    }
    const queue = [...todo];
    await Promise.all([1, 2, 3].map(async () => {
      for (let p; (p = queue.shift());) {
        const page = await read(p.png, lang).catch(() => read(p.png, lang));
        fs.writeFileSync(p.png.replace('.png', '.txt'), page);
        for (const line of p.lines) marks.push({ line, ...found(line, page), page: p.url });
      }
    }));
    const right = marks.filter((m) => m.mark === 1).length;
    const nearly = marks.filter((m) => m.mark < 1 && m.mark >= 0.9).length;
    const off = marks.filter((m) => m.mark < 0.9).sort((a, b) => a.mark - b.mark);
    rows.push({ name, pages: todo.length, lines: marks.length, right, nearly, off });
    console.log(`${name}: ${marks.length} lines on ${todo.length} pages, ${right} letter for letter, ${nearly} nearly, ${off.length} to look at`);
    for (const m of off) console.log(`   ${m.mark.toFixed(2)} ${m.page} ${m.line}`);
    const pairs = new Map();
    for (const m of marks) for (const [a, b] of m.other) { const k = `${a || 'nothing'} as ${b || 'nothing'}`; pairs.set(k, [...(pairs.get(k) || []), m]); }
    for (const [k, m] of [...pairs].sort((a, b) => b[1].length - a[1].length).slice(0, 6)) if (m.length > 1) console.log(`   ${m.length} times ${k}, like in ${m[0].page} ${m[0].line}`);
  }
  eye.close();
  server.close();
  console.log(`The pages are in ${dir}`);
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const codes = process.argv.slice(2);
  main(codes).then((rows) => { if (!codes.length) write(rows); }).catch((e) => { console.error(e.message); process.exit(1); });
}

function write(rows) {
  const sum = (k) => rows.reduce((a, r) => a + (Array.isArray(r[k]) ? r[k].length : r[k]), 0);
  const page = path.join(ROOT, 'docs', 'PROOF.md');
  const kept = fs.existsSync(page) ? (fs.readFileSync(page, 'utf8').match(/\n## What it read differently[\s\S]*/) || [''])[0] : ''; // written by hand
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  fs.writeFileSync(page, `# Does every letter reach the screen?

The app is written in ten Indian languages, in hand lettered fonts, and nobody here can read all of them. A font that cannot draw one conjunct would go unnoticed. So a program puts every line on a page the way the app shows it, takes a picture, and Sarvam's Document AI reads the picture back. Saaras does the same for the recordings. Made by \`node scripts/proofread.js\` on ${today}. A page costs half a rupee, so the whole round is about ${Math.round(sum('pages') / 2)} rupees.

**${sum('right').toLocaleString('en-IN')} of ${sum('lines').toLocaleString('en-IN')} lines came back letter for letter, and ${sum('nearly')} more with nine letters of ten or better.**

| Language | Pages | Lines | Letter for letter | Nearly | To look at |
|---|---|---|---|---|---|
${rows.map((r) => `| ${r.name} | ${r.pages} | ${r.lines} | ${r.right} | ${r.nearly} | ${r.off.length} |`).join('\n')}
${kept}`);
}
