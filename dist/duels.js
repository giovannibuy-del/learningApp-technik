const duelStatus = {
  pending: 'Eingeladen', countdown: 'Startet gleich', playing: 'Läuft',
  feedback: 'Auflösung', finished: 'Abgeschlossen', declined: 'Abgelehnt',
  cancelled: 'Abgebrochen', expired: 'Abgelaufen'
};
const duelAdmin = serverMode && sessionUser.role === 'admin';
let duelNav;
let duelRoot;
let duelSelection = null;
let duelPage = 0;
let duelTimer;
let duelGeneration = 0;
let duelOffset = 0;
let preferredDuelOpponent;

function openDuelWith(opponentId) {
  preferredDuelOpponent=opponentId;
  navigate('duels');
}

function renderDuels() {
  clearTimeout(duelTimer);
  duelGeneration++;
  duelSelection = null;
  duelPage = 0;
  document.querySelector('#breadcrumb').textContent = duelAdmin ? 'Duell-Dashboard' : 'Duelle';
  document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === 'duels'));
  const content = document.querySelector('#content');
  content.innerHTML = heading('LUMIO DUELLE', duelAdmin ? 'Duell-Dashboard' : 'Lernpfad-Duelle',
    duelAdmin ? 'Einladungen, laufende Duelle und Ergebnisse aller Kursgruppen.'
      : 'Tritt in HTML- oder CSS-Lernpfaden gegen jemanden aus deiner Kursgruppe an.')
    + '<p id="duel-error" role="status"></p><div id="duel-body"></div>';
  duelRoot = content.querySelector('#duel-body');
  duelRoot.addEventListener('submit', submitDuelForm);
  duelRoot.addEventListener('click', clickDuelAction);
  showDuelLoading();
  refreshDuels();
}

function duelScores(game) {
  return game.players.map(player =>
    `<li>${esc(player.name)} · ${player.correct}/${game.total} richtig · ${(player.milliseconds / 1000).toLocaleString('de-CH', {maximumFractionDigits: 2})} s für richtige Antworten</li>`
  ).join('');
}

function duelWinner(game) {
  return game.winner ? `Gewonnen: ${esc(game.players.find(player => player.id === game.winner)?.name)}` : 'Unentschieden';
}

function duelDeleteButton(game){
  return game.status==='finished'?`<button type="button" class="secondary danger-button" data-action="delete" data-id="${esc(game.id)}">Duell löschen</button>`:'';
}

function duelList(data) {
  const form = !duelAdmin && data.members?.length && data.topics?.length ? `
    <form class="admin-card glass duel-form" data-purpose="invite">
      <h2>Zum Duell einladen</h2>
      <label>Mitspieler <select name="opponentId" required><option value="">Person wählen</option>
        ${data.members.map(member => `<option value="${esc(member.id)}">${esc(member.name)}</option>`).join('')}
      </select></label>
      <fieldset class="duel-topic-picker"><legend>Lernpfade</legend>
        ${data.topics.map(topic => `<label class="choice"><input type="checkbox" name="topicIds" value="${esc(topic.id)}">${esc(topic.title)}</label>`).join('')}
      </fieldset>
      <button class="primary" type="submit">Einladung senden</button>
    </form>` : '';
  const rows = data.duels.map(game => `
    <article class="admin-card glass duel-entry">
      <div class="duel-row"><h3>${esc(game.title)}</h3><strong>${duelStatus[game.status]}</strong></div>
      <p>${game.players.map(player => esc(player.name)).join(' · ')}${duelAdmin ? ' · ' + esc(game.group) : ''}
        · ${new Date(game.createdAt).toLocaleString('de-CH')}</p>
      ${game.status === 'finished' ? `<p>${duelWinner(game)}</p><ul>${duelScores(game)}</ul>` : ''}
      ${duelAdmin && ['playing', 'feedback'].includes(game.status) ? `<p>Frage ${game.round} von ${game.total}</p><ul>${duelScores(game)}</ul>` : ''}
      ${game.reason ? `<p>${esc(game.reason)}</p>` : ''}
      ${duelAdmin ? '' : `<button type="button" class="secondary" data-action="open" data-id="${esc(game.id)}">${game.status === 'pending' && game.players[1].id === sessionUser.id ? 'Einladung öffnen' : 'Duell öffnen'}</button>`}
      ${duelDeleteButton(game)}
    </article>`).join('');
  const counts = Object.entries(duelStatus).map(([status, label]) =>
    `<span>${label} <strong>${data.counts?.[status] ?? 0}</strong></span>`).join('');
  return `${form}${duelAdmin ? `<div class="duel-states glass" aria-label="Duellzustände">${counts}</div>` : ''}
    <section class="duel-list"><h2>${duelAdmin ? 'Alle Duelle' : 'Meine Duelle'}</h2>
    ${rows || '<p>Auf dieser Seite gibt es keine Duelle.</p>'}
    <div class="lesson-actions">
      ${duelPage > 0 ? '<button class="secondary" data-action="previous">Zurück</button>' : ''}
      ${data.more ? '<button class="secondary" data-action="next">Weitere Duelle</button>' : ''}
    </div></section>`;
}

function duelScoreboard(game, final=false) {
  const players=final&&game.winner
    ? [...game.players].sort((a,b)=>Number(b.id===game.winner)-Number(a.id===game.winner))
    : game.players;
  return `<ul class="duel-scoreboard" aria-label="${final?'Endstand':'Punktestand'}">${players.map(player=>{
    const won=final&&player.id===game.winner;
    const seconds=(player.milliseconds/1000).toLocaleString('de-CH',{maximumFractionDigits:2});
    return `<li class="${won?'duel-first':''}">
      <span>${won?'<small>Gewonnen</small>':''}${esc(player.name)}${player.id===sessionUser.id?' <small>· Du</small>':''}</span>
      <strong>${player.correct}<small> / ${game.total} richtig</small></strong>
      ${final?`<small>${seconds} s für richtige Antworten</small>`:''}
    </li>`;
  }).join('')}</ul>`;
}

function duelRoundFeedback(game) {
  const results=game.solution.results;
  const personalResult=results[game.players.findIndex(player=>player.id===sessionUser.id)];
  const right=personalResult===true;
  const motion=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings=state.settings;
  const cat=settings?.milo==='cat'||typeof resistorMilo==='undefined';
  const still=motion||settings?.milo==='neutral';
  const catPose=right?'gluecklich-huepfen':'sarkastisch';
  const resistorPose=right?'happy-milo-arcade':'bad-08-streifen-verlieren';
  const moon=settings?.milo==='moon';
  const moonBase=moon?moonMiloBase(right?'happy':'bad',game.round):'';
  const fallback=moon?moonBase+'.png':cat?`/assets/milo/${catPose}.png`:'/assets/milo-quiz/neutral-02-augenbrauen.png';
  const custom=settings?.milo==='custom'&&settings.images?.[right?'happy':'bad'];
  const source=moon?moonBase+(still?'.png':'.gif'):custom&&(!still||custom.endsWith('.png'))?'/api/media/'+custom:still?fallback:
    cat?`/assets/milo/${catPose}.gif`:`/assets/milo-quiz/${resistorPose}.gif`;
  return `<section class="duel-round-feedback ${right?'duel-round-right':''}" aria-label="Rundenergebnis">
    ${typeof personalResult==='boolean'?`<div class="duel-milo"><img src="${esc(source)}" onerror="this.onerror=null;this.src='${fallback}'" alt="" width="72" height="72"><strong>${right?'Richtig! +1 Punkt':'Daneben. Schau dir die Lösung an!'}</strong></div>`:''}
    <ul class="duel-round-results">${game.players.map((player,index)=>{
      const result=results[index];
      return `<li><strong>${esc(player.name)}</strong><span class="${result===true?'duel-result-correct':''}">${result===null?'Zeit abgelaufen':result?'✓ Richtig · +1':'Falsch'}</span></li>`;
    }).join('')}</ul>
  </section>`;
}

function duelFinale(game, rival) {
  const winner=game.players.find(player=>player.id===game.winner);
  const timeDecided=winner&&game.players[0].correct===game.players[1].correct;
  return `<section class="duel-finale ${winner?'duel-finale-won':''}" aria-labelledby="duel-finale-title">
    ${winner?'<span class="duel-trophy" aria-hidden="true">🏆</span>':''}
    <h3 id="duel-finale-title">${winner?`${esc(winner.name)} gewinnt!`:'Unentschieden'}</h3>
    ${timeDecided?'<p>Gleiche Punktzahl. Die schnellere Antwortzeit entscheidet.</p>':''}
    ${duelScoreboard(game,true)}
    <button class="primary" data-action="rematch" data-id="${esc(rival.id)}" data-topic="${esc(JSON.stringify(game.topicIds??[game.topicId]))}">Revanche anfragen</button>
    ${duelDeleteButton(game)}
  </section>`;
}

function duelDetails(game) {
  const [challenger, opponent] = game.players;
  const received = opponent.id === sessionUser.id;
  let detail = '';
  if (game.status === 'pending') {
    detail = received
      ? '<button class="primary" data-action="accept">Annehmen</button> <button class="secondary" data-action="decline">Ablehnen</button>'
      : '<p>Die Einladung wartet auf Annahme.</p><button class="secondary" data-action="cancel">Einladung zurückziehen</button>';
  } else if (game.status === 'countdown') {
    detail = '<p>Gleich erscheint die erste Frage.</p>';
  } else if (game.question) {
    const question = game.question;
    const fields = question.format==='calculation'?calculationContext(question)+calculationFields(question.options):question.format === 'fill'
      ? '<label>Fehlenden Teil eingeben <input class="quiz-answer" name="answer" required maxlength="200" autocomplete="off" spellcheck="false" autocapitalize="off"></label>'
      : question.format==='image'?imageQuizChoices(question.options)
      : question.options.map((option, index) =>
        `<label class="choice"><input name="answer" value="${index}" type="radio" required><span>${esc(option)}</span></label>`).join('');
    detail = `<h3>Frage ${game.round}/${game.total} · ${esc(question.title)}</h3>
      <div class="question-prompt">${questionPrompt(question.text, question.language, question.html)}</div>`;
    if (game.solution) {
      detail += duelRoundFeedback(game)+`<div class="feedback" role="status"><div><strong>Lösung</strong> ${question.format==='calculation'?calculationSolution(game.solution.answer):question.format==='image'?answerImageMarkup(game.solution.answer):`<code>${esc(game.solution.answer)}</code>`}</div>
        <div class="formatted-text">${formattedChapterText(game.solution,'explanation')}</div></div>`;
    } else if (game.answered) {
      detail += '<p role="status">Antwort gespeichert. Die Auflösung erscheint, sobald beide geantwortet haben oder die Zeit abläuft.</p>';
    } else {
      detail += `<form data-purpose="answer" data-round="${game.round}" data-format="${question.format??'choice'}">
        ${fields}<div class="lesson-actions"><button class="primary" type="submit">Antwort abgeben</button></div></form>`;
    }
  } else if (game.status === 'finished') {
    const rival = received ? challenger : opponent;
    detail = duelFinale(game,rival);
  }
  return `<article class="admin-card glass duel-game">
    <button class="secondary" data-action="back">← Meine Duelle</button>
    <div class="duel-row"><h2>${esc(game.title)}</h2><strong>${duelStatus[game.status]}</strong></div>
    ${game.question?`<div class="duel-progress"><label for="duel-round-progress">Runde ${game.round} von ${game.total}</label>
       <progress id="duel-round-progress" value="${game.round}" max="${game.total}"></progress></div>${duelScoreboard(game)}`
      : game.status==='finished'?'':`<p>${esc(challenger.name)} · ${esc(opponent.name)}</p>`}
    ${game.deadline && game.status !== 'pending' ? `<p class="duel-clock">Noch <strong data-deadline="${game.deadline}"></strong> s</p>` : ''}
    ${game.reason ? `<p>${esc(game.reason)}</p>` : ''}${detail}
  </article>`;
}

function duelError(message) {
  const output = document.querySelector('#duel-error');
  if (output) output.textContent = message;
}

function updateDuelClock() {
  const timer = duelRoot.querySelector('[data-deadline]');
  if (timer) timer.textContent = Math.max(0, Math.ceil((Number(timer.dataset.deadline) - Date.now() - duelOffset) / 1000));
}

async function refreshDuels() {
  clearTimeout(duelTimer);
  if (view !== 'duels') return;
  const generation = ++duelGeneration;
  try {
    const data = await api(duelSelection ? '/api/duels/' + duelSelection : '/api/duels?page=' + duelPage);
    if (view !== 'duels' || generation !== duelGeneration) return;
    const html = duelSelection ? duelDetails(data) : duelList(data);
    if (data.serverTime) duelOffset = data.serverTime - Date.now();
    if (duelRoot.duelMarkup !== html) {
      const form = duelRoot.querySelector('[data-purpose="invite"]');
      const previous = form ? new FormData(form) : null;
      duelRoot.innerHTML = html;
      duelRoot.duelMarkup = html;
      const next = duelRoot.querySelector('[data-purpose="invite"]');
      if (next && previous) for (const [key, value] of previous) {
        if (key==='topicIds') {
          for(const input of next.querySelectorAll('[name=topicIds]'))if(input.value===value)input.checked=true;
        } else if ([...next.elements.namedItem(key).options].some(option => option.value === value)) next.elements.namedItem(key).value = value;
      }
    }
    if(preferredDuelOpponent){
      const opponent=duelRoot.querySelector('select[name="opponentId"]');
      if(opponent&&Array.from(opponent.options).some(option=>option.value===preferredDuelOpponent)){
        opponent.value=preferredDuelOpponent;
        duelRoot.querySelector('.duel-topic-picker input')?.focus();
      }else{
        duelError('Diese Person ist für ein Duell gerade nicht verfügbar.');
      }
      preferredDuelOpponent=undefined;
    }
    updateDuelClock();
  } catch (error) {
    if (generation === duelGeneration && view === 'duels') duelError(error.message);
  } finally {
    if (generation === duelGeneration && view === 'duels') duelTimer = setTimeout(refreshDuels, duelSelection ? 1000 : 3500);
  }
}

async function sendDuelAction(button, path, body) {
  button.disabled = true;
  const root = duelRoot;
  const selection = duelSelection;
  duelError('');
  try {
    const result = await api(path, 'POST', body, false);
    if (view !== 'duels' || root !== duelRoot || selection !== duelSelection) return;
    if (path === '/api/duels') {
      duelSelection = result.id;
      showDuelLoading();
    }
    refreshDuelInvites();
    refreshDuels();
  } catch (error) {
    if (view === 'duels' && root === duelRoot && selection === duelSelection) duelError(error.message);
  } finally {
    button.disabled = false;
  }
}

function submitDuelForm(event) {
  const form = event.target;
  const button = event.submitter || form.querySelector('button[type=submit]');
  const values = Object.fromEntries(new FormData(form));
  event.preventDefault();
  if (form.dataset.purpose === 'invite') {
    const topicIds=new FormData(form).getAll('topicIds');
    if(!topicIds.length)return duelError('Wähle mindestens einen Lernpfad.');
    return sendDuelAction(button, '/api/duels', {opponentId:values.opponentId,topicIds});
  }
  return sendDuelAction(button, '/api/duels/' + duelSelection, {
    action: 'answer', round: Number(form.dataset.round),
    answer: form.dataset.format==='calculation'?new FormData(form).getAll('calculation'):form.dataset.format==='fill'?values.answer:Number(values.answer)
  });
}

function showDuelLoading() {
  duelRoot.duelMarkup = '';
  duelRoot.innerHTML = '<p role="status">Duelle werden geladen …</p>';
}

async function deleteDuel(button,id){
  if(!confirm('Abgeschlossenes Duell löschen? Der Endstand wird für beide Teilnehmer dauerhaft entfernt.'))return;
  const root=duelRoot;
  button.disabled=true;
  try {
    await api('/api/duels/'+id,'DELETE',{},false);
    if(view!=='duels'||root!==duelRoot)return;
    if(duelSelection===id)duelSelection=null;
    if(!duelSelection&&duelPage>0&&root.querySelectorAll('.duel-entry').length===1)duelPage--;
    toast('Duell gelöscht.');
    refreshDuels();
  }catch(error){
    if(view==='duels'&&root===duelRoot)duelError(error.message);
  }finally{
    button.disabled=false;
  }
}

function clickDuelAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id, topic } = button.dataset;
  duelError('');
  if(action==='delete')return deleteDuel(button,id);
  if (action === 'back' || action === 'open') duelSelection = id || null;
  else if (action === 'previous' || action === 'next') duelPage += action === 'next' ? 1 : -1;
  else if (action === 'rematch') return sendDuelAction(button, '/api/duels', { opponentId: id, topicIds: JSON.parse(topic) });
  else return sendDuelAction(button, '/api/duels/' + duelSelection, { action });
  showDuelLoading();
  refreshDuels();
}

async function refreshDuelInvites() {
  if (duelAdmin || document.hidden) return;
  try {
    const { count } = await api('/api/duels/invites');
    const badge = duelNav.querySelector('small');
    badge.hidden = !count;
    badge.textContent = count;
    duelNav.setAttribute('aria-label', count ? `Duelle, ${count} offene Einladungen` : 'Duelle');
  } catch {
    // The Duels view reports connection errors when opened.
  }
}

if (serverMode&&sessionUser.role!=='teacher') {
  duelNav = document.createElement('button');
  duelNav.className = 'nav';
  duelNav.type = 'button';
  duelNav.dataset.view = 'duels';
  duelNav.innerHTML = duelAdmin ? '<span aria-hidden="true">⚡</span> Duell-Dashboard'
    : '<span aria-hidden="true">⚡</span> Duelle <small hidden></small>';
  duelNav.onclick = () => navigate('duels');
  document.querySelector('.sidebar nav').append(duelNav);
  if (!duelAdmin) {
    refreshDuelInvites();
    setInterval(refreshDuelInvites, 10000);
  }
}
