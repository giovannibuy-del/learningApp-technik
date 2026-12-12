import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
import { createDuels } from '../worker/duels.mjs';
import piCourses from '../pi/courses.mjs';
import { cssPractice } from '../pi/css-practice.mjs';
import { htmlPractice } from '../pi/html-practice.mjs';
import { createGameRules } from '../pi/game-rules.mjs';
const pi = process.argv.includes('--pi');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dir=path.join(root,'dist');
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8');
const initial=vm.runInNewContext('('+app.match(/const initial=(.*);\nconst KEY=/)[1]+')');
const companion=vm.runInNewContext('('+app.match(/const defaultCompanion=(.*);\nfunction normalizeCompanion/)[1]+')');
const seed={topics:pi ? [...htmlPractice, ...cssPractice, ...piCourses.map(course => ({course}))] : [{course:initial}],companion};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.gif':'image/gif'};
const assets={};function walk(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){if(['server','.openai'].includes(entry.name))continue;const p=path.join(folder,entry.name);if(entry.isDirectory()){walk(p);continue}const ext=path.extname(p),type=types[ext];if(!type)continue;const key='/'+path.relative(dir,p).split(path.sep).join('/');if(['.html','.js','.css','.json'].includes(ext)){let text=fs.readFileSync(p,'utf8');if(key==='/app.js')text=text.replace(/const initial=.*;\nconst KEY=/,'const initial={title:"Lernraum",chapters:[]};\nconst KEY=');assets[key]={type,text}}else assets[key]={type,base64:fs.readFileSync(p).toString('base64')}}}walk(dir);
const rulesFactory = createGameRules.toString();
if (!pi) {
  for (const key of Object.keys(assets)) {
    if (key.startsWith('/assets/milo-quiz/')) delete assets[key];
  }
}
if (pi) {
  assets['/learning-games.js'] = {
    type: types['.js'],
    text: 'const gameRules = (' + rulesFactory + ')();\n' + fs.readFileSync(path.join(root, 'pi/learning-games.js'), 'utf8'),
  };
  assets['/resistor-milo.js'] = {
    type: types['.js'],
    text: fs.readFileSync(path.join(root, 'pi/resistor-milo.js'), 'utf8'),
  };
  assets['/pcb-traces.png'] = {
    type: types['.png'],
    base64: fs.readFileSync(path.join(root, 'pi/pcb-traces.png')).toString('base64'),
  };
  assets['/technik.css'] = {
    type: types['.css'],
    text: fs.readFileSync(path.join(root, 'pi/technik.css'), 'utf8'),
  };
  assets['/index.html'].text = assets['/index.html'].text
    .replace('<html lang="de">', '<html lang="de" data-edition="technik">')
    .replace('#dfe8d3', '#b5cbd0')
    .replace('<span class="brandmark">✳</span>', '<span class="brandmark" aria-hidden="true">&gt;_</span>')
    .replace('Lumio · Dein Lernraum', 'Lumio Technik · Webtechnologie und Elektrotechnik')
    .replace('<script src="app.js">', '<script src="learning-games.js"></script><script src="app.js">')
    .replace('<script src="companion.js">', '<script src="resistor-milo.js"></script><script src="companion.js">')
    .replace('</head>', '<link rel="stylesheet" href="technik.css"></head>')
    .replace('Wiederholen</button>', 'Wiederholen <small id="practice-count" hidden></small></button>')
    .replace('DEIN LERNRAUM', 'LUMIO TECHNIK')
    .replace('Mein Lernraum <span>', 'Lumio Technik <span>')
    .replace(/<div class="tip">.*?<\/div>/, '')
    .replace('<footer><span>Mit Neugier wird aus Wissen Verstehen.</span><span>lumio · Lernen in deinem Tempo</span></footer>', '')
    .replace('</main></div>', '</main></div><footer id="learning-footer" hidden></footer>');
  delete assets['/assets/indian-summer.webp'];
  delete assets['/assets/kater.webp'];
  for (const key of Object.keys(assets)) {
    if (key.startsWith('/assets/milo/')) delete assets[key];
  }
}
const output=pi ? path.join(root,'pi/build') : path.join(dir,'server');
fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'index.js'),createDuels.toString()+'\n'+fs.readFileSync(path.join(root,'worker/index.mjs'),'utf8').replace(/^import .*duels.mjs.*\n/, '')+'\nconst ASSETS='+JSON.stringify(assets)+';\nconst SEED='+JSON.stringify(seed)+';\nconst validateGame = ('+rulesFactory+')().validateConfig;\nexport default createWorker(ASSETS,SEED,validateGame);\n');
if(!pi) {
fs.writeFileSync(path.join(root,'worker/test-seed.json'),JSON.stringify(seed));

// Carry schema migrations with the artifact as well as the source journal.
const migrationFiles=fs.readdirSync(path.join(root,'migrations')).filter(f=>f.endsWith('.sql')).sort();
const journalPath=path.join(root,'drizzle/meta/_journal.json');
const journal=fs.existsSync(journalPath)?JSON.parse(fs.readFileSync(journalPath,'utf8')):{version:'7',dialect:'sqlite',entries:[]};
const migrations=[];
for(const name of migrationFiles){const sql=fs.readFileSync(path.join(root,'migrations',name),'utf8'),tag=name.slice(0,-4);
 for(const location of ['drizzle','dist/server/drizzle','dist/server/migrations']){const target=path.join(root,location);fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,name),sql)}
 if(!journal.entries.some(e=>e.tag===tag))journal.entries.push({idx:journal.entries.length,version:'6',when:Date.now(),tag,breakpoints:false});migrations.push({id:tag,sql});
}
for(const location of ['drizzle/meta','dist/server/drizzle/meta']){const target=path.join(root,location);fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,'_journal.json'),JSON.stringify(journal,null,2)+'\n')}
fs.writeFileSync(path.join(root,'.openai/migrations.json'),JSON.stringify({version:1,migrations},null,2)+'\n');
}
console.log('Built authenticated Worker with '+Object.keys(assets).length+' protected assets.');
