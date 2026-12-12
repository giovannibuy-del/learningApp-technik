import { createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:https';
import { dirname, join } from 'node:path';
import { createLessonMedia } from './lesson-media.mjs';
import { createServer as createLoopbackServer } from 'node:http';
import { createCodeMailer } from './code-mailer.mjs';
import { createStudentLogin } from './student-login.mjs';
import { accessAccount, createAccessVerifier, validEmail } from './cloudflare-access.mjs';
import { DatabaseSync } from 'node:sqlite';
import worker from './build/index.js';
import { htmlPractice } from './html-practice.mjs';
import { cssPractice } from './css-practice.mjs';
import { installCssPractice, installHtmlPractice } from './install-html-practice.mjs';

const { OWNER_EMAIL, LUMIO_CREDENTIALS, LUMIO_DB, LUMIO_CERT, LUMIO_KEY, LUMIO_ORIGIN } = process.env;
if (![OWNER_EMAIL, LUMIO_CREDENTIALS, LUMIO_DB, LUMIO_CERT, LUMIO_KEY, LUMIO_ORIGIN].every(Boolean)) {
  throw new Error('Eigentümer, Zugangsdaten, Datenbank, Zertifikat, Schlüssel und HTTPS-Origin konfigurieren.');
}
const origin = new URL(LUMIO_ORIGIN);
if (origin.protocol !== 'https:' || origin.origin !== LUMIO_ORIGIN) throw new Error('LUMIO_ORIGIN muss ein HTTPS-Origin sein.');
const { LUMIO_ACCESS_ORIGIN, LUMIO_ACCESS_ISSUER, LUMIO_ACCESS_AUD,
  LUMIO_ACCESS_OWNER_EMAIL, LUMIO_ACCESS_PORT } = process.env;
const accessEnabled = [LUMIO_ACCESS_ORIGIN, LUMIO_ACCESS_ISSUER, LUMIO_ACCESS_AUD,
  LUMIO_ACCESS_OWNER_EMAIL, LUMIO_ACCESS_PORT].some(value => value !== undefined);
let accessOrigin, accessPort, verifyAccess;
if (accessEnabled) {
  accessOrigin = new URL(LUMIO_ACCESS_ORIGIN);
  accessPort = Number(LUMIO_ACCESS_PORT || 8080);
  if (accessOrigin.protocol !== 'https:' || accessOrigin.origin !== LUMIO_ACCESS_ORIGIN
    || accessOrigin.port || !validEmail(LUMIO_ACCESS_OWNER_EMAIL)
    || !Number.isInteger(accessPort) || accessPort < 1024 || accessPort > 65535) {
    throw new Error('Cloudflare-Access-Adresse, lokaler Port oder Admin-E-Mail ist ungültig.');
  }
  verifyAccess = createAccessVerifier({issuer: LUMIO_ACCESS_ISSUER, audience: LUMIO_ACCESS_AUD});
}
const accessOwner = LUMIO_ACCESS_OWNER_EMAIL?.toLowerCase();
const localOwner = OWNER_EMAIL.toLowerCase();
const studentBase = process.env.LUMIO_STUDENT_ORIGIN;
const studentOrigin = studentBase ? new URL(studentBase) : null;
const studentPort = Number(process.env.LUMIO_STUDENT_PORT || 8081);
if (studentOrigin && (studentOrigin.origin!==studentBase || studentOrigin.protocol!=='https:'
  || studentOrigin.port || !Number.isInteger(studentPort) || studentPort<1024 || studentPort>65535)) {
  throw new Error('Lumio-Kursadresse oder lokaler Port ist ungültig.');
}
process.umask(0o077);

const credentials = new Map();
for (const line of readFileSync(LUMIO_CREDENTIALS, 'utf8').split('\n').filter(Boolean)) {
  const { email, hash } = JSON.parse(line);
  if (typeof email !== 'string' || !/^[a-f0-9]{64}$/.test(hash)) throw new Error('Ungültiger Zugangseintrag.');
  credentials.set(email, Buffer.from(hash, 'hex'));
}
if (!credentials.has(OWNER_EMAIL.toLowerCase())) throw new Error('Der lokale Eigentümerzugang fehlt.');

const sqlite = new DatabaseSync(LUMIO_DB, { enableForeignKeyConstraints: true });
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000');
const migrations = new URL('../migrations/', import.meta.url);
sqlite.exec('CREATE TABLE IF NOT EXISTS pi_migrations (name TEXT PRIMARY KEY)');
const applied = sqlite.prepare('SELECT 1 FROM pi_migrations WHERE name = ?');
for (const name of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
  if (applied.get(name)) continue;
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    sqlite.exec(readFileSync(new URL(name, migrations), 'utf8'));
    sqlite.prepare('INSERT INTO pi_migrations VALUES (?)').run(name);
    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}

installHtmlPractice(sqlite, htmlPractice);
installCssPractice(sqlite, cssPractice);
const studentLogin = createStudentLogin(sqlite, studentOrigin??origin, studentOrigin?createCodeMailer(process.env,studentOrigin):undefined);

const studentCodes = Boolean(studentOrigin) && Boolean(sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='student_codes'").get());

function prepare(sql, parameters = []) {
  const statement = sqlite.prepare(sql);
  return {
    bind: (...values) => prepare(sql, values),
    first: () => statement.get(...parameters) ?? null,
    all: () => ({ results: statement.all(...parameters) }),
    run: () => ({ meta: { changes: statement.run(...parameters).changes } })
  };
}
const DB = {
  prepare,
  batch(statements) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => statement.run());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  }
};

function authenticatedEmail(authorization) {
  const match = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(authorization ?? '');
  if (!match) return null;
  const pair = Buffer.from(match[1], 'base64').toString('utf8');
  const separator = pair.indexOf(':');
  if (separator < 1) return null;
  const email = pair.slice(0, separator).toLowerCase();
  const expected = credentials.get(email);
  const actual = createHash('sha256').update(pair.slice(separator + 1)).digest();
  return expected && timingSafeEqual(actual, expected) ? email : null;
}

const media = createLessonMedia(join(dirname(LUMIO_DB), 'videos'));
const maxBody = 8_000_000;
let queue = Promise.resolve();
function handler(requestOrigin, mode) {
 return async (incoming, outgoing) => {
  try {
    const target = incoming.url;
    if (incoming.headers.host !== requestOrigin.host || !target?.startsWith('/') || new URL(target, requestOrigin).origin !== requestOrigin.origin) {
      outgoing.writeHead(400).end();
      return;
    }
    const url = new URL(target, requestOrigin);
    if (mode==='student' && await studentLogin.login(incoming,outgoing,url)) return;
    const email = mode==='student' ? studentLogin.authenticate(incoming,outgoing,url) : mode==='cloudflare'
      ? accessAccount(await verifyAccess(incoming.headers['cf-access-jwt-assertion']), accessOwner, localOwner)
      : authenticatedEmail(incoming.headers.authorization);
    if (!email && mode==='student') return;
    if (!email) {
      outgoing.writeHead(401, {
        ...(mode==='cloudflare' ? {} : {'WWW-Authenticate': 'Basic realm="Lumio Technik", charset="UTF-8"'}),
        'Cache-Control': 'no-store',
        'Content-Type': 'text/plain; charset=utf-8'
      }).end(mode==='cloudflare' ? 'Eine gültige Cloudflare-Access-Anmeldung ist erforderlich.' : 'Bitte mit deinem lokalen Lumio-Zugang anmelden.');
      return;
    }

    const headers = new Headers({
      'oai-authenticated-user-id': 'pi:' + email,
      'oai-authenticated-user-email': email
    });
    for (const name of ['origin', 'content-type']) {
      if (incoming.headers[name]) headers.set(name, incoming.headers[name]);
    }
    const method = incoming.method;
    const env = { DB, OWNER_EMAIL, LOCAL_LOGIN: true, LOGIN_MODE: mode, STUDENT_CODES: studentCodes, mediaExists: media.exists };
    if (url.pathname === '/api/media' || url.pathname.startsWith('/api/media/')) {
      const id = url.pathname.slice('/api/media/'.length);
      const isUpload = method === 'POST' && url.pathname === '/api/media';
      const isPlayback = ['GET', 'HEAD'].includes(method) && id && url.pathname.startsWith('/api/media/');
      if (!isUpload && !isPlayback) return outgoing.writeHead(404).end();
      const accessUrl = new URL('/api/media-access', url);
      if (isPlayback) accessUrl.searchParams.set('id', id);
      const access = await worker.fetch(new Request(accessUrl, { headers }), env);
      if (!access.ok) {
        outgoing.writeHead(access.status, Object.fromEntries(access.headers));
        return outgoing.end(method === 'HEAD' ? undefined : await access.text());
      }
      if (isUpload) return await media.upload(incoming, outgoing, url);
      return await media.play(incoming, outgoing, id);
    }
    let body;
    if (method !== 'GET' && method !== 'HEAD') {
      const chunks = [];
      let size = 0;
      for await (const chunk of incoming.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > maxBody) {
          outgoing.writeHead(413, { Connection: 'close' }).end('Die Daten sind zu gross.');
          return;
        }
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    }
    const request = new Request(url, { method, headers, body });
    const responseTask = queue.then(() => worker.fetch(request, env));
    queue = responseTask.catch(() => {});
    const response = await responseTask;
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(response.body ? Buffer.from(await response.arrayBuffer()) : undefined);
  } catch (error) {
    console.error('Lumio-Anfrage fehlgeschlagen:', error.message);
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end();
  }
 };
}
const server = createServer({
  cert: readFileSync(LUMIO_CERT), key: readFileSync(LUMIO_KEY), requestTimeout: 180_000,
}, handler(origin, 'local'));
server.listen(Number(origin.port || 443), process.env.LUMIO_BIND || '127.0.0.1', () => {
  console.log('Lumio Technik ist erreichbar unter ' + origin.origin);
});

if (accessEnabled) {
  createLoopbackServer({requestTimeout: 180_000}, handler(accessOrigin, 'cloudflare'))
    .listen(accessPort, '127.0.0.1', () => {
      console.log('Cloudflare-Tunnel-Origin lauscht auf 127.0.0.1:' + accessPort);
    });
}

if (studentOrigin) {
  createLoopbackServer({requestTimeout: 180_000}, handler(studentOrigin, 'student'))
    .listen(studentPort, '127.0.0.1', () => {
      console.log('Lumio-Kurszugang lauscht auf 127.0.0.1:' + studentPort);
    });
}
