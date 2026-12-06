export function createGameRules() {
  const types = {
    circuit: 'Schaltung schliessen',
    stack: 'Tag-Stack',
    resistor: 'Widerstands-Code',
    dom: 'DOM-Debugger',
  };
  const digits = ['schwarz', 'braun', 'rot', 'orange', 'gelb', 'grün', 'blau', 'violett', 'grau', 'weiss'];
  const colors = {
    schwarz: '#171b20', braun: '#754631', rot: '#da5353', orange: '#ef8b3d',
    gelb: '#f8d95f', grün: '#5fab75', blau: '#478edb', violett: '#9c6bdb',
    grau: '#98a4ae', weiss: '#f1f4f6', gold: '#c49938', silber: '#bbc5cd',
  };
  const presets = {
    circuit: [
      { title: 'Leiterbahn zur LED', grid: ['.LIL', 'IL.L', '.I.I'], turns: ['0000', '0012', '0000'], start: 1, end: 1 },
      { title: 'Versorgung umleiten', grid: ['.LIL', 'IL.I', '..IL'], turns: ['0320', '1200', '0011'], start: 1, end: 2 },
    ],
    stack: [
      { title: 'Messwert verschachteln', prompt: 'Baue einen Absatz, in dem der Messwert fett betont wird.', tags: ['<p>', '<strong>', '22.5 °C', '</strong>', '</p>'] },
      { title: 'Messstelle in einer Liste', prompt: 'Baue eine ungeordnete Liste mit einem Eintrag.', tags: ['<ul>', '<li>', 'Messstelle A', '</li>', '</ul>'] },
    ],
    resistor: [
      { title: 'Milos erster Fund', bands: ['braun', 'schwarz', 'rot', 'gold'] },
      { title: 'Aus der Bauteilkiste', bands: ['gelb', 'violett', 'braun', 'gold'] },
      { title: 'Auf der Werkbank', bands: ['rot', 'rot', 'orange', 'silber'] },
    ],
    dom: [
      {
        title: 'Das Label reparieren',
        prompt: 'Welche Zeile musst du ändern, damit das Label das Feld mit der ID sensor anspricht?',
        lines: ['<form>', '  <label for="name">Messstelle</label>', '  <input id="sensor" name="name">', '</form>'],
        line: 1, options: ['<label for="sensor">Messstelle</label>', '<label id="sensor">Messstelle</label>', '<label name="sensor">Messstelle</label>'], correct: 0,
      },
      {
        title: 'Den Link reparieren',
        prompt: 'Welche Zeile musst du ändern, damit der Link zum vorhandenen Abschnitt springt?',
        lines: ['<nav>', '  <a href=".alarm">Alarme</a>', '</nav>', '<section id="alarm">Alarme</section>'],
        line: 1, options: ['<a href="alarm">Alarme</a>', '<a href="#alarm">Alarme</a>', '<a id="alarm">Alarme</a>'], correct: 1,
      },
    ],
  };

  const text = (value, limit) => typeof value === 'string' && value.trim() && value.length <= limit;
  const texts = (values, min, max, limit) => Array.isArray(values) && values.length >= min && values.length <= max
    && values.every(value => text(value, limit));
  const within = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
  const power = band => band === 'gold' ? -1 : band === 'silber' ? -2 : digits.indexOf(band);
  const ohms = bands => (10 * digits.indexOf(bands[0]) + digits.indexOf(bands[1])) * 10 ** power(bands[2]);

  // Direction order: up, right, down, left.
  const bits = [1, 2, 4, 8];
  const offsets = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const base = { I: 5, L: 3, '.': 0 };
  function ports(tile, turns) {
    const mask = base[tile];
    return ((mask << turns) | (mask >> (4 - turns))) & 15;
  }

  function connected(level, turns) {
    let row = level.start, col = 0, enter = 3;
    const visited = new Set();
    while (row >= 0 && row < level.grid.length && col >= 0 && col < level.grid[0].length) {
      const key = row * 4 + col;
      if (visited.has(key)) return false;
      visited.add(key);
      const mask = ports(level.grid[row][col], turns[row][col]);
      if (!(mask & bits[enter])) return false;
      const exit = bits.indexOf(mask ^ bits[enter]);
      if (row === level.end && col === level.grid[0].length - 1 && exit === 1) return true;
      row += offsets[exit][0];
      col += offsets[exit][1];
      enter = (exit + 2) % 4;
    }
    return false;
  }

  function solvable(level, row = level.start, col = 0, enter = 3, visited = 0) {
    const width = level.grid[0].length;
    if (row < 0 || row >= level.grid.length || col < 0 || col >= width) return false;
    const position = 1 << (row * 4 + col);
    if (visited & position) return false;
    for (let rotation = 0; rotation < 4; rotation++) {
      const mask = ports(level.grid[row][col], rotation);
      if (!(mask & bits[enter])) continue;
      const exit = bits.indexOf(mask ^ bits[enter]);
      if (row === level.end && col === width - 1 && exit === 1) return true;
      const [dy, dx] = offsets[exit];
      if (solvable(level, row + dy, col + dx, (exit + 2) % 4, visited | position)) return true;
    }
    return false;
  }

  function validCircuit(level) {
    const { grid, turns, start, end } = level;
    if (!texts(grid, 2, 4, 4) || !grid.every(row => /^[IL.]{2,4}$/.test(row) && row.length === grid[0].length)) return false;
    if (!texts(turns, grid.length, grid.length, 4) || !turns.every(row => /^[0-3]+$/.test(row) && row.length === grid[0].length)) return false;
    return within(start, grid.length) && within(end, grid.length) && solvable(level)
      && !connected(level, turns.map(row => [...row].map(Number)));
  }

  function validLevel(kind, level) {
    if (!level || !text(level.title, 80)) return false;
    if (kind === 'circuit') return validCircuit(level);
    if (kind === 'stack') return text(level.prompt, 240) && texts(level.tags, 3, 9, 120) && new Set(level.tags).size > 1;
    if (kind === 'resistor') {
      const b = level.bands;
      return Array.isArray(b) && b.length === 4 && digits.indexOf(b[0]) > 0 && digits.includes(b[1])
        && power(b[2]) >= -2 && Object.hasOwn(colors, b[2]) && ['gold', 'silber'].includes(b[3]);
    }
    if (kind === 'dom') return text(level.prompt, 240) && texts(level.lines, 2, 9, 180)
      && within(level.line, level.lines.length) && texts(level.options, 2, 4, 180)
      && new Set(level.options).size === level.options.length && within(level.correct, level.options.length);
    return false;
  }

  function validateConfig(game) {
    if (game === undefined || game === null) return true;
    return Boolean(game && Object.hasOwn(types, game.kind) && Number.isInteger(game.seconds)
      && game.seconds >= 30 && game.seconds <= 300 && (game.levels === undefined ||
        Array.isArray(game.levels) && game.levels.length >= 1 && game.levels.length <= 12
        && game.levels.every(level => validLevel(game.kind, level))));
  }

  const resolve = course => course.game === undefined
    ? { kind: 'circuit', seconds: 180, levels: presets.circuit }
    : course.game === null ? null
      : {...course.game, levels: course.game.levels ?? presets[course.game.kind]};

  return { types, colors, presets, ohms, ports, connected, validateConfig, resolve };
}
