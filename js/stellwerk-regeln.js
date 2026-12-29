'use strict';
// ---------------------------------------------------------------------------
// Stellwerk – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Züge fahren von links nach rechts. Man stellt Weichen (set: 0 oder 1) und Signale (stop: 0 oder 1), damit jeder am richtigen Ziel ankommt
// und sich an den Einmündungen keine zwei treffen. Lokführer halten vor roten Signalen, vor Kühen und hinter dem Zug auf ihrem eigenen Gleis –
// aber nicht vor Zügen, die von der anderen Seite in dieselbe Einmündung fahren.
// Gleisplan: node [x, y] im Feld 16 × 9, edge [von, nach, …Zwischenpunkte], in = Einfahrten, out = Ziele, sig = Kanten mit Signal am Ende.
// Zufall kommt nur aus S.rng. Ein Zug merkt sich seinen Weg (way: Kanten, die letzte ist die aktuelle) und wie weit sein Kopf darauf ist (pos).
// ---------------------------------------------------------------------------
const StellwerkRegeln = (() => {
  const LONG = 240, LIVES = 5, GAP = .55, QUEUE = 3, POST = 1.35;      // Schichtlänge in Sekunden, erlaubte Beschwerden, Abstand, so viele warten höchstens vor einer Einfahrt, so weit steht ein Signal vor dem Ende des Gleises
  const KINDS = { regio: { speed: 1.75, len: 1.7, points: 10, wait: 16 }, eil: { speed: 2.7, len: 2.1, points: 15, wait: 11 }, gueter: { speed: 1.25, len: 3.1, points: 12, wait: 24 } };
  const PLANS = {
    dorf: { node: { a: [0, 4.5], w1: [4.6, 4.5], w2: [8.8, 4.5], A: [16, 1.8], B: [16, 4.5], C: [16, 7.2] }, in: ['a'], out: ['A', 'B', 'C'],
      edge: [['a', 'w1'], ['w1', 'w2'], ['w1', 'A', 6.8, 1.8], ['w2', 'B'], ['w2', 'C', 11, 7.2]], sig: [0] },
    stadt: { node: { a: [0, 2.3], b: [0, 6.7], s1: [2.8, 2.3], m1: [6, 6.7], s2: [7.6, 6.7], m2: [10.4, 2.3], s3: [11.8, 2.3], s4: [11.8, 6.7], A: [16, 1], B: [16, 3.6], C: [16, 5.4], D: [16, 8] }, in: ['a', 'b'], out: ['A', 'B', 'C', 'D'],
      edge: [['a', 's1'], ['s1', 'm2'], ['s1', 'm1', 4.9, 6.1], ['b', 'm1'], ['m1', 's2'], ['s2', 's4'], ['s2', 'm2', 9.5, 2.9], ['m2', 's3'], ['s3', 'A', 13.2, 1], ['s3', 'B', 13.2, 3.6], ['s4', 'C', 13.2, 5.4], ['s4', 'D', 13.2, 8]], sig: [1, 2, 3, 6] },
    knoten: { node: { a: [0, 1.5], b: [0, 4.5], c: [0, 7.5], s1: [2, 1.5], s2: [2.6, 7.5], m1: [4.4, 4.5], m2: [5.6, 4.5], s3: [6.8, 4.5], s4: [8, 4.5], m3: [9.4, 1.5], m4: [10.6, 7.5], s5: [11.4, 1.5], s6: [12.2, 7.5], A: [16, .7], B: [16, 2.7], C: [16, 4.5], D: [16, 6.3], E: [16, 8.3] }, in: ['a', 'b', 'c'], out: ['A', 'B', 'C', 'D', 'E'],
      edge: [['a', 's1'], ['s1', 'm3'], ['s1', 'm1', 3.6, 3.9], ['b', 'm1'], ['m1', 'm2'], ['c', 's2'], ['s2', 'm4'], ['s2', 'm2', 4.7, 5.2], ['m2', 's3'], ['s3', 's4'], ['s3', 'm3', 8.5, 2.1], ['s4', 'C'], ['s4', 'm4', 9.7, 6.9], ['m3', 's5'], ['s5', 'A', 12.8, .7], ['s5', 'B', 12.8, 2.7], ['m4', 's6'], ['s6', 'D', 13.5, 6.3], ['s6', 'E', 13.5, 8.3]], sig: [1, 2, 3, 6, 7, 10, 12] },
  };
  const LEVELS = { dorf: { from: 7.4, to: 3.9 }, stadt: { from: 8, to: 4.3 }, knoten: { from: 7.6, to: 4.2 }, woche: { week: true } };
  // Dienstwoche: sieben kürzere Schichten, jeden Tag dichter und mit einer Besonderheit. Die Geduld geht mit in den nächsten Tag, REST kommt über Nacht zurück
  // nebel: Ziel erst kurz nach der Einfahrt zu erkennen; markt: jeder zweite Zug will zum dritten Ziel (Markt); klemmt: Weichen klemmen; feierabend: dichter Verkehr von 16 bis 19 Uhr; kuehe: mehr Kühe
  const DAY = 150, REST = 1, MARKET = 2, WEEK = [
    { plan: 'dorf', from: 7.6, to: 4.8, twist: [] }, { plan: 'dorf', from: 7, to: 4.2, twist: ['nebel'] }, { plan: 'stadt', from: 7.8, to: 4.8, twist: ['markt'] }, { plan: 'stadt', from: 7.4, to: 4.6, twist: ['klemmt'] },
    { plan: 'knoten', from: 8.2, to: 5.2, twist: ['feierabend'] }, { plan: 'knoten', from: 7.8, to: 4.9, twist: ['kuehe'] }, { plan: 'knoten', from: 7.4, to: 4.6, twist: ['klemmt', 'feierabend', 'kuehe'] },
  ];
  const today = S => (LEVELS[S.level].week ? WEEK[S.day] : null), has = (S, what) => !!today(S) && today(S).twist.includes(what), long = S => (LEVELS[S.level].week ? DAY : LONG);
  // Aus dem Plan: Linien mit Längen, Weichen (Knoten mit zwei Ausgängen), Einmündungen und wohin man für welches Ziel muss
  const built = new Map();
  function plan(S) {      // Partie oder Name des Plans
    const level = typeof S === 'string' ? S : LEVELS[S.level].week ? WEEK[S.day].plan : S.level; let P = built.get(level); if (P) return P; const raw = PLANS[level];
    const edge = raw.edge.map(([a, b, ...mid]) => { const pts = [raw.node[a]]; for (let i = 0; i < mid.length; i += 2) pts.push([mid[i], mid[i + 1]]); pts.push(raw.node[b]); const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); return { a, b, pts, seg, len: seg.reduce((x, y) => x + y, 0) }; });
    const outOf = n => edge.map((e, i) => (e.a === n ? i : -1)).filter(i => i >= 0), into = n => edge.map((e, i) => (e.b === n ? i : -1)).filter(i => i >= 0);
    const names = Object.keys(raw.node), switches = names.filter(n => outOf(n).length === 2), merges = names.filter(n => into(n).length === 2);
    const far = (n, goal) => (n === goal ? 0 : Math.min(Infinity, ...outOf(n).map(i => edge[i].len + far(edge[i].b, goal))));
    const lead = Object.fromEntries(switches.map(n => [n, raw.out.map(g => { const [x, y] = outOf(n).map(i => edge[i].len + far(edge[i].b, g)); return x === Infinity && y === Infinity ? -1 : x <= y ? 0 : 1; })]));
    P = { ...raw, edge, outOf, into, switches, merges, lead, reach: Object.fromEntries(raw.in.map(n => [n, raw.out.map((g, k) => (far(n, g) < Infinity ? k : -1)).filter(k => k >= 0)])) };
    built.set(level, P); return P;
  }
  function spot(e, d) { let i = 0; d = Math.max(0, Math.min(e.len, d)); while (i < e.seg.length - 1 && d > e.seg[i]) d -= e.seg[i++]; const [a, b] = [e.pts[i], e.pts[i + 1]], u = e.seg[i] ? d / e.seg[i] : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  // Punkt auf dem Zug, back Einheiten hinter dem Kopf
  function along(S, T, back) { const P = plan(S); let i = T.way.length - 1, d = T.pos - back; while (d < 0 && i > 0) d += P.edge[T.way[--i]].len; const e = P.edge[T.way[i]]; if (d < 0) { const [x, y, a] = spot(e, 0); return [x + Math.cos(a) * d, y + Math.sin(a) * d, a]; } return spot(e, d); }

  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  function roll(S) { const r = makeRand(S.rng)(); S.rng = Math.floor(r * 4294967296); return r; }
  function create(level, rand) {
    const S = { v: 1, level, status: 'neu', t: 0, rng: Math.floor(rand() * 4294967296), day: 0, rest: false, lives: LIVES, points: 0, right: 0, wrong: 0, late: 0, row: 0 };
    open(S); return S;
  }
  // Eine Schicht beginnt: leere Gleise, alles auf Anfang
  function open(S) {
    const P = plan(S); Object.assign(S, { clock: 0, next: 1, no: 1, set: P.switches.map(() => 0), stop: P.sig.map(() => 0), trains: [], queue: P.in.map(() => []), cow: null, cowAt: has(S, 'kuehe') ? 22 : 60, jam: null, jamAt: has(S, 'klemmt') ? 18 : 1e5 });
  }
  // Nächster Tag der Dienstwoche
  function morning(S) { if (!S.rest || !playing(S)) return false; S.day++; S.rest = false; S.lives = Math.min(LIVES, S.lives + REST); open(S); return true; }
  const part = S => Math.min(1, S.clock / long(S));
  // Uhrzeit der Schicht: 6 bis 22 Uhr
  const hour = S => 6 + 16 * part(S);
  function spawn(S) {
    const P = plan(S), i = Math.floor(roll(S) * P.in.length), r = roll(S), u = part(S), kind = u > .32 && r < .2 ? 'gueter' : u > .16 && r > .72 ? 'eil' : 'regio', can = P.reach[P.in[i]], last = S.queue[i];
    if (last.length >= QUEUE) { S.lives--; S.row = 0; return ['stau']; }
    const aim = has(S, 'markt') && roll(S) < .5 ? MARKET : can[Math.floor(roll(S) * can.length)];
    last.push({ id: S.no++, kind, to: aim, way: [P.edge.findIndex(e => e.a === P.in[i])], pos: 0, v: KINDS[kind].speed, age: 0, stuck: 0 });
    return ['kommt'];
  }
  const cars = T => KINDS[T.kind].len;
  // Liegt der Zug über einem Knoten? Dann ist die Weiche dort verriegelt
  function over(S, T, n) { const P = plan(S); let d = T.pos; for (let i = T.way.length - 1; i >= 0; i--) { if (P.edge[T.way[i]].a === n) return d < cars(T) + .15; d += i ? P.edge[T.way[i - 1]].len : 99; if (d > cars(T) + 12) break; } return P.edge[T.way[T.way.length - 1]].b === n && P.edge[T.way[T.way.length - 1]].len - T.pos < .3; }
  const locked = (S, k) => { const n = plan(S).switches[k]; return S.trains.some(T => over(S, T, n)); };
  // Klemmt die Weiche, braucht es mehrere Versuche: 'klemmt', bis sie nachgibt
  function flip(S, k) { if (!playing(S) || !isInt(k, 0, S.set.length - 1) || locked(S, k)) return false; if (S.jam && S.jam.k === k) { if (--S.jam.left > 0) return 'klemmt'; loosen(S); } S.set[k] = 1 - S.set[k]; return true; }
  const loosen = S => { S.jam = null; S.jamAt = S.clock + 24 + roll(S) * 16; };
  function signal(S, k) { if (!playing(S) || !isInt(k, 0, S.stop.length - 1)) return false; S.stop[k] = 1 - S.stop[k]; return true; }
  function shoo(S) { if (!S.cow) return false; S.cow = null; S.cowAt = S.clock + (has(S, 'kuehe') ? 14 + roll(S) * 12 : 34 + roll(S) * 30); return true; }

  // Freie Strecke vor dem Kopf: bis zum roten Signal, zur Kuh oder zum Ende des Vorausfahrenden auf demselben Weg
  function free(S, T) {
    const P = plan(S); let room = 99, d = 0, k = T.way[T.way.length - 1], from = T.pos;
    for (let hop = 0; hop < 3 && d < 6; hop++) {
      const e = P.edge[k], left = e.len - from, sg = P.sig.indexOf(k);
      if (sg >= 0 && S.stop[sg] && left > POST - .4) room = Math.min(room, Math.max(0, d + left - POST));
      if (S.cow && S.cow.edge === k && S.cow.at > from) room = Math.min(room, d + S.cow.at - from - .5);
      for (const O of S.trains) {
        if (O === T) continue; const i = O.way.lastIndexOf(k); if (i < 0) continue;
        let head = O.pos; for (let j = O.way.length - 1; j > i; j--) head += P.edge[O.way[j - 1]].len;      // Kopf, gemessen ab Anfang dieser Kante
        const tail = head - cars(O); if (head <= from && !(hop && head >= 0)) continue; if (O.way.length - 1 === i && hop === 0 && O.pos <= T.pos) continue;
        // Beim Blick über eine Einmündung zählt nur, wer schon ganz durch ist; die andere Seite sieht der Lokführer nicht
        if (hop && tail < 0 && O.way[i - 1] !== T.way[T.way.length - 1] && d < 3) continue;
        room = Math.min(room, d + tail - from - GAP);
      }
      d += left; from = 0; const n = e.b, outs = P.outOf(n); if (!outs.length) break; k = outs.length === 2 ? outs[S.set[P.switches.indexOf(n)]] : outs[0];
    }
    return room;
  }
  // Ein Zeitschritt; liefert Ereignisse: 'kommt', 'an' (pünktlich), 'spaet', 'falsch', 'rumms', 'stau', 'kuh', 'klemmt', 'tag' (Schicht der Dienstwoche geschafft, weiter mit morning), 'ende' – mit Zug und Ort in S.last
  function step(S, dt) {
    if (!playing(S) || S.rest) return []; S.status = 'laeuft'; const P = plan(S), news = [], end = long(S); S.clock += dt;
    if (S.clock < end && S.clock >= S.next) { const L = today(S) || LEVELS[S.level], rush = has(S, 'feierabend') && hour(S) >= 16 && hour(S) < 19 ? .78 : 1, gap = (L.from + (L.to - L.from) * part(S)) * rush; S.next = S.clock + gap * (.75 + .5 * roll(S)); news.push(...spawn(S)); }
    if (!S.cow && S.clock >= S.cowAt && S.clock < end - 10) { const k = P.edge.map((e, i) => i).filter(i => P.edge[i].len > 3 && !P.in.includes(P.edge[i].a)); const i = k[Math.floor(roll(S) * k.length)]; if (!S.trains.some(T => T.way.slice(-2).includes(i))) { S.cow = { edge: i, at: P.edge[i].len * .5, till: S.clock + 13 }; news.push('kuh'); } else S.cowAt = S.clock + 2; }
    if (S.cow && S.clock > S.cow.till) shoo(S);
    if (!S.jam && S.clock >= S.jamAt && S.clock < end - 8) { S.jam = { k: Math.floor(roll(S) * S.set.length), left: 3 }; news.push('klemmt'); }
    // Wartende einlassen, sobald die Einfahrt frei ist
    S.queue.forEach(q => { q.forEach(T => { T.age += dt; }); if (q.length && !S.trains.some(O => O.way[0] === q[0].way[0] && O.way.length === 1 && O.pos - cars(O) < GAP + .2) && !S.trains.some(O => O.way.length === 2 && O.way[0] === q[0].way[0] && O.pos + P.edge[O.way[0]].len - cars(O) < GAP + .2)) S.trains.push(q.shift()); });
    for (const T of S.trains) {
      const K = KINDS[T.kind], room = free(S, T), goal = room <= .02 ? 0 : Math.min(K.speed, room * 2.2);
      T.v += Math.max(-7 * dt, Math.min(2.4 * dt, goal - T.v)); if (room <= .02) T.v = 0; T.pos += Math.min(T.v * dt, Math.max(0, room)); T.age += dt; T.stuck = T.v < .1 ? T.stuck + dt : 0;
      let e = P.edge[T.way[T.way.length - 1]];
      if (T.pos >= e.len && !T.gone) {
        const outs = P.outOf(e.b);
        if (!outs.length) { T.gone = true; arrive(S, T, e.b, news); continue; }
        // In der Einmündung ist noch jemand von der anderen Seite: Zusammenstoß
        const foe = P.merges.includes(e.b) && S.trains.find(O => O !== T && !O.gone && O.way.some((k, i) => P.edge[k].a === e.b && O.way[i - 1] !== T.way[T.way.length - 1] && O.way[i - 1] !== undefined) && over(S, O, e.b) && P.edge[O.way[O.way.length - 1]].b !== e.b);
        if (foe) { T.gone = foe.gone = true; S.lives -= 2; S.row = 0; S.last = { at: P.node[e.b].slice(), to: T.to }; news.push('rumms'); continue; }
        T.pos -= e.len; T.way.push(outs.length === 2 ? outs[S.set[P.switches.indexOf(e.b)]] : outs[0]); if (T.way.length > 9) T.way.shift();
      }
    }
    S.trains = S.trains.filter(T => !T.gone);
    if (S.lives <= 0) { S.lives = 0; S.status = 'verloren'; news.push('ende'); } else if (S.clock >= end && !S.trains.length && S.queue.every(q => !q.length)) { S.points += S.lives * (today(S) ? 10 : 20); if (today(S) && S.day < WEEK.length - 1) { S.rest = true; news.push('tag'); } else { S.status = 'gewonnen'; news.push('ende'); } }
    return news;
  }
  function arrive(S, T, n, news) {
    const P = plan(S), K = KINDS[T.kind], hit = P.out.indexOf(n) === T.to; S.last = { at: P.node[n].slice(), to: T.to, got: 0 };
    if (!hit) { S.wrong++; S.lives--; S.row = 0; news.push('falsch'); return; }
    const slow = T.age > K.wait; S.right++; S.row = slow ? 0 : S.row + 1; if (slow) S.late++;
    S.last.got = (slow ? Math.round(K.points * .4) : K.points) + (S.row && S.row % 5 === 0 ? 10 : 0); S.points += S.last.got; news.push(slow ? 'spaet' : 'an');
  }

  // Im Nebel erkennt man das Ziel erst, wenn der Zug ein Stück gefahren ist
  const known = (S, T) => !has(S, 'nebel') || T.way.length > 1 || T.pos >= 1.5;
  // Was ein umsichtiger Fahrdienstleiter als Nächstes täte (Vorspieler und Test): { flip }, { signal }, { shoo } oder null
  function advise(S) {
    const P = plan(S); if (S.cow && S.trains.some(T => { const w = T.way[T.way.length - 1]; return w === S.cow.edge || P.edge[w].b === P.edge[S.cow.edge].a; })) return { shoo: true };
    // Einmündungen: Kommen von beiden Seiten welche, wartet der, der später da ist
    for (const m of P.merges) {
      const sides = P.into(m), soon = sides.map(k => S.trains.filter(T => T.way[T.way.length - 1] === k).sort((a, b) => b.pos - a.pos)[0]), busy = side => S.trains.some(T => T.way.some((k, i) => i && P.edge[k].a === m && T.way[i - 1] !== side) && over(S, T, m)), eta = T => (T ? (P.edge[T.way[T.way.length - 1]].len - T.pos) / KINDS[T.kind].speed - T.stuck * .3 : 99);
      for (const [a, b] of [[0, 1], [1, 0]]) {
        const sg = P.sig.indexOf(sides[a]), me = soon[a], foe = soon[b]; if (sg < 0) continue;
        const clash = me && (busy(sides[a]) && eta(me) < 3.2 || (foe && (eta(foe) < eta(me) || (eta(foe) === eta(me) && a)) && eta(me) - eta(foe) < cars(foe) / KINDS[foe.kind].speed + 1.4));
        if (clash && !S.stop[sg]) return { signal: sg }; if (!clash && S.stop[sg]) return { signal: sg };
      }
    }
    // Weichen: immer für den nächsten Zug, der darauf zufährt
    let best = null, near = 1e9;
    P.switches.forEach((n, k) => {
      const come = S.trains.filter(T => { const e = P.edge[T.way[T.way.length - 1]]; return e.b === n; }).sort((a, b) => b.pos - a.pos)[0]; if (!come || !known(S, come) || locked(S, k)) return;
      const want = P.lead[n][come.to], d = P.edge[come.way[come.way.length - 1]].len - come.pos; if (want >= 0 && want !== S.set[k] && d < near) { best = { flip: k }; near = d; }
    });
    return best;
  }

  function sanitize(raw) {
    const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b; if (!baseOk(raw, LEVELS)) return null;
    // Partien von vor der Dienstwoche kennen Tag und klemmende Weiche noch nicht
    raw = { day: 0, rest: false, jam: null, jamAt: 1e5, ...raw }; if (!isInt(raw.day, 0, LEVELS[raw.level].week ? WEEK.length - 1 : 0) || typeof raw.rest !== 'boolean' || (raw.rest && (!LEVELS[raw.level].week || raw.day === WEEK.length - 1))) return null;
    const P = plan(raw); if (!num(raw.jamAt, 0, 1e6) || !(raw.jam === null || (raw.jam && isInt(raw.jam.k, 0, P.switches.length - 1) && isInt(raw.jam.left, 1, 3)))) return null;
    if (!isInt(raw.rng, 0, 4294967295) || !num(raw.clock, 0, 1e5) || !num(raw.next, 0, 1e5) || !isInt(raw.no, 1, 1e5) || !intList(raw.set, P.switches.length, 0, 1) || !intList(raw.stop, P.sig.length, 0, 1) || !isInt(raw.lives, 0, LIVES) || !num(raw.cowAt, 0, 1e5)) return null;
    for (const k of ['points', 'right', 'wrong', 'late', 'row']) if (!isInt(raw[k], 0, 1e6)) return null;
    const okTrain = T => T && Object.hasOwn(KINDS, T.kind) && isInt(T.id, 0, 1e5) && isInt(T.to, 0, P.out.length - 1) && Array.isArray(T.way) && T.way.length && T.way.length < 12 && T.way.every((k, i) => isInt(k, 0, P.edge.length - 1) && (!i || P.edge[T.way[i - 1]].b === P.edge[k].a)) && num(T.pos, 0, 40) && num(T.v, 0, 9) && num(T.age, 0, 1e5) && num(T.stuck, 0, 1e5);
    if (!Array.isArray(raw.trains) || raw.trains.length > 40 || !raw.trains.every(okTrain) || !Array.isArray(raw.queue) || raw.queue.length !== P.in.length || !raw.queue.every(q => Array.isArray(q) && q.length <= QUEUE && q.every(okTrain))) return null;
    if (raw.cow !== null && !(raw.cow && isInt(raw.cow.edge, 0, P.edge.length - 1) && num(raw.cow.at, 0, 40) && num(raw.cow.till, 0, 1e5))) return null;
    const train = ({ id, kind, to, way, pos, v, age, stuck }) => ({ id, kind, to, way: way.slice(), pos, v, age, stuck });
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, rng: raw.rng, day: raw.day, rest: raw.rest, lives: raw.lives, points: raw.points, right: raw.right, wrong: raw.wrong, late: raw.late, row: raw.row, clock: raw.clock, next: raw.next, no: raw.no, set: raw.set.slice(), stop: raw.stop.slice(), trains: raw.trains.map(train), queue: raw.queue.map(q => q.map(train)), cow: raw.cow && { edge: raw.cow.edge, at: raw.cow.at, till: raw.cow.till }, cowAt: raw.cowAt, jam: raw.jam && { k: raw.jam.k, left: raw.jam.left }, jamAt: raw.jamAt };
  }
  return { LONG, LIVES, WEEK, DAY, REST, today, has, known, morning, POST, KINDS, LEVELS, plan, spot, along, cars, create, hour, part, locked, flip, signal, shoo, step, advise, sanitize };
})();
