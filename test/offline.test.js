import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAST_IDS, clipList } from '../public/js/cast.js';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public');
const all = (dir) => fs.readdirSync(path.join(PUBLIC, dir), { recursive: true }).map((f) => `/${path.posix.join(dir, String(f).split(path.sep).join('/'))}`).filter((f) => path.extname(f));

test('everything the app needs is on the list of things to keep for airplane mode', () => {
  const FILES = eval(fs.readFileSync(path.join(PUBLIC, 'sw.js'), 'utf8').match(/const FILES = (\[[\s\S]*?\n\]);/)[1]);
  const needed = [...all('js'), ...all('fonts'), ...CAST_IDS.map((id) => `/voice/${id}.json`), '/style.css', '/manifest.webmanifest', '/plane.svg', '/icon.svg'];
  for (const f of needed) assert.ok(FILES.includes(f), `sw.js forgets ${f}`);
  for (const f of FILES) if (f !== '/') assert.ok(fs.existsSync(path.join(PUBLIC, f)), `${f} is on the list but not there`);
  assert.equal(new Set(FILES).size, FILES.length);
});

test('every recording is there, and its address changes with its sound', () => {
  for (const id of CAST_IDS) {
    const { clips } = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'voice', `${id}.json`), 'utf8'));
    for (const { file } of clipList(id)) {
      const sound = fs.readFileSync(path.join(PUBLIC, 'voice', id, `${file}.mp3`));
      assert.equal(clips[file]?.v, crypto.createHash('sha1').update(sound).digest('hex').slice(0, 8), `${id}/${file}: run node scripts/record.js ${id}`);
    }
  }
});
