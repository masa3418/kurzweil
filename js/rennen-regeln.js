'use strict';
// ---------------------------------------------------------------------------
// Überholspur – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Der Wagen beschleunigt von selbst, man lenkt nur. pos: gefahrene Meter, x: Lage auf der Straße (-1 linker, 1 rechter Rand), speed in m/s.
// things: was vor einem liegt oder fährt, nach Entfernung sortiert. Strecke, Kurven und Hügel ergeben sich allein aus dem Startwert seed,
// jeder Zufall beim Aufstellen kommt aus S.rng: Gleiche Partie, gleiche Lenkung – gleiches Rennen.
// ---------------------------------------------------------------------------
const RennenRegeln = (() => {
  // Tempo am Anfang und Höchsttempo (m/s), Abstand zwischen zwei Hindernissen am Anfang und später (Sekunden Fahrt)
  const LEVELS = { gemuetlich: { from: 34, top: 50, gap: 2.1, end: 1.35 }, flott: { from: 44, top: 68, gap: 1.75, end: 1.05 }, rasant: { from: 58, top: 90, gap: 1.5, end: .85 } };
  const LIVES = 3, SECTION = 260, FULL = 9000, SCENE = 2000, KM = 1000, SCENES = 5, VIEW = 340;
  const WIDTH = { wagen: .4, laster: .54, kegel: .16, reifen: .3, oel: .34, werkzeug: .26, turbo: .34, fels: .3 }, CAR = .36;      // Breite, die Straße ist 2 breit
  const LONG = 4.6, STEER = 1.75, GRASS = 1, SPIN = 1.1, SAFE = 2.4;
  const PASS = 5, FIX = 10;                      // Punkte fürs Überholen und für Werkzeug, das man nicht mehr braucht
  // Schneller wird nur, wer etwas wagt: Turbo einsammeln oder so knapp überholen, dass kaum NEAR dazwischen passt (Punkte dazu und kurzer Schub)
  const BOOST = 1.3, TURBO = 3, NEAR = .17, CLOSE = 5, PUSH = 1.2;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  function roll(S) { const r = makeRand(S.rng)(); S.rng = Math.floor(r * 4294967296); return r; }

  // ---------------------------------------------------------------- Strecke
  const part = (S, k, n) => makeRand((S.seed + k * 7919 + n * 104729) >>> 0)();
  // Kurve (negativ = links): am Anfang geradeaus, jede Strecke für sich weich auslaufend
  function curve(S, z) {
    const k = Math.floor(z / SECTION); if (k < 1) return 0;
    const u = z / SECTION - k, r = part(S, k, 1), s = r < .22 ? 0 : (part(S, k, 2) < .5 ? -1 : 1) * (.35 + .65 * (r - .22) / .78);
    return s * Math.sin(Math.PI * u) ** 2;
  }
  const peak = (S, k) => (k < 1 ? 0 : (part(S, k, 3) - .5) * 26);
  function height(S, z) { const k = Math.floor(z / SECTION), u = z / SECTION - k, e = (1 - Math.cos(Math.PI * u)) / 2; return peak(S, k) + (peak(S, k + 1) - peak(S, k)) * e; }
  // Bis FULL Meter wird es deutlich schwerer, danach langsam weiter – irgendwann erwischt es jeden
  const more = z => Math.min(2, Math.max(0, z / FULL - 1));
  const target = S => { const L = LEVELS[S.level]; return L.from + (L.top - L.from) * Math.min(1, S.pos / FULL) ** .8 + 4 * more(S.pos); };

  function create(level, rand) {
    const S = { v: 1, level, status: 'neu', t: 0, seed: Math.floor(rand() * 4294967296), rng: Math.floor(rand() * 4294967296), pos: 0, x: 0, speed: 0, lives: LIVES, spin: 0, safe: 0, passed: 0, extra: 0, points: 0, next: 170, things: [], time: 0, splits: [], boost: 0, close: 0, turbos: 0, verge: 60 };
    fill(S);
    return S;
  }
  // Wo man ein Hindernis einholt, wenn es so weitergeht (fahrende Wagen erst viel später)
  const meet = (S, z, speed) => S.pos + (z - S.pos) / (1 - speed / target(S));
  // Neues aufstellen. Zwischen zwei Reihen liegt immer genug Fahrzeit, und jede Reihe lässt eine Lücke, durch die man bequem passt.
  // busy: Kein Wagen darf gerade dort eingeholt werden, wo schon etwas im Weg steht, sonst gäbe es manchmal kein Durchkommen.
  function fill(S) {
    // Neben der Straße liegen überall Felsen: Dort ist niemand sicher, der einfach den Hindernissen ausweichen will
    while (S.verge < S.pos + VIEW) { const side = roll(S) < .5 ? -1 : 1; for (const k of roll(S) < .45 ? [-1, 1] : [side]) S.things.push({ kind: 'fels', x: k * (1.29 + roll(S) * .06), z: S.verge + (k > 0 ? 14 : 0), speed: 0, done: 0 }); S.verge += 55 + roll(S) * 55; }
    while (S.next < S.pos + VIEW) {
      const L = LEVELS[S.level], far = Math.min(1, S.next / FULL), r = roll(S), busy = at => S.things.some(o => !o.done && o.kind !== 'fels' && Math.abs(meet(S, o.z, o.speed) - at) < target(S) * .8);
      let z = S.next; const lanes = [-.66, 0, .66], free = Math.floor(roll(S) * 3);
      const put = (kind, x, speed = 0) => S.things.push({ kind, x, z, speed, done: 0 });
      if (r >= .62 || r < .05) while (busy(z)) z += 10;
      if (S.next > 1200 && r < .05) put('werkzeug', lanes[free]);
      else if (r < .62) { const slow = .42 + roll(S) * .16, k = (free + 1 + Math.floor(roll(S) * 2)) % 3, v = target(S) * slow; if (!busy(meet(S, z, v))) put(roll(S) < .25 ? 'laster' : 'wagen', lanes[k], v); }
      else if (r < .8) lanes.forEach((x, k) => {
        // Turbo liegt da, wo es eng ist: in der einzigen Lücke
        if (k === free) { if (far > .02 && roll(S) < .6) put('turbo', x); return; }
        if (roll(S) < .5 + .3 * far || k === (free + 1) % 3) put(roll(S) < .6 ? 'kegel' : 'reifen', x + (roll(S) - .5) * .2); });
      else put(roll(S) < .6 ? 'oel' : 'reifen', lanes[free] + (roll(S) - .5) * .25);
      S.next = z + (L.gap + (L.end - L.gap) * far - .14 * more(S.next)) * (.85 + roll(S) * .5) * Math.max(L.from, target(S));
    }
  }

  // Ein Zeitschritt mit Lenkung steer (-1 … 1). Liefert, was passiert ist: Liste aus 'treffer', 'oel', 'vorbei', 'knapp', 'turbo', 'werkzeug', 'km', 'szene', 'ende'
  function step(S, steer, dt) {
    const news = []; if (!playing(S)) return news;
    S.status = 'laeuft';
    const was = S.pos, off = Math.abs(S.x) > GRASS, goal = target(S) * (S.spin > 0 ? .45 : off ? .5 : S.boost > 0 ? BOOST : 1);
    S.speed += (goal > S.speed ? Math.min(goal - S.speed, (S.speed < 25 ? 16 : S.boost > 0 ? 22 : 8) * dt) : Math.max(goal - S.speed, (S.spin > 0 || off ? -30 : -9) * dt));
    S.pos += S.speed * dt; S.time += dt; S.boost = S.spin > 0 || off ? 0 : Math.max(0, S.boost - dt);
    const pace = S.speed / LEVELS[S.level].top;
    // Kurven drücken nach außen, bei hohem Tempo mehr; wer sich dreht, lenkt kaum
    S.x += (Math.max(-1, Math.min(1, steer)) * STEER * (S.spin > 0 ? .25 : 1) * Math.min(1, S.speed / 20) - curve(S, S.pos) * .72 * pace * pace) * dt;
    S.x = Math.max(-1.35, Math.min(1.35, S.x));
    S.spin = Math.max(0, S.spin - dt); S.safe = Math.max(0, S.safe - dt);
    for (const o of S.things) {
      o.z += o.speed * dt;
      if (o.done) continue;
      const near = o.z - S.pos;
      if (near < LONG && near > -LONG / 2 && Math.abs(o.x - S.x) < (WIDTH[o.kind] + CAR) / 2) {
        if (o.kind === 'werkzeug') { o.done = 2; if (S.lives < LIVES) S.lives++; else S.extra += FIX; news.push('werkzeug'); }
        else if (o.kind === 'turbo') { o.done = 2; S.boost = TURBO; S.turbos++; news.push('turbo'); }
        else if (o.kind === 'oel') { if (!S.safe && !S.spin) { o.done = 2; S.spin = .7; news.push('oel'); } }      // Schleudern schützt nicht: Wer dabei etwas rammt, verliert ein Leben
        else if (!S.safe) {
          o.done = o.speed ? 1 : 2; S.spin = SPIN; S.safe = SAFE;
          S.lives--; S.speed *= .4; news.push('treffer'); if (!S.lives) { S.status = 'verloren'; news.push('ende'); }
        }
      } else if (near < -LONG / 2) { o.done = 1; if (o.speed) {
          S.passed++;
          const tight = Math.abs(o.x - S.x) - (WIDTH[o.kind] + CAR) / 2 < NEAR && !S.safe && !S.spin && !off;
          if (tight) { S.close++; S.extra += CLOSE; S.boost = Math.min(TURBO, S.boost + PUSH); }
          news.push(tight ? 'knapp' : 'vorbei');
        }
      }
    }
    S.things = S.things.filter(o => o.done !== 2 && o.z > S.pos - 12);
    S.points = Math.floor(S.pos / 100) + S.passed * PASS + S.extra;
    if (Math.floor(was / KM) !== Math.floor(S.pos / KM)) { S.splits.push(S.time); news.push('km'); }
    if (Math.floor(was / SCENE) !== Math.floor(S.pos / SCENE)) news.push('szene');
    fill(S);
    return news;
  }

  // Wohin ein umsichtiger Fahrer lenkt: Mitte der Lücke, die am nächsten liegt (Vorspieler und Test). skill: wie weit er vorausschaut (Sekunden)
  function aim(S, skill = 1.5) {
    const spots = []; for (let x = -.8; x <= .81; x += .1) spots.push(x);
    const ahead = S.things.filter(o => !['werkzeug', 'turbo', 'fels'].includes(o.kind) && !o.done && o.z > S.pos - LONG && (o.z - S.pos) / Math.max(6, S.speed - o.speed) < skill), tool = S.things.find(o => ['werkzeug', 'turbo'].includes(o.kind) && !o.done && o.z > S.pos);
    const cost = x => ahead.reduce((n, o) => { const room = Math.abs(o.x - x) - (WIDTH[o.kind] + CAR) / 2, t = (o.z - S.pos) / Math.max(6, S.speed - o.speed); return n + (room < .05 ? 8 : room < .16 ? 1.5 : 0) / (.35 + t); }, 0)
      + Math.abs(x - S.x) * .7 + Math.abs(x) * .25 - (tool && Math.abs(tool.x - x) < .12 ? 1.2 : 0);
    return spots.reduce((a, x) => (cost(x) < cost(a) ? x : a));
  }
  function advise(S, to = aim(S)) {
    const drift = curve(S, S.pos) * .72 * (S.speed / LEVELS[S.level].top) ** 2 / STEER;
    return Math.max(-1, Math.min(1, (to - S.x) * 7 + drift));
  }

  function sanitize(raw) {
    const num = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
    if (!baseOk(raw, LEVELS) || !isInt(raw.seed, 0, 4294967295) || !isInt(raw.rng, 0, 4294967295) || !isInt(raw.lives, 0, LIVES) || !isInt(raw.passed, 0, 1e6) || !isInt(raw.extra, 0, 1e6)) return null;
    // Partien ohne Zeitmessung: Die Uhr übernimmt die Spielzeit, frühere Zwischenzeiten sind unbekannt (0)
    if (raw.time === undefined && num(raw.pos, 0, 1e8)) raw = { ...raw, time: raw.t, splits: new Array(Math.floor(raw.pos / KM)).fill(0), boost: 0, close: 0, turbos: 0, verge: raw.pos + 200 };
    if (!num(raw.time, 0, 1e7) || !num(raw.boost, 0, 5) || !isInt(raw.close, 0, 1e6) || !isInt(raw.turbos, 0, 1e6) || !num(raw.verge, raw.pos, raw.pos + 2000) || !Array.isArray(raw.splits) || raw.splits.length !== Math.floor(raw.pos / KM) || !raw.splits.every(v => num(v, 0, 1e7))) return null;
    if (!num(raw.pos, 0, 1e8) || !num(raw.x, -1.4, 1.4) || !num(raw.speed, 0, 200) || !num(raw.spin, 0, 5) || !num(raw.safe, 0, 5) || !num(raw.next, raw.pos, raw.pos + 2000)) return null;
    if (!Array.isArray(raw.things) || raw.things.length > 60 || !raw.things.every(o => o && Object.hasOwn(WIDTH, o.kind) && num(o.x, -1.4, 1.4) && num(o.z, 0, 1e8) && num(o.speed, 0, 200) && isInt(o.done, 0, 1))) return null;
    if ((raw.lives === 0) !== !playing(raw)) return null;
    const S = create(raw.level, Math.random);
    for (const k of Object.keys(S)) S[k] = k === 'things' ? raw.things.map(({ kind, x, z, speed, done }) => ({ kind, x, z, speed, done })) : k === 'splits' ? raw.splits.slice() : raw[k];
    S.points = Math.floor(S.pos / 100) + S.passed * PASS + S.extra;
    return S;
  }
  // ---------------------------------------------------------------- Bestenliste je Stufe: die zehn besten Fahrten und die schnellste Zeit je Kilometer
  const MARKS = [1, 3, 5, 10, 20], TOP = 10;
  function tidy(raw) {
    const num = v => Number.isFinite(v) && v >= 0 && v < 1e8, r = raw && typeof raw === 'object' ? raw : {};
    return { runs: (Array.isArray(r.runs) ? r.runs : []).filter(q => q && isInt(q.points, 0, 1e7) && num(q.pos) && num(q.time) && Number.isFinite(q.at) && Math.abs(q.at) < 8e15).slice(0, TOP).map(({ points, pos, time, at }) => ({ points, pos, time, at })), fast: (Array.isArray(r.fast) ? r.fast : []).slice(0, 100).map(v => (num(v) ? v : 0)), fine: (Array.isArray(r.fine) ? r.fine : []).slice(0, 1000).map(v => (num(v) ? v : 0)) };
  }
  // Zwischenzeit eintragen; liefert den Unterschied zur bisherigen Bestzeit (null = noch keine)
  function split(board, S) { const k = S.splits.length - 1, t = S.splits[k], old = board.fast[k] || 0; while (board.fast.length < k) board.fast.push(0); if (t && (!old || t < old)) board.fast[k] = t; return old && t ? t - old : null; }
  // Schnellste Zeit alle 100 m für den laufenden Vergleich (fine[0] = 100 m; volle Kilometer stehen in fast). Nach jedem Schritt aufrufen, was = Stand davor
  const MARK = 100;
  function trace(board, S, was) {
    const k = Math.floor(S.pos / MARK); if (k === Math.floor(was / MARK) || k % (KM / MARK) === 0 || k > 1000) return;
    while (board.fine.length < k) board.fine.push(0); const old = board.fine[k - 1]; if (!old || S.time < old) board.fine[k - 1] = Math.round(S.time * 100) / 100;
  }
  // Sekunden hinter (+) oder vor (-) der Bestzeit an dieser Stelle; null, wo es keine gibt. Zwischen zwei bekannten Marken wird gemittelt; die ersten 100 m fehlen, beim Anfahren täuscht das
  function gap(board, S) {
    const per = KM / MARK, at = k => (k === 0 ? 0 : k % per ? board.fine[k - 1] : board.fast[k / per - 1]) || 0, k = Math.floor(S.pos / MARK), last = per - k % per;
    let a = k, b = k + 1; while (a > 0 && !at(a) && a > k - per) a--; while (!at(b) && b < k + last) b++;
    if (!at(b) || (a === 0 || !at(a))) return null;
    return S.time - (at(a) + (at(b) - at(a)) * (S.pos / MARK - a) / (b - a));
  }
  // Fahrt eintragen; liefert den Platz ab 1 oder 0
  function enter(board, S, at) {
    const run = { points: S.points, pos: S.pos, time: S.time, at }; if (!S.points) return 0;
    board.runs.push(run); board.runs.sort((a, b) => b.points - a.points || a.time - b.time); board.runs.length = Math.min(TOP, board.runs.length);
    return board.runs.indexOf(run) + 1;
  }
  return { LEVELS, LIVES, KM, MARKS, BOOST, CLOSE, tidy, split, trace, gap, enter, SECTION, SCENE, SCENES, VIEW, WIDTH, CAR, PASS, curve, height, target, create, step, aim, advise, sanitize };
})();
