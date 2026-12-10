export function installHtmlPractice(sqlite, courses) {
  installPractice(sqlite, courses, 'catalog-bz03-html-2026-11-27-v1');
}

export function installCssPractice(sqlite, courses) {
  installPractice(sqlite, courses, 'catalog-p5-css-v1', 'HTML-Kurs');
}

function installPractice(sqlite, courses, migration, groupName) {
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const applied = sqlite.prepare('SELECT 1 FROM pi_migrations WHERE name = ?');
    if (!applied.get(migration)) {
      const row = sqlite.prepare('SELECT data FROM app_state WHERE id = 1').get();
      if (row) {
        const descriptor = JSON.parse(row.data);
        let state = descriptor;
        if (descriptor.chunks) {
          const chunks = sqlite.prepare('SELECT data FROM state_chunks WHERE token = ? ORDER BY part').all(descriptor.token);
          if (chunks.length !== descriptor.chunks) throw new Error('Unvollständiger Lernstand.');
          state = JSON.parse(chunks.map(chunk => chunk.data).join(''));
        }
        const ids = new Set(state.topics.map(topic => topic.id));
        const added = courses.filter(course => !ids.has(course.id));
        if (groupName) state.topics.push(...added);
        else state.topics.unshift(...added);
        sqlite.prepare('UPDATE app_state SET data = ?, version = version + 1 WHERE id = 1').run(JSON.stringify(state));
        if (descriptor.chunks) sqlite.prepare('DELETE FROM state_chunks WHERE token = ?').run(descriptor.token);
      }
      if (groupName) {
        const assign = sqlite.prepare(`
          INSERT OR IGNORE INTO topic_assignments (group_id, topic_id)
          SELECT id, ? FROM learning_groups WHERE name = ?
        `);
        for (const course of courses) assign.run(course.id, groupName);
      }
      sqlite.prepare('INSERT INTO pi_migrations VALUES (?)').run(migration);
    }
    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}
