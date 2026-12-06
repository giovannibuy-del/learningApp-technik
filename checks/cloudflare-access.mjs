import assert from 'node:assert/strict';
import {generateKeyPairSync, sign} from 'node:crypto';
import {accessAccount, createAccessVerifier} from '../pi/cloudflare-access.mjs';

const issuer = 'https://lumio-test.cloudflareaccess.com';
const audience = 'a'.repeat(64);
const localOwner = 'admin@lumio.local';
const onlineOwner = 'admin@example.test';
let timestamp = 1_800_000_000_000;
const first = generateKeyPairSync('rsa', {modulusLength: 2048});
const second = generateKeyPairSync('rsa', {modulusLength: 2048});
const jwk = (pair, kid) => ({...pair.publicKey.export({format:'jwk'}),alg:'RS256',kid});
let keys = [jwk(first,'first')], polls = 0;
const validate = createAccessVerifier({issuer, audience, now:()=>timestamp, fetchKeys:async (url,options)=>{
  assert.equal(url,issuer+'/cdn-cgi/access/certs');
  assert.equal(options.redirect,'error');
  polls++;
  return Response.json({keys});
}});
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
function issue(changes={}, pair=first, kid='first', alg='RS256') {
  const now = timestamp / 1000;
  const payload = {
    iss:issuer, aud:[audience], email:'Student@example.test', exp:now+3600, nbf:now,
    sub:'student-id', type:'app', ...changes,
  };
  const unsigned = encode({alg,kid})+'.'+encode(payload);
  return unsigned+'.'+sign('sha256',Buffer.from(unsigned),pair.privateKey).toString('base64url');
}

assert.equal(await validate(undefined),null);
assert.equal(await validate(issue({iss:'https://other.cloudflareaccess.com'})),null);
assert.equal(await validate(issue({aud:['b'.repeat(64)]})),null);
assert.equal(await validate(issue({type:'org'})),null);
assert.equal(await validate(issue({exp:timestamp/1000})),null);
assert.equal(await validate(issue({nbf:timestamp/1000+1})),null);
assert.equal(await validate(issue({sub:''})),null);
assert.equal(await validate(issue({},first,'first','none')),null);
assert.equal(polls,0);
assert.equal(await validate(issue()),'student@example.test');
assert.equal(await validate(issue({},second)),null);
assert.equal(await validate(issue({email:onlineOwner})),onlineOwner);
assert.equal(polls,1);
keys = [jwk(second,'second')];
assert.equal(await validate(issue({},second,'second')),null);
timestamp+=30_001;
timestamp = Math.ceil(timestamp/1000)*1000;
assert.equal(await validate(issue({},second,'second')),'student@example.test');
assert.equal(await validate(issue()),null);
assert.equal(polls,2);
assert.equal(accessAccount(onlineOwner,onlineOwner,localOwner),localOwner);
assert.equal(accessAccount(localOwner,onlineOwner,localOwner),null);
assert.equal(accessAccount('student@example.test',onlineOwner,localOwner),'student@example.test');
console.log('PASS: Cloudflare-Signatur, Audience, Aussteller, Gültigkeit, Schlüsselwechsel und Admin-Zuordnung.');
