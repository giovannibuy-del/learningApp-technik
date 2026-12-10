import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { hash, newToken } from './student-login.mjs';

const [, , database, groupName] = process.argv;
const list = readFileSync(0,'utf8').split(/\r?\n/).map(name=>name.trim()).filter(Boolean);
if (!database || !groupName || groupName.length>100 || list.length<1 || list.length>100
    || new Set(list).size!==list.length || list.some(name=>name.length>100 || /[\u0000-\u001f]/.test(name))) {
  throw new Error('Aufruf: Namen zeilenweise an provision-students.mjs SQLite-Datei Gruppenname übergeben.');
}
const db = new DatabaseSync(database,{enableForeignKeyConstraints:true});
db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE');
try {
  if(db.prepare('SELECT 1 FROM learning_groups WHERE name=?').get(groupName)){
    throw new Error('Diese Gruppe existiert bereits. Ein erneuter Aufruf würde neue Zugangsdaten erzeugen.');
  }
  const row = db.prepare('SELECT data FROM app_state WHERE id=1').get();
  if(!row) throw new Error('LernApp zuerst initialisieren.');
  let data = JSON.parse(row.data);
  if(data.chunks) {
    const chunks = db.prepare('SELECT data FROM state_chunks WHERE token=? ORDER BY part').all(data.token);
    if(chunks.length!==data.chunks) throw new Error('Der Lernstand ist unvollständig.');
    data = JSON.parse(chunks.map(part=>part.data).join(''));
  }
  const topics=data.topics.filter(topic=>['html-practice','css-practice'].includes(topic.course.kind));
  if(!topics.length) throw new Error('Keine HTML-Lernpfade vorhanden.');
  const group=randomUUID();
  db.prepare('INSERT INTO learning_groups VALUES (?,?)').run(group,groupName);
  const assign=db.prepare('INSERT INTO topic_assignments VALUES (?,?)');
  for(const topic of topics) assign.run(group,topic.id);
  const member=db.prepare("INSERT INTO members(id,email,user_id,name,role,group_id,active) VALUES (?,?,?,?,'user',?,1)");
  const saveCode=db.prepare('INSERT INTO student_codes VALUES (?,?)');
  const codes=[];
  for(const name of list){
    const id=randomUUID(), slot=id+'@student.lumio.invalid', code=newToken();
    member.run(id,slot,'pi:'+slot,name,group);
    saveCode.run(hash(code),id);
    codes.push(name+'\t'+code);
  }
  db.exec('COMMIT');
  process.stdout.write('Name\tPersönlicher Lumio-Code\n'+codes.join('\n')+'\n');
} catch(error){
  db.exec('ROLLBACK');
  throw error;
} finally {
  db.close();
}
