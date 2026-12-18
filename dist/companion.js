// The companion shares the course's local storage and import/export lifecycle.
const catMiloAnimations=[
{id:'pfote-lecken',label:'Milo leckt gelangweilt seine Pfote'},
{id:'katzenbuckel',label:'Milo macht einen Katzenbuckel'},
{id:'ball-spielen',label:'Milo spielt auf dem Rücken mit einem Ball'},
{id:'schlafen',label:'Milo schläft zusammengerollt'},
{id:'sarkastisch',label:'Milo blickt sarkastisch drein'},
{id:'futter-betteln',label:'Milo bettelt um Futter'},
{id:'gluecklich-huepfen',label:'Milo hüpft glücklich'},
{id:'beine-strecken',label:'Milo liegt auf dem Rücken und streckt alle Beine in die Höhe'},
{id:'gaehnen',label:'Milo gähnt'},
{id:'schnurren',label:'Milo sitzt zufrieden da und schnurrt'}
];
const miloIsResistor = typeof resistorMilo !== 'undefined';
const miloAnimations=miloIsResistor?resistorMilo:catMiloAnimations;
let miloAnimationIndex=Math.floor(Math.random()*miloAnimations.length),lastMiloTask=null;
const miloMotion=typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
function miloImageSource(pose=miloAnimations[miloAnimationIndex]){return `assets/milo/${pose.id}.${miloMotion?.matches?'png':'gif?play=once-v1'}`}
const quizPoses = {
  "neutral": [
    "neutral-02-augenbrauen"
  ],
  "happy": [
    "happy-milo-arcade",
    "happy-milo-beamen",
    "happy-milo-code",
    "happy-milo-kondensator",
    "happy-milo-rakete"
  ],
  "bad": [
    "bad-08-streifen-verlieren",
    "bad-11-elektronen",
    "bad-milo-explosion",
    "bad-milo-heiss-und-rauch",
    "bad-milo-ohnmacht",
    "bad-milo-panik",
    "bad-milo-schwindel",
    "bad-milo-weinen"
  ]
};
let quizMiloTask=null, quizMiloMood='neutral', quizMiloPose=quizPoses.neutral[0];
const moonMiloReactions={
 happy:['astronauten','sonne','satellit','fotos','happy'],
 bad:['zerbroeselt','asteroid','neumond','bad']
};
function moonMiloBase(mood,turn=1){
 const poses=moonMiloReactions[mood];
 return '/assets/milo-moon/'+(poses?poses[Math.max(0,turn-1)%poses.length]:'neutral');
}
const quizMiloCounts={happy:0,bad:0};
let classicCatIndex=9;

function currentMiloQuestion(){
 if(!miloIsResistor||view!=='course'||!state.topics?.length)return null;
 const topic=state.topics[state.activeTopic];
 return JSON.stringify([topic.id??state.activeTopic,state.current]);
}

function syncMiloTask(){
 const task=currentMiloQuestion();
 if(miloIsResistor){
   if(task!==quizMiloTask){
     quizMiloTask=task;
     if(task!==null)classicCatIndex=(classicCatIndex+1)%catMiloAnimations.length;
     quizMiloMood='neutral';
     quizMiloPose=quizPoses.neutral[0];
   }
   paintCompanion();
   document.querySelector('.question-hint')?.classList.toggle('milo-hint-target',quizMiloMood==='bad');
   return;
 }
 const lesson=view==='course'&&state.topics?.length!==0?`${state.activeTopic}:${state.current}`:null;
 if(lesson!==null&&lesson!==lastMiloTask){
   miloAnimationIndex=(miloAnimationIndex+1+Math.floor(Math.random()*(miloAnimations.length-1)))%miloAnimations.length;
   quipIndex++;
   paintCompanion();
 }
 lastMiloTask=lesson;
}

function reactMilo(last,topicId,chapter){
 if(!miloIsResistor||view!=='course'||state.current!==chapter||
   (state.topics[state.activeTopic]?.id??state.activeTopic)!==topicId)return;
 if(last!=='right'&&last!=='wrong')return;
 quizMiloMood=last==='right'?'happy':'bad';
 const poses=quizPoses[quizMiloMood];
 quizMiloPose=poses[quizMiloCounts[quizMiloMood]++%poses.length];
 document.querySelector('.question-hint')?.classList.toggle('milo-hint-target',last==='wrong');
 paintCompanion();
}

function openMiloHint(){
 const hint=document.querySelector('.question-hint');
 if(!hint)return;
 hint.open=true;
 hint.querySelector('summary').focus({preventScroll:true});
 hint.scrollIntoView({block:'nearest'});
}
let quipIndex=0;
let tipIndex=0,tipTimer,tipExpanded=!miloIsResistor;
const companion=document.createElement('aside');companion.className='companion';companion.setAttribute('aria-label','Milo, dein Lernbegleiter');document.body.appendChild(companion);
function paintCompanion(){const tips=state.companion.tips;const activity=miloAnimations[miloAnimationIndex];const quips=miloIsResistor?activityQuips(activity):[];const quip=quips?.[quipIndex%(quips.length||1)];tipIndex=tipIndex%tips.length;const quiz=quizMiloTask!==null;
const settings=view==='settings'&&typeof previewMilo==='string'?{...state.settings,milo:previewMilo}:state.settings;
const useNeutral=settings?.milo==='neutral'||miloMotion?.matches;
const custom=settings?.milo==='custom'?settings.images[quizMiloMood]:null;
const builtIn=useNeutral?quizPoses.neutral[0]+'.png':quizMiloPose+'.gif';
const quizSrc=custom&&(!miloMotion?.matches||custom.endsWith('.png'))?'/api/media/'+custom:'assets/milo-quiz/'+builtIn;
const hasHint=quiz&&quizMiloMood==='bad'&&document.querySelector('.question-hint');
const quizLabel={neutral:'Bereit',happy:'Richtig!',bad:'Nochmals versuchen'}[quizMiloMood];
const classicCat=settings?.milo==='cat'&&miloIsResistor;
const catPose=quizMiloMood==='happy'?catMiloAnimations[6]:quizMiloMood==='bad'?catMiloAnimations[4]:catMiloAnimations[classicCatIndex];
const moon=settings?.milo==='moon';
const moonBase=moon?moonMiloBase(quizMiloMood,quizMiloCounts[quizMiloMood]):'';
const artSource=moon?moonBase+(useNeutral?'.png':'.gif'):classicCat?miloImageSource(catPose):miloIsResistor?quizSrc:miloImageSource();
const fallback=moon?moonBase+'.png':classicCat||!miloIsResistor?'assets/kater.webp':'assets/milo-quiz/'+builtIn;
const artMarkup=miloIsResistor
 ? `<span id="milo-activity" class="resistor-action">${quizLabel}${classicCat?' · '+catPose.label:''}</span>
    <img class="milo-animation milo-quiz-animation" src="${artSource}" data-quiz-pose="${quizMiloPose}"
      onerror="this.onerror=null;this.src='${fallback}'" alt="" width="108" height="108">`
 : `<span class="cat-shadow"></span><img class="milo-animation" src="${artSource}" alt="${moon?'Mond-Milo':activity.label}"
    width="160" height="160" onerror="this.onerror=null;this.src='${fallback}'">`;

const markup=`<section id="milo-tip" class="tip-bubble glass" ${tipExpanded?'':'hidden'}><div class="tip-heading"><span><i></i> ${miloIsResistor?'MILOS LERNTIPP':'MILOS NATUR- & LERNTIPP'}</span><button class="bubble-close" aria-label="Tipp einklappen" onclick="toggleTip(false)">×</button></div><p>${esc(tips[tipIndex])}</p>${!quiz&&quip?`<p class="milo-quip">«${esc(quip)}»</p>`: ''}<div class="tip-controls"><span>${tipIndex+1} / ${tips.length}</span><button onclick="nextTip(true)" aria-label="Nächsten Tipp anzeigen">Nächster Tipp <span>→</span></button></div></section>${hasHint?'<button type="button" class="secondary milo-hint-button" onclick="openMiloHint()">↗ Lernhinweis</button>':''}<button class="cat-button" aria-label="${tipExpanded?'Milos Tipp einklappen':'Milos Tipps anzeigen'}" aria-expanded="${tipExpanded}" aria-controls="milo-tip" ${miloIsResistor?'aria-describedby="milo-activity"':''} onclick="toggleTip(!tipExpanded)">${artMarkup}<span class="cat-name">Milo <span>${miloIsResistor?'· '+quizLabel:'✧'}</span></span></button>`;
// Updating the tip must leave the existing GIF element and its playback intact.
const currentImage=typeof companion.querySelector==='function'?companion.querySelector('.milo-animation'):null;
if(currentImage?.getAttribute('src')===artSource &&
 (!miloIsResistor||currentImage.getAttribute('data-quiz-pose')===quizMiloPose)){
 const template=document.createElement('template');template.innerHTML=markup;
 companion.querySelector('#milo-tip').replaceWith(template.content.querySelector('#milo-tip'));
 const button=companion.querySelector('.cat-button');
 button.setAttribute('aria-expanded',String(tipExpanded));
 button.setAttribute('aria-label',tipExpanded?'Milos Tipp einklappen':'Milos Tipps anzeigen');
 return;
}
companion.innerHTML=markup}
function nextTip(manual=false){quipIndex++;tipIndex=(tipIndex+1)%state.companion.tips.length;paintCompanion();if(manual)restartTipTimer()}
function toggleTip(show){tipExpanded=show;paintCompanion();restartTipTimer()}
function restartTipTimer(){clearInterval(tipTimer);if(!document.hidden&&tipExpanded&&(state.companion.tips.length>1||miloIsResistor))tipTimer=setInterval(()=>nextTip(),state.companion.interval*1000)}
function refreshCompanion(){tipIndex=0;paintCompanion();restartTipTimer()}
document.addEventListener('visibilitychange',restartTipTimer);
if(miloMotion&&typeof miloMotion.addEventListener==='function')miloMotion.addEventListener('change',()=>paintCompanion());
function activityQuips(activity) {
 return state.companion.quips?.[activity.id] ?? activity.quips;
}

function miloRow(value, label) {
 return `<div class="milo-text-row"><input type="text" maxlength="240" required value="${esc(value)}"
   aria-label="${esc(label)}"><button class="secondary" type="button" data-delete-milo
   aria-label="${esc(label)} löschen" title="Löschen">Löschen</button></div>`;
}

function miloList(key, label, entries) {
 return `<div data-milo-list="${key}" data-label="${label}">
   <div data-milo-rows>${entries.map(entry=>miloRow(entry,label)).join('')}</div>
   <button class="secondary" type="button" data-add-milo ${entries.length>=30?'disabled':''}>+ ${label} hinzufügen</button>
 </div>`;
}

function mountTechnicalMiloEditor(host) {
 const section=document.createElement('section');
 section.className='milo-editor';
 section.id='companion-editor';
 section.innerHTML=`
   <h3>Milos Inhalte bearbeiten</h3>
   <form id="milo-content-form">
     <fieldset>
       <legend>Lerntipps</legend>
       ${miloList('tips','Tipp',state.companion.tips)}
       <label for="tips-interval">Anzeigedauer pro Tipp in Sekunden</label>
       <input id="tips-interval" type="number" min="10" max="120" step="1" value="${state.companion.interval}" required>
     </fieldset>
     <fieldset>
       <legend>Nerdige Sprüche</legend>
       <p>Wähle eine Aktivität. Du kannst die vorhandenen Sprüche direkt ändern oder löschen.</p>
       ${miloAnimations.map(activity=>`<details><summary>${activity.title}</summary>
         ${miloList(activity.id,'Spruch',activityQuips(activity))}</details>`).join('')}
     </fieldset>
     <button class="primary" type="submit">Milos Inhalte speichern</button>
   </form>`;
 host.appendChild(section);
 const form=section.querySelector('form');
 const rows=list=>list.querySelector('[data-milo-rows]');
 const count=list=>rows(list).childElementCount;
 function updateButtons(list){
   list.querySelector('[data-add-milo]').disabled=count(list)>=30;
   list.querySelectorAll('[data-delete-milo]').forEach(button=>{
     button.disabled=list.dataset.miloList==='tips'&&count(list)===1;
   });
 }
 const lists=[...form.querySelectorAll('[data-milo-list]')];
 lists.forEach(updateButtons);
 form.onclick=event=>{
   const button=event.target.closest('[data-add-milo],[data-delete-milo]');
   if(!button)return;
   const list=button.closest('[data-milo-list]');
   if(button.hasAttribute('data-add-milo')){
     rows(list).insertAdjacentHTML('beforeend',miloRow('',list.dataset.label));
     rows(list).lastElementChild.querySelector('input').focus();
   }else{
     const row=button.closest('.milo-text-row');
     const next=row.nextElementSibling||row.previousElementSibling;
     row.remove();
     (next?.querySelector('input')||list.querySelector('[data-add-milo]')).focus();
   }
   updateButtons(list);
 };
 form.addEventListener('invalid',event=>{
   const activity=event.target.closest('details');
   if(activity)activity.open=true;
 },true);
 form.onsubmit=async event=>{
   event.preventDefault();
   const fields=Object.fromEntries(lists.map(list=>[list.dataset.miloList,
     [...rows(list).querySelectorAll('input')].map(input=>input.value.trim())]));
   const {tips,...quips}=fields;
   const interval=Number(form.querySelector('#tips-interval').value);
   if(!tips.length||Object.values(fields).some(lines=>lines.some(line=>!line))) {
     return toast('Bitte leere Zeilen löschen oder mit Text füllen.');
   }
   const button=form.querySelector('button[type=submit]');
   if(button.disabled)return;
   button.disabled=true;
   const old=state.companion;
   state.companion={tips,quips,interval};
   try{
     await save();
     if(!storageOK)state.companion=old;
     else if(!serverMode)toast('Milos Inhalte sind gespeichert.');
     refreshCompanion();
   }finally{button.disabled=false;}
 };
}

function mountCompanionEditor(){if(view!=='admin'||document.querySelector('#companion-editor'))return;const host=document.querySelector(technicalEdition?'#admin-milo':'.admin-grid');if(!host)return;if(miloIsResistor)return mountTechnicalMiloEditor(host);const section=document.createElement('section');section.className='admin-card glass companion-editor';section.id='companion-editor';section.innerHTML=`<div class="companion-editor-intro">${miloIsResistor
  ? resistorMiloMarkup(resistorMilo[0], true)
  : '<img src="assets/kater.webp" alt="Milo" width="80" height="80">'}<div><span class="eyebrow">DEIN KLEINER LERNBEGLEITER</span><h3>Milos Tipps bearbeiten</h3><p>Milo zeigt deine Tipps unten rechts. Du kannst bis zu 30 Tipps mit jeweils 240 Zeichen hinterlegen.</p></div></div><form id="tips-form"><label for="tips-text">Tipps · ein Tipp pro Zeile</label><textarea id="tips-text" rows="7" required>${esc(state.companion.tips.join('\n'))}</textarea><label for="tips-interval">Automatischer Wechsel (10–120 Sekunden)</label><input id="tips-interval" type="number" min="10" max="120" step="1" value="${state.companion.interval}" required><p>Tipps und Intervall werden gespeichert und beim Datenexport mitgesichert. Mit einem Klick auf Milo lassen sich die Tipps einklappen.</p><button class="primary" type="submit">Tipps speichern ✓</button></form>`;host.appendChild(section);document.querySelector('#tips-form').onsubmit=e=>{e.preventDefault();const tips=document.querySelector('#tips-text').value.split('\n').map(t=>t.trim()).filter(Boolean),interval=Number(document.querySelector('#tips-interval').value);if(!tips.length||tips.length>30||tips.some(t=>t.length>240)||!Number.isInteger(interval)||interval<10||interval>120)return toast('Bitte 1–30 Tipps mit maximal 240 Zeichen und ein Intervall von 10–120 Sekunden eingeben.');state.companion={tips,interval};save();refreshCompanion();if(storageOK)toast('Milos Tipps sind gespeichert.')}}
refreshCompanion();
