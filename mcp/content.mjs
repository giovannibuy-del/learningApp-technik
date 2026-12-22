import { randomUUID } from 'node:crypto';

const fields = ['title','subtitle','content','contentHtml','question','questionHtml','format','answers','correct',
  'method','template','extras','maximum','explanation','explanationHtml','minutes','givens','diagram','image','video','repetition'];
const required = ['title','subtitle','content','question','answers','correct','explanation'];
const id = { type:'string', minLength:1 };
const chapter = { type:'integer', minimum:1 };
function schema(properties, mandatory=[]){
  return {type:'object',properties,required:mandatory,additionalProperties:false};
}
const changes = schema(Object.fromEntries(fields.map(key=>[key,{}])));
export const tools = [
  {name:'create_learning_paths',description:'Legt nach ausdrücklicher Freigabe mehrere neue Netzwerk-Lernpfade in einem Schritt an. Bestehende Lernpfade bleiben erhalten.',
   inputSchema:schema({courses:{type:'array',minItems:1,maxItems:10,items:{type:'object'}},apply:{const:true}},['courses','apply']),
   annotations:{readOnlyHint:false,destructiveHint:false}},
  {name:'search_courses',description:'Durchsucht Lernpfade und Aufgabentitel. Ohne Suchtext wird der Katalog angezeigt.',
    inputSchema:schema({query:{type:'string'}}),annotations:{readOnlyHint:true}},
  {name:'read_chapter',description:'Liest eine bearbeitbare Aufgabe. Aufgabennummern beginnen bei 1.',
    inputSchema:schema({courseId:id,chapter},['courseId','chapter']),annotations:{readOnlyHint:true}},
  {name:'preview_chapter',description:'Erstellt eine Vorschau für eine Änderung oder eine neue Aufgabe. Ohne Aufgabennummer wird angehängt.',
    inputSchema:schema({courseId:id,chapter,changes},['courseId','changes']),annotations:{readOnlyHint:true}},
  {name:'apply_chapter',description:'Speichert eine zuvor angezeigte Vorschau. Erst nach ausdrücklicher Freigabe durch den Benutzer aufrufen.',
    inputSchema:schema({previewId:id},['previewId']),annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:false,openWorldHint:false}}
];

export function contentTools(api){
  const previews=new Map();
  function editable(state,topic){
    return state.user.role==='admin'||(state.user.role==='teacher'&&topic.editable===true);
  }
  async function stateForEditing(){
    const state=await api('/api/state');
    if(!['admin','teacher'].includes(state.user?.role))throw new Error('Ein Admin- oder Lehrpersonenkonto ist erforderlich.');
    return state;
  }
  function lookup(state,courseId){
    const topic=state.topics.find(item=>item.id===courseId);
    if(!topic||!editable(state,topic))throw new Error('Dieser Lernpfad steht nicht zur Bearbeitung zur Verfügung.');
    return topic;
  }
  return async (name,args={})=>{
    if(!args||typeof args!=='object'||Array.isArray(args))throw new Error('Ungültige Parameter.');
    if(name==='apply_chapter'){
      const pending=previews.get(args.previewId);
      if(!pending||pending.expires<=Date.now())throw new Error('Die Vorschau ist abgelaufen. Erstelle eine neue Vorschau.');
      previews.delete(args.previewId);
      const state=await stateForEditing();
      if(state.version!==pending.version||state.user.id!==pending.userId)throw new Error('Lumio wurde inzwischen geändert. Erstelle eine neue Vorschau.');
      const topic=lookup(state,pending.courseId);
      const course=structuredClone(topic.course);
      course.chapters[pending.index]=pending.after;
      const topics=state.user.role==='teacher'?[{id:topic.id,course}]:
        state.topics.map(item=>({id:item.id,course:item.id===topic.id?course:item.course}));
      const payload={topics,version:pending.version};
      if(state.user.role==='admin')payload.companion=state.companion;
      const saved=await api('/api/state',payload);
      return {saved:true,courseId:topic.id,chapter:pending.index+1,version:saved.version};
    }
    const state=await stateForEditing();
    if(name==='create_learning_paths'){
      if(state.user.role!=='admin'||args.apply!==true)throw new Error('Admin-Freigabe erforderlich.');
      const courses=args.courses;
      if(!Array.isArray(courses)||!courses.length||courses.length>10)throw new Error('Erwartet 1 bis 10 Lernpfade.');
      const titles=new Set(state.topics.map(topic=>topic.course.title.trim().toLowerCase()));
      const topics=state.topics.map(({id,course})=>({id,course}));
      for(const course of courses){
        if(typeof course?.title!=='string'||!course.title.trim()||!Array.isArray(course.chapters)||!course.chapters.length||course.chapters.length>20)
          throw new Error('Jeder Lernpfad benötigt einen Titel und 1 bis 20 Aufgaben.');
        const key=course.title.trim().toLowerCase();
        if(titles.has(key))throw new Error('Lernpfad existiert bereits: '+course.title);
        titles.add(key);
        topics.push({course:{title:course.title.trim(),kind:'network-training',chapters:course.chapters}});
      }
      const saved=await api('/api/state',{topics,companion:state.companion,version:state.version});
      return {courses:saved.topics.slice(-courses.length).map(({id,course})=>({id,title:course.title,chapters:course.chapters.length}))};
    }
    if(name==='search_courses'){
      if(args.query!==undefined&&typeof args.query!=='string')throw new Error('Der Suchtext muss Text sein.');
      const query=(args.query??'').trim().toLowerCase();
      return {courses:state.topics.map(item=>({
        id:item.id,title:item.course.title,editable:editable(state,item),
        chapters:item.course.chapters.map((entry,index)=>({chapter:index+1,title:entry.title}))
      })).filter(item=>!query||[item.title,...item.chapters.map(entry=>entry.title)].some(title=>title.toLowerCase().includes(query)))};
    }
    if(!['read_chapter','preview_chapter'].includes(name))throw new Error('Unbekanntes Werkzeug.');
    const topic=lookup(state,args.courseId);
    const index=args.chapter===undefined?topic.course.chapters.length:args.chapter-1;
    if(args.chapter!==undefined&&(!Number.isInteger(args.chapter)||index<0||index>=topic.course.chapters.length)){
      throw new Error('Ungültige Aufgabennummer.');
    }
    const before=topic.course.chapters[index]??null;
    if(name==='read_chapter'){
      if(!before)throw new Error('Aufgabennummer erforderlich.');
      return {courseId:topic.id,chapter:index+1,content:before};
    }
    const patch=args.changes;
    if(!patch||Array.isArray(patch)||typeof patch!=='object'||!Object.keys(patch).length||
       !Object.keys(patch).every(key=>fields.includes(key)))throw new Error('Keine gültigen Änderungen angegeben.');
    const limit=['html-practice','css-practice'].includes(topic.course.kind)?5:topic.course.kind==='network-training'?20:12;
    if(!before&&index>=limit)throw new Error('Dieser Lernpfad hat bereits die maximale Anzahl Aufgaben.');
    const after={...before,...patch};
    for(const key of ['content','question','explanation']){
      if(Object.hasOwn(patch,key)&&!Object.hasOwn(patch,key+'Html'))delete after[key+'Html'];
    }
    for(const [key,value] of Object.entries(patch)){
      if(value===null&&!required.includes(key))delete after[key];
    }
    if(required.some(key=>after[key]==null))throw new Error('Die Aufgabe braucht Titel, Untertitel, Lerninhalt, Frage, Antworten, Lösung und Erklärung.');
    for(const [token,pending] of previews)if(pending.expires<=Date.now())previews.delete(token);
    if(previews.size>=30)previews.delete(previews.keys().next().value);
    const previewId=randomUUID();
    previews.set(previewId,{version:state.version,userId:state.user.id,courseId:topic.id,index,after,expires:Date.now()+15*60_000});
    return {previewId,courseId:topic.id,chapter:index+1,before,after};
  };
}
