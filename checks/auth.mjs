import {createWorker} from '../worker/index.mjs';import fs from 'node:fs';import {spawnSync} from 'node:child_process';import assert from 'node:assert/strict';import os from 'node:os';import path from 'node:path';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lumio-auth-')),file=path.join(dir,'test.db');const schema=['0001_access','0003_solution_views','0006_solution_view_sources'].map(name=>fs.readFileSync(new URL('../migrations/'+name+'.sql',import.meta.url),'utf8')).join('\n');
const python=`import sqlite3,json,sys\np=json.load(sys.stdin)\nc=sqlite3.connect(p['file']);c.row_factory=sqlite3.Row\nif 'schema' in p:c.executescript(p['schema']);c.commit();print('{}');sys.exit()\nr=[]\ntry:\n for q in p['queries']:\n  cur=c.execute(q['sql'],q['args']);rows=[dict(x) for x in cur.fetchall()];r.append({'results':rows,'meta':{'changes':max(0,cur.rowcount)}})\n c.commit();print(json.dumps(r))\nexcept Exception:\n c.rollback();raise\n`;
function sql(queries){const r=spawnSync('python',['-c',python],{input:JSON.stringify({file,queries}),encoding:'utf8'});if(r.status)throw Error(r.stderr);return JSON.parse(r.stdout)}
spawnSync('python',['-c',python],{input:JSON.stringify({file,schema})});
class Statement{constructor(sql,args=[]){this.sql=sql;this.args=args}bind(...args){return new Statement(this.sql,args)}async first(){return sql([this])[0].results[0]||null}async all(){return sql([this])[0]}async run(){return sql([this])[0]}}
const DB={prepare:s=>new Statement(s),batch:async statements=>sql(statements)};const seed=JSON.parse(fs.readFileSync(new URL('../worker/test-seed.json',import.meta.url)));const app=createWorker({'/index.html':{type:'text/html',text:'private<!--SERVER_BOOT-->'},'/app.js':{type:'text/javascript',text:'SECRET_APP'}},seed);const env={DB,OWNER_EMAIL:'owner@example.test'};const users={owner:['owner-id','owner@example.test'],alice:['alice-id','alice@example.test'],bob:['bob-id','bob@example.test'],outsider:['outsider-id','out@example.test']};
async function req(url,who,method='GET',body,origin='https://lumio.test'){const headers={};if(who){headers['oai-authenticated-user-id']=users[who][0];headers['oai-authenticated-user-email']=users[who][1]}if(body!==undefined){headers['Origin']=origin;headers['Content-Type']='application/json'}return app.fetch(new Request('https://lumio.test'+url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}),env)}
assert.equal((await req('/app.js')).status,200);assert(!(await (await req('/app.js')).text()).includes('SECRET_APP'));assert.equal((await req('/api/state')).status,401);assert.equal((await req('/api/state','outsider')).status,403);
let state=await (await req('/api/state','owner')).json();assert.equal(state.user.role,'admin');assert(state.topics.length);const first=state.topics[0].id;const formatted=state.topics[0].course.chapters[0];
formatted.repetition={kind:'link',label:'Wiederholen',url:'https://example.test/lesson.pdf'};
formatted.contentHtml='<p><strong>Lerninhalt</strong></p>';
formatted.explanationHtml='<p>Lösung mit H<sub>2</sub>O</p>';
state.topics.push({course:{...structuredClone(state.topics[0].course),title:'Geheimer Bereich'}});let res=await req('/api/state','owner','PUT',state);assert.equal(res.status,200);state=await res.json();const second=state.topics[1].id;assert.equal((await req('/api/state','owner','PUT',{...state,version:1})).status,409);
assert.equal((await req('/api/groups','owner','POST',{name:'Klasse A'})).status,200);assert.equal((await req('/api/groups','owner','POST',{name:'Klasse B'})).status,200);let access=await (await req('/api/access','owner')).json();const a=access.groups.find(g=>g.name==='Klasse A').id,b=access.groups.find(g=>g.name==='Klasse B').id;
for(const [name,group] of [['alice',a],['bob',b]]){assert.equal((await req('/api/members','owner','PUT',{email:users[name][1],name,role:'user',groupId:group,active:true})).status,200)}
const appearancePath='/api/groups/appearance';
const appearance={theme:'orbit',milo:'cat',chat:true};
assert.equal((await req(appearancePath,'alice','PUT',{groupId:a,appearance})).status,403);
assert.equal((await req(appearancePath,'owner','PUT',{groupId:a,appearance})).status,200);
const freshState=async who=>(await req('/api/state',who)).json();
assert.deepEqual((await freshState('owner')).settings.groupAppearance[a],appearance);
assert.equal((await freshState('alice')).settings.theme,'orbit');
assert.equal((await freshState('bob')).settings.theme,'glass');
assert.equal((await req(appearancePath,'owner','PUT',{groupId:a,appearance:null})).status,200);
assert.equal((await freshState('alice')).settings.theme,'glass');
await req('/api/assignments','owner','PUT',{groupId:a,topicIds:[first]});await req('/api/assignments','owner','PUT',{groupId:b,topicIds:[second]});let alice=await (await req('/api/state','alice')).json();assert.deepEqual(alice.topics.map(t=>t.id),[first]);assert.equal(alice.topics[0].course.chapters[0].correct,-1);assert.equal(alice.topics[0].course.chapters[0].explanation,'');
assert.equal(alice.topics[0].course.chapters[0].explanationHtml,undefined);
assert.equal(alice.topics[0].course.chapters[0].contentHtml,formatted.contentHtml);
const invalidMarkup=structuredClone(state);
invalidMarkup.topics[0].course.chapters[0].explanationHtml='<img src=x>';
assert.equal((await req('/api/state','owner','PUT',invalidMarkup)).status,400);
assert(!(await (await req('/','alice')).text()).includes('Geheimer Bereich'));assert.equal((await req('/api/access','alice')).status,403);assert.equal((await req('/api/state','alice','PUT',state)).status,403);assert.equal((await req('/api/members','alice','PUT',{})).status,403);assert.equal((await req('/api/groups','alice','POST',{})).status,403);assert.equal((await req('/api/assignments','alice','PUT',{})).status,403);assert.equal((await req('/api/quiz','alice','POST',{topicId:second,chapter:0,answer:1})).status,403);assert.equal((await req('/api/progress','alice','PUT',{topicId:second,current:0})).status,403);assert.equal((await req('/api/groups','owner','POST',{name:'Bad'},'https://evil.test')).status,403);
const answer=state.topics[0].course.chapters[0].correct;
const wrongAnswer=(answer+1)%state.topics[0].course.chapters[0].answers.length;
for(let attempt=1;attempt<=3;attempt++){
  const attemptResponse=await req('/api/quiz','alice','POST',{topicId:first,chapter:0,answer:wrongAnswer});
  assert.equal(attemptResponse.status,200);
  const attempted=(await attemptResponse.json()).topics[0];
  assert.equal(attempted.practice[0].wrong,attempt);
  assert.equal(!!attempted.automaticSolutions[0],attempt===3);
  assert(!attempted.done.includes(0));
  assert.equal(attempted.course.chapters[0].repetition.url,'https://example.test/lesson.pdf');
}
const unlocked=(await freshState('alice')).topics[0].automaticSolutions[0];
assert.equal(unlocked.explanationHtml,formatted.explanationHtml);
// Simulate one pre-migration view without source metadata.
sql([{sql:'UPDATE solution_views SET views=views+1 WHERE topic_id=? AND chapter=0',args:[first]}]);
assert.equal((await req('/api/solution','alice','POST',{topicId:first,chapter:0})).status,200);
const dashboard=await (await req('/api/learning-dashboard','owner')).json();
const counts=dashboard.students.find(student=>student.name==='alice').topics[0].solutions[0];
assert.deepEqual([counts.views,counts.manual,counts.automatic,counts.unknown],[3,1,1,1]);
res=await req('/api/quiz','alice','POST',{topicId:first,chapter:0,answer});assert.equal(res.status,200);alice=await res.json();assert(alice.topics[0].done.includes(0));
assert.equal(alice.topics[0].practice[0].reviewPending,true);
const retry=(await (await req('/api/quiz','alice','POST',{topicId:first,chapter:0,answer,restart:true})).json()).topics[0];
assert.equal(retry.practice[0].reviewPending,false);
assert.equal(retry.practice[0].wrong,3);
const bob=await (await req('/api/state','bob')).json();assert.equal(bob.topics[0].done.length,0);assert.equal((await req('/api/members','owner','PUT',{email:users.owner[1],name:'owner',role:'user',active:false})).status,400);
await req('/api/assignments','owner','PUT',{groupId:a,topicIds:[]});alice=await (await req('/api/state','alice')).json();assert.equal(alice.topics.length,0);assert.equal((await req('/api/quiz','alice','POST',{topicId:first,chapter:0,answer})).status,403);
await req('/api/members','owner','PUT',{email:users.alice[1],name:'alice',role:'user',groupId:a,active:false});assert.equal((await req('/api/state','alice')).status,403);assert.equal((await req('/app.js','alice')).status,403);
let large=await (await req('/api/state','owner')).json();for(let i=0;i<6;i++){const chapter=structuredClone(large.topics[0].course.chapters[0]);chapter.content='x'.repeat(90000);large.topics[0].course.chapters.push(chapter)}assert.equal((await req('/api/state','owner','PUT',large)).status,200);large=await (await req('/api/state','owner')).json();assert.equal(large.topics[0].course.chapters.length,11);assert.equal(large.topics[0].course.chapters[10].content.length,90000);const malformed=structuredClone(large);malformed.topics[0].course.chapters[0].minutes='<img src=x onerror=alert(1)>';assert.equal((await req('/api/state','owner','PUT',malformed)).status,400);console.log('PASS: chunked storage for larger courses.');
assert.equal((await req('/api/groups','bob','DELETE',{groupId:b})).status,403);
assert.equal((await req('/api/groups','owner','PUT',{groupId:b,name:' Klasse Neu '})).status,200);
let editedAccess=await (await req('/api/access','owner')).json();
assert.equal(editedAccess.groups.find(group=>group.id===b).name,'Klasse Neu');
assert.equal(editedAccess.members.find(member=>member.name==='bob').group_id,b);
assert(editedAccess.assignments.some(assignment=>assignment.group_id===b));
assert.equal((await req(appearancePath,'owner','PUT',{groupId:b,appearance})).status,200);
assert.equal((await req('/api/groups','owner','DELETE',{groupId:b})).status,200);
editedAccess=await (await req('/api/access','owner')).json();
assert(!editedAccess.groups.some(group=>group.id===b));
assert.equal(editedAccess.members.find(member=>member.name==='bob').group_id,null);
assert(!editedAccess.assignments.some(assignment=>assignment.group_id===b));
assert.equal((await freshState('owner')).settings.groupAppearance[b],undefined);
assert.equal((await freshState('bob')).topics.length,0);
const production=(await import('../dist/server/index.js')).default;const builtScript=await production.fetch(new Request('https://lumio.test/app.js',{headers:{'oai-authenticated-user-id':users.owner[0],'oai-authenticated-user-email':users.owner[1]}}),env);assert.equal(builtScript.status,200);assert(!(await builtScript.text()).includes('Das Wetter beschreibt'));const deniedAsset=await production.fetch(new Request('https://lumio.test/app.js'),env);assert(!(await deniedAsset.text()).includes('const initial'));console.log('PASS: generated production Worker strips bundled demo content and gates real assets.');
console.log('PASS: login gate, membership, stable identity binding, admin protection, group filtering, no answer leakage, foreign-topic attacks, isolated quiz progress, revocation, deactivation, CSRF, protected owner, optimistic locking.');fs.rmSync(dir,{recursive:true});
