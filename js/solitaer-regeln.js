'use strict';
// ---------------------------------------------------------------------------
// Solitär (Klondike) – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Karten sind Zahlen 0 … 51: Farbe = c / 13 (0 Kreuz, 1 Karo, 2 Herz, 3 Pik), Wert = c % 13 (0 Ass … 12 König).
// Zustand: stock (Stapel, letzte Karte liegt oben), waste (aufgedeckt, letzte liegt oben), found (je Farbe, wie viele
// Karten abgelegt sind), tab (sieben Spalten mit d = verdeckt und u = offen).
// Orte: { p: 'w' } Ablage, { p: 'f', s } Ziel der Farbe s, { p: 't', c, i } Spalte c ab der offenen Karte i.
// ---------------------------------------------------------------------------
const SolitaerRegeln = (() => {
  const LEVELS = { eins: { draw: 1 }, drei: { draw: 3 } };
  const UNDO_MAX = 500, UNDO_SAVED = 60;
  const suit = c => Math.floor(c / 13), rank = c => c % 13, red = c => suit(c) === 1 || suit(c) === 2;

  function create(level, seed) {
    const deck = shuffle([...Array(52).keys()], makeRand(seed)), tab = [];
    for (let c = 0; c < 7; c++) { const cards = deck.splice(0, c + 1); tab.push({ d: cards.slice(0, c), u: cards.slice(c) }); }
    return { v: 1, level, seed, status: 'neu', t: 0, moves: 0, stock: deck, waste: [], found: [0, 0, 0, 0], tab, undo: [] };
  }

  // ---------------------------------------------------------------- Züge
  const piles = S => ({ stock: S.stock, waste: S.waste, found: S.found, tab: S.tab });
  const snapshot = S => JSON.stringify(piles(S));
  function remember(S) {
    S.undo.push(snapshot(S));
    if (S.undo.length > UNDO_MAX) S.undo.shift();
    S.moves++;
    if (S.status === 'neu') S.status = 'laeuft';
  }
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  // Karten, die von diesem Ort aus bewegt würden ([] = keine)
  function cardsAt(S, from) {
    if (from.p === 'w') return S.waste.slice(-1);
    if (from.p === 'f') return S.found[from.s] ? [from.s * 13 + S.found[from.s] - 1] : [];
    return S.tab[from.c].u.slice(from.i);
  }
  function canMove(S, from, to) {
    const cards = cardsAt(S, from);
    if (!cards.length || !playing(S)) return false;
    const c = cards[0];
    if (to.p === 'f') return from.p !== 'f' && cards.length === 1 && to.s === suit(c) && S.found[suit(c)] === rank(c);
    if (to.p !== 't' || (from.p === 't' && from.c === to.c)) return false;
    const { d, u } = S.tab[to.c];
    if (!u.length) return !d.length && rank(c) === 12;
    const top = u[u.length - 1];
    return red(top) !== red(c) && rank(top) === rank(c) + 1;
  }
  function move(S, from, to) {
    if (!canMove(S, from, to)) return false;
    const cards = cardsAt(S, from);
    remember(S);
    if (from.p === 'w') S.waste.pop();
    else if (from.p === 'f') S.found[from.s]--;
    else {
      const col = S.tab[from.c];
      col.u.length = from.i;
      if (!col.u.length && col.d.length) col.u.push(col.d.pop());   // nächste Karte dreht sich von selbst um
    }
    if (to.p === 'f') S.found[to.s]++; else S.tab[to.c].u.push(...cards);
    if (S.found.every(n => n === 13)) S.status = 'gewonnen';
    return true;
  }
  // Vom Stapel ziehen; ist er leer, wandert die Ablage zurück (beliebig oft)
  function dealStock(P, n) {
    if (P.stock.length) for (let k = 0; k < n && P.stock.length; k++) P.waste.push(P.stock.pop());
    else { P.stock = P.waste.slice().reverse(); P.waste = []; }
  }
  function draw(S) {
    if (!playing(S) || (!S.stock.length && !S.waste.length)) return false;
    remember(S);
    dealStock(S, LEVELS[S.level].draw);
    return true;
  }
  function undo(S) {
    if (!playing(S) || !S.undo.length) return false;
    Object.assign(S, JSON.parse(S.undo.pop()));
    S.moves++;
    return true;
  }

  // ---------------------------------------------------------------- Hilfen
  // Bestes Ziel für einen Klick auf eine Karte: erst ablegen, dann auf eine Spalte, zuletzt in eine leere
  function bestTarget(S, from) {
    const cards = cardsAt(S, from);
    if (!cards.length || from.p === 'f') return null;
    const f = { p: 'f', s: suit(cards[0]) };
    if (canMove(S, from, f)) return f;
    const cols = [...S.tab.keys()].map(c => ({ p: 't', c })).filter(to => canMove(S, from, to));
    const full = cols.find(to => S.tab[to.c].u.length);
    if (full) return full;
    // Ein König, unter dem nichts liegt, muss nicht in eine andere leere Spalte
    if (from.p === 't' && from.i === 0 && !S.tab[from.c].d.length) return null;
    return cols[0] || null;
  }

  // Tipp: ein nützlicher Zug { from, to }, { draw: true } oder null. „Nützlich“ heißt: legt ab, deckt eine Karte auf,
  // räumt eine Spalte frei oder bringt die Karte der Ablage ins Spiel.
  function hint(S) {
    if (!playing(S)) return null;
    const tops = [];
    S.tab.forEach((col, c) => { if (col.u.length) tops.push({ p: 't', c, i: col.u.length - 1 }); });
    if (S.waste.length) tops.push({ p: 'w' });
    for (const from of tops) { const to = { p: 'f', s: suit(cardsAt(S, from)[0]) }; if (canMove(S, from, to)) return { from, to }; }
    const runs = S.tab.map((col, c) => ({ col, from: { p: 't', c, i: 0 } })).filter(r => r.col.u.length)
      .sort((a, b) => b.col.d.length - a.col.d.length);
    for (const { from } of runs) { const to = bestTarget(S, from); if (to) return { from, to }; }
    if (S.waste.length) { const to = bestTarget(S, { p: 'w' }); if (to) return { from: { p: 'w' }, to }; }
    // Bringt das Durchblättern des Stapels irgendwann eine passende Karte?
    const T = { ...S, stock: S.stock.slice(), waste: S.waste.slice() }, n = LEVELS[S.level].draw;
    for (let k = 0; k < 60 && (T.stock.length || T.waste.length); k++) {
      dealStock(T, n);
      if (T.waste.length && bestTarget(T, { p: 'w' })) return { draw: true };
    }
    // Teilstück umlegen, wenn die Karte darüber dann abgelegt werden kann
    for (let c = 0; c < 7; c++) for (let i = 1; i < S.tab[c].u.length; i++) {
      const above = S.tab[c].u[i - 1], from = { p: 't', c, i };
      if (S.found[suit(above)] !== rank(above)) continue;
      const to = bestTarget(S, from);
      if (to) return { from, to };
    }
    return null;
  }

  // Liegt alles offen, lässt sich die Partie von selbst zu Ende legen (bei drei Karten erst, wenn der Stapel leer ist)
  const canFinish = S => S.status === 'laeuft' && S.tab.every(col => !col.d.length) &&
    (LEVELS[S.level].draw === 1 || S.stock.length + S.waste.length <= 1);
  function finishStep(S) {
    if (!canFinish(S)) return false;
    const froms = S.tab.map((col, c) => ({ p: 't', c, i: col.u.length - 1 })).filter(f => f.i >= 0);
    if (S.waste.length) froms.push({ p: 'w' });
    let best = null;
    for (const from of froms) {
      const c = cardsAt(S, from)[0], to = { p: 'f', s: suit(c) };
      if (canMove(S, from, to) && (!best || rank(c) < best.r)) best = { from, to, r: rank(c) };
    }
    return best ? move(S, best.from, best.to) : draw(S);
  }

  // ---------------------------------------------------------------- Speichern
  function pilesOk(P) {
    if (!P || typeof P !== 'object' || !Array.isArray(P.stock) || !Array.isArray(P.waste) || !intList(P.found, 4, 0, 13)) return false;
    if (!Array.isArray(P.tab) || P.tab.length !== 7 || !P.tab.every(c => c && Array.isArray(c.d) && Array.isArray(c.u) && (c.u.length || !c.d.length))) return false;
    // Offene Karten müssen eine Reihe bilden: abwechselnd rot und schwarz, absteigend
    if (!P.tab.every(c => c.u.every((k, i) => !i || (red(k) !== red(c.u[i - 1]) && rank(c.u[i - 1]) === rank(k) + 1)))) return false;
    const all = [...P.stock, ...P.waste, ...P.tab.flatMap(c => [...c.d, ...c.u])];
    P.found.forEach((n, s) => { for (let r = 0; r < n; r++) all.push(s * 13 + r); });
    return all.length === 52 && all.every(c => isInt(c, 0, 51)) && new Set(all).size === 52;   // jede Karte genau einmal
  }
  const copyPiles = P => ({ stock: P.stock.slice(), waste: P.waste.slice(), found: P.found.slice(), tab: P.tab.map(c => ({ d: c.d.slice(), u: c.u.slice() })) });
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !isInt(raw.seed, 0, 4294967295) || !isInt(raw.moves, 0, 1e7) || !pilesOk(raw)) return null;
    const undoList = [];
    for (const s of Array.isArray(raw.undo) ? raw.undo.slice(-UNDO_MAX) : []) {
      try { const P = JSON.parse(s); if (!pilesOk(P)) return null; undoList.push(JSON.stringify(copyPiles(P))); } catch (e) { return null; }
    }
    return { v: 1, level: raw.level, seed: raw.seed, status: raw.status, t: raw.t, moves: raw.moves, ...copyPiles(raw), undo: undoList };
  }
  const forSave = S => ({ ...S, undo: S.undo.slice(-UNDO_SAVED) });

  return { LEVELS, suit, rank, red, create, cardsAt, canMove, move, draw, undo, bestTarget, hint, canFinish, finishStep, sanitize, forSave };
})();
