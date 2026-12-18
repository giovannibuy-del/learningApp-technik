import assert from 'node:assert/strict';
import { contentTools } from '../mcp/content.mjs';

const entry={title:'Aufgabe',subtitle:'HTML',content:'Alt',contentHtml:'<p>Alt</p>',question:'Frage?',answers:['A','B'],correct:0,explanation:'Lösung'};
const makeTopic=(id,editable)=>({id,editable,course:{title:id,chapters:[structuredClone(entry)]}});
let state={version:1,user:{id:'teacher',role:'teacher'},topics:[makeTopic('HTML',true),makeTopic('CSS',false)]};
let writes=0;
const call=contentTools(async(path,payload)=>{
  assert.equal(path,'/api/state');
  if(payload){
    assert.deepEqual(payload.topics.map(t=>t.id),['HTML']);
    assert.equal(payload.version,state.version);
    state.topics[0].course=structuredClone(payload.topics[0].course);
    state.version++;
    writes++;
  }
  return structuredClone(state);
});
assert.equal((await call('search_courses',{query:'css'})).courses[0].editable,false);
await assert.rejects(call('read_chapter',{courseId:'CSS',chapter:1}),/Bearbeitung/);
const preview=await call('preview_chapter',{courseId:'HTML',chapter:1,changes:{content:'Neu'}});
assert.equal(writes,0);
assert.equal(preview.before.content,'Alt');
assert.equal(preview.after.contentHtml,undefined);
await call('apply_chapter',{previewId:preview.previewId});
assert.equal(writes,1);
assert.equal(state.topics[0].course.chapters[0].content,'Neu');
await assert.rejects(call('apply_chapter',{previewId:preview.previewId}),/abgelaufen/);
const adding=await call('preview_chapter',{courseId:'HTML',changes:entry});
await call('apply_chapter',{previewId:adding.previewId});
assert.equal(state.topics[0].course.chapters.length,2);
const stale=await call('preview_chapter',{courseId:'HTML',chapter:1,changes:{content:'Veraltet'}});
state.version++;
await assert.rejects(call('apply_chapter',{previewId:stale.previewId}),/inzwischen/);
state.user.role='user';
await assert.rejects(call('search_courses'),/konto/);
console.log('PASS: MCP-Suche, Rechte, Vorschau, Speichern, neue Aufgabe und Versionskonflikt.');
