import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createGameRules} from '../pi/game-rules.mjs';

const rules = createGameRules();
for (const [kind, levels] of Object.entries(rules.presets)) {
  assert(rules.validateConfig({kind, seconds:300, levels}));
  assert(!rules.validateConfig({kind, seconds:301, levels}));
  assert(!rules.validateConfig({kind, seconds:180, levels:[]}));
}
assert.equal(rules.resolve({game:null}),null);
assert.equal(rules.ohms(['braun','schwarz','rot','gold']),1000);
assert(!rules.validateConfig({kind:'circuit',seconds:180,levels:[{
  ...rules.presets.circuit[0],grid:['.LIL','IL..','.I.I'],
}]}));
const circuit = rules.presets.circuit[0];
assert(!rules.connected(circuit,circuit.turns.map(row=>[...row].map(Number))));
assert(rules.connected(circuit,[[0,1,1,2],[1,3,0,0],[0,0,0,0]]));

let now=0, tick, focused;
const host = {innerHTML:'',querySelector:selector=>({focus(){focused=selector;}})};
const card = {};
const clock = {};
const elements = {'#game-slot':host,'#learning-game':card,'#game-timer':clock,'.game-message':{}};
const context = vm.createContext({
  gameRules:rules,
  performance:{now:()=>now},
  state:{activeTopic:0,topics:[{id:'course',course:{chapters:[{},{}]},done:[0]}]},
  view:'course',
  esc:value=>String(value).replaceAll('<','&lt;').replaceAll('>','&gt;'),
  document:{querySelector:selector=>elements[selector]},
  setInterval:fn=>{tick=fn;return 1;},
  clearInterval:()=>{tick=undefined;},
  render(){},focusQuestion(){},
  FormData:class {constructor(form){this.form=form;} get(){return this.form.answer;}},
});
const run=code=>vm.runInContext(code,context);
run(readFileSync(new URL('../pi/learning-games.js',import.meta.url),'utf8'));
const click=(gameAction,data={})=>card.onclick({target:{closest:()=>({dataset:{gameAction,...data}})}});
assert(!run('learningGames.autoStart(false)'));
run('state.topics[0].done.push(1)');
assert(!run('learningGames.autoStart(true)'));
run('state.topics[0].course.game=null');
assert(!run('learningGames.autoStart(false)'));
assert.doesNotMatch(run('learningGames.replayMarkup()'), /Bonusspiel/);
for (const [kind, levels] of Object.entries(rules.presets)) {
  context.config={kind,seconds:30,levels:[levels[0]]};
  run('state.topics[0].course.game=config');
  assert(run('learningGames.autoStart(false)'));
  assert.match(run('learningGames.card()'), /Spiel überspringen/);
  assert.match(run('learningGames.card()'), /0:30/);
  run('learningGames.mount()');
  if (kind==='circuit') {
    for(const [row,col,count] of [[0,1,1],[0,2,1],[0,3,2],[1,0,1],[1,1,3],[1,3,2]]) {
      for(let i=0;i<count;i++) click('rotate',{row:String(row),col:String(col)});
    }
  }
  if (kind==='stack') {
    for (let i=0;i<levels[0].tags.length;i++) click('stack',{index:String(i)});
    click('check-stack');
  }
  if (kind==='resistor') {
    card.onsubmit({target:{matches:()=>true,answer:1000},preventDefault(){}});
  }
  if (kind==='dom') {
    click('line',{index:'1'});
    click('patch',{index:'0'});
  }
  assert.match(host.innerHTML, /Alle (Levels gelöst|LEDs leuchten)/);
  assert.equal(focused,'#active-question');
  assert.equal(tick,undefined);
  click('replay');
  assert.match(host.innerHTML, /Level 1 von 1/);
  now+=31_000;
  tick();
  assert.match(host.innerHTML,/Spielzeit ist abgelaufen/);
  click('exit');
  assert.equal(run('learningGames.card()'),'');
}
assert.match(run('learningGames.editor({})'), /Kein Spiel/);
assert.match(run('learningGames.editor({})'), /Eigene Levels als JSON/);
assert.equal(run('state.topics[0].done.length'),2);
console.log('PASS: Vier Spieltypen, Sieg, Wiederholung, Zeitlimit, Überspringen und Freischaltung nach dem Lernpfad.');

const values = {kind:'resistor',seconds:'42',levels:JSON.stringify([{title:'Eigener Test',bands:['braun','schwarz','rot','gold']}])};
const draftFields = {kind:{value:values.kind}, levels:{value:values.levels}};
const draftForm = {elements:{namedItem:key=>draftFields[key]},reportValidity:()=>true};
const previewButton = {focus(){focused='preview';}};
Object.assign(elements, {
  '#topic-game-form':draftForm, '#topic-game-preview':previewButton, '#topic-game-settings':{},
  '#topic-game-template':{}, '#topic-game-help':{},
});
host.scrollIntoView=()=>{};
context.FormData=class {get(key){return values[key];}};
run('view="admin";state.topics[0].done=[];learningGames.mountEditor()');
const before=run('JSON.stringify(state.topics[0])');
previewButton.onclick();
assert.match(host.innerHTML,/Testlauf/);
assert.match(host.innerHTML,/Eigener Test/);
assert.match(host.innerHTML,/0:42/);
assert.match(host.innerHTML,/Widerstand \(Ω\)/);
click('replay');
assert.match(host.innerHTML,/Eigener Test/);
click('exit');
assert.equal(host.innerHTML,'');
assert.equal(focused,'preview');
assert.equal(run('JSON.stringify(state.topics[0])'),before);
console.log('PASS: Admin-Test mit ungespeichertem Level und Zeitlimit, Wiederholen und Rückkehr ohne Datenspeicherung.');
