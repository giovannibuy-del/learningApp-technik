import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, open, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

const maxBytes = 95_000_000;
const mimeTypes = { mp4: 'video/mp4', webm: 'video/webm' };
const filePattern = /^[a-f0-9-]{36}\.(mp4|webm)$/;
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };

function reply(response, status, data, extra) {
  response.writeHead(status, { ...headers, 'Content-Type': 'application/json; charset=utf-8', ...extra });
  response.end(JSON.stringify(data));
}

function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value || '');
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

export function createLessonMedia(directory) {
  function pathFor(id) {
    return filePattern.test(id) ? join(directory, id) : null;
  }

  async function exists(id) {
    const path = pathFor(id);
    if (!path) return false;
    try { return (await stat(path)).isFile(); }
    catch (error) {
      if (error.code === 'ENOENT') return false;
      throw error;
    }
  }

  async function upload(request, response, url) {
    if (request.headers.origin !== url.origin) return reply(response, 403, { error: 'Ungültiger Ursprung.' });
    const extension = Object.keys(mimeTypes).find(key => mimeTypes[key] === request.headers['content-type']);
    if (!extension) return reply(response, 415, { error: 'Wähle eine MP4- oder WebM-Datei.' });
    const field = request.headers['content-length'];
    const length = field === undefined ? null : Number(field);
    if (length !== null && (!Number.isSafeInteger(length) || length < 12 || length > maxBytes)) {
      return reply(response, 413, { error: 'Die Videodatei muss zwischen 12 Byte und 95 MB gross sein.' }, { Connection: 'close' });
    }

    await mkdir(directory, { recursive: true, mode: 0o700 });
    const id = randomUUID() + '.' + extension;
    const destination = pathFor(id);
    const temporary = destination + '.part';
    let file;
    try {
      file = await open(temporary, 'wx+', 0o600);
      let size = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > (length ?? maxBytes)) return reply(response, 413, { error: 'Die Videodatei ist zu gross.' }, { Connection: 'close' });
        for (let written = 0; written < chunk.length;) {
          const { bytesWritten } = await file.write(chunk, written, chunk.length - written);
          written += bytesWritten;
        }
      }
      if (size < 12 || (length !== null && size !== length)) return reply(response, 400, { error: 'Der Upload ist unvollständig.' });
      const signature = Buffer.alloc(12);
      await file.read(signature, 0, signature.length, 0);
      const valid = extension === 'mp4' ? signature.toString('ascii', 4, 8) === 'ftyp'
        : signature.readUInt32BE(0) === 0x1a45dfa3;
      if (!valid) return reply(response, 415, { error: 'Der Dateiinhalt passt nicht zum Videoformat.' });
      await file.close();
      file = null;
      await rename(temporary, destination);
      reply(response, 201, { id });
    } finally {
      if (file) await file.close();
      await rm(temporary, { force: true });
    }
  }

  async function play(request, response, id) {
    const path = pathFor(id);
    if (!path || !await exists(id)) return reply(response, 404, { error: 'Video nicht gefunden.' });
    const { size } = await stat(path);
    const base = { ...headers, 'Accept-Ranges': 'bytes', 'Content-Type': mimeTypes[id.split('.').at(-1)] };
    const range = request.headers.range ? byteRange(request.headers.range, size) : null;
    if (request.headers.range && !range) {
      response.writeHead(416, { ...base, 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    if (range) {
      base['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
      base['Content-Length'] = range.end - range.start + 1;
    } else base['Content-Length'] = size;
    response.writeHead(range ? 206 : 200, base);
    if (request.method === 'HEAD') return response.end();
    try { await pipeline(createReadStream(path, range || {}), response); }
    catch (error) { if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error; }
  }

  return { upload, play, exists };
}
