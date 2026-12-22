import { createDuels } from './duels.mjs';
const security={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; base-uri 'none'; form-action 'self'"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const text=(value,max=100)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const emailOK=value=>typeof value==='string'&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const uuid=()=>crypto.randomUUID();
const signature=course=>JSON.stringify(course.chapters.map(c=>c.method?[c.method,c.task]:c.format==='calculation'?[c.question,c.answers,c.format,c.givens,c.diagram]:c.format!==undefined?[c.question,c.answers,c.correct,c.format]:[c.question,c.answers,c.correct]));
function page(title,message,status=200){return new Response(`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lumio · Anmeldung</title><style>body{margin:0;background:linear-gradient(130deg,#dce7c4,#faf0cb);color:#314a2c;min-height:100vh;display:grid;place-items:center;font:16px system-ui}main{max-width:400px;margin:20px;padding:40px;border:1px solid white;border-radius:28px;background:#ffffeabf;box-shadow:0 20px 70px #314a2c18}h1{font-size:28px}p{line-height:1.7}a{display:inline-block;background:#54763f;color:white;padding:14px 20px;border-radius:12px;text-decoration:none;margin-top:14px}small{display:block;color:#72835e;margin-top:25px}</style><main><b>❧ lumio.</b><h1>${title}</h1><p>${message}</p><a href="/signin-with-chatgpt?return_to=%2F" target="_top">Mit ChatGPT anmelden →</a><small>Dein Lernraum ist nur nach Anmeldung zugänglich.</small></main></html>`,{status,headers:{...security,'Content-Type':'text/html; charset=utf-8'}})}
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
function parseAttachment(file){
 if(file===undefined)return null;
 if(!file||!text(file.name,200)||/[\\/\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(file.name)||
    !text(file.data,6990508)||file.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(file.data))
   fail(400,'Ungültige Datei.');
 const raw=atob(file.data);
 if(raw.length>5*1024*1024)fail(413,'Die Datei darf maximal 5 MB gross sein.');
 let preview='';
 if(raw.startsWith('\xff\xd8\xff'))preview='image/jpeg';
 if(raw.startsWith('\x89PNG\r\n\x1a\n'))preview='image/png';
 if(raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP')preview='image/webp';
 if(/^GIF8[79]a/.test(raw))preview='image/gif';
 return {name:file.name.trim(),data:file.data,preview};
}
function parseCloze(c){
 if(!text(c.template,5000)||!Array.isArray(c.extras)||c.extras.length>20||
    !c.extras.every(x=>text(x,100)&&x===x.trim()))return null;
 const parts=c.template.split(/\[\[([^\[\]\n]+)\]\]/g);
 if(parts.length<3||parts.length>41||parts.some(x=>/\[\[|\]\]/.test(x)))return null;
 const key=parts.filter((_,i)=>i%2).map(x=>x.trim());
 if(!key.every(x=>text(x,100)))return null;
 return {segments:parts.filter((_,i)=>!(i%2)),key,tiles:key.concat(c.extras)};
}
function mix(tiles){
 for(let i=tiles.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [tiles[i],tiles[j]]=[tiles[j],tiles[i]];
 }
 return tiles;
}
const methodHelp = {
 fill:{title:'Lückentext · Eingabe',summary:'Einen Begriff eingeben.',mode:'Automatisch',create:'Wähle «Lückentext». Schreibe den Satz mit der Lücke ins Fragefeld und trage jede akzeptierte Antwort unter «Akzeptierte Lösungen» in eine eigene Zeile ein.',learn:'Fehlenden Text eingeben.',score:'Eine passende Lösung genügt.',example:'Aufgabe: Ergänze das Attribut in <img ___="mond.png">. Hinterlege src als Lösung. Studierende tippen src ein und wählen «Antwort prüfen».',limits:'Bis zu zehn akzeptierte Lösungen.'},
 image:{title:'Bildauswahl',summary:'Ein Bild als Antwort auswählen.',mode:'Automatisch',create:'Antwortbilder hochladen und richtige Auswahl markieren.',learn:'Passendes Bild auswählen.',score:'Genau eine Auswahl ist richtig.',example:'Frage: Welches Schaltzeichen zeigt einen Widerstand? Lade als Bild A den Widerstand und als Bild B den Kondensator hoch. Markiere Bild A als richtig und ergänze Beschreibungen für beide Bilder.',limits:'Mindestens zwei Bilder.'},
 calculation:{title:'Rechenaufgabe',summary:'Gesuchte Zahlenwerte zu einem Schaltplan eingeben.',mode:'Automatisch',create:'Vorgaben, Einheiten, Sollwerte und Toleranzen angeben.',learn:'Alle gesuchten Werte berechnen und eingeben.',score:'Alle Werte müssen innerhalb der Toleranz liegen.',example:'Vorgaben: U = 5 V und R = 1 kΩ. Hinterlege als Sollwert I | mA | 5 | 0,05. Eingaben von 4,95 bis 5,05 mA werden akzeptiert.',limits:'Bis zu zehn Werte.'},
 choice: {
   title:'Multiple Choice',
   summary:'Eine richtige Antwort aus zwei bis fünf Möglichkeiten wählen. Geeignet für Begriffe und kurze Wissensfragen.',
   mode:'Automatisch · richtig oder falsch',
   create:'Lerninhalt und Frage eingeben. Antworten formulieren, die richtige markieren und eine Erklärung für die Auflösung ergänzen. Änderungen speichern.',
   learn:'Die Lernenden wählen eine Antwort und klicken auf „Antwort prüfen“. Bei einem Fehler können sie es erneut versuchen. Bei der richtigen Antwort sehen sie die Erklärung.',
   score:'Eine richtige Antwort schliesst das Kapitel ab. Es gibt keine numerischen Punkte. Bei einer erneuten Prüfung zählt die letzte Antwort.',
   example:'Welches HTML-Element erzeugt einen Link? Zur Wahl stehen <a>, <p> und <img>. Richtig ist <a>. Das Attribut href legt das Ziel fest.',
   limits:'Genau eine Antwort ist richtig. Mehrfachauswahl und Teilpunkte sind nicht vorgesehen.'
 },
 cloze: {
   title:'Lückentext · Drag & Drop',
   summary:'Gemischte Bausteine in einen Text einsetzen. Geeignet für Fachbegriffe, Satzteile und Code.',
   mode:'Automatisch · 1 Punkt je Lücke',
   create:'Eine Frage oder Arbeitsanweisung eingeben. Im Lückentext ein Wort oder eine Wortgruppe markieren und „Lücke erstellen“ wählen. Alternativ Lösungen in doppelte eckige Klammern setzen. Optionale Ablenker einzeln untereinander eintragen, Vorschau prüfen und speichern.',
   learn:'Baustein auf eine Lücke ziehen oder beide nacheinander per Klick, Tippen, Eingabetaste oder Leertaste auswählen. Zwei belegte Lücken lassen sich tauschen. Zweimaliges Auswählen derselben belegten Lücke entfernt den Baustein. Sind alle Lücken gefüllt, „Prüfen“ wählen.',
   score:'Jede richtige Lücke ergibt einen Punkt. Der letzte geprüfte Versuch zählt. Bei voller Punktzahl ist das Kapitel abgeschlossen. „Zurücksetzen“ leert nur den aktuellen Entwurf.',
   example:'Ein [[form]] enthält ein [[input]] zur Eingabe. Als Ablenker dient „img“. Wer „form“ und „img“ einsetzt, erhält 1 von 2 Punkten.',
   limits:'1 bis 20 Lücken, bis zu 20 Ablenker und höchstens 100 Zeichen pro Baustein. Änderungen an Frage, Lückentext oder Ablenkern starten eine neue Aufgabe.'
 },
 written: {
   title:'Freitext mit Bewertung',
   summary:'Eine eigene Lösung zu Text, Bildern oder einem Video schreiben. Geeignet für Begründungen und offene Aufgaben.',
   mode:'Manuell · 1 bis 1 000 Punkte als Maximum',
   create:'Auftrag im Lerninhalt oder im Fragefeld formulieren oder Medien hinterlegen. Möglich sind ein Kapitelbild, ein YouTube-Video oder eine hochgeladene Videodatei. Höchstpunktzahl festlegen und speichern. Die Klassenlehrperson wird über die bestehende Gruppenzuordnung bestimmt.',
   learn:'Die Lernenden können Text eingeben, eine Datei auswählen oder mit der Kamera ein Foto aufnehmen. Sie können den Anhang vor der Abgabe entfernen oder ersetzen. Danach wählen sie „Lösung abgeben“. Die einmalige Abgabe schliesst das Kapitel ab. Bis zur Korrektur erscheint „Bewertung ausstehend“. Nach dem Neuladen sehen sie ihre Punkte im Kapitel.',
   score:'Unter „Abgaben“ sieht die zugewiesene Lehrperson offene Lösungen ihrer Gruppen. Lösung öffnen, Foto ansehen oder Datei herunterladen und ganze Punkte von null bis zum Maximum vergeben. Admins sehen alle Abgaben und können die Punkte überschreiben. Danach dürfen nur Admins die Bewertung ändern.',
   example:'Warum braucht ein Formularfeld ein Label? Für die Erklärung der Beschriftung gibt es 2 Punkte, für die Zuordnung mit for und id weitere 2 und für ein korrektes Beispiel 1 Punkt.',
   limits:'Maximal 10 000 Zeichen und eine Datei oder ein Foto bis 5 MB. Text ist bei einem Anhang optional. Die Kamera hängt vom Gerät ab. Nach der Abgabe ist keine Bearbeitung möglich. Ohne Lehrerzuordnung bewertet der Admin. Eigene Abgaben können Lehrpersonen nicht selbst bewerten.'
 }
};
function validQuestion(c){
 if(c.method!==undefined){
   if(c.format!==undefined||!Array.isArray(c.answers)||c.answers.length!==0||c.correct!==0)return false;
   if(c.method==='cloze')return !!parseCloze(c);
   return c.method==='written'&&Number.isInteger(c.maximum)&&c.maximum>=1&&c.maximum<=1000;
 }
 if(c.format==='calculation')return validCalculation(c);
 const fill=c.format==='fill';
 const image=c.format==='image';
 return (fill||image||c.format===undefined)&&Array.isArray(c.answers)&&c.answers.length>=(fill?1:2)
   &&c.answers.length<=(fill?10:5)&&c.answers.every(a=>image?validAnswerImage(a):text(a,fill?200:2000))
   &&Number.isInteger(c.correct)&&c.correct>=0&&c.correct<c.answers.length&&(!fill||c.correct===0);
}
const mediaId = /^[a-f0-9-]{36}\.(mp4|webm)$/;
const miloMediaId = /^[a-f0-9-]{36}\.(gif|png)$/;
const overviewImageId = /^[a-f0-9-]{36}\.(gif|png|jpg)$/;
function validOverviewHero(hero) {
 const within=(value,max)=>typeof value==='string'&&value.length<=max;
 return hero && within(hero.title,100) && within(hero.description,300) && within(hero.button,40)
   && typeof hero.showSignals==='boolean' && Array.isArray(hero.signals)
   && hero.signals.length===3 && hero.signals.every(label=>within(label,45))
   && (hero.image === undefined || hero.image === null || (typeof hero.image === 'string' && overviewImageId.test(hero.image)))
   && (hero.imageAlt === undefined || within(hero.imageAlt,160));
}
function validOverview(overview) {
 if (!overview || !Array.isArray(overview.slots) || overview.slots.length !== 6
   || !Number.isInteger(overview.timerMinutes) || overview.timerMinutes < 1 || overview.timerMinutes > 120) return false;
 const widgets = overview.slots.filter(widget => widget !== null);
 return widgets.every(widget => ['progress','chapters','checks','clock','timer'].includes(widget))
   && new Set(widgets).size === widgets.length
   && (overview.hero === undefined || validOverviewHero(overview.hero));
}
const themeChoices=['glass','graphite','midnight','nature','tron','orbit','scope','liquid-earth'];
const miloChoices=['animated','neutral','custom','cat','moon'];
function validGroupAppearance(groups,images){
 return groups && typeof groups==='object' && !Array.isArray(groups) && Object.keys(groups).length<=500 &&
   Object.entries(groups).every(([id,entry])=>text(id,100) && entry && typeof entry==='object' && !Array.isArray(entry)
     && Object.keys(entry).every(key=>['theme','milo','chat'].includes(key)) && !!(entry.theme||entry.milo||entry.chat===true)
     && (entry.chat===undefined||typeof entry.chat==='boolean')
     && (entry.theme===undefined||themeChoices.includes(entry.theme))
     && (entry.milo===undefined||miloChoices.includes(entry.milo))
     && (entry.milo!=='custom'||typeof images.neutral==='string'));
}
function themeBackgrounds(settings){
 return {...(settings?.liquidBackground&&{'liquid-earth':settings.liquidBackground}),...settings?.themeBackgrounds};
}
function effectiveSiteSettings(settings,user){
 if(!settings||user.role==='admin')return settings;
 const {groupAppearance,themeBackgrounds:images,liquidBackground,...defaults}=settings;
 const appearance=groupAppearance?.[user.group_id];
 const theme=appearance?.theme??defaults.theme;
 const background=themeBackgrounds(settings)[theme];
 return {...defaults,theme,milo:appearance?.milo??defaults.milo,themeBackgrounds:background?{[theme]:background}:{}};

}
function validSiteSettings(settings) {
 return settings && Object.keys(settings).every(key => ['theme','milo','images','overview','groupAppearance','liquidBackground','themeBackgrounds'].includes(key)) && themeChoices.includes(settings.theme) &&
   miloChoices.includes(settings.milo) && settings.images &&
   typeof settings.images === 'object' && !Array.isArray(settings.images) &&
   Object.entries(settings.images).every(([mood,id]) =>
     ['neutral','happy','bad'].includes(mood) && typeof id === 'string' && miloMediaId.test(id)) &&
   (settings.milo !== 'custom' || typeof settings.images.neutral === 'string') &&
   (settings.overview === undefined || validOverview(settings.overview)) &&
   (settings.themeBackgrounds===undefined||(settings.themeBackgrounds&&typeof settings.themeBackgrounds==='object'
     &&!Array.isArray(settings.themeBackgrounds)&&Object.entries(settings.themeBackgrounds).every(([theme,id])=>
       themeChoices.includes(theme)&&typeof id==='string'&&overviewImageId.test(id)))) &&
   (settings.liquidBackground == null || (typeof settings.liquidBackground==='string'&&overviewImageId.test(settings.liquidBackground))) &&
   (settings.groupAppearance===undefined || validGroupAppearance(settings.groupAppearance,settings.images));
}
function validVideo(video) {
  if (video === undefined) return true;
  if (!video || typeof video.id !== 'string') return false;
  if (video.kind === 'youtube') return /^[a-zA-Z0-9_-]{11}$/.test(video.id);
  return video.kind === 'upload' && mediaId.test(video.id);
}
function validFormattedText(html,limit){
 return html===undefined||(text(html,limit)&&!/[<>]/.test(html.replace(/<br>|<code class="language-(?:html|css)">|<\/?(?:b|i|u|strong|em|sub|sup|p|div|ul|ol|li|pre|code)>/g,'')));
}
const repetitionMediaId=/^[a-f0-9-]{36}\.(mp4|webm|mp3|pdf)$/;
function validRepetition(item){
 if(item===undefined)return true;
 if(!item||!text(item.label,100))return false;
 if(item.kind==='upload')return typeof item.id==='string'&&repetitionMediaId.test(item.id);
 if(item.kind!=='link'||!text(item.url,2000))return false;
 try {
   const url=new URL(item.url);
   return url.protocol==='https:'&&!url.username&&!url.password;
 } catch {return false;}
}
function lessonSolution(chapter){
 return {
   answers:['fill','calculation'].includes(chapter.format)?chapter.answers:[chapter.answers[chapter.correct]],
   explanation:chapter.explanation,
   explanationHtml:chapter.explanationHtml
 };
}
function validTopic(t){return t&&t.course&&text(t.course.title)&&Array.isArray(t.course.chapters)&&t.course.chapters.length>=1&&t.course.chapters.length<=(['html-practice','css-practice'].includes(t.course.kind)?5:t.course.kind==='network-training'?20:12)&&t.course.chapters.every(c=>c&&text(c.title,100)&&text(c.subtitle,200)&&(c.method==='written'?typeof c.content==='string'&&c.content.length<=100000&&typeof c.question==='string'&&c.question.length<=1000&&
 (c.content.trim()||c.question.trim()||c.image||c.video):text(c.content,100000)&&text(c.question,1000))&&validFormattedText(c.questionHtml,12000)&&validFormattedText(c.contentHtml,500000)&&validFormattedText(c.explanationHtml,60000)&&validRepetition(c.repetition)&&validVideo(c.video)&&validQuestion(c)&&(c.method==='written'?typeof c.explanation==='string'&&c.explanation.length<=10000:text(c.explanation,10000))&&(c.minutes===undefined||Number.isInteger(c.minutes)&&c.minutes>=1&&c.minutes<=120)&&(!c.image||typeof c.image==='string'&&c.image.length<=1500000&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(c.image)))}
function validMiloQuips(quips) {
 return quips === undefined || (!!quips && typeof quips === 'object' && !Array.isArray(quips) &&
   Object.entries(quips).every(([id, lines]) => ['breadboard','multimeter','html','oscilloscope'].includes(id) &&
     Array.isArray(lines) && lines.length <= 30 && lines.every(line => text(line, 240))));
}
function validCompanion(c){return c&&Array.isArray(c.tips)&&c.tips.length>=1&&c.tips.length<=30&&c.tips.every(t=>text(t,240))&&validMiloQuips(c.quips)&&Number.isInteger(c.interval)&&c.interval>=10&&c.interval<=120}
async function solutionRevision(chapter) {
 const content = JSON.stringify([chapter.question, chapter.format ?? 'choice', chapter.answers, chapter.correct, ...(chapter.format==='calculation'?[chapter.givens,chapter.diagram]:[])]);
 const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
 return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
function checkAnswer(chapter, value){
 if(chapter.method)fail(400,'Diese Methode hat eine eigene Abgabe.');
 if(chapter.format==='calculation'){
   if(!validCalculationInput(value,chapter.answers.length))fail(400,'Gib für jede gesuchte Grösse eine gültige Zahl ein.');
   return {answer:value,right:chapter.answers.every((item,index)=>calculationMatches(value[index],item))};
 }
 const fill=chapter.format==='fill';
 if(fill ? !text(value,200) : !Number.isInteger(value)||value<0||value>=chapter.answers.length)fail(400,'Ungültige Antwort.');
 const answer=fill?value.trim().normalize('NFC'):value;
 const right=fill?chapter.answers.some(value=>value.trim().normalize('NFC')===answer):chapter.correct===answer;
 return { answer, right };
}
export function createWorker(assets,seed,validateGame=game=>game===undefined){
 async function solutionViewWrite(db,memberId,topicId,index,chapter,source){
   return db.prepare(`
     INSERT INTO solution_views(member_id,topic_id,chapter,revision,last_viewed_at,manual_views,automatic_views)
     VALUES(?,?,?,?,?,?,?) ON CONFLICT(member_id,topic_id,chapter,revision) DO UPDATE
     SET views=views+1,last_viewed_at=excluded.last_viewed_at,
       manual_views=manual_views+excluded.manual_views,
       automatic_views=automatic_views+excluded.automatic_views
   `).bind(memberId,topicId,index,await solutionRevision(chapter),Date.now(),Number(source==='manual'),Number(source==='automatic'));
 }
 async function dataset(db){let row=await db.prepare('SELECT data,version FROM app_state WHERE id=1').first();if(!row){const data={topics:seed.topics.map(t=>({id:t.id||uuid(),course:t.course})),companion:seed.companion};await db.prepare('INSERT OR IGNORE INTO app_state(id,data,version) VALUES(1,?,1)').bind(JSON.stringify(data)).run();row=await db.prepare('SELECT data,version FROM app_state WHERE id=1').first()}let stored=JSON.parse(row.data);const token=stored.token;if(stored.chunks){const chunks=await db.prepare('SELECT data FROM state_chunks WHERE token=? ORDER BY part').bind(stored.token).all();if(chunks.results.length!==stored.chunks)fail(503,'Die Lerninhalte sind vorübergehend nicht verfügbar.');stored=JSON.parse(chunks.results.map(c=>c.data).join(''))}return {data:stored,version:row.version,token}}
 async function identity(request,env){const uid=request.headers.get('oai-authenticated-user-id'),mail=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();if(!uid||!mail)return null;if(!env.DB||!env.OWNER_EMAIL)fail(503,'Die Benutzerverwaltung wird eingerichtet.');const db=env.DB;
 if(mail===env.OWNER_EMAIL.toLowerCase()){await db.prepare("INSERT OR IGNORE INTO members(id,email,user_id,name,role,active) VALUES(?,?,?,?,'admin',1)").bind(uuid(),mail,uid,'Eigentümer').run();const owner=await db.prepare('SELECT * FROM members WHERE user_id=?').bind(uid).first();if(!owner||owner.email!==mail)fail(403,'Das Eigentümerkonto konnte nicht eindeutig zugeordnet werden.');return {...owner,role:'admin',active:1,owner:true}}
 let member=await db.prepare('SELECT * FROM members WHERE user_id=?').bind(uid).first();if(!member){member=await db.prepare('SELECT * FROM members WHERE email=? AND user_id IS NULL AND active=1').bind(mail).first();if(member){await db.prepare('UPDATE members SET user_id=? WHERE id=? AND user_id IS NULL').bind(uid,member.id).run();member=await db.prepare('SELECT * FROM members WHERE user_id=?').bind(uid).first()}}return member&&member.active?(member.role==='user'&&member.is_teacher?{...member,role:'teacher'}:member):{denied:true};}
 function readProgress(saved,course){
   if(saved?.revision!==signature(course))return {done:[],answers:{},practice:{},current:saved?.current||0};
   const practice={...saved.practice};
   for(const [index] of Object.entries(saved.answers)){
     if(!practice[index]&&!saved.done.includes(Number(index)))practice[index]={wrong:1,skips:0,last:'wrong'};
   }
   return {...saved,practice};
 }
 function progressWrite(db,userId,topic,current,course){
   const data={done:topic.done,current,answers:topic.answers,practice:topic.practice,revision:signature(course)};
   return db.prepare('INSERT INTO progress(user_id,topic_id,data) VALUES(?,?,?) ON CONFLICT(user_id,topic_id) DO UPDATE SET data=excluded.data')
     .bind(userId,topic.id,JSON.stringify(data));
 }
 async function learningDashboard(db){
   const {data}=await dataset(db), courses=new Map(data.topics.map(t=>[t.id,t.course]));
   const members=await db.prepare(`SELECT m.id,m.name,m.active,g.name AS group_name
     FROM members m LEFT JOIN learning_groups g ON g.id=m.group_id WHERE m.role='user' AND m.is_teacher=0 ORDER BY m.name`).all();
   const assigned=await db.prepare(`SELECT m.id,a.topic_id,p.data FROM members m
     JOIN topic_assignments a ON a.group_id=m.group_id LEFT JOIN progress p ON p.user_id=m.user_id AND p.topic_id=a.topic_id
     WHERE m.role='user' AND m.is_teacher=0`).all();
   const opens = await db.prepare(`
     SELECT s.* FROM solution_views s JOIN members m ON m.id=s.member_id
     JOIN topic_assignments a ON a.group_id=m.group_id AND a.topic_id=s.topic_id
     WHERE m.role='user' AND m.is_teacher=0
   `).all();
   const byTopic = new Map();
   const revisions = new Map();
   for (const row of opens.results) {
     const chapter = courses.get(row.topic_id)?.chapters[row.chapter];
     if (!chapter) continue;
     if (!revisions.has(chapter)) revisions.set(chapter, solutionRevision(chapter));
     if (await revisions.get(chapter) !== row.revision) continue;
     const key = JSON.stringify([row.member_id, row.topic_id]);
     if (!byTopic.has(key)) byTopic.set(key, []);
     byTopic.get(key).push({ chapter: row.chapter, title: chapter.title, views: row.views, manual: row.manual_views, automatic: row.automatic_views,
       unknown: row.views-row.manual_views-row.automatic_views, lastViewedAt: row.last_viewed_at });
   }
   const byMember=new Map(members.results.map(m=>[m.id,{id:m.id,name:m.name,active:!!m.active,group:m.group_name,topics:[]}]));
   for(const row of assigned.results){
     const course=courses.get(row.topic_id);
     if(!course)continue;
     const progress=readProgress(row.data?JSON.parse(row.data):null,course);
     const difficulties=course.chapters.flatMap((chapter,index)=>{
       const item=progress.practice[index];
       return item&&(item.wrong||item.skips)?[{title:chapter.title,wrong:item.wrong,skips:item.skips,pending:item.last!=='right'||item.reviewPending===true}]:[];
     });
     const solutions = byTopic.get(JSON.stringify([row.id, row.topic_id])) ?? [];
     solutions.sort((first, second) => first.chapter - second.chapter);
     byMember.get(row.id).topics.push({title:course.title,total:course.chapters.length,solved:progress.done.length,difficulties,solutions});
   }
   return {students:[...byMember.values()]};
 }
 async function editableTopics(db,user){
   if(!user.group_id)return new Set();
   const rows=await db.prepare(`
     SELECT a.topic_id FROM topic_assignments a WHERE a.group_id=? AND NOT EXISTS (
       SELECT 1 FROM topic_assignments other WHERE other.topic_id=a.topic_id AND other.group_id<>a.group_id
     )`).bind(user.group_id).all();
   return new Set(rows.results.map(row=>row.topic_id));
 }
 async function methodResults(db,user,topics){
   if(!topics.some(t=>t.course.chapters.some(c=>c.method)))return [new Map(),new Map()];
   const mine=await db.prepare('SELECT s.id,s.task,s.answer,s.points,f.filename,f.preview FROM submissions s LEFT JOIN submission_files f ON f.submission_id=s.id WHERE s.student=?').bind(user.id).all();
   const attempts=await db.prepare('SELECT task,placement,points FROM cloze_results WHERE member_id=?').bind(user.id).all();
   return [new Map(mine.results.map(r=>[r.task,r])),new Map(attempts.results.map(r=>[r.task,{placement:JSON.parse(r.placement),points:r.points}]))];
 }
 async function visible(db,user){const {data,version}=await dataset(db);const editable=user.role==='teacher'?await editableTopics(db,user):null;let allowed=null;if(user.role!=='admin'){const rows=await db.prepare('SELECT topic_id FROM topic_assignments WHERE group_id=?').bind(user.group_id||'').all();allowed=new Set(rows.results.map(r=>r.topic_id))}const progress=await db.prepare('SELECT topic_id,data FROM progress WHERE user_id=?').bind(user.user_id).all();const completed=new Map(progress.results.map(r=>[r.topic_id,JSON.parse(r.data)]));const available=data.topics.filter(t=>!allowed||allowed.has(t.id));const [submissions,attempts]=await methodResults(db,user,available);const topics=available.map(t=>{const p=readProgress(completed.get(t.id),t.course);const course=JSON.parse(JSON.stringify(t.course));if(user.role!=='admin'&&!editable?.has(t.id))course.chapters.forEach((c,i)=>{const right=p.practice[i]?.last?p.practice[i].last==='right':p.done.includes(i);if(c.format==='calculation'){c.answers=c.answers.map(({label,unit})=>({label,unit}));c.correct=-1}else if(c.format==='fill'){c.answers=[];c.correct=-1}else c.correct=right?p.answers[i]:-1;if(!right){c.explanation='';delete c.explanationHtml;}});course.chapters.forEach((c,i)=>{
   if(!c.method)return;
   p.done=p.done.filter(index=>index!==i);
   if(c.method==='written'){
     c.submission=submissions.get(c.task)??null;
     if(c.submission)p.done.push(i);
   }else if(c.method==='cloze'){
     const {segments,tiles,key}=parseCloze(c);
     c.attempt=attempts.get(c.task);
     if(c.attempt?.points===key.length)p.done.push(i);
     c.segments=segments;c.tiles=mix(tiles);
     if(user.role!=='admin'&&!editable?.has(t.id)){delete c.template;delete c.extras;}
   }
 });const automaticSolutions=Object.fromEntries(Object.entries(p.practice)
   .filter(([index,item])=>t.course.chapters[index]&&!t.course.chapters[index].method&&item.last==='wrong'&&item.wrong>=3)
   .map(([index])=>[index,lessonSolution(t.course.chapters[index])]));
 return {id:t.id,course,...(editable&&{editable:editable.has(t.id)}),automaticSolutions,done:p.done.filter(i=>i<course.chapters.length),current:Math.min(p.current||0,course.chapters.length-1),answers:p.answers,practice:p.practice}});return {topics,activeTopic:0,companion:data.companion,settings:effectiveSiteSettings(data.settings,user),version,user:{id:user.id,name:user.name,email:user.email,role:user.role,group_id:user.group_id,owner:!!user.owner}}}
 const duels = createDuels({ json, fail, uuid, dataset, checkAnswer });
 return {async fetch(request,env){try{const url=new URL(request.url);const user=await identity(request,env);if(!user)return url.pathname.startsWith('/api/')?json({error:'Bitte zuerst anmelden.'},401):page('Dein Lernraum wartet.','Melde dich an, um deine freigegebenen Lernbereiche zu sehen.');if(user.denied)return url.pathname.startsWith('/api/')?json({error:'Dein Konto wurde noch nicht freigegeben.'},403):(env.LOCAL_LOGIN?json({error:'Bitte deine Lehrperson oder deinen Admin, dein Konto freizugeben und einer Gruppe zuzuordnen.'},403):page('Noch keine Freigabe.','Bitte deine Lehrperson oder deinen Admin, dein ChatGPT-Konto einer Gruppe zuzuordnen.',403));
 const db=env.DB,isAdmin=user.role==='admin',isTeacher=user.role==='teacher';const requireAdmin=()=>{if(!isAdmin)fail(403,'Nur für Admins verfügbar.')};
 if(!['GET','HEAD'].includes(request.method)){if(request.headers.get('Origin')!==url.origin)fail(403,'Ungültiger Ursprung.');if(!request.headers.get('Content-Type')?.startsWith('application/json'))fail(415,'JSON erforderlich.');if(Number(request.headers.get('Content-Length')||0)>8000000)fail(413,'Die Daten sind zu gross.')}
 let body;const input=async()=>{if(body!==undefined)return body;const raw=await request.text();if(raw.length>8000000)fail(413,'Die Daten sind zu gross.');try{body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'Ungültige Daten.')}catch{fail(400,'Ungültige Daten.')}return body};
 if(url.pathname==='/api/feedback/options'&&request.method==='GET'){
   requireAdmin();
   const assignments=await db.prepare(`
     SELECT a.topic_id AS topicId,g.id,g.name
     FROM topic_assignments a JOIN learning_groups g ON g.id=a.group_id ORDER BY g.name,g.id
   `).all();
   return json({assignments:assignments.results});
 }
 if(url.pathname==='/api/feedback'&&request.method==='POST'){
   const b=await input();
   if(!['content','milo','layout','general'].includes(b.category)||!text(b.comment,3000)){
     fail(400,'Wähle ein Thema und schreibe einen Kommentar mit höchstens 3000 Zeichen.');
   }
   let groupId=null,topicTitle=null,chapterTitle=null;
   if(b.category==='content'){
     groupId=isAdmin?b.groupId:user.group_id;
     if(!text(groupId)||!text(b.topicId)||!await db.prepare(
       'SELECT 1 FROM topic_assignments WHERE group_id=? AND topic_id=?'
     ).bind(groupId,b.topicId).first())fail(403,'Dieser Lernpfad ist für die ausgewählte Klasse nicht freigegeben.');
     const {data}=await dataset(db);
     const course=data.topics.find(topic=>topic.id===b.topicId)?.course;
     if(!course)fail(404,'Dieser Lernpfad wurde nicht gefunden.');
     if(b.chapter!==null&&(!Number.isInteger(b.chapter)||!course.chapters[b.chapter])){
       fail(400,'Wähle eine gültige Aufgabe oder den ganzen Lernpfad.');
     }
     topicTitle=course.title;
     chapterTitle=b.chapter===null?null:course.chapters[b.chapter].title;
   }
   await db.prepare(`
     INSERT INTO feedback_messages(id,sender_id,group_id,category,topic_title,chapter_title,comment,sent_at)
     VALUES(?,?,?,?,?,?,?,?)
   `).bind(uuid(),user.id,groupId,b.category,topicTitle,chapterTitle,b.comment.trim(),Date.now()).run();
   return json({ok:true},201);
 }
 if(url.pathname.startsWith('/api/feedback/inbox')){
   if(!isAdmin&&!isTeacher)fail(403,'Das Postfach ist für Lehrpersonen und Admins verfügbar.');
   const scope=`((f.category<>'content' AND ?=1) OR (f.category='content' AND f.group_id=? AND ?=1))`;
   const scopeParams=[Number(isAdmin),user.group_id||'',Number(isTeacher)];
   const unread=async()=> (await db.prepare(`
     SELECT COUNT(*) AS count FROM feedback_messages f
     WHERE ${scope} AND NOT EXISTS (
       SELECT 1 FROM feedback_reads r WHERE r.feedback_id=f.id AND r.member_id=?
     )`).bind(...scopeParams,user.id).first()).count;
   if(url.pathname==='/api/feedback/inbox/unread'&&request.method==='GET'){
     return json({unread:await unread()});
   }
   if(url.pathname==='/api/feedback/inbox/read'&&request.method==='POST'){
     const {id}=await input();
     if(!text(id)||!await db.prepare(`SELECT 1 FROM feedback_messages f WHERE f.id=? AND ${scope}`).bind(id,...scopeParams).first()){
       fail(404,'Meldung nicht gefunden.');
     }
     await db.prepare(`
       INSERT OR IGNORE INTO feedback_reads(member_id,feedback_id)
       SELECT ?,f.id FROM feedback_messages f WHERE f.id=? AND ${scope}
     `).bind(user.id,id,...scopeParams).run();
     return json({unread:await unread()});
   }
   if(url.pathname==='/api/feedback/inbox'&&request.method==='DELETE'){
     const {id}=await input();
     if(!text(id))fail(400,'Wähle eine Meldung.');
     const result=await db.prepare(`
       UPDATE feedback_reads SET deleted=1 WHERE member_id=? AND feedback_id=?
       AND EXISTS (SELECT 1 FROM feedback_messages f WHERE f.id=? AND ${scope})
     `).bind(user.id,id,id,...scopeParams).run();
     if(!result.meta.changes)fail(404,'Gelesene Meldung nicht gefunden.');
     return json({ok:true});
   }
   if(url.pathname==='/api/feedback/inbox'&&request.method==='GET'){
     const page=Math.max(0,Math.min(100000,Number.parseInt(url.searchParams.get('page'),10)||0));
     const rows=await db.prepare(`
       SELECT f.id,f.category,f.topic_title AS topicTitle,f.chapter_title AS chapterTitle,
         f.comment,f.sent_at AS sentAt,m.name AS sender,g.name AS className,r.member_id IS NOT NULL AS read
       FROM feedback_messages f
       LEFT JOIN members m ON m.id=f.sender_id
       LEFT JOIN learning_groups g ON g.id=f.group_id
       LEFT JOIN feedback_reads r ON r.feedback_id=f.id AND r.member_id=?
       WHERE ${scope} AND COALESCE(r.deleted,0)=0
       ORDER BY f.sent_at DESC,f.id DESC LIMIT 26 OFFSET ?
     `).bind(user.id,...scopeParams,page*25).all();
     return json({messages:rows.results.slice(0,25),more:rows.results.length>25});
   }
 }
 const chatEnabled=async()=>{
   if(isAdmin||!user.group_id)return false;
   const {data}=await dataset(db);
   return data.settings?.groupAppearance?.[user.group_id]?.chat===true;
 };
 if (url.pathname==='/api/group-chat' && request.method==='POST') {
   if(isAdmin||!user.group_id)fail(403,'Du bist keiner Kursgruppe zugewiesen.');
   const b=await input();
   if(!text(b.peerId)||b.peerId===user.id||!['read','send'].includes(b.action))fail(400,'Ungültige Chat-Anfrage.');
   const peer=await db.prepare("SELECT name,is_teacher FROM members WHERE id=? AND group_id=? AND role='user' AND active=1")
     .bind(b.peerId,user.group_id).first();
   if(!peer)fail(403,'Diese Person ist in deinem Gruppenchat nicht verfügbar.');
   if(!isTeacher&&!peer.is_teacher&&!await chatEnabled())fail(403,'Der Chat ist für diese Gruppe ausgeschaltet.');
   const now=Date.now();
   if(b.action==='send'){
     if(!text(b.message,1000))fail(400,'Schreibe eine Nachricht mit höchstens 1000 Zeichen.');
     const recent=await db.prepare('SELECT COUNT(*) AS count FROM group_chat_messages WHERE sender_id=? AND sent_at>?')
       .bind(user.id,now-10000).first();
     if(recent.count>=8)fail(429,'Bitte warte kurz, bevor du weitere Nachrichten sendest.');
     await db.prepare('INSERT INTO group_chat_messages(id,group_id,sender_id,recipient_id,body,sent_at) VALUES(?,?,?,?,?,?)')
       .bind(uuid(),user.group_id,user.id,b.peerId,b.message.trim(),now).run();
   }
   const rows=await db.prepare(`
     SELECT id,sender_id,body,sent_at FROM group_chat_messages WHERE group_id=? AND
     ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?))
     ORDER BY sent_at DESC,rowid DESC LIMIT 100
   `).bind(user.group_id,user.id,b.peerId,b.peerId,user.id).all();
   await db.prepare('UPDATE group_chat_messages SET read_at=? WHERE group_id=? AND sender_id=? AND recipient_id=? AND read_at IS NULL AND sent_at<=?')
     .bind(now,user.group_id,b.peerId,user.id,now).run();
   return json({name:peer.name,messages:rows.results.reverse().map(row=>({
     id:row.id,mine:row.sender_id===user.id,text:row.body,time:row.sent_at
   }))});
 }
 if (url.pathname==='/api/presence' && request.method==='POST') {
   if(isAdmin||!user.group_id)return json({names:[]});
   const now=Date.now();
   await db.prepare(`
     INSERT INTO member_presence(member_id,group_id,seen_at)
     SELECT m.id,m.group_id,? FROM members m JOIN learning_groups g ON g.id=m.group_id
     WHERE m.id=? AND m.group_id=? AND m.role='user' AND m.active=1
     ON CONFLICT(member_id) DO UPDATE SET group_id=excluded.group_id, seen_at=excluded.seen_at
     WHERE member_presence.group_id<>excluded.group_id OR member_presence.seen_at<excluded.seen_at-10000
   `).bind(now,user.id,user.group_id).run();
   const online=await db.prepare(`
     SELECT m.id,m.name,m.is_teacher FROM member_presence p JOIN members m ON m.id=p.member_id
     WHERE p.group_id=? AND m.group_id=p.group_id AND p.seen_at>? AND m.id<>?
       AND m.role='user' AND m.active=1 ORDER BY m.name COLLATE NOCASE,m.id
   `).bind(user.group_id,now-75000,user.id).all();
   const groupChat=await chatEnabled();
   const contacts=await db.prepare(`
     SELECT id,name,is_teacher FROM members
     WHERE group_id=? AND id<>? AND role='user' AND active=1 AND (is_teacher=1 OR ?=1)
     ORDER BY name COLLATE NOCASE,id
   `).bind(user.group_id,user.id,Number(isTeacher)).all();
   if(!groupChat&&!contacts.results.length)return json({names:online.results.map(member=>member.name),online:online.results});
   const incoming=await db.prepare(`
     SELECT m.id,m.name,m.is_teacher,COUNT(*) AS unread FROM group_chat_messages c JOIN members m ON m.id=c.sender_id
     WHERE c.group_id=? AND c.recipient_id=? AND c.read_at IS NULL AND m.group_id=c.group_id AND m.role='user' AND m.active=1
       AND (?=1 OR ?=1 OR m.is_teacher=1)
     GROUP BY m.id,m.name
   `).bind(user.group_id,user.id,Number(groupChat),Number(isTeacher)).all();
   return json({names:online.results.map(member=>member.name),chat:groupChat,online:online.results,contacts:contacts.results,incoming:incoming.results});
 }
 if(url.pathname==='/api/duels'||url.pathname.startsWith('/api/duels/'))return await duels(url.pathname,request.method,db,user,input,url.searchParams);
 if (url.pathname === '/api/media-access' && request.method === 'GET' && env.mediaExists) {
   const id = url.searchParams.get('id');
   if (id === null) {
     if(!isTeacher||!user.group_id)requireAdmin();
     return json({ ok: true });
   }
   if (overviewImageId.test(id)) {
     if (!isAdmin) {
       const { data } = await dataset(db);
       const hero = data.settings?.overview?.hero;
       const isOverviewImage = hero?.showSignals && hero.image === id;
       const appearance = effectiveSiteSettings(data.settings,user);
       const isMiloImage = appearance?.milo === 'custom' && Object.values(appearance.images).includes(id);
       const isThemeBackground=appearance?.themeBackgrounds?.[appearance.theme]===id;
       if (!isOverviewImage && !isMiloImage && !isThemeBackground) {
         const allowed = await db.prepare('SELECT topic_id FROM topic_assignments WHERE group_id=?').bind(user.group_id||'').all();
         const topicIds = new Set(allowed.results.map(row=>row.topic_id));
         const visibleImage = data.topics.some(topic=>topicIds.has(topic.id)&&topic.course.chapters.some(chapter=>
           (chapter.format==='image'&&chapter.answers.some(answer=>answer.id===id))||(chapter.format==='calculation'&&chapter.diagram?.id===id)));
         if(!visibleImage){
           const duel = await db.prepare(`
             SELECT 1 FROM duels d JOIN json_each(d.data,'$.questions') q
             LEFT JOIN json_each(q.value,'$.answers') a
             WHERE d.group_id=? AND (d.challenger_id=? OR d.opponent_id=?)
               AND d.status IN ('countdown','playing','feedback')
               AND ((json_extract(q.value,'$.format')='image' AND json_extract(CASE WHEN a.type='object' THEN a.value END,'$.id')=?)
                OR (json_extract(q.value,'$.format')='calculation' AND json_extract(q.value,'$.diagram.id')=?))
               AND NOT EXISTS (
                 SELECT 1 FROM json_each(COALESCE(json_extract(d.data,'$.topicIds'),json_array(d.topic_id))) t
                 WHERE NOT EXISTS (SELECT 1 FROM topic_assignments ta WHERE ta.group_id=d.group_id AND ta.topic_id=t.value)
               ) LIMIT 1
           `).bind(user.group_id||'',user.id,user.id,id,id).first();
           if(!duel)fail(404,'Datei nicht gefunden.');
         }
       }
     }
     return json({ ok: true });
   }
   if (!repetitionMediaId.test(id)) fail(404, 'Datei nicht gefunden.');
   if (!isAdmin) {
     const { data } = await dataset(db);
     const assignments = await db.prepare('SELECT topic_id FROM topic_assignments WHERE group_id=?').bind(user.group_id || '').all();
     const allowed = new Set(assignments.results.map(row => row.topic_id));
     const visibleVideo = data.topics.some(topic => allowed.has(topic.id) &&
       topic.course.chapters.some(chapter => [chapter.video,chapter.repetition].some(media=>media?.kind==='upload'&&media.id===id)));
     if (!visibleVideo) fail(404, 'Video nicht gefunden.');
   }
   return json({ ok: true });
 }
 if(url.pathname==='/api/methods'&&request.method==='GET'){
   if(!isAdmin&&!isTeacher)fail(403,'Nur für Lehrpersonen und Admins verfügbar.');
   return json(methodHelp);
 }
 if(url.pathname==='/api/cloze'&&request.method==='POST'){
   const {topicId,task,placement}=await input();
   const {data,version}=await dataset(db);
   const c=data.topics.find(t=>t.id===topicId)?.course.chapters.find(c=>c.method==='cloze'&&c.task===task);
   if(!c||(!isAdmin&&!await db.prepare('SELECT 1 FROM topic_assignments WHERE group_id=? AND topic_id=?').bind(user.group_id||'',topicId).first()))fail(403,'Keine Freigabe für diese Aufgabe.');
   const {key,tiles}=parseCloze(c);
   if(!Array.isArray(placement)||placement.length!==key.length)fail(400,'Bitte alle Lücken füllen.');
   let points=0;
   for(const [i,value] of placement.entries()){
     const index=tiles.indexOf(value);
     if(index<0)fail(400,'Ungültiger Baustein.');
     tiles.splice(index,1);
     if(value===key[i])points++;
   }
   const result=await db.prepare(`INSERT INTO cloze_results(member_id,task,placement,points)
     SELECT ?,?,?,? FROM app_state WHERE id=1 AND version=?
     ON CONFLICT(member_id,task) DO UPDATE SET placement=excluded.placement,points=excluded.points`)
     .bind(user.id,task,JSON.stringify(placement),points,version).run();
   if(!result.meta.changes)fail(409,'Aufgabe geändert. Bitte neu laden.');
   return json({points,maximum:key.length});
 }
 if(url.pathname==='/api/submission-file'&&request.method==='GET'){
   const id=url.searchParams.get('id')||'';
   const row=await db.prepare(`SELECT s.student,s.task,f.filename,f.preview FROM submissions s
     JOIN submission_files f ON f.submission_id=s.id WHERE s.id=? AND
     (?=1 OR s.student=? OR (?=1 AND s.group_id=?))`)
     .bind(id,+isAdmin,user.id,+isTeacher,user.group_id||'').first();
   if(!row)fail(404,'Datei nicht gefunden.');
   if(!isAdmin&&row.student===user.id){
     const v=await visible(db,user);
     if(!v.topics.some(t=>t.course.chapters.some(c=>c.submission?.id===id)))fail(404,'Datei nicht gefunden.');
   }
   const parts=await db.prepare('SELECT data FROM submission_parts WHERE submission_id=? ORDER BY part').bind(id).all();
   const bytes=Uint8Array.from(atob(parts.results.map(p=>p.data).join('')),x=>x.charCodeAt(0));
   const inline=row.preview&&url.searchParams.get('preview')==='1';
   return new Response(bytes,{headers:{...security,
     'Content-Security-Policy':"default-src 'none'; sandbox",
     'Cross-Origin-Resource-Policy':'same-origin',
     'Content-Type':inline?row.preview:'application/octet-stream',
     'Content-Disposition':inline?'inline':"attachment; filename*=UTF-8''"+encodeURIComponent(row.filename).replace(/['()*]/g,x=>'%'+x.charCodeAt(0).toString(16))
   }});
 }
 if(url.pathname==='/api/submissions'){
   if(request.method==='POST'){
     const b=await input(),v=await visible(db,user);
     const c=v.topics.find(t=>t.id===b.topicId)?.course.chapters.find(c=>c.method==='written'&&c.task===b.task);
     if(!c||user.role!=='user'||!user.group_id)fail(403,'Keine Freigabe für diese Aufgabe.');
     const attachment=parseAttachment(b.file),answer=b.answer===undefined?'':b.answer;
     if(typeof answer!=='string'||answer.length>10000||(!attachment&&!answer.trim()))fail(400,'Bitte eine Lösung mit maximal 10 000 Zeichen eingeben.');
     const prompt=JSON.stringify({question:c.question,video:c.video,contentHtml:c.contentHtml,questionHtml:c.questionHtml,image:c.image,content:c.content});
     const id=uuid();
     const writes=[db.prepare(`INSERT OR IGNORE INTO submissions(id,task,student,group_id,title,prompt,answer,maximum)
       SELECT ?,?,?,?,?,?,?,? FROM app_state WHERE id=1 AND version=?
       AND EXISTS (SELECT 1 FROM topic_assignments WHERE group_id=? AND topic_id=?)`)
       .bind(id,c.task,user.id,user.group_id,c.title,prompt,answer.trim(),c.maximum,v.version,user.group_id,b.topicId)];
     // The new ID exists only if this attempt won the unique student/task insert.
     if(attachment){
       writes.push(db.prepare('INSERT INTO submission_files SELECT id,?,? FROM submissions WHERE id=?')
         .bind(attachment.name,attachment.preview,id));
       for(let offset=0;offset<attachment.data.length;offset+=400000){
         writes.push(db.prepare('INSERT INTO submission_parts SELECT submission_id,?,? FROM submission_files WHERE submission_id=?')
           .bind(offset/400000,attachment.data.slice(offset,offset+400000),id));
       }
     }
     const [r]=await db.batch(writes);
     if(!r.meta.changes)fail(409,'Schon abgegeben oder Aufgabe geändert. Bitte neu laden.');
     return json(await visible(db,user));
   }
   if(!isAdmin&&!isTeacher)fail(403,'Nur für Lehrpersonen und Admins verfügbar.');
   const scope=isAdmin?'1':'student<>? AND group_id=?';
   const args=isAdmin?[]:[user.id,user.group_id||''];
   if(request.method==='GET'){
     if(url.searchParams.has('id')){
       const row=await db.prepare('SELECT id,prompt,answer,filename,preview FROM submissions LEFT JOIN submission_files ON submission_id=id WHERE id=? AND '+scope).bind(url.searchParams.get('id'),...args).first();
       if(!row)fail(403,'Keine Berechtigung.');
       return json({...JSON.parse(row.prompt),answer:row.answer,id:row.id,filename:row.filename,preview:row.preview});
     }
     const rows=await db.prepare(`SELECT s.id,s.created,s.title,s.maximum,s.points,s.admin_locked,m.name,g.name AS team,r.name AS grader
       FROM submissions s JOIN members m ON m.id=s.student LEFT JOIN learning_groups g ON g.id=s.group_id
       LEFT JOIN members r ON r.id=s.graded_by WHERE s.id IN (SELECT id FROM submissions WHERE ${scope})
       ORDER BY s.points IS NULL DESC,s.created DESC`).bind(...args).all();
     return json(rows.results);
   }
   if(request.method==='PUT'){
     const {id,points}=await input();
     if(!Number.isInteger(points)||points<0||!text(id))fail(400,'Ungültige Punkte.');
     const result=await db.prepare(`UPDATE submissions SET points=?,graded_by=?,admin_locked=?
       WHERE id=? AND maximum>=? AND (admin_locked=0 OR ?=1) AND ${scope}`)
       .bind(points,user.id,+isAdmin,id,points,+isAdmin,...args).run();
     if(!result.meta.changes)fail(409,'Keine Berechtigung, Admin-Bewertung oder zu viele Punkte.');
     return json({ok:true});
   }
 }
 if(url.pathname==='/api/state'&&request.method==='GET')return json(await visible(db,user));
 const groupAppearanceSave=url.pathname==='/api/groups/appearance'&&request.method==='PUT';
 const legacyBackground=url.pathname==='/api/settings/liquid-background';
 const appendCourses=url.pathname==='/api/courses/append'&&request.method==='PUT';
 const backgroundSave=(legacyBackground||url.pathname==='/api/settings/theme-background')&&request.method==='PUT';
 const groupDelete=url.pathname==='/api/groups'&&request.method==='DELETE';
 if(appendCourses||backgroundSave||groupAppearanceSave||groupDelete||(url.pathname==='/api/state'&&request.method==='PUT')){
 const teacherSave=isTeacher&&user.group_id&&!groupAppearanceSave&&!groupDelete&&!backgroundSave&&!appendCourses;
 if(!teacherSave)requireAdmin();
 const inputData=await input();
 const old=await dataset(db);
 let b=inputData;
 let teacherEdits=[];
 if(teacherSave){
   const incoming=inputData.topics;
   if(!Array.isArray(incoming)||incoming.length>500||!incoming.every(topic=>validTopic(topic)&&validateGame(topic.course.game))
     ||!Number.isInteger(inputData.version))fail(400,'Ungültige Lerninhalte.');
   const editable=await editableTopics(db,user);
   teacherEdits=incoming.filter(topic=>topic.id).map(topic=>topic.id);
   if(teacherEdits.some(id=>typeof id!=='string'||!editable.has(id)))fail(403,'Dieser Lernpfad wird ausserhalb deiner Klasse verwendet.');
   const replacements=new Map(incoming.filter(topic=>topic.id).map(topic=>[topic.id,topic]));
   if(replacements.size!==teacherEdits.length)fail(400,'Doppelter Lernpfad.');
   b={...old.data,version:inputData.version,topics:[
     ...old.data.topics.map(topic=>replacements.get(topic.id)??topic),
     ...incoming.filter(topic=>!topic.id)
   ]};
   if(b.topics.length>500)fail(400,'Die maximale Anzahl Lernpfade ist erreicht.');
 }
 if(appendCourses){
   const {courses,version}=inputData;
   if(!Array.isArray(courses)||!courses.length||courses.length>10||!Number.isInteger(version)||
      old.data.topics.length+courses.length>500)fail(400,'Ungültiger Sammelimport.');
   const titles=new Set(old.data.topics.map(topic=>topic.course.title.trim().toLowerCase()));
   const additions=courses.map(course=>{
     const topic={course};
     if(course?.kind!=='network-training'||!validTopic(topic)||!validateGame(course.game)){
       fail(400,'Ungültiger neuer Lernpfad: '+(typeof course?.title==='string'?course.title.slice(0,100):'ohne Titel'));
     }
     const key=course.title.trim().toLowerCase();
     if(titles.has(key))fail(409,'Dieser Lernpfad existiert bereits.');
     titles.add(key);
     return topic;
   });
   b={...old.data,topics:[...old.data.topics,...additions],version};
 }else if(backgroundSave){
   const image=inputData.image,theme=legacyBackground?'liquid-earth':inputData.theme;
   if(!themeChoices.includes(theme))fail(400,'Wähle ein gültiges Theme.');
   if(image!==null&&(typeof image!=='string'||!overviewImageId.test(image)))fail(400,'Ungültiges Hintergrundbild.');
   const defaults=old.data.settings??{theme:'glass',milo:'animated',images:{}};
   const backgrounds=themeBackgrounds(defaults);
   if(image)backgrounds[theme]=image;
   else delete backgrounds[theme];
   const {liquidBackground,...remaining}=defaults;
   b={...old.data,settings:{...remaining,themeBackgrounds:backgrounds},version:old.version};
 }else if(groupAppearanceSave||groupDelete){
   const {groupId,appearance}=inputData;
   if(!text(groupId,100)||!await db.prepare('SELECT id FROM learning_groups WHERE id=?').bind(groupId).first()) {
     fail(400,'Bitte eine gültige Gruppe wählen.');
   }
   const defaults=old.data.settings??{theme:'glass',milo:'animated',images:{}};
   const groups=new Map(Object.entries(defaults.groupAppearance??{}));
   if(groupDelete||appearance===null)groups.delete(groupId);
   else {
     if(!validGroupAppearance({[groupId]:appearance},defaults.images))fail(400,'Ungültige Gruppeneinstellungen.');
     groups.set(groupId,appearance);
   }
   b={...old.data,settings:{...defaults,groupAppearance:Object.fromEntries(groups)},version:old.version};
 }else if(!teacherSave&&(!Array.isArray(b.topics)||b.topics.length>500||!b.topics.every(topic=>validTopic(topic)&&validateGame(topic.course.game))||!validCompanion(b.companion)||!Number.isInteger(b.version))){
   fail(400,'Ungültige Lerninhalte.');
 }
 const settings = b.settings === undefined ? old.data.settings : b.settings;
 if (settings && typeof settings === 'object' && settings.groupAppearance === undefined && old.data.settings?.groupAppearance) {
   settings.groupAppearance = old.data.settings.groupAppearance;
 }
 if (settings !== undefined && !validSiteSettings(settings)) fail(400, 'Ungültige Seiteneinstellungen.');
 const groupIds = Object.keys(settings?.groupAppearance ?? {});
 if (groupIds.length) {
   const groups = await db.prepare('SELECT id FROM learning_groups').all();
   const known = new Set(groups.results.map(group => group.id));
   if (groupIds.some(id => !known.has(id))) fail(400, 'Ungültige Gruppe für Theme oder Milo.');
 }
 const previousBackgrounds=themeBackgrounds(old.data.settings);
 for(const [theme,id] of Object.entries(themeBackgrounds(settings))){
   if(id!==previousBackgrounds[theme]&&(!env.mediaExists||!await env.mediaExists(id))){
     fail(400,'Das Hintergrundbild fehlt auf diesem Server.');
   }
 }
 const overviewImage = settings?.overview?.hero?.image;
 if (overviewImage && overviewImage !== old.data.settings?.overview?.hero?.image &&
   (!env.mediaExists || !await env.mediaExists(overviewImage))) fail(400, 'Die Grafik der Startkarte fehlt auf diesem Server.');
 const previousImages = Object.values(old.data.settings?.images ?? {});
 for (const id of Object.values(settings?.images ?? {})) {
   if (!previousImages.includes(id) && (!env.mediaExists || !await env.mediaExists(id))) fail(400, 'Eine Milo-Datei fehlt auf diesem Server.');
 }
 const answerImages = topics => new Set(topics.flatMap(topic=>topic.course.chapters
   .flatMap(chapter=>chapter.format==='image'?chapter.answers.map(answer=>answer.id):chapter.format==='calculation'&&chapter.diagram?[chapter.diagram.id]:[])));
 const oldAnswerImages=answerImages(old.data.topics);
 for(const id of answerImages(b.topics)){
   if(!oldAnswerImages.has(id)&&(!env.mediaExists||!await env.mediaExists(id)))fail(400,'Ein Antwortbild fehlt auf diesem Server.');
 }
 const previousUploads = new Set(old.data.topics.flatMap(topic => topic.course.chapters.flatMap(chapter => [chapter.video,chapter.repetition]))
   .filter(video => video?.kind === 'upload').map(video => video.id));
 const uploads = new Set(b.topics.flatMap(topic => topic.course.chapters.flatMap(chapter => [chapter.video,chapter.repetition]))
   .filter(video => video?.kind === 'upload').map(video => video.id));
 for (const id of uploads) {
   if (!previousUploads.has(id) && (!env.mediaExists || !await env.mediaExists(id))) fail(400, 'Eine Mediendatei fehlt auf diesem Server.');
 }
 const ids=new Set();const oldIds=new Set(old.data.topics.map(t=>t.id));const topics=b.topics.map(t=>{const id=t.id||uuid();if(typeof id!=='string'||id.length>100||ids.has(id)||t.id&&!oldIds.has(t.id))fail(400,'Ungültiger Oberbegriff.');ids.add(id);
 const previous=old.data.topics.find(item=>item.id===id)?.course.chapters??[];
 t.course.chapters=t.course.chapters.map((input,index)=>{
   const {submission,attempt,segments,tiles,task,...c}=input;
   if(c.method){
     const fields=c.method==='written'?['content','contentHtml','question','questionHtml','image','video','maximum']:['template','extras','question','questionHtml'];
     const oldChapter=previous[index];
     c.task=oldChapter?.method===c.method&&oldChapter.task&&fields.every(key=>JSON.stringify(c[key])===JSON.stringify(oldChapter[key]))?oldChapter.task:uuid();
   }
   return c;
 });
 return {id,course:t.course}});const next={topics,companion:b.companion,settings};const encoded=JSON.stringify(next),token=uuid(),chunks=[];if(encoded.length>400000)for(let i=0;i<encoded.length;){let end=Math.min(encoded.length,i+200000);const unit=encoded.charCodeAt(end-1);if(unit>=0xD800&&unit<=0xDBFF)end--;chunks.push(encoded.slice(i,end));i=end;}const writes=chunks.map((chunk,i)=>db.prepare('INSERT INTO state_chunks(token,part,data) VALUES(?,?,?)').bind(token,i,chunk));const removed=JSON.stringify([...oldIds].filter(id=>!ids.has(id)));
 if(removed!=='[]'){
   for(const table of ['topic_assignments','progress','solution_views']){
     writes.push(db.prepare(`DELETE FROM ${table} WHERE topic_id IN (SELECT value FROM json_each(?))
       AND EXISTS (SELECT 1 FROM app_state WHERE id=1 AND version=?)`).bind(removed,b.version));
   }
 }
 if(groupDelete){
   const guard='EXISTS (SELECT 1 FROM app_state WHERE id=1 AND version=?)';
   writes.push(db.prepare(`UPDATE members SET group_id=NULL WHERE group_id=? AND ${guard}`).bind(inputData.groupId,b.version));
   writes.push(db.prepare(`DELETE FROM topic_assignments WHERE group_id=? AND ${guard}`).bind(inputData.groupId,b.version));
   writes.push(db.prepare(`DELETE FROM learning_groups WHERE id=? AND ${guard}`).bind(inputData.groupId,b.version));
 }
 let teacherGuard='',teacherParams=[];
 if(teacherSave){
   teacherGuard=` AND EXISTS (SELECT 1 FROM members WHERE id=? AND group_id=? AND active=1 AND role='user' AND is_teacher=1)
     AND NOT EXISTS (SELECT 1 FROM json_each(?) edit WHERE
       NOT EXISTS (SELECT 1 FROM topic_assignments WHERE topic_id=edit.value AND group_id=?)
       OR EXISTS (SELECT 1 FROM topic_assignments WHERE topic_id=edit.value AND group_id<>?))`;
   teacherParams=[user.id,user.group_id,JSON.stringify(teacherEdits),user.group_id,user.group_id];
   for(const topic of topics.filter(topic=>!oldIds.has(topic.id))){
     writes.push(db.prepare(`INSERT INTO topic_assignments(group_id,topic_id)
       SELECT ?,? FROM app_state WHERE id=1 AND version=?${teacherGuard}`)
       .bind(user.group_id,topic.id,b.version,...teacherParams));
   }
 }
 writes.push(db.prepare('UPDATE app_state SET data=?,version=version+1 WHERE id=1 AND version=?'+teacherGuard)
   .bind(chunks.length?JSON.stringify({token,chunks:chunks.length}):encoded,b.version,...teacherParams));
 const results=await db.batch(writes);if(!results[results.length-1].meta.changes){if(chunks.length)await db.prepare('DELETE FROM state_chunks WHERE token=?').bind(token).run();fail(409,'Die Inhalte wurden inzwischen geändert. Bitte die Seite neu laden.')}if(old.token)await db.prepare('DELETE FROM state_chunks WHERE token=?').bind(old.token).run();return json(backgroundSave||groupAppearanceSave||groupDelete?{settings,version:b.version+1}:await visible(db,user))}
 if(url.pathname==='/api/learning-dashboard'&&request.method==='GET'){
   requireAdmin();
   return json(await learningDashboard(db));
 }
 if(url.pathname==='/api/progress'&&request.method==='PUT'){
   const b=await input(),v=await visible(db,user),topic=v.topics.find(t=>t.id===b.topicId);
   if(!topic)fail(403,'Dieser Lernbereich ist nicht freigegeben.');
   if(!Number.isInteger(b.current)||b.current<0||b.current>=topic.course.chapters.length)fail(400,'Ungültiger Beitrag.');
   const {data}=await dataset(db);
   await progressWrite(db,user.user_id,topic,b.current,data.topics.find(t=>t.id===topic.id).course).run();
   return json({ok:true});
 }
 if (url.pathname === '/api/solution' && request.method === 'POST') {
   const b = await input();
   if (!text(b.topicId) || !Number.isInteger(b.chapter) || b.chapter < 0) fail(400, 'Ungültige Aufgabe.');
   if (!isAdmin && !await db.prepare('SELECT 1 FROM topic_assignments WHERE group_id=? AND topic_id=?')
     .bind(user.group_id || '', b.topicId).first()) fail(403, 'Dieser Lernbereich ist nicht freigegeben.');
   const { data } = await dataset(db);
   const chapter = data.topics.find(topic => topic.id === b.topicId)?.course.chapters[b.chapter];
   if (!chapter||chapter.method) fail(404, 'Aufgabe nicht gefunden.');
   if(!isAdmin)await (await solutionViewWrite(db,user.id,b.topicId,b.chapter,chapter,'manual')).run();
   return json(lessonSolution(chapter));
 }
 if(url.pathname==='/api/quiz'&&request.method==='POST'){
   const b=await input(),v=await visible(db,user),topic=v.topics.find(t=>t.id===b.topicId);
   if(!topic)fail(403,'Dieser Lernbereich ist nicht freigegeben.');
   if(!Number.isInteger(b.chapter)||b.chapter<0||b.chapter>=topic.course.chapters.length)fail(400,'Ungültige Aufgabe.');
   const {data}=await dataset(db),course=data.topics.find(t=>t.id===topic.id).course,chapter=course.chapters[b.chapter];
   const entry=topic.practice[b.chapter]??{wrong:0,skips:0};
   let current=b.chapter;
   if(b.skip===true){
     entry.skips++;
     entry.last='skip';
     current=Math.min(b.chapter+1,course.chapters.length-1);
   }else{
     const { answer, right } = checkAnswer(chapter, b.answer);
     const roundWrong=b.restart===true||entry.last!=='wrong'?0:(entry.roundWrong??entry.wrong);
     entry.reviewPending=right&&(roundWrong>0||(b.restart!==true&&entry.reviewPending===true));
     entry.roundWrong=right?0:roundWrong+1;
     topic.answers[b.chapter]=answer;
     entry.last=right?'right':'wrong';
     if(right&&!topic.done.includes(b.chapter))topic.done.push(b.chapter);
     if(!right)entry.wrong++;
   }
   topic.practice[b.chapter]=entry;
   const progress=progressWrite(db,user.user_id,topic,current,course);
   if(!isAdmin&&b.skip!==true&&entry.last==='wrong'&&entry.wrong===3){
     const view=await solutionViewWrite(db,user.id,b.topicId,b.chapter,chapter,'automatic');
     await db.batch([progress,view]);
   }else await progress.run();
   return json(await visible(db,user));
 }
 if(url.pathname==='/api/access'&&request.method==='GET'){requireAdmin();const members=await db.prepare(env.STUDENT_CODES?'SELECT m.*, EXISTS (SELECT 1 FROM student_codes c WHERE c.member_id=m.id) AS course_code, (SELECT email FROM student_recovery r WHERE r.member_id=m.id) AS recovery_email FROM members m ORDER BY name':'SELECT id,email,name,role,group_id,active,user_id,is_teacher FROM members ORDER BY name').all(),groups=await db.prepare('SELECT id,name FROM learning_groups ORDER BY name').all(),assignments=await db.prepare('SELECT group_id,topic_id FROM topic_assignments').all();return json({members:members.results.map(member=>({...member,role:member.role==='user'&&member.is_teacher?'teacher':member.role})),groups:groups.results,assignments:assignments.results,topics:(await dataset(db)).data.topics.map(t=>({id:t.id,title:t.course.title})),ownerEmail:env.OWNER_EMAIL,studentCodes:!!env.STUDENT_CODES})}
 if(url.pathname==='/api/groups'&&request.method==='PUT'){
   requireAdmin();
   const {groupId,name}=await input();
   if(!text(groupId)||!text(name))fail(400,'Bitte eine Gruppe und einen gültigen Namen angeben.');
   const result=await db.prepare('UPDATE learning_groups SET name=? WHERE id=?').bind(name.trim(),groupId).run();
   if(!result.meta.changes)fail(404,'Diese Gruppe wurde nicht gefunden.');
   return json({ok:true});
 }
 if(url.pathname==='/api/groups'&&request.method==='POST'){requireAdmin();const b=await input();if(!text(b.name))fail(400,'Bitte einen Gruppennamen eingeben.');await db.prepare('INSERT INTO learning_groups(id,name) VALUES(?,?)').bind(uuid(),b.name.trim()).run();return json({ok:true})}
 if(url.pathname==='/api/course-members'&&request.method==='PUT'){
   requireAdmin();
   if(!env.STUDENT_CODES)fail(404,'Der Kurszugang ist nicht eingerichtet.');
   const b=await input();
   if(!text(b.name)||typeof b.active!=='boolean'||(b.role!==undefined&&!['user','teacher'].includes(b.role))||(b.rotate!==undefined&&typeof b.rotate!=='boolean'))fail(400,'Ungültiger Kursbenutzer.');
   if(!text(b.groupId)||!await db.prepare('SELECT id FROM learning_groups WHERE id=?').bind(b.groupId).first())fail(400,'Wähle eine gültige Gruppe.');
   const id=b.id??uuid(), writes=[];
   const recovery = typeof b.recoveryEmail==='string'?b.recoveryEmail.trim().toLowerCase():'';
   if(b.recoveryEmail!==undefined && (typeof b.recoveryEmail!=='string'||(recovery&&(!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(recovery)||recovery.length>254||recovery.endsWith('.invalid'))))) fail(400,'Ungültige E-Mail-Adresse.');
   if(recovery&&await db.prepare('SELECT 1 FROM student_recovery WHERE email=? AND member_id<>?').bind(recovery,id).first()) fail(409,'Die E-Mail-Adresse ist bereits bei einem anderen Kurskonto hinterlegt.');
   if(b.id!==undefined){
     if(!text(id)||!await db.prepare("SELECT 1 FROM members m JOIN student_codes c ON c.member_id=m.id WHERE m.id=? AND m.role='user'").bind(id).first())fail(404,'Kursbenutzer nicht gefunden.');
     writes.push(db.prepare('UPDATE members SET name=?,group_id=?,active=?,is_teacher=COALESCE(?,is_teacher) WHERE id=?').bind(b.name.trim(),b.groupId,b.active?1:0,b.role===undefined?null:Number(b.role==='teacher'),id));
   }else{
     const slot=id+'@student.lumio.invalid';
     writes.push(db.prepare("INSERT INTO members(id,email,user_id,name,role,group_id,active,is_teacher) VALUES (?,?,?,?,'user',?,?,?)").bind(id,slot,'pi:'+slot,b.name.trim(),b.groupId,b.active?1:0,Number(b.role==='teacher')));
   }
   let code;
   if(b.id===undefined||b.rotate){
     code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replaceAll('+','-').replaceAll('/','_');
     const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
     const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
     writes.push(db.prepare('INSERT INTO student_codes(code_hash,member_id) VALUES (?,?) ON CONFLICT(member_id) DO UPDATE SET code_hash=excluded.code_hash').bind(hash,id));
   }
   if(b.recoveryEmail!==undefined){
     const oldRecovery=await db.prepare('SELECT email FROM student_recovery WHERE member_id=?').bind(id).first();
     if((oldRecovery?.email??'')!==recovery){
       writes.push(db.prepare('DELETE FROM student_recovery WHERE member_id=?').bind(id));
       if(recovery)writes.push(db.prepare('INSERT INTO student_recovery VALUES(?,?)').bind(id,recovery));
       writes.push(db.prepare('DELETE FROM student_mail_codes WHERE member_id=?').bind(id));
     }
   }
   if(b.rotate||!b.active){
     writes.push(db.prepare('DELETE FROM student_sessions WHERE member_id=?').bind(id));
     writes.push(db.prepare('DELETE FROM student_mail_codes WHERE member_id=?').bind(id));
   }
   await db.batch(writes);
   return json({ok:true,code});
 }
 if (url.pathname==='/api/members' && request.method==='DELETE') {
   requireAdmin();
   const {id}=await input();
   if(!text(id))fail(400,'Ungültiger Benutzer.');
   const member=await db.prepare('SELECT id,email,user_id FROM members WHERE id=?').bind(id).first();
   if(!member)fail(404,'Benutzer nicht gefunden.');
   if(member.id===user.id||member.email.toLowerCase()===env.OWNER_EMAIL.toLowerCase())fail(403,'Das eigene Konto und das Eigentümerkonto sind geschützt.');
   await db.batch([
     db.prepare('DELETE FROM progress WHERE user_id=?').bind(member.user_id),
     db.prepare('DELETE FROM duels WHERE challenger_id=? OR opponent_id=?').bind(id,id),
     db.prepare('DELETE FROM solution_views WHERE member_id=?').bind(id),
     db.prepare('DELETE FROM members WHERE id=?').bind(id)
   ]);
   return json({ok:true});
 }
 if(url.pathname==='/api/members'&&request.method==='PUT'){requireAdmin();const b=await input();if(!emailOK(b.email)||!text(b.name)||!['admin','user','teacher'].includes(b.role)||typeof b.active!=='boolean')fail(400,'Ungültiger Benutzer.');const mail=b.email.trim().toLowerCase();if(mail.endsWith('@student.lumio.invalid'))fail(400,'Verwende den Editor für Kursbenutzer.');if(mail===env.OWNER_EMAIL.toLowerCase()||mail===user.email)fail(400,'Das eigene Konto und das Eigentümerkonto können hier nicht geändert werden.');if(b.role==='teacher'&&!b.groupId)fail(400,'Wähle eine Klasse für den Klassenlehrer.');if(b.groupId&&!await db.prepare('SELECT id FROM learning_groups WHERE id=?').bind(b.groupId).first())fail(400,'Unbekannte Gruppe.');if(env.STUDENT_CODES){
   const result=await db.prepare('UPDATE members SET name=?,role=?,group_id=?,active=?,is_teacher=? WHERE email=?')
     .bind(b.name.trim(),b.role==='admin'?'admin':'user',b.groupId||null,b.active?1:0,Number(b.role==='teacher'),mail).run();
   if(!result.meta.changes)fail(400,'Neue Benutzer werden mit einem Lumio-Code angelegt.');
   return json({ok:true});
 }await db.prepare('INSERT INTO members(id,email,name,role,group_id,active,is_teacher) VALUES(?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=excluded.name,role=excluded.role,group_id=excluded.group_id,active=excluded.active,is_teacher=excluded.is_teacher').bind(uuid(),mail,b.name.trim(),b.role==='admin'?'admin':'user',b.groupId||null,b.active?1:0,Number(b.role==='teacher')).run();return json({ok:true})}
 if(url.pathname==='/api/assignments'&&request.method==='PUT'){requireAdmin();const b=await input();if(!b.groupId||!Array.isArray(b.topicIds)||!await db.prepare('SELECT id FROM learning_groups WHERE id=?').bind(b.groupId).first())fail(400,'Ungültige Gruppe.');const {data}=await dataset(db);if(new Set(b.topicIds).size!==b.topicIds.length||b.topicIds.some(id=>!data.topics.some(t=>t.id===id)))fail(400,'Unbekannter Oberbegriff.');await db.batch([db.prepare('DELETE FROM topic_assignments WHERE group_id=?').bind(b.groupId),...b.topicIds.map(id=>db.prepare('INSERT INTO topic_assignments(group_id,topic_id) VALUES(?,?)').bind(b.groupId,id))]);return json({ok:true})}
 if(url.pathname.startsWith('/api/'))return json({error:'Nicht gefunden.'},404);
 if(!['GET','HEAD'].includes(request.method))return json({error:'Methode nicht erlaubt.'},405);
 const path=url.pathname==='/'?'/index.html':url.pathname;
 const asset=assets[path];if(!asset)return json({error:'Nicht gefunden.'},404);let bytes;if(path==='/index.html'){const boot=JSON.stringify({...await visible(db,user),...(env.LOGIN_MODE?{loginMode:env.LOGIN_MODE}:{})}).replace(/</g,'\\u003c');bytes=asset.text.replace('<!--SERVER_BOOT-->','<script>window.__LUMIO_SERVER__='+boot+'</script>')}else if(asset.text!==undefined)bytes=asset.text;else bytes=Uint8Array.from(atob(asset.base64),c=>c.charCodeAt(0));return new Response(request.method==='HEAD'?null:bytes,{headers:{...security,'Content-Type':asset.type}})
 }catch(error){if(error.status)return json({error:error.message},error.status);console.error('Lumio request failed',error.message);return json({error:'Die Anfrage konnte nicht verarbeitet werden.'},500)}}}
}
