import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';
import { createWorker } from '../worker/index.mjs';
import { createGameRules } from '../pi/game-rules.mjs';
import { htmlPractice } from '../pi/html-practice.mjs';
import { cssPractice } from '../pi/css-practice.mjs';
import { installCssPractice, installHtmlPractice } from '../pi/install-html-practice.mjs';

const questions = htmlPractice.flatMap(topic => topic.course.chapters);
assert.equal(htmlPractice.length, 10);
assert(htmlPractice.every(topic => topic.course.chapters.length === 5));
assert.equal(new Set(questions.map(item => item.question)).size, 50);
assert.equal(new Set(questions.filter(item => item.source).map(item => item.source)).size, 18);
const companion = { tips: ['Prüfe den Quelltext.'], interval: 25 };
const oldTopic = { id: 'old', course: { title: 'Bestehender Kurs', chapters: [questions[0]] } };
const seed = { topics: [...htmlPractice, oldTopic], companion };
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('../migrations/0001_access.sql', import.meta.url), 'utf8'));
sqlite.exec(readFileSync(new URL('../migrations/0007_class_teachers.sql', import.meta.url), 'utf8'));
sqlite.exec(readFileSync(new URL('../migrations/0003_solution_views.sql', import.meta.url), 'utf8'));
sqlite.exec(readFileSync(new URL('../migrations/0006_solution_view_sources.sql', import.meta.url), 'utf8'));
sqlite.exec('CREATE TABLE pi_migrations (name TEXT PRIMARY KEY)');

function prepare(sql, args = []) {
  const statement = sqlite.prepare(sql);
  return {
    bind: (...values) => prepare(sql, values),
    first: () => statement.get(...args) ?? null,
    all: () => ({ results: statement.all(...args) }),
    run: () => ({ meta: { changes: statement.run(...args).changes } }),
  };
}
const DB = { prepare, batch: statements => statements.map(statement => statement.run()) };
const env = { DB, OWNER_EMAIL: 'owner@example.test' };
const gameRules = createGameRules();
const worker = createWorker({}, seed, gameRules.validateConfig);
const request = (path, account = 'owner', method = 'GET', body) => worker.fetch(new Request('https://lumio.test' + path, {
  method,
  headers: {
    origin: 'https://lumio.test',
    'content-type': 'application/json',
    'oai-authenticated-user-id': account,
    'oai-authenticated-user-email': account + '@example.test',
  },
  body: JSON.stringify(body),
}), env);
const json = async (...args) => {
  const response = await request(...args);
  assert.equal(response.status, 200);
  return response.json();
};

const descriptor = JSON.stringify({ token: 'legacy', chunks: 1 });
sqlite.prepare('INSERT INTO app_state VALUES (1, ?, 1)').run(descriptor);
sqlite.prepare('INSERT INTO state_chunks VALUES (?, 0, ?)').run('legacy', JSON.stringify({ topics: [oldTopic], companion }));
const oldProgress = JSON.stringify({
  done: [0], current: 0, answers: { 0: oldTopic.course.chapters[0].correct },
  revision: JSON.stringify(oldTopic.course.chapters.map(c => [c.question, c.answers, c.correct])),
});
sqlite.prepare('INSERT INTO progress VALUES (?, ?, ?)').run('owner', 'old', oldProgress);
installHtmlPractice(sqlite, htmlPractice);
installHtmlPractice(sqlite, htmlPractice);
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM state_chunks').get().n, 0);
const owner = await json('/api/state');
assert.equal(owner.version, 2);
assert.equal(owner.topics.length, 11);
assert.deepEqual(owner.topics.at(-1).done, [0]);
assert.equal(owner.topics.at(-1).id, 'old');
await json('/api/state', 'owner', 'PUT', owner);
const addSixth = structuredClone(await json('/api/state'));
addSixth.topics[0].course.chapters.push(questions[0]);
assert.equal((await request('/api/state', 'owner', 'PUT', addSixth)).status, 400);

await json('/api/groups', 'owner', 'POST', { name: 'Klasse' });
const group = (await json('/api/access')).groups[0].id;
await json('/api/members', 'owner', 'PUT', {
  email: 'learner@example.test', name: 'Test', role: 'user', active: true, groupId: group,
});
const first = htmlPractice[0].id;
await json('/api/assignments', 'owner', 'PUT', { groupId: group, topicIds: [first] });
let learner = await json('/api/state', 'learner');
assert.equal(learner.topics.length, 1);
const target = learner.topics[0].course.chapters;
assert.equal(target[0].answers.length, 4);
assert.deepEqual(target[3].answers, []);
assert.equal(target[3].explanation, '');

const quiz = (chapter, answer) => json('/api/quiz', 'learner', 'POST', { topicId: first, chapter, answer });
assert.equal((await request('/api/quiz','learner','POST',{topicId:first,chapter:3,answer:0})).status,400);
assert.deepEqual((await quiz(3, '<script>')).topics[0].done, []);
learner = await quiz(3, '  utf-8  ');
assert.deepEqual(learner.topics[0].done, [3]);
assert.equal(learner.topics[0].answers[3], 'utf-8');
assert.deepEqual(learner.topics[0].course.chapters[3].answers, []);
assert(learner.topics[0].course.chapters[3].explanation.includes('UTF-8'));
assert.deepEqual((await quiz(0, 3)).topics[0].done, [3]);
assert.deepEqual((await quiz(0, 1)).topics[0].done, [3, 0]);
assert.deepEqual((await json('/api/state', 'learner')).topics[0].done, [3, 0]);

const elements = {};
const ui = vm.createContext({
  window: { __LUMIO_SERVER__: learner },
  document: {
    documentElement: { dataset: { edition: 'technik' } },
    querySelector: selector => elements[selector] ??= { classList: {toggle(){}}, dataset: {} },
    querySelectorAll: () => [],
  },
  setTimeout: () => 1, clearTimeout() {},
});
const run = source => vm.runInContext(source, ui);
run(readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8'));
assert.match(run('state.current=3;course()'), /name="answer" type="text"/);
assert.match(run('course()'), /Genau richtig/);
assert.match(run('state.current=0;course()'), /value="3"/);
assert.match(run('quizFields({format:"fill"},"<script>")'), /&lt;script&gt;/);
console.log('PASS: 50 HTML-Aufgaben, 18 Notion-Aufgaben, Datenmigration, Fortschritt, Rollen, Auswahl und Lückentext.');

const skipped = await json('/api/quiz','learner','POST',{topicId:first,chapter:1,skip:true});
assert.equal(skipped.topics[0].current,2);
assert.equal(skipped.topics[0].practice[1].last,'skip');
assert.deepEqual(skipped.topics[0].done,[3,0]);
assert.equal((await request('/api/learning-dashboard','learner')).status,403);
await quiz(0,3);
let dashboard=await json('/api/learning-dashboard');
const report=dashboard.students.find(student=>student.name==='Test').topics[0];
assert.equal(report.solved,2);
assert.equal(report.difficulties.filter(item=>item.pending).length,3);
assert.equal(report.difficulties.find(item=>item.title===target[0].title).wrong,2);
assert(!JSON.stringify(report).includes('utf-8'));
await json('/api/quiz','learner','POST',{topicId:first,chapter:0,answer:1,restart:true});
dashboard=await json('/api/learning-dashboard');
assert.equal(dashboard.students.find(student=>student.name==='Test').topics[0].difficulties.find(item=>item.title===target[0].title).pending,false);
ui.retryState=await json('/api/state','learner');
run('state=normalizeState(retryState);view="review";render()');
assert.match(elements['#content'].innerHTML,/Übersprungen/);
assert.match(elements['#content'].innerHTML,/Gelöste Aufgaben erneut üben/);
console.log('PASS: Skip, Wiederholung, Fehlversuche und Admin-Dashboard mit geschützten Daten.');

const reveal = (account, topicId, chapter) => json('/api/solution', account, 'POST', { topicId, chapter });
assert.equal((await request('/api/solution', 'learner', 'POST', {topicId:'old',chapter:0})).status,403);
assert.equal((await request('/api/solution', 'learner', 'POST', {topicId:first,chapter:100})).status,404);
await reveal('owner', first, 1);
assert.deepEqual((await json('/api/learning-dashboard')).students.find(student=>student.name==='Test').topics[0].solutions, []);
const progressBeforeReveal=(await json('/api/state','learner')).topics[0];
const result=await reveal('learner', first, 1);
assert.deepEqual(result.answers,[htmlPractice[0].course.chapters[1].answers[2]]);
assert.equal(result.explanation,htmlPractice[0].course.chapters[1].explanation);
const fill=await reveal('learner', first, 3);
assert.deepEqual(fill.answers,htmlPractice[0].course.chapters[3].answers);
await reveal('learner', first, 1);
assert.deepEqual((await json('/api/state','learner')).topics[0],progressBeforeReveal);
const opens=(await json('/api/learning-dashboard')).students.find(student=>student.name==='Test').topics[0].solutions;
assert.deepEqual(opens.map(item=>[item.title,item.views]),[[target[1].title,2],[target[3].title,1]]);
assert(opens.every(item=>Number.isSafeInteger(item.lastViewedAt)&&item.lastViewedAt>0));
console.log('PASS: Geschützter Lösungsabruf mit Anzahl und Zeitpunkt im Lernstand, ohne Veränderung des Lernfortschritts.');

let removals = await json('/api/state');
const snapshot = structuredClone(removals);
removals.topics = removals.topics.filter(topic => topic.id !== first);
assert.equal((await request('/api/state', 'learner', 'PUT', removals)).status, 403);
assert.equal((await request('/api/state', 'owner', 'PUT', {...removals,version:removals.version - 1})).status, 409);
assert.deepEqual((await json('/api/state', 'learner')).topics[0].done, [3,0]);
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM topic_assignments').get().n, 1);
removals = await json('/api/state', 'owner', 'PUT', removals);
assert(!removals.topics.some(topic => topic.id === first));
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM topic_assignments').get().n, 0);
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM progress WHERE topic_id = ?').get(first).n, 0);
assert.equal(sqlite.prepare('SELECT count(*) AS n FROM solution_views WHERE topic_id = ?').get(first).n, 0);
assert.deepEqual(removals.topics.find(topic => topic.id === 'old').done, [0]);
assert.deepEqual((await json('/api/state', 'learner')).topics, []);
const empty = await json('/api/state', 'owner', 'PUT', {...removals,topics:[]});
assert.deepEqual(empty.topics, []);
const recreated = await json('/api/state', 'owner', 'PUT', {
  ...empty, topics: [{course:snapshot.topics[0].course}],
});
assert.equal(recreated.topics.length,1);

let confirmed = false;
let deletedId;
ui.confirm = () => confirmed;
ui.deleteServerTopic = async id => {deletedId=id;};
run('sessionUser.role="admin"; view="admin"; render()');
assert.match(elements['#content'].innerHTML,/Oberbegriff löschen/);
await run('deleteActiveTopic()');
assert.equal(deletedId,undefined);
confirmed = true;
await run('deleteActiveTopic()');
assert.equal(deletedId,first);
ui.empty = empty;
run('state=normalizeState(empty);render()');
assert.match(elements['#content'].innerHTML,/id="new-topic"/);
assert.match(elements['#content'].innerHTML,/Keine Oberbegriffe vorhanden/);
assert.equal(typeof elements['#new-topic'].onsubmit,'function');
console.log('PASS: Löschen mit Bestätigung, Adminrechte, Versionskonflikte, Aufräumen und leeren Lernraum wieder befüllen.');

ui.stateForLayout = owner;
run('state=normalizeState(stateForLayout);view="course";render()');
const footer = elements['#learning-footer'].innerHTML;
assert.equal((footer.match(/class="question-step(?: |")/g)||[]).length,5);
assert.equal((footer.match(/<option /g)||[]).length,11);
assert.match(footer,/aria-current="step"/);
assert(!elements['#content'].innerHTML.includes('topic-selector'));
assert(elements['#content'].innerHTML.indexOf('class="question-prompt"') < elements['#content'].innerHTML.indexOf('Lernhinweis anzeigen'));
assert.match(run(String.raw`questionPrompt("<form>\n  <input>\n</form>\n\nWas wird gesendet?")`),/<pre[^>]*><code><span class="code-token-tag">&lt;form<\/span>/);
assert.match(run('quizFields({answers:["<p>Text</p>","Nein"]},0)'),/<code>.*code-token-tag.*&lt;p.*Text.*&lt;\/p.*<\/code>/);
run('view="home";render()');
assert.match(elements['#learning-footer'].innerHTML,/Lernpfad und Fragen/);
assert.doesNotMatch(elements['#content'].innerHTML,/class="path glass"/);
console.log('PASS: kompakter Footer mit Pfad- und Fragenwahl, Frage vor Lernhinweis und HTML-Code eingerückt und maskiert.');

ui.nextPathState=structuredClone(owner);
run('state=normalizeState(nextPathState);view="course";state.current=4');
assert.equal(run('nextLearningTopicMarkup()'),'');
run('state.done=[0,1,2,3,4]');
assert.match(run('nextLearningTopicMarkup()'),/Nächstes Thema · HTML 02/);
run('state.topics[1].done=[0,1,2,3,4]');
assert.match(run('nextLearningTopicMarkup()'),/Nächstes Thema · HTML 03/);
run('state.topics.forEach(topic=>topic.done=topic.course.chapters.map((_,index)=>index))');
assert.match(run('nextLearningTopicMarkup()'),/alle freigegebenen Lernpfade abgeschlossen/);

const highlighted = run(`highlightHtml('<a href="status.html">Status</a><!-- Hinweis -->')`);
assert.match(highlighted, /code-token-attribute">href/);
assert.match(highlighted, /code-token-value">&quot;status.html&quot;/);
assert.match(highlighted, /code-token-comment">&lt;!-- Hinweis --&gt;/);
assert.doesNotMatch(run(`highlightHtml('<script>alert(1)</script>')`), /<script>/);
console.log('PASS: Farben für HTML-Tags, Attribute, Werte und Kommentare, HTML bleibt Text.');

const configured = await json('/api/state');
configured.topics[0].course.game = {kind:'stack',seconds:120,levels:[gameRules.presets.stack[0]]};
const saved = await json('/api/state','owner','PUT',configured);
assert.equal(saved.topics[0].course.game.kind,'stack');
assert.equal(saved.topics[0].course.game.levels.length,1);
saved.topics[0].course.game.seconds = 301;
assert.equal((await request('/api/state','owner','PUT',saved)).status,400);
saved.topics[0].course.game = null;
assert.equal((await json('/api/state','owner','PUT',saved)).topics[0].course.game,null);
console.log('PASS: Eigene Spiellevels speichern, Spielzeit validieren und Bonusspiel deaktivieren.');

const cssQuestions = cssPractice.flatMap(topic => topic.course.chapters);
assert.equal(cssPractice.length, 4);
assert(cssPractice.every(topic => topic.course.chapters.length === 5));
assert.equal(new Set(cssQuestions.map(item => item.question)).size, 20);
assert.equal(cssQuestions.filter(item => item.format === 'fill').length, 9);

const cssDb = new DatabaseSync(':memory:');
cssDb.exec(readFileSync(new URL('../migrations/0001_access.sql', import.meta.url), 'utf8'));
cssDb.exec(readFileSync(new URL('../migrations/0007_class_teachers.sql', import.meta.url), 'utf8'));
cssDb.exec('CREATE TABLE pi_migrations (name TEXT PRIMARY KEY)');
cssDb.prepare('INSERT INTO app_state VALUES (1, ?, 1)').run(JSON.stringify(seed));
cssDb.exec("INSERT INTO learning_groups VALUES ('class', 'HTML-Kurs'), ('other', 'Andere Gruppe')");
installCssPractice(cssDb, cssPractice);
installCssPractice(cssDb, cssPractice);
const cssState = cssDb.prepare('SELECT data, version FROM app_state').get();
assert.equal(cssState.version, 2);
assert.equal(cssState.data, JSON.stringify({ ...seed, topics: [...seed.topics, ...cssPractice] }));
assert.deepEqual(
  cssDb.prepare("SELECT topic_id FROM topic_assignments WHERE group_id = 'class' ORDER BY topic_id").all().map(row => row.topic_id),
  cssPractice.map(topic => topic.id).sort(),
);
assert.equal(cssDb.prepare("SELECT count(*) AS count FROM topic_assignments WHERE group_id = 'other'").get().count, 0);
cssDb.close();
console.log('PASS: 20 CSS-Aufgaben, 9 Lückentexte, bestehender Katalog und einmalige Kursfreigabe.');

const imageDraft=await json('/api/state');
const imageTopic=imageDraft.topics[0];
const pictureAnswers=[
  {id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.png',alt:'Schaltung A'},
  {id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.jpg',alt:'Schaltung B'}
];
Object.assign(imageTopic.course.chapters[0],{format:'image',answers:pictureAnswers,correct:1});
assert.equal((await request('/api/state','owner','PUT',imageDraft)).status,400);
env.mediaExists=id=>pictureAnswers.some(image=>image.id===id);
await json('/api/state','owner','PUT',imageDraft);
await json('/api/assignments','owner','PUT',{groupId:group,topicIds:[imageTopic.id]});
const studentImageState=await json('/api/state','learner');
assert.equal(studentImageState.topics[0].course.chapters[0].correct,-1);
assert.deepEqual(studentImageState.topics[0].course.chapters[0].answers,pictureAnswers);
assert.equal((await request('/api/media-access?id='+pictureAnswers[0].id,'learner')).status,200);
const imageResult=await json('/api/quiz','learner','POST',{topicId:imageTopic.id,chapter:0,answer:1});
assert(imageResult.topics[0].done.includes(0));
const imageSolution=await json('/api/solution','learner','POST',{topicId:imageTopic.id,chapter:0});
assert.deepEqual(imageSolution.answers,[pictureAnswers[1]]);
ui.imageChapter=imageDraft.topics[0].course.chapters[0];
assert.match(run('quizFields(imageChapter,1)'),/<img class="answer-image".*Schaltung B/);
console.log('PASS: Bildauswahl speichern, anzeigen, auswerten und als Lösung öffnen.');

const calculationDraft=await json('/api/state');
const circuit=calculationDraft.topics.find(topic=>topic.id===imageTopic.id);
const targets=[
  {label:'Diodenstrom',unit:'mA',value:13.03,tolerance:0.05},
  {label:'Kondensatorspannung nach 2τ',unit:'V',value:4.32,tolerance:0.01}
];
Object.assign(circuit.course.chapters[0],{
  format:'calculation',correct:0,answers:targets,givens:['R1 = 330 Ω','D1: U_F = 0,7 V'],diagram:pictureAnswers[0]
});
await json('/api/state','owner','PUT',calculationDraft);
const circuitState=await json('/api/state','learner');
const publicQuestion=circuitState.topics[0].course.chapters[0];
assert.deepEqual(publicQuestion.answers,targets.map(({label,unit})=>({label,unit})));
assert.equal((await request('/api/quiz','learner','POST',{topicId:circuit.id,chapter:0,answer:['13 mA','4.32']})).status,400);
const wrongCircuit=await json('/api/quiz','learner','POST',{topicId:circuit.id,chapter:0,answer:['13,02','4,25']});
assert.equal(wrongCircuit.topics[0].practice[0].last,'wrong');
const solvedCircuit=await json('/api/quiz','learner','POST',{topicId:circuit.id,chapter:0,answer:['13,02','4.33']});
assert.equal(solvedCircuit.topics[0].practice[0].last,'right');
assert.deepEqual((await json('/api/solution','learner','POST',{topicId:circuit.id,chapter:0})).answers,targets);
ui.circuitQuestion=publicQuestion;
assert.match(run('quizFields(circuitQuestion,["13,02","4.33"])'),/Kondensatorspannung nach 2τ \[V\]/);
assert.match(run('quizFields(circuitQuestion)'),/R1 = 330 Ω/);
console.log('PASS: Schema, Vorgaben, zwei Sollwerte, Dezimalkomma, Toleranz und Lösung.');
