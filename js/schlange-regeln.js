'use strict';
// ---------------------------------------------------------------------------
// Schlange – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Feld i = y * N + x. snake: Felder der Schlange, der Kopf zuerst. Alle Stufen haben dasselbe Feld, nur das Tempo ist anders.
// ---------------------------------------------------------------------------
const SchlangeRegeln = (() => {
  const N = 17;
  // Millisekunden je Schritt am Anfang und, nach FULL Punkten, am Ende (gemütlich bleibt gleich)
  const LEVELS = { gemuetlich: { ms: 190, end: 190 }, flott: { ms: 130, end: 90 }, rasant: { ms: 85, end: 65 } }, FULL = 40;
  const DIRS = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };
  const opposite = (a, b) => DIRS[a][0] + DIRS[b][0] === 0 && DIRS[a][1] + DIRS[b][1] === 0;
  const pace = S => { const L = LEVELS[S.level]; return L.ms - (L.ms - L.end) * Math.min(1, S.points / FULL); };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  function feed(S, rand) {
    const body = new Set(S.snake), free = [...Array(N * N).keys()].filter(i => !body.has(i));
    S.food = free.length ? free[Math.floor(rand() * free.length)] : -1;
  }
  function create(level, rand) {
    const mid = Math.floor(N / 2), S = { v: 1, level, status: 'neu', t: 0, snake: [0, 1, 2].map(k => mid * N + mid - 2 - k), dir: 'rechts', turns: [], food: -1, points: 0 };
    feed(S, rand);
    return S;
  }
  // Richtung vormerken (höchstens zwei – so klappen auch schnelle Kehren). Umdrehen auf der Stelle geht nicht.
  function steer(S, dir) {
    if (!playing(S)) return false;
    const last = S.turns.length ? S.turns[S.turns.length - 1] : S.dir;
    if (dir === last || opposite(dir, last) || S.turns.length >= 2) return false;
    S.turns.push(dir);
    return true;
  }
  // Ein Schritt: 'weiter', 'frisst' oder 'ende'. Das Feld, das der Schwanz gerade verlässt, ist frei.
  function step(S, rand) {
    if (!playing(S)) return 'ende';
    S.status = 'laeuft';
    if (S.turns.length) S.dir = S.turns.shift();
    const head = S.snake[0], x = head % N + DIRS[S.dir][0], y = Math.floor(head / N) + DIRS[S.dir][1], to = y * N + x;
    const eats = to === S.food;
    if (x < 0 || y < 0 || x >= N || y >= N || S.snake.slice(0, eats ? undefined : -1).includes(to)) { S.status = 'verloren'; return 'ende'; }
    S.snake.unshift(to);
    if (!eats) { S.snake.pop(); return 'weiter'; }
    S.points++;
    feed(S, rand);
    if (S.food < 0) { S.status = 'gewonnen'; return 'ende'; }    // das ganze Feld gefüllt
    return 'frisst';
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !Object.hasOwn(DIRS, raw.dir) || !isInt(raw.points, 0, N * N) || !Array.isArray(raw.snake)) return null;
    const s = raw.snake, next = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
    if (s.length !== raw.points + 3 || !s.every(i => isInt(i, 0, N * N - 1)) || new Set(s).size !== s.length || !s.every((c, k) => !k || next(c, s[k - 1]))) return null;
    if (playing(raw) && (!isInt(raw.food, 0, N * N - 1) || s.includes(raw.food))) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, snake: s.slice(), dir: raw.dir, turns: [], food: isInt(raw.food, -1, N * N - 1) ? raw.food : -1, points: raw.points };
  }
  const forSave = S => ({ ...S, turns: [] });

  return { N, LEVELS, FULL, DIRS, pace, create, steer, step, sanitize, forSave };
})();
