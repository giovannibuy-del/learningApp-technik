(() => {
  if (!technicalEdition || !serverMode || sessionUser.role !== 'user' || !sessionUser.group_id) return;

  const tab = document.createElement('aside');
  tab.className = 'presence-tab';
  tab.setAttribute('aria-label', 'Online in deiner Gruppe');
  tab.innerHTML = `
    <button type="button" class="secondary presence-toggle" aria-expanded="false" aria-controls="presence-panel">
      <span class="presence-dot" aria-hidden="true"></span> Online<span class="presence-count"></span>
    </button>
    <section class="glass presence-panel" id="presence-panel" hidden>
      <h2>Online in deiner Gruppe</h2>
      <p role="status">Online-Status wird geladen …</p>
      <ul aria-label="Andere Gruppenmitglieder"></ul>
    </section>`;
  document.body.appendChild(tab);
  const button = tab.querySelector('button');
  const panel = tab.querySelector('#presence-panel');
  const status = panel.querySelector('[role=status]');
  const list = panel.querySelector('ul');
  const count = button.querySelector('.presence-count');
  let polling = false;
  let lastNames;
  let lastSuccess = 0;

  async function refresh(){
    if (document.hidden || polling) return;
    polling = true;
    try {
      const { names } = await api('/api/presence', 'POST', {});
      lastSuccess = Date.now();
      const snapshot = JSON.stringify(names);
      if (snapshot !== lastNames) {
        list.innerHTML = names.map(name => `<li><span class="presence-dot" aria-hidden="true"></span>${esc(name)}</li>`).join('');
        count.textContent = names.length ? ` ${names.length}` : '';
        lastNames = snapshot;
      }
      status.textContent = names.length ? '' : 'Ausser dir ist gerade niemand online.';
    } catch {
      if (Date.now() - lastSuccess >= 75_000) {
        list.replaceChildren();
        count.textContent = '';
        lastNames = undefined;
        status.textContent = 'Der Online-Status ist gerade nicht verfügbar.';
      }
    } finally {
      polling = false;
    }
  }

  function show(open){
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) refresh();
  }
  button.onclick = () => show(panel.hidden);
  tab.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      show(false);
      button.focus();
    }
  });
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 25000);
  refresh();
})();
