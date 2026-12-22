const defaultCompanion={tips:['Mach nach einem Kapitel eine kurze Pause. Dein Kopf braucht Zeit, damit Wissen Wurzeln schlägt.','Erkläre etwas Neues in deinen eigenen Worten. So merkst du, was du schon verstanden hast.','Über den Lernpfad kannst du jederzeit zu einem früheren Kapitel zurückspringen.','Ein kleiner Schritt für die Natur: Nutze deine Trinkflasche immer wieder.','Fragen sind wie Samen: Aus einer kleinen Frage kann eine grosse Entdeckung wachsen.'],interval:25};
function normalizeCompanion(c){return c&&Array.isArray(c.tips)&&c.tips.length?{tips:c.tips,...(c.quips?{quips:c.quips}:{}),interval:Number.isInteger(c.interval)&&c.interval>=10&&c.interval<=120?c.interval:25}:{tips:[...defaultCompanion.tips],interval:25}}
const initial={title:'Klima verstehen. Zukunft gestalten.',chapters:[{title:'Grundlagen',subtitle:'Unser Klima verstehen',content:'Wetter und Klima – was ist der Unterschied?\n\nDas Wetter beschreibt, wie die Atmosphäre an einem bestimmten Ort gerade ist: sonnig, regnerisch, warm oder kalt. Das Klima beschreibt dagegen die typischen Wetterverhältnisse über einen langen Zeitraum, meist mindestens 30 Jahre.\n\nDie Erde als Gewächshaus\n\nEin Teil der Sonnenstrahlung erwärmt die Erdoberfläche. Diese gibt Energie als Wärmestrahlung ab. Treibhausgase nehmen einen Teil dieser Strahlung auf und geben sie in alle Richtungen ab – auch zurück zur Erdoberfläche. Dieser natürliche Treibhauseffekt macht Leben auf der Erde möglich. Ohne ihn läge die globale Durchschnittstemperatur bei etwa −18 °C statt bei rund +15 °C.\n\nMerke dir: Ein kalter Tag widerlegt keine langfristige Erwärmung. Wetter ist eine Momentaufnahme, Klima ist das grosse Bild.',question:'Was beschreibt der Begriff Klima?',answers:['Das Wetter an einem einzelnen Tag','Typische Wetterverhältnisse über einen langen Zeitraum','Nur die Temperatur im Sommer'],correct:1,explanation:'Klima beschreibt die statistischen Eigenschaften des Wetters über einen langen Zeitraum, meist mindestens 30 Jahre.',minutes:6},{title:'Ursachen',subtitle:'Warum wird die Erde wärmer?',content:'Der Mensch verändert die Atmosphäre\n\nSeit Beginn der Industrialisierung verbrennen wir grosse Mengen Kohle, Erdöl und Erdgas. Dabei gelangt zusätzliches Kohlendioxid (CO₂) in die Atmosphäre. Gleichzeitig werden Wälder gerodet, die CO₂ aufnehmen könnten.\n\nMehr als nur CO₂\n\nAuch Methan trägt zur Erwärmung bei. Es entsteht unter anderem in der Tierhaltung und bei der Förderung fossiler Energieträger. Lachgas wird beispielsweise durch die landwirtschaftliche Nutzung von Böden freigesetzt.\n\nDer natürliche Treibhauseffekt wird dadurch verstärkt. Die Erde gibt weniger Energie ins Weltall ab, als sie von der Sonne aufnimmt – bis sich ein neues, wärmeres Gleichgewicht einstellt.',question:'Welche Tätigkeit setzt zusätzliches CO₂ frei?',answers:['Strom aus Sonnenenergie gewinnen','Bäume pflanzen','Kohle, Erdöl und Erdgas verbrennen'],correct:2,explanation:'Bei der Verbrennung fossiler Energieträger wird gebundener Kohlenstoff als CO₂ freigesetzt.',minutes:8},{title:'Folgen',subtitle:'Eine Welt im Wandel',content:'Die Veränderungen werden sichtbar\n\nGletscher verlieren an Masse. Der Meeresspiegel steigt, weil sich wärmeres Meerwasser ausdehnt und Eis auf dem Land schmilzt. Hitzewellen werden in vielen Regionen häufiger und intensiver.\n\nWasser im Ungleichgewicht\n\nWärmere Luft kann mehr Wasserdampf aufnehmen. Das kann Starkregen verstärken. Gleichzeitig können höhere Temperaturen die Verdunstung erhöhen und Trockenheit in manchen Regionen verschärfen.\n\nAuch bei uns\n\nIn den Alpen verändern schwindende Gletscher und tauender Permafrost die Landschaft. Für Menschen, Tiere und Pflanzen verändert sich der Lebensraum. Die Folgen unterscheiden sich je nach Region.',question:'Warum steigt der Meeresspiegel?',answers:['Wärmeres Meerwasser dehnt sich aus und Landeis schmilzt','Weil die Erde grösser wird','Nur weil es mehr regnet'],correct:0,explanation:'Die thermische Ausdehnung des Meerwassers und das Schmelzen von Landeis tragen zum Meeresspiegelanstieg bei.',minutes:7},{title:'Lösungen',subtitle:'Gemeinsam etwas bewegen',content:'Viele kleine und grosse Hebel\n\nKlimaschutz bedeutet, den Ausstoss von Treibhausgasen zu verringern. Dazu gehören erneuerbare Energien, gut gedämmte Gebäude, eine klimafreundlichere Mobilität und ein bewusster Umgang mit Ressourcen.\n\nDein Alltag zählt\n\nMit dem Velo oder öffentlichen Verkehr unterwegs sein, Lebensmittelverschwendung vermeiden und Dinge länger nutzen: Viele Entscheidungen können einen Unterschied machen. Welche Massnahme wie viel bewirkt, hängt von den Umständen ab.\n\nGemeinsam geht mehr\n\nAuch Schulen, Unternehmen und die Politik gestalten die Zukunft. Überlege: Welche Veränderung könntet ihr als Klasse anstossen? Plant eine konkrete Aktion und besprecht, wie ihr ihre Wirkung beurteilen könnt.',question:'Welche Massnahme hilft, Treibhausgasemissionen zu verringern?',answers:['Lebensmittel wegwerfen','Erneuerbare Energien ausbauen','Mehr Kohlekraftwerke bauen'],correct:1,explanation:'Erneuerbare Energien können fossile Energieträger ersetzen und so den Ausstoss von Treibhausgasen verringern.',minutes:6},{title:'Abschluss',subtitle:'Dein Wissen macht den Unterschied',content:'Das grosse Bild\n\nDu hast gelernt, wie sich Wetter und Klima unterscheiden, warum Treibhausgase wichtig sind und wie menschliche Aktivitäten die Erde erwärmen. Du kennst einige Folgen und Möglichkeiten zum Klimaschutz.\n\nDenke weiter\n\nErkläre einer anderen Person den Treibhauseffekt in deinen eigenen Worten. Welche Zusammenhänge fallen dir leicht? Wo möchtest du noch einmal nachlesen? Über den Lernpfad kannst du jedes Kapitel erneut öffnen.\n\nDeine nächste Idee\n\nNotiere eine Frage, die du noch zum Klimawandel hast. Suche gemeinsam mit deiner Lehrperson nach verlässlichen Quellen und vergleiche die Antworten.',question:'Warum ist der natürliche Treibhauseffekt wichtig?',answers:['Er verhindert jeden Wetterwechsel','Er macht die Erde kalt und unbewohnbar','Er hält die Erde warm genug für Leben'],correct:2,explanation:'Der natürliche Treibhauseffekt sorgt für eine lebensfreundliche Durchschnittstemperatur. Problematisch ist seine zusätzliche Verstärkung durch menschliche Emissionen.',minutes:4}]};
const KEY='lumio-learning-v1';
const isPractice = course => ['html-practice','css-practice'].includes(course.kind);
const chapterLimit = course => isPractice(course)?5:course.kind==='network-training'?20:12;
function validAnswerImage(answer){
 return answer && typeof answer.id==='string' && /^[a-f0-9-]{36}\.(gif|png|jpg)$/.test(answer.id)
   && typeof answer.alt==='string' && answer.alt.length<=160;
}
function calculationNumber(value){
 const normalized=typeof value==='string'?value.trim().replace(',','.'): '';
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)?Number(normalized):NaN;
}
function validCalculation(chapter){
 const label=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
 return Array.isArray(chapter.answers)&&chapter.answers.length>=1&&chapter.answers.length<=10
   && chapter.answers.every(item=>item&&label(item.label,100)&&typeof item.unit==='string'&&item.unit.length<=24
     &&Number.isFinite(item.value)&&Number.isFinite(item.tolerance)&&item.tolerance>=0)
   &&Array.isArray(chapter.givens)&&chapter.givens.length<=10&&chapter.givens.every(line=>label(line,160))
   &&(!chapter.diagram||validAnswerImage(chapter.diagram))&&chapter.correct===0;
}
function validCalculationInput(value,count){
 return Array.isArray(value)&&value.length===count&&value.every(item=>
   typeof item==='string'&&item.length<=50&&Number.isFinite(calculationNumber(item)));
}
function calculationMatches(value,item){
 const number=calculationNumber(value);
 return Math.abs(number-item.value)<=item.tolerance+Number.EPSILON*Math.max(Math.abs(number),Math.abs(item.value));
}
function validQuestion(c){
 if(c.method==='written')return Array.isArray(c.answers)&&!c.answers.length&&c.correct===0&&
   Number.isInteger(c.maximum)&&c.maximum>=1&&c.maximum<=1000;
 if(c.method==='cloze'){
   if(typeof c.template!=='string'||c.template.length>5000||!Array.isArray(c.extras)||c.extras.length>20||
     !c.extras.every(value=>typeof value==='string'&&value.trim()===value&&value.length>0&&value.length<=100))return false;
   const parts=c.template.split(/\[\[([^\[\]\n]+)\]\]/g);
   return Array.isArray(c.answers)&&!c.answers.length&&c.correct===0&&parts.length>=3&&parts.length<=41&&
     parts.every((part,index)=>index%2?part.trim().length>0&&part.trim().length<=100:!(/\[\[|\]\]/.test(part)));
 }
 if(c.method!==undefined)return false;
 if(c.format==='calculation')return validCalculation(c);
 const fill=c.format==='fill';
 const image=c.format==='image';
 return (fill||image||c.format===undefined)&&Array.isArray(c.answers)&&c.answers.length>=(fill?1:2)
   &&c.answers.length<=(fill?10:5)&&c.answers.every(a=>image?validAnswerImage(a):typeof a==='string'&&a.trim()&&a.length<=(fill?200:2000))
   &&Number.isInteger(c.correct)&&c.correct>=0&&c.correct<c.answers.length&&(!fill||c.correct===0);
}
function validTopic(s,max=12){return s&&s.course&&typeof s.course.title==='string'&&s.course.title.trim().length>0&&(typeof gameRules==='undefined'||gameRules.validateConfig(s.course.game))&&Array.isArray(s.course.chapters)&&s.course.chapters.length>0&&s.course.chapters.length<=(s.course.kind==='network-training'?20:s.course.kind==='html-practice'?5:max)&&s.course.chapters.every(c=>typeof c.title==='string'&&typeof c.subtitle==='string'&&typeof c.content==='string'&&typeof c.question==='string'&&validQuestion(c)&&typeof c.explanation==='string'&&(c.minutes===undefined||Number.isInteger(c.minutes)&&c.minutes>=1&&c.minutes<=120)&&(!c.image||/^data:image\/(png|jpeg|webp|gif);base64,/.test(c.image)))&&Array.isArray(s.done)&&new Set(s.done).size===s.done.length&&s.done.every(i=>Number.isInteger(i)&&i>=0&&i<s.course.chapters.length)&&Number.isInteger(s.current)&&s.current>=0&&s.current<s.course.chapters.length&&s.answers&&typeof s.answers==='object'&&!Array.isArray(s.answers)&&Object.entries(s.answers).every(([i,a])=>/^\d+$/.test(i)&&Number(i)<s.course.chapters.length&&(s.course.chapters[i]?.format==='calculation'?validCalculationInput(a,s.course.chapters[i].answers.length):s.course.chapters[i]?.format==='fill'?typeof a==='string'&&a.trim()&&a.length<=200:Number.isInteger(a)&&a>=0&&a<(s.course.chapters[i]?.answers.length||0)))}
function validMiloQuips(quips){
 return quips === undefined || (!!quips && typeof quips === 'object' && !Array.isArray(quips) &&
   Object.entries(quips).every(([id, lines]) => ['breadboard','multimeter','html','oscilloscope'].includes(id) &&
     Array.isArray(lines) && lines.length <= 30 && lines.every(line => typeof line === 'string' && line.trim() && line.length <= 240)));
}
function valid(s){if(!s||typeof s!=='object')return false;if(s.companion!==undefined&&(!s.companion||!Array.isArray(s.companion.tips)||s.companion.tips.length<1||s.companion.tips.length>30||!s.companion.tips.every(t=>typeof t==='string'&&t.trim().length>0&&t.length<=240)||!validMiloQuips(s.companion.quips)||!Number.isInteger(s.companion.interval)||s.companion.interval<10||s.companion.interval>120))return false;return s.topics!==undefined?Array.isArray(s.topics)&&s.topics.every(t=>validTopic(t))&&Number.isInteger(s.activeTopic)&&s.activeTopic>=0&&s.activeTopic<Math.max(1,s.topics.length):validTopic(s,30)}
const overviewWidgetNames={
 progress:'Dein Lernfortschritt',chapters:'Kapitel abgeschlossen',checks:'Wissenschecks gemeistert',
 clock:'Uhrzeit',timer:'Timer'
};
const defaultOverviewSlots=['progress','chapters','checks',null,null,null];
function normalizeOverviewHero(hero){
 const limit=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
 return {
   title:limit(hero?.title,100),description:limit(hero?.description,300),button:limit(hero?.button,40),
   signals:Array.from({length:3},(_,index)=>limit(hero?.signals?.[index],45)),
   image:typeof hero?.image==='string'&&/^[a-f0-9-]{36}\.(gif|png|jpg)$/.test(hero.image)?hero.image:null,
   imageAlt:limit(hero?.imageAlt,160),
   showSignals:hero?.showSignals!==false
 };
}
function normalizeOverview(overview){
 const used=new Set();
 const slots=Array.isArray(overview?.slots)&&overview.slots.length===6
   ? overview.slots.map(id=>{
       if(!Object.hasOwn(overviewWidgetNames,id)||used.has(id))return null;
       used.add(id);
       return id;
     })
   : [...defaultOverviewSlots];
 return {slots,hero:normalizeOverviewHero(overview?.hero),timerMinutes:Number.isInteger(overview?.timerMinutes)&&overview.timerMinutes>=1&&overview.timerMinutes<=120?overview.timerMinutes:5};
}
const appearanceThemes=['glass','graphite','midnight','nature','tron','orbit','scope','liquid-earth'];
const appearanceMilos=['animated','neutral','custom','cat','moon'];
function normalizeSiteSettings(settings){
 const groups=settings?.groupAppearance;
 const groupAppearance=Object.fromEntries(Object.entries(groups&&typeof groups==='object'&&!Array.isArray(groups)?groups:{}).flatMap(([id,entry])=>{
   const theme=appearanceThemes.includes(entry?.theme)?entry.theme:null;
   const milo=appearanceMilos.includes(entry?.milo)?entry.milo:null;
   const chat=entry?.chat===true;
   return id&&(theme||milo||chat)?[[id,{...(theme&&{theme}),...(milo&&{milo}),...(chat&&{chat})}]]:[];
 }));
 return {
   overview:normalizeOverview(settings?.overview),
   themeBackgrounds:Object.fromEntries(appearanceThemes.flatMap(theme=>{
     const image=settings?.themeBackgrounds?.[theme]??(theme==='liquid-earth'?settings?.liquidBackground:null);
     return typeof image==='string'&&/^[a-f0-9-]{36}\.(gif|png|jpg)$/.test(image)?[[theme,image]]:[];
   })),
   groupAppearance,
   theme:appearanceThemes.includes(settings?.theme)?settings.theme:'glass',
   milo:appearanceMilos.includes(settings?.milo)?settings.milo:'animated',
   images:Object.fromEntries(['neutral','happy','bad'].flatMap(mood=>{
     const id=settings?.images?.[mood];
     return typeof id==='string'&&/^[a-f0-9-]{36}\.(gif|png)$/.test(id)?[[mood,id]]:[];
   }))
 };
}
function normalizeState(data){
 let topics=data.topics,activeTopic=data.activeTopic;
 if(!topics){topics=[];for(let start=0;start<data.course.chapters.length;start+=12){const chapters=data.course.chapters.slice(start,start+12);topics.push({course:{...data.course,title:data.course.title+(start?' · Fortsetzung '+(Math.floor(start/12)+1):''),chapters},done:data.done.filter(i=>i>=start&&i<start+chapters.length).map(i=>i-start),current:Math.max(0,Math.min(chapters.length-1,data.current-start)),answers:Object.fromEntries(Object.entries(data.answers).filter(([i])=>Number(i)>=start&&Number(i)<start+chapters.length).map(([i,a])=>[Number(i)-start,a]))})}activeTopic=Math.floor(data.current/12)}
 const normalized={topics,activeTopic,companion:normalizeCompanion(data.companion),settings:normalizeSiteSettings(data.settings)};
 // Active-topic aliases keep the lesson/editor code scoped to the selected topic.
 for(const key of ['course','done','current','answers'])Object.defineProperty(normalized,key,{get(){return this.topics[this.activeTopic][key]},set(value){this.topics[this.activeTopic][key]=value},configurable:true});
 return normalized;
}
const serverMode=!!window.__LUMIO_SERVER__;const sessionUser=window.__LUMIO_SERVER__?.user;let state=normalizeState(window.__LUMIO_SERVER__||{course:initial,done:[],current:0,answers:{}}),storageOK=true;
try{const saved=serverMode?null:JSON.parse(localStorage.getItem(KEY));if(saved&&valid(saved))state=normalizeState(saved)}catch(e){storageOK=false}
let view='home',editorIndex=0;
function topicSelector(){return `<section class="topic-selector glass"><div><span class="eyebrow">DEINE OBERBEGRIFFE</span><label for="active-topic">Wähle deinen Lernbereich</label></div><select id="active-topic" onchange="switchTopic(Number(this.value))">${state.topics.map((t,i)=>`<option value="${i}" ${state.activeTopic===i?'selected':''}>${esc(t.course.title)} · ${t.course.chapters.length}${t.course.kind==='html-practice'?' Fragen':'/'+chapterLimit(t.course)+' Beiträge'}</option>`).join('')}</select><span class="topic-counter">${state.topics.length} ${state.topics.length===1?'Oberbegriff':'Oberbegriffe'}</span></section>`}
function switchTopic(index){if(!Number.isInteger(index)||!state.topics[index]||index===state.activeTopic)return;if(typeof learningGames!=='undefined')learningGames.clear();state.activeTopic=index;editorIndex=0;save();render()}
function newChapter(){return {title:'Neuer Beitrag',subtitle:'Dein nächster Aha-Moment',content:'Hier beginnt dein Lerninhalt.',question:'Was hast du gelernt?',answers:['Antwort A','Antwort B','Antwort C'],correct:0,explanation:'Ergänze hier deine Erklärung.',minutes:5}}
const canManageCourses=()=>!serverMode||['admin','teacher'].includes(sessionUser.role);
const classTeacher=()=>serverMode&&sessionUser.role==='teacher';
function addTopic(title){if(!canManageCourses())return;title=String(title||'').trim();if(!title||title.length>100)return toast('Bitte einen Oberbegriff mit 1–100 Zeichen eingeben.');state.topics.push({course:{title,chapters:[newChapter()]},done:[],current:0,answers:{}});state.activeTopic=state.topics.length-1;editorIndex=0;save();render();toast('Oberbegriff angelegt. Du kannst bis zu 12 Beiträge erstellen.')}
function esc(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function save(){if(serverMode&&typeof scheduleServerSave==='function'){storageOK=false;return scheduleServerSave()}try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch(e){storageOK=false;toast('Speichern nicht möglich. Bitte Daten exportieren.')}document.querySelector('.save-status').innerHTML='<i></i> '+(storageOK?'Lokal gespeichert':'Nicht gespeichert')}
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),3500)}const percent=()=>Math.round(state.done.length/state.course.chapters.length*100);const resume=(topic=state.topics[state.activeTopic])=>{
 const fresh=topic.course.chapters.findIndex((_,index)=>!topic.done.includes(index)&&!needsPractice(topic.practice?.[index]));
 if(fresh>=0)return fresh;
 const unfinished=topic.course.chapters.findIndex((_,index)=>!topic.done.includes(index));
 return unfinished<0?0:unfinished;
};
function navigate(v){if((v==='admin'&&!canManageCourses())||(serverMode&&['access','dashboard','settings','overview-editor'].includes(v)&&sessionUser.role!=='admin'))return toast('Dieser Bereich ist nur für Admins verfügbar.');view=v;if(v==='course'&&state.topics.length&&state.current===undefined)state.current=resume();render();window.scrollTo({top:0,behavior:'smooth'})}function openChapter(i){if(typeof learningGames!=='undefined')learningGames.clear();state.current=i;save();navigate('course')}
function path(){return `<div class="path glass" style="--steps:${state.course.chapters.length}">${state.course.chapters.map((c,i)=>`<button class="step ${state.done.includes(i)?'done':''} ${i===state.current?'current':''}" onclick="openChapter(${i})" ${i===state.current?'aria-current="step"':''}><span class="number">${state.done.includes(i)?'✓':String(i+1).padStart(2,'0')}</span><b>${esc(c.title)}</b><small>${state.done.includes(i)?'Abgeschlossen':i===state.current?'Du bist hier':`${c.minutes||5} Min.`}</small></button>`).join('')}</div>`}
function heading(k,title,text,focusId){
 return `<div class="intro"><span class="eyebrow">${k}</span><h1${focusId?` id="${esc(focusId)}" tabindex="-1"`:''}>${title}</h1><p>${text}</p></div>`;
}
const technicalEdition = document.documentElement?.dataset.edition === 'technik';
const clockFormat=new Intl.DateTimeFormat('de-CH',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
let widgetTicker;
const widgetTimer={duration:0,remaining:0,endsAt:null,finished:false};

function syncWidgetTimer(){
 const duration=state.settings.overview.timerMinutes*60_000;
 if(widgetTimer.duration!==duration){
   Object.assign(widgetTimer,{duration,remaining:duration,endsAt:null,finished:false});
 }
}

function overviewWidgetMarkup(){
 const {slots}=state.settings.overview;
 const last=slots.findLastIndex(Boolean);
 if(last<0)return '';
 const topic=state.topics[state.activeTopic];
 const done=topic?.done.length??0;
 const total=topic?.course.chapters.length??0;
 const widgets={
   progress: ['◷',`${total?percent():0} <small>%</small>`,overviewWidgetNames.progress],
   chapters: ['✓',`${done} <small>/ ${total}</small>`,topic&&isPractice(topic.course)?'Fragen gelöst':overviewWidgetNames.chapters],
   checks: ['✧',done,overviewWidgetNames.checks],
   clock: ['◷','<time id="overview-clock"></time>',overviewWidgetNames.clock],
   timer: ['◴','<span id="overview-timer" role="timer"></span>',overviewWidgetNames.timer]
 };
 return `<section class="stats overview-widgets" aria-label="Übersichts-Widgets">${slots.slice(0,last+1).map((id,index)=>{
   if(!id)return '<div class="overview-slot-empty" aria-hidden="true"></div>';
   const [icon,value,label]=widgets[id];
   return `<article class="stat glass overview-widget" data-overview-slot="${index+1}" data-widget="${id}">
     <span class="stat-icon" aria-hidden="true">${icon}</span><div class="overview-widget-text"><strong>${value}</strong><p>${label}</p>
     ${id==='timer'?'<div class="overview-timer-actions"><button type="button" class="secondary" id="overview-timer-toggle" onclick="toggleOverviewTimer()">Start</button><button type="button" class="secondary" onclick="resetOverviewTimer()">Zurücksetzen</button></div><p id="overview-timer-status" role="status"></p>':''}
     </div></article>`;
 }).join('')}</section>`;
}

function updateOverviewWidgets(){
 const clock=document.querySelector('#overview-clock');
 if(clock){
   const now=new Date();
   clock.textContent=clockFormat.format(now);
   clock.dateTime=now.toISOString();
 }
 const display=document.querySelector('#overview-timer');
 if(!display)return;
 syncWidgetTimer();
 if(widgetTimer.endsAt!==null){
   widgetTimer.remaining=Math.max(0,widgetTimer.endsAt-Date.now());
   if(widgetTimer.remaining===0){widgetTimer.endsAt=null;widgetTimer.finished=true;}
 }
 const seconds=Math.ceil(widgetTimer.remaining/1000);
 display.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
 const toggle=document.querySelector('#overview-timer-toggle');
 const action=widgetTimer.endsAt!==null?'Pause':widgetTimer.finished?'Neu starten':widgetTimer.remaining<widgetTimer.duration?'Fortsetzen':'Start';
 if(toggle.textContent!==action)toggle.textContent=action;
 const status=document.querySelector('#overview-timer-status');
 const message=widgetTimer.finished?'Zeit abgelaufen.':'';
 if(status.textContent!==message)status.textContent=message;
}

function mountOverviewWidgets(){
 if(!technicalEdition||view!=='home'||!state.settings.overview.slots.some(id=>id==='clock'||id==='timer'))return;
 updateOverviewWidgets();
 widgetTicker=setInterval(updateOverviewWidgets,250);
}

function toggleOverviewTimer(){
 syncWidgetTimer();
 if(widgetTimer.endsAt!==null){
   widgetTimer.remaining=Math.max(0,widgetTimer.endsAt-Date.now());
   widgetTimer.endsAt=null;
   widgetTimer.finished=widgetTimer.remaining===0;
 }else{
   if(!widgetTimer.remaining)widgetTimer.remaining=widgetTimer.duration;
   widgetTimer.endsAt=Date.now()+widgetTimer.remaining;
   widgetTimer.finished=false;
 }
 updateOverviewWidgets();
}

function resetOverviewTimer(){
 syncWidgetTimer();
 Object.assign(widgetTimer,{remaining:widgetTimer.duration,endsAt:null,finished:false});
 updateOverviewWidgets();
}

const defaultHeroSignals=['Sensor','Messwert','HTML'];
function overviewHeroMarkup(natureHome,preview=false){
 const course=state.course;
 const hero=technicalEdition?state.settings.overview.hero:normalizeOverviewHero();
 const hasCustomSignals=hero.signals.some(Boolean);
 const showImage=hero.showSignals&&hero.image;
 const signalFlow=hero.showSignals&&(!natureHome||hasCustomSignals);
 const title=hero.title?esc(hero.title):natureHome?'Wissen wächst.<br>Mit deiner Neugier.':esc(course.title);
 const description=hero.description?esc(hero.description):natureHome
   ? 'Ein Lernraum mitten in der Natur.<br>Entdecke, was unsere Welt bewegt.'
   : isPractice(course)?'Löse die Aufgaben und prüfe jede Antwort direkt.':'Kapitel lesen und das Wissen direkt im Quiz prüfen.';
 const button=hero.button||(state.done.length?'Weiterlernen':natureHome?'Lernreise starten':'Kurs starten');
 return `<section class="hero ${showImage||signalFlow?'hero-with-signals':'hero-without-signals'}"><div class="hero-content">
    ${natureHome?'<span class="badge"><i></i> DEINE LERNREISE IM GRÜNEN</span>':''}
    <h2>${title}</h2><p>${description}</p>
    ${preview?`<button class="primary" type="button" aria-disabled="true">${esc(button)} <span>↗</span></button>`:
      `<button class="primary" onclick="openChapter(${resume()})">${esc(button)} <span>↗</span></button>`}
    <span class="hero-note">${course.chapters.length} ${isPractice(course)?'Fragen':'Kapitel'} · ca. ${course.chapters.reduce((sum,chapter)=>sum+(Number(chapter.minutes)||5),0)} Minuten</span>
  </div>${showImage
    ? `<img class="overview-hero-image" src="/api/media/${hero.image}" alt="${esc(hero.imageAlt)}">`
    : signalFlow
    ? `<div class="signal-flow">${hero.signals.map((label,index)=>`<span>${esc(label||defaultHeroSignals[index])}</span>`).join('')}</div>`
    : natureHome&&hero.showSignals?'<div class="nature-seal" aria-hidden="true"><span>❧</span><small>WACHSEN<br>MIT WISSEN</small></div><span class="orb-caption">DEIN MOMENT IN DER NATUR</span>':''}</section>`;
}
function overviewInboxMarkup(){
 if(!serverMode||!['admin','teacher'].includes(sessionUser.role))return '';
 return `<button class="glass overview-inbox" type="button" data-open-feedback-inbox>
   <span aria-hidden="true">✉</span><strong>Postfach</strong>
   <span class="overview-inbox-count" data-inbox-count></span>
 </button>`;
}
function home(){const done=state.done.length;
const natureHome=!technicalEdition||state.settings.theme==='nature';
const training=['HTML','CSS'].flatMap(language=>{
  const paths=state.topics.filter(topic=>topic.course.kind===language.toLowerCase()+'-practice');
  if(!paths.length)return [];
  const total=paths.reduce((count,topic)=>count+topic.course.chapters.length,0);
  const solved=paths.reduce((count,topic)=>count+topic.done.length,0);
  return [`${language}-Training · ${solved} von ${total} Fragen gelöst · ${paths.length} Lernpfade`];
}).join(' | ');
return `${!natureHome
  ? heading('LUMIO TECHNIK', 'Lernübersicht', training||'Webtechnologie und Elektrotechnik am Beispiel der Temperaturüberwachung.')
  : heading('RAUM FÜR NEUGIER','Dein nächster Aha-Moment. <span>✧</span>','Schön, dass du da bist. Entdecke Neues – in deinem eigenen Tempo.')}${overviewHeroMarkup(natureHome)}${overviewInboxMarkup()}${technicalEdition?overviewWidgetMarkup():`<div class="stats"><div class="stat glass"><span class="stat-icon">◷</span><div><strong>${percent()} <small>%</small></strong><p>Dein Lernfortschritt</p></div></div><div class="stat glass"><span class="stat-icon">✓</span><div><strong>${done} <small>/ ${state.course.chapters.length}</small></strong><p>${isPractice(state.course)?'Fragen gelöst':'Kapitel abgeschlossen'}</p></div></div><div class="stat glass"><span class="stat-icon">✧</span><div><strong>${state.done.length}</strong><p>Wissenschecks gemeistert</p></div></div></div>`}${technicalEdition ? '' : `<div class="section-heading"><h2>Dein Lernpfad</h2><button class="text-button" onclick="navigate('course')">Alle Kapitel ansehen ↗</button></div>${path()}<div class="lower-grid"><section><div class="section-heading"><h2>Dein Kurs</h2><span class="eyebrow" style="font-size:8px">FÜR DICH ENTDECKT</span></div><button class="course-card glass" style="width:100%;text-align:left" onclick="openChapter(${resume()})"><div class="landscape" aria-hidden="true"><div class="sun"></div></div><div class="course-info"><span class="eyebrow">DEIN AKTUELLER OBERBEGRIFF</span><h3>${esc(state.course.title)}</h3><p>${state.course.chapters.length} Kapitel &nbsp; · &nbsp; Mit interaktiven Wissenschecks</p><div class="progress-label"><span>${done?'Deine Reise hat begonnen':'Dein erster Schritt wartet'}</span><span>${percent()} %</span></div><div class="progress"><div style="width:${percent()}%"></div></div></div></button></section><section><div class="section-heading"><h2>Ein Gedanke für dich</h2></div><div class="quote-card glass"><span class="quote-icon">❧</span><p>Wie ein Baum wächst auch dein Wissen.<br>Mit Zeit, Neugier und guten Wurzeln.</p><small>RAUM ZUM WACHSEN</small></div></section></div>`}`}
function answerImageMarkup(answer,index=0){
 return validAnswerImage(answer)?`<img class="answer-image" src="/api/media/${answer.id}" alt="${esc(answer.alt||`Bild ${index+1}`)}">`:'';
}
function imageQuizChoices(options,selected){
 return `<fieldset class="image-quiz-options"><legend>Wähle das richtige Bild.</legend>
   ${options.map((option,index)=>`<label class="choice image-quiz-choice">
     <input type="radio" name="answer" value="${index}" ${selected===index?'checked':''} required>
     ${answerImageMarkup(option,index)}
   </label>`).join('')}</fieldset>`;
}
function calculationContext(chapter){
 return `${chapter.diagram?answerImageMarkup(chapter.diagram):''}
   ${chapter.givens?.length?`<ul class="calculation-givens">${chapter.givens.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`:''}`;
}
function calculationFields(answers,values){
 return `<fieldset class="calculation-fields"><legend>Gesuchte Werte</legend>
   ${answers.map(({label,unit},index)=>`<label>${esc(label)}${unit?` [${esc(unit)}]`:''}
     <input name="calculation" inputmode="decimal" maxlength="50" required value="${esc(values?.[index])}">
   </label>`).join('')}</fieldset>`;
}
function calculationSolution(answers){
 return `<ul>${answers.map(item=>`<li>${esc(item.label)} = ${esc(item.value)} ${esc(item.unit)}</li>`).join('')}</ul>`;
}
function quizFields(chapter, answer, language){
 if(chapter.format==='calculation')return calculationContext(chapter)+calculationFields(chapter.answers,answer);
 if(chapter.format==='image')return imageQuizChoices(chapter.answers,answer);
 if(chapter.format==='fill') return `<label class="answer-prompt" for="quiz-answer">${language?`Fehlenden ${language}-Teil eingeben`:'Antwort eingeben'}</label>
   <input class="quiz-answer" id="quiz-answer" name="answer" type="text" required maxlength="200"
   autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(answer)}">`;
 const instruction=chapter.answers.length===2&&chapter.answers[0]==='Richtig'&&chapter.answers[1]==='Falsch'
   ? 'Entscheide, ob die Aussage richtig oder falsch ist.' : 'Genau eine Antwort ist richtig.';
 return `<p class="answer-prompt">${instruction}</p>${chapter.answers.map((option,index)=>`<label class="choice">
   <input type="radio" name="answer" value="${index}" ${answer===index?'checked':''} required>${technicalEdition&&/^\s*<(?:[a-z!/]|___)/i.test(option)
     ? `<code>${highlightHtml(option)}</code>` : `<span>${esc(option)}</span>`}</label>`).join('')}`;
}
function focusQuestion(){
 document.querySelector('#active-question')?.focus?.({preventScroll:true});
}
function openFooterQuestion(index){
 openChapter(index);
 focusQuestion();
}
function openFooterTopic(index){
 if(!state.topics[index])return;
 switchTopic(index);
 navigate('course');
 focusQuestion();
}
function renderLearningFooter(){
 if(!technicalEdition)return;
 const footer=document.querySelector('#learning-footer');
 if(!footer)return;
 if(document.body){
   document.body.dataset.learningFooter=String(state.topics.length>0);
 }
 footer.hidden=!state.topics.length;
 if(footer.hidden){footer.innerHTML='';return;}
 const questions=state.course.chapters;
 footer.innerHTML=`<nav class="learning-footer-inner" aria-label="Lernpfad und Fragen">
   <div class="footer-path"><label for="footer-path">Lernpfad</label>
     <select id="footer-path" onchange="openFooterTopic(Number(this.value))">
       ${state.topics.map((topic,index)=>`<option value="${index}" ${index===state.activeTopic?'selected':''}>${esc(topic.course.title)}</option>`).join('')}
     </select>
   </div>
   <div class="footer-questions">
     <span class="footer-question-label">Fragen</span>
     <div class="question-steps">${questions.map((question,index)=>{
       const done=state.done.includes(index),active=view==='course'&&index===state.current;
       const pending=needsPractice(state.topics[state.activeTopic].practice?.[index]);
       const label=`Frage ${index+1} · ${question.title}${pending?' · wiederholen':done?' · gelöst':''}`;
       return `<button type="button" class="question-step${pending?' practice':done?' done':''}" ${active?'aria-current="step"':''}
         title="${esc(label)}" aria-label="${esc(label)}" onclick="openFooterQuestion(${index})">
         ${String(index+1).padStart(2,'0')}${pending?'<span aria-hidden="true">↻</span>':done?'<span aria-hidden="true">✓</span>':''}
       </button>`;
     }).join('')}</div>
   </div>
 </nav>`;
}
function highlightHtml(source){
 const style=(part,type)=>`<span class="code-token-${type}">${esc(part)}</span>`;
 const tags=/<!--[\s\S]*?-->|<\/?(?:[a-z][\w:-]*|___|!doctype)(?:"[^"]*"|'[^']*'|[^'"<>])*>/gi;
 let result='',end=0;
 for(const match of source.matchAll(tags)){
   const tag=match[0];
   result+=esc(source.slice(end,match.index));
   if(tag.startsWith('<!--')) result+=style(tag,'comment');
   else{
     const head=tag.match(/^<\/?[^\s/>]+/)[0];
     const tail=tag.endsWith('/>')?2:1;
     const attributes=tag.slice(head.length,-tail);
     let start=0;
     result+=style(head,'tag');
     for(const item of attributes.matchAll(/"[^"]*"|'[^']*'|[^\s=]+/g)){
       result+=esc(attributes.slice(start,item.index));
       result+=style(item[0],/^["']/.test(item[0])?'value':'attribute');
       start=item.index+item[0].length;
     }
     result+=esc(attributes.slice(start))+style(tag.slice(-tail),'tag');
   }
   end=match.index+tag.length;
 }
 return result+esc(source.slice(end));
}
function highlightCss(source){
 const tokens=/\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[\w-]+|(?:--)?[a-z_-][\w-]*(?=\s*:)|#[\w-]+|-?(?:\d*\.)?\d+(?:[a-z]+|%)?/gi;
 let result='',end=0;
 for(const match of source.matchAll(tokens)){
   const value=match[0];
   const type=value.startsWith('/*')?'comment':/^["'#0-9]|^-?\.?\d/.test(value)?'value':
     value.startsWith('@')?'tag':'attribute';
   result+=esc(source.slice(end,match.index))+`<span class="code-token-${type}">${esc(value)}</span>`;
   end=match.index+value.length;
 }
 return result+esc(source.slice(end));
}
function renderFormattedHtml(html){
 const safe=safeQuestionHtml(html);
 return safe.replace(/<pre><code class="language-(html|css)">([^<>]*)<\/code><\/pre>/g,(_,language,encoded)=>{
   const entities={amp:'&',lt:'<',gt:'>',nbsp:' '};
   const source=encoded.replace(/&(amp|lt|gt|nbsp);/g,(_,name)=>entities[name]);
   return `<figure class="code-panel"><figcaption>${language.toUpperCase()}</figcaption><pre class="question-code"><code>${language==='html'?highlightHtml(source):highlightCss(source)}</code></pre></figure>`;
 });
}

// Allow only formatting tags without attributes, including when loading imported questions.
function safeQuestionHtml(html){
 return String(html).split(/(<br>|<code class="language-(?:html|css)">|<\/?(?:b|i|u|strong|em|sub|sup|p|div|ul|ol|li|pre|code)>)/g)
   .map((part,index)=>index%2?part:part.replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('');
}
function formattedChapterText(chapter,key){
 const html=chapter[key+'Html'];
 return html?renderFormattedHtml(html):esc(chapter[key]);
}
function questionPrompt(question, language='HTML', html){
 if(html)return renderFormattedHtml(html);
 const blocks=[];
 for(const line of question.trim().split(/\r?\n/)){
   if(!line.trim())continue;
   const code=language==='CSS'
     ? /[{}]\s*$|^\s*(?:[\w-]+|___)\s*:[^;]+;\s*$/.test(line)
     : /^\s*<(?:[a-z!/]|___)/i.test(line);
   const previous=blocks.at(-1);
   if(previous?.code===code)previous.lines.push(line);
   else blocks.push({code,lines:[line]});
 }
 return blocks.map(({code,lines})=>code
   ? `<figure class="code-panel"><figcaption>${language}</figcaption><pre class="question-code"><code>${language==='CSS'?esc(lines.join('\n')):highlightHtml(lines.join('\n'))}</code></pre></figure>`
   : `<p>${esc(lines.join(' '))}</p>`).join('');
}
let freshPractice;
const needsPractice = item => item?.last==='wrong'||item?.last==='skip'||item?.reviewPending===true;
function openForPractice(topicIndex,questionIndex){
 switchTopic(topicIndex);
 freshPractice={topicIndex,questionIndex};
 openFooterQuestion(questionIndex);
}
function openPracticeContent(topicIndex,questionIndex){
 openForPractice(topicIndex,questionIndex);
 const hint=document.querySelector('.question-hint');
 if(!hint)return;
 hint.open=true;
 hint.querySelector('summary')?.focus({preventScroll:true});
 hint.scrollIntoView({block:'nearest'});
}
function finishSkip(index){
 if(index+1<state.course.chapters.length)openFooterQuestion(index+1);
 else navigate('review');
}
function skipQuestion(){
 const index=state.current;
 freshPractice=undefined;
 if(serverMode)return submitServerQuiz(undefined,true);
 const topic=state.topics[state.activeTopic];
 const practice=topic.practice??={};
 const item=practice[index]??={wrong:0,skips:0};
 item.skips++;
 item.last='skip';
 save();
 finishSkip(index);
}
function technicalReview(){
 const pending=[], solved=[];
 state.topics.forEach((topic,topicIndex)=>topic.course.chapters.forEach((question,index)=>{
   const item=topic.practice?.[index];
   const entry={question,item,topic,topicIndex,index};
   if(needsPractice(item))pending.push(entry);
   else if(topic.done.includes(index))solved.push(entry);
 }));
 const row=({question,item,topic,topicIndex,index})=>`<div class="practice-entry">
   <button class="chapter-link practice-row" type="button" onclick="openForPractice(${topicIndex},${index})">
     <span>↻</span><span><strong>${esc(question.title)}</strong><small>${esc(topic.course.title)}</small></span>
     ${needsPractice(item)?`<span class="practice-status">${item.last==='skip'?'Übersprungen':item.last==='right'?'Erneut festigen':'Fehlversuch'}${item.wrong>1?` · ${item.wrong} Fehlversuche`:''}</span>`:''}
   </button>
   ${needsPractice(item)?`<button class="secondary practice-content" type="button"
     aria-label="Lerninhalt öffnen · ${esc(question.title)}" onclick="openPracticeContent(${topicIndex},${index})">Lerninhalt öffnen ↗</button>`:''}
 </div>`;
 return heading('WIEDERHOLEN','Deine Wiederholungsliste','Übersprungene Aufgaben und Aufgaben mit Fehlversuchen erscheinen hier automatisch. Löse eine Aufgabe bei der Wiederholung im ersten Versuch, um sie aus «Noch zu üben» zu entfernen.')
   +`<div class="practice-grid"><section class="glass admin-card"><h2>Noch zu üben (${pending.length})</h2>
   ${pending.length?pending.map(row).join(''):'<p>Keine offenen Wiederholungen.</p>'}</section>
   <section class="glass admin-card"><h2>Gelöste Aufgaben erneut üben</h2>
   ${solved.length?solved.map(row).join(''):'<p>Noch keine gelösten Aufgaben.</p>'}</section></div>`;
}
function solutionMarkup(chapter,solution){
 return `<strong>${solution.answers.length===1?'Lösung':'Akzeptierte Lösungen'}</strong>
   ${chapter.format==='calculation'?calculationSolution(solution.answers):`<ul>${solution.answers.map(answer=>`<li>${chapter.format==='image'?answerImageMarkup(answer):`<code>${esc(answer)}</code>`}</li>`).join('')}</ul>`}
   <div class="formatted-text">${formattedChapterText(solution,'explanation')}</div>`;
}

function solutionControl(chapter,automatic){
 return `<div class="lesson-solution">
   ${automatic?'<p>Nach drei Fehlversuchen zeigt Lumio die Lösung.</p>':''}
   <button class="secondary" type="button" data-show-solution aria-expanded="${!!automatic}" aria-controls="lesson-solution">${automatic?'Lösung ausblenden':'Lösung anzeigen'}</button>
   <div id="lesson-solution" role="status" ${automatic?'':'hidden'}>${automatic?solutionMarkup(chapter,automatic):''}</div>
 </div>`;
}

function repetitionMarkup(item){
 if(!item)return '';
 let material='';
 if(item.kind==='link'){
   let url;
   try{url=new URL(item.url);}catch{return '';}
   if(url.protocol!=='https:'||url.username||url.password)return '';
   material=`<a class="secondary" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(item.label)} ↗</a>`;
 }else if(item.kind==='upload'&&/^[a-f0-9-]{36}\.(mp4|webm|mp3|pdf)$/.test(item.id)){
   const path='/api/media/'+item.id;
   material=item.id.endsWith('.pdf')?`<a class="secondary" href="${path}" download>${esc(item.label)} · PDF herunterladen</a>`:
     item.id.endsWith('.mp3')?`<p>${esc(item.label)}</p><audio controls preload="none" src="${path}"></audio>`:
     `<p>${esc(item.label)}</p><div class="lesson-video"><video controls preload="none" src="${path}"></video></div>`;
 }
 return material?`<section class="glass repetition-card" aria-label="Empfehlung zur Wiederholung">
   <h3>Zur Wiederholung empfohlen</h3>${material}</section>`:'';
}

async function showLessonSolution(event) {
 const button=event.currentTarget;
 const output=button.nextElementSibling;
 if(button.getAttribute('aria-expanded')==='true') {
   output.hidden=true;
   button.textContent='Lösung anzeigen';
   button.setAttribute('aria-expanded','false');
   return;
 }
 button.disabled=true;
 output.hidden=false;
 output.textContent='Lösung wird geladen …';
 try {
   const topic=state.topics[state.activeTopic],index=state.current,chapter=topic.course.chapters[index];
   const solution=serverMode
     ? await api('/api/solution','POST',{topicId:topic.id,chapter:index},false)
     : {answers:['fill','calculation'].includes(chapter.format)?chapter.answers:[chapter.answers[chapter.correct]],explanation:chapter.explanation,explanationHtml:chapter.explanationHtml};
   if(!button.isConnected)return;
   output.innerHTML=solutionMarkup(chapter,solution);
   button.textContent='Lösung ausblenden';
   button.setAttribute('aria-expanded','true');
 } catch(error) {
   output.textContent=error.message;
 } finally {
   button.disabled=false;
 }
}

function learningTopicComplete(topic){
 return !!topic&&topic.course.chapters.length>0&&topic.course.chapters.every((_,index)=>topic.done.includes(index));
}
function openNextLearningTopic(index){
 const topic=state.topics[index];
 if(!topic)return;
 topic.current=resume(topic);
 openFooterTopic(index);
}
function nextLearningTopicMarkup(){
 if(!learningTopicComplete(state.topics[state.activeTopic]))return '';
 const incomplete=(topic,index)=>index!==state.activeTopic&&!learningTopicComplete(topic);
 let next=state.topics.findIndex((topic,index)=>index>state.activeTopic&&incomplete(topic,index));
 if(next<0)next=state.topics.findIndex(incomplete);
 return `<section class="glass next-learning-topic" aria-label="Lernpfad abgeschlossen">
   <strong>✓ Lernpfad abgeschlossen</strong>
   ${next<0?'<p>Du hast alle freigegebenen Lernpfade abgeschlossen.</p>':
     `<button id="next-learning-topic" class="primary" type="button" onclick="openNextLearningTopic(${next})">
       Nächstes Thema · ${esc(state.topics[next].course.title)} →</button>`}
 </section>`;
}
function focusNextLearningTopic(){
 const button=document.querySelector('#next-learning-topic');
 if(button){
   button.focus?.({preventScroll:true});
   button.scrollIntoView?.({block:'nearest'});
 }
}
function technicalCourse(){
 const language=state.course.kind==='css-practice'?'CSS':state.course.kind==='html-practice'?'HTML':undefined;
 const index=state.current,questions=state.course.chapters,chapter=questions[index];
 const item=state.topics[state.activeTopic].practice?.[index];
 const retry=freshPractice?.topicIndex===state.activeTopic&&freshPractice.questionIndex===index;
 const automatic=!retry&&state.topics[state.activeTopic].automaticSolutions?.[index];
 const checked=!retry&&item?.last!=='skip'&&Object.hasOwn(state.answers,index);
 const right=checked&&(item?.last ? item.last==='right' : state.done.includes(index));
 const game=typeof learningGames==='undefined'?'':learningGames.card();
 if(game)return `<div class="question-workspace game-workspace"><div id="game-slot">${game}</div></div>`;
 return `<div class="question-workspace">
   ${heading(esc(state.course.title),esc(chapter.title),
     `Frage ${index+1} von ${questions.length} · ${state.done.length} gelöst${needsPractice(item)?' · Zur Wiederholung markiert':''}`,'active-question')}
   ${nextLearningTopicMarkup()}
   <section class="quiz glass question-card" id="quiz" aria-labelledby="active-question">
     <div class="question-prompt">${questionPrompt(chapter.question, language, chapter.questionHtml)}</div>
     ${chapter.method==='written'&&typeof writtenLesson==='function'?
       `<div class="lesson-body">${formattedChapterText(chapter,'content')}</div>
       ${chapter.image?`<img class="lesson-image" src="${esc(chapter.image)}" alt="Kapitelbild">`:''}
       ${writtenLesson(chapter)}`:
       chapter.method==='cloze'?'<div id="cloze-game"></div>':`<form id="quiz-form">
       ${quizFields(chapter,retry||item?.last==='skip'?undefined:state.answers[index],language)}
       ${checked?`<div class="feedback ${right?'':'wrong'}" role="status"><strong>${right?'✓ Genau richtig!':'Noch nicht ganz. Probiere es nochmals.'}</strong>${right?`<div class="formatted-text">${formattedChapterText(chapter,'explanation')}</div>`:''}</div>`:''}
       <div class="lesson-actions">
         <button class="primary" type="submit">${right?'Erneut prüfen':'Antwort prüfen'}</button>
         ${right?'':'<button class="secondary" type="button" onclick="skipQuestion()">Aufgabe überspringen</button>'}
         ${typeof learningGames==='undefined'?'':learningGames.replayMarkup()}
         ${right&&index<questions.length-1?`<button class="secondary" type="button" onclick="openFooterQuestion(${index+1})">Nächste Frage →</button>`:''}
       </div>
     </form>`}
   </section>
   ${automatic?solutionControl(chapter,automatic):''}
   ${needsPractice(item)?repetitionMarkup(chapter.repetition):''}
   <details class="question-hint glass">
     <summary>${chapter.video?'Lernhinweis und Video anzeigen':'Lernhinweis anzeigen'}</summary>
     ${chapter.image?`<img class="lesson-image" src="${esc(chapter.image)}" alt="Illustration zu ${esc(chapter.title)}">`:''}
     <div class="lesson-body">${formattedChapterText(chapter,'content')}</div>
     ${lessonVideo(chapter)}
     ${automatic||chapter.method?'':solutionControl(chapter)}
   </details>
 </div>`;
}
function course(){if(technicalEdition||state.course.chapters[state.current]?.method)return technicalCourse();const i=state.current,c=state.course.chapters[i],checked=Object.hasOwn(state.answers,i),right=(state.topics[state.activeTopic].practice?.[i]?.last??(state.done.includes(i)?'right':'wrong'))==='right';return `${heading('DEIN LERNPFAD',esc(state.course.title),'Schritt für Schritt entdecken. Jederzeit zurückspringen und vertiefen.')}${path()}<div class="lesson-layout"><div><article class="lesson glass"><span class="eyebrow">${isPractice(state.course)?'AUFGABE':'KAPITEL'} ${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${c.minutes||5} MINUTEN LESEZEIT</span><h2>${esc(c.subtitle)}</h2>${c.image?`<img class="lesson-image" src="${esc(c.image)}" alt="Illustration zu ${esc(c.title)}">`:technicalEdition ? '' : `<div class="lesson-visual" aria-label="Sonne, Erde und Natur">☀ <span>→</span> ◉ <span>→</span> ♧</div>`}<div class="lesson-body">${formattedChapterText(c,'content')}</div>${lessonVideo(c)}${solutionControl(c,state.topics[state.activeTopic].automaticSolutions?.[i])}${needsPractice(state.topics[state.activeTopic].practice?.[i])?repetitionMarkup(c.repetition):''}<div class="lesson-actions"><button class="secondary" onclick="${i?'openChapter('+(i-1)+')':"navigate('home')"}">← ${i?'Vorheriges Kapitel':'Zur Übersicht'}</button><button class="secondary" onclick="document.getElementById('quiz').scrollIntoView({behavior:'smooth'})">Wissen testen ↓</button></div></article><section class="quiz glass" id="quiz"><span class="eyebrow">DEIN AHA-CHECK</span><h3 class="quiz-question">${c.questionHtml?safeQuestionHtml(c.questionHtml):esc(c.question)}</h3><form id="quiz-form">${quizFields(c,state.answers[i])}${checked?`<div class="feedback ${right?'':'wrong'}" role="status"><strong>${right?'✓ Genau richtig!':'Noch nicht ganz. Probiere es nochmals.'}</strong><br>${right?formattedChapterText(c,'explanation'):'Lies den Inhalt bei Bedarf noch einmal und wähle eine andere Antwort.'}</div>`:''}<div class="lesson-actions"><button class="primary" type="submit">${right?'Erneut prüfen':'Antwort prüfen'} <span>↗</span></button>${right?`<button class="secondary" type="button" onclick="${i<state.course.chapters.length-1?'openChapter('+(i+1)+')':"navigate('home');toast('Geschafft! Du hast den Kurs durchgearbeitet.')"}">${i<state.course.chapters.length-1?'Nächstes Kapitel →':'Zur Kursübersicht ✓'}</button>`:''}</div></form></section></div><aside class="lesson-aside glass"><span class="eyebrow">DEINE ETAPPEN</span><h3>Ein klarer Weg.</h3>${state.course.chapters.map((c,j)=>`<button class="chapter-link ${i===j?'selected':''}" onclick="openChapter(${j})"><span>${state.done.includes(j)?'✓':String(j+1).padStart(2,'0')}</span>${esc(c.title)}</button>`).join('')}<p class="note">Du bestimmst das Tempo. Alle Kapitel sind jederzeit zugänglich.</p></aside></div>`}
function review(){if(technicalEdition)return technicalReview();const completed=state.done;return `${heading('WISSEN, DAS BLEIBT','Ein zweiter Blick. Ein tieferes Verständnis.','Wiederhole abgeschlossene Kapitel und festige dein Wissen.')}<div class="glass admin-card">${completed.length?completed.map(i=>`<button class="chapter-link" onclick="openChapter(${i})"><span>↻</span><div><strong>${esc(state.course.chapters[i].title)}</strong><br>${esc(state.course.chapters[i].subtitle)}</div><span style="margin-left:auto">↗</span></button>`).join(''):`<div class="empty"><span style="font-size:40px;color:#b29dca">↻</span><h2>Dein Wissen wächst mit dir.</h2><p>Schliesse deinen ersten Wissenscheck ab. Danach findest du das Kapitel hier zum Wiederholen.</p><button class="primary" onclick="openChapter(0)">Erstes Kapitel entdecken ↗</button></div>`}</div>`}
function editorQuizFields(chapter){
 const fill=chapter.format==='fill';
 const image=chapter.format==='image';
 const calculation=chapter.format==='calculation';
 return `<label for="quiz-format">Aufgabenformat</label>
 <select id="quiz-format" name="format">
   <option value="choice" ${fill||image||calculation?'':'selected'}>Auswahl · 2 bis 5 Antworten</option>
   ${serverMode?`<option value="image" ${image?'selected':''}>Bildauswahl · 2 bis 5 Bilder</option>`:''}
   ${serverMode?`<option value="calculation" ${calculation?'selected':''}>Elektrotechnik · Berechnung</option>`:''}
   ${serverMode?`<option value="cloze" ${chapter.method==='cloze'?'selected':''}>Lückentext · Drag &amp; Drop</option>
   <option value="written" ${chapter.method==='written'?'selected':''}>Freitext mit Bewertung</option>`:''}
   <option value="fill" ${fill?'selected':''}>Lückentext</option>
 </select>
 <fieldset id="editor-choice" ${fill||image||calculation||chapter.method?'hidden disabled':''}>
   <legend>Auswahlantworten · eine richtige Antwort markieren</legend>
   ${Array.from({length:5},(_,index)=>`<div class="answer-edit">
     <input type="radio" name="correct" value="${index}" ${!fill&&chapter.correct===index?'checked':''}
       required aria-label="Antwort ${index+1} als richtig markieren">
     <input name="answer${index}" value="${fill||image||calculation?'':esc(chapter.answers[index])}"
       ${index<2?'required':''} maxlength="2000" aria-label="Antwort ${index+1}">
   </div>`).join('')}
 </fieldset>
 <fieldset id="editor-image" ${image?'':'hidden disabled'}>
   <legend>Antwortbilder · ein richtiges Bild markieren</legend>
   <p>2 bis 5 Bilder als PNG, JPG oder GIF, je bis 5 MB.</p>
   ${Array.from({length:5},(_,index)=>{
     const answer=image?chapter.answers[index]:null;
     return `<div class="image-answer-edit">
       <label><input type="radio" name="imageCorrect" value="${index}" ${image&&chapter.correct===index?'checked':''} required> Bild ${index+1} ist richtig</label>
       ${answer?answerImageMarkup(answer,index):''}
       <input type="file" name="answerImage${index}" aria-label="Antwortbild ${index+1}" accept="image/png,image/jpeg,image/gif,.png,.jpg,.jpeg,.gif">
       <input name="answerAlt${index}" value="${esc(answer?.alt)}" maxlength="160" placeholder="Bildbeschreibung (optional)" aria-label="Beschreibung zu Bild ${index+1}">
       ${answer?`<label><input type="checkbox" name="removeAnswerImage${index}"> Bild entfernen</label>`:''}
     </div>`;
   }).join('')}
 </fieldset>
 <fieldset id="editor-calculation" ${calculation?'':'hidden disabled'}>
   <legend>Schema und Berechnung</legend>
   <label>Schaltplan (PNG, JPG oder GIF bis 5 MB) <input type="file" name="diagram" accept="image/png,image/jpeg,image/gif"></label>
   ${chapter.diagram?answerImageMarkup(chapter.diagram)+'<label><input type="checkbox" name="removeDiagram"> Schaltplan entfernen</label>':''}
   <label>Beschreibung des Schaltplans <input name="diagramAlt" maxlength="160" value="${esc(chapter.diagram?.alt)}"></label>
   <label>Bis zu 10 Bauteile oder Vorgaben · je eine Zeile
     <textarea name="givens" placeholder="R1 = 330 Ω&#10;D1 mit U_F = 0,7 V">${esc(chapter.givens?.join('\n'))}</textarea>
   </label>
   <label>Gesuchte Werte · je eine Zeile als Grösse | Einheit | Sollwert | Toleranz
     <textarea name="calculationTargets" required placeholder="Diodenstrom | mA | 13,03 | 0,05&#10;Kondensatorspannung nach 2τ | V | 4,32 | 0,01">${calculation?esc(chapter.answers.map(item=>[item.label,item.unit,item.value,item.tolerance].join(' | ')).join('\n')):''}</textarea>
   </label>
 </fieldset>
 <fieldset id="editor-fill" ${fill?'':'hidden disabled'}>
   <legend>Lückentext</legend>
   <label for="fill-solutions">Akzeptierte Lösungen · eine pro Zeile</label>
   <textarea id="fill-solutions" name="solutions" required>${fill?esc(chapter.answers.join('\n')):''}</textarea>
 </fieldset>
 ${serverMode&&typeof clozeEditor==='function'?clozeEditor(chapter):''}
 ${serverMode?`<fieldset id="editor-written" ${chapter.method==='written'?'':'hidden disabled'}>
   <legend>Freitext mit Bewertung</legend>
   <label>Maximale Punkte <input name="maximum" type="number" min="1" max="1000" required value="${chapter.maximum??10}"></label>
   <p>Ergänze den Arbeitsauftrag. Ein Bild oder Video kannst du unter «Lerninhalt» hinterlegen.</p>
 </fieldset>`:''}`;
}
function readEditorAnswers(fields){
 if(fields.get('format')==='fill'){
   return {format:'fill',answers:fields.get('solutions').split('\n').map(value=>value.trim()).filter(Boolean),correct:0};
 }
 const selected=Number(fields.get('correct')??-1);
 const options=Array.from({length:5},(_,index)=>({value:String(fields.get('answer'+index)??'').trim(),index}))
   .filter(option=>option.value);
 return {answers:options.map(option=>option.value),correct:options.findIndex(option=>option.index===selected)};
}
async function readEditorImageAnswers(fields,old){
 const options=Array.from({length:5},(_,index)=>({
   index,file:fields.get('answerImage'+index),
   alt:String(fields.get('answerAlt'+index)??'').trim(),
   previous:old.format==='image'&&!fields.has('removeAnswerImage'+index)?old.answers[index]:null
 })).filter(option=>option.file?.name||option.previous);
 const selected=Number(fields.get('imageCorrect')??-1);
 const correct=options.findIndex(option=>option.index===selected);
 if(options.length<2||correct<0)throw new Error('Wähle mindestens zwei Antwortbilder und markiere das richtige Bild.');
 const answers=[];
 for(const option of options){
   const id=option.file?.name?await uploadSiteImage(option.file,true):option.previous.id;
   answers.push({id,alt:option.alt});
 }
 return {format:'image',answers,correct};
}
async function readEditorCalculation(fields,old){
 const lines=value=>String(value??'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
 const answers=lines(fields.get('calculationTargets')).map(line=>{
   const [label,unit,value,tolerance,...extra]=line.split('|').map(field=>field.trim());
   return extra.length?null:{label,unit,value:calculationNumber(value),tolerance:calculationNumber(tolerance)};
 });
 const result={format:'calculation',answers,correct:0,givens:lines(fields.get('givens'))};
 if(!validCalculation(result))throw new Error('Prüfe die Vorgaben und die gesuchten Werte. Verwende je eine Zeile pro Eintrag und eine Toleranz ab null.');
 const file=fields.get('diagram');
 const id=file?.name?await uploadSiteImage(file,true):!fields.has('removeDiagram')?old.diagram?.id:null;
 if(id)result.diagram={id,alt:String(fields.get('diagramAlt')??'').trim()};
 return result;
}
function newTopicForm(){return `<form id="new-topic" class="topic-create"><label for="topic-title">Weiteren Oberbegriff anlegen</label><input id="topic-title" name="topicTitle" placeholder="z. B. Biodiversität" required maxlength="100"><button class="secondary" type="submit">+ Oberbegriff anlegen</button></form>`}
function bindNewTopicForm(){
 const form=document.querySelector('#new-topic');
 if(form)form.onsubmit=event=>{
   event.preventDefault();
   addTopic(new FormData(form).get('topicTitle'));
 };
}
async function deleteActiveTopic(){
 if(serverMode&&sessionUser.role!=='admin')return;
 const index=state.activeTopic,topic=state.topics[index];
 if(!topic)return;
 const details=serverMode?'Zugehörige Beiträge, Freigaben und Lernfortschritte werden ebenfalls gelöscht.':'Zugehörige Beiträge und Lernfortschritte werden ebenfalls gelöscht.';
 if(!confirm(`Oberbegriff «${topic.course.title}» endgültig löschen?\n\n${details}`))return;
 if(serverMode){
   await deleteServerTopic(topic.id);
   return;
 }
 state.topics.splice(index,1);
 state.activeTopic=Math.max(0,Math.min(index,state.topics.length-1));
 editorIndex=0;
 save();
 render();
 if(storageOK)toast('Oberbegriff gelöscht.');
}
const editorTabs = [
 ['path', 'Lernpfad'], ['lesson', 'Lerninhalt'], ['quiz', 'Wissenscheck'],
 ...(typeof learningGames === 'undefined' ? [] : [['game', 'Bonusspiel']]),
 ...(technicalEdition&&!classTeacher() ? [['milo', 'Milo']] : [])
];
let editorTab = 'lesson';

function youtubeId(value) {
 try {
   const url = new URL(value);
   if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
   const parts = url.pathname.split('/').filter(Boolean);
   const host = url.hostname;
   let id;
   if (host === 'youtu.be' && parts.length === 1) id = parts[0];
   else if (['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(host)) {
     if (url.pathname === '/watch') id = url.searchParams.get('v');
     else if (parts.length === 2 && ['embed','shorts','live'].includes(parts[0])) id = parts[1];
   }
   return /^[\w-]{11}$/.test(id || '') ? id : null;
 } catch { return null; }
}

function lessonVideo(chapter) {
 const video = chapter.video;
 if (!video || typeof video.id !== 'string') return '';
 const title = esc('Lernvideo · ' + chapter.title);
 if (video.kind === 'youtube' && /^[\w-]{11}$/.test(video.id)) {
   return `<div class="lesson-video" data-youtube="${video.id}">
     <button type="button" class="secondary" data-load-video data-title="${title}">YouTube-Video laden</button>
     <a href="https://www.youtube.com/watch?v=${video.id}" target="_blank" rel="noopener noreferrer">Auf YouTube öffnen ↗</a>
   </div>`;
 }
 if (video.kind === 'upload' && /^[a-f0-9-]{36}\.(mp4|webm)$/.test(video.id)) {
   return `<div class="lesson-video"><video controls playsinline preload="none" aria-label="${title}" src="/api/media/${video.id}"></video></div>`;
 }
 return '';
}

function loadLessonVideo(event) {
 const button = event.currentTarget;
 const container = button.closest('[data-youtube]');
 const player = document.createElement('iframe');
 player.title = button.dataset.title;
 player.allow = 'autoplay; encrypted-media; picture-in-picture';
 player.allowFullscreen = true;
 player.referrerPolicy = 'strict-origin-when-cross-origin';
 player.src = 'https://www.youtube-nocookie.com/embed/' + container.dataset.youtube + '?autoplay=1';
 button.replaceWith(player);
 player.focus();
}

function editorRepetitionFields(chapter){
 const item=chapter.repetition;
 return `<fieldset class="editor-media">
   <legend>Empfehlung zur Wiederholung</legend>
   <p>Hinterlege einen HTTPS-Link oder lade ein Lernvideo, einen Podcast oder ein PDF hoch. Lumio zeigt die Empfehlung nach einem Fehlversuch oder beim Wiederholen der übersprungenen Aufgabe an.</p>
   <label for="repetition-label">Titel des Materials</label>
   <input id="repetition-label" name="repetitionLabel" maxlength="100" value="${esc(item?.label??'')}">
   <label for="repetition-url">HTTPS-Link zum Lernmaterial</label>
   <input id="repetition-url" name="repetitionUrl" type="url" maxlength="2000" value="${esc(item?.url??'')}">
   <label for="repetition-file">Datei hochladen (MP4, WebM, MP3 oder PDF)</label>
   <input id="repetition-file" name="repetitionFile" type="file" accept=".mp4,.webm,.mp3,.pdf">
   ${item?.kind==='upload'?'<p>Eine Datei ist bereits hinterlegt.</p>':''}
   ${item?'<label class="editor-check"><input type="checkbox" name="removeRepetition"> Empfehlung entfernen</label>':''}
   <p id="repetition-status" role="status"></p>
 </fieldset>`;
}

async function readEditorRepetition(form,old){
 const labelField=form.elements?.namedItem('repetitionLabel');
 if(!labelField)return old.repetition;
 if(form.elements.namedItem('removeRepetition')?.checked)return undefined;
 const label=labelField.value.trim();
 const url=form.elements.namedItem('repetitionUrl').value.trim();
 const file=form.elements.namedItem('repetitionFile').files[0];
 if(!file&&!url&&old.repetition?.kind!=='upload')return undefined;
 if(!label)throw new Error('Gib einen Titel für die Wiederholungsempfehlung ein.');
 if(file&&url)throw new Error('Wähle für diese Empfehlung entweder eine Datei oder einen Link.');
 if(file){
   const extension=file.name.split('.').at(-1).toLowerCase();
   const type={mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',pdf:'application/pdf'}[extension];
   if(!type)throw new Error('Wähle eine MP4-, WebM-, MP3- oder PDF-Datei.');
   const limit=extension==='pdf'?30:95;
   if(file.size>limit*1_000_000)throw new Error('Die Datei ist grösser als '+limit+' MB.');
   const status=form.querySelector('#repetition-status');
   status.textContent='Lernmaterial wird hochgeladen …';
   try{
     const response=await fetch('/api/media',{method:'POST',headers:{'Content-Type':type},body:file});
     const result=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(result.error||'Der Upload ist fehlgeschlagen.');
     status.textContent='Upload abgeschlossen.';
     return {kind:'upload',label,id:result.id};
   }catch(error){status.textContent=error.message;throw error;}
 }
 if(url){
   let source;
   try{source=new URL(url);}catch{throw new Error('Gib einen gültigen HTTPS-Link ein.');}
   if(source.protocol!=='https:'||source.username||source.password)throw new Error('Gib einen HTTPS-Link ohne Zugangsdaten ein.');
   return {kind:'link',label,url};
 }
 return {...old.repetition,label};
}

function editorVideoFields(chapter) {
 const kind = chapter.video?.kind || '';
 return `<fieldset class="editor-media">
   <legend>Lernvideo</legend>
   <label for="video-kind">Videoquelle</label>
   <select id="video-kind" name="videoKind">
     <option value="">Kein Video</option>
     <option value="youtube" ${kind==='youtube'?'selected':''}>YouTube</option>
     <option value="upload" ${kind==='upload'?'selected':''}>Eigene Videodatei</option>
   </select>
   <fieldset id="youtube-fields" ${kind==='youtube'?'':'hidden disabled'}>
     <label for="youtube-video">YouTube-Link</label>
     <input id="youtube-video" type="url" name="youtubeVideo" required maxlength="500" placeholder="https://www.youtube.com/watch?v=…"
       value="${kind==='youtube'?esc('https://www.youtube.com/watch?v='+chapter.video.id):''}">
     <p>Der eingebettete Player wird erst beim Klick geladen.</p>
   </fieldset>
   <fieldset id="upload-fields" ${kind==='upload'?'':'hidden disabled'}>
     <label for="upload-video">${kind==='upload'?'Videodatei ersetzen':'Videodatei auswählen'}</label>
     <input id="upload-video" name="videoFile" type="file" accept="video/mp4,video/webm,.mp4,.webm" ${kind==='upload'?'':'required'}>
     <p>MP4 oder WebM bis 95 MB. Die Datei wird beim Speichern auf den Raspberry Pi hochgeladen.</p>
   </fieldset>
   ${chapter.video?lessonVideo(chapter):''}
   <p id="video-status" role="status"></p>
 </fieldset>`;
}

function adminPanel(id, markup) {
 return `<section id="editor-panel-${id}" data-editor-panel="${id}" role="tabpanel"
   aria-labelledby="editor-tab-${id}" ${editorTab===id?'':'hidden'}>${markup}</section>`;
}

function richTextField(chapter,key,id,label,limit){
 return `<label for="${id}">${label}</label>
         <textarea id="${id}" name="${key}" maxlength="${limit}" required>${esc(chapter[key])}</textarea>
         <div id="rich-${id}" hidden>
           <div class="editor-tabs question-tools" role="group" aria-label="${label} formatieren">
            ${[['bold','Fett','<b>F</b>'],['italic','Kursiv','<i>K</i>'],
              ['underline','Unterstrichen','<u>U</u>'],['subscript','Tiefgestellt','x₂'],
              ['superscript','Hochgestellt','x²'],['insertUnorderedList','Aufzählung','• Liste'],
              ['insertOrderedList','Nummerierte Liste','1. Liste'],['removeFormat','Formatierung entfernen','Format löschen']]
                .map(([command,label,icon])=>`<button type="button" data-question-command="${command}" aria-label="${label}" title="${label}">${icon}</button>`).join('')}
             <button type="button" data-code-language="html">HTML-Codeblock</button>
             <button type="button" data-code-language="css">CSS-Codeblock</button>
           </div>
           <div id="${id}-rich-text" class="rich-editor-input" contenteditable="true" role="textbox" aria-label="${label}" aria-multiline="true"></div>
         </div>
`;
}

function admin() {
 if(classTeacher()&&state.topics[state.activeTopic]?.editable===false){
   return heading('KLASSENLEHRER','Inhalte verwalten','Dieser Lernpfad wird in mehreren Klassen verwendet.')+
     topicSelector()+`<section class="admin-card glass">${newTopicForm()}</section>`;
 }
 const chapter=state.course.chapters[editorIndex];
 const tabs = editorTabs.map(([id,label]) => `<button id="editor-tab-${id}" type="button" role="tab"
   data-editor-tab="${id}" aria-controls="editor-panel-${id}" aria-selected="${editorTab===id}"
   tabindex="${editorTab===id?0:-1}">${label}</button>`).join('');
 return `${heading('LUMIO ADMINISTRATION','Inhalte verwalten','Wähle eine Aufgabe und bearbeite sie in den Reitern.')}
 ${topicSelector()}
 <div class="admin-grid admin-workspace">
   <aside class="admin-card glass">
     <h3>Aufgaben im Lernpfad</h3><p>${state.course.chapters.length} von ${chapterLimit(state.course)} Aufgaben</p>
     ${state.course.chapters.map((item,index)=>`<button class="chapter-link ${editorIndex===index?'selected':''}" onclick="selectEditor(${index})">
       <span>${String(index+1).padStart(2,'0')}</span>${esc(item.title)}</button>`).join('')}
     <div class="toolbar"><button class="secondary" onclick="addChapter()" ${state.course.chapters.length>=chapterLimit(state.course)?'disabled':''}>+ Neue Aufgabe</button></div>
   </aside>
   <section class="admin-card glass editor-workspace">
     <div class="editor-tabs" role="tablist" aria-label="Bearbeitung">${tabs}</div>
     <form id="editor" ${['path','lesson','quiz'].includes(editorTab)?'':'hidden'}>
       ${adminPanel('path', `
         <p>Benenne den Lernpfad. ${classTeacher()?'Neue Lernpfade werden deiner Klasse zugewiesen.':'Unter «Lernpfade und Datensicherung» kannst du Lernpfade anlegen, löschen oder exportieren.'}</p>
         <label for="course-title">Name des Lernpfads</label>
         <input id="course-title" name="courseTitle" value="${esc(state.course.title)}" required maxlength="100">
       `)}
       ${adminPanel('lesson', `
         <p>Verfasse den Lerninhalt und ergänze bei Bedarf ein Bild oder Video.</p>
         <label for="chapter-title">Name der Aufgabe</label>
         <input id="chapter-title" name="title" value="${esc(chapter.title)}" required maxlength="100">
         <label for="subtitle">Überschrift des Lerninhalts</label>
         <input id="subtitle" name="subtitle" value="${esc(chapter.subtitle)}" required maxlength="140">
         ${richTextField(chapter,'content','body','Lerninhalt',100000)}
         <div class="editor-lesson-meta">
           <div><label for="minutes">Lesezeit in Minuten</label>
             <input id="minutes" name="minutes" type="number" min="1" max="120" value="${chapter.minutes||5}" required></div>
           <div><label for="image">Bild (PNG, JPG, WebP oder GIF, bis 1 MB)</label>
             <input id="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif">
             ${chapter.image?'<label class="editor-check"><input type="checkbox" name="removeImage"> Bild entfernen</label>':''}</div>
         </div>
         ${serverMode&&technicalEdition?editorVideoFields(chapter)+editorRepetitionFields(chapter):''}
       `)}
       ${adminPanel('quiz', `
         <p>Wähle den Fragetyp, hinterlege die richtige Lösung und ergänze einen Lösungsweg.</p>
         ${richTextField(chapter,'question','question','Frage',1000)}
         ${editorQuizFields(chapter)}
         ${richTextField(chapter,'explanation','explanation','Lösung und Erklärung',10000)}
         <p>Änderungen an Frage oder Antworten setzen den zugehörigen Wissenscheck zurück.</p>
       `)}
       <div class="lesson-actions editor-actions">
         <button class="primary" type="submit">Änderungen speichern</button>
         <button class="secondary" type="button" onclick="openChapter(${editorIndex})">Aufgabe ansehen ↗</button>
       </div>
     </form>
     ${classTeacher()?newTopicForm():`<details id="editor-path-tools"  ${editorTab==='path'?'':'hidden'}>
       <summary>Lernpfade und Datensicherung</summary>
       ${newTopicForm()}
       <div class="editor-data-actions">
         <button id="delete-topic" type="button" class="secondary danger-button">Oberbegriff löschen</button>
         <button class="secondary" type="button" onclick="exportData()">Daten exportieren</button>
         <label class="file-label">Daten importieren <input id="import" type="file" accept="application/json"></label>
       </div>
       <p>Der Export enthält die Lerninhalte und Videoreferenzen. Hochgeladene Videodateien liegen separat auf dem Raspberry Pi.</p>
     </details>`}
     ${typeof learningGames!=='undefined'?adminPanel('game','<p>Wähle ein Spiel für den Abschluss dieses Lernpfads und prüfe es mit dem Teststart.</p>'+learningGames.editor(state.course)):''}
     ${technicalEdition&&!classTeacher()?adminPanel('milo','<p>Bearbeite Milos Lerntipps und stelle ein, wie lange ein Tipp angezeigt wird.</p><div id="admin-milo"></div>'):''}
   </section>
 </div>`;
}

function selectEditorTab(id, focus=false) {
 editorTab=id;
 document.querySelectorAll('[data-editor-tab]').forEach(button=>{
   const selected=button.dataset.editorTab===id;
   button.setAttribute('aria-selected',String(selected));
   button.tabIndex=selected?0:-1;
   if(selected&&focus)button.focus();
 });
 document.querySelectorAll('[data-editor-panel]').forEach(panel=>{panel.hidden=panel.dataset.editorPanel!==id});
 document.querySelector('#editor').hidden=!['path','lesson','quiz'].includes(id);
 const tools=document.querySelector('#editor-path-tools');
 if(tools)tools.hidden=id!=='path';
}

async function readEditorVideo(form, old) {
 const kind = form.elements.namedItem('videoKind')?.value;
 if (kind === undefined) return old.video;
 if (kind === 'youtube') {
   const id = youtubeId(form.elements.namedItem('youtubeVideo').value.trim());
   if (!id) throw new Error('Bitte einen gültigen YouTube-Videolink eingeben.');
   return { kind, id };
 }
 if (kind !== 'upload') return undefined;
 const file = form.elements.namedItem('videoFile').files[0];
 if (!file) return old.video;
 if (file.size > 95_000_000) throw new Error('Die Videodatei ist grösser als 95 MB.');
 const extension = file.name.split('.').at(-1).toLowerCase();
 const type = {mp4:'video/mp4',webm:'video/webm'}[extension];
 if (!type) throw new Error('Bitte eine MP4- oder WebM-Datei wählen.');
 const status = form.querySelector('#video-status');
 status.textContent='Video wird auf den Raspberry Pi hochgeladen …';
 const response = await fetch('/api/media', {method:'POST',headers:{'Content-Type':type},body:file});
 const result = await response.json().catch(()=>({}));
 if (!response.ok) throw new Error(result.error || 'Das Video konnte nicht hochgeladen werden.');
 status.textContent='Upload abgeschlossen.';
 return { kind, id:result.id };
}

function openCodeBlockDialog(language,initial,insert){
 const dialog=document.createElement('dialog');
 dialog.innerHTML=`<form method="dialog">
   <label for="code-block-source">${language.toUpperCase()}-Code</label>
   <textarea id="code-block-source" rows="10" spellcheck="false" required></textarea>
   <div class="lesson-actions"><button type="submit" class="primary" value="insert">Übernehmen</button>
   <button type="submit" class="secondary" value="cancel" formnovalidate>Abbrechen</button></div>
 </form>`;
 const input=dialog.querySelector('textarea');
 input.value=initial;
 document.body.appendChild(dialog);
 dialog.addEventListener('close',()=>{
   const source=input.value;
   dialog.remove();
   if(dialog.returnValue==='insert'&&source.trim())insert(source);
 },{once:true});
 dialog.showModal();
 input.focus();
}

function mountRichEditor(form,key,id){
 const field=form.querySelector?.('#'+id);
 const editor=form.querySelector?.('#'+id+'-rich-text');
 if(!field||!editor||typeof document.execCommand!=='function')return;
 const chapter=state.course.chapters[editorIndex];
 const storedHtml=chapter[key+'Html'];
 editor.innerHTML=storedHtml?safeQuestionHtml(storedHtml):esc(field.value).replace(/\r?\n/g,'<br>');
 field.hidden=true;
 field.required=false;
 const wrapper=form.querySelector('#rich-'+id);
 wrapper.hidden=false;
 let changed=false;
 editor.addEventListener('input',()=>{changed=true;});
 editor.addEventListener('paste',event=>{
   event.preventDefault();
   document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));
 });
 editor.addEventListener('drop',event=>event.preventDefault());
 wrapper.querySelectorAll('[data-question-command]').forEach(button=>{
   button.onmousedown=event=>event.preventDefault();
   button.onclick=()=>{
     editor.focus();
     document.execCommand(button.dataset.questionCommand,false);
     changed=true;
   };
 });
 wrapper.querySelectorAll('[data-code-language]').forEach(button=>{
   button.onmousedown=event=>event.preventDefault();
   button.onclick=()=>{
     const selection=window.getSelection();
     const range=selection?.rangeCount&&editor.contains(selection.anchorNode)&&editor.contains(selection.focusNode)
       ?selection.getRangeAt(0).cloneRange():null;
     const anchor=selection?.anchorNode;
     const block=(anchor?.nodeType===1?anchor:anchor?.parentElement)?.closest('pre');
     const existing=block&&editor.contains(block)?block.querySelector('code'):null;
     const language=button.dataset.codeLanguage;
     openCodeBlockDialog(language,existing?.textContent??range?.toString()??'',source=>{
       editor.focus();
       if(existing){
         existing.className='language-'+language;
         existing.textContent=source;
       }else{
         const target=range??document.createRange();
         if(!range){
           target.selectNodeContents(editor);
           target.collapse(false);
         }
         selection.removeAllRanges();
         selection.addRange(target);
         document.execCommand('insertHTML',false,`<pre><code class="language-${language}">${esc(source)}</code></pre><p><br></p>`);
       }
       changed=true;
     });
   };
 });
 return ()=>{
   if(!changed)return {text:field.value,html:storedHtml};
   const text=editor.innerText.trim();
   const copy=editor.cloneNode(true);
   const liveBlocks=editor.querySelectorAll('pre > code');
   copy.querySelectorAll('pre > code').forEach((code,index)=>{
     code.textContent=liveBlocks[index].innerText;
   });
   for(const element of copy.querySelectorAll('*')){
     if(!/^(B|I|U|STRONG|EM|SUB|SUP|P|DIV|BR|UL|OL|LI|PRE|CODE)$/.test(element.tagName)){
       element.replaceWith(...element.childNodes);
       continue;
     }
     const codeLanguage=element.tagName==='CODE'&&/^language-(html|css)$/.test(element.className)?element.className:null;
     for(const {name} of [...element.attributes])element.removeAttribute(name);
     if(codeLanguage)element.className=codeLanguage;
   }
   const html=copy.innerHTML;
   return {text,html:html===esc(text)?undefined:html};
 };
}

function mountEditorForm(form) {
 const richFields=[
   {key:'question',id:'question',label:'Frage',panel:'quiz',limit:1000,htmlLimit:12000},
   {key:'content',id:'body',label:'Lerninhalt',panel:'lesson',limit:100000,htmlLimit:500000},
   {key:'explanation',id:'explanation',label:'Lösung und Erklärung',panel:'quiz',limit:10000,htmlLimit:60000}
 ].map(field=>({...field,read:mountRichEditor(form,field.key,field.id)}));
 const format=document.querySelector('#quiz-format');
 format.onchange=()=>{
   for(const [id,value] of [['editor-choice','choice'],['editor-fill','fill'],['editor-image','image'],['editor-calculation','calculation'],['gaps','cloze'],['editor-written','written']]){
     const fieldset=document.querySelector('#'+id);
     if(fieldset)fieldset.disabled=fieldset.hidden=format.value!==value;
   }
 };
 const root=document.querySelector('.editor-tabs');
 if(root) {
   root.onclick=event=>{
     const button=event.target.closest('[data-editor-tab]');
     if(button)selectEditorTab(button.dataset.editorTab);
   };
   root.onkeydown=event=>{
     const current=editorTabs.findIndex(([id])=>id===editorTab);
     const last=editorTabs.length-1;
     const target={ArrowLeft:(current+last)%editorTabs.length,ArrowRight:(current+1)%editorTabs.length,Home:0,End:last}[event.key];
     if(target===undefined)return;
     event.preventDefault();
     selectEditorTab(editorTabs[target][0],true);
   };
   form.addEventListener?.('invalid', event=>{
     const panel=event.target.closest('[data-editor-panel]');
     if(panel?.hidden) selectEditorTab(panel.dataset.editorPanel);
   },true);
 }
 const kind=form.querySelector?.('#video-kind');
 if(kind)kind.onchange=()=>{
   const youtube=form.querySelector('#youtube-fields'),upload=form.querySelector('#upload-fields');
   youtube.disabled=youtube.hidden=kind.value!=='youtube';
   upload.disabled=upload.hidden=kind.value!=='upload';
 };
 form.onsubmit=async event=>{
   event.preventDefault();
   const topic=state.topics[state.activeTopic],index=editorIndex,old=topic.course.chapters[index];
   const fields=new FormData(form),file=document.querySelector('#image').files[0];
   const written=fields.get('format')==='written';
   const formatted={};
   for(const {key,id,label,panel,limit,htmlLimit,read} of richFields){
     const htmlKey=key+'Html';
     const {text,html}=read?.()??{text:fields.get(key).trim(),html:old[htmlKey]};
     if((!written&&!text.trim())||text.length>limit||(html?.length??0)>htmlLimit){
       selectEditorTab(panel);
       form.querySelector('#'+(read?id+'-rich-text':id))?.focus?.();
       return toast(label+' muss Text enthalten und darf höchstens '+limit+' Zeichen umfassen.');
     }
     formatted[key]=text;
     formatted[htmlKey]=html;
   }
   let image=fields.get('removeImage')?undefined:old.image;
   const method=['written','cloze'].includes(fields.get('format'))?fields.get('format'):null;
   const usesImages=fields.get('format')==='image';
   const usesCalculation=fields.get('format')==='calculation';
   const updated={
     ...old, ...(usesImages||usesCalculation||method?{}:readEditorAnswers(fields)), title:fields.get('title').trim(), subtitle:fields.get('subtitle').trim(),
     ...formatted, minutes:Number(fields.get('minutes'))
   };
   for(const {key} of richFields){
     if(updated[key+'Html']===undefined)delete updated[key+'Html'];
   }
   for(const key of ['method','template','extras','maximum','submission','attempt','tiles','segments'])delete updated[key];
   if(method){
     updated.method=method;
     updated.answers=[];
     updated.correct=0;
     if(method==='written')updated.maximum=Number(fields.get('maximum'));
     else{
       const gaps=readCloze(form);
       if(!gaps)return toast('Bitte einen gültigen Lückentext eingeben.');
       updated.template=gaps.template;
       updated.extras=gaps.extras;
     }
   }
   if(method||fields.get('format')==='choice')delete updated.format;
   delete updated.diagram;
   delete updated.givens;
   const courseTitle=fields.get('courseTitle').trim();
   if(!updated.title||!updated.subtitle||(!written&&(!updated.content||!updated.question||!updated.explanation))||(!method&&!usesImages&&!usesCalculation&&!validQuestion(updated))||!courseTitle) {
     return toast('Bitte alle Felder ausfüllen und die richtigen Antworten prüfen.');
   }
   const button=form.querySelector('button[type="submit"]');
   if(button.disabled)return;
   button.disabled=true;
   try {
     if(usesImages)Object.assign(updated,await readEditorImageAnswers(fields,old));
     if(usesCalculation)Object.assign(updated,await readEditorCalculation(fields,old));
     if(file) {
       if(file.size>1024*1024)throw new Error('Das Bild ist zu gross. Bitte maximal 1 MB.');
       if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type))throw new Error('Bitte ein unterstütztes Bildformat wählen.');
       image=await new Promise((resolve,reject)=>{
         const reader=new FileReader();
         reader.onload=()=>resolve(reader.result);
         reader.onerror=()=>reject(new Error('Das Bild konnte nicht gelesen werden.'));
         reader.readAsDataURL(file);
       });
     }
     const video=await readEditorVideo(form,old);
     const repetition=await readEditorRepetition(form,old);
     if(!form.isConnected||state.topics[state.activeTopic]!==topic||editorIndex!==index) {
       return toast('Der Lernbereich wurde gewechselt. Bitte den Beitrag erneut öffnen und speichern.');
     }
     if(written&&!updated.content.trim()&&!updated.question.trim()&&!image&&!video){
       throw new Error('Ergänze einen Arbeitsauftrag, ein Bild oder ein Video.');
     }
     if(repetition)updated.repetition=repetition;
     else delete updated.repetition;
     if(video) updated.video=video;
     else delete updated.video;
     if(image) updated.image=image;
     else delete updated.image;
     const previousTitle=topic.course.title;
     const previousDone=topic.done;
     const previousAnswers=topic.answers;
     if(old.format!==updated.format||old.question!==updated.question||old.correct!==updated.correct||JSON.stringify(old.answers)!==JSON.stringify(updated.answers)) {
       topic.answers={...topic.answers};
       delete topic.answers[index];
       topic.done=topic.done.filter(item=>item!==index);
     }
     topic.course.title=courseTitle;
     topic.course.chapters[index]=updated;
     await save();
     if(!storageOK){
       topic.course.title=previousTitle;
       topic.course.chapters[index]=old;
       topic.done=previousDone;
       topic.answers=previousAnswers;
       return;
     }
     if(!serverMode){toast('Deine Änderungen sind gespeichert.');render();}
   } catch(error) {
     const status=form.querySelector('#video-status');
     if(status)status.textContent='';
     toast(error.message);
   } finally {button.disabled=false;}
 };
}
function selectEditor(i){editorIndex=i;if(!['lesson','quiz'].includes(editorTab))editorTab='lesson';render()}function addChapter(){if(!canManageCourses()||state.topics[state.activeTopic]?.editable===false)return;if(state.course.chapters.length>=chapterLimit(state.course))return toast('Dieser Lernpfad hat die Höchstzahl erreicht. Lege einen weiteren Lernpfad an.');state.course.chapters.push(newChapter());editorIndex=state.course.chapters.length-1;editorTab='lesson';save();render()}
function exportData(){if(serverMode&&sessionUser.role!=='admin')return;const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='lumio-lernraum.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Deine Daten wurden exportiert.')}
function applyThemeBackground(theme,element=document.documentElement){
 const image=state.settings.themeBackgrounds[theme];
 element.style?.setProperty('--theme-wallpaper',image?`url("/api/media/${image}")`:'');
 if(image)element.dataset.themeWallpaper='true';
 else delete element.dataset.themeWallpaper;
}
function render(){
if(widgetTicker!==undefined){clearInterval(widgetTicker);widgetTicker=undefined;}
if(technicalEdition){
 document.documentElement.dataset.siteTheme=state.settings.theme;
 applyThemeBackground(state.settings.theme);
}
renderLearningFooter();
if(view==='methods'&&typeof renderMethods==='function'){renderMethods();return}
if(view==='inbox'&&typeof renderInbox==='function'){renderInbox();return}
if(view==='overview-editor'&&typeof renderOverviewEditor==='function'){renderOverviewEditor();if(typeof syncMiloTask==='function')syncMiloTask();return}
if(view==='settings'&&typeof renderSiteSettings==='function'){renderSiteSettings();if(typeof syncMiloTask==='function')syncMiloTask();return}
if(technicalEdition){
 const count=state.topics.reduce((n,topic)=>n+Object.values(topic.practice??{}).filter(needsPractice).length,0);
 const badge=document.querySelector('#practice-count');
 if(badge){badge.hidden=count===0;badge.textContent=count;}
}
if(view!=='course'&&typeof learningGames!=='undefined')learningGames.clear();
if(view==='duels'&&serverMode&&typeof renderDuels==='function'){renderDuels();if(typeof syncMiloTask==='function')syncMiloTask();return}
if(view==='dashboard'&&typeof renderLearningDashboard==='function'){renderLearningDashboard();if(typeof syncMiloTask==='function')syncMiloTask();return}
if(view==='access'&&typeof renderAccess==='function'){renderAccess();if(typeof syncMiloTask==='function')syncMiloTask();return}
if(!state.topics.length){
 const canEdit=canManageCourses();
 const create=view==='admin'&&canEdit;
 document.querySelector('#content').innerHTML=create
   ? heading('INHALTE VERWALTEN','Keine Oberbegriffe vorhanden.','Lege einen Oberbegriff an, um wieder Beiträge zu erstellen.')
      +`<section class="admin-card glass">${newTopicForm()}</section>`
   : heading('DEIN LERNRAUM','Keine Lernbereiche verfügbar.',canEdit?'Unter «Inhalte verwalten» kannst du einen Oberbegriff anlegen.':'Dein Admin kann deiner Gruppe Oberbegriffe zuordnen.')
     +(view==='home'?overviewInboxMarkup()+(technicalEdition?overviewWidgetMarkup():''):'');
 mountOverviewWidgets();
 document.querySelector('#breadcrumb').textContent=create?'Inhalte verwalten':'Übersicht';
 document.querySelector('.nav small').textContent='0';
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
 if(view==='home'&&typeof updateFeedbackInboxLinks==='function')updateFeedbackInboxLinks();
 if(create)bindNewTopicForm();
 if(typeof syncMiloTask==='function')syncMiloTask();
 return;
}document.querySelector('#content').innerHTML=(!technicalEdition&&view!=='admin'?topicSelector():'')+({home,course,review,admin}[view]||home)();
mountOverviewWidgets();
if(view==='course'&&typeof mountCloze==='function')mountCloze();
if(view==='home'&&typeof updateFeedbackInboxLinks==='function')updateFeedbackInboxLinks();
document.querySelectorAll('[data-load-video]').forEach(button=>{button.onclick=loadLessonVideo});
document.querySelectorAll('[data-show-solution]').forEach(button=>{button.onclick=showLessonSolution});
if(typeof learningGames!=='undefined'){
 learningGames.mount();
 if(view==='admin')learningGames.mountEditor();
 const replay=document.querySelector('#play-topic-game');
 if(replay)replay.onclick=learningGames.open;
}
document.querySelector('#breadcrumb').textContent=({home:'Übersicht',course:'Mein Lernpfad',review:'Wiederholen',admin:'Inhalte verwalten'})[view];document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===view));document.querySelector('.nav small').textContent=state.course.chapters.length;document.querySelector('.save-status').innerHTML='<i></i> '+(storageOK?'Lokal gespeichert':'Nicht gespeichert');const q=document.querySelector('#quiz-form');if(q)q.onsubmit=async e=>{e.preventDefault();const item=state.course.chapters[state.current], received=new FormData(q).get('answer');
const a=item.format==='calculation'?new FormData(q).getAll('calculation'):item.format==='fill'?String(received??'').trim().normalize('NFC'):Number(received);
if(item.format==='fill'&&!a)return toast('Fülle zuerst die Lücke aus.');const restart=freshPractice?.topicIndex===state.activeTopic&&freshPractice.questionIndex===state.current;freshPractice=undefined;if(serverMode){await submitServerQuiz(a,false,restart);return;}const games=typeof learningGames==='undefined'?null:learningGames, complete=learningTopicComplete(state.topics[state.activeTopic]);state.answers[state.current]=a;
const correct=item.format==='calculation'?validCalculationInput(a,item.answers.length)&&item.answers.every((target,index)=>calculationMatches(a[index],target)):item.format==='fill'?item.answers.some(value=>value.trim().normalize('NFC')===a):a===item.correct;
if(correct&&!state.done.includes(state.current))state.done.push(state.current);
const practice=state.topics[state.activeTopic].practice??={};
const attempt=practice[state.current]??={wrong:0,skips:0};
const roundWrong=restart||attempt.last!=='wrong'?0:(attempt.roundWrong??attempt.wrong);
attempt.reviewPending=correct&&(roundWrong>0||(!restart&&attempt.reviewPending===true));
attempt.roundWrong=correct?0:roundWrong+1;
attempt.last=correct?'right':'wrong';if(!correct)attempt.wrong++;save();const y=window.scrollY, started=games?.autoStart(complete);render();if(typeof reactMilo==='function')reactMilo(attempt.last,state.topics[state.activeTopic].id??state.activeTopic,state.current);window.scrollTo(0,started?0:y);if(started)focusQuestion();else if(correct&&!complete&&technicalEdition)focusNextLearningTopic()};bindNewTopicForm();const deleteButton=document.querySelector('#delete-topic');if(deleteButton)deleteButton.onclick=deleteActiveTopic;const form=document.querySelector('#editor');if(typeof mountCompanionEditor==='function')mountCompanionEditor();if(typeof syncMiloTask==='function')syncMiloTask();if(form)mountEditorForm(form);const imp=document.querySelector('#import');if(imp)imp.onchange=async()=>{if(serverMode&&sessionUser.role!=='admin')return;const file=imp.files[0];if(!file)return;if(file.size>6*1024*1024)return toast('Die Datei ist zu gross (maximal 6 MB).');try{const data=JSON.parse(await file.text());if(!valid(data))throw Error();if(!confirm('Alle Oberbegriffe, Beiträge und Fortschritte in diesem Browser durch die importierten Daten ersetzen?'))return;const previous=state.settings;state=normalizeState(data);if(!data.settings)state.settings=previous;if(serverMode)state.topics.forEach(t=>delete t.id);editorIndex=0;save();render();if(typeof refreshCompanion==='function')refreshCompanion();toast('Dein Lernraum wurde importiert.')}catch(e){toast('Diese Datei enthält keine gültigen Lumio-Daten.')}}}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>navigate(b.dataset.view));document.querySelector('.brand').onclick=e=>{e.preventDefault();navigate('home')};document.querySelector('#help').onclick=()=>document.querySelector('#info').showModal();document.querySelector('#info .close').onclick=()=>document.querySelector('#info').close();render();
