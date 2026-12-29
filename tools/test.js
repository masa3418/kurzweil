// Automatische Prüfung der Spielregeln – ohne Browser, ohne Abhängigkeiten.
// Aufruf: node tools/test.js            (alle Tests; Ende mit Fehlercode, wenn etwas nicht stimmt)
//         node tools/test.js sudoku     (nur Tests, deren Name den Teil enthält)
// Neue Regel oder behobener Fehler → hier einen Test ergänzen. Gehört nicht zum Spiel und nicht in den Release.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const store = new Map([['kurzweil-lang', '"de"']]);
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } };
for (const f of ['data', 'minen-regeln', 'solitaer-regeln', 'sudoku-regeln', 'doppelt-regeln', 'schiffe-regeln', 'schlange-regeln', 'farbcode-regeln', 'paare-regeln', 'schatz-regeln',
  'woerter', 'wortnetz', 'kreuzwort-regeln', 'gitter-regeln', 'licht-regeln', 'bilder-regeln', 'wuerfel-regeln', 'rennen-regeln', 'golf-regeln', 'maumau-regeln', 'stellwerk-regeln', 'vorspieler']) vm.runInThisContext(read(`js/${f}.js`), { filename: f + '.js' });
// const auf oberster Ebene eines Skripts landet nicht in globalThis – deshalb hier abholen
const { Stats, makeRand, fmtTime, MinenRegeln: M, SolitaerRegeln: K, SudokuRegeln: U, DoppeltRegeln: D, SchiffeRegeln: V, SchlangeRegeln: G, FarbcodeRegeln: F, PaareRegeln: P, SchatzRegeln: Z,
  WOERTER, Wortnetz: N, KreuzwortRegeln: X, GitterRegeln: W, LichtRegeln: L, BilderRegeln: B, WuerfelRegeln: Y, RennenRegeln: E, GolfRegeln: J, MauMauRegeln: Q, StellwerkRegeln: T0, Vorspieler } =
  vm.runInThisContext('({ Stats, makeRand, fmtTime, MinenRegeln, SolitaerRegeln, SudokuRegeln, DoppeltRegeln, SchiffeRegeln, SchlangeRegeln, FarbcodeRegeln, PaareRegeln, SchatzRegeln, WOERTER, Wortnetz, KreuzwortRegeln, GitterRegeln, LichtRegeln, BilderRegeln, WuerfelRegeln, RennenRegeln, GolfRegeln, MauMauRegeln, StellwerkRegeln, Vorspieler })');

const only = (process.argv[2] || '').toLowerCase();
let passed = 0, failed = 0;
function ok(cond, what) { if (!cond) throw new Error(what); }
const short = s => (s && s.length > 300 ? s.slice(0, 300) + ' …' : s);
function eq(got, want, what) { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) throw new Error(`${what}: erwartet ${short(b)}, bekommen ${short(a)}`); }
function test(name, fn) {
  if (only && !name.toLowerCase().includes(only)) return;
  try { fn(); passed++; console.log('  ok     ' + name); } catch (e) { failed++; console.log('  FEHLER ' + name + '\n         ' + e.message); }
}
const clone = v => JSON.parse(JSON.stringify(v));
const sum = a => a.reduce((x, y) => x + y, 0);

// ------------------------------------------------------------------ Minenfeld
// Feld mit festen Minen, z. B. field('..x', '...')
function field(...rows) {
  const S = M.create('leicht');
  Object.assign(S, { w: rows[0].length, h: rows.length, status: 'laeuft' });
  S.mine = [...rows.join('')].map(c => (c === 'x' ? 1 : 0));
  S.mines = sum(S.mine); S.open = S.mine.map(() => 0); S.flag = S.mine.map(() => 0);
  return S;
}
test('Minenfeld: erster Klick ist sicher und öffnet eine Fläche', () => {
  for (const level of Object.keys(M.LEVELS)) for (let seed = 0; seed < 60; seed++) {
    const S = M.create(level, seed % 2 === 1), i = (seed * 37) % S.mine.length;
    ok(M.open(S, i, makeRand(seed)) >= 4, 'öffnet mindestens Feld und Nachbarn');
    eq(sum(S.mine), M.LEVELS[level].mines, 'Zahl der Minen');
    eq(M.count(S, i), 0, 'keine Mine nebenan');
  }
});
test('Minenfeld: hochkant wird das breite Feld gedreht', () => { const S = M.create('schwer', true); eq([S.w, S.h], [16, 30], 'Maße'); });
test('Minenfeld: leere Flächen öffnen sich bis zu den Zahlen', () => {
  const S = field('....x', '.....');
  eq(M.open(S, 0, Math.random), 8, 'geöffnet');
  eq(S.open, [1, 1, 1, 1, 0, 1, 1, 1, 1, 0], 'offene Felder');
  eq(S.status, 'laeuft', 'noch ein Feld übrig');
  M.open(S, 9, Math.random);
  eq(S.status, 'gewonnen', 'alles frei');
});
test('Minenfeld: Mine verliert, Fähnchen schützt', () => {
  const S = field('x..', '...');
  M.toggleFlag(S, 0);
  eq(M.open(S, 0, Math.random), 0, 'mit Fähnchen passiert nichts');
  M.toggleFlag(S, 0); M.open(S, 0, Math.random);
  eq([S.status, S.boom], ['verloren', 0], 'Ergebnis');
  eq(M.open(S, 5, Math.random), 0, 'danach geht nichts mehr');
});
test('Minenfeld: Klick auf eine Zahl öffnet die Nachbarn nur mit genug Fähnchen', () => {
  const S = field('x..', '...', '..x');
  M.open(S, 4, Math.random);
  eq(M.chord(S, 4, Math.random), 0, 'ohne Fähnchen');
  M.toggleFlag(S, 0); M.toggleFlag(S, 8);
  ok(M.chord(S, 4, Math.random) > 0, 'mit Fähnchen');
  eq(S.status, 'gewonnen', 'gewonnen');
  const T = field('x..', '...', '..x');
  M.open(T, 4, Math.random); M.toggleFlag(T, 1); M.toggleFlag(T, 8); M.chord(T, 4, Math.random);
  eq(T.status, 'verloren', 'falsches Fähnchen kostet die Partie');
});
test('Minenfeld: gespeicherte Partie wird geprüft', () => {
  const S = M.create('mittel'); M.open(S, 100, makeRand(1));
  eq(M.sanitize(clone(S)), S, 'gültig');
  for (const bad of [null, 5, {}, { ...S, level: 'toString' }, { ...S, w: 1000 }, { ...S, mine: S.mine.map(() => 0) }, { ...S, open: ['<b>'] }, { ...S, t: 'x' }]) eq(M.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Solitär
const card = (s, r) => s * 13 + r;                       // Farben: 0 Kreuz, 1 Karo, 2 Herz, 3 Pik; Wert 0 = Ass
const cols = (...u) => [...Array(7).keys()].map(i => u[i] || { d: [], u: [] });
const table = o => ({ ...K.create('eins', 1), status: 'laeuft', stock: [], waste: [], found: [0, 0, 0, 0], tab: cols(), ...o });
const allCards = S => [...S.stock, ...S.waste, ...S.tab.flatMap(c => [...c.d, ...c.u]), ...S.found.flatMap((n, s) => [...Array(n).keys()].map(r => card(s, r)))].sort((a, b) => a - b);
test('Solitär: Austeilen', () => {
  const S = K.create('eins', 4711);
  eq(S.tab.map(c => [c.d.length, c.u.length]), [0, 1, 2, 3, 4, 5, 6].map(n => [n, 1]), 'Spalten');
  eq(S.stock.length, 24, 'Stapel');
  eq(allCards(S), [...Array(52).keys()], 'jede Karte einmal');
  eq(K.create('eins', 4711).tab, S.tab, 'gleiche Nummer, gleiche Karten');
});
test('Solitär: anlegen nur absteigend und mit wechselnder Farbe', () => {
  const S = table({ tab: cols({ d: [], u: [card(3, 7)] }, { d: [], u: [card(2, 6)] }, { d: [], u: [card(0, 6)] }, { d: [], u: [card(1, 5)] }) });
  const from = c => ({ p: 't', c, i: 0 }), to = c => ({ p: 't', c });
  ok(K.canMove(S, from(1), to(0)), 'rote 7 auf schwarze 8');
  ok(!K.canMove(S, from(2), to(0)), 'schwarze 7 auf schwarze 8');
  ok(!K.canMove(S, from(3), to(0)), 'rote 6 auf schwarze 8');
  ok(!K.canMove(S, from(1), to(5)), 'nur Könige auf leere Spalten');
});
test('Solitär: verdeckte Karte dreht sich um, Zurück stellt alles wieder her', () => {
  const S = table({ tab: cols({ d: [card(0, 3)], u: [card(3, 0)] }) }), before = clone(S.tab);
  ok(K.move(S, { p: 't', c: 0, i: 0 }, { p: 'f', s: 3 }), 'Ass ablegen');
  eq(S.tab[0], { d: [], u: [card(0, 3)] }, 'aufgedeckt');
  ok(K.undo(S), 'zurück');
  eq([S.tab, S.found], [before, [0, 0, 0, 0]], 'wie vorher');
});
test('Solitär: ziehen und Stapel wenden', () => {
  const S = K.create('drei', 5), top = S.stock.slice(-3).reverse(), order = S.stock.slice();
  K.draw(S);
  eq(S.waste, top, 'drei Karten, die dritte liegt oben');
  for (let k = 0; k < 7; k++) K.draw(S);
  eq(S.stock.length, 0, 'Stapel leer');
  K.draw(S);
  eq([S.stock, S.waste], [order, []], 'gewendet, gleiche Reihenfolge');
});
test('Solitär: Tipps sind erlaubte Züge und drehen sich nicht im Kreis', () => {
  let won = 0;
  for (const level of Object.keys(K.LEVELS)) for (let seed = 0; seed < 150; seed++) {
    const S = K.create(level, seed);
    let n = 0;
    for (; n < 1500 && S.status !== 'gewonnen'; n++) {
      const h = K.hint(S);
      if (!h) break;
      ok(h.draw ? K.draw(S) : K.move(S, h.from, h.to), `Tipp ausführbar (${level} ${seed})`);
    }
    ok(n < 1500, `kein Kreislauf (${level} ${seed})`);
    eq(allCards(S), [...Array(52).keys()], 'keine Karte verloren');
    if (S.status === 'gewonnen') won++;
  }
  ok(won > 50, 'viele Partien gehen allein mit Tipps auf: ' + won);
});
test('Solitär: „Fertig ablegen“ führt immer zum Sieg', () => {
  let n = 0;
  for (let seed = 0; seed < 120; seed++) {
    const S = K.create('eins', seed);
    for (let k = 0; k < 900 && !K.canFinish(S); k++) { const h = K.hint(S); if (!h) break; if (h.draw) K.draw(S); else K.move(S, h.from, h.to); }
    if (!K.canFinish(S)) continue;
    n++;
    for (let k = 0; k < 600 && S.status === 'laeuft'; k++) K.finishStep(S);
    eq(S.status, 'gewonnen', 'Partie ' + seed);
  }
  ok(n > 20, 'genug Partien geprüft: ' + n);
});
test('Solitär: gespeicherte Partie wird geprüft', () => {
  const S = K.create('drei', 9); K.draw(S); K.draw(S);
  eq(K.sanitize(clone(K.forSave(S))), S, 'gültig');
  const twice = clone(S); twice.waste[0] = twice.waste[1];
  const flipped = clone(S); flipped.tab[6].u.unshift(flipped.tab[6].d.pop());
  for (const bad of [null, {}, twice, flipped, { ...S, tab: [] }, { ...S, undo: ['{}'] }, { ...S, undo: ['kaputt'] }]) eq(K.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Sudoku
// Zählt Lösungen durch Ausprobieren (höchstens zwei) – unabhängige Gegenprobe zum Logiklöser
function solutions(g) {
  let best = -1, cand = null;
  for (let i = 0; i < 81; i++) if (!g[i]) {
    const c = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !U.PEERS[i].some(k => g[k] === d));
    if (!cand || c.length < cand.length) { best = i; cand = c; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const d of cand) { g[best] = d; n += solutions(g); g[best] = 0; if (n > 1) break; }
  return n;
}
test('Sudoku: Rätsel sind eindeutig, symmetrisch und ohne Raten lösbar', () => {
  for (const [level, L] of Object.entries(U.LEVELS)) for (let seed = 0; seed < 12; seed++) {
    const S = U.create(level, seed);
    ok(U.isSolved(S.sol), 'Lösung vollständig');
    eq(solutions(S.given.slice()), 1, `genau eine Lösung (${level} ${seed})`);
    eq(U.solve(S.given, L.logic), S.sol, 'mit Logik lösbar');
    ok(S.given.every((d, i) => !d === !S.given[80 - i]), 'symmetrisch');
    if (L.logic) eq(U.solve(S.given, 0), null, '„Schwer“ braucht mehr als einzelne Zahlen');
  }
});
test('Sudoku: Tipps führen allein bis zur Lösung', () => {
  for (const level of Object.keys(U.LEVELS)) for (let seed = 0; seed < 8; seed++) {
    const S = U.create(level, seed);
    for (let h; (h = U.hint(S));) { eq(h.d, S.sol[h.i], 'Tipp stimmt'); U.place(S, h.i, h.d); if (S.status === 'gewonnen') break; }
    eq(S.status, 'gewonnen', 'gelöst');
  }
});
test('Sudoku: Eintragen, Notizen, Fehler, Zurück', () => {
  const S = U.create('leicht', 3), i = S.val.indexOf(0), d = S.sol[i], wrong = d % 9 + 1;
  const k = U.PEERS[i].find(x => !S.val[x]);
  ok(!U.place(S, S.given.findIndex(x => x), 1), 'Vorgabe bleibt');
  U.note(S, k, d); U.place(S, i, d);
  eq(S.notes[k], 0, 'Notiz in derselben Reihe verschwindet');
  U.undo(S);
  eq([S.val[i], S.notes[k]], [0, U.bit(d)], 'zurück');
  U.place(S, i, wrong);
  eq(U.hint(S), { wrong: i }, 'Tipp zeigt den Fehler');
  U.place(S, i, wrong);
  eq(S.val[i], 0, 'dieselbe Ziffer löscht wieder');
});
test('Sudoku: gespeicherte Partie wird geprüft', () => {
  const S = U.create('mittel', 2); U.note(S, S.val.indexOf(0), 4);
  eq(U.sanitize(clone(U.forSave(S))), S, 'gültig');
  const g = S.given.findIndex(x => x), changed = clone(S); changed.val[g] = 0;
  for (const bad of [null, {}, changed, { ...S, sol: S.val }, { ...S, notes: ['<img>'] }, { ...S, undo: [[1, 2]] }]) eq(U.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Verdoppeln
test('Verdoppeln: schieben und verschmelzen', () => {
  const row = (cells, dir) => { const r = D.slide([...cells, ...new Array(12).fill(0)], 4, dir); return r && [r.next.slice(0, 4), r.gained]; };
  eq(row([2, 2, 2, 2], 'links'), [[4, 4, 0, 0], 8], 'je zwei, nicht alle auf einmal');
  eq(row([2, 2, 4, 0], 'links'), [[4, 4, 0, 0], 4], 'jeder Stein verschmilzt nur einmal je Zug');
  eq(row([2, 0, 2, 2], 'rechts'), [[0, 0, 2, 4], 4], 'das vordere Paar zuerst');
  eq(row([4, 2, 0, 0], 'links'), null, 'ohne Bewegung kein Zug');
  eq(D.slide([2, 0, 0, 2, 0, 0, 4, 0, 0], 3, 'runter').next, [0, 0, 0, 4, 0, 0, 4, 0, 0], 'nach unten');
});
test('Verdoppeln: Ziel zählt einmal, Zurück nimmt genau einen Zug', () => {
  const S = D.create('klein', makeRand(1));
  Object.assign(S, { cells: [128, 128, 0, 0, 0, 0, 0, 0, 0], points: 100 });
  ok(D.move(S, 'links', makeRand(2)).goal, 'Ziel erreicht');
  eq([S.points, S.status], [356, 'laeuft'], 'Punkte, es geht weiter');
  ok(D.undo(S) && !D.undo(S), 'nur einmal zurück');
  eq([S.cells[0], S.points], [128, 100], 'wie vorher');
  ok(!D.move(S, 'links', makeRand(2)).goal, 'zählt nicht noch einmal');
});
test('Verdoppeln: Ende, wenn nichts mehr geht; gespeicherte Partie wird geprüft', () => {
  for (const level of Object.keys(D.LEVELS)) for (let seed = 0; seed < 15; seed++) {
    const r = makeRand(seed), S = D.create(level, r);
    for (let k = 0; S.status !== 'verloren'; k++) {
      ok(k < 20000, 'endet irgendwann');
      const sum1 = sum(S.cells), m = D.move(S, D.DIRS[Math.floor(r() * 4)], r);
      if (!m) continue;
      eq(sum(S.cells), sum1 + m.spawned.v, 'Summe wächst nur um den neuen Stein');
      if (k === 20) eq(D.sanitize(clone(S)), S, 'gültig');
    }
    ok(D.stuck(S), 'wirklich kein Zug');
  }
  const S = D.create('normal', makeRand(3));
  for (const bad of [null, {}, { ...S, cells: S.cells.map(() => 3) }, { ...S, cells: S.cells.map(() => 0) }, { ...S, cells: [2] }, { ...S, points: '<b>' }, { ...S, prev: {} }]) eq(D.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Schiffe versenken
test('Schiffe versenken: Flotten sind vollständig und berühren sich nicht', () => {
  for (let s = 0; s < 80; s++) {
    const f = V.fleet(makeRand(s)), all = f.flat();
    eq(f.map(k => k.length), V.FLEET, 'Längen');
    eq(new Set(all).size, sum(V.FLEET), 'keine Überschneidung');
    f.forEach((a, n) => f.forEach((b, m) => { if (n < m) ok(!a.some(i => V.AROUND[i].some(k => b.includes(k))), 'Abstand'); }));
  }
});
// Seite mit festen Schiffen: 5 oben links, dann je zwei Reihen tiefer
const harbour = () => ({ ships: [[0, 1, 2, 3, 4], [20, 21, 22, 23], [40, 41, 42], [60, 61, 62], [80, 81], [84, 85]], shots: new Array(100).fill(0) });
test('Schiffe versenken: treffen, noch einmal, versenken, gewinnen', () => {
  const S = V.create('mittel', makeRand(1)); S.sides = [harbour(), harbour()];
  eq(V.shoot(S, 0, 0), null, 'erst nach dem Aufstellen');
  ok(V.begin(S) && !V.move(S, 0, 50, false), 'danach liegt die Flotte fest');
  eq([V.shoot(S, 0, 80), S.turn, V.shoot(S, 0, 80)], ['treffer', 0, null], 'Treffer, noch einmal, nicht doppelt');
  eq([V.shoot(S, 0, 81), V.view(S.sides[1])[82], V.shoot(S, 0, 82)], ['versenkt', V.WATER, null], 'rundherum sicher Wasser');
  eq([V.shoot(S, 0, 99), S.turn, V.shoot(S, 0, 98)], ['wasser', 1, null], 'der andere ist dran');
  V.shoot(S, 1, 99);
  for (const i of S.sides[1].ships.flat()) V.shoot(S, 0, i);
  eq(S.status, 'gewonnen', 'alles versenkt');
});
test('Schiffe versenken: aufstellen, versetzen und drehen', () => {
  const S = V.create('leicht', makeRand(1)); S.sides[0] = harbour();
  ok(!V.move(S, 1, 10, false), 'zu nah'); ok(!V.move(S, 0, 7, false), 'ragt hinaus');
  ok(V.move(S, 0, 9, true), 'senkrecht an den Rand');
  eq(S.sides[0].ships[0], [9, 19, 29, 39, 49], 'neue Lage');
});
test('Schiffe versenken: der Computer schießt nie sinnlos und verfolgt Treffer', () => {
  for (const level of Object.keys(V.LEVELS)) for (let s = 0; s < 15; s++) {
    const r = makeRand(s), side = { ships: V.fleet(r), shots: new Array(100).fill(0) };
    for (let n = 0; V.left(side).length; n++) { const i = V.aim(V.view(side), V.left(side), level, r); eq(V.view(side)[i], V.UNKNOWN, 'unbekanntes Feld'); side.shots[i] = 1; }
  }
  const v = new Array(100).fill(0); v[44] = v[45] = V.HIT;
  for (let s = 0; s < 20; s++) for (const level of ['mittel', 'schwer']) ok([43, 46].includes(V.aim(v, [5, 4, 3], level, makeRand(s))), 'verlängert die Reihe');
});
test('Schiffe versenken: Stärken sind gestaffelt, auch „Schwer“ ist schlagbar', () => {
  const duel = (a, b) => {
    let won = 0;
    for (let s = 0; s < 80; s++) {
      const r = makeRand(s), S = V.create('mittel', r, s % 2);
      V.begin(S);
      while (S.status === 'laeuft') { const o = S.sides[1 - S.turn]; V.shoot(S, S.turn, V.aim(V.view(o), V.left(o), S.turn ? b : a, r)); }
      if (S.status === 'gewonnen') won++;
    }
    return won / 80;
  };
  ok(duel('mittel', 'leicht') > .6 && duel('schwer', 'mittel') > .65, 'gestaffelt');
  const fair = duel('schwer', 'schwer');
  ok(fair > .35 && fair < .65, 'bei gleicher Stärke etwa halb und halb: ' + fair);
});
test('Schiffe versenken: gespeicherte Partie wird geprüft', () => {
  const S = V.create('schwer', makeRand(4)); V.begin(S); V.shoot(S, 0, 5); if (S.turn) V.shoot(S, 1, 50);
  eq(V.sanitize(clone(S)), S, 'gültig');
  const near = clone(S), missing = clone(S); near.sides[0].ships[5] = near.sides[0].ships[4]; missing.sides[1].ships.pop();
  for (const bad of [null, {}, near, missing, { ...S, turn: 2 }, { ...S, status: 'gewonnen' }, { ...S, status: 'neu' }, { ...S, sides: [S.sides[0]] }]) eq(V.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Schlange
test('Schlange: laufen, fressen, wachsen', () => {
  const S = G.create('flott', makeRand(1)), head = S.snake[0];
  S.food = head + 2;
  eq(G.step(S, makeRand(1)), 'weiter', 'ein Schritt');
  eq(S.snake, [head + 1, head, head - 1], 'gleich lang');
  eq(G.step(S, makeRand(1)), 'frisst', 'Futter');
  eq([S.snake.length, S.points], [4, 1], 'gewachsen');
  ok(!S.snake.includes(S.food), 'neues Futter liegt frei');
});
test('Schlange: Tempo steigt mit den Punkten, gemütlich bleibt gleich', () => {
  for (const level of Object.keys(G.LEVELS)) {
    const L = G.LEVELS[level], at = points => G.pace({ level, points });
    eq([at(0), at(G.FULL), at(G.N * G.N - 3)], [L.ms, L.end, L.end], level);
    for (let p = 0; p < G.FULL; p++) ok(level === 'gemuetlich' ? at(p + 1) === at(p) : at(p + 1) < at(p), level + ' ' + p);
  }
  for (const p of [0, G.FULL]) ok(G.pace({ level: 'gemuetlich', points: p }) > G.pace({ level: 'flott', points: p }) && G.pace({ level: 'flott', points: p }) > G.pace({ level: 'rasant', points: p }), 'Reihenfolge der Stufen');
});
test('Schlange: lenken ohne Umdrehen, zwei Richtungen vorgemerkt', () => {
  const S = G.create('flott', makeRand(1));
  ok(!G.steer(S, 'links'), 'nicht umdrehen');
  ok(G.steer(S, 'hoch') && G.steer(S, 'links') && !G.steer(S, 'runter'), 'höchstens zwei');
  S.food = 0; G.step(S, makeRand(1)); G.step(S, makeRand(1));
  eq([S.dir, S.status], ['links', 'laeuft'], 'schnelle Kehre klappt');
});
test('Schlange: Rand und eigener Körper beenden, das Schwanzfeld ist frei', () => {
  const at = (x, y) => y * G.N + x, S = G.create('flott', makeRand(1));
  S.food = 0; S.snake = [at(16, 5), at(15, 5), at(14, 5)];
  eq([G.step(S, makeRand(1)), S.status], ['ende', 'verloren'], 'Rand');
  const T = { ...G.create('flott', makeRand(1)), food: 0, dir: 'hoch', snake: [at(5, 5), at(5, 6), at(6, 6), at(6, 5)], turns: ['rechts'] };
  eq(G.step(T, makeRand(1)), 'weiter', 'im Kreis hinter dem Schwanz her');
  const B = { ...G.create('flott', makeRand(1)), food: 0, dir: 'hoch', snake: [at(5, 5), at(5, 6), at(6, 6), at(6, 5), at(6, 4)], turns: ['rechts'] };
  eq(G.step(B, makeRand(1)), 'ende', 'in den Körper');
});
test('Schlange: gespeicherte Partie wird geprüft', () => {
  const S = G.create('rasant', makeRand(4)); G.step(S, makeRand(1));
  eq(G.sanitize(clone(G.forSave(S))), S, 'gültig');
  for (const bad of [null, {}, { ...S, dir: 'constructor' }, { ...S, snake: [1, 5, 9] }, { ...S, snake: [1, 2, 1] }, { ...S, points: 7 }, { ...S, food: S.snake[1] }]) eq(G.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Farbcode
test('Farbcode: Antworten stimmen, auch bei doppelten Farben', () => {
  const r = (a, b) => { const q = F.rate(a, b); return [q.voll, q.halb]; };
  eq(r([0, 1, 2, 3], [0, 1, 2, 3]), [4, 0], 'alles richtig');
  eq(r([0, 1, 2, 3], [3, 2, 1, 0]), [0, 4], 'alles vertauscht');
  eq(r([0, 0, 1, 1], [0, 1, 1, 1]), [3, 0], 'überzählige Farbe zählt nicht');
  eq(r([0, 0, 1, 2], [3, 0, 0, 3]), [1, 1], 'gemischt');
  eq(r([0, 1, 2, 3], [4, 4, 5, 5]), [0, 0], 'nichts');
});
test('Farbcode: auf „Leicht“ jede Farbe nur einmal, sonst auch mehrfach', () => {
  for (let s = 0; s < 40; s++) eq(new Set(F.create('leicht', makeRand(s)).code).size, 4, 'verschieden');
  ok([...Array(40).keys()].some(s => new Set(F.create('mittel', makeRand(s)).code).size < 4), 'doppelte kommen vor');
  const S = F.create('leicht', makeRand(1));
  F.put(S, 0, 3); F.put(S, 2, 3);
  eq(S.draft, [-1, -1, 3, -1], 'Farbe wandert mit');
});
test('Farbcode: Tipps passen zu allen Antworten und lösen das Rätsel; gespeicherte Partie wird geprüft', () => {
  for (const [level, n] of [['leicht', 20], ['mittel', 20], ['schwer', 4]]) for (let s = 0; s < n; s++) {
    const r = makeRand(s), S = F.create(level, r);
    for (let left = Infinity; S.status !== 'gewonnen';) {
      const h = F.hint(S, r);
      ok(h.left < left && S.status !== 'verloren', 'wird immer weniger'); left = h.left;
      S.draft = h.guess; F.check(S);
      eq(F.sanitize(clone(S)), S, 'gültig');
    }
  }
  const S = F.create('leicht', makeRand(1));
  for (const bad of [null, {}, { ...S, code: [0, 0, 1, 2] }, { ...S, code: [9, 1, 2, 3] }, { ...S, rows: [[0]] }, { ...S, draft: ['<b>', 0, 0, 0] }]) eq(F.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Paare finden
test('Paare finden: aufdecken, merken, gewinnen', () => {
  const S = P.create('klein', makeRand(1)), other = S.cards.findIndex(c => c !== S.cards[0]), twin = S.cards.indexOf(S.cards[0], 1);
  eq([P.flip(S, 0), P.flip(S, 0), P.flip(S, other)], ['erste', null, 'falsch'], 'dieselbe Karte zählt nicht doppelt');
  eq(P.flip(S, 0), 'erste', 'die falschen werden vorher verdeckt');
  eq([S.up, S.moves], [[0], 1], 'eine offen, ein Zug');
  eq([P.flip(S, twin), P.flip(S, 0)], ['paar', null], 'gefundene bleiben liegen');
  for (const c of new Set(S.cards)) S.cards.forEach((d, i) => { if (d === c) P.flip(S, i); });
  eq(S.status, 'gewonnen', 'alle gefunden');
});
test('Paare finden: zu zweit wechselt nur ein falscher Zug', () => {
  const S = P.create('zuzweit', makeRand(2)), other = S.cards.findIndex(c => c !== S.cards[0]), twin = S.cards.indexOf(S.cards[0], 1);
  P.flip(S, 0); P.flip(S, twin);
  eq(S.turn, 1, 'noch einmal');
  const a = S.cards.findIndex((c, i) => !S.found[i]), b = S.cards.findIndex((c, i) => !S.found[i] && c !== S.cards[a]);
  P.flip(S, a); P.flip(S, b); P.close(S);
  eq([S.turn, P.score(S)], [2, [1, 0]], 'der andere ist dran');
  ok(other > 0 && P.LEVELS.zuzweit.pairs % 2 === 1, 'ungerade Zahl von Paaren: kein Unentschieden');
});
test('Paare finden: gespeicherte Partie wird geprüft', () => {
  const S = P.create('mittel', makeRand(3)); P.flip(S, 0);
  eq(P.sanitize(clone(S)), S, 'gültig');
  const T = clone(S), b = T.cards.findIndex(c => c !== T.cards[0]); P.flip(T, b);
  eq(P.sanitize(clone(T)).up, [], 'zwei falsche werden beim Laden verdeckt');
  for (const bad of [null, {}, { ...S, cards: S.cards.map(() => 1) }, { ...S, up: [99] }, { ...S, found: S.found.map((f, i) => (i ? 0 : 1)) }, { ...S, turn: 2 }]) eq(P.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Schatzgräber
// Kleine Welt mit freiem Schacht unter dem Zelt (Spalte 5 bis Reihe depth), sonst nur Erde
function mine(depth = 3, extra = {}) {
  const S = Z.create('klein', makeRand(1)), c = Z.tent(S);
  S.cells = S.cells.map((v, i) => (i < S.w || (i % S.w === c && i <= depth * S.w + c) ? Z.FREI : Z.ERDE));
  for (const i of [16 * S.w, 16 * S.w + 1, 16 * S.w + 2]) S.cells[i] = Z.TRUHE;
  return Object.assign(S, extra);
}
test('Schatzgräber: jede Welt hat drei Truhen, die hin und zurück zu schaffen sind', () => {
  for (const level of Object.keys(Z.LEVELS)) for (let s = 0; s < 40; s++) {
    const S = Z.create(level, makeRand(s));
    if (s >= 8 && level !== 'klein') break;
    ok(level === 'klein' ? Z.fair(S, S.power) : Z.solve(S), level + ' ' + s + ' lösbar');
    eq(S.cells.filter(c => c === Z.TRUHE).length, 3, 'drei Truhen');
    ok(S.cells.slice(0, S.w).every(c => c === Z.FREI), 'Wiese ist frei');
    if (s < 5) eq(Z.sanitize(clone(S)), S, 'gültig');
  }
});
test('Schatzgräber: Schläge, Funde und Kraft', () => {
  const S = mine(), c = Z.tent(S), full = S.power;
  Z.act(S, 'runter');
  eq([S.at, S.power], [S.w + c, full - 1], 'ein Schritt');
  S.cells[S.at + 1] = Z.GOLD;
  const hits = [1, 2, 3].map(() => Z.act(S, 'rechts'));
  eq([hits.map(r => r.what), hits[2].find], [['schlag', 'schlag', 'frei'], Z.GOLD], 'drei Schläge');
  eq([S.money, S.points, S.power, S.at], [15, 15, full - 4, S.w + c], 'Fund, noch nicht hineingetreten');
  S.cells[S.at - 1] = Z.GRUND;
  eq([Z.act(S, 'links').what, S.power], ['wand', full - 4], 'Kreuzwürfel kosten nichts');
  Z.act(S, 'hoch');
  eq([S.power, S.day], [full, 2], 'am Zelt wieder voll');
});
test('Schatzgräber: Rückweg, Weg über freie Felder, Ende ohne Kraft', () => {
  const S = mine(3), c = Z.tent(S);
  eq(Z.path(S, 3 * S.w + c), [1, 2, 3].map(y => y * S.w + c), 'Weg nach unten');
  eq(Z.path(S, 5 * S.w), null, 'durch Erde führt kein Weg');
  for (let k = 0; k < 3; k++) Z.act(S, 'runter');
  eq(Z.wayHome(S), 3, 'Rückweg');
  S.power = 1; Z.act(S, 'hoch');
  eq([S.status, Z.act(S, 'hoch')], ['verloren', null], 'aufgebraucht');
  const T = mine(3); Z.act(T, 'runter'); T.power = 1; Z.act(T, 'hoch');
  eq([T.status, T.power], ['laeuft', Z.maxPower(T)], 'mit dem letzten Schritt ans Zelt reicht');
});
test('Schatzgräber: einkaufen nur am Zelt, Karte zeigt eine Truhe, dritte Truhe gewinnt', () => {
  const S = mine(3, { money: 200, points: 200 }), full = S.power;
  ok(Z.buy(S, 'food') && S.power > full, 'mehr Kraft');
  ok(Z.buy(S, 'pick') && S.pick === 2, 'bessere Hacke');
  ok(!S.seen[16 * S.w] && Z.buy(S, 'map') && S.seen[16 * S.w], 'Karte');
  Z.act(S, 'runter');
  ok(!Z.buy(S, 'food'), 'nicht unterwegs');
  S.chests = 2; S.cells = S.cells.map(c => (c === Z.TRUHE ? Z.ERDE : c)); S.cells[S.at + 1] = Z.TRUHE; S.power = 1;
  Z.act(S, 'rechts');
  eq(S.status, 'gewonnen', 'auch mit dem letzten Schlag');
});
// Mittlere, große Welt oder Abgrund, leer geräumt: nur Erde mit freiem Schacht unter dem Zelt
function pit(level, depth = 6, extra = {}) {
  const S = Z.create(level, makeRand(1)), c = Z.tent(S), n = S.w * S.h;
  S.cells = S.cells.map((v, i) => (i < S.w || (i % S.w === c && i <= depth * S.w + c) ? Z.FREI : Z.ERDE));
  for (const i of [n - 1, n - 2, n - 3]) S.cells[i] = Z.TRUHE;
  if (Z.LEVELS[level].vault) S.cells[n - S.w] = Z.KAMMER;
  return Object.assign(S, { power: 40, out: 1, still: 1 }, extra);       // still: ohne Zufall
}
const spot = (S, x, y) => y * S.w + Z.tent(S) + x;
test('Schatzgräber: Geröll wackelt, fällt nach zwei Zügen, Balken hält es auf', () => {
  const S = pit('mittel', 3), rock = spot(S, 1, 2), below = spot(S, 1, 3);
  S.at = spot(S, 0, 3); S.cells[rock] = Z.GEROELL;
  eq(Z.act(S, 'rechts').ev, [{ what: 'wackelt', at: rock }], 'untergraben');
  const T = clone(S), U = clone(S);
  Z.act(S, 'rechts'); S.cells[spot(S, 2, 3)] = Z.FREI;
  const run = Z.act(S, 'rechts');
  eq([run.ev[0], S.cells[below], S.power], [{ what: 'faellt', at: rock, to: below }, Z.GEROELL, 37], 'darunter durchgelaufen');
  eq(Z.wayHome(S), -1, 'Rückweg verschüttet'); ok(Z.digHome(S) > 0, 'aber freizugraben');
  Z.act(T, 'rechts'); T.cells[spot(T, 2, 3)] = Z.FELS;
  const hit = Z.act(T, 'rechts');
  eq([hit.ev.map(e => e.what), T.power, T.cells[rock], T.cells[below]], [['faellt', 'schaden'], 37 - Z.HURT.stein, Z.FREI, Z.FREI], 'stehen geblieben: getroffen');
  Z.act(U, 'rechts'); U.beams = 1; U.cells[spot(U, 2, 3)] = Z.FELS;
  ok(Z.use(U, 'beam') && !Z.canUse(U, 'beam'), 'Balken gesetzt');
  for (let k = 0; k < 5; k++) Z.act(U, 'rechts');
  eq([U.cells[rock], U.power], [Z.GEROELL, 33], 'hält');
});
test('Schatzgräber: Wasser läuft in Gänge, Lava erstarrt daran', () => {
  const S = pit('gross', 5), up = spot(S, 1, 2);
  S.at = spot(S, 0, 2); S.cells[up] = Z.WASSER; S.cells[spot(S, 1, 1)] = Z.WASSER;
  const count = () => S.cells.filter(c => c === Z.WASSER).length;
  for (let k = 0; k < 12; k++) Z.act(S, k % 2 ? 'runter' : 'hoch');
  eq([count(), S.cells[spot(S, 0, 5)]], [2, Z.WASSER], 'nichts geht verloren, unten steht Wasser');
  const T = pit('gross', 4); T.at = spot(T, 0, 3); T.cells[spot(T, 0, 4)] = Z.WASSER;
  Z.act(T, 'runter'); eq([T.power, Z.wayHome(T)], [37, 4], 'im Wasser kostet ein Schritt drei');
  T.cells[spot(T, 1, 4)] = Z.LAVA; const r = Z.act(T, 'hoch');
  eq([r.ev.map(e => e.what), T.cells[spot(T, 1, 4)], T.cells[spot(T, 0, 4)]], [['dampf'], Z.FELS, Z.FREI], 'Lava wird Fels');
  const L = pit('gross', 3); L.at = spot(L, 0, 3); L.cells[spot(L, 1, 3)] = Z.LAVA;
  eq(Z.path(L, spot(L, 1, 3)), null, 'kein Weg durch Lava');
  Z.act(L, 'rechts'); eq(L.power, 40 - Z.HURT.lava, 'Lava schmerzt');
});
test('Schatzgräber: Gas und Dynamit', () => {
  const S = pit('gross', 3), gas = spot(S, 1, 3); S.at = spot(S, 0, 3); S.cells[gas] = Z.GAS; S.cells[spot(S, 2, 3)] = Z.GRUND; S.cells[spot(S, 2, 2)] = Z.GOLD;
  eq(Z.act(S, 'rechts').what, 'gas', 'erst zischt es');
  eq([Z.act(S, 'rechts').what, S.power, S.cells[gas], S.cells[spot(S, 2, 3)], S.cells[spot(S, 2, 2)], S.cells[spot(S, 2, 4)]], ['knall', 38 - Z.HURT.gas, Z.FREI, Z.GRUND, Z.GOLD, Z.FREI], 'dann knallt es');
  const D = pit('mittel', 6, { bombs: 2 }), c = spot(D, 1, 6); D.at = spot(D, 0, 6); D.cells[c] = Z.GRUND; D.cells[spot(D, 1, 5)] = Z.TRUHE;
  ok(Z.use(D, 'bomb') && !Z.use(D, 'bomb'), 'immer nur eine');
  for (let k = 0; k < 3; k++) eq(Z.act(D, 'hoch').ev, [], 'Lunte brennt');
  eq([Z.act(D, 'hoch').ev, D.cells[c], D.cells[spot(D, 1, 5)], D.power, D.bomb], [[{ what: 'knall', at: spot(D, 0, 6) }], Z.FREI, Z.TRUHE, 36, -1], 'aus sicherer Entfernung');
});
test('Schatzgräber: Rucksack, Tage und Schatzkammer', () => {
  const S = pit('gross', 3, { bag: [Z.GOLD, Z.GOLD, Z.GOLD, Z.GOLD, Z.GOLD, Z.KOHLE], pick: 3, points: 0, money: 0 }); S.at = spot(S, 0, 1); S.cells[spot(S, 1, 1)] = Z.JUWEL;
  Z.act(S, 'rechts');
  eq([Z.act(S, 'rechts').lost, S.bag, S.points], [Z.KOHLE, [Z.JUWEL, Z.GOLD, Z.GOLD, Z.GOLD, Z.GOLD, Z.GOLD], 0], 'das Wertloseste bleibt liegen');
  const home = Z.act(S, 'hoch');
  eq([home.load, S.points, S.money, S.bag, S.day], [115, 115, 115, [], 2], 'am Zelt zählt es');
  Z.act(S, 'links'); Z.act(S, 'rechts'); eq(S.day, 2, 'auf der Wiese vergeht kein Tag');
  ok(Z.buy(S, 'bag') && Z.room(S) === 10 && Z.buy(S, 'beam') && S.beams === 1 && Z.buy(S, 'lamp') && Z.sight(S) === 3, 'neue Ausrüstung');
  ok(!Z.goods(mine()).includes('bomb'), 'nicht in der kleinen Welt');
  S.day = Z.LEVELS.gross.days; Z.act(S, 'runter');
  eq([Z.act(S, 'hoch').winter, S.status], [true, 'verloren'], 'Winter');
  const A = pit('abgrund', 3); A.at = spot(A, 0, 3); A.cells = A.cells.map(v => (v === Z.KAMMER ? Z.ERDE : v)); A.cells[spot(A, 1, 3)] = Z.KAMMER;
  eq([Z.act(A, 'rechts').what, A.power], ['zu', 40], 'verschlossen');
  A.chests = 2; A.cells = A.cells.map(v => (v === Z.TRUHE ? Z.ERDE : v)); A.cells[spot(A, -1, 3)] = Z.TRUHE; Z.act(A, 'links');
  eq([A.status, A.chests, Z.sanitize(clone(A)) !== null], ['laeuft', 3, true], 'Schlüssel komplett');
  Z.act(A, 'rechts'); eq([A.status, A.points], ['gewonnen', 400], 'geöffnet');
});
test('Schatzgräber: Fundstücke liegen in Truhen und wirken', () => {
  const S = pit('mittel', 3, { still: 0, quake: 0 }); S.at = spot(S, 0, 3); S.cells[S.cells.length - 1] = Z.ERDE; S.cells[spot(S, 1, 3)] = Z.TRUHE;
  Z.act(S, 'rechts');
  ok(S.offer.length === 2 && !S.offer.includes('vogel') && Z.waiting(S) && !Z.act(S, 'hoch') && !Z.choose(S, 'x') && Z.sanitize(clone(S)), 'zwei zur Wahl, das Spiel wartet');
  const id = S.offer[1]; ok(Z.choose(S, id) && Z.has(S, id) && !Z.waiting(S), 'eines behalten');
  const w = (id, extra) => pit('gross', 4, { relics: [id], ...extra });
  const A = w('stiefel'); A.at = spot(A, 0, 4); eq(Z.wayHome(A), 2, 'Rückweg halb so teuer'); for (let k = 0; k < 3; k++) Z.act(A, 'hoch'); eq(A.power, 38, 'jeder zweite Schritt umsonst');
  const B = w('schaufel'); B.at = spot(B, 0, 4); Z.act(B, 'rechts'); eq([B.power, B.cells[spot(B, 1, 4)]], [40, Z.FREI], 'Erde kostet nichts');
  const C = w('hammer'); C.at = spot(C, 0, 4); C.cells[spot(C, 1, 4)] = Z.FELS; eq([Z.hitsFor(C, spot(C, 1, 4)), Z.hitsFor(C, spot(C, 0, 5))], [5, 1], 'ein Schlag weniger, mindestens einer');
  const D = w('vogel'); D.at = spot(D, 0, 4); D.cells[spot(D, 1, 4)] = Z.GAS; Z.act(D, 'rechts'); eq([Z.act(D, 'rechts').what, D.power], ['frei', 38], 'kein Knall');
  const E = w('oelzeug'); E.at = spot(E, 0, 3); E.cells[spot(E, 0, 4)] = Z.WASSER; E.cells[spot(E, 1, 3)] = Z.LAVA; Z.act(E, 'rechts'); eq(E.power, 30, 'Lava nur halb');
  const F = w('flasche', { power: 1 }); F.at = spot(F, 0, 3); Z.act(F, 'hoch'); eq([F.status, F.power, F.spent], ['laeuft', Z.SIP, ['flasche']], 'letzter Schluck'); F.power = 1; Z.act(F, 'runter'); eq(F.status, 'verloren', 'nur einmal');
  const G = w('winde'); G.at = spot(G, 0, 4); G.bag = [Z.GOLD]; ok(Z.canUse(G, 'winch') && Z.use(G, 'winch').load === 15 && G.at === Z.tent(G) && G.day === 2 && !Z.canUse(G, 'winch'), 'Seilwinde');
  const H = w('helm'), rock = spot(H, 1, 2); H.at = spot(H, 1, 3); H.cells[H.at] = Z.FREI; H.cells[rock] = Z.GEROELL; H.loose = [[rock, 1]]; H.cells[spot(H, 2, 3)] = Z.FELS; Z.act(H, 'rechts'); Z.act(H, 'rechts'); eq([H.power, H.spent], [38, ['helm']], 'Helm hält');
  eq([Z.room(w('beutel')), Z.sight(w('laterne'))], [10, 3], 'Beutel und Laterne');
  const V2 = w('rute'); V2.at = spot(V2, 0, 3); V2.seen = V2.seen.map(() => 0); V2.cells[spot(V2, 5, 3)] = Z.GOLD; Z.act(V2, 'runter'); ok(V2.seen[spot(V2, 5, 3)] && !V2.seen[spot(V2, 4, 3)], 'Rute zeigt nur Erz');
});
test('Schatzgräber: Tage, Kisten und Erdstöße', () => {
  const seen = new Set(), found = new Set();
  let trades = 0;
  for (let seed = 1; seed <= 90; seed++) {
    const S = pit('gross', 8, { still: 0, rng: seed * 7919, bag: [Z.JUWEL, Z.KOHLE], money: 200, points: 200 }); S.seen = S.seen.map(() => 1); S.at = spot(S, 0, 1);
    const r = Z.act(S, 'hoch'); seen.add(S.today); eq([r.dawn, S.day, S.power], [true, 2, Z.maxPower(S)], 'neuer Tag');
    ok(Z.sanitize(clone(S)) && Z.digHome(S) >= 0, 'gültig ' + S.today);
    if (S.today === 'regen') ok(S.cells.includes(Z.WASSER), 'Regen'); if (S.today === 'beben') ok(S.cells.includes(Z.GEROELL), 'Beben'); if (S.today === 'markt') eq(Z.price(S, 'pick'), 15, 'halber Preis');
    if (S.trade) { trades++; const id = S.trade, m = S.money; ok(!Z.act(S, 'runter') && Z.deal(S, true) && Z.has(S, id) && S.money === m - Z.tradePrice(S), 'Handel'); }
    const T = pit('gross', 4, { still: 0, rng: seed * 104729, bag: [Z.JUWEL, Z.KOHLE], power: 30 }); T.at = spot(T, 0, 2); T.cells[spot(T, 1, 2)] = Z.KISTE;
    const c = Z.act(T, 'rechts').crate; found.add(c.what);
    if (c.what === 'fledermaus') eq([c.n, T.bag], [Z.JUWEL, [Z.KOHLE]], 'das Beste ist weg'); if (c.what === 'brot') eq(T.power, 49, 'Brotzeit');
    ok(Z.sanitize(clone(T)), 'gültig ' + c.what);
  }
  eq([seen.size, found.size, trades > 5], [Z.DAWN.length, Z.CRATE.length, true], 'alles kommt vor');
  let caved = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const S = pit('mittel', 12, { still: 0, rng: seed, quake: 1 }); S.at = spot(S, 0, 12); S.seen = S.seen.map(() => 1);
    const ev = Z.act(S, 'rechts').ev.filter(e => e.what === 'einsturz'); caved += ev.length;
    for (const e of ev) ok(S.cells[e.at] === Z.GEROELL && Math.abs(Math.floor(e.at / S.w) - 12) > 2, 'nie direkt daneben');
    ok(Z.wayHome(S) < 0 && Z.digHome(S) > 0 && Z.digHome(S) <= 12 + 2 * 5, 'versperrt, aber mit etwas Kraft freizugraben');
  }
  ok(caved >= 20, 'Einstürze');
  const Q = pit('mittel', 12, { still: 0, quake: 1 }); Q.at = spot(Q, 0, 12); Q.cells = Q.cells.map((c, i) => (c === Z.FREI && i >= 3 * Q.w && i !== Q.at ? Z.BALKEN : c)); Z.act(Q, 'rechts'); ok(Z.wayHome(Q) > 0, 'Balken halten');
});
test('Schatzgräber: Expedition führt durch das Tor in die Tiefe', () => {
  const gate = extra => { const S = pit('expedition', 3, { still: 0, chests: 3, points: 500, money: 100, pick: 2, bag: [Z.GOLD], relics: ['winde'], spent: ['winde'], ...extra }); S.cells = S.cells.map(c => (c === Z.TRUHE || c === Z.KAMMER ? Z.ERDE : c)); S.at = spot(S, 0, 3); S.cells[spot(S, 1, 3)] = Z.KAMMER; Z.act(S, 'rechts'); return S; };
  const S = gate(); eq([S.status, S.gate, Z.act(S, 'hoch')], ['laeuft', 1, null], 'am Tor'); eq(Z.sanitize(clone(S)), S, 'gültig');
  const H = gate(); ok(Z.pass(H, false)); eq([H.status, H.points], ['gewonnen', S.points], 'heim mit allen Punkten'); ok(Z.sanitize(clone(H)), 'gültig');
  const day = S.day; ok(Z.pass(S, true));
  eq([S.status, S.layer, S.day, S.chests, S.pick, S.relics, S.spent, S.bag, S.gate, S.at], ['laeuft', 2, day + 1, 0, 2, ['winde'], [], [], 0, Z.tent(S)], 'neue Schicht, Ausrüstung bleibt');
  ok(Z.maxPower(S) < Z.maxPower(H) && Z.worth(S, Z.GOLD) > 15 && Z.limit(S) > Z.limit(H), 'dünnere Luft, mehr Wert, mehr Tage'); eq(Z.sanitize(clone(S)), S, 'gültig');
  const p = S.points; S.power = 1; Z.act(S, 'links'); eq([S.status, S.points], ['verloren', Math.floor(p / 2)], 'die Hälfte bleibt'); ok(Z.sanitize(clone(S)), 'gültig');
});
test('Schatzgräber: Partien aus Version 0.7 laufen weiter', () => {
  const S = Z.create('abgrund', makeRand(4)), old = clone(S); for (const k of ['rng', 'still', 'layer', 'relics', 'spent', 'offer', 'trade', 'gate', 'today', 'odd', 'quake']) delete old[k];
  old.cells = old.cells.map(c => (c === Z.KISTE ? Z.ERDE : c)); const T = Z.sanitize(old);
  ok(T && T.relics.length === 0 && T.layer === 1, 'geladen');
  const M7 = clone(Z.create('mittel', makeRand(6))), cut = 27 * M7.w; for (const k of ['rng', 'still', 'layer', 'relics', 'spent', 'offer', 'trade', 'gate', 'today', 'odd', 'quake']) delete M7[k];
  Object.assign(M7, { h: 27, cells: M7.cells.slice(0, cut).map(c => (c === Z.KISTE || c === Z.TRUHE ? Z.ERDE : c)), seen: M7.seen.slice(0, cut), day: 12 }); for (const k of [1, 2, 3]) M7.cells[cut - k] = Z.TRUHE;
  const O7 = Z.sanitize(M7); ok(O7 && O7.h === 27 && O7.day === 7 && Z.sanitize(clone(O7)), 'mittlere Welt in alter Größe'); Z.act(T, 'runter'); ok(Z.sanitize(clone(T)), 'weitergespielt');
});
test('Schatzgräber: ein umsichtiger Spieler schafft die kleine Welt immer, der Abgrund ist schwer', () => {
  const player = require('./schatz-messen.js'), wins = (level, n) => [...Array(n).keys()].filter(k => { const S = Z.create(level, makeRand(k + 1)); player(Z, S, Vorspieler.schatz, makeRand(k + 90)); return S.status === 'gewonnen'; }).length;
  eq(wins('klein', 25), 25, 'klein');
  const m = wins('mittel', 16), a = wins('abgrund', 10);
  ok(m >= 8 && a <= 8 && a / 10 < m / 16, `mittel ${m} von 16, abgrund ${a} von 10`);
});
test('Schatzgräber: gespeicherte Partie wird geprüft', () => {
  const O = Z.create('klein', makeRand(3)), old = clone(O); for (const k of ['bag', 'bags', 'lamp', 'beams', 'bombs', 'bomb', 'fuse', 'loose', 'out']) delete old[k];
  eq(Z.sanitize(old), { ...O, out: 1 }, 'kleine Welt aus Version 0.3 läuft weiter');
  eq(Z.sanitize({ ...old, level: 'mittel' }), null, 'andere nicht');
  const X = pit('gross', 4, { bombs: 1 }); X.at = spot(X, 0, 2); X.cells[spot(X, 1, 2)] = Z.GEROELL; Z.use(X, 'bomb'); Z.act(X, 'runter');
  eq(Z.sanitize(clone(X)), X, 'mit brennender Lunte');
  for (const bad of [{ ...X, bag: [Z.TRUHE] }, { ...X, bag: Array(7).fill(Z.GOLD) }, { ...X, fuse: 0 }, { ...X, loose: [[5, 1]] }, { ...X, lamp: 3 }, { ...X, day: 99 }]) eq(Z.sanitize(bad), null, 'ungültig');
  const S = Z.create('mittel', makeRand(5)); for (let k = 0; k < 12; k++) Z.act(S, 'runter');
  eq(Z.sanitize(clone(S)), S, 'gültig');
  for (const bad of [null, {}, { ...S, cells: S.cells.map(() => 0) }, { ...S, power: 9999 }, { ...S, pick: 9 }, { ...S, money: S.points + 1 }, { ...S, at: S.w * S.h - 1 }, { ...S, chests: 2 }]) eq(Z.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Worträtsel
test('Wortlisten: Form, keine doppelten, Frage verrät das Wort nicht', () => {
  for (const [lang, list] of Object.entries(WOERTER)) {
    ok(list.size > 850, `genug Wörter (${lang}: ${list.size})`);
    for (const [w, q] of list) { ok(/^[A-Z]{3,13}$/.test(w), 'Form: ' + w); ok(q && q.length < 60 && !new RegExp('\\b' + w + '\\b', 'i').test(q), 'Frage: ' + w); }
    eq((read('js/woerter.js').split(`const ${lang} = \``)[1].split('`')[0].trim().split('\n')).length, list.size, 'kein Wort doppelt ' + lang);
  }
});
test('Wortnetz: alles hängt zusammen, und jede Buchstabenfolge ist ein Wort', () => {
  for (const lang of ['de', 'en']) for (let s = 0; s < 8; s++) {
    const net = N.build(WOERTER[lang], 11, makeRand(s)), g = N.letters(net), own = new Set(net.slots.map(k => k.word));
    ok(N.valid(net, WOERTER[lang], 11), 'gültig');
    // Davon lebt ein Kreuzworträtsel: viele Kreuzungen, kaum Wörter, die nur an einem Buchstaben hängen, wenige ganz kurze
    const count = new Map(); for (const k of net.slots) for (const i of N.cellsOf(net, k)) count.set(i, (count.get(i) || 0) + 1);
    const m = net.slots.length, cross = [...count.values()].filter(c => c > 1).length, loose = net.slots.filter(k => N.cellsOf(net, k).filter(i => count.get(i) > 1).length < 2).length;
    ok(m >= 15 && cross >= 26 && 2 * cross / m > 2.8 && loose <= 3, `verflochten: ${m} Wörter, ${cross} Kreuzungen, ${loose} lose`);
    ok(net.slots.filter(k => k.word.length < 4).length < .45 * m, 'wenige mit drei Buchstaben');
    const rows = [...Array(net.h).keys()].map(y => g.slice(y * net.w, (y + 1) * net.w)), columns = [...Array(net.w).keys()].map(x => rows.map(r => r[x]));
    const runs = [...rows, ...columns].flatMap(r => r.map(c => c || ' ').join('').split(/ +/)).filter(r => r.length > 1);
    eq(runs.sort(), [...own].sort(), 'Folgen = Wörter');
    const seen = new Set([net.slots[0]]);     // von Wort zu Wort über Kreuzungen
    for (const a of seen) for (const b of net.slots) if (!seen.has(b) && N.cellsOf(net, a).some(i => N.cellsOf(net, b).includes(i))) seen.add(b);
    eq(seen.size, net.slots.length, 'zusammenhängend');
  }
});
test('Wortlisten: ausgemusterte Wörter kommen nicht mehr vor, alte Rätsel damit bleiben gültig', () => {
  const net = { w: 4, h: 4, slots: [{ i: 0, down: false, word: 'PORT' }, { i: 1, down: true, word: 'OPAL' }, { i: 3, down: true, word: 'TEE' }] };
  ok(N.valid(net, WOERTER.de, 9), 'angefangenes Rätsel');
  for (let s = 0; s < 40; s++) ok(!N.build(WOERTER.de, 9, makeRand(s), { rounds: 40 }).slots.some(k => ['ITEM', 'PORT'].includes(k.word)), 'neues Rätsel ' + s);
});
test('Kreuzworträtsel: eintragen, prüfen, verraten, gewinnen', () => {
  const S = X.create('klein', makeRand(1), 'de'), g = N.letters(S.net), i = g.findIndex(c => c), wrong = g[i] === 'A' ? 'B' : 'A';
  ok(!X.put(S, g.indexOf(''), 'A') && !X.put(S, i, 'ä') && !X.put(S, i, 'AB'), 'nur ein Buchstabe, nur auf Feldern');
  X.put(S, i, wrong);
  eq(X.wrong(S), [i], 'Fehler gefunden');
  ok(X.help(S, i) && !X.put(S, i, wrong), 'verratene Buchstaben bleiben');
  eq(X.sanitize(clone(S)), S, 'gültig');
  g.forEach((c, k) => { if (c) X.put(S, k, c); });
  eq(S.status, 'gewonnen', 'gelöst');
  const nums = X.numbers(S.net);
  eq([Math.min(...nums), nums.length], [1, S.net.slots.length], 'Nummern');
  for (const bad of [null, {}, { ...S, lang: 'constructor' }, { ...S, val: S.val.map(() => '<b>') }, { ...S, net: { ...S.net, slots: [] } }, { ...S, net: { ...S.net, w: 99 } }, { ...S, net: { ...S.net, slots: S.net.slots.map(s => ({ ...s, word: 'XXX' })) } }]) eq(X.sanitize(bad), null, 'ungültig');
});
test('Wörtergitter: genau eine Lösung; setzen, umziehen, Tipp', () => {
  const lengths = [0, 0, 0];                     // bis 5, 6 bis 8, ab 9 Buchstaben
  for (const lang of ['de', 'en']) for (const level of Object.keys(W.LEVELS)) for (let s = 0; s < 3; s++) {
    const S = W.create(level, makeRand(s), lang);
    eq(N.arrangements(S.net, S.given), 1, 'eindeutig');
    const open = S.net.slots.filter((k, n) => !S.given.includes(n)).map(k => k.word.length), at = S.net.slots.map(k => N.cellsOf(S.net, k)), used = at.flat();
    ok(S.net.slots.every(k => open.filter(l => l === k.word.length).length > 1), 'keine Wortlänge nur einmal, auch ohne das vorgegebene Wort');
    const cross = 2 * (used.length - new Set(used).size) / at.length;
    ok(cross > 2.9, `viele Kreuzungen: ${cross.toFixed(2)} je Wort`);
    for (const l of at) lengths[l.length < 6 ? 0 : l.length < 9 ? 1 : 2]++;
    ok(W.put(S, S.given[0], S.net.slots[0].word) === null, 'vorgegebenes Wort bleibt');
    for (let k = 0; S.status !== 'gewonnen'; k++) { ok(k < 80, 'Tipps kommen ans Ziel'); W.hint(S); }
    eq(W.placed(S), S.net.slots.map(k => k.word), 'gelöst');
  }
  const all = lengths.reduce((a, b) => a + b);
  ok(lengths[1] / all > .5 && lengths[2] / all < .12, `meist 6 bis 8 Buchstaben, ab 9 selten: ${lengths}`);
  const S = W.create('mittel', makeRand(7), 'de'), n = S.place.findIndex(p => !p), word = S.net.slots[n].word;
  const other = S.net.slots.findIndex((s, k) => k !== n && !S.place[k] && s.word.length !== word.length);
  eq([W.put(S, other, word), W.put(S, n, word), S.place[n]], ['nein', 'ok', word], 'falsche Länge passt nicht');
  eq(W.sanitize(clone(S)), S, 'gültig');
  ok(W.take(S, n) && !S.place[n], 'herausnehmen');
  for (const bad of [null, {}, { ...S, given: [] }, { ...S, place: S.place.map(() => word) }, { ...S, place: [1] }]) eq(W.sanitize(bad), null, 'ungültig');
});

test('Worträtsel: Vorschaubilder haben in beiden Sprachen gleich lange Zeilen', () => {
  for (const f of ['kreuzwort', 'gitter']) {
    const line = fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').split('\n').find(l => l.includes('preview:')), rows = line.match(/'[A-Z.]{5,}'/g).slice(0, 10);
    eq(rows.map(r => r.length - 2), new Array(10).fill(7), f);
  }
});
test('Worträtsel: Wörter, die sich aus den kreuzenden ergeben, gelten als eingesetzt', () => {
  let seen = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const S = W.create('mittel', makeRand(seed), 'de'), slots = S.net.slots, by = n => new Set(N.cellsOf(S.net, slots[n]));
    // ein Platz, dessen Felder alle von anderen Wörtern gekreuzt werden
    const n = slots.findIndex((s, k) => !S.given.includes(k) && [...by(k)].every(i => slots.some((q, m) => m !== k && by(m).has(i)))); if (n < 0) continue;
    seen++;
    const cross = slots.flatMap((s, m) => (m !== n && !S.given.includes(m) && [...by(m)].some(i => by(n).has(i)) ? [m] : [])), T = clone(S);
    cross.forEach((m, k) => { ok(!W.placed(S)[n] || k === cross.length, 'noch offen'); W.put(S, m, slots[m].word); });
    eq([S.place[n], W.placed(S)[n]], ['', slots[n].word], 'ergibt sich von selbst'); if (S.status === 'laeuft') eq(W.sanitize(clone(S)), S, 'gültig');
    ok(W.hint(clone(S), n) !== n, 'der Tipp schlägt es nicht mehr vor'); const U = clone(S); U.status = 'laeuft'; W.take(U, cross[0]); ok(!W.placed(U)[n], 'ohne kreuzendes Wort wieder offen');
    slots.forEach((s, m) => { if (m !== n && T.status !== 'gewonnen') W.put(T, m, s.word); }); eq([T.status, W.placed(T).every(p => p)], ['gewonnen', true], 'gewonnen, ohne es selbst einzusetzen'); ok(W.sanitize(clone(T)), 'gewonnene Partie gültig');
  }
  ok(seen > 5, 'kommt vor: ' + seen);
});

// ------------------------------------------------------------------ Lichtermeer
// Einfacher Testspieler: handelt jede Sekunde, hält den Preis im Blick
function shine(level) {
  const S = L.create(level), speed = L.LEVELS[level].speed;
  let sec = 0;
  L.pull(S);
  for (; S.status === 'laeuft' && sec < 9000; sec++) {
    L.tick(S, 1);
    if (S.phase === 1) {
      if (S.machine < 8) for (let k = 0; k < 3; k++) L.pull(S);
      if (S.wax < Math.max(200, L.makeRate(S) * 10 * speed)) L.buyWax(S);
      if (S.stock > L.makeRate(S) * 6 + 20) L.setPrice(S, S.price - 1); else if (S.stock < L.makeRate(S) * 1.5 + 3) L.setPrice(S, S.price + 1);
      if (S.money > L.waxCost(S) * 2) { if (S.stock > 50) L.buy(S, 'ads'); L.buy(S, 'machine'); }
      if (S.towns.length) L.settle(S, S.towns[1]);
      if (S.jobs.length) L.accept(S, 0);
      L.setKind(S, L.bestKind(S));
    } else if (S.phase === 2) { L.guard(S); const k = L.nextRoad(S); if (L.power(S) < L.need(S) + 30) L.buy(S, 'wind'); else if (k >= 0) L.wire(S, k); }
    else { if (S.offer.length) L.pickSign(S, S.offer[1]); L.catchStar(S); L.repel(S); const n = L.nextStar(S); if (n.star >= 0 && !n.bots) L.light(S, n.star, n.task); }
    if (S.event) L.decide(S, sec % 2);
    for (const k of L.open(S)) L.invent(S, k);
    if (sec % 300 === 0) eq(L.sanitize(clone(S)), S, 'gültig');
  }
  return { S, min: sec / 60 };
}
test('Lichtermeer: lässt sich zu Ende spielen, in passender Zeit', () => {
  const a = shine('kurz'), b = shine('normal');
  eq([a.S.status, b.S.status], ['gewonnen', 'gewonnen'], 'geschafft');
  ok(a.min > 8 && a.min < 18, `kurz: ${a.min.toFixed(1)} Minuten`);
  ok(b.min > 25 && b.min < 48, `lang: ${b.min.toFixed(1)} Minuten`);
});
// Wer nur tut, was der Ratgeber sagt, muss ans Ziel kommen
const { follow, workshop, land, sky } = require('./licht-messen.js');
function guided(level, seed = 1, atlas = []) {
  const S = L.create(level, makeRand(seed), atlas);
  let sec = 0, gifts = 0;
  for (; S.status !== 'gewonnen' && sec < 4000; sec++) {
    L.tick(S, 1);
    if (S.phase === 1 && S.machine < 6) for (let k = 0; k < 3; k++) L.pull(S);
    const a = L.advice(S), t = a.target;
    ok(a.have >= 0 && a.want > 0 && a.have <= a.want, 'Fortschritt ' + a.id);
    if (!t || a.have < a.want) continue;
    if (a.id === 'geschenk') gifts++;
    const done = follow(L, S, a, { event: seed % 2 });
    ok(done, `Hinweis ${a.id} ist auch ausführbar`);
  }
  return { S, min: sec / 60, gifts };
}
test('Lichtermeer: in der Werkstatt zählen Entscheidungen', () => {
  const mean = opt => sum([1, 2, 3, 4].map(k => workshop(L, makeRand, 'kurz', k, opt).min)) / 4, way = ['form', 'band', 'laden'], base = mean({ way });
  ok(mean({ way, kind: 'einfach' }) > base * 1.25 && mean({ way, kind: 'fein' }) > base * 1.25, 'zwischen den Sorten wechseln lohnt sich');
  ok(mean({ way, job: 'nie' }) > base * 1.1, 'Aufträge lohnen sich');
  const first = ['form', 'farbe'].flatMap(a => ['band', 'atelier'].flatMap(b => ['laden', 'stube'].map(c => [a, b, c]))), all = first.map(w => mean({ way: w, town: 'residenz' }));
  ok(Math.max(...all) > Math.min(...all) * 1.08 && Math.max(...all) < Math.min(...all) * 1.7, 'Wege verschieden gut, keiner hoffnungslos: ' + all.map(m => m.toFixed(1)).join(' '));
});
test('Lichtermeer: Stadt, Sorten, Scheidewege und Aufträge', () => {
  const S = Object.assign(L.create('normal', makeRand(3)), { status: 'laeuft', total: 99, machine: 10, wax: 5000 });
  L.tick(S, 1); eq([S.towns.length, S.town], [2, ''], 'zwei Städte zur Wahl');
  ok(!L.settle(S, 'x') && L.settle(S, S.towns[0]) && S.town && !S.towns.length && !L.setKind(S, 'fein'), 'gewählt; feine Kerzen erst mit Dochten');
  Object.assign(S, { done: ['docht'], ideas: 999, town: 'residenz', nextJob: 0 });
  const plain = L.makeRate(S); ok(L.setKind(S, 'fein') && L.makeRate(S) < plain / 2 && L.valueOf(S) === 4, 'wenige, aber teure');
  ok(L.open(S).includes('form') && L.open(S).includes('farbe') && L.invent(S, 'farbe') && !L.open(S).includes('form') && !L.invent(S, 'form'), 'nur eine von beiden');
  L.tick(S, 1); eq([S.jobs.length, S.jobs.map(j => L.JOBS[j.who][0])], [2, ['einfach', 'fein']], 'je Sorte ein Auftrag'); eq(L.sanitize(clone(S)), S, 'gültig');
  const T = clone(S), Q = clone(S);
  ok(L.accept(S, 1) && !S.jobs.length && S.job.got === 0, 'angenommen');
  const wax = S.wax, money = S.money; S.stock = 0; L.tick(S, 1);
  ok(S.job.got > 0 && S.wax === wax && S.money === money && S.stock === 0, 'alles geht an den Kunden, das Wachs bringt er mit'); eq(L.sanitize(clone(S)), S, 'gültig');
  S.job.until = S.clock + 1e4; let news = null; for (let k = 0; k < 400 && S.job; k++) { L.tick(S, 1); news = S.news || news; }
  ok(!S.job && S.kept === 1 && news.done && news.n > 0, 'erfüllt und belohnt');
  L.accept(T, 0); const m = T.money; for (let k = 0; k < 400 && T.job; k++) { L.tick(T, 1); news = T.news || news; }
  eq([T.job, T.kept, news.done], [null, 0, false], 'falsche Sorte: Frist verpasst'); ok(T.money >= m, 'kostet nichts');
  ok(L.accept(Q, 9) && !Q.job && Q.nextJob > Q.clock, 'beide abgelehnt');
  for (const bad of [{ ...T, kind: 'x' }, { ...T, town: 'toString' }, { ...T, jobs: [1] }, { ...T, job: { who: 'x' } }, { ...T, value: -1 }]) eq(L.sanitize(bad), null, 'ungültig');
});
test('Lichtermeer: Partien aus Version 0.7 laufen weiter', () => {
  const S = Object.assign(L.create('normal', makeRand(3)), { status: 'laeuft', total: 9000, machine: 20, stock: 40, money: 60, done: ['docht', 'einkauf', 'verkauf', 'duft', 'farbe', 'form'] });
  for (const k of ['kind', 'value', 'town', 'towns', 'jobs', 'job', 'nextJob', 'kept', 'news']) delete S[k];
  const T = L.sanitize(clone(S)); ok(T && T.kind === 'einfach' && L.open(T).includes('band'), 'geladen'); L.tick(T, 1); eq(T.towns.length, 2, 'Stadt wird nachgeholt'); ok(L.sanitize(clone(T)), 'gültig');
});
// Land mit frisch vermessener Karte
const realm = (seed = 1, extra = {}) => { const S = Object.assign(L.create('normal', makeRand(seed)), { status: 'laeuft', total: 1e5, ideas: 600, money: 1500, done: ['docht', 'form', 'band'] }); L.invent(S, 'strom'); return Object.assign(S, extra); };
test('Lichtermeer: jede Landkarte ist brauchbar', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const { map } = realm(seed), P = map.places, far = Math.min(...P.flatMap((a, i) => P.slice(i + 1).map(b => Math.hypot(a.x - b.x, a.y - b.y))));
    eq([P.length, new Set(P.map(p => p.name)).size, P.filter(p => p.spot).length, P[map.home].lit], [15, 15, 6, 1], 'Orte');
    ok(far > 36 && P.every(p => p.x > 14 && p.x < 346 && p.y > 10 && p.y < 250), `genug Abstand zum Antippen: ${far.toFixed(0)}`);
    eq(L.linked({ map }, () => true).size, 15, 'alles erreichbar');
  }
});
test('Lichtermeer: Leitungen, Strom, Stürme und Bitten', () => {
  const S = realm(2, { wind: 40, money: 1e5 }), M = S.map; M.storm = M.nextWish = 9e8;
  const k = L.nextRoad(S), to = M.roads[k].slice(0, 2).find(i => i !== M.home), far = M.roads.findIndex(r => !r.slice(0, 2).includes(M.home));
  ok(!L.wire(S, far), 'nur von hellen Orten aus'); const c = L.roadCost(S, k), m = S.money; ok(L.wire(S, k) && Math.abs(m - S.money - c) < 1e-6 && !L.wire(S, k), 'gebaut');
  L.tick(S, 200); eq(M.places[to].lit, 1, 'wird hell'); const rich = L.fare(S); eq(L.sanitize(clone(S)), S, 'gültig');
  S.wind = 1; ok(L.supply(S) < 1 && L.fare(S) < rich, 'zu wenig Strom bremst'); S.wind = 40;
  const storm = (T, x) => { T.map.zone = Math.round((T.map.places[T.map.roads[k][0]].x + T.map.places[T.map.roads[k][1]].x) / 2); T.map.storm = T.clock + x; };
  let torn = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const A = clone(S), B = clone(S), C = clone(S); for (const T of [A, B, C]) { T.rng = seed * 99; storm(T, 1); }
    ok(L.canGuard(B) && L.guard(B) && !L.guard(B), 'gesichert'); C.done.push('faden', 'netz'); for (const T of [A, B, C]) L.tick(T, 3);
    eq([B.map.roads[k][2], C.map.roads[k][2]], [1, 1], 'hält'); if (A.map.roads[k][2] === 2) { torn++; const lit = A.map.places[to].lit; L.tick(A, 10); ok(A.map.places[to].lit < lit && L.nextRoad(A) === k && L.roadCost(A, k) < c && L.wire(A, k), 'dunkler, dann geflickt'); }
    ok(L.sanitize(clone(A)), 'gültig');
  }
  ok(torn > 8 && torn < 20, 'Stürme reißen oft, aber nicht immer: ' + torn);
  M.nextWish = 0; L.tick(S, 1); const w = M.wish; ok(w && !L.linked(S).has(w.place), 'ein Ort bittet'); eq(L.sanitize(clone(S)), S, 'gültig');
  const late = clone(S); late.map.wish.until = 0; let news = null; L.tick(late, .25); news = late.news; eq([late.map.wish, news.done], [null, false], 'zu spät');
  const r = M.roads.findIndex((q, n) => q.slice(0, 2).includes(w.place) && L.canWire(S, n)), was = S[w.pay]; L.wire(S, r); const left = S[w.pay]; L.tick(S, .25); ok(S.news.done && S[w.pay] > left && S.kept > 0, 'Dank');
  for (const bad of [{ ...M, places: [] }, { ...M, roads: [[0, 0, 0]] }, { ...M, zone: 1e4 }, { ...M, wish: { place: 99 } }, { ...M, home: -1 }, 7]) eq(L.sanitize({ ...clone(S), map: bad }), null, 'ungültig'); eq(L.sanitize({ ...clone(S), map: null }), null, 'Land ohne Karte');
});
test('Lichtermeer: Orte bitten nur um das, was auch geht', () => {
  let two = 0, one = 0; const ways = new Array(15).fill(0);
  for (let seed = 1; seed <= 40; seed++) {
    const S = realm(seed), M = S.map, at = i => M.roads.filter(r => r.slice(0, 2).includes(i)); M.storm = 9e8; let was = null;
    M.places.forEach((p, i) => { ways[i] += at(i).length / 40; });
    for (let t = 0; t < 1200 && S.phase === 2; t += 2) {
      S.money = 1e7; M.storm = 9e8; L.tick(S, 2); const w = M.wish, on = L.linked(S);
      if (w && w !== was) { was = w; if (w.two) { two++; ok(at(w.place).length > 1 && at(w.place).some(r => !r[2]), `Karte ${seed}: zweite Leitung möglich`); } else { one++; ok(at(w.place).some(r => on.has(r[0]) || on.has(r[1])), `Karte ${seed}: erreichbar`); } }
      if (t % 20 === 0) { const k = M.roads.findIndex((r, n) => !r[2] && L.canWire(S, n) && !r.slice(0, 2).every(i => on.has(i))); if (k >= 0) L.wire(S, k); }
    }
  }
  ok(two > 40 && one > 40 && Math.min(...ways) > 1.8, `kommt vor: ${two}, ${one}, Strecken ${Math.min(...ways).toFixed(1)}`);
  const S = realm(3), M = S.map, i = M.places.findIndex((p, n) => n !== M.home), k = M.roads.findIndex(r => r.slice(0, 2).includes(i)); M.wish = { place: i, two: 1, pay: 'money', until: 9e8, time: 60 };
  ok(L.sanitize(clone(S)).map.wish, 'mögliche Bitte bleibt'); const T = clone(S); T.map.roads = T.map.roads.filter((r, n) => n === k || !r.slice(0, 2).includes(i)); const U = L.sanitize(T); ok(U && U.map.wish === null, 'unmögliche Bitte aus älteren Partien verfällt');
});
test('Lichtermeer: auf der Karte zählen Entscheidungen', () => {
  const mean = opt => sum([1, 2, 3, 4, 5, 6].map(k => land(L, makeRand, 'kurz', k, opt).min)) / 6, base = mean({});
  ok(mean({ road: 'zufall' }) > base * 1.15 && mean({ secure: false, repair: false }) > base * 1.2, 'planlos oder sorglos dauert länger');
  const ways = ['fluegel', 'netz'].flatMap(a => ['led', 'trupp'].map(b => mean({ way: [a, b] }))); ok(Math.max(...ways) < Math.min(...ways) * 1.35, 'alle Wege brauchbar: ' + ways.map(m => m.toFixed(1)).join(' '));
});
test('Lichtermeer: das Land aus Version 0.7 bekommt eine Karte', () => {
  for (const share of [0, .3, .9, 1]) {
    const S = Object.assign(L.create('normal', makeRand(5)), { status: 'laeuft', phase: 2, total: 1e7, lit: L.LAND * share, wind: 60, works: 90, money: 9e5, done: ['docht', 'form', 'band', 'strom', 'schule', 'faden', 'led', 'netz'] });
    for (const k of ['kind', 'value', 'town', 'towns', 'jobs', 'job', 'nextJob', 'kept', 'news', 'map']) delete S[k];
    const T = L.sanitize(clone(S)); ok(T && T.map, 'geladen'); L.tick(T, 1); ok(T.lit >= L.LAND * share * .97 && L.sanitize(clone(T)), `${share}: ${(T.lit / L.LAND).toFixed(2)}`);
  }
});
// Himmel mit dem Sternbild k, ohne Schatten und Schnuppen
const above = (k, extra = {}) => { const S = Object.assign(L.create('normal', makeRand(9)), { status: 'laeuft', phase: 3, total: 4e7, bots: 30, done: ['docht', 'form', 'band', 'strom', 'faden', 'led', 'netz', 'rakete'], offer: [k, k === 'eule' ? 'biene' : 'eule'] }); L.pickSign(S, k); return Object.assign(S, { nextCloud: 9e8, nextMeteor: 9e8 }, extra); };
test('Lichtermeer: jedes Sternbild lässt sich Stern für Stern anzünden', () => {
  for (const k of Object.keys(L.SIGNS)) {
    const S = above(k), n = S.heaven.kind.length; let lit = 0;
    for (; lit < n + 1 && !S.full; lit++) { S.bots = L.room(S); S.nextCloud = 9e8; const i = S.heaven.kind.findIndex((q, j) => L.lightable(S, j) && L.starCost(S, j) < S.bots); ok(i >= 0 && L.light(S, i), `${k}: Stern ${lit}`); if (!S.full) ok(L.sanitize(clone(S)), 'gültig'); }
    eq([lit, S.full, S.stars], [n, 1, L.PARTS[0]], k);
  }
});
test('Lichtermeer: Boten, Sternarten und Schatten', () => {
  const S = above('kompass'), H = S.heaven; H.kind.fill('stern'); H.kind[1] = 'doppel'; H.kind[2] = 'riese'; H.kind[4] = 'pulsar'; H.kind[6] = 'nebel'; const stop = () => { S.nextCloud = S.nextMeteor = H.nextWish = H.nextFront = 9e8; }; stop();
  const K = L.room(S), grow = part => { const T = clone(S); T.bots = K * part; const b = T.bots; L.tick(T, 1); return T.bots - b; };
  ok(grow(.5) > grow(.1) * 2 && grow(.5) > grow(.95) * 2, 'halb voll wächst am schnellsten'); const T = clone(S), U = clone(S); L.tick(T, 40); for (let q = 0; q < 200; q++) L.tick(U, .2); ok(Math.abs(T.bots / U.bots - 1) < .001 && T.bots < K, 'Zeitsprünge stimmen, nie mehr als Platz');
  S.bots = K; const [a, z] = [L.linksOf(S).find(l => l.includes(1)).find(i => i !== 1), H.kind.length]; ok(L.light(S, a) && !L.light(S, a) && L.lightable(S, 1) && [...H.on.keys()].filter(i => L.lightable(S, i)).length < z - 2 && L.room(S) > K, 'weiter nur entlang der Linien, mehr Platz');
  // Aufgaben: Nest zählt beim Doppelstern doppelt, Linse macht dunkle Nachbarn billiger, Wache gibt es erst ab dem zweiten Bild
  const g = L.growRate(S); S.bots = 200; ok(L.light(S, 1, 'nest') && L.growRate(S) > g * 1.3 && Math.abs(L.nestling(S, 1) - 2 * (L.SKYWARD.nest + L.SKYWARD.mate)) < .01, 'Doppelstern als Nest, ein heller Nachbar');
  const dark = L.reach(S, 1).find(i => H.on[i] !== 1 && H.kind[i] === 'stern'), dear = L.starCost(S, dark); S.bots = 200; ok(!L.assign(S, 1, 'nest') && !L.assign(S, 1, 'wache') && L.assign(S, 1, 'linse') && L.growRate(S) < g * 1.4 && Math.abs(L.starCost(S, dark) / dear - L.SKYWARD.lens) < .01, 'als Linse'); eq(L.sanitize(clone(S)), S, 'gültig');
  S.bots = 200; ok(!L.light(S, dark, 'wache') && !L.light(S, dark, 'x') && L.assign(S, 1, 'nest'), 'nur, was es schon gibt');
  const prices = [...Array(30).keys()].map(q => L.starCost({ ...S, clock: q }, 4)); ok(Math.max(...prices) > Math.min(...prices) * 3, 'Pulsar schwankt');
  H.shade = { star: 1, until: S.clock + 5 }; const V2 = clone(S), W2 = clone(S); W2.heaven.shield = 1; ok(L.repel(S) && !S.heaven.shade && !L.repel(S), 'vertrieben'); const b = W2.bots; ok(L.repel(W2) && W2.bots === b && !W2.heaven.shield, 'Schild');
  V2.full = 1; V2.signs = ['biene', 'kompass']; V2.stars = 2e7; L.tick(V2, 6); eq([V2.heaven.on[1], V2.heaven.task[1], L.lightable(V2, 1), !!L.sanitize(clone(V2))], [2, '', true, true], 'erloschen, aber wieder anzuzünden');
  for (const bad of [{ ...H, kind: ['stern'] }, { ...H, on: H.on.map(() => 3) }, { ...H, shade: { star: 99, until: 1 } }, { ...H, task: H.task.map(() => 'x') }, { ...H, wish: { what: 'x' } }, { ...H, front: { x: -1, until: 1 } }, null]) eq(L.sanitize({ ...clone(S), heaven: bad }), null, 'ungültig');
});
test('Lichtermeer: Wachen, Finsternis und Wünsche am Himmel', () => {
  const S = above('kompass'), H = S.heaven, quiet = () => { S.nextCloud = S.nextMeteor = H.nextWish = H.nextFront = 9e8; }; Object.assign(S, { full: 3, signs: ['biene', 'eule', 'fuchs', 'kompass'], stars: 1e12 }); quiet(); H.kind.fill('stern'); H.on.fill(1); H.on[0] = 0; H.task = H.on.map(o => (o ? 'nest' : ''));
  S.bots = L.room(S); H.front = { x: 20, until: S.clock + 5 }; const risk = L.darkened(S), i = risk[0]; ok(risk.length > 2 && L.assign(S, i, 'wache') && L.safe(S, i) && L.darkened(S).length < risk.length, 'Wache schützt sich und Nachbarn');
  const T = clone(S), n = L.darkened(T).length; L.tick(T, 6); eq([T.heaven.on.filter(o => o === 2).length, T.heaven.front, T.heaven.on[i]], [Math.min(n, L.FRONT.most), null, 1], 'Finsternis löscht nur Unbewachtes'); ok(L.sanitize(clone(T)), 'gültig');
  const U = clone(S), b = U.bots; ok(L.repel(U) && !U.heaven.front && U.bots < b, 'abgeschirmt'); L.tick(U, 6); ok(!U.heaven.on.includes(2), 'nichts erloschen'); S.heaven.front = null; S.heaven.shade = { star: i, until: S.clock + 5 }; L.tick(S, .1); eq(S.heaven.shade, null, 'Schatten weichen vor der Wache');
  for (const w of [{ what: 'stern', n: 0, pay: 'ideen' }, { what: 'linse', n: 1, pay: 'schild' }, { what: 'schnuppe', n: 0, pay: 'boten' }]) {
    const Z = clone(S); Z.heaven.wish = { ...w, name: 1, until: Z.clock + 30, time: 30 }; Z.bots = L.room(Z) * .5; ok(L.sanitize(clone(Z)), 'gültig'); L.tick(Z, .1); ok(Z.heaven.wish, 'noch offen'); const was = [Z.ideas, Z.heaven.shield];
    if (w.what === 'stern') { Z.heaven.on[1] = 0; Z.heaven.task[1] = ''; Z.bots = L.room(Z); ok(L.light(Z, 0), 'angezündet'); } else if (w.what === 'linse') ok(L.assign(Z, i, 'linse'), 'umgeteilt'); else { Z.meteor = Z.clock + 5; L.catchStar(Z); }
    ok(!Z.heaven.wish && Z.news.hope === w.pay && (w.pay !== 'ideen' || Z.ideas > was[0] + 300) && (w.pay !== 'schild' || Z.heaven.shield === was[1] + 1), 'erfüllt: ' + w.what); const V = clone(S); V.heaven.wish = { ...w, name: 1, until: V.clock + 1, time: 30 }; L.tick(V, 2); eq(V.heaven.wish, null, 'verfallen');
  }
  // Partien aus 0.8.0: Sterne ohne Aufgaben, in der langen Fassung kommen Sterne auf den Linien dazu
  for (const level of ['normal', 'kurz']) { const O = above('krone'); O.level = level; const len = L.FIGURES.krone[0].length; O.heaven = { kind: ['doppel', 'riese', ...Array(len - 2).fill('stern')], on: [1, 1, ...Array(len - 2).fill(0)], beat: 5, shade: null, shield: 1 }; O.stars = 1e6; const N = L.sanitize(clone(O)); ok(N && N.heaven.on.length === L.pointsOf(N).length && (level === 'kurz') === (N.heaven.on.length === len), 'alte Partie ' + level); eq(N.heaven.task.slice(0, 2), ['nest', 'linse'], 'Aufgaben ergänzt'); L.tick(N, 1); ok(L.sanitize(clone(N)), 'gültig'); }
});
test('Lichtermeer: am Himmel zählen Reihenfolge und Zeitpunkt', () => {
  const mean = opt => sum([1, 2, 3, 4, 5, 6, 7, 8].map(k => sky(L, makeRand, 'kurz', k, opt).min)) / 8, base = mean({});
  const tasks = ['zufall', 'nest', 'linse', 'wache'].map(task => sum([...Array(12).keys()].map(k => sky(L, makeRand, 'normal', k + 1, { task }).min)) / 12), wise = sum([...Array(12).keys()].map(k => sky(L, makeRand, 'normal', k + 1).min)) / 12; ok(tasks.every(m => m > wise * 1.04) && tasks[3] > wise * 1.25, `Aufgaben zählen: ${wise.toFixed(1)} gegen ${tasks.map(m => m.toFixed(1)).join(' ')}`);
  ok(mean({ star: 'zufall' }) > base * 1.15 && mean({ meteor: false }) > base * 1.1, 'planlos dauert länger'); const q = sky(L, makeRand, 'normal', 1), r = sky(L, makeRand, 'normal', 1, { shade: 'nie' }); ok(r.lost > q.lost + 3 && r.S.status === 'gewonnen', 'ohne Abwehr erlöschen Sterne, man kommt trotzdem ans Ziel');
  const ways = ['schwarm', 'spiegel'].flatMap(a => ['besen', 'prisma'].map(b => mean({ way: [a, b] }))); ok(Math.max(...ways) < Math.min(...ways) * 1.3, 'alle Wege brauchbar: ' + ways.map(m => m.toFixed(1)).join(' '));
});
test('Lichtermeer: der Himmel aus Version 0.7 bekommt Sterne zum Anzünden', () => {
  for (const [full, share] of [[0, 0], [1, .5], [3, .99]]) {
    const S = Object.assign(L.create('normal', makeRand(5)), { status: 'laeuft', phase: 3, total: 1e15, lit: L.LAND, bots: 1e9, full, signs: ['eule', 'fuchs', 'schiff', 'buch'].slice(0, full + 1), stars: (full ? L.PARTS[full - 1] : 0) + share * (L.PARTS[full] - (full ? L.PARTS[full - 1] : 0)), done: ['docht', 'form', 'band', 'strom', 'schule', 'faden', 'led', 'netz', 'rakete', 'segel', 'spiegel', 'schwarm'] });
    for (const k of ['kind', 'value', 'town', 'towns', 'jobs', 'job', 'nextJob', 'kept', 'news', 'map', 'heaven']) delete S[k];
    const T = L.sanitize(clone(S)); ok(T && T.heaven && Math.abs(T.heaven.on.filter(o => o).length / T.heaven.on.length - share) < .2, `geladen ${full}`); L.tick(T, 1); ok(L.sanitize(clone(T)), 'gültig');
  }
});
test('Lichtermeer: allein mit den Hinweisen kommt man ans Ziel', () => {
  for (const [level, most] of [['kurz', 15], ['normal', 40]]) for (const seed of [1, 2]) {
    const { S, min, gifts } = guided(level, seed), rich = guided(level, seed, Object.keys(L.SIGNS));
    eq([S.status, gifts, S.signs.length], ['gewonnen', 0, 4], level + ', ohne Notgeschenk');
    ok(min < most, `${level}: ${min.toFixed(1)} Minuten`);
    ok(rich.min < min && rich.min > min * .6, `voller Atlas hilft, aber nicht zu sehr: ${min.toFixed(1)} → ${rich.min.toFixed(1)}`);
    eq(L.sanitize(clone(S)), S, 'gewonnene Partie gültig');
  }
  const N = L.shown(L.create('kurz'));
  eq(Object.values(N).some(v => v), false, 'am Anfang ist nur die Kerze da');
});
test('Lichtermeer: Sternbilder, Sternschnuppen und Wolken', () => {
  const S = Object.assign(L.create('normal', makeRand(4), ['biene', 'krone', 'eule']), { status: 'laeuft' });
  eq([S.wax, S.money, L.minds(S)], [350, 5, 1], 'Atlas hilft ab dem Start');
  Object.assign(S, { phase: 3, done: ['docht', 'form', 'band', 'strom', 'faden', 'led', 'netz', 'rakete'], total: 4e7, bots: 30 });
  L.tick(S, 1);
  const { offer, clock, stars } = S;
  ok(offer.length === 2 && !offer.some(k => S.atlas.includes(k)), 'zwei neue zur Wahl');
  for (let seed = 0; seed < 30; seed++) { const T = Object.assign(clone(S), { offer: [], rng: seed }); L.tick(T, 1); ok(L.SIGNS[T.offer[0]].now[0] !== L.SIGNS[T.offer[1]].now[0], 'verschiedene Hilfe ' + T.offer); }
  L.tick(S, 600); eq([S.clock, S.stars, S.offer], [clock, stars, offer], 'ohne Wahl steht die Zeit');
  ok(!L.pickSign(S, 'biene') && L.pickSign(S, offer[0]) && !S.offer.length, 'gewählt');
  const H = S.heaven, stop = () => { S.nextCloud = S.nextMeteor = 9e8; };
  eq([H.kind.length, H.on.includes(1)], [L.pointsOf(S).length, false], 'alle Sterne dunkel'); stop(); eq(L.sanitize(clone(S)), S, 'gültig');
  ok(!L.catchStar(S), 'keine Schnuppe da'); S.meteor = S.clock + 5; const b = S.bots; ok(L.catchStar(S) && S.bots > b && !L.catchStar(S), 'gefangen');
  for (let k = 0; k < 200 && !S.full; k++) { stop(); S.bots = L.room(S); L.light(S, H.kind.findIndex((q, i) => L.lightable(S, i))); }
  S.news = null;
  eq([S.full, S.stars, S.offer.length, L.finished(S)], [1, L.PARTS[0], 2, [offer[0]]], 'erstes Bild fertig, nächste Wahl');
  eq(L.sanitize(clone(S)), S, 'gültig');
  for (const bad of [{ ...S, full: 2 }, { ...S, offer: ['x', 'y'] }, { ...S, offer: [offer[0]] }, { ...S, atlas: ['toString'] }, { ...S, luck: { make: 9 } }, { ...S, event: 'sturm' }]) eq(L.sanitize(bad), null, 'ungültig');
});
test('Lichtermeer: Begebenheiten schaden nicht, ältere Partien laufen weiter', () => {
  for (const id of Object.keys(L.EVENTS)) for (const n of [0, 1]) for (let seed = 0; seed < 4; seed++) {
    const S = Object.assign(L.create('kurz', makeRand(seed)), { status: 'laeuft', phase: L.EVENTS[id].phase, total: 5000, machine: 20, wax: 900, stock: 80, money: 50, ideas: 10, wind: 30, event: id });
    if (S.phase === 2) Object.assign(S, { done: ['docht', 'form', 'band', 'strom'], map: L.survey(S) });
    const was = clone(S), r = L.decide(S, n);
    ok(r && !S.event && S.past === id && S.nextEvent > S.clock, id);
    ok(['wax', 'money', 'ideas', 'machine', 'total'].every(k => S[k] >= was[k]) && S.wind >= was.wind * .9 && S.stock >= was.stock / 2, id + ' ' + n + ' kostet fast nichts');
    ok(L.sanitize(clone(S)), id + ' gültig');
  }
  const S = L.create('kurz'), fresh = ['rng', 'atlas', 'luck', 'event', 'past', 'nextEvent', 'signs', 'full', 'offer', 'meteor', 'nextMeteor', 'cloud', 'nextCloud'];
  Object.assign(S, { status: 'laeuft', phase: 3, done: ['docht', 'form', 'band', 'strom', 'faden', 'led', 'netz', 'rakete'], total: 4e7, bots: 1e6, stars: 5e10, clock: 900 });
  const old = clone(S); for (const k of fresh) delete old[k];
  const T = L.sanitize(old);
  ok(T && T.stars === 5e10 && !T.signs.length, 'Partie aus 0.4.0'); L.tick(T, 1); L.pickSign(T, T.offer[0]); L.tick(T, 1); ok(T.heaven && T.stars === 0 && L.sanitize(clone(T)), 'beginnt mit dem ersten Sternbild');
});
test('Lichtermeer: mehrere auf einmal kaufen, genau wie angezeigt', () => {
  for (const money of [0, 6, 11, 40, 1e4]) {
    const S = Object.assign(L.create('kurz'), { status: 'laeuft', money, machine: 3 }), { n, sum } = L.bulk(S, 'machine');
    ok(n >= 2 && n <= 10, 'Anzahl ' + n);
    if (money < sum) { eq(n, 2, 'reicht nicht: zeigt den Preis für zwei'); continue; }
    ok(n === 10 || money < sum + L.cost({ ...S, machine: 3 + n }, 'machine'), 'so viele wie möglich');
    eq([L.buy(S, 'machine', n), S.machine, Math.abs(money - S.money - sum) < 1e-6], [n, 3 + n, true], 'Preis stimmt');
  }
});
test('Lichtermeer: niemand bleibt stecken, Zeitsprünge stimmen', () => {
  const S = L.create('normal');
  Object.assign(S, { wax: 0, money: 0, stock: 0, status: 'laeuft' });
  ok(!L.pull(S) && L.buyWax(S) && S.wax === 100 && L.pull(S), 'geschenktes Wachs');
  const start = () => Object.assign(L.create('normal'), { status: 'laeuft', machine: 5, wax: 5000, price: 20 }), A = start(), B = start();
  L.tick(A, 600); for (let k = 0; k < 3000; k++) L.tick(B, .2);
  ok(Math.abs(A.total - B.total) < 5 && Math.abs(A.money / B.money - 1) < .02, 'ein großer Sprung wie viele kleine');
  ok(!L.invent(A, 'strom') && !L.buy(A, 'wind') && !L.setPrice(A, 0), 'nichts vor der Zeit');
  for (const bad of [null, {}, { ...A, money: -1 }, { ...A, money: null }, { ...A, phase: 3 }, { ...A, done: ['toString'] }, { ...A, machine: 1.5 }, { ...A, done: ['band', 'band'] }]) eq(L.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Rahmen
test('Statistik: Bestzeit, Punkte und Zähler', () => {
  Stats.count('x', 'a', 'played');
  eq(Stats.won('x', 'a', 50), false, 'erste Zeit ist kein Rekord');
  eq(Stats.won('x', 'a', 60), false, 'langsamer');
  eq(Stats.won('x', 'a', 40), true, 'schneller');
  eq([Stats.points('x', 'a', 10), Stats.points('x', 'a', 5), Stats.points('x', 'a', 10), Stats.points('x', 'a', 11)], [false, false, false, true], 'Punkterekord');
  eq(Stats.of('x', 'a'), { played: 1, won: 3, best: 40, top: 11, deep: 0, low: 0 }, 'Stand');
  store.set('kurzweil-statistik', '{"x":{"a":{"won":"<b>"}}}');
  eq(Stats.of('x', 'a'), { played: 0, won: 0, best: 0, top: 0, deep: 0, low: 0 }, 'Unsinn wird ignoriert');
  ok([...store.keys()].every(k => k.startsWith('kurzweil-')), 'alle Schlüssel mit Vorsilbe');
});
test('Zeitangaben', () => { eq([fmtTime(7), fmtTime(754), fmtTime(3723)], ['0:07', '12:34', '1:02:03'], 'Format'); });
// ------------------------------------------------------------------ Bilderrätsel
test('Bilderrätsel: jedes Bild hat das richtige Maß und ist ohne Raten eindeutig lösbar', () => {
  for (const [level, { n }] of Object.entries(B.LEVELS)) for (const [p, rows] of Object.entries(B.PICS[level])) {
    ok(rows.length === n && rows.every(r => /^[rpgbcynolkswv.]+$/.test(r) && r.length === n), `${p}: Maß und Farben`);
    for (const flip of [0, 1]) eq(B.solve(B.clues(level, p, flip), n).map(v => (v === 1 ? 1 : 0)), B.colors(level, p, flip).map(c => (c ? 1 : 0)), p);
    ok(!B.solve(B.clues(level, p, 0), n).includes(0), p + ' ganz gelöst');
  }
});
test('Bilderrätsel: Schluss aus einer Linie', () => {
  eq(B.deduce([8], new Array(10).fill(0)), [0, 0, 1, 1, 1, 1, 1, 1, 0, 0], 'Mitte sicher'); eq(B.deduce([], [0, 0]), [2, 2], 'leer');
  eq(B.deduce([1, 1], [0, 1, 0, 0]), [2, 1, 2, 1], 'Nachbarn'); eq(B.deduce([3], [1, 2, 0, 0]), null, 'unmöglich'); eq(B.runs([1, 1, 0, 2, 1]), [2, 1], 'Gruppen');
});
test('Bilderrätsel: die Einführung folgt Schritt für Schritt aus den Zahlen', () => {
  const L = B.lesson(), val = new Array(25).fill(0); eq(L.steps.length, 7, 'Schritte');
  for (const { on, sure } of L.steps) { ok(Object.keys(sure).length, 'jeder Schritt bringt etwas'); for (const [i, v] of Object.entries(sure)) { ok(!val[i], 'nichts doppelt'); val[i] = v; } on.forEach(k => ok(L.all[k].every(i => val[i]), 'Linie fertig')); }
  eq(val.map(v => v === 1), L.colors.map(c => !!c), 'am Ende steht das Bild');
});
test('Bilderrätsel: unmögliche Linien werden erkannt', () => {
  const S = Object.assign(B.create('klein', makeRand(1)), { pic: 'tasse', flip: 1 }); ok(B.clue(S).every((_, k) => B.possible(S, k)), 'am Anfang geht alles'); B.paint(S, [2, 5], 1); ok(B.possible(S, 0) && B.done(S, 0), '1 1 mit Lücke');
  B.paint(S, [4], 1); ok(!B.possible(S, 0) && B.possible(S, 1), 'zwei nebeneinander sind keine 1 1');
});
test('Bilderrätsel: malen, zurück, Tipp, Album und Speicherprüfung', () => {
  const S = B.create('klein', makeRand(4)), want = B.goal(S), wrong = want.indexOf(0);
  ok(B.paint(S, [wrong], 1) && !B.paint(S, [wrong], 1), 'gemalt'); eq(B.hint(S), { wrong }, 'Fehler zuerst'); eq(B.sanitize(clone(S)), { ...S, undo: [] }, 'gültig');
  ok(B.undo(S) && !B.undo(S) && S.val.every(v => !v), 'zurück'); let n = 0; for (; S.status !== 'gewonnen' && n < 60; n++) { const h = B.hint(S); B.paint(S, h.cells, 1); B.paint(S, h.off, 2); }
  ok(S.status === 'gewonnen' && !B.paint(S, [0], 0) && B.sanitize(clone(S)), 'allein mit Tipps gelöst');
  const all = Object.keys(B.PICS.klein); eq(B.create('klein', makeRand(1), all.slice(1)).pic, all[0], 'erst die fehlenden Bilder');
  for (let k = 0; k < 30; k++) eq(B.create('zeichen', makeRand(k), k % 2 ? Object.keys(B.PICS.zeichen) : []).flip, 0, 'Schriftzeichen nie gespiegelt'); eq(B.twins('zeichen', []).all, [], 'keine Spiegelbilder');
  const named = read('js/bilder.js'); for (const p of Object.values(B.PICS).flatMap(q => Object.keys(q))) ok(named.includes(` ${p}: tt(`), p + ' hat einen Namen');
  // Album voll: Jetzt kommt jede Fassung, die noch fehlt, genau einmal, danach alles wieder, nie zweimal dasselbe hintereinander
  const { all: pairs } = B.twins('klein', []), done = [], rr = makeRand(6); let last = ''; ok(pairs.length > 5 && pairs.length < all.length && B.even('klein', 'baum') && !B.even('klein', 'ente'), 'Spiegelbilder: ' + pairs.length);
  for (let k = 0; k < pairs.length * 2; k++) { const N2 = B.create('klein', rr, all, done, last), id = B.key(N2.pic, N2.flip); ok(!done.includes(id) && pairs.includes(N2.pic), 'neue Fassung ' + id); done.push(id); last = N2.pic; }
  eq(B.twins('klein', done).both.length, pairs.length, 'alle in beiden Fassungen'); for (let k = 0; k < 40; k++) { const N2 = B.create('klein', rr, all, done, last); ok(N2.pic !== last, 'Abwechslung'); last = N2.pic; }
  for (const bad of [{ pic: 'nix' }, { pic: 'toString' }, { flip: 2 }, { val: [1] }, { status: 'neu' }]) eq(B.sanitize({ ...clone(S), ...bad }), null, 'ungültig');
});
// ------------------------------------------------------------------ Fünf Würfel
test('Fünf Würfel: Werte der Felder', () => {
  const all = d => [...Array(13).keys()].map(f => Y.value(f, d));
  eq(all([3, 3, 3, 5, 5]), [0, 0, 9, 0, 10, 0, 19, 0, 25, 0, 0, 0, 19], 'volles Haus'); eq(all([2, 3, 4, 5, 6]).slice(6), [0, 0, 0, 30, 40, 0, 20], 'Straße');
  eq(all([4, 4, 4, 4, 4]).slice(6), [20, 20, 25, 0, 0, 50, 20], 'Fünfling'); eq(all([1, 2, 3, 4, 4])[9], 30, 'kleine Straße mit Paar'); eq(all([1, 2, 3, 5, 6])[9], 0, 'Lücke');
  const sheet = [3, 6, 9, 12, 15, 18, ...new Array(7).fill(0)]; eq([Y.upper(sheet), Y.score(sheet), Y.score([2, ...sheet.slice(1)])], [63, 98, 62], 'Bonus');
});
test('Fünf Würfel: Ablauf eines Zugs und Speicherprüfung', () => {
  const r = makeRand(3), S = Y.create('zuzweit', r); ok(!Y.write(S, 0) && !Y.keep(S, 0), 'erst würfeln'); Y.roll(S, r); const d = S.dice.slice(); Y.keep(S, 1); Y.keep(S, 3); Y.roll(S, r); eq([S.dice[1], S.dice[3]], [d[1], d[3]], 'bleibt liegen');
  eq(Y.sanitize(clone(S)), S, 'gültig'); ok(Y.roll(S, r) && !Y.roll(S, r) && !Y.keep(S, 0), 'höchstens drei'); ok(Y.write(S, 12) && S.turn === 2 && !S.rolls && !Y.canWrite(S, 12), 'der andere ist dran');
  for (const bad of [{ dice: [1, 2, 3, 4, 7] }, { rolls: 4 }, { turn: 3 }, { sheet: [[], []] }, { status: 'gewonnen' }]) eq(Y.sanitize({ ...clone(S), ...bad }), null, 'ungültig');
});
test('Fünf Würfel: der Computer ist gestaffelt, würfelt aber wie alle', () => {
  const game = (a, b, seed) => { const r = makeRand(seed), S = Y.create('zuzweit', r); S.turn = seed % 2 + 1; for (let n = 0; S.status !== 'gewonnen' && n < 200; n++) { const p = Y.plan(S, [a, b][S.turn - 1]); ok(p.write !== undefined ? Y.write(S, p.write) : (S.hold = p.hold, Y.roll(S, r)), 'erlaubt'); } ok(Y.sanitize(clone(S)), 'gültig'); return S.sheet.map(Y.score); };
  const mean = [0, 0, 0]; let easy = 0; for (let k = 1; k <= 60; k++) { const [a, b] = game(2, 0, k), [c] = game(1, 1, k); mean[2] += a / 60; mean[0] += b / 60; mean[1] += c / 60; if (a > b) easy++; }
  ok(easy > 40 && mean[0] < mean[1] - 12 && mean[1] < mean[2] - 6, 'Staffelung: ' + mean.map(Math.round).join(' ')); ok(!/rand|Math\.random/.test(Y.plan.toString()), 'plan würfelt nicht');
});
// ------------------------------------------------------------------ Überholspur
// Fahrer mit Verzögerung: sieht, wohin er müsste, erst lag Sekunden später
const race = (level, seed, lag, max = 200) => { const S = E.create(level, makeRand(seed)), seen = []; for (let t = 0; S.status !== 'verloren' && t < max; t += 1 / 60) { if (lag !== null) seen.push(E.aim(S)); const d = lag !== null && seen.length > lag * 60 ? seen.shift() - S.x : 0; E.step(S, Math.abs(d) < .07 ? 0 : Math.sign(d), 1 / 60); } return S; };
test('Überholspur: wer vorausschaut, kommt weit, wer nicht lenkt, nicht', () => {
  for (const level of Object.keys(E.LEVELS)) {
    const mid = list => list.sort((a, b) => a - b)[2], good = mid([1, 2, 3, 4, 5].map(k => race(level, k, .4).pos)), lazy = mid([1, 2, 3, 4, 5].map(k => race(level, k, null).pos));
    ok(good > 4000 && lazy < 2500 && good > lazy * 3, `${level}: ${Math.round(good)} m und ${Math.round(lazy)} m`);
  }
});
test('Überholspur: am Rand oder neben der Straße ist niemand sicher', () => {
  const stay = (at, seed) => { const S = E.create('gemuetlich', makeRand(seed)); for (let t = 0; S.status !== 'verloren' && t < 200; t += 1 / 60) { const d = at - S.x; E.step(S, Math.abs(d) < .05 ? 0 : Math.sign(d), 1 / 60); } return S; };
  for (const at of [-1.3, -1.2, -1, -.9, 0, .9, 1, 1.05, 1.2, 1.3]) { const far = [1, 2, 3, 4, 5].map(k => stay(at, k).pos).sort((a, b) => a - b)[2]; ok(far < 2500, `Platz ${at}: ${Math.round(far)} m`); }
});
test('Überholspur: Turbo, knappes Überholen, Zwischenzeiten und Bestenliste', () => {
  const S = Object.assign(E.create('flott', makeRand(3)), { things: [], next: 9e5, verge: 9e5 }), run = (T, sec) => { const out = []; for (let k = 0; k < sec * 60; k++) out.push(...E.step(T, 0, 1 / 60)); return out; }; run(S, 5);
  const A = clone(S), Q = clone(S); Q.things = [{ kind: 'turbo', x: Q.x, z: Q.pos + 20, speed: 0, done: 0 }]; ok(run(Q, 3).includes('turbo') && !run(A, 3).length && Q.pos > A.pos + 15, 'Turbo bringt Zeit');
  const pass = gap => { const T = clone(S); T.things = [{ kind: 'wagen', x: T.x + .38 + gap, z: T.pos + 20, speed: 20, done: 0 }]; return [run(T, 2.5)[0], T.points]; }; const [near, p1] = pass(.08), [wide, p2] = pass(.4); eq([near, wide], ['knapp', 'vorbei'], 'knapp'); ok(p1 >= p2 + E.CLOSE, 'mehr Punkte');
  const T = clone(S); T.pos = 990; T.splits = []; T.things = []; ok(run(T, 1).includes('km') && T.splits.length === 1, 'Zwischenzeit');
  // Laufender Vergleich: ohne Bestzeit nichts, dieselbe Fahrt liegt gleichauf, zwei Sekunden später im Rückstand
  const pb = E.tidy(null), drive = (b, late, seen) => { const D = E.create('gemuetlich', makeRand(2)); D.time = late; while (D.pos < 1500) { const was = D.pos, news = E.step(D, E.advise(D), 1 / 60); D.lives = 3; if (b === pb && !seen) E.trace(b, D, was); if (news.includes('km') && !seen) E.split(b, D); if (seen) seen.push([D.pos, E.gap(b, D)]); } };
  drive(E.tidy(null), 0, []); { const none = []; drive(E.tidy(null), 0, none); ok(none.every(([, d]) => d === null), 'ohne Bestzeit kein Vergleich'); }
  drive(pb, 0); eq([pb.fine.length >= 14, pb.fine[9], pb.fast.length], [true, 0, 1], 'alle 100 m, volle Kilometer in fast'); eq(E.tidy(clone(pb)), pb, 'gespeichert und gelesen');
  for (const late of [0, 2]) { const seen = []; drive(pb, late, seen); ok(seen.filter(([p]) => p > 100 && p < 1400).every(([, d]) => d !== null && Math.abs(d - late) < .4), `Abstand ${late} s`); }
  { const old = E.tidy({ runs: [], fast: [30, 55] }), at = (pos, time) => E.gap(old, { pos, time }); eq([at(500, 15), at(1500, 42.5), at(2500, 70)], [null, 0, null], 'alte Listen: erst ab dem ersten Kilometer, nicht dahinter'); }
  const board = E.tidy(null); eq(E.split(board, T), null, 'erste Zeit'); T.splits[0] -= 2; ok(Math.abs(E.split(board, T) + 2) < 1e-9 && board.fast[0] === T.splits[0], 'schneller'); T.splits[0] += 5; ok(E.split(board, T) === 5 && board.fast[0] !== T.splits[0], 'langsamer');
  for (let k = 1; k <= 12; k++) E.enter(board, { points: k * 10, pos: k, time: k }, Date.now()); eq([board.runs.length, board.runs[0].points, E.enter(board, { points: 115, pos: 1, time: 1 }, Date.now()), E.enter(board, { points: 1, pos: 1, time: 1 }, 1)], [10, 120, 2, 0], 'zehn beste, Platz'); eq(E.tidy(clone(board)), board, 'übersteht das Speichern'); eq(E.tidy({ runs: [{ points: 'x' }, 7], fast: 'nix' }), { runs: [], fast: [], fine: [] }, 'Unsinn verworfen');
});
test('Überholspur: Treffer, Öl, Werkzeug, Kurven und Speicherprüfung', () => {
  const S = E.create('flott', makeRand(2)); S.things = []; S.next = S.verge = 9e5; const run = (T, sec, steer = 0) => { const out = []; for (let k = 0; k < sec * 60; k++) out.push(...E.step(T, steer, 1 / 60)); return out; };
  run(S, 5); ok(S.speed > 40 && Math.abs(S.x) < .2, 'fährt von selbst'); const put = (kind, speed = 0) => { const T = clone(S); T.next = T.verge = T.pos + 1000; T.x = 0; T.things = [{ kind, x: 0, z: T.pos + 30, speed, done: 0 }]; return T; };
  let T = put('reifen'); eq([run(T, 1.2), T.lives], [['treffer'], 2], 'Treffer'); ok(T.speed < S.speed, 'gebremst'); T = put('oel'); eq([run(T, 1), T.lives], [['oel'], 3], 'Öl'); T = put('oel'); T.things.push({ kind: 'reifen', x: T.things[0].x, z: T.things[0].z + 14, speed: 0, done: 0 }); eq([run(T, 1).filter(q => q !== 'vorbei'), T.lives], [['oel', 'treffer'], 2], 'Schleudern auf Öl macht nicht unverwundbar'); T = put('werkzeug'); T.lives = 1; eq([run(T, 1), T.lives], [['werkzeug'], 2], 'repariert');
  T = put('wagen', 20); T.x = .8; eq([run(T, 2.5), T.passed, T.points >= E.PASS], [['vorbei'], 1, true], 'überholt'); T = put('laster'); T.lives = 1; eq([run(T, 2), T.status], [['treffer', 'ende'], 'verloren'], 'Ende'); ok(E.sanitize(clone(T)) && !E.step(T, 1, .1).length, 'vorbei ist vorbei');
  S.next = S.verge = S.pos + 500; eq(E.sanitize(clone(S)), S, 'gültig'); const A = race('rasant', 7, .4, 40), Q = race('rasant', 7, .4, 40); eq(A, Q, 'gleiche Partie, gleiches Rennen'); eq(E.sanitize(clone(A)), A, 'unterwegs gültig');
  for (const bad of [{ lives: 9 }, { pos: -1 }, { x: NaN }, { things: [{}] }, { things: [{ kind: 'toString', x: 0, z: 1, speed: 0, done: 0 }] }, { lives: 0 }]) eq(E.sanitize({ ...clone(S), ...bad }), null, 'ungültig');
});
// ------------------------------------------------------------------ Musikkino
// Jeder Handgriff des Vorspielers muss erlaubt sein, und jede Partie muss ein Ende finden
const HAND = {
  minen: (S, a, r) => (a.flag !== undefined ? M.toggleFlag(S, a.flag) : M.open(S, a.open, r)),
  solitaer: (S, a) => (a.finish ? K.finishStep(S) : a.draw ? K.draw(S) : K.move(S, a.from, a.to)),
  sudoku: (S, a) => U.place(S, a.i, a.d),
  doppelt: (S, a, r) => D.move(S, a.dir, r),
  schiffe: (S, a, r) => (a.mix ? true : a.go ? V.begin(S) : a.wait ? V.shoot(S, 1, V.aim(V.view(S.sides[0]), V.left(S.sides[0]), S.level, r)) : V.shoot(S, 0, a.fire)),
  schlange: (S, a, r) => { G.steer(S, a.dir); return G.step(S, r); },
  farbcode: (S, a) => { S.draft = a.guess; return F.check(S); },
  paare: (S, a) => (a.wait ? P.close(S) : P.flip(S, a.flip)),
  schatz: (S, a) => Vorspieler.schatz.play(S, a),
  kreuzwort: (S, a) => { N.cellsOf(S.net, S.net.slots[a.slot]).forEach((i, k) => X.put(S, i, a.word[k])); return !a.slip || (a.slip !== a.word && a.slip.length === a.word.length); },
  gitter: (S, a) => (!a.slip || !W.fits(S, a.slot, a.slip)) && W.put(S, a.slot, a.word) === 'ok',
  bilder: (S, a) => B.paint(S, [a.i], a.v) && (!a.slip || !B.goal(S)[a.i]),
  wuerfel: (S, a, r) => { if (a.think) return true; const go = p => (p.write !== undefined ? Y.write(S, p.write) : (S.hold = p.hold, Y.roll(S, r))); return a.wait ? go(Y.plan(S)) : a.roll ? Y.roll(S, r) : a.write !== undefined ? Y.write(S, a.write) : Y.keep(S, a.keep); },
  golf: (S, a) => { if (a.look) return true; if (a.wait) { for (let k = 0; k < 60 && J.moving(S); k++) J.tick(S); return true; } return J.shoot(S, a.angle, a.power); },
  maumau: (S, a, r) => {
    if (a.round) return Q.next(S); if (a.wait) { const p = S.turn, b = Q.decide(Q.view(S, p), S.who[p - 1], r); if (b.play === undefined) return !!(b.draw ? Q.draw(S) : Q.skip(S)); if (b.mau) Q.say(S, p); return !!Q.play(S, b.play, b.wish); }
    if (a.play === undefined) return !!(a.draw ? Q.draw(S) : Q.skip(S)); if (a.mau) Q.say(S, 0); return !!Q.play(S, a.play, a.wish);
  },
  stellwerk: (S, a) => { const did = a.wait || a.bite || (a.shoo ? T0.shoo(S) : a.flip !== undefined ? T0.flip(S, a.flip) : T0.signal(S, a.signal)); for (let k = 0; k < 7; k++) T0.step(S, 1 / 60); return did; },
  rennen: (S, a) => { for (let k = 0; k < 3; k++) E.step(S, a.steer, 1 / 60); return [-1, 0, 1].includes(a.steer); },
  licht: (S, a) => {
    try { return !a.target || follow(L, S, a) || (a.target === 'pull' && S.wax < 1); } finally { L.tick(S, 1); }
  },
};
function show(id, seed) {
  const r = makeRand(seed), S = Vorspieler[id].create(seed % 2 === 1, r), mind = {};
  let n = 0;
  for (; n < 6000 && (S.status === 'neu' || S.status === 'laeuft'); n++) { const a = Vorspieler[id].next(S, mind, r); if (!a) break; ok(HAND[id](S, a, r), `${id} ${seed}: Handgriff ${n} erlaubt: ${JSON.stringify(a)}`); }
  return { S, n };
}
test('Musikkino: der Vorspieler spielt alle achtzehn Spiele nach den Regeln', () => {
  eq(Object.keys(Vorspieler).sort(), Object.keys(HAND).sort(), 'alle Spiele');
  const runs = Object.fromEntries(Object.keys(HAND).map(id => [id, (id === 'doppelt' ? [1] : [1, 2]).map(k => show(id, k))]));
  for (const id of ['solitaer', 'sudoku', 'farbcode', 'paare', 'kreuzwort', 'gitter', 'licht', 'bilder', 'golf']) ok(runs[id].every(q => q.S.status === 'gewonnen'), id + ' geht auf');
  for (const id of ['minen', 'schiffe', 'schlange', 'doppelt', 'wuerfel', 'maumau', 'stellwerk']) ok(runs[id].every(q => ['gewonnen', 'verloren'].includes(q.S.status)), id + ' geht zu Ende');
  ok(runs.schatz.some(q => q.S.status === 'gewonnen'), 'schatz findet etwas');
  ok(runs.schlange.every(q => q.S.points >= 40) && Math.max(...runs.doppelt[0].S.cells) >= 512 && runs.rennen.every(q => q.S.pos > 1500), 'sehenswert');
});
test('Musikkino: niemand spielt dort perfekt, Patzer kommen vor', () => {
  const seen = {}, note = (id, tries, key) => { for (let k = 1; k <= tries && !seen[id]; k++) { const r = makeRand(k * 31), S = Vorspieler[id].create(false, r), M = {}; for (let n = 0; n < 700 && ['neu', 'laeuft'].includes(S.status); n++) { const a = Vorspieler[id].next(S, M, r); if (!a) break; if (a[key]) { seen[id] = true; break; } HAND[id](S, a, r); } } ok(seen[id], id); };
  note('doppelt', 3, 'oops'); note('solitaer', 5, 'oops'); note('farbcode', 8, 'oops'); note('bilder', 5, 'slip'); note('wuerfel', 6, 'think'); note('sudoku', 3, 'slip'); note('gitter', 4, 'slip');
});
test('Musikkino: Zwischentitel für jedes Spiel, und das Kino fasst Partien und Statistik nicht an', () => {
  const box = vm.createContext({ tt: (de, en) => { eq([Array.isArray(de), de.length], [Array.isArray(en), en.length], 'beide Sprachen'); return de; } }), code = read('js/kino.js');
  const lines = vm.runInContext('(' + code.match(/const LINES = (\{[\s\S]*?\n  \});/)[1] + ')', box);
  eq(Object.keys(lines).sort(), Object.keys(HAND).sort(), 'alle Spiele');
  for (const [id, l] of Object.entries(lines)) ok(l.los && (l.gewonnen || l.verloren) && Object.values(l).flat().every(t => typeof t === 'string' && t.length > 4 && t.length < 80), id);
  ok(!/Store\.|Stats\./.test(code), 'speichert nichts');
});
test('Stile: kein Spiel benutzt für sein Feld eine Klasse, die der Rahmen schon hat', () => {
  const boxes = fs.readdirSync(path.join(root, 'js')).flatMap(f => (/^(toene|musik|woerter)/.test(f) ? [] : [...new Set([...read('js/' + f).matchAll(/box\.className = '([a-z]+)/g)].map(m => m[1]))])), frame = read('js/app.js') + read('index.html').split('<body')[1];
  ok(boxes.length >= 14 && new Set(boxes).size === boxes.length, 'jede nur einmal: ' + boxes); for (const c of boxes) ok(!new RegExp(`class="([a-z ]* )?${c}[ "]`).test(frame), c + ' ist frei');
});
test('Einstellungen: Hinweis auf KI und Lizenzen, die verwiesenen Dateien gibt es', () => {
  const src = read('js/app.js'); for (const t of ['mit KI erzeugt', 'generated with AI', '<b>Claude</b>', '<b>Suno</b>', '<b>Stable Audio</b>', 'keine einzige Bilddatei']) ok(src.includes(t), t);
  const files = [...src.matchAll(/link\('([^']+)'/g)].map(m => m[1]); eq([...new Set(files)].sort(), ['LICENSE', 'README.md#datenschutz', 'radio/LIZENZ.md'], 'Verweise'); files.forEach(f => ok(read(f.split('#')[0]).length > 200, f)); ok(read('README.md').includes('\n## Datenschutz\n'), 'Abschnitt im README');
});
test('Minigolf: alle 27 Bahnen sind in höchstens Par und einem Schlag mehr zu schaffen', () => {
  for (const [c, list] of Object.entries(J.COURSES)) {
    eq(list.length, J.HOLES, c);
    list.forEach((h, n) => {
      ok(Number.isFinite(J.field(h).at2(...h.tee)) && h.name.length === 2 && isInt(h.par, 2, 4), `${c} ${n + 1}: Weg zum Loch`);
      let least = 9; for (let k = 0; k < 4 && least > h.par + 1; k++) { let [x, y] = h.tee, t = k * 1.3, z = 0; while (z < 6) { const a = J.best(h, x, y, t, 26, [.24, .38, .55, .78, 1]); z++; t = a.t + 1; if (a.d === 0) break; x = a.x; y = a.y; } least = Math.min(least, z); }
      ok(least <= h.par + 1, `${c} ${n + 1} ${h.name[0]}: ${least} Schläge, Par ${h.par}`);
    });
  }
});
test('Minigolf: Schlag, Wasser, Rohr, Limit, zu zweit, Speicherprüfung', () => {
  const run = S => { const out = []; for (let k = 0; k < 9000 && J.moving(S); k++) { const e = J.tick(S); if (e && e !== 'bande') out.push(e); } return out; };
  const S = J.create('park'), T = J.create('park'); ok(!J.shoot(S, 0, 0) && J.shoot(S, 3, .5) && !J.shoot(S, 3, .5), 'nur ein Schlag, solange der Ball rollt'); J.shoot(T, 3, .5); run(S); run(T); eq(S.ball, T.ball, 'gleicher Schlag, gleicher Weg'); eq([S.now, S.hole], [1, 0], 'gezählt');
  const R0 = clone(S); J.shoot(R0, 0, .8); for (let k = 0; k < 20; k++) J.tick(R0); const L0 = J.sanitize(clone(R0)); eq([L0.ball.x, L0.now, J.moving(L0)], [S.ball.x, 1, false], 'beim Laden liegt ein rollender Ball wieder am Abschlag'); ok(J.sanitize(clone(L0)) && J.sanitize({ ...L0, hole: 9 }) === null && J.sanitize({ ...L0, cards: [[1]] }) === null, 'Speicherprüfung');
  const A = J.create('see'); A.ball = { x: 4, y: 3.5, vx: 0, vy: 0 }; J.shoot(A, 0, .4); eq([run(A).includes('wasser'), A.now, A.ball.x], [true, 2, 4], 'Wasser: Strafschlag, zurück'); A.now = 7; J.shoot(A, 0, .4); ok(run(A).includes('aus') && A.cards[0][0] === J.LIMIT && A.hole === 1, 'nach acht Schlägen weiter');
  const P0 = J.create('see'); P0.hole = 5; P0.ball = { x: 5, y: 7.6, vx: 0, vy: 0 }; J.shoot(P0, 0, .4); ok(run(P0).includes('rohr') && P0.ball.x > 8, 'Rohr');
  const Z = J.create('zuzweit'); for (let n = 0; n < 18; n++) { const h = J.hole(Z); eq([Z.hole, Z.turn], [Math.floor(n / 2), n % 2], 'abwechselnd'); Z.ball = { x: h.cup[0] - .5, y: h.cup[1], vx: 0, vy: 0 }; J.shoot(Z, 0, .1); run(Z); while (Z.status !== 'gewonnen' && J.hole(Z) === h && Z.turn === n % 2) { J.shoot(Z, Math.atan2(h.cup[1] - Z.ball.y, h.cup[0] - Z.ball.x) * 57.2958, .15); run(Z); } } eq([Z.status, Z.cards.map(c => c.length)], ['gewonnen', [9, 9]], 'beide neun Bahnen'); eq(J.sanitize(clone(Z)).points, J.total(Z, 0), 'fertige Runde');
});
test('Mau-Mau: passen, Sieben, Acht, Bube, Mau, Hausregeln', () => {
  const mk = (hands, top, more = {}) => { const S = Q.create('zwei', makeRand(1), more.rules), used = new Set([...hands.flat(), top]); Object.assign(S, { hands: clone(hands), pile: [top], stock: [...Array(32).keys()].filter(c => !used.has(c)), turn: 0, status: 'laeuft' }, more); S.rules = Q.tidyRules(more.rules); ok(Q.sanitize(clone(S)), 'gültig'); return S; };
  let S = mk([[17, 8, 4, 30], [0, 16, 9]], 19); eq(Q.legal(S), [17, 4], 'Farbe, Wert oder Bube'); ok(!Q.play(S, 4) && Q.play(S, 4, 3) && S.wish === 3, 'Bube nur mit Wunsch'); eq(Q.legal(S), [], 'Wunsch gilt'); Q.draw(S); ok(S.hands[1].length === 4, 'gezogen');
  S = mk([[16, 8, 1], [0, 9, 10]], 19); Q.play(S, 16); eq([S.owe, Q.legal(S)], [2, [0]], 'Sieben, stapeln erlaubt'); Q.play(S, 0); eq([S.owe, Q.legal(S)], [4, [8]], 'vier'); const n = Q.draw(S); eq([n.took, n.fine, S.owe, S.turn], [4, true, 0, 1], 'ziehen und aussetzen'); S = mk([[16, 8], [0, 9]], 19, { rules: { stapeln: false } }); Q.play(S, 16); eq(Q.legal(S), [], 'ohne Stapeln');
  S = mk([[17, 8, 1], [0, 9]], 19); eq([Q.play(S, 17).skipped, S.turn], [1, 0], 'Acht: aussetzen'); S = mk([[4, 8, 1], [0, 9]], 12); eq(Q.legal(S).includes(4), false, 'Bube auf Bube stinkt'); S = mk([[4, 8, 1], [0, 9]], 12, { rules: { bube: true } }); ok(Q.legal(S).includes(4), 'Hausregel');
  S = mk([[18, 17], [21, 9, 3]], 19); ok(Q.canSay(S, 0) && !Q.canSay(S, 1)); Q.play(S, 18); eq(Q.play(S, 21).caught, 0, 'Mau vergessen'); eq(S.hands[0].length, 3, 'zwei Karten'); S = mk([[18, 17], [21, 9, 3]], 19); Q.say(S, 0); Q.play(S, 18); eq(Q.play(S, 21).caught, -1, 'Mau gesagt');
  S = mk([[18], [4, 7]], 19); ok(Q.play(S, 18).won && S.ended === 0); eq(S.marks, [0, 31], 'Minuspunkte'); ok(Q.next(S) && S.round === 1 && S.hands.every(h => h.length === 5), 'nächste Runde');
});
test('Mau-Mau: der Computer sieht keine fremden Karten, alle Gegner sind schlagbar', () => {
  const S = Q.create('vier', makeRand(3)), v = JSON.stringify(Q.view(S, 1)); S.hands[0] = S.hands[0].slice().reverse(); S.stock.reverse(); eq(JSON.stringify(Q.view(S, 1)), v, 'Sicht hängt nicht an fremden Karten'); ok(!/hands|stock|rng/.test(v), 'nichts Verdecktes');
  for (const [level, low, high] of [['zwei', .38, .7], ['vier', .15, .45]]) { let won = 0; for (let k = 1; k <= 150; k++) { const r = makeRand(k), P0 = Q.create(level, r); for (let n = 0; n < 4000 && ['neu', 'laeuft'].includes(P0.status); n++) { if (P0.ended !== null) { Q.next(P0); continue; } const p = P0.turn, a = Q.decide(Q.view(P0, p), p ? P0.who[p - 1] : 'blum', r); if (a.mau) Q.say(P0, p); ok(a.play !== undefined ? Q.play(P0, a.play, a.wish) : a.draw ? Q.draw(P0) : Q.skip(P0), 'erlaubter Zug'); if (n % 40 === 0) eq(Q.sanitize(clone(P0)), P0, 'Speicherprüfung'); } if (P0.status === 'gewonnen') won++; } ok(won / 150 > low && won / 150 < high, `${level}: ${won} von 150`); }
});
test('Stellwerk: jede Schicht ist zu schaffen, Nichtstun nicht', () => {
  let days = [];
  const shift = (level, seed, lag) => { days = []; const S = T0.create(level, makeRand(seed)); let w = 0; for (let n = 0; n < 60 * 1400 && ['neu', 'laeuft'].includes(S.status); n++) { if (S.rest) { days.push(S.day); eq(T0.sanitize(clone((({ last, ...z }) => z)(S))).rest, true, 'Feierabend gespeichert'); T0.morning(S); } T0.step(S, 1 / 60); w -= 1 / 60; if (w <= 0 && lag < 99) { const a = T0.advise(S); if (a) { if (a.shoo) T0.shoo(S); else if (a.flip !== undefined) T0.flip(S, a.flip); else T0.signal(S, a.signal); w = lag; } } if (n % 1500 === 0) { const { last, ...z } = S; eq(T0.sanitize(clone(z)), z, 'Speicherprüfung'); } } return S; };
  for (const level of ['dorf', 'stadt', 'knoten']) {
    const P0 = T0.plan(level); P0.in.forEach(n => eq(P0.reach[n].length, P0.out.length, `${level}: von ${n} aus sind alle Ziele erreichbar`));
    for (let k = 1; k <= 4; k++) { const S = shift(level, k, .5); ok(S.status === 'gewonnen' && S.right > 30, `${level} ${k}: ${S.status}, ${S.right} am Ziel`); } eq(shift(level, 1, 1e9).status, 'verloren', level + ' ohne Fahrdienstleiter');
  }
  for (let k = 1; k <= 3; k++) { const S = shift('woche', k, .3); ok(S.status === 'gewonnen' && S.day === 6, `Dienstwoche ${k}: ${S.status} am Tag ${S.day + 1}`); eq(days, [0, 1, 2, 3, 4, 5], 'sechs Nächte'); }
  let lost = 0; for (let k = 1; k <= 4; k++) if (shift('woche', k, 1.7).status === 'verloren') lost++; ok(lost >= 3, 'gemächlich ist die Woche kaum zu schaffen');
});
test('Stellwerk: Dienstwoche mit Nebel, klemmender Weiche, Nachtruhe und alten Partien', () => {
  const S = T0.create('woche', makeRand(1)); S.lives = 2; ok(!T0.morning(S), 'erst nach Feierabend'); S.rest = true; eq(T0.step(S, 1), [], 'nachts fährt nichts'); ok(T0.morning(S) && S.day === 1 && S.lives === 3 && S.clock === 0 && !S.rest, 'neuer Tag, ein Punkt Geduld zurück');
  const t = { id: 1, kind: 'regio', to: 1, way: [0], pos: .5, v: 1, age: 0, stuck: 0 }; ok(!T0.known(S, t) && T0.known(S, { ...t, pos: 2 }) && T0.known(T0.create('dorf', makeRand(1)), t), 'Nebel verbirgt das Ziel nur kurz');
  S.trains = [t]; eq(T0.advise(S), null, 'auch der Vorspieler sieht nicht durch den Nebel'); S.trains = []; S.day = 3; S.rest = false; Object.assign(S, clone((Z => { Z.day = 2; Z.rest = true; T0.morning(Z); return Z; })(T0.create('woche', makeRand(2))))); S.jam = { k: 1, left: 3 };
  eq([T0.flip(S, 1), S.set[1], T0.flip(S, 1), T0.flip(S, 1), S.set[1], S.jam], ['klemmt', 0, 'klemmt', true, 1, null], 'dreimal tippen'); ok(T0.flip(S, 1) === true, 'danach leicht');
  const old = T0.create('stadt', makeRand(1)); for (const k of ['day', 'rest', 'jam', 'jamAt']) delete old[k]; ok(T0.sanitize(clone(old)), 'Partien von früher laufen weiter'); ok(!T0.sanitize({ ...clone(old), day: 3 }), 'Tag nur in der Dienstwoche');
});
test('Stellwerk: Signal, Einmündung, verriegelte Weiche, Kuh', () => {
  const S = T0.create('stadt', makeRand(1)), P0 = T0.plan('stadt'), train = (id, k, pos) => ({ id, kind: 'regio', to: 2, way: [k], pos, v: 1.75, age: 0, stuck: 0 }), run = (Z, sec) => { const out = []; for (let k = 0; k < sec * 60; k++) out.push(...T0.step(Z, 1 / 60)); return out; }; S.next = S.cowAt = 9e4;
  const A = clone(S); A.trains = [train(1, 3, 4), train(2, 2, P0.edge[2].len - 1.5)]; ok(run(A, 6).includes('rumms') && A.lives === T0.LIVES - 2 && !A.trains.length, 'zwei treffen sich'); const C = clone(S); C.trains = [train(1, 3, 4), train(2, 2, P0.edge[2].len - 2.5)]; T0.signal(C, P0.sig.indexOf(2)); ok(!run(C, 6).includes('rumms') && C.trains.some(t => t.id === 2 && t.v < .1), 'das Signal hält einen auf'); T0.signal(C, P0.sig.indexOf(2)); run(C, 3); ok(!C.trains.some(t => t.id === 2 && t.way.length === 1), 'grün: weiter');
  const D = clone(S); D.trains = [train(1, 0, P0.edge[0].len - .1)]; run(D, .3); eq([T0.locked(D, 0), T0.flip(D, 0), T0.flip(D, 1)], [true, false, true], 'unter dem Zug verriegelt'); const K0 = clone(S); K0.trains = [train(1, 3, 1)]; K0.cow = { edge: 3, at: 4, till: 99 }; run(K0, 5); ok(K0.trains[0].v < .1 && K0.trains[0].pos < 4 && T0.shoo(K0) && !K0.cow, 'Kuh hält auf'); run(K0, 3); ok(K0.trains[0].pos !== 3.5, 'danach frei');
});
test('Siegfeier: jedes Spiel feiert, und nichts bleibt liegen', () => {
  for (const f of ['minen', 'solitaer', 'sudoku', 'doppelt', 'schiffe', 'schlange', 'farbcode', 'paare', 'schatz', 'kreuzwort', 'gitter', 'licht', 'wuerfel', 'golf', 'maumau', 'stellwerk']) ok(/Feier\.run\(/.test(read(`js/${f}.js`)), f + ' feiert');
  for (const f of ['bilder', 'rennen']) ok(/api\.party\(\)/.test(read(`js/${f}.js`)), f + ' lässt Konfetti fallen');
  const src = read('js/feier.js'); ok(/if \(!calm\.matches\)/.test(src), 'achtet auf „weniger Bewegung“'); ok(/pointer-events:none/.test(src), 'fängt keine Klicks ab');
  ok(/hideResult = \(\) => \{ Feier\.stop\(\)/.test(read('js/app.js')), 'neue Partie räumt auf'); eq((read('js/kino.js').match(/Feier\.stop\(\)/g) || []).length, 2, 'Musikkino räumt auf');
});
test('Dateien: Skripte stehen in index.html und in sw.js (CORE)', () => {
  // musik.js wird erst bei Bedarf nachgeladen (sfx.js)
  const files = fs.readdirSync(path.join(root, 'js')).map(f => 'js/' + f).filter(f => f !== 'js/musik.js').sort();
  eq([...read('index.html').matchAll(/<script src="([^"]+)">/g)].map(m => m[1]).sort(), files, 'index.html');
  eq([...read('sw.js').split('OPTIONAL')[0].matchAll(/'(js\/[^']+)'/g)].map(m => m[1]).sort(), files, 'sw.js');
});

test('Klänge: jeder benutzte Ton existiert, Aufnahmen sind MP3', () => {
  const sfx = read('js/sfx.js'), part = name => sfx.split(`const ${name} = {`)[1].split('};')[0];
  const known = new Set([...part('SOUNDS').matchAll(/^\s+(\w+):/gm), ...part('SAMPLES').matchAll(/(\w+):\s+\[/g)].map(m => m[1]));
  const code = fs.readdirSync(path.join(root, 'js')).filter(f => !/^(toene|musik|woerter|sfx)/.test(f)).map(f => read('js/' + f)).join('\n');
  const used = [...code.matchAll(/(?:api\.sound|Sfx\.play)\(([^;\n]*?)\);/g)].flatMap(m => [...m[1].matchAll(/'([a-z]+)'/g)].map(k => k[1])).filter(k => !['wasser', 'paar'].includes(k));
  ok(used.length > 30, 'Aufrufe gefunden');
  eq([...new Set(used.filter(k => !known.has(k)))], [], 'unbekannte Töne');
  const TOENE = vm.runInNewContext(read('js/toene.js') + ';TOENE');
  const mp3 = (name, data) => { const b = Buffer.from(data, 'base64'); ok(b.length > 800 && (b.subarray(0, 3).toString() === 'ID3' || b[0] === 255), 'MP3: ' + name); };
  for (const [name, data] of Object.entries(TOENE)) mp3(name, data);
  for (const m of part('SAMPLES').matchAll(/'([\w-]+)'/g)) ok(TOENE[m[1]], 'Aufnahme ' + m[1]);
  ok(read('js/toene.js').length < 720 * 1024, 'Aufnahmen bleiben sparsam (CONTRIBUTING.md)');
});

test('Musik: jede Datei ist eingetragen und hat den richtigen Aufbau', () => {
  const names = vm.runInNewContext('(' + read('js/sfx.js').match(/const FILES = (\{[^}]*\});/)[1] + ')'), list = Object.keys(names);
  const files = ['js/musik.js', ...['musik', 'radio'].flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.js')).map(f => dir + '/' + f))];
  eq(list[0], 'js/musik.js', 'Standard zuerst');
  eq(list.slice().sort(), files.sort(), 'FILES in sfx.js');
  const themes = vm.runInNewContext('(' + read('js/sfx.js').match(/const THEMES = (\{[^}]*\});/)[1] + ')'), games = read('js/app.js').match(/const GAMES = \[([^\]]+)\]/)[1].split(', ').map(g => read(`js/${g.toLowerCase()}.js`).match(/^\s+id: '(\w+)'/m)[1]);
  eq(Object.keys(themes).sort(), games.sort(), 'jedes Spiel hat ein Lied');
  eq(Object.values(themes).map(id => `radio/${id}.js`).sort(), list.filter(f => f.startsWith('radio/')).sort(), 'jedes Lied gehört zu einem Spiel');
  for (const f of files) {
    const box = vm.createContext({}), id = f.replace(/^.*\//, '').replace(/\.js$/, '');
    vm.runInContext(read(f), box);
    const [p, more] = box.KURZWEIL_MUSIK, b = Buffer.from(p.data, 'base64');
    ok(!more && p.id === id, 'id: ' + f);
    eq([p.name.de, p.name.en], [...names[f]], 'Namen in FILES und Datei: ' + f);
    const song = f.startsWith('radio/'), len = p.end - p.start;
    ok(len >= 60 && len <= 300 && (song ? p.once && p.list === 'radio' : p.start >= .1 && !p.once && !p.list), 'Länge und Liste: ' + f);
    ok((b.subarray(0, 3).toString() === 'ID3' || b[0] === 255) && b.length < (song ? 2.2e6 : 1.5e6), 'MP3, nicht zu groß: ' + f);
    if (song) ok(b.subarray(0, 8192).toString('latin1').replaceAll('\0', '').includes('made with suno') && /nicht unter die MIT-Lizenz/.test(read(f).slice(0, 300)), 'Herkunft und Lizenz vermerkt: ' + f);
  }
});

console.log(`\n${passed} bestanden, ${failed} fehlgeschlagen`);
process.exit(failed || !passed ? 1 : 0);
