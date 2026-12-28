// Makes the key with which your copy may ring while the page is closed, see lib/bell.js. Put the line that it prints into .env, and on Vercel into the environment variables.
// With another key nobody can be rung any more until they have opened the page again.
import crypto from 'node:crypto';

console.log(`BELL_KEY=${crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }).d}`);
