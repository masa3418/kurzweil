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
for (const f of ['data', 'minen-regeln', 'solitaer-regeln', 'sudoku-regeln', 'doppelt-regeln', 'vier-regeln', 'schlange-regeln', 'farbcode-regeln', 'paare-regeln', 'schatz-regeln']) vm.runInThisContext(read(`js/${f}.js`), { filename: f + '.js' });
// const auf oberster Ebene eines Skripts landet nicht in globalThis – deshalb hier abholen
const { Stats, makeRand, fmtTime, MinenRegeln: M, SolitaerRegeln: K, SudokuRegeln: U, DoppeltRegeln: D, VierRegeln: V, SchlangeRegeln: G, FarbcodeRegeln: F, PaareRegeln: P, SchatzRegeln: Z } =
  vm.runInThisContext('({ Stats, makeRand, fmtTime, MinenRegeln, SolitaerRegeln, SudokuRegeln, DoppeltRegeln, VierRegeln, SchlangeRegeln, FarbcodeRegeln, PaareRegeln, SchatzRegeln })');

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

// ------------------------------------------------------------------ Viererreihe
const vier = (hist, level = 'zuzweit', first = 1) => V.replay(level, first, hist);
test('Viererreihe: waagerecht, senkrecht, schräg, unentschieden', () => {
  eq(vier([0, 0, 1, 1, 2, 2, 3]).line, [0, 1, 2, 3], 'waagerecht');
  eq(vier([4, 5, 4, 5, 4, 5, 4]).line, [4, 11, 18, 25], 'senkrecht');
  eq(vier([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]).line, [0, 8, 16, 24], 'steigend');
  eq(vier([6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3]).line, [24, 18, 12, 6], 'fallend');
  eq(vier([5, 6, 5, 6, 5, 0, 6]).line, null, 'nicht um die Ecke');
  eq(vier([0, 0, 0, 0, 0, 0, 0]), null, 'Spalte voll');
});
test('Viererreihe: Zurück nimmt die Antwort des Computers mit', () => {
  const S = vier([3, 3, 2, 4], 'mittel');
  ok(V.undo(S), 'zurück');
  eq([S.hist, S.turn, S.status], [[3, 3], 1, 'laeuft'], 'du bist wieder dran');
  const T = vier([3], 'mittel', 2);
  eq([T.status, V.undoCount(T)], ['neu', 0], 'der erste Zug des Computers bleibt');
  const Z = vier([3, 3]);
  V.undo(Z);
  eq([Z.hist, Z.turn], [[3], 2], 'zu zweit ein Zug');
});
test('Viererreihe: Computer gewinnt, wenn er kann, und wehrt ab', () => {
  for (const level of ['leicht', 'mittel', 'schwer']) eq(V.choose(vier([0, 3, 0, 3, 1, 3, 6], level), makeRand(1)), 3, level + ' vollendet');
  for (const level of ['mittel', 'schwer']) for (let s = 0; s < 5; s++) eq(V.choose(vier([3, 0, 3, 0, 3], level), makeRand(s)), 3, level + ' blockt');
});
test('Viererreihe: Stärken sind gestaffelt', () => {
  const duel = (a, b, games) => {
    let points = 0;
    for (let s = 0; s < games; s++) {
      const r = makeRand(s), S = V.create('zuzweit', s % 2 + 1);
      while (S.status === 'neu' || S.status === 'laeuft') ok(V.play(S, V.choose(S, r, S.turn === 1 ? a : b)) >= 0, 'erlaubter Zug');
      points += S.winner === 1 ? 1 : S.winner ? 0 : .5;
    }
    return points / games;
  };
  ok(duel('mittel', 'leicht', 30) > .8, 'Mittel schlägt Leicht');
  ok(duel('schwer', 'mittel', 8) > .6, 'Schwer schlägt Mittel');
});
test('Viererreihe: gespeicherte Partie wird geprüft', () => {
  const S = vier([3, 2, 4], 'schwer');
  eq(V.sanitize(clone(V.forSave(S))), S, 'gültig');
  const f = V.forSave(S);
  for (const bad of [null, {}, { ...f, hist: [9] }, { ...f, hist: ['3'] }, { ...f, hist: [1, 1, 1, 1, 1, 1, 1] }, { ...f, first: 3 }]) eq(V.sanitize(bad), null, 'ungültig');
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
    ok(Z.fair(S, Z.LEVELS[level].power), 'erreichbar');
    ok(S.cells.slice(0, S.w).every(c => c === Z.FREI), 'Wiese ist frei');
    if (s < 5) eq(Z.sanitize(clone(S)), S, 'gültig');
  }
});
test('Schatzgräber: Schläge, Funde und Kraft', () => {
  const S = mine(), c = Z.tent(S), full = S.power;
  Z.act(S, 'runter');
  eq([S.at, S.power], [S.w + c, full - 1], 'ein Schritt');
  S.cells[S.at + 1] = Z.GOLD;
  eq([Z.act(S, 'rechts').what, Z.act(S, 'rechts').what, Z.act(S, 'rechts')], ['schlag', 'schlag', { what: 'frei', find: Z.GOLD }], 'drei Schläge');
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
test('Schatzgräber: gespeicherte Partie wird geprüft', () => {
  const S = Z.create('mittel', makeRand(5)); for (let k = 0; k < 12; k++) Z.act(S, 'runter');
  eq(Z.sanitize(clone(S)), S, 'gültig');
  for (const bad of [null, {}, { ...S, cells: S.cells.map(() => 0) }, { ...S, power: 9999 }, { ...S, pick: 9 }, { ...S, money: S.points + 1 }, { ...S, at: S.w * S.h - 1 }, { ...S, chests: 2 }]) eq(Z.sanitize(bad), null, 'ungültig');
});

// ------------------------------------------------------------------ Rahmen
test('Statistik: Bestzeit, Punkte und Zähler', () => {
  Stats.count('x', 'a', 'played'); Stats.count('x', 'a', 'draw');
  eq(Stats.won('x', 'a', 50), false, 'erste Zeit ist kein Rekord');
  eq(Stats.won('x', 'a', 60), false, 'langsamer');
  eq(Stats.won('x', 'a', 40), true, 'schneller');
  eq([Stats.points('x', 'a', 10), Stats.points('x', 'a', 5), Stats.points('x', 'a', 10), Stats.points('x', 'a', 11)], [false, false, false, true], 'Punkterekord');
  eq(Stats.of('x', 'a'), { played: 1, won: 3, best: 40, top: 11, draw: 1 }, 'Stand');
  store.set('kurzweil-statistik', '{"x":{"a":{"won":"<b>"}}}');
  eq(Stats.of('x', 'a'), { played: 0, won: 0, best: 0, top: 0, draw: 0 }, 'Unsinn wird ignoriert');
  ok([...store.keys()].every(k => k.startsWith('kurzweil-')), 'alle Schlüssel mit Vorsilbe');
});
test('Zeitangaben', () => { eq([fmtTime(7), fmtTime(754), fmtTime(3723)], ['0:07', '12:34', '1:02:03'], 'Format'); });
test('Dateien: Skripte stehen in index.html und in sw.js (CORE)', () => {
  const files = fs.readdirSync(path.join(root, 'js')).map(f => 'js/' + f).sort();
  eq([...read('index.html').matchAll(/<script src="([^"]+)">/g)].map(m => m[1]).sort(), files, 'index.html');
  eq([...read('sw.js').matchAll(/'(js\/[^']+)'/g)].map(m => m[1]).sort(), files, 'sw.js');
});

console.log(`\n${passed} bestanden, ${failed} fehlgeschlagen`);
process.exit(failed || !passed ? 1 : 0);
