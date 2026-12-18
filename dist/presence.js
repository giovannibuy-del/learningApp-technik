(() => {
  if (!technicalEdition || !serverMode || !['user','teacher'].includes(sessionUser.role) || !sessionUser.group_id) return;

  const tab = document.createElement('aside');
  tab.className = 'presence-tab';
  tab.setAttribute('aria-label', 'Online in deiner Gruppe');
  tab.innerHTML = `
    <button type="button" class="secondary presence-toggle" aria-expanded="false" aria-controls="presence-panel">
      <span class="presence-dot" aria-hidden="true"></span> Online<span class="presence-count"></span>
    </button>
    <section class="glass presence-panel" id="presence-panel" hidden>
      <h2>Online in deiner Gruppe</h2>
      <p class="presence-status" role="status">Online-Status wird geladen …</p>
      <ul class="presence-people" aria-label="Andere Gruppenmitglieder"></ul>
      <section class="presence-conversation" hidden>
        <header><h3 id="presence-peer"></h3><button class="secondary" type="button" data-close-chat>Schliessen</button></header>
        <ol class="presence-messages" aria-label="Chatnachrichten"></ol>
        <form class="presence-chat-form">
          <label for="presence-message">Nachricht</label>
          <textarea id="presence-message" name="message" maxlength="1000" rows="2" required></textarea>
          <button type="submit" class="primary">Senden</button>
        </form>
        <p data-chat-status role="status"></p>
      </section>
    </section>`;
  document.body.appendChild(tab);
  const button = tab.querySelector('.presence-toggle');
  const panel = tab.querySelector('#presence-panel');
  const status = panel.querySelector('.presence-status');
  const list = panel.querySelector('.presence-people');
  const count = button.querySelector('.presence-count');
  const chat = panel.querySelector('.presence-conversation');
  const messages = chat.querySelector('.presence-messages');
  const form = chat.querySelector('form');
  const chatStatus = chat.querySelector('[data-chat-status]');
  let polling = false;
  let lastPeople;
  let lastSuccess = 0;
  let peer = null;
  let threadRequest = 0;
  let lastThread;
  let sending = false;

  function closeChat(){
    peer = null;
    threadRequest++;
    chat.hidden = true;
    messages.replaceChildren();
    lastThread = undefined;
    form.reset();
    chatStatus.textContent = '';
  }

  function showPeople(data){
    const {names,online=[],incoming=[],contacts=[]}=data;
    const peers=new Map(online.map(person=>[person.id,{...person,online:true}]));
    for(const person of contacts)peers.set(person.id,{...peers.get(person.id),...person});
    for(const person of incoming)peers.set(person.id,{...peers.get(person.id),...person});
    const snapshot=JSON.stringify([names,[...peers.values()],data.chat]);
    if(snapshot!==lastPeople){
      list.innerHTML=[...peers.values()].map(person=>`<li>
        ${person.online?'<span class="presence-dot" aria-hidden="true"></span>':''}<span>${esc(person.name)}${person.is_teacher?' · Klassenlehrer':''}</span>
        <div class="presence-actions">
          ${(data.chat||person.is_teacher||sessionUser.role==='teacher')?`<button type="button" class="secondary" data-chat-peer="${esc(person.id)}">Chat${person.unread?` (${person.unread})`:''}</button>`:''}
          ${person.online&&!person.is_teacher&&sessionUser.role==='user'?`<button type="button" class="secondary" data-duel-peer="${esc(person.id)}">Duell</button>`:''}
        </div>
      </li>`).join('');
      count.textContent=names.length?` ${names.length}`:'';
      const unread=incoming.reduce((sum,person)=>sum+person.unread,0);
      button.textContent='';
      const dot=document.createElement('span');
      dot.className='presence-dot';
      dot.setAttribute('aria-hidden','true');
      button.append(dot,' Online',count);
      if(unread)button.append(` · ${unread} neu`);
      lastPeople=snapshot;
    }
    status.textContent=names.length||incoming.length||contacts.length?'':'Ausser dir ist gerade niemand online.';
    if(peer&&!data.chat&&sessionUser.role!=='teacher'&&!peers.get(peer)?.is_teacher)closeChat();
  }

  async function refresh(){
    if (document.hidden || polling) return;
    polling = true;
    try {
      showPeople(await api('/api/presence', 'POST', {}));
      lastSuccess = Date.now();
    } catch {
      if (Date.now() - lastSuccess >= 75_000) {
        list.replaceChildren();
        count.textContent = '';
        lastPeople = undefined;
        status.textContent = 'Der Online-Status ist gerade nicht verfügbar.';
      }
    } finally {
      polling = false;
    }
  }

  async function loadThread(action='read', text){
    if(!peer)return;
    const selected=peer;
    const request=++threadRequest;
    try{
      const data=await api('/api/group-chat','POST',{peerId:selected,action,...(text&&{message:text})},false);
      if(peer!==selected||request!==threadRequest)return;
      chat.querySelector('h3').textContent='Chat mit '+data.name;
      const signature=data.messages.map(message=>message.id).join(',');
      if(signature!==lastThread){
        messages.innerHTML=data.messages.map(message=>`<li class="${message.mine?'own':''}">${esc(message.text)}</li>`).join('');
        messages.scrollTop=messages.scrollHeight;
        lastThread=signature;
      }
      chatStatus.textContent='';
      if(action==='send')form.reset();
      refresh();
    }catch(error){
      if(peer===selected&&request===threadRequest)chatStatus.textContent=error.message;
    }
  }

  list.onclick=event=>{
    const duel=event.target.closest('[data-duel-peer]');
    if(duel&&typeof openDuelWith==='function'){
      show(false);
      openDuelWith(duel.dataset.duelPeer);
      return;
    }
    const target=event.target.closest('[data-chat-peer]');
    if(!target||sending)return;
    closeChat();
    peer=target.dataset.chatPeer;
    chat.hidden=false;
    chat.querySelector('h3').textContent='Chat';
    loadThread();
    form.elements.message.focus();
  };
  chat.querySelector('[data-close-chat]').onclick=()=>{closeChat();button.focus();};
  form.onsubmit=async event=>{
    event.preventDefault();
    const text=form.elements.message.value.trim();
    if(!text||sending)return;
    sending=true;
    const submit=form.querySelector('button');
    submit.disabled=true;
    try{await loadThread('send',text);}
    finally{sending=false;submit.disabled=false;}
  };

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
  setInterval(()=>{
    if(!document.hidden&&!panel.hidden&&peer&&!sending)loadThread();
    else if(!document.hidden&&!panel.hidden)refresh();
  },4000);
  refresh();
})();
