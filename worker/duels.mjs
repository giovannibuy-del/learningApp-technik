export function createDuels({ json, fail, uuid, dataset, checkAnswer, clock = Date.now }) {
  const open = ['pending', 'countdown', 'playing', 'feedback'];
  const lifetime = 24 * 60 * 60 * 1000;
  const countdown = 5000;
  const feedbackTime = 8000;
  const isPractice = topic => ['html-practice', 'css-practice'].includes(topic.course.kind);
  const decode = row => ({ ...row, data: JSON.parse(row.data) });
  const ids = row => [row.challenger_id, row.opponent_id];
  const find = (db, id) => db.prepare('SELECT * FROM duels WHERE id=?').bind(id).first();

  async function eligible(db, row) {
    const result = await db.prepare(`
      SELECT COUNT(*) AS count FROM members m JOIN topic_assignments a ON a.group_id=m.group_id
      WHERE m.id IN (?,?) AND m.active=1 AND m.role='user' AND m.group_id=? AND a.topic_id=?
    `).bind(...ids(row), row.group_id, row.topic_id).first();
    return result.count === 2;
  }

  function startRound(row, at) {
    const { data } = row;
    row.status = 'playing';
    data.startedAt = at;
    data.deadline = at + (data.questions[data.round].format === 'fill' ? 45000 : 25000);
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
      id: row.id, status: row.status, group: data.group, title: data.title, topicId: row.topic_id,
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
      const { title, question, format, answers, correct, explanation } = data.questions[data.round];
      output.question = { title, text: question, format, language: data.language, options: format === 'fill' ? [] : answers };
      output.answered = responses[player] !== null;
      if (row.status === 'feedback') {
        output.solution = { answer: answers[correct], explanation, results: responses.map(answer => answer?.right ?? null) };
      }
    }
    return output;
  }

  async function create(db, user, body) {
    if (user.role !== 'user' || !user.group_id) fail(403, 'Duelle sind für Studierende mit Kursgruppe verfügbar.');
    if (typeof body.opponentId !== 'string' || body.opponentId === user.id || typeof body.topicId !== 'string') {
      fail(400, 'Wähle einen Mitspieler und einen Lernpfad.');
    }
    const participants = await db.prepare(`
      SELECT m.id,m.name,g.name AS group_name FROM members m JOIN learning_groups g ON g.id=m.group_id
      JOIN topic_assignments a ON a.group_id=g.id
      WHERE m.id IN (?,?) AND m.active=1 AND m.role='user' AND g.id=? AND a.topic_id=?
    `).bind(user.id, body.opponentId, user.group_id, body.topicId).all();
    if (participants.results.length !== 2) fail(403, 'Person oder Lernpfad ist für dieses Duell nicht freigegeben.');
    const { data: catalog } = await dataset(db);
    const topic = catalog.topics.find(item => item.id === body.topicId);
    if (!topic || !isPractice(topic)) fail(400, 'Wähle einen HTML- oder CSS-Lernpfad.');
    const questions = topic.course.chapters.map(({ title, question, format, answers, correct, explanation }) =>
      ({ title, question, format, answers, correct, explanation }));
    const names = [user.id, body.opponentId].map(id => participants.results.find(member => member.id === id).name);
    const key = JSON.stringify([user.id, body.opponentId].sort());
    const existing = await db.prepare(`
      SELECT * FROM duels WHERE pair_key=? AND topic_id=? AND status IN ('pending','countdown','playing','feedback')
    `).bind(key, topic.id).first();
    if (existing && open.includes((await update(db, existing)).row.status)) {
      fail(409, 'Für diesen Lernpfad habt ihr bereits ein offenes Duell.');
    }
    const id = uuid();
    const now = clock();
    const data = {
      names, title: topic.course.title, language: topic.course.kind === 'css-practice' ? 'CSS' : 'HTML', group: participants.results[0].group_name, questions,
      deadline: now + lifetime, round: 0, responses: questions.map(() => [null, null])
    };
    const inserted = await db.prepare(`
      INSERT OR IGNORE INTO duels(id,challenger_id,opponent_id,group_id,topic_id,pair_key,status,created_at,data)
      VALUES(?,?,?,?,?,?,'pending',?,?)
    `).bind(id, user.id, body.opponentId, user.group_id, topic.id, key, now, JSON.stringify(data)).run();
    if (!inserted.meta.changes) fail(409, 'Für diesen Lernpfad habt ihr bereits ein offenes Duell.');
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
        JOIN members m ON m.id=d.challenger_id AND m.group_id=d.group_id AND m.active=1 AND m.role='user'
        JOIN topic_assignments a ON a.group_id=d.group_id AND a.topic_id=d.topic_id
        WHERE d.opponent_id=? AND d.group_id=? AND d.status='pending' AND d.created_at>?
      `).bind(user.id, user.group_id, clock() - lifetime).first();
      return json({ count });
    }
    if (path === '/api/duels' && method === 'POST') return create(db, user, await input());
    if (path === '/api/duels' && method === 'GET') {
      const admin = user.role === 'admin';
      const page = Math.max(0, Math.min(100000, Number.parseInt(query.get('page'), 10) || 0));
      if (admin) {
        const stale = await db.prepare(`
          SELECT d.* FROM duels d WHERE d.status IN ('pending','countdown','playing','feedback') AND (
            json_extract(d.data,'$.deadline')<=? OR (
              SELECT COUNT(*) FROM members m JOIN topic_assignments a ON a.group_id=m.group_id
              WHERE m.id IN (d.challenger_id,d.opponent_id) AND m.active=1 AND m.role='user'
                AND m.group_id=d.group_id AND a.topic_id=d.topic_id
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
        SELECT id,name FROM members WHERE group_id=? AND id<>? AND active=1 AND role='user' ORDER BY name
      `).bind(user.group_id, user.id).all();
      const assigned = await db.prepare('SELECT topic_id FROM topic_assignments WHERE group_id=?').bind(user.group_id).all();
      const allowed = new Set(assigned.results.map(row => row.topic_id));
      const { data } = await dataset(db);
      const topics = data.topics.filter(topic => allowed.has(topic.id) && isPractice(topic))
        .map(topic => ({ id: topic.id, title: topic.course.title }));
      return json({ duels, more, members: members.results, topics });
    }
    const match = /^\/api\/duels\/([a-f0-9-]{36})$/.exec(path);
    if (!match || !['GET', 'POST'].includes(method)) return json({ error: 'Nicht gefunden.' }, 404);
    const raw = await find(db, match[1]);
    if (!raw || (user.role !== 'admin' && !ids(raw).includes(user.id))) fail(404, 'Duell nicht gefunden.');
    if (method === 'POST' && user.role === 'admin') fail(403, 'Das Dashboard erlaubt nur Einsicht.');
    const body = method === 'POST' ? await input() : null;
    const { row, result } = await update(db, raw, body ? (record, now) => act(record, user, body, now) : undefined);
    if (result) fail(409, result);
    return json(user.role === 'admin' ? summary(row) : participantView(row, user));
  };
}
