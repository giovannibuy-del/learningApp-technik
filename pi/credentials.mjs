import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, openSync, closeSync, appendFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const [file, input] = process.argv.slice(2);
const email = input?.trim().toLowerCase();
if (!file || !email || !/^[^\s@:]+@[^\s@:]+\.[^\s@:]+$/.test(email)) {
  console.error('Aufruf: node pi/credentials.mjs DATEI EMAIL');
  process.exit(1);
}
const path = resolve(file);
mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
const token = randomBytes(32).toString('base64url');
const hash = createHash('sha256').update(token).digest('hex');
const descriptor = openSync(path, 'a', 0o600);
try {
  appendFileSync(descriptor, JSON.stringify({ email, hash }) + '\n');
} finally {
  closeSync(descriptor);
}
console.log(token);
