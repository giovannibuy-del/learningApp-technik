import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { createCodeMailer } from '../pi/code-mailer.mjs';
import { createStudentLogin, hash, newToken } from '../pi/student-login.mjs';

const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../migrations/0001_access.sql',import.meta.url),'utf8'));
const origin=new URL('https://class.example');
const delivered=[];
const login=createStudentLogin(db,origin,(email,code)=>{delivered.push({email,code});});
db.exec("INSERT INTO members(id,email,name,role,active) VALUES('anna','anna@student.lumio.invalid','Anna','user',1)");
db.exec("INSERT INTO student_recovery VALUES('anna','anna@example.test')");
const regular=newToken();
db.prepare('INSERT INTO student_codes VALUES(?,?)').run(hash(regular),'anna');

async function submit(path,fields,site=origin.origin){
 const request=Readable.from([Buffer.from(new URLSearchParams(fields).toString())]);
 request.method='POST';
 request.headers={origin:site,'content-type':'application/x-www-form-urlencoded'};
 const response={writeHead(status,headers){this.status=status;this.headers=headers;return this;},end(body){this.body=body;}};
 assert(await login.login(request,response,new URL(path,origin)));
 await new Promise(resolve=>setImmediate(resolve));
 return response;
}
assert.equal((await submit('/code-anfordern',{email:'anna@example.test'},'https://elsewhere.test')).status,403);
const known=await submit('/code-anfordern',{email:' Anna@Example.Test '});
const unknown=await submit('/code-anfordern',{email:'unknown@example.test'});
assert.equal(known.body,unknown.body);
assert.equal(delivered.length,1);
assert.equal((await submit('/code-anfordern',{email:'anna@example.test'})).body,known.body);
assert.equal(delivered.length,1);
assert.equal((await submit('/anmelden',{code:delivered[0].code})).status,303);
assert.equal((await submit('/anmelden',{code:delivered[0].code})).status,401);
assert.equal((await submit('/anmelden',{code:regular})).status,303);
await submit('/code-anfordern',{email:'anna@example.test'});
db.exec("UPDATE student_mail_codes SET expires=0");
assert.equal((await submit('/anmelden',{code:delivered.at(-1).code})).status,401);
db.close();
console.log('PASS: Einmalcodes nur für hinterlegte Kursadressen, identische Rückmeldung, Versandlimit und Einmalnutzung.');

const email='anna@example.test';
const account='a'.repeat(32);
const token='test-token';
const send=createCodeMailer({LUMIO_MAIL_FROM:'lumio@example.test',LUMIO_CF_MAIL_ACCOUNT_ID:account,LUMIO_CF_MAIL_API_TOKEN:token},origin,
 async (url,options)=>{
   assert.equal(url,`https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/send`);
   assert.equal(options.headers.Authorization,'Bearer '+token);
   const message=JSON.parse(options.body);
   assert.equal(message.from,'lumio@example.test');
   assert.equal(message.to,email);
   assert(message.text.includes(regular));
   return Response.json({success:true,result:{queued:[email]}});
 });
await send(email,regular);
console.log('PASS: Cloudflare Email Sending REST-Anfrage und Empfängerbestätigung.');
