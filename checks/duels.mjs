import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { cssPractice } from '../pi/css-practice.mjs';
import { createWorker } from '../worker/index.mjs';

const db = new DatabaseSync(':memory:');
for (const name of ['0001_access', '0002_duels', '0004_presence', '0005_group_chat', '0007_class_teachers']) {
  db.exec(readFileSync(new URL(`../migrations/${name}.sql`, import.meta.url), 'utf8'));
}
db.exec("INSERT INTO learning_groups VALUES ('class','Klasse'), ('other','Andere')");
const addMember = db.prepare("INSERT INTO members(id,email,user_id,name,role,group_id,active) VALUES (?,?,?,?,'user',?,1)");
for (const [id, group] of [['anna','class'],['ben','class'],['cara','class'],['dan','other']]) {
  addMember.run(id, id + '@example.test', id, id, group);
}
const [topic, secondTopic] = cssPractice;
for (const group of ['class', 'other']) {
  db.prepare('INSERT INTO topic_assignments VALUES (?,?)').run(group, topic.id);
}
const prepare = (sql, args = []) => ({
  bind: (...values) => prepare(sql, values),
  first: async () => db.prepare(sql).get(...args),
  all: async () => ({ results: db.prepare(sql).all(...args) }),
  run: async () => ({ meta: { changes: db.prepare(sql).run(...args).changes } }),
});
const assets = { '/duels.js': { type: 'text/javascript', text: '/* client */' } };
const env = { DB: { prepare }, OWNER_EMAIL: 'owner@example.test' };
async function request(user, path = '/api/duels', payload, status = 200, method = payload ? 'POST' : 'GET') {
  const response = await worker.fetch(new Request('https://lumio.test' + path, {
    method, body: JSON.stringify(payload),
    headers: {
      'oai-authenticated-user-id': user, 'oai-authenticated-user-email': user + '@example.test',
      'Content-Type': 'application/json', Origin: 'https://lumio.test'
    }
  }), env);
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  return data;
}
const invite = (student, opponentId, topicId = topic.id, status = 201) =>
  request(student, '/api/duels', { opponentId, topicId }, status);
let now = Date.now();
const realNow = Date.now;
Date.now = () => now;
const worker = createWorker(assets, { topics: cssPractice, companion: {} });
try {
  const presence = student => request(student, '/api/presence', {});
  assert.deepEqual((await presence('anna')).names, []);
  assert.deepEqual((await presence('dan')).names, []);
  assert.deepEqual((await presence('ben')).names, ['anna']);
  assert.deepEqual((await presence('anna')).names, ['ben']);
  assert.deepEqual((await presence('owner')).names, []);
  now+=75_001;
  assert.deepEqual((await presence('anna')).names, []);
  await presence('cara');
  db.exec("UPDATE members SET group_id='other' WHERE id='cara'");
  assert.deepEqual((await presence('anna')).names, []);
  db.exec("UPDATE members SET group_id='class' WHERE id='cara'");
  const chat=(student,peerId,action,message,status=200)=>
    request(student,'/api/group-chat',{peerId,action,message},status);
  await chat('anna','ben','send','Hallo',403);
  const state=db.prepare('SELECT data FROM app_state WHERE id=1').get();
  const dataset=JSON.parse(state.data);
  const configureChat=enabled=>{
    dataset.settings={theme:'glass',milo:'animated',images:{},groupAppearance:enabled?{class:{chat:true}}:{}};
    db.prepare('UPDATE app_state SET data=? WHERE id=1').run(JSON.stringify(dataset));
  };
  configureChat(true);
  const sent=await chat('anna','ben','send','Hallo Ben');
  assert.deepEqual(sent.messages.map(({mine,text})=>({mine,text})),[{mine:true,text:'Hallo Ben'}]);
  assert.deepEqual((await presence('ben')).incoming,[{id:'anna',name:'anna',is_teacher:0,unread:1}]);
  assert.deepEqual((await chat('ben','anna','read')).messages.map(({mine,text})=>({mine,text})),[{mine:false,text:'Hallo Ben'}]);
  assert.deepEqual((await presence('ben')).incoming,[]);
  await chat('dan','anna','read',undefined,403);
  await chat('anna','dan','send','Hallo',403);
  await chat('owner','anna','read',undefined,403);
  configureChat(false);
  await chat('ben','anna','read',undefined,403);
  const lobby = await request('anna');
  assert.deepEqual(lobby.members.map(({ id }) => id), ['ben','cara']);
  assert.deepEqual(lobby.topics.map(({ id }) => id), [topic.id]);
  await invite('anna', 'dan', topic.id, 403);
  await invite('anna', 'ben', secondTopic.id, 403);
  await invite('anna', 'anna', topic.id, 400);
  await invite('owner', 'ben', topic.id, 403);
  const { id } = await invite('anna', 'ben');
  const url = '/api/duels/' + id;
  await invite('ben', 'anna', topic.id, 409);
  assert.equal((await request('ben', '/api/duels/invites')).count, 1);
  assert.equal((await request('owner')).counts.pending, 1);
  await request('cara', url, undefined, 404);
  await request('cara', url, { action: 'accept' }, 404);
  await request('owner', url, { action: 'accept' }, 403);
  await request('anna', url, { action: 'accept' }, 409);
  const start = await request('ben', url, { action: 'accept' });
  assert.equal(start.status, 'countdown');
  assert.equal(start.question, undefined);
  assert.equal((await request('ben', '/api/duels/invites')).count, 0);
  assert.equal((await request('owner')).counts.countdown, 1);
  now += 5000;

  const answer = (student, round, value, status = 200) => request(student, url, { action: 'answer', round, answer: value }, status);
  for (let index = 0; index < 5; index++) {
    const current = await request('anna', url);
    const chapter = topic.course.chapters.find(item=>item.question===current.question.text);
    const value = chapter.format === 'fill' ? chapter.answers[0] : chapter.correct;
    assert.equal(current.status, 'playing');
    assert.equal(current.round, index + 1);
    assert.equal(current.question.language, 'CSS');
    assert.equal(current.solution, undefined);
    assert.ok(!Object.hasOwn(current.question, 'correct'));
    assert.equal(current.question.options.length, chapter.format === 'fill' ? 0 : chapter.answers.length);
    assert.equal(current.deadline - now, chapter.format === 'fill' ? 45000 : 25000);
    assert.equal((await request('owner', url)).question, undefined);
    now += 100;
    if (index === 2) {
      await Promise.all([answer('anna', index + 1, value), answer('ben', index + 1, value)]);
    } else {
      const submitted = await answer('anna', index + 1, value);
      assert.equal(submitted.solution, undefined);
      assert.equal(submitted.answered, true);
      await answer('anna', index + 1, value, 409);
      now += 100;
      if (index === 4) {
        now = current.deadline;
        await answer('ben', index + 1, value, 409);
      } else {
        await answer('ben', index + 1, value);
      }
    }
    const result = await request('ben', url);
    assert.equal(result.status, 'feedback');
    assert.equal(result.solution.answer, chapter.answers[chapter.correct]);
    assert.deepEqual(result.solution.results, [true, index === 4 ? null : true]);
    assert.equal((await request('owner')).counts.feedback, 1);
    now = result.deadline;
  }
  const finished = await request('anna', url);
  assert.equal(finished.status, 'finished');
  assert.equal(finished.winner, 'anna');
  assert.deepEqual(finished.players.map(player => player.correct), [5,4]);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM progress').get().count, 0);
  assert.equal((await request('owner')).counts.finished, 1);

  await request('cara',url,{},404,'DELETE');
  assert.equal((await request('anna',url,{},200,'DELETE')).ok,true);
  await request('ben',url,undefined,404);
  assert.equal((await request('owner')).counts.finished,undefined);
  const discarded = async (actor, action, expected) => {
    const { id } = await invite('anna', 'ben');
    await request('owner','/api/duels/'+id,{},409,'DELETE');
    const result = await request(actor, '/api/duels/' + id, { action });
    assert.equal(result.status, expected);
  };
  await discarded('ben', 'decline', 'declined');
  await discarded('anna', 'cancel', 'cancelled');
  await invite('anna', 'ben');
  now += 86400000;
  assert.equal((await request('owner')).counts.expired, 1);
  const revoked = await invite('anna', 'ben');
  db.exec("UPDATE members SET group_id='other' WHERE id='ben'");
  assert.equal((await request('owner')).counts.cancelled, 2);
  assert.equal((await request('ben', '/api/duels/' + revoked.id)).question, undefined);
  assert.equal((await request('dan')).duels.length, 0);
  assert.equal((await request('ben', '/api/duels/invites')).count, 0);
  db.exec("UPDATE members SET group_id='class' WHERE id='ben'");
  db.prepare('INSERT INTO topic_assignments VALUES (?,?)').run('class',secondTopic.id);
  const selected=[topic.id,secondTopic.id];
  const random=Math.random;
  let mixed;
  try {
    Math.random=()=>0;
    mixed=await request('anna','/api/duels',{opponentId:'ben',topicIds:selected},201);
  } finally { Math.random=random; }
  const mixedUrl='/api/duels/'+mixed.id;
  assert.equal((await request('ben','/api/duels/invites')).count,1);
  await request('ben','/api/duels',{opponentId:'anna',topicIds:[...selected].reverse()},409);
  await request('ben',mixedUrl,{action:'accept'});
  now+=5000;
  const anna=await request('anna',mixedUrl),ben=await request('ben',mixedUrl);
  assert.deepEqual(anna.question,ben.question);
  assert.deepEqual(anna.topicIds,selected);
  const originals=[...topic.course.chapters,...secondTopic.course.chapters].map(item=>item.question);
  const ordered=JSON.parse(db.prepare('SELECT data FROM duels WHERE id=?').get(mixed.id).data).questions.map(item=>item.question);
  assert.equal(anna.total,originals.length);
  assert.deepEqual(ordered,[...originals.slice(1),originals[0]]);
  db.prepare('DELETE FROM topic_assignments WHERE group_id=? AND topic_id=?').run('class',secondTopic.id);
  assert.equal((await request('owner',mixedUrl)).status,'cancelled');
} finally {
  Date.now = realNow;
  db.close();
}
console.log('PASS: Duelle, Gruppenfreigaben, Zeitlimits, gleichzeitige Antworten, Ergebnisse und Admin-Zustände.');
