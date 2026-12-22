function attachmentHTML(row){
 if(!row.filename)return '';
 const url='/api/submission-file?id='+encodeURIComponent(row.id);
 return `<div class="solution-file">${row.preview?`<img loading="lazy" src="${url}&amp;preview=1" alt="Abgegebenes Bild · ${esc(row.filename)}">`:''}
 <a href="${url}" download>Herunterladen · ${esc(row.filename)}</a></div>`;
}
function readSolutionFile(file){
 return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onerror=()=>reject(Error('Datei konnte nicht gelesen werden.'));
   reader.onload=()=>resolve(reader.result.split(',')[1]);
   reader.readAsDataURL(file);
 });
}
async function selectSolutionFile(input){
 const form=input.form,file=input.files[0];
 if(!file)return;
 input.value='';
 if(!file.size||file.size>5*1024*1024||file.name.length>200)
   return toast('Bitte eine nicht leere Datei bis 5 MB mit höchstens 200 Zeichen im Namen wählen.');
 form.solutionFile=file;
 const info=form.querySelector('.solution-file');
 info.hidden=false;
 info.querySelector('span').textContent=file.name+' · '+Math.ceil(file.size/1024)+' KB';
 const img=info.querySelector('img');
 img.hidden=true;
 img.removeAttribute('src');
 if(/^image\/(jpeg|png|webp|gif)$/.test(file.type)){
   try{
     const data=await readSolutionFile(file);
     if(form.solutionFile!==file)return;
     img.src='data:'+file.type+';base64,'+data;
     img.hidden=false;
   }catch(e){toast(e.message)}
 }
}
function removeSolutionFile(form){
 form.solutionFile=null;
 const info=form.querySelector('.solution-file');
 info.hidden=true;
 info.querySelector('img').removeAttribute('src');
}
function writtenLesson(c){
 const r=c.submission;
 return lessonVideo(c)+(r?`<h4>Deine Lösung</h4><p class="written-text">${esc(r.answer)}</p>${attachmentHTML(r)}
 <strong>${r.points===null?'Abgegeben · Bewertung ausstehend':r.points+' von '+c.maximum+' Punkten'}</strong>`:
 !serverMode||sessionUser.role!=='user'?'<p>Vorschau · Lernende können Text, eine Datei oder ein Foto abgeben.</p>':
 `<form onsubmit="event.preventDefault();sendSolution(this)"><fieldset class="solution-fields"><legend>Deine Lösung</legend>
 <p>Schreibe einen Text oder füge eine Datei oder ein Foto hinzu. Du kannst auch beides kombinieren.</p>
 <label>Antwort<textarea name="answer" maxlength="10000"></textarea></label>
 <div class="solution-actions">
 <button type="button" class="secondary" onclick="this.nextElementSibling.click()">Datei oder Bild wählen</button>
 <input hidden type="file" onchange="selectSolutionFile(this)">
 <button type="button" class="secondary" onclick="this.nextElementSibling.click()">Foto aufnehmen</button>
 <input hidden type="file" accept="image/*" capture="environment" onchange="selectSolutionFile(this)">
 </div><p>Ein Anhang bis 5 MB. Eine neue Auswahl ersetzt den bisherigen Anhang.</p>
 <div class="solution-file" hidden><span role="status"></span><img alt="Vorschau des gewählten Bildes" hidden>
 <button class="secondary" type="button" onclick="removeSolutionFile(this.form)">Anhang entfernen</button></div></fieldset>
 <p>Nach der Abgabe kannst du deine Lösung nicht mehr ändern.</p><button class="primary">Lösung abgeben</button></form>`);
}
async function sendSolution(form){
 const topic=state.topics[state.activeTopic],task=topic.course.chapters[state.current].task;
 const answer=form.elements.answer.value.trim();
 const selected=form.solutionFile;
 if(!answer&&!selected)return toast('Bitte Text, eine Datei oder ein Foto hinzufügen.');
 const button=form.querySelector('button.primary'),fields=form.querySelector('fieldset');
 if(button.disabled)return;
 fields.disabled=button.disabled=true;
 button.textContent='Wird abgegeben …';
 try{
   const file=selected?{name:selected.name,data:await readSolutionFile(selected)}:undefined;
   await saveQueue;
   const complete=learningTopicComplete(topic);
   applyServerData(await api('/api/submissions','POST',{topicId:topic.id,task,answer,file}));
   if(view==='course'&&state.topics[state.activeTopic]?.id===topic.id){
     const game=typeof learningGames==='undefined'?null:learningGames;
     game?.autoStart(complete,state.topics[state.activeTopic]);
     render();
   }
   toast('Lösung abgegeben.');
 }catch(e){toast(e.message);fields.disabled=button.disabled=false;button.textContent='Lösung abgeben'}
}
let inboxButton;
if(serverMode&&(sessionUser.role==='teacher'||sessionUser.role==='admin')){
 inboxButton=document.createElement('button');
 inboxButton.className='nav';
 inboxButton.dataset.view='inbox';
 inboxButton.onclick=()=>navigate('inbox');
 document.querySelector('[data-view="admin"]').before(inboxButton);
 inboxButton.innerHTML='<span aria-hidden="true">▣</span> Abgaben<small hidden></small>';
 refreshCount();
 setInterval(()=>{if(!document.hidden)refreshCount()},30000);
}
async function refreshCount(){
 try{
   const rows=await api('/api/submissions');
   const count=rows.filter(r=>r.points===null).length;
   const badge=inboxButton.querySelector('small');
   badge.textContent=count?String(count):'';
   badge.hidden=!count;
   inboxButton.setAttribute('aria-label',count?`Abgaben · ${count} offen`:'Abgaben');
   return rows;
 }catch(e){toast(e.message)}
}
async function renderInbox(){
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el===inboxButton));
 document.querySelector('#breadcrumb').textContent='Abgaben';
 const root=document.querySelector('#content');
 root.innerHTML=heading('MELDUNGEN','Abgaben','Offene Lösungen stehen oben. Wähle eine Abgabe zum Bewerten.');
 const rows=await refreshCount();
 if(view!=='inbox'||!rows)return;
 if(!rows.length)root.insertAdjacentHTML('beforeend','<p>Noch keine Abgaben.</p>');
 for(const r of rows){
   const card=document.createElement('details');
   card.className='admin-card glass submission';
   card.innerHTML=`<summary>${esc(r.team)} · <b>${esc(r.name)}</b> · ${esc(r.title)} · ${esc(r.created)} UTC<br>
   ${r.points===null?'Offen':r.points+' / '+r.maximum+' Punkte · '+esc(r.grader)+(r.admin_locked?' (Admin)':'')}</summary><div></div>`;
   root.append(card);
   const detail=card.querySelector('div');
   card.ontoggle=async()=>{
     if(!card.open||detail.dataset.loaded)return;
     detail.dataset.loaded='true';
     detail.textContent='Wird geladen …';
     try{
       const c=await api('/api/submissions?id='+encodeURIComponent(r.id));
       detail.innerHTML=`<div class="written-text">${formattedChapterText(c,'content')}</div>${c.image?`<img class="lesson-image" src="${esc(c.image)}" alt="Kapitelbild">`:''}
       <div class="question-prompt">${questionPrompt(c.question,'HTML',c.questionHtml)}</div>${lessonVideo(c)}<h4>Lösung</h4><p class="written-text">${esc(c.answer)}</p>${attachmentHTML(c)}
       ${r.admin_locked&&sessionUser.role!=='admin'?'Vom Admin abschliessend bewertet.':`<form><label>Punkte von ${r.maximum}<input name="points" type="number" required min="0" max="${r.maximum}" value="${r.points??''}"></label>
       <button class="primary">${sessionUser.role==='admin'?'Als Admin verbindlich bewerten':'Bewertung speichern'}</button></form>`}`;
       const form=detail.querySelector('form');
       if(form)form.onsubmit=async e=>{
         e.preventDefault();
         const button=form.querySelector('button');
         button.disabled=true;
         try{
           await api('/api/submissions','PUT',{id:r.id,points:Number(form.elements.points.value)});
           toast('Bewertung gespeichert.');
           if(view==='inbox')renderInbox();
         }catch(error){toast(error.message);button.disabled=false}
       };
     }catch(e){detail.textContent='';delete detail.dataset.loaded;toast(e.message)}
   };
 }
}

function clozeEditor(c){
 return `<fieldset id="gaps" ${c.method==='cloze'?'':'hidden disabled'} oninput="previewGaps(this.form)">
 <label for="gap-text">Lückentext</label>
 <p>Markiere ein Wort oder eine Wortgruppe und wähle „Lücke erstellen“. Die doppelten Klammern kennzeichnen die richtige Lösung.</p>
 <textarea id="gap-text" name="template" required maxlength="5000" placeholder="Die [[Sonne]] wärmt die [[Erde]].">${esc(c.template||'')}</textarea>
 <button type="button" class="secondary" onclick="markGap(this.form)">+ Lücke erstellen</button>
 <label>Ablenker (optional) · einer pro Zeile<textarea class="short" name="extras" placeholder="Mond">${esc((c.extras||[]).join('\n'))}</textarea></label>
 <strong>Vorschau</strong><div class="gap-copy" id="gap-preview">${c.template?esc(c.template.replace(/\[\[.*?\]\]/g,' ____ ')):'Noch keine Lücken'}</div>
 <p>1 Punkt pro Lücke · bis zu 20 Lücken und 20 Ablenker mit je 100 Zeichen</p></fieldset>`;
}
function markGap(form){
 const t=form.elements.template,a=t.selectionStart,b=t.selectionEnd;
 const word=t.value.slice(a,b).trim();
 if(!word||/[\[\]\n]/.test(word))return toast('Markiere zuerst den gewünschten Text.');
 t.setRangeText('[['+word+']]',t.value.indexOf(word,a),t.value.indexOf(word,a)+word.length,'end');
 t.focus();
 previewGaps(form);
}
function readCloze(form){
 const template=form.elements.template.value;
 const extras=form.elements.extras.value.split('\n').map(x=>x.trim()).filter(Boolean);
 const parts=template.split(/\[\[([^\[\]\n]+)\]\]/g);
 if(template.length>5000||parts.length<3||parts.length>41||extras.length>20||
    parts.some(x=>/\[\[|\]\]/.test(x)))return;
 const key=parts.filter((_,i)=>i%2).map(x=>x.trim());
 if([...key,...extras].some(x=>!x||x.length>100))return;
 return {template,extras,key,segments:parts.filter((_,i)=>!(i%2))};
}
function previewGaps(form){
 const data=readCloze(form);
 document.getElementById('gap-preview').textContent=data?
 data.segments.join(' ____ ')+'\nLösungen · '+data.key.join(' · ')+(data.extras.length?'\nAblenker · '+data.extras.join(' · '):''):
 'Markiere 1 bis 20 Lücken mit [[…]] und prüfe die Zeichenlängen.';
}

function mountCloze(){
 const root=document.getElementById('cloze-game');
 if(!root)return;
 const topic=state.topics[state.activeTopic],chapter=state.current;
 const c=topic.course.chapters[chapter];
 let {segments,tiles,attempt}=c;
 if(!segments){
   if(!c.template)return;
   const parts=c.template.split(/\[\[([^\[\]\n]+)\]\]/g);
   segments=parts.filter((_,i)=>!(i%2));
   tiles=parts.filter((_,i)=>i%2).map(x=>x.trim()).concat(c.extras).sort(()=>Math.random()-.5);
 }
 const slots=segments.slice(1).map(()=>null);
 if(attempt)attempt.placement.forEach((word,i)=>slots[i]=tiles.findIndex((v,j)=>v===word&&!slots.includes(j)));
 let selected=null,busy=false,drag=null;
 root.innerHTML=`<p>Ziehe die Bausteine in die Lücken oder wähle zuerst einen Baustein und dann eine Lücke. Zwei belegte Lücken tauschen ihre Plätze. Erneutes Auswählen entfernt den Baustein.</p>
 <div class="gap-bank" aria-label="Bausteine"></div><div class="gap-copy"></div>
 <p role="status"></p>
 <div class="lesson-actions gap-actions">
   <button type="button" class="primary check-gaps">Prüfen</button>
   <button type="button" class="secondary clear-gaps">Zurücksetzen</button>
   <button type="button" class="secondary next-gap-question" hidden>Nächste Frage →</button>
 </div>`;
 const bank=root.querySelector('.gap-bank'),copy=root.querySelector('.gap-copy'),status=root.querySelector('[role=status]'),check=root.querySelector('.check-gaps');
 const next=root.querySelector('.next-gap-question');
 next.onclick=()=>openFooterQuestion(chapter+1);
 const chip=(id,index)=>`<button type="button" class="gap-chip" data-tile="${id??''}" data-slot="${index}" aria-pressed="${id!==null&&id===selected}" aria-label="${index<0?'Baustein':'Lücke '+(index+1)} · ${id===null?'leer':esc(tiles[id])}">${id===null?'Lücke '+(index+1):esc(tiles[id])}</button>`;
 function draw(focus){
   bank.innerHTML=tiles.map((_,j)=>slots.includes(j)?'':chip(j,-1)).join('')||'Hier ablegen zum Entfernen';
   copy.innerHTML=segments.map((s,i)=>esc(s)+(i<slots.length?chip(slots[i],i):'')).join('');
   check.disabled=busy||slots.includes(null);
   next.hidden=busy||attempt?.points!==slots.length||chapter+1>=topic.course.chapters.length;
   status.textContent=selected!==null?tiles[selected]+' ausgewählt':attempt?
     attempt.points+' von '+slots.length+' Punkten · '+(attempt.points===slots.length?'Alles richtig!':'Versuche es erneut.'):
     slots.filter(x=>x!==null).length+' von '+slots.length+' Lücken gefüllt';
   if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 function place(id,target){
   const from=slots.indexOf(id);
   if(from!==-1)slots[from]=target<0?null:slots[target];
   if(target>=0)slots[target]=id;
   selected=null;
   attempt=null;
   draw(target<0?'[data-tile="'+id+'"]':'[data-slot="'+target+'"]');
 }
 root.addEventListener('click',e=>{
   const button=e.target.closest('.gap-chip');
   if(!button||busy)return;
   const target=Number(button.dataset.slot),id=button.dataset.tile===''?null:Number(button.dataset.tile);
   if(selected!==null&&selected===id)return place(id,-1);
   if(selected!==null&&target>=0)return place(selected,target);
   selected=id;
   draw(target>=0?'[data-slot="'+target+'"]':'[data-tile="'+id+'"]');
 });
 root.onpointerdown=e=>{
   const b=e.target.closest('.gap-chip');
   if(!b||busy||!e.isPrimary||e.button!==0||!b.dataset.tile)return;
   drag={id:Number(b.dataset.tile),x:e.clientX,y:e.clientY,button:b};
   b.setPointerCapture(e.pointerId);
 };
 root.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   if(!drag.ghost){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
     drag.ghost=document.createElement('span');
     drag.ghost.className='gap-chip gap-ghost';
     drag.ghost.textContent=tiles[drag.id];
     document.body.append(drag.ghost);
   }
   Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
   if(e.clientY<48||e.clientY>innerHeight-48)window.scrollBy(0,e.clientY<48?-24:24);
 };
 root.onpointercancel=()=>{drag?.ghost?.remove();drag=null};
 root.onpointerup=e=>{
   if(!drag||!e.isPrimary)return;
   const {id,ghost}=drag;
   drag=null;
   if(!ghost)return;
   ghost.remove();
   const hit=document.elementFromPoint(e.clientX,e.clientY);
   const slot=hit?.closest('.gap-copy .gap-chip');
   if(slot)place(id,Number(slot.dataset.slot));
   else if(bank.contains(hit))place(id,-1);
   else draw();
 };
 root.querySelector('.clear-gaps').onclick=()=>{
   if(busy)return;
   slots.fill(null);selected=null;attempt=null;draw();
 };
 check.onclick=async()=>{
   if(busy||slots.includes(null))return;
   busy=true;selected=null;draw();
   const placement=slots.map(id=>tiles[id]);
   const complete=learningTopicComplete(topic);
   try{
     await saveQueue;
     const score=await api('/api/cloze','POST',{topicId:topic.id,task:c.task,placement});
     attempt={placement,points:score.points};
     c.attempt=attempt;
     topic.done=topic.done.filter(i=>i!==chapter);
     if(score.points===score.maximum)topic.done.push(chapter);
     if(root.isConnected){
       const game=typeof learningGames==='undefined'?null:learningGames;
       game?.autoStart(complete,topic);
       render();
     }
   }catch(error){toast(error.message)}
   finally{busy=false;draw()}
 };
 draw();
}

function canReadMethods(){
 return serverMode&&(sessionUser.role==='admin'||sessionUser.role==='teacher');
}
if(canReadMethods()){
 const link=document.createElement('button');
 link.className='nav';
 link.dataset.view='methods';
 link.innerHTML='<span aria-hidden="true">?</span> Methoden-FAQ';
 link.onclick=()=>navigate('methods');
 document.querySelector('[data-view="review"]').after(link);
}
async function renderMethods(){
 if(!canReadMethods())return;
 document.querySelector('#breadcrumb').textContent='Methoden-FAQ';
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view==='methods'));
 const root=document.querySelector('#content');
 root.innerHTML=heading('HILFE FÜR LEHRPERSONEN','Aufgabenmethoden',
   'Wähle im Wissenscheck die Aufgabenmethode. Unter «Abgaben» kannst du Freitextlösungen bewerten.')+
   '<div class="method-list" aria-live="polite">Methoden werden geladen …</div>';
 const list=root.querySelector('.method-list');
 try{
   const methods=await api('/api/methods');
   const questions={create:'Wie lege ich die Aufgabe an?',learn:'Wie lösen Lernende die Aufgabe?',score:'Wie wird bewertet?',example:'Beispiel',limits:'Was ist zu beachten?'};
   const illustrations={
     choice:'Auswahlfrage zum HTML-Link mit drei Antwortmöglichkeiten',
     fill:'HTML-Bildtag mit einem Eingabefeld für das fehlende Attribut',
     image:'Zwei Antwortbilder mit Widerstands- und Kondensatorsymbol',
     calculation:'Schaltbild mit 5 Volt und 1 Kiloohm sowie Eingabefeld für den Strom in Milliampere',
     cloze:'Drei Bausteine und ein Satz mit einer belegten und einer leeren Lücke',
     written:'Freitextantwort mit Fotoanhang und einer Bewertung von vier Punkten'
   };
   list.innerHTML=Object.entries(methods).map(([id,m])=>`
     <details class="glass method-card">
       <summary><strong>${esc(m.title)}</strong><span>${esc(m.mode)}</span><p>${esc(m.summary)}</p></summary>
       ${illustrations[id]?`<figure class="method-example-image"><img src="/assets/methods/${id}.png" width="810" height="350" loading="lazy" alt="${esc(illustrations[id])}"><figcaption>Beispielansicht der Aufgabe</figcaption></figure>`:''}
       <dl>${Object.entries(questions).map(([key,q])=>`<div><dt>${q}</dt><dd>${esc(m[key])}</dd></div>`).join('')}</dl>
     </details>`).join('');
 }catch(error){list.textContent=error.message}
}
