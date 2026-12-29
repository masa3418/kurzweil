'use strict';
// ---------------------------------------------------------------------------
// Minigolf – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Eine Runde sind neun Bahnen. Jede Bahn liegt in einem Feld von 16 × 10 Einheiten (am Handy dreht die Oberfläche es).
// Gerechnet wird in festen Schritten; bewegte Hindernisse hängen nur von S.clock ab. Gleicher Schlag zur gleichen Zeit → gleicher Weg.
// Bahn: floor (Umriss, Bande ringsum), block (Klötze), post [x, y, r], sand/water/slope als Rechtecke [x, y, w, h, …Schub], mill [x, y, r, Umdrehungen/s],
// slide [x, y, w, h, dx, dy, Dauer], pipe [x, y, zu x, zu y, Richtung, Tempo], tee, cup, par
// ---------------------------------------------------------------------------
const GolfRegeln = (() => {
  const W = 16, H = 10, BALL = .2, CUP = .34, STEP = 1 / 240, MAX = 13, HOLES = 9, LIMIT = 8;
  const ROLL = 1.5, DRAG = .34, SAND = 8.5, BOUNCE = .78, CATCH = 5.4;      // Rollwiderstand, Luft, Sand, Bande, so schnell darf der Ball ins Loch
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const B = (name, par, tee, cup, floor, more = {}) => ({ name, par, tee, cup, floor, block: [], post: [], sand: [], water: [], slope: [], mill: [], slide: [], pipe: [], ...more });
  const COURSES = {
    park: [
      B(['Der Anfang', 'The beginning'], 2, [2, 5], [13.6, 5], box(1, 3.4, 14, 3.2)),
      B(['Um die Ecke', 'Round the corner'], 2, [2.2, 7.6], [13.4, 2.4], [[1, 6], [9.6, 6], [9.6, 1], [15, 1], [15, 4], [12.8, 9], [1, 9]]),
      B(['Zwei Bäume', 'Two trees'], 2, [2, 5], [14, 5], box(1, 2, 14, 6), { post: [[6.4, 4.2, .75], [9.8, 5.9, .75]] }),
      B(['Sandkasten', 'Sandpit'], 2, [2, 3], [13.6, 7.2], box(1, 1, 14, 8), { sand: [[6, 3.4, 4, 5.6]], block: [box(6, 1, .5, 2.4)] }),
      B(['Der Hügel', 'The hill'], 2, [2, 5], [13.8, 5], box(1, 2.8, 14, 4.4), { slope: [[5, 2.8, 2.6, 4.4, -5, 0], [7.6, 2.8, 2.6, 4.4, 5, 0]] }),
      B(['Zickzack', 'Zigzag'], 3, [2, 2.6], [14, 7.4], box(1, 1, 14, 8), { block: [box(5, 1, .5, 5.4), box(10, 3.6, .5, 5.4)] }),
      B(['Gartentor', 'Garden gate'], 2, [2, 5], [13.8, 5], box(1, 2, 14, 6), { block: [box(8, 2, .6, 2.3), box(8, 5.7, .6, 2.3)], post: [[11, 5, .5]] }),
      B(['Die Mühle', 'The windmill'], 3, [2, 5], [14, 5], [[1, 3], [6.4, 3], [7.2, 4], [9.2, 4], [10, 3], [15, 3], [15, 7], [10, 7], [9.2, 6], [7.2, 6], [6.4, 7], [1, 7]], { mill: [[8.2, 5, .95, .2]] }),
      B(['Der große Bogen', 'The big bend'], 3, [2.2, 2.4], [2.6, 7.6], [[1, 1], [12, 1], [15, 3.4], [15, 6.6], [12, 9], [1, 9], [1, 6], [10.6, 6], [11.6, 5], [10.6, 4], [1, 4]]),
    ],
    see: [
      B(['Steg', 'The pier'], 2, [2, 5], [14, 5], box(1, 3, 14, 4), { water: [[4.6, 3, 6, 1.1], [4.6, 5.9, 6, 1.1]] }),
      B(['Kleine Bucht', 'Little bay'], 2, [2.2, 7.8], [13.6, 7.8], box(1, 1, 14, 8), { water: [[5.4, 5, 5, 4]] }),
      B(['Zwei Teiche', 'Two ponds'], 4, [2, 2.4], [14, 7.6], box(1, 1, 14, 8), { water: [[4.8, 1, 2.2, 4.2], [9, 4.8, 2.2, 4.2]] }),
      B(['Fähre', 'The ferry'], 2, [2, 5], [14, 5], box(1, 2.6, 14, 4.8), { slide: [[7.4, 2.7, 1.1, 1.9, 0, 2.8, 4.4]] }),
      B(['Strömung', 'The current'], 2, [2, 7.4], [13.8, 7.4], box(1, 1.6, 14, 7), { slope: [[5, 1.6, 6, 7, 0, 3.2]], water: [[5, 7.8, 6, .8]] }),
      B(['Rohrpost', 'Pipe mail'], 2, [2, 2.6], [13.8, 7.6], box(1, 1, 14, 8), { block: [box(7.6, 1, .8, 8)], pipe: [[6.6, 7.6, 9.4, 2.6, 0, 5]] }),
      B(['Sandbank', 'Sandbank'], 3, [2, 5], [14, 5], box(1, 1, 14, 8), { sand: [[5.6, 1, 4.6, 2.6], [5.6, 6.4, 4.6, 2.6]], water: [[7, 3.6, 1.9, 2.8]] }),
      B(['Leuchtturm', 'Lighthouse'], 2, [2, 5], [13.8, 5], box(1, 1.4, 14, 7.2), { post: [[8, 5, 1.2]], water: [[7.2, 1.4, 1.6, .9], [7.2, 7.7, 1.6, .9]] }),
      B(['Hafenrunde', 'Harbour tour'], 4, [2.2, 7.8], [13.6, 2.4], [[1, 1], [15, 1], [15, 9], [1, 9]], { block: [box(5, 3.6, .5, 5.4), box(10.4, 1, .5, 5.4)], water: [[5.5, 7.7, 2.4, 1.3]], slide: [[6, 4.6, 1.4, .45, 2.4, 0, 4]] }),
    ],
    burg: [
      B(['Zugbrücke', 'Drawbridge'], 3, [2, 5], [14, 5], box(1, 2, 14, 6), { water: [[7, 2, 2, 1.8], [7, 6.2, 2, 1.8]], mill: [[8, 5, .85, .25]] }),
      B(['Zinnen', 'Battlements'], 3, [2, 2.4], [14, 2.4], box(1, 1, 14, 8), { block: [box(4.6, 1, .7, 5), box(7.7, 4, .7, 5), box(10.8, 1, .7, 5)] }),
      B(['Doppelmühle', 'Twin mills'], 3, [2, 5], [14, 5], box(1, 3.6, 14, 2.8), { mill: [[6, 5, 1.2, .24], [10, 5, 1.2, -.24]] }),
      B(['Kanonenkugel', 'Cannonball'], 2, [2, 7.6], [13.8, 7.6], box(1, 1, 14, 8), { block: [box(7.4, 1, 1.2, 8)], pipe: [[5.8, 2.4, 9.6, 2.4, 60, 8]], sand: [[10.4, 1, 4.6, 2]] }),
      B(['Rampe', 'The ramp'], 2, [2, 5], [13.6, 5], box(1, 2, 14, 6), { slope: [[4.4, 2, 5.2, 6, -6.4, 0]], sand: [[9.6, 2, 1, 1.8], [9.6, 6.2, 1, 1.8]] }),
      B(['Kerker', 'Dungeon'], 3, [2.2, 2.4], [8, 5], box(1, 1, 14, 8), { block: [box(5, 3, 6, .5), box(5, 6.5, 6, .5), box(5, 3, .5, 4)], post: [[13, 5, .5]] }),
      B(['Wachablösung', 'Changing of the guard'], 2, [2, 5], [14, 5], box(1, 2.4, 14, 5.2), { slide: [[5.8, 2.5, .8, 1.8, 0, 3.2, 3.4], [9.6, 5.7, .8, 1.8, 0, -3.2, 3.4]] }),
      B(['Burggraben', 'The moat'], 4, [2, 5], [8.6, 5], box(1, 1, 14, 8), { water: [[5.6, 3, .8, 4], [5.6, 3, 5, .7], [5.6, 6.3, 5, .7]], post: [[13.4, 5, .6]] }),
      B(['Königsweg', 'King\'s road'], 3, [2.2, 7.8], [13.8, 2.2], [[1, 1], [15, 1], [15, 9], [1, 9]], { block: [box(4.8, 3.4, .6, 5.6), box(10.2, 1, .6, 5.6)], mill: [[7.8, 2.6, 1.3, .2]], slope: [[5.4, 6, 4.8, 3, 3, 0]], sand: [[11.6, 5.2, 3.4, 1.4]] }),
    ],
  };
  const LEVELS = { park: { course: 'park' }, see: { course: 'see' }, burg: { course: 'burg' }, zuzweit: { two: true } };
  const MIXED = [['park', 1], ['see', 0], ['park', 7], ['see', 3], ['burg', 4], ['see', 5], ['burg', 0], ['park', 8], ['burg', 6]];      // zu zweit: von jedem etwas
  const holesOf = level => (LEVELS[level].two ? MIXED.map(([c, i]) => COURSES[c][i]) : COURSES[LEVELS[level].course]);
  const themeOf = (level, i) => (LEVELS[level].two ? MIXED[i][0] : level);
  const hole = S => holesOf(S.level)[S.hole], two = S => !!LEVELS[S.level].two;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  // Feste Kanten einer Bahn, einmal ausgerechnet
  const edges = new Map();
  function walls(h) {
    let e = edges.get(h.floor); if (e) return e;
    e = []; for (const p of [h.floor, ...h.block]) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; e.push([a[0], a[1], b[0], b[1]]); });
    edges.set(h.floor, e); return e;
  }
  const within = (r, x, y) => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
  // Wo ein bewegtes Hindernis gerade steht: Schieber gleiten hin und her, Mühlen drehen sich
  function slideAt(m, t) { const u = (1 - Math.cos(t / m[6] * 2 * Math.PI)) / 2, v = Math.sin(t / m[6] * 2 * Math.PI) * Math.PI / m[6]; return { x: m[0] + m[4] * u, y: m[1] + m[5] * u, w: m[2], h: m[3], vx: m[4] * v, vy: m[5] * v }; }
  const millAt = (m, t) => t * m[3] * 2 * Math.PI;

  // Stoß gegen den nächsten Punkt (px, py) einer Fläche, die sich mit (sx, sy) bewegt
  function hit(b, px, py, r, sx = 0, sy = 0, hard = BOUNCE) {
    const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d >= r || d === 0) return 0;
    const nx = dx / d, ny = dy / d; b.x = px + nx * r; b.y = py + ny * r;
    const v = (b.vx - sx) * nx + (b.vy - sy) * ny; if (v >= 0) return 0;
    b.vx -= (1 + hard) * v * nx; b.vy -= (1 + hard) * v * ny; return -v;
  }
  function edge(b, [ax, ay, bx, by], sx, sy) {
    const ex = bx - ax, ey = by - ay, u = Math.max(0, Math.min(1, ((b.x - ax) * ex + (b.y - ay) * ey) / (ex * ex + ey * ey)));
    return hit(b, ax + ex * u, ay + ey * u, BALL, sx, sy);
  }
  // Ein Rechenschritt des Balls b = { x, y, vx, vy }; liefert '' oder was geschah: 'bande' (mit b.bump und b.by, wenn es ein Mühlenflügel war), 'wasser', 'loch', 'rohr', 'ruht'
  function roll(h, b, t, dt = STEP) {
    let ax = 0, ay = 0; const v0 = Math.hypot(b.vx, b.vy);
    for (const s of h.slope) if (within(s, b.x, b.y)) { ax += s[4]; ay += s[5]; }
    const slow = (h.sand.some(s => within(s, b.x, b.y)) ? SAND : ROLL) + DRAG * v0;
    if (v0 > 0) { const k = Math.max(0, 1 - slow * dt / v0); b.vx *= k; b.vy *= k; }
    b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    let bump = 0; b.by = '';
    for (const e of walls(h)) bump = Math.max(bump, edge(b, e, 0, 0));
    for (const p of h.post) bump = Math.max(bump, hit(b, p[0], p[1], p[2] + BALL, 0, 0, .9));
    for (const m of h.slide) {
      const r = slideAt(m, t), px = Math.max(r.x, Math.min(r.x + r.w, b.x)), py = Math.max(r.y, Math.min(r.y + r.h, b.y));
      if (px === b.x && py === b.y) { if (Math.abs(r.vy) >= Math.abs(r.vx)) b.y = r.vy > 0 ? r.y + r.h + BALL : r.y - BALL; else b.x = r.vx > 0 ? r.x + r.w + BALL : r.x - BALL; b.vx += r.vx; b.vy += r.vy; } else bump = Math.max(bump, hit(b, px, py, BALL, r.vx, r.vy));
    }
    for (const m of h.mill) {
      const a = millAt(m, t), c = Math.cos(a) * m[2], s = Math.sin(a) * m[2], w = m[3] * 2 * Math.PI;
      if (Math.hypot(b.x - m[0], b.y - m[1]) < m[2] + BALL) { const got = edge(b, [m[0] - c, m[1] - s, m[0] + c, m[1] + s], -w * (b.y - m[1]), w * (b.x - m[0])); bump = Math.max(bump, got); if (got) b.by = 'fluegel'; }
    }
    const v = Math.hypot(b.vx, b.vy);
    for (const p of h.pipe) if (Math.hypot(b.x - p[0], b.y - p[1]) < CUP + .06 && v < 9.5) { const a = p[4] * Math.PI / 180; b.x = p[2]; b.y = p[3]; b.vx = Math.cos(a) * p[5]; b.vy = Math.sin(a) * p[5]; return 'rohr'; }
    const away = Math.hypot(b.x - h.cup[0], b.y - h.cup[1]);
    if (away < CUP && v < CATCH) return 'loch';
    // Knapp am Rand vorbei: Der Ball zieht ein wenig zum Loch hin
    if (away < CUP + BALL * .6 && v < CATCH) { b.vx += (h.cup[0] - b.x) * 26 * dt; b.vy += (h.cup[1] - b.y) * 26 * dt; }
    if (h.water.some(s => within(s, b.x, b.y))) return 'wasser';
    // Ruhe erst, wenn der Ball einen Augenblick lang steht: Auf einer Schräge rollt er sonst gleich wieder an
    b.calm = v < .07 ? (b.calm || 0) + dt : 0; if (b.calm > .25) { b.vx = b.vy = 0; b.calm = 0; return 'ruht'; }
    if (bump > .25) { b.bump = bump; return 'bande'; }
    return '';
  }

  // ---------------------------------------------------------------- Partie
  function create(level) {
    const S = { v: 1, level, status: 'neu', t: 0, hole: 0, turn: 0, clock: 0, ball: null, from: null, cards: two({ level }) ? [[], []] : [[]], now: 0, points: 0 };
    lay(S); return S;
  }
  function lay(S) { const [x, y] = hole(S).tee; S.ball = { x, y, vx: 0, vy: 0 }; S.from = [x, y]; S.now = 0; }
  const moving = S => S.ball.vx !== 0 || S.ball.vy !== 0;
  // Schlag: Richtung in Grad, Kraft 0 … 1
  function shoot(S, angle, power) {
    if (!playing(S) || moving(S) || !(power > .02) || !Number.isFinite(angle)) return false;
    const a = angle * Math.PI / 180, v = speed(power);
    S.status = 'laeuft'; S.from = [S.ball.x, S.ball.y]; S.ball.vx = Math.cos(a) * v; S.ball.vy = Math.sin(a) * v; S.now++;
    return true;
  }
  const speed = p => MAX * Math.min(1, p) ** 1.25 + .3;
  // Zeit vergeht (die Hindernisse laufen immer weiter); liefert Ereignisse
  function tick(S, dt = STEP) {
    S.clock += dt; if (!playing(S)) return '';
    if (!moving(S)) {      // Ein bewegtes Hindernis schiebt auch einen ruhenden Ball an
      const h = hole(S); if (!h.mill.length && !h.slide.length) return '';
      const b = { ...S.ball }; roll({ ...h, slope: [], water: [], pipe: [], cup: [-9, -9], floor: h.floor }, b, S.clock, dt); if (Math.hypot(b.vx, b.vy) > .1) { S.ball = { x: b.x, y: b.y, vx: b.vx, vy: b.vy }; return 'bande'; } return '';
    }
    const what = roll(hole(S), S.ball, S.clock, dt);
    if (what === 'wasser') { S.ball = { x: S.from[0], y: S.from[1], vx: 0, vy: 0 }; S.now++; if (S.now >= LIMIT) return next(S, LIMIT), 'aus'; return what; }
    if (what === 'loch') { const n = S.now; next(S, n); return what; }
    if (what === 'ruht' && S.now >= LIMIT) { next(S, LIMIT); return 'aus'; }
    return what;
  }
  function next(S, n) {
    S.cards[S.turn].push(n);
    if (two(S) && S.turn === 0) { S.turn = 1; lay(S); return; }
    S.turn = 0;
    if (S.hole === HOLES - 1) { S.status = 'gewonnen'; S.ball.vx = S.ball.vy = 0; S.points = total(S, 0); return; }
    S.hole++; lay(S);
  }
  const total = (S, p) => S.cards[p].reduce((a, b) => a + b, 0);
  const parOf = (level, n = HOLES) => holesOf(level).slice(0, n).reduce((a, h) => a + h.par, 0);

  // ---------------------------------------------------------------- Weg zum Loch: Wie weit ist es von hier, um alle Hindernisse herum? Für Vorspieler und Test
  const fields = new Map(), CELL = .4, CW = Math.round(W / CELL), CH = Math.round(H / CELL);
  function field(h) {
    let f = fields.get(h); if (f) return f;
    const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
    const at = i => [(i % CW + .5) * CELL, (Math.floor(i / CW) + .5) * CELL], n = CW * CH, open = [];
    for (let i = 0; i < n; i++) { const [x, y] = at(i); open.push(inside(h.floor, x, y) && !h.block.some(p => inside(p, x, y)) && !h.water.some(r => within(r, x, y)) && !h.post.some(p => Math.hypot(x - p[0], y - p[1]) < p[2] + .1)); }
    f = new Float64Array(n).fill(Infinity); const cell = (x, y) => Math.floor(y / CELL) * CW + Math.floor(x / CELL), todo = new Set([cell(...h.cup)]); f[cell(...h.cup)] = 0;
    while (todo.size) {
      let i = -1; for (const k of todo) if (i < 0 || f[k] < f[i]) i = k; todo.delete(i);
      const cx = i % CW, cy = Math.floor(i / CW), go = (k, d) => { if (open[k] && f[i] + d < f[k] - 1e-9) { f[k] = f[i] + d; todo.add(k); } };
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && cx + dx >= 0 && cx + dx < CW && cy + dy >= 0 && cy + dy < CH) go(i + dx + dy * CW, Math.hypot(dx, dy) * CELL);
      for (const p of h.pipe) if (cell(p[2], p[3]) === i) go(cell(p[0], p[1]), .5);      // rückwärts durchs Rohr
    }
    f.at2 = (x, y) => f[Math.max(0, Math.min(n - 1, cell(x, y)))];
    fields.set(h, f); return f;
  }
  // Probeschlag: Wo landet der Ball? 'loch' zählt 0, Wasser als weit weg
  function probe(h, x, y, t, angle, power, dt = 1 / 120) {
    const a = angle * Math.PI / 180, v = speed(power), b = { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, end = t + 14;
    for (; t < end;) { t += dt; const what = roll(h, b, t, dt); if (what === 'loch') return { d: 0, x: b.x, y: b.y, t }; if (what === 'wasser') return { d: 99, x, y, t }; if (what === 'ruht') break; }
    return { d: Math.min(98, field(h).at2(b.x, b.y) + .3), x: b.x, y: b.y, t };
  }
  // Bester Schlag aus vielen Proben. fine: wie viele Richtungen
  function best(h, x, y, t, fine = 48, powers = [.22, .32, .42, .53, .65, .8, 1]) {
    let top = null; const direct = Math.atan2(h.cup[1] - y, h.cup[0] - x) * 180 / Math.PI;
    for (let k = 0; k < fine; k++) for (const power of powers) { const angle = direct + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 360 / fine, r = probe(h, x, y, t, angle, power); if (!top || r.d < top.d - 1e-9) top = { angle, power, ...r }; if (r.d === 0) return top; }
    return top;
  }

  function sanitize(raw) {
    const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
    if (!baseOk(raw, LEVELS) || !isInt(raw.hole, 0, HOLES - 1) || !isInt(raw.turn, 0, 1) || !isInt(raw.now, 0, LIMIT) || !num(raw.clock, 0, 1e7)) return null;
    const people = LEVELS[raw.level].two ? 2 : 1, done = raw.status === 'gewonnen';
    if (raw.turn >= people || !Array.isArray(raw.cards) || raw.cards.length !== people || !raw.cards.every((c, p) => intList(c, done ? HOLES : raw.hole + (p < raw.turn ? 1 : 0), 1, LIMIT))) return null;
    const b = raw.ball; if (!b || !num(b.x, 0, W) || !num(b.y, 0, H) || !Array.isArray(raw.from) || raw.from.length !== 2 || !num(raw.from[0], 0, W) || !num(raw.from[1], 0, H)) return null;
    // Rollte der Ball beim Speichern noch, liegt er wieder am Abschlag dieses Schlags; der Schlag wird nicht gezählt
    const rolling = !done && (b.vx !== 0 || b.vy !== 0);
    const S = { v: 1, level: raw.level, status: raw.status === 'verloren' ? 'neu' : raw.status, t: raw.t, hole: raw.hole, turn: raw.turn, clock: raw.clock, ball: { x: rolling ? raw.from[0] : b.x, y: rolling ? raw.from[1] : b.y, vx: 0, vy: 0 }, from: raw.from.slice(), cards: raw.cards.map(c => c.slice()), now: rolling ? Math.max(0, raw.now - 1) : raw.now, points: 0 };
    if (!Number.isFinite(field(hole(S)).at2(S.ball.x, S.ball.y)) && !done) { S.ball.x = S.from[0]; S.ball.y = S.from[1]; }
    if (done) S.points = total(S, 0);
    return S;
  }
  return { W, H, BALL, CUP, STEP, HOLES, LIMIT, LEVELS, COURSES, holesOf, themeOf, hole, two, moving, slideAt, millAt, create, shoot, tick, roll, speed, total, parOf, field, probe, best, sanitize };
})();
