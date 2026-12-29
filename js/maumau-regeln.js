'use strict';
// ---------------------------------------------------------------------------
// Mau-Mau – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// 32 Karten, Karte = Farbe * 8 + Rang (Farbe wie im Solitär: Kreuz, Karo, Herz, Pik; Rang 0–7: 7, 8, 9, 10, Bube, Dame, König, Ass).
// Platz 0 ist man selbst. Eine Partie geht über drei Runden; wer am Ende die wenigsten Minuspunkte hat, gewinnt.
// Der Computer entscheidet nur mit view(S, Platz): eigene Karten, Ablage und wie viele Karten die anderen haben – nie, welche.
// ---------------------------------------------------------------------------
const MauMauRegeln = (() => {
  const LEVELS = { zwei: { seats: 2 }, drei: { seats: 3 }, vier: { seats: 4 } }, ROUNDS = 3, DEAL = 5;
  const SIEBEN = 0, ACHT = 1, NEUN = 2, BUBE = 4;
  const suit = c => Math.floor(c / 8), rank = c => c % 8, cost = c => [7, 8, 9, 10, 20, 10, 10, 11][rank(c)];
  // Hausregeln: Siebenen stapeln, Bube auf Bube, Neun dreht die Richtung, „Mau“ sagen
  const RULES = { stapeln: true, bube: false, neun: false, mau: true };
  const tidyRules = r => Object.fromEntries(Object.keys(RULES).map(k => [k, r && typeof r === 'object' && typeof r[k] === 'boolean' ? r[k] : RULES[k]]));
  // Mitspieler mit Eigenheiten: jack = hält Buben zurück, bold = spielt Siebenen und Achten sofort, forget = vergisst „Mau“, slip = greift daneben, count = merkt sich Farben
  const CAST = { hedwig: { jack: 0, bold: 0, forget: .4, slip: .12, count: 0 }, kurt: { jack: 14, bold: 0, forget: .06, slip: .04, count: .3 }, zoe: { jack: 2, bold: 9, forget: .1, slip: .05, count: .3 }, blum: { jack: 5, bold: 3, forget: .02, slip: 0, count: 1 } };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const seats = S => S.hands.length;
  function roll(S) { const r = makeRand(S.rng)(); S.rng = Math.floor(r * 4294967296); return r; }
  const mixed = (S, list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(roll(S) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

  function create(level, rand, rules) {
    const n = LEVELS[level].seats, S = { v: 1, level, status: 'neu', t: 0, rng: Math.floor(rand() * 4294967296), rules: tidyRules(rules), who: [], hands: new Array(n).fill(0).map(() => []), stock: [], pile: [], turn: 0, dir: 1, wish: null, owe: 0, drawn: false, said: new Array(n).fill(false), round: 0, first: 0, ended: null, marks: new Array(n).fill(0), points: 0 };
    S.who = mixed(S, Object.keys(CAST)).slice(0, n - 1); S.first = Math.floor(roll(S) * n); deal(S); return S;
  }
  function deal(S) {
    const deck = mixed(S, [...Array(32).keys()]), n = seats(S);
    S.hands = S.hands.map(() => deck.splice(0, DEAL)); S.pile = [];
    // Die erste offene Karte soll niemanden gleich treffen
    const i = deck.findIndex(c => ![SIEBEN, ACHT, BUBE, ...(S.rules.neun ? [NEUN] : [])].includes(rank(c))); S.pile = deck.splice(i, 1); S.stock = deck;
    S.turn = (S.first + S.round) % n; S.dir = 1; S.wish = null; S.owe = 0; S.drawn = false; S.said = S.hands.map(() => false); S.ended = null;
  }
  const top = S => S.pile[S.pile.length - 1];
  function fits(v, c) {      // v: Partie oder Sicht; darf c jetzt auf die Ablage?
    const t = v.top ?? top(v);
    if (v.owe) return v.rules.stapeln && rank(c) === SIEBEN;
    if (rank(c) === BUBE) return rank(t) !== BUBE || v.rules.bube;
    return v.wish !== null ? suit(c) === v.wish : suit(c) === suit(t) || rank(c) === rank(t);
  }
  const legal = S => (S.ended === null && playing(S) ? S.hands[S.turn].filter(c => fits(S, c)) : []);
  const after = (S, k = 1) => ((S.turn + S.dir * k) % seats(S) + seats(S)) % seats(S);
  function take(S, p, n) {
    let got = 0;
    for (; n > 0; n--) {
      if (!S.stock.length) { if (S.pile.length < 2) break; const t = S.pile.pop(); S.stock = mixed(S, S.pile); S.pile = [t]; }
      S.hands[p].push(S.stock.shift()); got++;
    }
    if (S.hands[p].length > 1) S.said[p] = false; return got;
  }
  // Wer mit einer Karte dasitzt und „Mau“ vergessen hat, zieht zwei, sobald der Nächste etwas tut
  function check(S) {
    if (!S.rules.mau) return -1;
    const p = S.hands.findIndex((h, k) => k !== S.turn && h.length === 1 && !S.said[k]); if (p < 0) return -1;
    take(S, p, 2); return p;
  }
  function pass(S) { S.turn = after(S); S.drawn = false; }
  // Alle Züge liefern null (geht nicht) oder { caught: ertappter Platz oder -1, … }
  function play(S, c, wish = null) {
    const p = S.turn, hand = S.hands[p];
    if (!playing(S) || S.ended !== null || !hand.includes(c) || !fits(S, c)) return null;
    if (rank(c) === BUBE && hand.length > 1 && !isInt(wish, 0, 3)) return null;
    S.status = 'laeuft'; const caught = check(S);
    hand.splice(hand.indexOf(c), 1); S.pile.push(c); S.wish = rank(c) === BUBE && hand.length ? wish : null;
    if (rank(c) === SIEBEN) S.owe += 2;
    if (!hand.length) { finish(S, p); return { caught, won: true }; }
    if (rank(c) === NEUN && S.rules.neun) S.dir = -S.dir;
    const skipped = rank(c) === ACHT ? after(S) : -1;
    S.turn = after(S, rank(c) === ACHT ? 2 : 1); S.drawn = false; return { caught, skipped };
  }
  function draw(S) {
    if (!playing(S) || S.ended !== null || S.drawn) return null;
    S.status = 'laeuft'; const caught = check(S), p = S.turn;
    if (S.owe) { const n = take(S, p, S.owe); S.owe = 0; pass(S); return { caught, took: n, fine: true }; }
    const n = take(S, p, 1); S.drawn = true;
    if (!legal(S).length) { pass(S); return { caught, took: n, passed: true }; }
    return { caught, took: n };
  }
  function skip(S) { if (!playing(S) || S.ended !== null || !S.drawn) return null; pass(S); return { caught: -1 }; }
  // „Mau“ darf sagen, wer noch eine Karte hat, oder wer am Zug ist und gleich nur noch eine haben wird
  const canSay = (S, p) => S.rules.mau && playing(S) && S.ended === null && !S.said[p] && (S.hands[p].length === 1 || (S.hands[p].length === 2 && S.turn === p && legal(S).length > 0));
  function say(S, p) { if (!canSay(S, p)) return false; S.said[p] = true; return true; }
  function finish(S, p) {
    S.ended = p; S.marks = S.marks.map((m, k) => m + S.hands[k].reduce((a, c) => a + cost(c), 0)); S.points = S.marks[0];
    if (S.round === ROUNDS - 1) S.status = S.marks[0] <= Math.min(...S.marks.slice(1)) ? 'gewonnen' : 'verloren';
  }
  function next(S) { if (S.ended === null || !playing(S)) return false; S.round++; deal(S); return true; }

  // ---------------------------------------------------------------- Computer
  const view = (S, p) => ({ hand: S.hands[p].slice(), top: top(S), wish: S.wish, owe: S.owe, drawn: S.drawn, rules: S.rules, counts: S.hands.map((h, k) => [k, h.length]).filter(([k]) => k !== p).map(([, n]) => n), next: S.hands[after(S)].length, seen: S.pile.slice() });
  function decide(v, type, rand) {
    const K = CAST[type], ok = v.hand.filter(c => fits(v, c));
    if (!ok.length) return v.drawn ? { pass: true } : { draw: true };
    const hot = Math.min(...v.counts) <= 2, rest = c => v.hand.filter(x => x !== c), many = (c, s) => rest(c).filter(x => suit(x) === s && rank(x) !== BUBE).length;
    const worth = c => {
      const r = rank(c); let n = many(c, suit(c)) * 3 + rest(c).filter(x => rank(x) === r).length * 2 + cost(c) * (hot ? .6 : .12);
      if (r === SIEBEN) n += K.bold + (v.next <= 2 ? 12 : 1); if (r === ACHT) n += K.bold * .8 + (v.next <= 2 ? 9 : 2) + (v.counts.length === 1 ? 5 : 0);
      if (r === BUBE) n += hot ? 4 - K.jack * .3 : -7 - K.jack;
      if (K.count) n += K.count * v.seen.filter(x => suit(x) === suit(c)).length * .5;      // Farben, die schon oft lagen, haben die anderen seltener
      return n + rand() * 2;
    };
    const c = K.slip > rand() ? ok[Math.floor(rand() * ok.length)] : ok.reduce((a, b) => (worth(b) > worth(a) ? b : a));
    const w = [0, 1, 2, 3].reduce((a, s) => (many(c, s) > many(c, a) ? s : a), Math.floor(rand() * 4));
    return { play: c, wish: rank(c) === BUBE ? w : null, mau: v.hand.length === 2 && rand() > K.forget };
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null; const n = LEVELS[raw.level].seats, cards = v => Array.isArray(v) && v.every(c => isInt(c, 0, 31));
    if (!isInt(raw.rng, 0, 4294967295) || !Array.isArray(raw.who) || raw.who.length !== n - 1 || new Set(raw.who).size !== n - 1 || !raw.who.every(w => Object.hasOwn(CAST, w))) return null;
    if (!Array.isArray(raw.hands) || raw.hands.length !== n || !raw.hands.every(cards) || !cards(raw.stock) || !cards(raw.pile) || !raw.pile.length) return null;
    const all = [...raw.hands.flat(), ...raw.stock, ...raw.pile]; if (all.length !== 32 || new Set(all).size !== 32) return null;
    if (!isInt(raw.turn, 0, n - 1) || ![1, -1].includes(raw.dir) || !(raw.wish === null || isInt(raw.wish, 0, 3)) || !isInt(raw.owe, 0, 8) || raw.owe % 2 || typeof raw.drawn !== 'boolean') return null;
    if (!Array.isArray(raw.said) || raw.said.length !== n || !raw.said.every(b => typeof b === 'boolean') || !isInt(raw.round, 0, ROUNDS - 1) || !isInt(raw.first, 0, n - 1) || !(raw.ended === null || isInt(raw.ended, 0, n - 1)) || !intList(raw.marks, n, 0, 2000)) return null;
    if ((raw.ended !== null) !== raw.hands.some(h => !h.length) || (raw.ended !== null && raw.hands[raw.ended].length) || (!playing(raw) && (raw.ended === null || raw.round !== ROUNDS - 1))) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, rng: raw.rng, rules: tidyRules(raw.rules), who: raw.who.slice(), hands: raw.hands.map(h => h.slice()), stock: raw.stock.slice(), pile: raw.pile.slice(), turn: raw.turn, dir: raw.dir, wish: raw.wish, owe: raw.owe, drawn: raw.drawn, said: raw.said.slice(), round: raw.round, first: raw.first, ended: raw.ended, marks: raw.marks.slice(), points: raw.marks[0] };
  }
  return { LEVELS, ROUNDS, RULES, CAST, SIEBEN, ACHT, NEUN, BUBE, suit, rank, cost, tidyRules, create, top, fits, legal, play, draw, skip, canSay, say, next, view, decide, sanitize };
})();
