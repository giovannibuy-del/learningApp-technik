import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync,backup} from 'node:sqlite';
import {createWorker} from '../worker/index.mjs';

const db=new DatabaseSync(':memory:');
const dir=new URL('../migrations/',import.meta.url);
const migrations=readdirSync(dir).sort();
for(const name of migrations.filter(name=>name<'0011'))db.exec(readFileSync(new URL(name,dir),'utf8'));
db.exec(`INSERT INTO learning_groups VALUES ('course','Testklasse'),('other','Andere Klasse');
INSERT INTO members(id,email,user_id,name,role,group_id,is_teacher) VALUES
 ('alpha','alpha@example.test','alpha','Alpha','user','course',0),
 ('beta','beta@example.test','beta','Beta','user','course',0),
 ('teacher','teacher@example.test','teacher','Lehrperson','user','course',1),
 ('outside','outside@example.test','outside','Andere Lehrperson','user','other',1);
INSERT INTO topic_assignments VALUES ('course','synthetic');`);
const classic={title:'Auswahl',subtitle:'Auswahl',content:'Beispiel',question:'Wähle.',answers:['A','B'],correct:0,explanation:'A'};
const course={title:'Synthetischer Kurs',chapters:[classic]};
db.prepare('INSERT INTO app_state(id,data,version) VALUES(1,?,1)').run(JSON.stringify({
  topics:[{id:'synthetic',course}],companion:{tips:['Beispiel'],interval:25}
}));
db.prepare('INSERT INTO progress VALUES(?,?,?)').run('alpha','synthetic',JSON.stringify({
  done:[0],current:0,answers:{0:0},practice:{},revision:JSON.stringify([[classic.question,classic.answers,classic.correct]])
}));
const backupDir=mkdtempSync(join(tmpdir(),'lumio-methods-rollback-'));
const snapshot=join(backupDir,'before.sqlite');
await backup(db,snapshot);
for(const name of migrations.filter(name=>name>='0011'))db.exec(readFileSync(new URL(name,dir),'utf8'));
const prepare=(sql,args=[])=>({
  bind:(...a)=>prepare(sql,a),first:()=>db.prepare(sql).get(...args),
  all:()=>({results:db.prepare(sql).all(...args)}),run:()=>({meta:{changes:db.prepare(sql).run(...args).changes}})
});
const DB={prepare,batch(statements){
  db.exec('BEGIN');
  try{const result=statements.map(statement=>statement.run());db.exec('COMMIT');return result;}
  catch(error){db.exec('ROLLBACK');throw error;}
}};
const worker=createWorker({},{}),env={DB,OWNER_EMAIL:'owner@example.test'};
const request=(who,path,method='GET',payload)=>worker.fetch(new Request('https://lumio.test'+path,{
  method,body:payload===undefined?undefined:JSON.stringify(payload),headers:{Origin:'https://lumio.test',
  'Content-Type':'application/json','oai-authenticated-user-id':who,'oai-authenticated-user-email':who+'@example.test'}
}),env);
const call=async(who,path,method,payload,status=200)=>{
  const result=await request(who,path,method,payload);
  const body=await result.json();
  assert.equal(result.status,status,JSON.stringify(body));
  return body;
};
assert.deepEqual((await call('alpha','/api/state')).topics[0].done,[0]);
const {version}=await call('teacher','/api/state');
const written={...classic,title:'Freitext',method:'written',maximum:5,answers:[],video:{kind:'youtube',id:'abcdefghiJK'}};
const cloze={...classic,title:'Lücken',method:'cloze',template:'[[A]] und [[B]]',extras:['C'],answers:[]};
await call('teacher','/api/state','PUT',{version,topics:[{id:'synthetic',course:{...course,chapters:[classic,written,cloze]}}]});
const state=await call('alpha','/api/state');
const [choice,free,gaps]=state.topics[0].course.chapters;
assert.equal(choice.title,'Auswahl');
assert.equal(gaps.template,undefined);
assert.equal(gaps.extras,undefined);
assert.deepEqual(gaps.tiles.sort(),['A','B','C']);
await call('alpha','/api/cloze','POST',{topicId:'synthetic',task:gaps.task,placement:['A','A']},400);
assert.equal((await call('alpha','/api/cloze','POST',{topicId:'synthetic',task:gaps.task,placement:['A','C']})).points,1);
assert.equal((await call('alpha','/api/state')).topics[0].course.chapters[2].attempt.points,1);
assert.equal((await call('alpha','/api/cloze','POST',{topicId:'synthetic',task:gaps.task,placement:['A','B']})).points,2);
assert((await call('alpha','/api/state')).topics[0].done.includes(2));
const attachment={name:'Test.png',data:Buffer.from('89504e470d0a1a0a','hex').toString('base64')};
const payload={topicId:'synthetic',task:free.task,answer:'',file:attachment};
await call('alpha','/api/submissions','POST',{...payload,file:{...attachment,data:Buffer.alloc(5*1024*1024+1).toString('base64')}},413);
const submitted=await call('alpha','/api/submissions','POST',payload);
const id=submitted.topics[0].course.chapters[1].submission.id;
await call('alpha','/api/submissions','POST',payload,409);
await call('beta','/api/submission-file?id='+id,'GET',undefined,404);
await call('outside','/api/submission-file?id='+id,'GET',undefined,404);
const download=await request('teacher','/api/submission-file?id='+id+'&preview=1');
assert.equal(download.headers.get('content-type'),'image/png');
assert.equal(Buffer.from(await download.arrayBuffer()).toString('base64'),attachment.data);
await call('outside','/api/submissions','PUT',{id,points:0},409);
await call('teacher','/api/submissions','PUT',{id,points:0});
assert.equal((await call('alpha','/api/state')).topics[0].course.chapters[1].submission.points,0);
await call('owner','/api/submissions','PUT',{id,points:4});
await call('teacher','/api/submissions','PUT',{id,points:3},409);
const faq=await call('teacher','/api/methods');
const app=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const formatSelect=app.match(/<select id="quiz-format"[\s\S]+?<\/select>/)[0];
assert.deepEqual(Object.keys(faq).sort(),[...formatSelect.matchAll(/<option value="(\w+)"/g)].map(m=>m[1]).sort());
for(const method of Object.keys(faq)){
  const image=readFileSync(new URL('../dist/assets/methods/'+method+'.png',import.meta.url));
  assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert(faq[method].example.trim().length>20);
}
await call('alpha','/api/methods','GET',undefined,403);
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
const restore=join(backupDir,'restored.sqlite');
const backupDb=new DatabaseSync(snapshot,{readOnly:true});
await backup(backupDb,restore);
backupDb.close();
const restored=new DatabaseSync(restore,{readOnly:true});
assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
assert.equal(restored.prepare("SELECT 1 FROM sqlite_master WHERE name='submissions'").get(),undefined);
assert.deepEqual(JSON.parse(restored.prepare("SELECT data FROM progress WHERE user_id='alpha'").get().data).done,[0]);
restored.close();
db.close();
rmSync(backupDir,{recursive:true,force:true});
console.log('PASS: additive Migrationen, Altfortschritt, Lückenpunkte, Abgaben, Datei-Vorschau, Gruppen- und Rollenrechte, Nullbewertung und Methoden-FAQ.');
