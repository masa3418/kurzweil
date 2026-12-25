'use strict';
// ---------------------------------------------------------------------------
// Sudoku – Regeln, Löser und Rätselgenerator (ohne Oberfläche, geprüft in tools/test.js)
// Gitter: 81 Zahlen, 0 = leer. Kandidaten und Notizen als Bitmaske: Bit d (1 … 9) gesetzt = Ziffer d möglich.
//
// Der Löser arbeitet nur mit Logik, nie mit Ausprobieren. Der Generator nimmt Zahlen weg, solange der Löser das Rätsel noch
// schafft – damit ist jedes Rätsel eindeutig und ohne Raten lösbar.
// ---------------------------------------------------------------------------
const SudokuRegeln = (() => {
  // logic 0: nur Einzelne (ein Feld hat nur eine Möglichkeit / eine Ziffer passt nur an eine Stelle)
  // logic 1: dazu Ausschluss über Blöcke und Paare
  const LEVELS = {
    leicht: { clues: 40, logic: 0 },
    mittel: { clues: 30, logic: 0 },
    schwer: { clues: 24, logic: 1 },
  };
  const ALL = 0b1111111110, bit = d => 1 << d;
  const bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
  const digit = m => 31 - Math.clz32(m);
  const row = i => Math.floor(i / 9), col = i => i % 9, box = i => Math.floor(row(i) / 3) * 3 + Math.floor(col(i) / 3);
  const CELLS = [...Array(81).keys()];
  const UNITS = [];   // 0 … 8 Zeilen, 9 … 17 Spalten, 18 … 26 Blöcke
  for (const f of [row, col, box]) for (let k = 0; k < 9; k++) UNITS.push(CELLS.filter(i => f(i) === k));
  const PEERS = CELLS.map(i => CELLS.filter(k => k !== i && (row(k) === row(i) || col(k) === col(i) || box(k) === box(i))));

  const candidates = g => CELLS.map(i => (g[i] ? 0 : PEERS[i].reduce((m, k) => m & ~bit(g[k]), ALL)));

  // ---------------------------------------------------------------- Löser
  // Nächste sichere Zahl: { i, d, why } mit why = 'feld' | 'zeile' | 'spalte' | 'block'; null, wenn es keine gibt
  function nextSingle(g, cand) {
    for (let u = 26; u >= 0; u--) {       // Blöcke zuerst: Das sieht auch ein Mensch am leichtesten
      let once = 0, more = 0;
      for (const i of UNITS[u]) { more |= once & cand[i]; once |= cand[i]; }
      once &= ~more;
      if (once) { const d = digit(once & -once); return { i: UNITS[u].find(k => cand[k] & bit(d)), d, why: u >= 18 ? 'block' : u >= 9 ? 'spalte' : 'zeile' }; }
    }
    for (const i of CELLS) if (cand[i] && bits(cand[i]) === 1) return { i, d: digit(cand[i]), why: 'feld' };
    return null;
  }
  // Kandidaten streichen (Blockausschluss, nackte und versteckte Paare). Meldet, ob sich etwas geändert hat.
  function eliminate(cand) {
    let changed = false;
    const strike = (i, m) => { if (cand[i] & m) { cand[i] &= ~m; changed = true; } };
    for (let u = 0; u < 27; u++) for (let d = 1; d <= 9; d++) {
      const spots = UNITS[u].filter(i => cand[i] & bit(d));
      if (spots.length < 2 || spots.length > 3) continue;
      for (let v = 0; v < 27; v++) {
        if (v === u || !spots.every(i => UNITS[v].includes(i))) continue;
        for (const i of UNITS[v]) if (!spots.includes(i)) strike(i, bit(d));
      }
    }
    if (changed) return true;
    for (const unit of UNITS) {
      const open = unit.filter(i => cand[i]);
      for (let a = 0; a < open.length; a++) for (let b = a + 1; b < open.length; b++) {
        const m = cand[open[a]] | cand[open[b]];
        if (bits(m) === 2) { for (const i of open) if (i !== open[a] && i !== open[b]) strike(i, m); }
        else {
          const rest = open.reduce((r, i) => (i === open[a] || i === open[b] ? r : r | cand[i]), 0);
          const pair = cand[open[a]] & cand[open[b]] & ~rest;
          if (bits(pair) === 2) { strike(open[a], ~pair & ALL); strike(open[b], ~pair & ALL); }
        }
      }
      if (changed) return true;
    }
    return false;
  }
  function solve(puzzle, logic) {
    const g = puzzle.slice(), cand = candidates(g);
    let left = g.filter(d => !d).length;
    while (left) {
      const s = nextSingle(g, cand);
      if (!s) { if (logic && eliminate(cand)) continue; return null; }
      g[s.i] = s.d; cand[s.i] = 0; left--;
      for (const k of PEERS[s.i]) cand[k] &= ~bit(s.d);
    }
    return isSolved(g) ? g : null;
  }
  const isSolved = g => UNITS.every(u => u.reduce((m, i) => m | bit(g[i]), 0) === ALL);

  // ---------------------------------------------------------------- Generator
  function fullGrid(rand) {
    const g = new Array(81).fill(0);
    const fill = () => {
      let best = -1, mask = 0, n = 10;    // Feld mit den wenigsten Möglichkeiten zuerst
      for (const i of CELLS) if (!g[i]) {
        const m = PEERS[i].reduce((a, k) => a & ~bit(g[k]), ALL), c = bits(m);
        if (c < n) { n = c; best = i; mask = m; }
      }
      if (best < 0) return true;
      for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => mask & bit(k)), rand)) { g[best] = d; if (fill()) return true; }
      g[best] = 0;
      return false;
    };
    fill();
    return g;
  }
  function dig(sol, L, rand) {
    const g = sol.slice();
    let clues = 81;
    for (const i of shuffle(CELLS.slice(0, 41), rand)) {   // Paare gegenüberliegender Felder: Das Muster bleibt symmetrisch
      const k = 80 - i, n = i === k ? 1 : 2;
      if (clues - n < L.clues) continue;
      g[i] = g[k] = 0;
      if (solve(g, L.logic)) clues -= n; else { g[i] = sol[i]; g[k] = sol[k]; }
    }
    return g;
  }
  function create(level, seed) {
    const L = LEVELS[level], rand = makeRand(seed);
    let sol, given;
    // „Schwer“ soll mehr brauchen als einzelne Zahlen – sonst neu würfeln
    do { sol = fullGrid(rand); given = dig(sol, L, rand); } while (L.logic && solve(given, 0));
    return { v: 1, level, status: 'neu', t: 0, given, sol, val: given.slice(), notes: new Array(81).fill(0), undo: [] };
  }

  // ---------------------------------------------------------------- Züge
  const UNDO_MAX = 200;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  function remember(S) {
    S.undo.push([S.val.slice(), S.notes.slice()]);
    if (S.undo.length > UNDO_MAX) S.undo.shift();
    S.status = 'laeuft';
  }
  // Ziffer eintragen (dieselbe noch einmal löscht sie). Notizen derselben Ziffer in Zeile, Spalte und Block verschwinden.
  function place(S, i, d) {
    if (!playing(S) || S.given[i] || !isInt(d, 1, 9)) return false;
    remember(S);
    S.val[i] = S.val[i] === d ? 0 : d;
    S.notes[i] = 0;
    if (S.val[i]) for (const k of PEERS[i]) S.notes[k] &= ~bit(d);
    if (S.val.every((v, k) => v === S.sol[k])) S.status = 'gewonnen';
    return true;
  }
  function note(S, i, d) {
    if (!playing(S) || S.val[i] || !isInt(d, 1, 9)) return false;
    remember(S);
    S.notes[i] ^= bit(d);
    return true;
  }
  function erase(S, i) {
    if (!playing(S) || S.given[i] || (!S.val[i] && !S.notes[i])) return false;
    remember(S);
    S.val[i] = 0; S.notes[i] = 0;
    return true;
  }
  function undo(S) {
    if (!playing(S) || !S.undo.length) return false;
    [S.val, S.notes] = S.undo.pop();
    return true;
  }
  // Felder, deren Zahl doppelt vorkommt (verstößt sichtbar gegen die Regeln)
  const conflicts = g => new Set(CELLS.filter(i => g[i] && PEERS[i].some(k => g[k] === g[i])));

  // Tipp: { wrong: i } – hier steht ein Fehler – oder { i, d, why, deep } mit der nächsten logisch sicheren Zahl
  // (deep = vorher waren Ausschluss oder Paare nötig); null, wenn alles ausgefüllt ist
  function hint(S) {
    const wrong = CELLS.find(i => S.val[i] && S.val[i] !== S.sol[i]);
    if (wrong !== undefined) return { wrong };
    const cand = candidates(S.val);
    let deep = false, s = nextSingle(S.val, cand);
    while (!s && eliminate(cand)) { deep = true; s = nextSingle(S.val, cand); }
    if (s) return { ...s, deep };
    const i = S.val.indexOf(0);
    return i < 0 ? null : { i, d: S.sol[i], why: 'feld', deep: true };
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const grid = g => intList(g, 81, 0, 9), notes = n => intList(n, 81, 0, ALL);
    if (![raw.given, raw.sol, raw.val].every(grid) || !notes(raw.notes) || !isSolved(raw.sol)) return null;
    const fits = v => CELLS.every(i => !raw.given[i] || (raw.given[i] === raw.sol[i] && v[i] === raw.given[i]));
    if (!fits(raw.val)) return null;
    const list = Array.isArray(raw.undo) ? raw.undo.slice(-UNDO_MAX) : [];
    if (!list.every(u => Array.isArray(u) && grid(u[0]) && notes(u[1]) && fits(u[0]))) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, given: raw.given.slice(), sol: raw.sol.slice(), val: raw.val.slice(),
      notes: raw.notes.slice(), undo: list.map(u => [u[0].slice(), u[1].slice()]) };
  }
  const forSave = S => ({ ...S, undo: S.undo.slice(-60) });

  return { LEVELS, PEERS, UNITS, row, col, box, bit, create, solve, isSolved, candidates, place, note, erase, undo, conflicts, hint, sanitize, forSave };
})();
