let updateFeedbackInboxLinks;
(() => {
  if (!serverMode) return;

  const categories = {
    content: 'Lerninhalt oder Aufgabe', milo: 'Milo',
    layout: 'Seitenlayout', general: 'Allgemeine Verbesserung'
  };
  const isAdmin = sessionUser.role === 'admin';
  const hasInbox = isAdmin || sessionUser.role === 'teacher';
  const help = document.querySelector('#help');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = help.className+' feedback-trigger';
  button.textContent = '✉';
  button.setAttribute('aria-label', 'Rückmeldung');
  button.title = 'Rückmeldung';
  help.before(button);
  const badge=document.createElement('span');
  badge.className='feedback-badge';
  badge.hidden=true;
  badge.setAttribute('aria-hidden','true');
  button.append(badge);
  let badgeRequest=0;
  let unreadCount;
  if(hasInbox){
    const nav=document.createElement('button');
    nav.type='button';
    nav.className='nav';
    nav.setAttribute('data-open-feedback-inbox','');
    nav.innerHTML='<span aria-hidden="true">✉</span> Postfach <small data-inbox-count hidden></small>';
    document.querySelector('.sidebar nav').append(nav);
    updateFeedbackInboxLinks=()=>{
      for(const link of document.querySelectorAll('[data-open-feedback-inbox]')){
        const count=link.querySelector('[data-inbox-count]');
        const isOverview=link.classList.contains('overview-inbox');
        count.hidden=!isOverview&&!unreadCount;
        count.textContent=unreadCount===undefined?'':isOverview
          ? `${unreadCount} ungelesen` : unreadCount>99?'99+':String(unreadCount);
        link.setAttribute('aria-label',unreadCount?`Postfach · ${unreadCount} ungelesen`:'Postfach');
        link.onclick=()=>{
          if(!dialog.open)dialog.showModal();
          openInbox();
        };
      }
    };
  }
  function setUnread(unread){
    unreadCount=unread;
    updateFeedbackInboxLinks?.();
    badge.hidden=unread===0;
    badge.textContent=unread>99?'99+':String(unread);
    button.setAttribute('aria-label',unread?`Rückmeldung · ${unread} ungelesene Meldungen`:'Rückmeldung');
  }
  async function refreshUnread(){
    if(document.hidden)return;
    const request=++badgeRequest;
    try{
      const {unread}=await api('/api/feedback/inbox/unread','GET',undefined,false);
      if(request===badgeRequest)setUnread(unread);
    }catch{
      // Retain the last count while the mailbox is temporarily unavailable.
    }
  }
  if(hasInbox){
    refreshUnread();
    window.setInterval(refreshUnread,15000);
    document.addEventListener('visibilitychange',refreshUnread);
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'feedback-dialog';
  dialog.setAttribute('aria-labelledby', 'feedback-title');
  dialog.innerHTML = `
    <div class="feedback-dialog-header">
      <div class="feedback-dialog-heading">
        <span class="feedback-dialog-icon" aria-hidden="true">✉</span>
        <h2 id="feedback-title">Rückmeldung</h2>
      </div>
      <button type="button" class="icon-button feedback-close" data-feedback-close aria-label="Schliessen" title="Schliessen">×</button>
    </div>
    ${hasInbox ? `<div class="feedback-switcher" role="group" aria-label="Rückmeldung und Postfach">
      <button type="button" data-feedback-view="compose">Meldung schreiben</button>
      <button type="button" data-feedback-view="inbox">Postfach</button>
    </div>` : ''}
    <form class="feedback-compose">
      <div class="feedback-field">
        <label for="feedback-category">Worum geht es?</label>
        <select id="feedback-category" name="category">
          ${Object.entries(categories).map(([id,label]) => `<option value="${id}">${label}</option>`).join('')}
        </select>
      </div>
      <fieldset data-feedback-content>
        <legend>Lerninhalt</legend>
        <div class="feedback-fields-grid">
          <div class="feedback-field feedback-topic-field">
            <label for="feedback-topic">Lernpfad</label>
            <select id="feedback-topic" name="topicId" required></select>
          </div>
          <div class="feedback-field">
            <label for="feedback-chapter">Aufgabe</label>
            <select id="feedback-chapter" name="chapter"></select>
          </div>
          ${isAdmin ? `<div class="feedback-field">
            <label for="feedback-group">Empfängerklasse</label>
            <select id="feedback-group" name="groupId" required></select>
          </div>` : ''}
        </div>
      </fieldset>
      <div class="feedback-field">
        <label for="feedback-comment">Kommentar</label>
        <textarea id="feedback-comment" name="comment" rows="4" maxlength="3000" required
          placeholder="Was möchtest du melden oder verbessern?"></textarea>
      </div>
      <div class="feedback-form-actions">
        <p data-feedback-destination></p>
        <button type="submit" class="primary">Meldung senden</button>
      </div>
      <p role="status" data-feedback-status></p>
    </form>
    ${hasInbox ? '<section data-feedback-inbox hidden aria-label="Postfach"></section>' : ''}
  `;
  document.body.appendChild(dialog);
  const form = dialog.querySelector('form');
  const content = form.querySelector('[data-feedback-content]');
  const topic = form.elements.namedItem('topicId');
  const chapter = form.elements.namedItem('chapter');
  const group = form.elements.namedItem('groupId');
  const category = form.elements.namedItem('category');
  const comment = form.elements.namedItem('comment');
  const send = form.querySelector('[type=submit]');
  const output = form.querySelector('[data-feedback-status]');
  const inbox = dialog.querySelector('[data-feedback-inbox]');
  let assignments = [];
  let inboxRequest = 0;
  let sending = false;
  let composeRequest = 0;

  function refreshContent() {
    const current = state.topics.find(item => item.id === topic.value);
    chapter.replaceChildren(new Option('Ganzer Lernpfad', ''));
    current?.course.chapters.forEach((item, index) => chapter.add(new Option(item.title, String(index))));
    if (group) {
      group.replaceChildren(new Option('Klasse wählen', ''));
      for (const item of assignments.filter(item => item.topicId === topic.value)) group.add(new Option(item.name, item.id));
      if (group.options.length === 2) group.selectedIndex = 1;
    }
  }

  function refreshCategory() {
    const isContent = category.value === 'content';
    content.hidden = content.disabled = !isContent;
    form.querySelector('[data-feedback-destination]').textContent = isContent
      ? 'An die Klassenlehrperson' : 'An die Administration';
    send.disabled = sending || (isContent && (!topic.value || (isAdmin ? !group.value : !sessionUser.group_id)));
  }

  topic.onchange = () => { refreshContent(); refreshCategory(); };
  if (group) group.onchange = refreshCategory;
  category.onchange = refreshCategory;
  dialog.querySelector('[data-feedback-close]').onclick = () => dialog.close();

  function showPanel(panel) {
    dialog.querySelector('#feedback-title').textContent=panel==='inbox'?'Postfach':'Rückmeldung';
    form.hidden = panel !== 'compose';
    if (inbox) inbox.hidden = panel !== 'inbox';
    dialog.querySelectorAll('[data-feedback-view]').forEach(control => {
      control.setAttribute('aria-pressed', String(control.dataset.feedbackView === panel));
    });
    if (panel === 'compose') inboxRequest++;
  }

  button.onclick = async () => {
    const request = ++composeRequest;
    showPanel('compose');
    output.textContent = '';
    topic.replaceChildren(new Option('Lernpfad wählen', ''));
    for (const item of state.topics) if (item.id) topic.add(new Option(item.course.title, item.id));
    const selected = state.topics[state.activeTopic];
    topic.value = selected?.id || '';
    category.value = topic.value && (isAdmin || sessionUser.group_id) ? 'content' : 'general';
    refreshContent();
    if (view === 'course' && topic.value) chapter.value = String(state.current);
    refreshCategory();
    dialog.showModal();
    if (!isAdmin) return;
    try {
      const result = await api('/api/feedback/options','GET',undefined,false);
      if (request !== composeRequest || !dialog.open) return;
      assignments = result.assignments;
      const selectedChapter = chapter.value;
      refreshContent();
      chapter.value = selectedChapter;
      refreshCategory();
    } catch (error) {
      if (request === composeRequest) output.textContent = 'Klassen konnten nicht geladen werden. ' + error.message;
    }
  };

  form.onsubmit = async event => {
    event.preventDefault();
    if (send.disabled) return;
    sending = send.disabled = true;
    output.textContent = '';
    const payload = {category:category.value,comment:comment.value};
    if (category.value === 'content') {
      payload.topicId = topic.value;
      payload.chapter = chapter.value === '' ? null : Number(chapter.value);
      if (group) payload.groupId = group.value;
    }
    try {
      await api('/api/feedback','POST',payload,false);
      comment.value = '';
      output.textContent = 'Meldung gesendet.';
    } catch (error) {
      output.textContent = error.message;
    } finally {
      sending = false;
      refreshCategory();
    }
  };

  async function openInbox(page=0) {
    showPanel('inbox');
    refreshUnread();
    const request = ++inboxRequest;
    inbox.innerHTML = '<p role="status">Postfach wird geladen …</p>';
    try {
      const data = await api('/api/feedback/inbox?page='+page,'GET',undefined,false);
      if (request !== inboxRequest || !dialog.open) return;
      if(page>0&&!data.messages.length)return openInbox(page-1);
      inbox.innerHTML = `
        ${data.messages.length ? data.messages.map(message => `
          <details class="glass feedback-message" data-feedback-id="${esc(message.id)}">
            <summary><strong>${esc(categories[message.category])}</strong>${message.read?'':' <span class="feedback-new">Neu</span>'}
              <span class="feedback-message-meta">${esc(message.sender||'Gelöschtes Konto')} · ${new Date(message.sentAt).toLocaleString('de-CH')}</span>
            </summary>
            ${message.topicTitle ? `<p><strong>${esc(message.topicTitle)}${message.chapterTitle ? ' · '+esc(message.chapterTitle) : ''}</strong></p>` : ''}
            ${message.className?`<p class="feedback-message-meta">${esc(message.className)}</p>`:''}
            <p class="feedback-message-comment">${esc(message.comment)}</p>
            <button type="button" class="secondary danger-button" data-feedback-delete ${message.read?'':'hidden'}>Meldung löschen</button>
            <p role="status" data-feedback-read-status></p>
          </details>`).join('') : '<p class="feedback-empty">Keine Meldungen vorhanden.</p>'}
        <div class="lesson-actions">
          ${page>0 ? '<button type="button" class="secondary" data-inbox-page="previous">Neuere Meldungen</button>' : ''}
          ${data.more ? '<button type="button" class="secondary" data-inbox-page="next">Ältere Meldungen</button>' : ''}
        </div>`;
      inbox.querySelectorAll('[data-feedback-id]').forEach(message=>{
        let marking=false;
        const remove=message.querySelector('[data-feedback-delete]');
        const status=message.querySelector('[data-feedback-read-status]');
        remove.onclick=async()=>{
          if(!confirm('Gelesene Meldung aus deinem Postfach löschen?'))return;
          remove.disabled=true;
          try{
            await api('/api/feedback/inbox','DELETE',{id:message.dataset.feedbackId},false);
            if(dialog.open&&request===inboxRequest)await openInbox(page);
          }catch(error){
            status.textContent=error.message;
          }finally{
            remove.disabled=false;
          }
        };
        message.addEventListener('toggle',async()=>{
          const marker=message.querySelector('.feedback-new');
          if(!message.open||!marker||marking)return;
          marking=true;
          status.textContent='';
          try {
            await api('/api/feedback/inbox/read','POST',{id:message.dataset.feedbackId},false);
            marker.remove();
            remove.hidden=false;
            refreshUnread();
          } catch (error) {
            status.textContent='Lesestatus konnte nicht gespeichert werden. '+error.message;
          } finally {
            marking=false;
          }
        });
      });
      inbox.querySelector('[data-inbox-page=previous]')?.addEventListener('click',()=>openInbox(page-1));
      inbox.querySelector('[data-inbox-page=next]')?.addEventListener('click',()=>openInbox(page+1));
    } catch (error) {
      if (request === inboxRequest) inbox.textContent = error.message;
    }
  }

  dialog.querySelector('[data-feedback-view=compose]')?.addEventListener('click',()=>showPanel('compose'));
  dialog.querySelector('[data-feedback-view=inbox]')?.addEventListener('click',()=>openInbox());
  updateFeedbackInboxLinks?.();
})();
