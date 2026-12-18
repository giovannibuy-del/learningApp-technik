const loginMode=window.__LUMIO_SERVER__?.loginMode;
const role=sessionUser?.role;
if(serverMode){
document.querySelector('.save-status').innerHTML='<i></i> Mit Server verbunden';
document.querySelector('.profile strong').textContent=sessionUser.name;
document.querySelector('.profile small').textContent=role==='admin'?'Administrator':role==='teacher'?'Klassenlehrer':'Benutzer';
const adminNav=document.querySelector('[data-view="admin"]');
if(role!=='admin'&&role!=='teacher')adminNav.hidden=true;
if(role==='admin'){const btn=document.createElement('button');btn.className='nav';btn.dataset.view='access';btn.innerHTML='<span>♙</span> Benutzer & Gruppen';btn.onclick=()=>navigate('access');adminNav.before(btn);
 const dashboard=document.createElement('button');
 dashboard.className='nav';dashboard.dataset.view='dashboard';dashboard.type='button';
 dashboard.innerHTML='<span aria-hidden="true">◷</span> Lernstand';
 dashboard.setAttribute('aria-label','Lernstand');
 dashboard.onclick=()=>navigate('dashboard');adminNav.before(dashboard);
 if(technicalEdition){
   const settings=document.createElement('button');
   settings.className='nav';settings.dataset.view='settings';settings.type='button';
   settings.innerHTML='<span aria-hidden="true">◉</span> Seiteneinstellungen';
   settings.setAttribute('aria-label','Seiteneinstellungen');
   settings.onclick=()=>navigate('settings');adminNav.after(settings);
   const overview=document.createElement('button');
   overview.className='nav';overview.dataset.view='overview-editor';overview.type='button';
   overview.innerHTML='<span aria-hidden="true">▦</span> Übersicht bearbeiten';
   overview.setAttribute('aria-label','Übersicht bearbeiten');
   overview.onclick=()=>navigate('overview-editor');adminNav.before(overview);
 }
}
if(loginMode==='student'){
  const logout=document.createElement('form');
  logout.method='post';
  logout.action='/abmelden';
  logout.innerHTML='<button class="text-button" type="submit">Abmelden ↗</button>';
  document.querySelector('.header-actions').prepend(logout);
}else if(loginMode!=='local'){
  const signout=document.createElement('a');
  signout.href=loginMode==='cloudflare'?'/cdn-cgi/access/logout':'/signout-with-chatgpt?return_to=%2F';
  signout.target='_top';
  signout.className='signout';
  signout.textContent='Abmelden ↗';
  document.querySelector('.header-actions').prepend(signout);
}
document.querySelector('#info p:last-of-type').textContent=(loginMode==='student'?'Du bist mit deinem persönlichen Lumio-Code angemeldet.':loginMode==='cloudflare'?'Die Anmeldung erfolgt mit einem Cloudflare-Einmalcode per E-Mail.':loginMode==='local'?'Die Anmeldung erfolgt mit einem lokalen Raspberry-Pi-Zugang.':'Die Anmeldung erfolgt über ChatGPT.')
  +' Benutzer sehen nur Lernbereiche, die ihrer Gruppe zugeordnet sind. Lernfortschritt und Inhalte werden auf dem Server gespeichert. Admins verwalten Inhalte, Benutzer und Freigaben.';
}
let serverVersion=window.__LUMIO_SERVER__?.version,saveQueue=Promise.resolve();
const coursePayload=()=>({topics:state.topics.filter(t=>role!=='teacher'||t.editable||!t.id).map(t=>({id:t.id,course:t.course})),companion:state.companion,settings:state.settings});
let lastServerContent=serverMode?JSON.stringify(coursePayload()):'';
function changedClassCourses(snapshot){
 const previous=new Map(JSON.parse(lastServerContent).topics.map(topic=>[topic.id,JSON.stringify(topic.course)]));
 return snapshot.topics.filter(topic=>!topic.id||previous.get(topic.id)!==JSON.stringify(topic.course));
}
async function api(path,method='GET',data,reloadOnForbidden=true){const response=await fetch(path,{method,credentials:'same-origin',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store'});const result=await response.json();if(!response.ok){if(response.status===401||(reloadOnForbidden&&response.status===403)){document.body.innerHTML='';location.reload()}throw Error(result.error||'Die Anfrage ist fehlgeschlagen.')}return result}
function applyServerData(data){const selectedId=state.topics[state.activeTopic]?.id,selectedIndex=state.activeTopic;state=normalizeState(data);const next=state.topics.findIndex(t=>t.id===selectedId);state.activeTopic=next>=0?next:Math.min(selectedIndex,Math.max(0,state.topics.length-1));serverVersion=data.version;lastServerContent=JSON.stringify(coursePayload());storageOK=true}
function scheduleServerSave(){const snapshot=coursePayload(),content=JSON.stringify(snapshot),topic=state.topics[state.activeTopic],current=topic?.current;document.body.dataset.saving='true';const operation=saveQueue.then(async()=>{try{if((role==='admin'||role==='teacher')&&content!==lastServerContent){const data=await api('/api/state','PUT',role==='teacher'?{topics:changedClassCourses(snapshot),version:serverVersion}:{...snapshot,version:serverVersion});applyServerData(data);if(view!=='access')render();toast('Änderungen auf dem Server gespeichert.')}else if(topic?.id){await api('/api/progress','PUT',{topicId:topic.id,current});storageOK=true}document.querySelector('.save-status').innerHTML='<i></i> Auf Server gespeichert'}catch(error){storageOK=false;document.querySelector('.save-status').textContent='Nicht gespeichert';toast(error.message)}finally{document.body.dataset.saving='false'}});saveQueue=operation;return operation}
async function deleteServerTopic(id){
 if(document.body.dataset.saving==='true')return;
 document.body.dataset.saving='true';
 try{
   await saveQueue;
   if(!state.topics.some(topic=>topic.id===id))return;
   const payload=coursePayload();
   const topics=payload.topics.filter(topic=>topic.id!==id);
   const data=await api('/api/state','PUT',{...payload,topics,version:serverVersion});
   applyServerData(data);
   editorIndex=0;
   render();
   document.querySelector('.save-status').innerHTML='<i></i> Auf Server gespeichert';
   toast('Oberbegriff gelöscht.');
 }catch(error){
   toast(error.message);
 }finally{
   document.body.dataset.saving='false';
 }
}
async function submitServerQuiz(answer,skip=false,restart=false){
 if(document.body.dataset.saving==='true')return;
 document.body.dataset.saving='true';
 const topic=state.topics[state.activeTopic],chapter=state.current;
 const games=typeof learningGames==='undefined'?null:learningGames;
 const complete=learningTopicComplete(topic);
 try{
   await saveQueue;
   const result=await api('/api/quiz','POST',{topicId:topic.id,chapter,...(skip?{skip:true}:{answer,...(restart?{restart:true}:{})})});
   const y=window.scrollY;
   applyServerData(result);
   const current=state.topics[state.activeTopic];
   if(skip&&current?.id===topic.id&&view==='course'){
     if(chapter+1<current.course.chapters.length){render();window.scrollTo(0,0);focusQuestion();}
     else navigate('review');
     return;
   }
   const launched=!skip&&current?.id===topic.id&&games?.autoStart(complete,current);
   render();
   if(!skip&&typeof reactMilo==='function')reactMilo(result.topics.find(item=>item.id===topic.id)?.practice?.[chapter]?.last,topic.id,chapter);
   window.scrollTo(0,launched?0:y);
   if(launched)focusQuestion();
   else if(current?.id===topic.id&&view==='course'&&state.current===chapter
     &&current.practice?.[chapter]?.wrong===3&&current.automaticSolutions?.[chapter]){
     document.querySelector('#lesson-solution')?.scrollIntoView({block:'nearest'});
   }
   else if(!complete&&current?.id===topic.id&&view==='course'&&technicalEdition)focusNextLearningTopic();
 }catch(error){toast(error.message)}
 finally{document.body.dataset.saving='false'}
}
const siteThemes = {glass:'Leiterplatte · Glas',graphite:'Graphit',midnight:'Mitternacht',nature:'Lumio Natur · Original',tron:'Tron · Neonraster',orbit:'Orbit · Weltraum',scope:'Phosphor · Oszilloskop','liquid-earth':'Liquid Glass · Erde aus dem Orbit'};
const miloStyles = {animated:'Neuer Milo · animiert',neutral:'Neuer Milo · neutrales Standbild',moon:'Mond-Milo · animiert',cat:'Milo-Katze · Original',custom:'Eigene Milo-Dateien'};
let previewMilo;

async function uploadSiteImage(file,allowJpeg=false){
 const extension=file.name.split('.').at(-1).toLowerCase();
 const mime=extension==='gif'?'image/gif':extension==='png'?'image/png':
   allowJpeg&&['jpg','jpeg'].includes(extension)?'image/jpeg':null;
 if(!mime)throw new Error(allowJpeg?'Wähle eine PNG-, JPG- oder GIF-Datei.':'Wähle eine GIF- oder PNG-Datei.');
 if(file.size>5_000_000)throw new Error('Die Grafik darf höchstens 5 MB gross sein.');
 const response=await fetch('/api/media',{method:'POST',headers:{'Content-Type':mime},body:file});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Die Grafik konnte nicht hochgeladen werden.');
 return data.id;
}

function renderSiteSettings(){
 const root=document.querySelector('#content');
 const settings=state.settings;
 const options=(choices,selected)=>Object.entries(choices).map(([id,label])=>
   `<option value="${id}" ${id===selected?'selected':''}>${label}</option>`).join('');
 const availableMilos=Object.fromEntries(Object.entries(miloStyles)
   .filter(([id])=>id!=='custom'||settings.images.neutral));
 document.querySelector('#breadcrumb').textContent='Seiteneinstellungen';
 document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view==='settings'));
 root.innerHTML=heading('ADMINISTRATION','Layout-Vorschau','Probiere Themes und Milo direkt auf dieser Seite aus. Die Auswahl gilt bis zum Verlassen der Vorschau. Die Darstellung für Kursgruppen speicherst du unter «Benutzer & Gruppen».')+`
   <section class="admin-card glass">
     <div class="layout-preview-controls">
       <div><label for="site-theme">Theme</label>
       <select id="site-theme">${options(siteThemes,settings.theme)}</select></div>
       <div><label for="site-milo">Milo</label>
       <select id="site-milo">${options(availableMilos,settings.milo)}</select></div>
     </div>
     <button type="button" class="secondary" id="layout-preview-reset">Vorschau zurücksetzen</button>
   </section>
   <section aria-label="Vorschau der Startkarte" id="layout-preview-sample"></section>
   <form id="theme-background-form" class="admin-card glass theme-background-form">
     <h3>Hintergrundbild</h3>
     <p data-background-theme></p>
     <label for="theme-background-file">Bild hochladen (PNG oder JPG, bis 5 MB)</label>
     <input id="theme-background-file" type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" required>
     <div class="lesson-actions">
       <button class="primary" type="submit">Hintergrund speichern</button>
       <button class="secondary" type="button" data-reset-background>Standardbild verwenden</button>
     </div>
     <p role="status" data-background-status></p>
   </form>`;
 const theme=root.querySelector('#site-theme');
 const milo=root.querySelector('#site-milo');
 const sample=root.querySelector('#layout-preview-sample');
 const backgroundForm=root.querySelector('#theme-background-form');
 const file=backgroundForm.querySelector('input');
 const reset=backgroundForm.querySelector('[data-reset-background]');
 const status=backgroundForm.querySelector('[data-background-status]');
 function showPreview(){
   backgroundForm.querySelector('[data-background-theme]').textContent=
     'Das Bild gilt für alle Gruppen mit dem Theme «'+siteThemes[theme.value]+'».';
   reset.disabled=backgroundForm.querySelector('[type=submit]').disabled||!state.settings.themeBackgrounds[theme.value];
   applyThemeBackground(theme.value);
   document.documentElement.dataset.siteTheme=theme.value;
   previewMilo=milo.value;
   sample.innerHTML=state.topics.length?overviewHeroMarkup(theme.value==='nature',true):`
     <section class="hero hero-without-signals"><div class="hero-content">
       <h2>Mein Lernraum</h2><p>Entdecke deinen nächsten Lernpfad.</p>
       <span class="primary">Kurs starten ↗</span>
     </div></section>`;
   if(typeof paintCompanion==='function')paintCompanion();
 }
 async function saveBackground(useDefault){
   const submit=backgroundForm.querySelector('button[type=submit]');
   if(submit.disabled)return;
   submit.disabled=reset.disabled=true;
   const selected=file.files[0],selectedTheme=theme.value;
   status.textContent=useDefault?'Standardbild wird wiederhergestellt …':'Hintergrundbild wird hochgeladen …';
   const operation=saveQueue.then(async()=>{
     try{
       const image=useDefault?null:await uploadSiteImage(selected,true);
       applyGroupSettings(await api('/api/settings/theme-background','PUT',{theme:selectedTheme,image},false));
       applyThemeBackground(view==='settings'&&theme.isConnected?theme.value:state.settings.theme);
       file.value='';
       status.textContent=(useDefault?'Standardbild wiederhergestellt für «':'Hintergrund gespeichert für «')+siteThemes[selectedTheme]+'».';
     }catch(error){status.textContent=error.message;}
     finally{
       submit.disabled=false;
       reset.disabled=!state.settings.themeBackgrounds[theme.value];
     }
   });
   saveQueue=operation;
 }
 backgroundForm.onsubmit=event=>{event.preventDefault();if(file.files.length)saveBackground(false);};
 reset.onclick=()=>saveBackground(true);
 theme.onchange=milo.onchange=showPreview;
 root.querySelector('#layout-preview-reset').onclick=()=>{
   theme.value=settings.theme;
   milo.value=settings.milo;
   showPreview();
 };
 showPreview();
}

function renderOverviewEditor(){
 const root=document.querySelector('#content');
 const overview=state.settings.overview;
 const slots=[...overview.slots];
 document.querySelector('#breadcrumb').textContent='Übersicht bearbeiten';
 document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view==='overview-editor'));
 root.innerHTML=heading('ADMINISTRATION','Übersicht bearbeiten','Bearbeite Text und Grafik der Startkarte. Ziehe Widgets an die gewünschte Stelle oder wähle ihren Platz über die Auswahllisten. Die gespeicherte Übersicht gilt für alle Konten.')+`
   <form id="overview-editor-form" class="admin-card glass">
     <fieldset class="overview-hero-fields">
       <legend>Startkarte</legend>
       <p>Leere Felder verwenden den Standard des gewählten Themes oder den aktuellen Lernpfad.</p>
       <label for="hero-title">Titel</label>
       <input id="hero-title" name="heroTitle" value="${esc(overview.hero.title)}" placeholder="Standardtitel verwenden" maxlength="100">
       <label for="hero-description">Beschreibung</label>
       <textarea id="hero-description" name="heroDescription" rows="3" maxlength="300">${esc(overview.hero.description)}</textarea>
       <label for="hero-button">Text der Schaltfläche</label>
       <input id="hero-button" name="heroButton" value="${esc(overview.hero.button)}" placeholder="Kurs starten oder Weiterlernen" maxlength="40">
       <label class="choice"><input name="showSignals" type="checkbox" ${overview.hero.showSignals?'checked':''}> Grafik und Beschriftungen rechts anzeigen</label>
       <label for="hero-image">Eigene Grafik für die Startkarte</label>
       <input id="hero-image" name="heroImage" type="file" accept="image/png,image/jpeg,image/gif,.png,.jpg,.jpeg,.gif">
       <p>PNG, JPG oder GIF bis 5 MB. Die Grafik ersetzt die Standardgrafik rechts.</p>
       ${overview.hero.image?`<img class="overview-hero-preview" src="/api/media/${overview.hero.image}" alt="${esc(overview.hero.imageAlt)}">
         <label class="choice"><input name="removeHeroImage" type="checkbox"> Eigene Grafik entfernen</label>`:''}
       <label for="hero-image-alt">Bildbeschreibung (optional)</label>
       <input id="hero-image-alt" name="heroImageAlt" value="${esc(overview.hero.imageAlt)}" maxlength="160">
       <p id="hero-upload-status" role="status"></p>
       <div class="overview-hero-signals">
         ${defaultHeroSignals.map((label,index)=>`<div>
           <label for="hero-signal-${index}">Beschriftung ${index+1}</label>
           <input id="hero-signal-${index}" name="heroSignal${index}" value="${esc(overview.hero.signals[index])}" placeholder="${label}" maxlength="45">
         </div>`).join('')}
       </div>
     </fieldset>
     <h2>Widgets</h2>
     <div class="overview-editor-slots" aria-label="Widget-Slots"></div>
     <p>Zum Verschieben ziehst du den Slot-Titel oder verwendest die Pfeiltasten-Schaltflächen. Leere Slots kannst du mit einem Widget belegen.</p>
     <label for="overview-timer-minutes">Standarddauer des Timers (Minuten)</label>
     <input id="overview-timer-minutes" name="timerMinutes" type="number" min="1" max="120" step="1" required value="${overview.timerMinutes}">
     <p>Jede Person startet, pausiert und stoppt ihren eigenen Timer.</p>
     <button type="submit" class="primary">Übersicht speichern</button>
     <button type="button" class="secondary" onclick="navigate('home')">Übersicht ansehen ↗</button>
   </form>`;
 const form=root.querySelector('form');
 form.elements.heroImage.onchange=()=>{
   if(form.elements.heroImage.files.length)form.elements.showSignals.checked=true;
 };
 const grid=form.querySelector('.overview-editor-slots');
 const options=Object.entries(overviewWidgetNames);
 function draw(focus){
   grid.innerHTML=slots.map((id,index)=>`<section class="overview-editor-slot" data-slot="${index}">
     <label for="overview-widget-${index}" draggable="true" data-drag-from="${index}">Slot ${index+1}</label>
     <select id="overview-widget-${index}" data-select-slot="${index}">
       <option value="">Leer</option>
       ${options.map(([widget,label])=>`<option value="${widget}" ${id===widget?'selected':''}>${label}</option>`).join('')}
     </select>
     <div class="overview-slot-actions">
       <button type="button" class="secondary" data-move="-1" aria-label="Slot ${index+1} nach vorne verschieben" ${index===0?'disabled':''}>←</button>
       <button type="button" class="secondary" data-move="1" aria-label="Slot ${index+1} nach hinten verschieben" ${index===slots.length-1?'disabled':''}>→</button>
     </div>
   </section>`).join('');
   if(focus!==undefined)grid.querySelector('#overview-widget-'+focus).focus();
 }
 function swap(from,to){
   if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=slots.length||to>=slots.length||from===to)return;
   [slots[from],slots[to]]=[slots[to],slots[from]];
   draw(to);
 }
 draw();
 grid.onchange=event=>{
   const index=Number(event.target.dataset.selectSlot);
   if(!Number.isInteger(index))return;
   const id=event.target.value||null;
   const existing=id?slots.indexOf(id):-1;
   if(existing>=0&&existing!==index)slots[existing]=slots[index];
   slots[index]=id;
   draw(index);
 };
 grid.onclick=event=>{
   const button=event.target.closest('[data-move]');
   if(!button)return;
   const index=Number(button.closest('[data-slot]').dataset.slot);
   swap(index,index+Number(button.dataset.move));
 };
 let dragged=null;
 grid.ondragstart=event=>{
   const title=event.target.closest('[data-drag-from]');
   if(!title)return;
   dragged=Number(title.dataset.dragFrom);
   event.dataTransfer.setData('text/plain',String(dragged));
   event.dataTransfer.effectAllowed='move';
 };
 grid.ondragover=event=>{
   if(dragged!==null&&event.target.closest('[data-slot]')){
     event.preventDefault();event.dataTransfer.dropEffect='move';
   }
 };
 grid.ondragend=()=>{dragged=null;};
 grid.ondrop=event=>{
   const target=event.target.closest('[data-slot]');
   if(dragged===null||!target)return;
   event.preventDefault();
   swap(dragged,Number(target.dataset.slot));
   dragged=null;
 };
 form.onsubmit=async event=>{
   event.preventDefault();
   const button=form.querySelector('button[type=submit]');
   if(button.disabled)return;
   button.disabled=true;
   const previous=state.settings;
   const fields=new FormData(form);
   const status=form.querySelector('#hero-upload-status');
   try{
     const file=fields.get('heroImage');
     let image=fields.has('removeHeroImage')?null:overview.hero.image;
     if(file?.name){
       status.textContent='Grafik wird hochgeladen …';
       image=await uploadSiteImage(file,true);
     }
     if(!form.isConnected)return;
     const hero=normalizeOverviewHero({
       title:fields.get('heroTitle'),description:fields.get('heroDescription'),button:fields.get('heroButton'),
       signals:defaultHeroSignals.map((_,index)=>fields.get('heroSignal'+index)),showSignals:fields.has('showSignals'),
       image,imageAlt:fields.get('heroImageAlt')
     });
     state.settings={...previous,overview:{slots:[...slots],timerMinutes:Number(fields.get('timerMinutes')),hero}};
     status.textContent='Übersicht wird gespeichert …';
     await save();
     if(!storageOK){
       state.settings=previous;
       status.textContent='Speichern fehlgeschlagen.';
     }
   }catch(error){status.textContent=error.message;}
   finally{button.disabled=false;}
 };
}

let dashboardTimer;
async function renderLearningDashboard(){
 clearTimeout(dashboardTimer);
 const root=document.querySelector('#content');
 document.querySelector('#breadcrumb').textContent='Lernstand';
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view==='dashboard'));
 root.innerHTML=heading('ADMINISTRATION','Lernstand','Öffne einen Eintrag für Lernfortschritt, Wiederholungen und Lösungsabrufe je Aufgabe.')
   +'<p role="status" id="dashboard-status">Lernstand wird geladen …</p><div id="dashboard-report"></div>';
 const panel=root.querySelector('#dashboard-report'),status=root.querySelector('#dashboard-status');
 const isCurrent=()=>view==='dashboard'&&panel.isConnected;
 let previous;
 async function refresh(){
   if(!isCurrent())return;
   try{
     await saveQueue;
     const {students}=await api('/api/learning-dashboard');
     if(!isCurrent())return;
     status.textContent='';
     const snapshot=JSON.stringify(students);
     if(snapshot===previous)return;
     previous=snapshot;
     const open=new Set([...panel.querySelectorAll('details[open]')].map(details=>details.dataset.student));
     const focused=document.activeElement?.parentElement?.dataset.student;
     const report=students.map(student=>{
       const counts=student.topics.reduce((sum,topic)=>({solved:sum.solved+topic.solved,total:sum.total+topic.total,open:sum.open+topic.difficulties.filter(item=>item.pending).length,views:sum.views+(topic.solutions??[]).reduce((total,item)=>total+item.views,0)}),{solved:0,total:0,open:0,views:0});
       return `<details class="admin-card glass dashboard-student" data-student="${esc(student.id)}" ${open.has(student.id)?'open':''}>
         <summary><strong>${esc(student.name)}</strong><span>${esc(student.group||'Ohne Gruppe')}${student.active?'':' · deaktiviert'}</span>
           <span>${counts.solved}/${counts.total} gelöst · ${counts.open} offen zur Wiederholung · ${counts.views} ${counts.views===1?'Lösungsabruf':'Lösungsabrufe'}</span></summary>
         ${student.topics.length?student.topics.map(topic=>`<div class="dashboard-topic"><h3>${esc(topic.title)} · ${topic.solved}/${topic.total}</h3>
           ${topic.difficulties.length?`<ul>${topic.difficulties.map(item=>`<li>${esc(item.title)} · ${item.wrong} Fehlversuche · ${item.skips} übersprungen · ${item.pending?'Wiederholung offen':'inzwischen gelöst'}</li>`).join('')}</ul>`:''}
           ${(topic.solutions??[]).length?`<h4>Lösungsabrufe</h4><ul>${topic.solutions.map(item=>`<li>
             ${esc(item.title)} · ${item.manual}× selbst geöffnet · ${item.automatic}× nach drei Fehlversuchen angezeigt${item.unknown?` · ${item.unknown}× Herkunft unbekannt`:''} · zuletzt ${new Date(item.lastViewedAt).toLocaleString('de-CH')}</li>`).join('')}</ul>`:''}
         </div>`).join(''):'<p>Keine Lernpfade freigegeben.</p>'}
       </details>`;
     }).join('');
     panel.innerHTML=report||'<p>Keine Studierenden angelegt.</p>';
     if(focused){
       [...panel.querySelectorAll('details')].find(details=>details.dataset.student===focused)
         ?.querySelector('summary')?.focus({preventScroll:true});
     }
   }catch(error){
     if(isCurrent())status.textContent='Lernstand konnte nicht geladen werden. '+error.message;
   }finally{
     if(isCurrent())dashboardTimer=setTimeout(refresh,5000);
   }
 }
 await refresh();
}
function memberEditor(groups,studentCodes){
 return `<section class="admin-card glass">
   <h3>Benutzer anlegen oder bearbeiten</h3>
   <p>${studentCodes?'Trage den Namen ein und wähle eine Gruppe. Wähle als Rolle «Student» oder «Klassenlehrer». Beim Speichern eines neuen Kurskontos erscheint der persönliche Lumio-Code.':'Trage die E-Mail-Adresse für die Anmeldung ein. Über die Gruppe legst du fest, welche freigegebenen Lernpfade das Konto sieht.'}</p>
   <form id="member-form">
     <input type="hidden" name="id">
     ${studentCodes?'<p id="member-login-label">Anmeldung mit Lumio-Code</p>':''}
     <label for="member-name">Name</label>
     <input id="member-name" name="name" required maxlength="100">
     <label for="member-email" id="member-email-label">E-Mail</label>
     <input id="member-email" name="email" type="email" maxlength="254" required>
     <div id="member-role-field"><label for="member-role">Rolle</label>
       <select id="member-role" name="role"><option value="user">Student</option><option value="teacher">Klassenlehrer</option><option value="admin">Admin · vollständiger Zugriff</option></select>
     </div>
     <label for="member-group">Gruppe</label>
     <select id="member-group" name="groupId"><option value="">Keine Gruppe</option>
       ${groups.map(group=>`<option value="${esc(group.id)}">${esc(group.name)}</option>`).join('')}
     </select>
     <label class="choice"><input type="checkbox" name="active" checked> Zugang aktiv</label>
     <label class="choice" id="course-rotate" hidden><input type="checkbox" name="rotate"> Neuen Code ausstellen</label>
     <p id="member-code-help" hidden>Bei einem neuen Kurskonto zeigt Lumio den persönlichen Code einmal an. Eine hinterlegte E-Mail ermöglicht bei eingerichtetem Mailversand einen Einmalcode.</p>
     <div class="lesson-actions"><button type="submit" class="primary">Benutzer speichern</button>
       <button type="reset" class="secondary">Neuer Benutzer</button></div>
   </form>
 </section>`;
}

function mountMemberEditor(access){
 const form=document.querySelector('#member-form');
 const fields=form.elements;
 const roleField=form.querySelector('#member-role');
 const adminOption=roleField.querySelector('option[value="admin"]');
 let code=access.studentCodes;
 const update=()=>{
   const loginLabel=document.querySelector('#member-login-label');
   if(loginLabel)loginLabel.textContent=code?'Anmeldung mit Lumio-Code':'Bestehender Zugang per E-Mail';
   fields.email.required=!code;
   adminOption.disabled=code;
   fields.groupId.required=code||roleField.value==='teacher';
   document.querySelector('#course-rotate').hidden=!code||!fields.id.value;
   document.querySelector('#member-code-help').hidden=!code;
   document.querySelector('#member-email-label').textContent=code?'E-Mail für Einmalcodes (optional)':'E-Mail für die Anmeldung';
 };
 roleField.onchange=update;
 form.onreset=()=>{
   code=access.studentCodes;
   fields.email.readOnly=false;
   setTimeout(update,0);
 };
 update();
 form.onsubmit=async event=>{
   event.preventDefault();
   const button=form.querySelector('button[type=submit]');
   const data=new FormData(form);
   const name=data.get('name'),groupId=data.get('groupId'),active=data.has('active'),email=data.get('email'),id=data.get('id');
   const rotate=code&&data.has('rotate');
   if(rotate&&!confirm('Der bisherige Code und offene Sitzungen werden ungültig. Neuen Code ausstellen?'))return;
   button.disabled=true;
   try{
     const result=await api(code?'/api/course-members':'/api/members','PUT',code
       ? {...(id?{id}:{}),name,groupId,active,rotate,role:data.get('role'),recoveryEmail:email}
       : {name,email,role:data.get('role'),groupId,active});
     if(result.code)showCourseCode(name,result.code);
     else toast('Benutzer gespeichert.');
     renderAccess();
   }catch(error){toast(error.message);button.disabled=false;}
 };
 document.querySelectorAll('[data-member]').forEach(button=>button.onclick=()=>{
   const member=access.members[Number(button.dataset.member)];
   code=!!member.course_code;
   fields.id.value=member.id;
   fields.name.value=member.name;
   fields.email.value=member.course_code?member.recovery_email||'':member.email;
   fields.email.readOnly=!member.course_code;
   roleField.value=member.role;
   fields.groupId.value=member.group_id||'';
   fields.active.checked=!!member.active;
   fields.rotate.checked=false;
   update();
   selectAccessTab('account');
   fields.name.focus({preventScroll:true});
   form.scrollIntoView({behavior:'smooth'});
 });
 document.querySelectorAll('[data-delete-member]').forEach(button=>button.onclick=async()=>{
   const member=access.members[Number(button.dataset.deleteMember)];
   if(!confirm(`Benutzer «${member.name}» endgültig löschen? Lernfortschritt, Lösungsabrufe und Duelle dieses Kontos werden ebenfalls gelöscht.`))return;
   button.disabled=true;
   try{
     await api('/api/members','DELETE',{id:member.id},false);
     toast('Benutzer gelöscht.');
     renderAccess();
   }catch(error){toast(error.message);button.disabled=false;}
 });
}

function showCourseCode(name,code){
 const dialog=document.createElement('dialog');
 dialog.innerHTML='<h2>Persönlicher Lumio-Code</h2><p></p><input aria-label="Persönlicher Zugangscode" readonly><p>Gib diesen Code nur der betreffenden Person weiter. Nach dem Schliessen wird er nicht erneut angezeigt.</p><form method="dialog"><button class="primary">Fertig</button></form>';
 dialog.querySelector('p').textContent=name;
 const field=dialog.querySelector('input');
 field.value=code;
 document.body.appendChild(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.showModal();
 field.focus();
 field.select();
}
function groupAppearanceEditor(groups){
 if(!groups.length)return '';
 const options=(choices,omit)=>Object.entries(choices)
   .filter(([id])=>id!==omit)
   .map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
 return `<section class="admin-card glass group-appearance-card">
   <h3>Theme und Milo pro Gruppe</h3>
   <p>Wähle eine Gruppe und prüfe Theme und Milo in der Vorschau. Hier kannst du auch den Direktchat für die Gruppe ein- oder ausschalten.</p>
   <div class="group-appearance-layout">
   <form id="group-appearance-form">
     <label for="appearance-group">Gruppe</label>
     <select id="appearance-group" name="groupId" required><option value="">Gruppe wählen</option>
       ${groups.map(group=>`<option value="${esc(group.id)}">${esc(group.name)}</option>`).join('')}
     </select>
     <fieldset disabled>
       <legend>Darstellung</legend>
       <label for="appearance-theme">Theme</label>
       <select id="appearance-theme" name="theme">
         <option value="">Allgemeines Theme (${siteThemes[state.settings.theme]})</option>
         ${options(siteThemes)}
       </select>
       <label for="appearance-milo">Milo</label>
       <select id="appearance-milo" name="milo">
         <option value="">Allgemeiner Milo (${miloStyles[state.settings.milo]})</option>
         ${options(miloStyles,state.settings.images.neutral?null:'custom')}
       </select>
       <label class="choice"><input type="checkbox" name="chat"> Direktchat für diese Gruppe aktivieren</label>
       <button class="primary" type="submit">Gruppeneinstellungen speichern</button>
       <p id="group-appearance-status" role="status"></p>
     </fieldset>
   </form>
   <section class="group-preview" aria-label="Vorschau" data-preview-theme="glass">
     <div><span class="group-preview-label">Vorschau</span>
       <h4 id="group-preview-theme"></h4><p id="group-preview-milo"></p>
       <span class="group-preview-pill" aria-hidden="true">Mein Lernpfad ↗</span>
     </div>
     <img id="group-preview-image" alt="" width="110" height="110">
   </section>
   </div>
 </section>`;
}

function applyGroupSettings(data){
 state.settings=normalizeSiteSettings(data.settings);
 serverVersion=data.version;
 const lastPayload=JSON.parse(lastServerContent);
 lastPayload.settings=state.settings;
 lastServerContent=JSON.stringify(lastPayload);
}

function mountGroupAppearanceEditor(){
 const form=document.querySelector('#group-appearance-form');
 if(!form)return;
 const {groupId,theme,milo,chat}=form.elements;
 const fieldset=form.querySelector('fieldset');
 const preview=form.parentElement.querySelector('.group-preview');
 const status=form.querySelector('#group-appearance-status');
 const image=preview.querySelector('img');
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function showPreview(){
   const settings=state.settings;
   const themeId=theme.value||settings.theme;
   const miloId=milo.value||settings.milo;
   const custom=miloId==='custom'?settings.images.neutral:null;
   const neutralStill=miloId==='neutral'||reducedMotion.matches;
   const fallback='/assets/milo-quiz/neutral-02-augenbrauen.'+(neutralStill?'png':'gif');
   const source=miloId==='moon'?'/assets/milo-moon/neutral.'+(reducedMotion.matches?'png':'gif'):
     miloId==='cat'?'/assets/milo/schnurren.'+(reducedMotion.matches?'png':'gif'):
     custom&&(!reducedMotion.matches||custom.endsWith('.png'))?'/api/media/'+custom:fallback;
   preview.dataset.previewTheme=themeId;
   applyThemeBackground(themeId,preview);
   preview.querySelector('#group-preview-theme').textContent=siteThemes[themeId];
   preview.querySelector('#group-preview-milo').textContent=miloStyles[miloId];
   if(image.getAttribute('src')!==source){
     image.onerror=()=>{image.onerror=null;image.src=fallback;};
     image.src=source;
   }
 }
 theme.onchange=milo.onchange=()=>{status.textContent='';showPreview();};
 chat.onchange=()=>{status.textContent='';};
 showPreview();
 groupId.onchange=()=>{
   status.textContent='';
   fieldset.disabled=!groupId.value;
   const appearance=state.settings.groupAppearance[groupId.value];
   theme.value=appearance?.theme??'';
   milo.value=appearance?.milo??'';
   chat.checked=appearance?.chat===true;
   showPreview();
 };
 form.onsubmit=async event=>{
   event.preventDefault();
   if(fieldset.disabled||!groupId.value)return;
   const id=groupId.value;
   const entry={};
   if(theme.value)entry.theme=theme.value;
   if(milo.value)entry.milo=milo.value;
   if(chat.checked)entry.chat=true;
   fieldset.disabled=groupId.disabled=true;
   status.textContent='Wird gespeichert …';
   const operation=saveQueue.then(async()=>{
     try{
       const data=await api('/api/groups/appearance','PUT',{
         groupId:id,appearance:Object.keys(entry).length?entry:null
       });
       applyGroupSettings(data);
       groupId.onchange();
       status.textContent='Gruppeneinstellungen gespeichert.';
     }catch(error){
       status.textContent='Nicht gespeichert. '+error.message;
     }finally{
       fieldset.disabled=groupId.disabled=false;
     }
   });
   saveQueue=operation;
   await operation;
 };
}

const accessTabs=[
 ['users','Benutzerübersicht'],['account','Benutzerkonto'],['groups','Gruppen'],
 ['assignments','Lernpfade freigeben'],['appearance','Theme, Milo & Chat']
];
let accessTab='users';
function accessPanel(id,content){
 return `<section id="access-panel-${id}" data-access-panel="${id}" role="tabpanel"
   aria-labelledby="access-tab-${id}" hidden>${content}</section>`;
}
function selectAccessTab(id,focus=false){
 accessTab=id;
 document.querySelectorAll('[data-access-tab]').forEach(button=>{
   const selected=button.dataset.accessTab===id;
   button.setAttribute('aria-selected',String(selected));
   button.tabIndex=selected?0:-1;
   if(selected&&focus)button.focus();
 });
 document.querySelectorAll('[data-access-panel]').forEach(panel=>{panel.hidden=panel.dataset.accessPanel!==id;});
}

function groupEditor(groups,members){
 return `<section class="admin-card glass">
   <h3>Gruppen verwalten</h3>
   <p>Lege eine Gruppe pro Klasse oder Kurs an. Umbenennen übernimmt den neuen Namen für die bestehenden Zuordnungen.</p>
   <form id="group-form">
     <label for="group-name">Name der Gruppe</label>
     <input id="group-name" name="name" required maxlength="100" placeholder="z. B. Klasse 3a">
     <div class="lesson-actions"><button class="primary" type="submit">Gruppe anlegen</button>
       <button class="secondary" type="reset" hidden>Abbrechen</button></div>
   </form>
   ${groups.length?`<div class="table-wrap"><table>
     <thead><tr><th>Gruppe</th><th>Konten</th><th>Aktionen</th></tr></thead>
     <tbody>${groups.map(({id,name})=>`<tr><td>${esc(name)}</td>
       <td>${members.filter(member=>member.group_id===id).length}</td>
       <td><button class="secondary" type="button" data-edit-group="${esc(id)}">Umbenennen</button>
       <button class="secondary danger-button" type="button" data-delete-group="${esc(id)}">Löschen</button></td>
     </tr>`).join('')}</tbody></table></div>`:'<p>Es sind noch keine Gruppen vorhanden.</p>'}
 </section>`;
}

function mountGroupEditor(groups){
 const form=document.querySelector('#group-form');
 const field=form.elements.namedItem('name');
 const submit=form.querySelector('[type=submit]');
 const cancel=form.querySelector('[type=reset]');
 let groupId;
 form.onreset=()=>{
   groupId=undefined;
   submit.textContent='Gruppe anlegen';
   cancel.hidden=true;
 };
 form.onsubmit=async event=>{
   event.preventDefault();
   submit.disabled=true;
   try{
     await api('/api/groups',groupId?'PUT':'POST',{groupId,name:field.value});
     toast(groupId?'Gruppe umbenannt.':'Gruppe angelegt.');
     await renderAccess();
   }catch(error){toast(error.message);}
   finally{submit.disabled=false;}
 };
 document.querySelectorAll('[data-edit-group]').forEach(button=>button.onclick=()=>{
   const group=groups.find(item=>item.id===button.dataset.editGroup);
   groupId=group.id;
   field.value=group.name;
   submit.textContent='Neuen Namen speichern';
   cancel.hidden=false;
   field.focus();
   field.select();
 });
 document.querySelectorAll('[data-delete-group]').forEach(button=>button.onclick=async()=>{
   const group=groups.find(item=>item.id===button.dataset.deleteGroup);
   if(!confirm(`Gruppe «${group.name}» löschen? Freigaben, Gruppeneinstellungen und Direktchats dieser Gruppe werden entfernt. Konten und Lernfortschritte bleiben erhalten. Betroffene Konten stehen danach unter «Keine Gruppe».`))return;
   button.disabled=true;
   const operation=saveQueue.then(async()=>{
     try{
       applyGroupSettings(await api('/api/groups','DELETE',{groupId:group.id}));
       toast('Gruppe gelöscht.');
     }catch(error){toast(error.message);return false;}
     finally{button.disabled=false;}
     return true;
   });
   saveQueue=operation;
   if(await operation&&view==='access')await renderAccess();
 });
}

async function renderAccess(){
 const root=document.querySelector('#content');
 document.querySelector('#breadcrumb').textContent='Benutzer & Gruppen';
 root.innerHTML=heading('ADMINISTRATION','Benutzer, Gruppen und Freigaben.',
   'Verwalte Konten, Kursgruppen und Freigaben. Wähle dazu den passenden Reiter.')
   +'<p id="access-load-status" role="status">Benutzer und Gruppen werden geladen …</p>';
 const status=root.querySelector('#access-load-status');
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view==='access'));
 try{
   await saveQueue;
   const access=await api('/api/access','GET',undefined,false);
   if(view!=='access'||!status.isConnected)return;
   status.textContent='';
   const tabs=technicalEdition?accessTabs:accessTabs.filter(([id])=>id!=='appearance');
   const teachers=access.members.filter(member=>member.role==='teacher').length;
   const students=access.members.filter(member=>member.role==='user').length;
   const admins=access.members.length-teachers-students;
root.insertAdjacentHTML('beforeend',`<div class="editor-tabs" role="tablist" aria-label="Benutzer und Gruppen">${tabs.map(([id,label])=>`<button type="button" role="tab" id="access-tab-${id}" data-access-tab="${id}" aria-controls="access-panel-${id}">${label}</button>`).join('')}</div>
<div class="access-panels">
${accessPanel('groups', groupEditor(access.groups,access.members))}
${accessPanel('assignments', `<section class="admin-card glass"><h3>Lernbereiche freigeben</h3>
<p>Wähle eine Gruppe und markiere die Lernpfade, die ihre Mitglieder sehen dürfen. Speichere danach die Freigaben.</p><form id="assign-form"><label for="access-group">Gruppe</label><select id="access-group" name="groupId" required><option value="">Gruppe wählen</option>${access.groups.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select><div id="assignment-topics"><p>Wähle eine Gruppe.</p></div><button class="primary" ${access.groups.length?'':'disabled'}>Freigaben speichern</button></form></section>`)}
${accessPanel('account',memberEditor(access.groups,access.studentCodes))}
${technicalEdition?accessPanel('appearance',groupAppearanceEditor(access.groups)||'<p>Lege zuerst im Reiter «Gruppen» eine Gruppe an.</p>'):''}
${accessPanel('users', `<section class="admin-card glass access-members"><h3>Benutzerübersicht</h3><p>${admins} Admin-Konten · ${teachers} Klassenlehrer-Konten · ${students} Studierendenkonten · ${access.groups.length} Gruppen</p><p>Hier siehst du Rollen, Gruppen und den Zugangsstatus. «Bearbeiten» öffnet das gewählte Konto. Neue Konten erstellst du im Reiter «Benutzerkonto».</p><div class="table-wrap"><table><thead><tr><th>Name / E-Mail</th><th>Rolle</th><th>Gruppe</th><th>Status</th><th></th></tr></thead><tbody>${access.members.map((m,i)=>`<tr><td><strong>${esc(m.name)}</strong><br><small>${m.course_code?(m.recovery_email?esc(m.recovery_email)+' · Lumio-Code':'Lumio-Code'):esc(m.email)}</small></td><td>${m.role==='admin'?'Admin':m.role==='teacher'?'Klassenlehrer':'Student'}</td><td>${esc(access.groups.find(g=>g.id===m.group_id)?.name||'–')}</td><td>${m.active?(m.user_id?'Aktiv':'Wartet auf ersten Login'):'Deaktiviert'}</td><td>${m.email?.toLowerCase()===access.ownerEmail?.toLowerCase()||m.id===sessionUser.id?'Geschützt':`<button class="secondary" type="button" data-member="${i}">Bearbeiten</button> <button class="secondary danger-button" type="button" data-delete-member="${i}">Löschen</button>`}</td></tr>`).join('')}</tbody></table></div></section>`)}</div>`);
const tabButtons=[...root.querySelectorAll('[data-access-tab]')];
tabButtons.forEach((button,index)=>{
 button.onclick=()=>selectAccessTab(button.dataset.accessTab);
 button.onkeydown=event=>{
   const positions={ArrowLeft:(index+tabButtons.length-1)%tabButtons.length,
     ArrowRight:(index+1)%tabButtons.length,Home:0,End:tabButtons.length-1};
   if(!Object.hasOwn(positions,event.key))return;
   event.preventDefault();
   selectAccessTab(tabButtons[positions[event.key]].dataset.accessTab,true);
 };
});
selectAccessTab(tabs.some(([id])=>id===accessTab)?accessTab:'users');
mountGroupAppearanceEditor();
const group=document.querySelector('#access-group');group.onchange=()=>{document.querySelector('#assignment-topics').innerHTML=access.topics.map(t=>`<label class="choice"><input type="checkbox" name="topicIds" value="${esc(t.id)}" ${access.assignments.some(a=>a.group_id===group.value&&a.topic_id===t.id)?'checked':''}>${esc(t.title)}</label>`).join('')};
const bind=(id,path,method,make)=>{document.querySelector(id).onsubmit=async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;try{await api(path,method,make(new FormData(form)));toast('Gespeichert.');renderAccess()}catch(error){toast(error.message);button.disabled=false}}};
mountGroupEditor(access.groups);bind('#assign-form','/api/assignments','PUT',f=>({groupId:f.get('groupId'),topicIds:f.getAll('topicIds')}));mountMemberEditor(access);
 }catch(error){
   if(view!=='access'||!status.isConnected)return;
   status.textContent='Benutzer und Gruppen konnten nicht geladen werden. '+error.message+' ';
   const retry=document.createElement('button');
   retry.type='button';
   retry.className='secondary';
   retry.textContent='Erneut laden';
   retry.onclick=renderAccess;
   status.append(retry);
 }
}
// Existing browser data remains untouched until the administrator imports it.
if(serverMode&&sessionUser.role==='admin'){
try{const legacy=JSON.parse(localStorage.getItem(KEY));if(legacy&&valid(legacy)&&!localStorage.getItem('lumio-server-migrated')){const banner=document.createElement('section');banner.className='migration-banner glass';banner.innerHTML='<strong>Vorhandene lokale Inhalte gefunden.</strong><p>Du kannst deine bisherigen Oberbegriffe und Tipps in die gemeinsame Datenbank übernehmen. Die lokale Sicherung bleibt erhalten. Bestehende Serverinhalte werden dabei ersetzt.</p><button class="secondary" id="migrate-local">Lokale Inhalte übernehmen</button>';document.querySelector('main').prepend(banner);document.querySelector('#migrate-local').onclick=async()=>{if(!confirm('Die gemeinsamen Lerninhalte durch deine bisherigen lokalen Inhalte ersetzen? Gruppenfreigaben müssen anschliessend neu gesetzt werden.'))return;const old=normalizeState(legacy);if(!legacy.settings)old.settings=state.settings;old.topics.forEach(t=>delete t.id);state=old;editorIndex=0;lastServerContent='';await scheduleServerSave();if(storageOK){localStorage.setItem('lumio-server-migrated','1');banner.remove();toast('Lokale Inhalte übernommen. Lernfortschritte werden ab jetzt persönlich auf dem Server geführt.')}}}}catch{}}
