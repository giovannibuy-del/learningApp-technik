// The quiz owns course progress. Each game session lives only in the current tab.
const learningGames = (() => {
  let session = null;
  let timer;
  const secondsLeft = () => Math.max(0, Math.ceil((session.deadline - performance.now()) / 1000));
  const timeLabel = value => Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  const activeTopic = () => state.topics[state.activeTopic];
  const complete = topic => topic && topic.done.length === topic.course.chapters.length;
  const sameTopic = topic => topic && (topic.id ? topic.id === session.id : state.activeTopic === session.index);
  const button = (label, action, args = '') => `<button class="secondary" type="button" data-game-action="${action}" ${args}>${label}</button>`;
  const code = value => `<code>${esc(value)}</code>`;

  function clear() {
    clearInterval(timer);
    timer = undefined;
    session = null;
  }

  function resetLevel() {
    const level = session.config.levels[session.level];
    session.turns = level.turns?.map(row => [...row].map(Number));
    session.stack = [];
    if (level.tags) {
      session.order = level.tags.map((_, index) => index);
      for (let i=session.order.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [session.order[i],session.order[j]]=[session.order[j],session.order[i]];
      }
      if (session.order.every((index,i)=>level.tags[index]===level.tags[i])) {
        const first=session.order.findIndex(index=>level.tags[index]!==level.tags[0]);
        [session.order[0],session.order[first]]=[session.order[first],session.order[0]];
      }
    }
    session.line = -1;
    session.message = '';
  }

  function begin(topic = activeTopic(), config = gameRules.resolve(topic.course), preview = false) {
    if (!config) return false;
    clear();
    session = { id: topic.id, index: state.activeTopic, config, preview, level: 0, deadline: performance.now() + config.seconds * 1000 };
    resetLevel();
    return true;
  }

  function autoStart(previouslyComplete, topic = activeTopic()) {
    return view === 'course' && !previouslyComplete && complete(topic) && begin(topic);
  }

  function finish(result) {
    session.result = result;
    clearInterval(timer);
    timer = undefined;
  }

  function solved() {
    session.level++;
    if (session.level >= session.config.levels.length) finish('won');
    else {
      resetLevel();
      session.message = session.config.kind==='circuit'?'Milo meldet: Die LED leuchtet.':'Level gelöst.';
    }
  }

  function circuit(level) {
    const board = level.grid.map((row, y) => {
      const tiles = [...row].map((tile, x) => {
        if (tile === '.') return '<span class="circuit-cell circuit-empty" aria-hidden="true"></span>';
        const mask = gameRules.ports(tile, session.turns[y][x]);
        const directions = ['oben', 'rechts', 'unten', 'links'];
        const label = 'Kachel ' + (y + 1) + ', ' + (x + 1) + ' · ' + directions.filter((_, index) => mask & (1 << index)).join(' und ');
        return `<button type="button" class="circuit-cell" data-game-action="rotate" data-row="${y}" data-col="${x}" aria-label="${label}">
          ${directions.map((_, index) => mask & (1 << index) ? `<span class="circuit-port port-${index}" aria-hidden="true"></span>` : '').join('')}
        </button>`;
      }).join('');
      return `<span class="circuit-terminal">${y === level.start ? 'V+' : ''}</span>${tiles}<span class="circuit-terminal">${y === level.end ? 'LED' : ''}</span>`;
    }).join('');
    return `<p>Drehe die Leiterbahnen. Verbinde den Eingang V+ links mit der LED rechts.</p>
      <div class="circuit-board" style="--columns:${level.grid[0].length}">${board}</div>`;
  }

  function stack(level) {
    const indices = session.order;
    return `<p>${esc(level.prompt)}</p><ol class="game-stack" aria-label="Deine Reihenfolge">
      ${session.stack.map(index => '<li>' + code(level.tags[index]) + '</li>').join('')}
      </ol><div class="game-options">${indices.filter(index => !session.stack.includes(index))
        .map(index => button(code(level.tags[index]), 'stack', `data-index="${index}"`)).join('')}</div>
      <div class="lesson-actions">${button('Letzten Schritt zurück', 'undo', session.stack.length ? '' : 'disabled')}
        ${button('Reihenfolge prüfen', 'check-stack', session.stack.length === indices.length ? '' : 'disabled')}</div>`;
  }

  function resistor(level) {
    return `<p>Lies die Farbringe von links nach rechts und gib den Widerstand in Ohm ein.</p>
      <div class="game-resistor" aria-label="Farbringe: ${level.bands.join(', ')}">
        ${level.bands.map(color => `<span style="--band:${gameRules.colors[color]}" aria-hidden="true"></span>`).join('')}
      </div>
      <p class="band-labels">${level.bands.join(' · ')}</p>
      <form id="game-answer" data-game-form="resistor">
        <label for="game-ohms">Widerstand (Ω)</label>
        <div class="game-answer-row"><input id="game-ohms" name="ohms" class="quiz-answer" type="number" inputmode="decimal" step="any" min="0" required>
        <button class="primary" type="submit">Prüfen</button></div>
      </form>`;
  }

  function dom(level) {
    const selected = session.line;
    return `<p>${esc(level.prompt)}</p>
      <div class="game-code-lines" aria-label="Codezeilen">
      ${level.lines.map((line, index) => button(`<span>${index + 1}</span>${code(line)}`, 'line', `data-index="${index}" aria-pressed="${index === selected}"`)).join('')}
      </div>${selected >= 0 ? `<p>Welche Zeile soll Zeile ${selected + 1} ersetzen?</p><div class="game-options">${level.options.map((line, index) =>
        button(code(line), 'patch', `data-index="${index}"`)).join('')}</div>` : ''}`;
  }

  const scenes = { circuit, stack, resistor, dom };
  function card() {
    if (!session || !sameTopic(activeTopic())) return '';
    const { config, result, preview } = session;
    const level = config.levels[session.level];
    return `<section class="quiz glass question-card game-card" id="learning-game" aria-labelledby="active-question">
      <div class="game-heading"><span class="eyebrow">${preview ? 'Testlauf · Einstellungen aus dem Editor' : 'Lernpfad abgeschlossen'}</span>
      ${result ? '' : `<div class="game-controls"><span id="game-timer" class="game-timer" role="timer" aria-label="Verbleibende Zeit">${timeLabel(secondsLeft())}</span>
        <button type="button" class="text-button" data-game-action="exit">${preview ? 'Test beenden' : 'Spiel überspringen'}</button></div>`}</div>
      <h2 id="active-question" tabindex="-1">${gameRules.types[config.kind]}</h2>
      ${result ? `<p class="game-result" role="status">${result === 'won' ? (config.kind==='circuit'?'Milo meldet: Alle LEDs leuchten.':'Alle Levels gelöst.') : 'Die Spielzeit ist abgelaufen.'}</p>
        <div class="lesson-actions">${button('Nochmals spielen', 'replay')}${button(preview?'Test beenden':'Zurück zu den Fragen', 'exit')}</div>
        ${!preview&&typeof nextLearningTopicMarkup==='function'?nextLearningTopicMarkup():''}`
        : `<p class="game-level">Level ${session.level + 1} von ${config.levels.length} · ${esc(level.title)}</p>
          ${scenes[config.kind](level)}<p class="game-message" role="status">${esc(session.message)}</p>`}
    </section>`;
  }

  function repaint(selector) {
    const slot = document.querySelector('#game-slot');
    if (!slot) return;
    slot.innerHTML = card();
    mount();
    slot.querySelector(selector || '#active-question')?.focus({preventScroll:true});
  }

  function timeExpired() {
    if (!session || session.result || secondsLeft() > 0) return false;
    finish('timeout');
    repaint();
    return true;
  }

  function tick() {
    if (timeExpired()) return;
    const clock = document.querySelector('#game-timer');
    if (clock && session) clock.textContent = timeLabel(secondsLeft());
  }

  function onClick(event) {
    const target = event.target.closest('[data-game-action]');
    if (!target || !session || timeExpired()) return;
    const {gameAction:action} = target.dataset;
    if (action === 'exit') {
      const preview = session.preview;
      clear();
      if (preview) {
        repaint();
        document.querySelector('#topic-game-preview')?.focus();
      } else {
        render();
        focusQuestion();
        if(typeof focusNextLearningTopic==='function')focusNextLearningTopic();
      }
      return;
    }
    if (action === 'replay') {
      begin(activeTopic(), session.config, session.preview);
      repaint();
      return;
    }
    if (session.result) return;
    const level = session.config.levels[session.level];
    const index = Number(target.dataset.index);
    let nextFocus;
    if (action === 'rotate') {
      const { row, col } = target.dataset;
      session.turns[row][col] = (session.turns[row][col] + 1) % 4;
      if (gameRules.connected(level, session.turns)) solved();
      else nextFocus = `[data-row="${Number(row)}"][data-col="${Number(col)}"]`;
    } else if (action === 'stack') {
      if (!session.stack.includes(index)) session.stack.push(index);
      session.message = '';
      nextFocus = '[data-game-action="stack"], [data-game-action="check-stack"]:enabled';
    } else if (action === 'undo') {
      session.stack.pop();
      session.message = '';
      nextFocus = '[data-game-action="undo"]:enabled, [data-game-action="stack"]';
    } else if (action === 'check-stack') {
      if (session.stack.length === level.tags.length && session.stack.every((entry, i) => level.tags[entry] === level.tags[i])) solved();
      else session.message = 'Die Reihenfolge stimmt noch nicht.';
    } else if (action === 'line') {
      session.line = index;
      session.message = '';
      nextFocus = '[data-game-action="patch"]';
    } else if (action === 'patch') {
      if (session.line === level.line && index === level.correct) solved();
      else session.message = 'Prüfe die ausgewählte Zeile und die Korrektur nochmals.';
    }
    repaint(nextFocus);
  }

  function onSubmit(event) {
    if (!event.target.matches('#game-answer')) return;
    event.preventDefault();
    if (timeExpired()) return;
    const level = session.config.levels[session.level];
    const answer = Number(new FormData(event.target).get('ohms'));
    const expected = gameRules.ohms(level.bands);
    if (Math.abs(answer - expected) <= Math.max(1, expected) * Number.EPSILON * 4) {
      solved();
      repaint();
    } else {
      session.message = 'Der Widerstand stimmt noch nicht. Die ersten beiden Ringe sind die Ziffern.';
      document.querySelector('.game-message').textContent = session.message;
    }
  }

  function mount() {
    if (!session) return;
    const cardNode = document.querySelector('#learning-game');
    if (!cardNode) {
      if (view !== 'course' || !sameTopic(activeTopic())) clear();
      return;
    }
    cardNode.onclick = onClick;
    cardNode.onsubmit = onSubmit;
    if (!session.result && timer === undefined) timer = setInterval(tick, 250);
  }

  function replayMarkup(topic = activeTopic()) {
    if (!complete(topic) || !gameRules.resolve(topic.course)) return '';
    return '<button type="button" class="secondary" id="play-topic-game">Bonusspiel starten</button>';
  }

  function open() {
    if (!complete(activeTopic()) || !begin()) return;
    render();
    focusQuestion();
  }

  const schemas = {
    circuit: 'Raster: I = gerade, L = Ecke, . = leer. turns: Drehungen 0–3. start und end sind Zeilennummern ab 0.',
    stack: 'tags enthält alle Teile in der richtigen Reihenfolge. Beim Spielen werden sie gemischt.',
    resistor: 'bands enthält vier Farbnamen von links nach rechts. Der letzte Ring ist gold oder silber.',
    dom: 'lines enthält die Codezeilen und options die Korrekturen. line und correct zählen ab 0.',
  };
  function editor(course) {
    const config = gameRules.resolve(course);
    const kind = config?.kind || '';
    const custom = course.game?.levels;
    return `<section class="admin-card glass game-editor">
      <h3>Bonusspiel nach Abschluss</h3>
      <form id="topic-game-form">
        <label for="topic-game-kind">Spiel für diesen Lernpfad</label>
        <select id="topic-game-kind" name="kind"><option value="">Kein Spiel</option>
          ${Object.entries(gameRules.types).map(([id, title]) => `<option value="${id}" ${kind === id ? 'selected' : ''}>${title}</option>`).join('')}
        </select>
        <fieldset id="topic-game-settings" ${kind ? '' : 'disabled hidden'}>
          <legend>Spielzeit und Levels</legend>
          <label for="topic-game-seconds">Maximale Spielzeit (Sekunden)</label>
          <input id="topic-game-seconds" name="seconds" type="number" min="30" max="300" required value="${config?.seconds ?? 180}">
          <label for="topic-game-levels">Eigene Levels als JSON</label>
          <p id="topic-game-help">${schemas[kind] || ''}</p>
          <textarea id="topic-game-levels" name="levels" maxlength="48000" rows="7" spellcheck="false"
            aria-describedby="topic-game-help" placeholder="Leer lassen für Standardlevels">${custom ? esc(JSON.stringify(custom, null, 2)) : ''}</textarea>
          <button type="button" class="secondary" id="topic-game-template">Beispiel einsetzen</button>
        </fieldset>
        <div class="game-editor-actions">
          <button type="submit" class="primary">Bonusspiel speichern</button>
          <button type="button" class="secondary" id="topic-game-preview" ${kind ? '' : 'disabled'}>Spiel testen</button>
        </div>
        <p>Der Testlauf verwendet die aktuellen Eingaben, auch vor dem Speichern.</p>
      </form>
      <div id="game-slot" class="game-preview-slot"></div>
    </section>`;
  }

  function draftConfig(form) {
    const fields = new FormData(form);
    const kind = fields.get('kind');
    if (!kind) return null;
    const config = {kind,seconds:Number(fields.get('seconds'))};
    const input = String(fields.get('levels') || '').trim();
    if (input) {
      try { config.levels = JSON.parse(input); }
      catch { throw new Error('Die Levels enthalten ungültiges JSON.'); }
    }
    if (!gameRules.validateConfig(config)) {
      throw new Error('Prüfe die Spielzeit und die Level anhand der Vorlage. Du kannst bis zu 12 Level speichern.');
    }
    return config;
  }

  function mountEditor() {
    const form = document.querySelector('#topic-game-form');
    if (!form) return;
    const kind = form.elements.namedItem('kind');
    const levels = form.elements.namedItem('levels');
    const settings = document.querySelector('#topic-game-settings');
    const preview = document.querySelector('#topic-game-preview');
    kind.onchange = () => {
      preview.disabled = settings.disabled = settings.hidden = !kind.value;
      document.querySelector('#topic-game-help').textContent = schemas[kind.value] || '';
    };
    document.querySelector('#topic-game-template').onclick = () => {
      if (!levels.value.trim() || confirm('Die Level im Eingabefeld durch das Beispiel ersetzen?')) {
        levels.value = JSON.stringify(gameRules.presets[kind.value], null, 2);
      }
    };
    preview.onclick = () => {
      if (!form.reportValidity()) return;
      let config;
      try { config = draftConfig(form); }
      catch (error) { return toast(error.message); }
      if (!config || !begin(activeTopic(), gameRules.resolve({game:config}), true)) return;
      repaint();
      document.querySelector('#game-slot').scrollIntoView({block:'start'});
    };
    form.onsubmit = async event => {
      event.preventDefault();
      let config;
      try { config = draftConfig(form); }
      catch (error) { return toast(error.message); }
      const course = state.course, previous = course.game;
      course.game = config;
      await save();
      if (!storageOK) {
        if (previous === undefined) delete course.game;
        else course.game = previous;
      } else if (!serverMode) toast('Bonusspiel gespeichert.');
    };
  }

  return { complete, clear, autoStart, card, mount, replayMarkup, open, editor, mountEditor };
})();
