// Writes one stamp for all files of the app into public/sw.js, so that browsers notice every new version. Run it before
// going online: npm run stamp. A test fails when somebody forgot.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public');
const SW = path.join(PUBLIC, 'sw.js');

/** The list in sw.js, as an array. */
export const files = () => eval(fs.readFileSync(SW, 'utf8').match(/const FILES = (\[[\s\S]*?\n\]);/)[1]);

export function stamp() {
  const h = crypto.createHash('sha1');
  h.update(fs.readFileSync(SW, 'utf8').replace(/const STAMP = '[^']*'/, ''));
  for (const f of files()) h.update(f).update(fs.readFileSync(path.join(PUBLIC, f === '/' ? 'index.html' : f)));
  return h.digest('hex').slice(0, 10);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = stamp();
  fs.writeFileSync(SW, fs.readFileSync(SW, 'utf8').replace(/const STAMP = '[^']*'/, `const STAMP = '${s}'`));
  console.log('stamped', s);
}
