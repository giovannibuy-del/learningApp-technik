export function createDuels({ json, fail, uuid, dataset, checkAnswer, clock = Date.now }) {
  const open = ['pending', 'countdown', 'playing', 'feedback'];
  const lifetime = 24 * 60 * 60 * 1000;
  const countdown = 5000;
  const feedbackTime = 8000;
  const isPractice = topic => ['html-practice', 'css-practice'].includes(topic.course.kind)&&topic.course.chapters.some(chapter=>!chapter.method);
  const decode = row => ({ ...row, data: JSON.parse(row.data) });
  const ids = row => [row.challenger_id, row.opponent_id];
  const find = (db, id) => db.prepare('SELECT * FROM duels WHERE id=?').bind(id).first();

  const topicIds = row => row.data.topicIds ?? [row.topic_id];
  const missingAssignments = (group, topics) => `EXISTS (
    SELECT 1 FROM json_each(${topics}) selected WHERE NOT EXISTS (
      SELECT 1 FROM topic_assignments a WHERE a.group_id=${group} AND a.topic_id=selected.value
    )
  )`;
  const storedTopics = "COALESCE(json_extract(d.data,'$.topicIds'),json_array(d.topic_id))";

  async function eligible(db, row) {
    const result = await db.prepare(`
      SELECT COUNT(*) AS count FROM members m
      WHERE m.id IN (?,?) AND m.active=1 AND m.role='user' AND m.is_teacher=0 AND m.group_id=?
      AND NOT ${missingAssignments('m.group_id','?')}
    `).bind(...ids(row), row.group_id, JSON.stringify(topicIds(row))).first();
    return result.count === 2;
  }

  function startRound(row, at) {
    const { data } = row;
    row.status = 'playing';
    data.startedAt = at;
    data.deadline = at + (data.questions[data.round].format === 'calculation' ? 120000 : data.questions[data.round].format === 'fill' ? 45000 : 25000);
  }

  function reveal(row, at) {
    row.status = 'feedback';
    row.data.deadline = at + feedbackTime;
  }

  async function advance(db, row, now) {
    if (!open.includes(row.status)) return;
    const { data } = row;
    if (row.status === 'pending' && now >= data.deadline) {
      row.status = 'expired';
    } else if (!await eligible(db, row)) {
      row.status = 'cancelled';
      data.reason = 'Konto, Kursgruppe oder Lernpfad ist nicht mehr freigegeben.';
    } else {
      while (open.includes(row.status) && row.status !== 'pending' && now >= data.deadline) {
        const at = data.deadline;
        if (row.status === 'countdown') startRound(row, at);
        else if (row.status === 'playing') reveal(row, at);
        else if (data.round + 1 === data.questions.length) row.status = 'finished';
        else {
          data.round++;
          startRound(row, at);
        }
      }
    }
    if (!open.includes(row.status)) data.deadline = null;
  }

  async function update(db, raw, action = () => {}) {
    for (let attempt = 0; raw && attempt < 8; attempt++) {
      const row = decode(raw);
      const now = clock();
      await advance(db, row, now);
      const result = action(row, now);
      const encoded = JSON.stringify(row.data);
      if (encoded === raw.data && row.status === raw.status) return { row, result };
      const write = await db.prepare('UPDATE duels SET status=?,data=?,version=version+1 WHERE id=? AND version=?')
        .bind(row.status, encoded, row.id, row.version).run();
      if (write.meta.changes) return { row, result };
      raw = await find(db, row.id);
    }
    fail(409, 'Das Duell wurde gleichzeitig geändert. Bitte erneut versuchen.');
  }

  function summary(row) {
    const { data } = row;
    const revealed = row.status === 'finished' ? data.questions.length
      : data.round + (row.status === 'feedback' ? 1 : 0);
    const players = ids(row).map((id, player) => {
      const correct = data.responses.slice(0, revealed).map(round => round[player]).filter(answer => answer?.right);
      return {
        id, name: data.names[player], correct: correct.length,
        milliseconds: correct.reduce((sum, answer) => sum + answer.milliseconds, 0)
      };
    });
    const [a, b] = players;
    const difference = a.correct - b.correct || b.milliseconds - a.milliseconds;
    return {
      id: row.id, status: row.status, group: data.group, title: data.title, topicId: topicIds(row)[0], topicIds: topicIds(row),
      players, createdAt: row.created_at, reason: data.reason, deadline: data.deadline,
      round: data.round + 1, total: data.questions.length,
      winner: row.status === 'finished' && difference ? players[difference > 0 ? 0 : 1].id : null
    };
  }

  function participantView(row, user) {
    const output = { ...summary(row), serverTime: clock() };
    const { data } = row;
    const responses = data.responses[data.round];
    const player = ids(row).indexOf(user.id);
    if (['playing', 'feedback'].includes(row.status)) {
      const { title, question, questionHtml, format, answers, correct, explanation, explanationHtml, language, givens, diagram } = data.questions[data.round];
      output.question = { title, text: question, html: questionHtml, format, language: language ?? data.language, options: format === 'fill' ? [] : format==='calculation'?answers.map(({label,unit})=>({label,unit})):answers, givens, diagram };
      output.answered = responses[player] !== null;
      if (row.status === 'feedback') {
        output.solution = { answer: format==='calculation'?answers:answers[correct], explanation, explanationHtml, results: responses.map(answer => answer?.right ?? null) };
      }
    }
    return output;
  }

  async function create(db, user, body) {
    if (user.role !== 'user' || !user.group_id) fail(403, 'Duelle sind für Studierende mit Kursgruppe verfügbar.');
    const selected=body.topicIds ?? [body.topicId];
    if (typeof body.opponentId !== 'string' || body.opponentId === user.id || !Array.isArray(selected) ||
      selected.length < 1 || selected.length > 500 || new Set(selected).size !== selected.length ||
      selected.some(id => typeof id !== 'string' || !id || id.length > 100)) {
      fail(400, 'Wähle einen Mitspieler und mindestens einen Lernpfad.');
    }
    const participants = await db.prepare(`
      SELECT m.id,m.name,g.name AS group_name FROM members m JOIN learning_groups g ON g.id=m.group_id
      WHERE m.id IN (?,?) AND m.active=1 AND m.role='user' AND m.is_teacher=0 AND g.id=?
      AND NOT ${missingAssignments('g.id','?')}
    `).bind(user.id, body.opponentId, user.group_id, JSON.stringify(selected)).all();
    if (participants.results.length !== 2) fail(403, 'Person oder Lernpfad ist für dieses Duell nicht freigegeben.');
    const { data: catalog } = await dataset(db);
    const topics = catalog.topics.filter(topic => selected.includes(topic.id) && isPractice(topic));
    if (topics.length !== selected.length) fail(400, 'Wähle freigegebene HTML- oder CSS-Lernpfade.');
    const questions = topics.flatMap(topic => topic.course.chapters.filter(chapter=>!chapter.method).map(({ title, question, questionHtml, format, answers, correct, explanation, explanationHtml, givens, diagram }) =>
      ({ title, question, questionHtml, format, answers, correct, explanation, explanationHtml, givens, diagram, language:topic.course.kind==='css-practice'?'CSS':'HTML' })));
    for(let index=questions.length-1;index>0;index--){
      const swapIndex=Math.floor(Math.random()*(index+1));
      [questions[index],questions[swapIndex]]=[questions[swapIndex],questions[index]];
    }
    const selectionKey=selected.length===1?selected[0]:'multi:'+JSON.stringify([...selected].sort());
    const names = [user.id, body.opponentId].map(id => participants.results.find(member => member.id === id).name);
    const key = JSON.stringify([user.id, body.opponentId].sort());
    const existing = await db.prepare(`
      SELECT * FROM duels WHERE pair_key=? AND topic_id=? AND status IN ('pending','countdown','playing','feedback')
    `).bind(key, selectionKey).first();
    if (existing && open.includes((await update(db, existing)).row.status)) {
      fail(409, 'Für diese Lernpfadauswahl habt ihr bereits ein offenes Duell.');
    }
    const id = uuid();
    const now = clock();
    const data = {
      names, title: topics.map(topic=>topic.course.title).join(' · '), topicIds:selected,
      group: participants.results[0].group_name, questions,
      deadline: now + lifetime, round: 0, responses: questions.map(() => [null, null])
    };
    const inserted = await db.prepare(`
      INSERT OR IGNORE INTO duels(id,challenger_id,opponent_id,group_id,topic_id,pair_key,status,created_at,data)
      VALUES(?,?,?,?,?,?,'pending',?,?)
    `).bind(id, user.id, body.opponentId, user.group_id, selectionKey, key, now, JSON.stringify(data)).run();
    if (!inserted.meta.changes) fail(409, 'Für diese Lernpfadauswahl habt ihr bereits ein offenes Duell.');
    return json({ id }, 201);
  }

  function act(row, user, body, now) {
    const { data } = row;
    if (body.action === 'accept' && row.status === 'pending' && row.opponent_id === user.id) {
      row.status = 'countdown';
      data.deadline = now + countdown;
    } else if (body.action === 'decline' && row.status === 'pending' && row.opponent_id === user.id) {
      row.status = 'declined';
      data.deadline = null;
    } else if (body.action === 'cancel' && row.status === 'pending' && row.challenger_id === user.id) {
      row.status = 'cancelled';
      data.deadline = null;
    } else if (body.action === 'answer' && row.status === 'playing' && body.round === data.round + 1) {
      const round = data.responses[data.round];
      const player = ids(row).indexOf(user.id);
      if (round[player]) return 'Du hast diese Frage bereits beantwortet.';
      round[player] = { right: checkAnswer(data.questions[data.round], body.answer).right, milliseconds: now - data.startedAt };
      if (round.every(Boolean)) reveal(row, now);
    } else {
      return 'Diese Aktion ist im aktuellen Duellzustand nicht mehr verfügbar.';
    }
  }

  return async function handle(path, method, db, user, input, query) {
    if (path === '/api/duels/invites' && method === 'GET') {
      if (user.role !== 'user' || !user.group_id) return json({ count: 0 });
      const { count } = await db.prepare(`
        SELECT COUNT(*) AS count FROM duels d
        JOIN members m ON m.id=d.challenger_id AND m.group_id=d.group_id AND m.active=1 AND m.role='user' AND m.is_teacher=0
        WHERE d.opponent_id=? AND d.group_id=? AND d.status='pending' AND d.created_at>?
        AND NOT ${missingAssignments('d.group_id',storedTopics)}
      `).bind(user.id, user.group_id, clock() - lifetime).first();
      return json({ count });
    }
    if(user.role==='teacher')fail(403,'Duelle sind für Studierende verfügbar.');
    if (path === '/api/duels' && method === 'POST') return create(db, user, await input());
    if (path === '/api/duels' && method === 'GET') {
      const admin = user.role === 'admin';
      const page = Math.max(0, Math.min(100000, Number.parseInt(query.get('page'), 10) || 0));
      if (admin) {
        const stale = await db.prepare(`
          SELECT d.* FROM duels d WHERE d.status IN ('pending','countdown','playing','feedback') AND (
            json_extract(d.data,'$.deadline')<=? OR ${missingAssignments('d.group_id',storedTopics)} OR (
              SELECT COUNT(*) FROM members m
              WHERE m.id IN (d.challenger_id,d.opponent_id) AND m.active=1 AND m.role='user' AND m.is_teacher=0
                AND m.group_id=d.group_id
            )<>2
          )
        `).bind(clock()).all();
        for (const row of stale.results) await update(db, row);
      }
      const rows = admin ? await db.prepare('SELECT * FROM duels ORDER BY created_at DESC,id LIMIT 51 OFFSET ?').bind(page * 50).all()
        : await db.prepare(`
          SELECT * FROM duels WHERE challenger_id=? OR opponent_id=?
          ORDER BY (status IN ('pending','countdown','playing','feedback')) DESC,created_at DESC,id
          LIMIT 51 OFFSET ?
        `).bind(user.id, user.id, page * 50).all();
      const duels = [];
      for (const row of rows.results.slice(0, 50)) duels.push(summary((await update(db, row)).row));
      const more = rows.results.length > 50;
      if (admin) {
        const totals = await db.prepare('SELECT status,COUNT(*) AS count FROM duels GROUP BY status').all();
        return json({ duels, more, counts: Object.fromEntries(totals.results.map(row => [row.status, row.count])) });
      }
      if (!user.group_id) return json({ duels, more });
      const members = await db.prepare(`
        SELECT id,name FROM members WHERE group_id=? AND id<>? AND active=1 AND role='user' AND is_teacher=0 ORDER BY name
      `).bind(user.group_id, user.id).all();
      const assigned = await db.prepare('SELECT topic_id FROM topic_assignments WHERE group_id=?').bind(user.group_id).all();
      const allowed = new Set(assigned.results.map(row => row.topic_id));
      const { data } = await dataset(db);
      const topics = data.topics.filter(topic => allowed.has(topic.id) && isPractice(topic))
        .map(topic => ({ id: topic.id, title: topic.course.title }));
      return json({ duels, more, members: members.results, topics });
    }
    const match = /^\/api\/duels\/([a-f0-9-]{36})$/.exec(path);
    if (!match || !['GET', 'POST', 'DELETE'].includes(method)) return json({ error: 'Nicht gefunden.' }, 404);
    const raw = await find(db, match[1]);
    if (!raw || (user.role !== 'admin' && !ids(raw).includes(user.id))) fail(404, 'Duell nicht gefunden.');
    if (method === 'DELETE') {
      if (raw.status !== 'finished') fail(409, 'Nur abgeschlossene Duelle können gelöscht werden.');
      const result = await db.prepare("DELETE FROM duels WHERE id=? AND status='finished'").bind(raw.id).run();
      if (!result.meta.changes) fail(404, 'Duell nicht gefunden.');
      return json({ ok:true });
    }
    if (method === 'POST' && user.role === 'admin') fail(403, 'Das Dashboard erlaubt nur Einsicht.');
    const body = method === 'POST' ? await input() : null;
    const { row, result } = await update(db, raw, body ? (record, now) => act(record, user, body, now) : undefined);
    if (result) fail(409, result);
    return json(user.role === 'admin' ? summary(row) : participantView(row, user));
  };
}
