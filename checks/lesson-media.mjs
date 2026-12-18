import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Readable, Writable } from 'node:stream';
import { createLessonMedia } from '../pi/lesson-media.mjs';

const directory = await mkdtemp(join(tmpdir(), 'lumio-video-'));
const media = createLessonMedia(directory);
const url = new URL('https://lumio.test/api/media');
const fixture = Buffer.concat([Buffer.from([0,0,0,24]),Buffer.from('ftypisom-clip')]);
function request(body, headers = {}, method = 'POST') {
  const stream = Readable.from(body ? [body] : []);
  stream.method = method;
  stream.headers = headers;
  return stream;
}

function response() {
  const chunks = [];
  const stream = new Writable({ write(chunk, encoding, done) { chunks.push(chunk); done(); } });
  stream.writeHead = (status, headers) => Object.assign(stream, { status, headers });
  stream.bytes = () => Buffer.concat(chunks);
  return stream;
}

try {
  const metadata = { origin: url.origin, 'content-type': 'video/mp4', 'content-length': String(fixture.length) };
  const denied = response();
  await media.upload(request(fixture, { ...metadata, origin: 'https://other.test' }), denied, url);
  assert.equal(denied.status, 403);
  const invalid = response();
  await media.upload(request(Buffer.alloc(fixture.length), metadata), invalid, url);
  assert.equal(invalid.status, 415);
  assert.deepEqual(await readdir(directory), []);
  const tooLarge = response();
  await media.upload(request(fixture, { ...metadata, 'content-length': '95000001' }), tooLarge, url);
  assert.equal(tooLarge.status, 413);
  const saved = response();
  await media.upload(request(fixture, metadata), saved, url);
  assert.equal(saved.status, 201);
  const { id } = JSON.parse(saved.bytes());
  assert(await media.exists(id));
  assert.equal(await media.exists('../' + id), false);
  for (const [range, expected] of [['bytes=0-3', fixture.subarray(0,4)],['bytes=-4',fixture.subarray(-4)]]) {
    const part = response();
    await media.play(request(null, { range }, 'GET'), part, id);
    assert.equal(part.status, 206);
    assert.deepEqual(part.bytes(), expected);
  }
  const invalidRange = response();
  await media.play(request(null, { range: 'bytes=999-' }, 'GET'), invalidRange, id);
  assert.equal(invalidRange.status, 416);
  const head = response();
  await media.play(request(null, {}, 'HEAD'), head, id);
  assert.equal(head.status, 200);
  assert.equal(head.headers['Content-Length'], fixture.length);
  assert.equal(head.bytes().length, 0);
  const gif = await readFile(new URL('../dist/assets/milo-quiz/neutral-02-augenbrauen.gif', import.meta.url));
  const animation = response();
  await media.upload(request(gif, {origin:url.origin,'content-type':'image/gif'}), animation, url);
  assert.equal(animation.status, 201);
  const animationId = JSON.parse(animation.bytes()).id;
  assert.match(animationId, /\.gif$/);
  const imageResponse = response();
  await media.play(request(null, {}, 'HEAD'), imageResponse, animationId);
  assert.equal(imageResponse.headers['Content-Type'], 'image/gif');

  for (const [type,contents,extension] of [
    ['application/pdf','%PDF-1.7\n%%EOF','pdf'],
    ['audio/mpeg','ID3fake-audio','mp3']
  ]) {
    const asset = response();
    await media.upload(request(Buffer.from(contents), {origin:url.origin,'content-type':type}), asset, url);
    assert.equal(asset.status,201);
    const {id}=JSON.parse(asset.bytes());
    assert(id.endsWith('.'+extension));
    const downloaded=response();
    await media.play(request(null,{},'GET'),downloaded,id);
    assert.equal(downloaded.headers['Content-Type'],type);
    assert.equal(downloaded.bytes().toString(),contents);
    if(extension==='pdf')assert.match(downloaded.headers['Content-Disposition'],/^attachment/);
  }

} finally {
  await rm(directory, { recursive:true, force:true });
}
console.log('PASS: Videoformat, Uploadgrösse, Ursprungsprüfung und Wiedergabe mit Byte-Bereichen.');
