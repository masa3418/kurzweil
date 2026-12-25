'use strict';
// ---------------------------------------------------------------------------
// Paare finden – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// cards: Motiv je Karte, found: 0 = noch verdeckt, sonst wer das Paar gefunden hat (1 oder 2), up: gerade aufgedeckte Karten.
// ---------------------------------------------------------------------------
const PaareRegeln = (() => {
  const LEVELS = { klein: { pairs: 8 }, mittel: { pairs: 12 }, gross: { pairs: 18 }, zuzweit: { pairs: 15, two: true } };
  const MOTIFS = 18;
  const two = S => !!LEVELS[S.level].two;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  function create(level, rand) {
    const { pairs } = LEVELS[level], motifs = shuffle([...Array(MOTIFS).keys()], rand).slice(0, pairs);
    return { v: 1, level, status: 'neu', t: 0, cards: shuffle([...motifs, ...motifs], rand), found: new Array(2 * pairs).fill(0), up: [], moves: 0, turn: 1 };
  }
  // Zwei verschiedene Karten wieder verdecken; zu zweit ist dann der andere dran
  function close(S) {
    if (S.up.length < 2) return false;
    S.up = [];
    if (two(S)) S.turn = 3 - S.turn;
    return true;
  }
  // Karte aufdecken: 'erste', 'paar', 'falsch' oder null. Liegen noch zwei falsche offen, werden sie zuerst verdeckt.
  function flip(S, i) {
    if (!playing(S) || !isInt(i, 0, S.cards.length - 1) || S.found[i] || (S.up.length === 1 && S.up[0] === i)) return null;
    close(S);
    S.up.push(i); S.status = 'laeuft';
    if (S.up.length === 1) return 'erste';
    S.moves++;
    const [a, b] = S.up;
    if (S.cards[a] !== S.cards[b]) return 'falsch';
    S.found[a] = S.found[b] = S.turn;
    S.up = [];                                  // wer ein Paar findet, ist noch einmal dran
    if (S.found.every(f => f)) S.status = 'gewonnen';
    return 'paar';
  }
  const score = S => [1, 2].map(p => S.found.filter(f => f === p).length / 2);

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const n = 2 * LEVELS[raw.level].pairs, max = LEVELS[raw.level].two ? 2 : 1;
    if (!intList(raw.cards, n, 0, MOTIFS - 1) || !intList(raw.found, n, 0, max) || !isInt(raw.moves, 0, 1e6) || !isInt(raw.turn, 1, max)) return null;
    const where = new Map();
    raw.cards.forEach((c, i) => where.set(c, [...(where.get(c) || []), i]));
    if (![...where.values()].every(w => w.length === 2 && raw.found[w[0]] === raw.found[w[1]])) return null;
    if (!Array.isArray(raw.up) || raw.up.length > 2 || new Set(raw.up).size !== raw.up.length || !raw.up.every(i => isInt(i, 0, n - 1) && !raw.found[i])) return null;
    if (raw.found.every(f => f) !== (raw.status === 'gewonnen')) return null;
    const S = { v: 1, level: raw.level, status: raw.status, t: raw.t, cards: raw.cards.slice(), found: raw.found.slice(), up: raw.up.slice(), moves: raw.moves, turn: raw.turn };
    close(S);
    return S;
  }
  return { LEVELS, MOTIFS, two, create, flip, close, score, sanitize };
})();
