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
for (const f of ['data', 'minen-regeln', 'solitaer-regeln', 'sudoku-regeln']) vm.runInThisContext(read(`js/${f}.js`), { filename: f + '.js' });
// const auf oberster Ebene eines Skripts landet nicht in globalThis – deshalb hier abholen
const { Stats, makeRand, fmtTime, MinenRegeln: M, SolitaerRegeln: K, SudokuRegeln: U } =
  vm.runInThisContext('({ Stats, makeRand, fmtTime, MinenRegeln, SolitaerRegeln, SudokuRegeln })');

const only = (process.argv[2] || '').toLowerCase();
let passed = 0, failed = 0;
function ok(cond, what) { if (!cond) throw new Error(what); }
function eq(got, want, what) { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) throw new Error(`${what}: erwartet ${b}, bekommen ${a}`); }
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

// ------------------------------------------------------------------ Rahmen
test('Statistik: Bestzeit und Zähler', () => {
  Stats.started('x', 'a');
  eq(Stats.won('x', 'a', 50), false, 'erste Zeit ist kein Rekord');
  eq(Stats.won('x', 'a', 60), false, 'langsamer');
  eq(Stats.won('x', 'a', 40), true, 'schneller');
  eq(Stats.of('x', 'a'), { played: 1, won: 3, best: 40 }, 'Stand');
  store.set('kurzweil-statistik', '{"x":{"a":{"won":"<b>"}}}');
  eq(Stats.of('x', 'a'), { played: 0, won: 0, best: 0 }, 'Unsinn wird ignoriert');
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
