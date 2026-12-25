'use strict';
// ---------------------------------------------------------------------------
// Kreuzworträtsel – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// net: Wortnetz mit der Lösung, val: eingetragene Buchstaben je Feld, helped: 1 = vom Tipp verraten.
// lang: Sprache der Wörter – ein angefangenes Rätsel bleibt auch nach einem Sprachwechsel in seiner Sprache.
// ---------------------------------------------------------------------------
const KreuzwortRegeln = (() => {
  const LEVELS = { klein: { size: 9, words: 10 }, mittel: { size: 11, words: 16 }, gross: { size: 13, words: 23 } };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  function create(level, rand, lang) {
    const L = LEVELS[level], net = Wortnetz.build([...WOERTER[lang].keys()], L.size, L.words, rand), n = net.w * net.h;
    return { v: 1, level, status: 'neu', t: 0, lang, net, val: new Array(n).fill(''), helped: new Array(n).fill(0) };
  }
  const clue = (S, n) => WOERTER[S.lang].get(S.net.slots[n].word);
  // Nummer je Platz: in Lesereihenfolge, waagerecht und senkrecht ab demselben Feld teilen sich eine
  function numbers(net) {
    const at = new Map();
    return net.slots.map(s => { if (!at.has(s.i)) at.set(s.i, at.size + 1); return at.get(s.i); });
  }
  const done = S => { if (Wortnetz.letters(S.net).every((c, i) => c === S.val[i])) S.status = 'gewonnen'; };
  function put(S, i, c) {
    if (!playing(S) || !Wortnetz.letters(S.net)[i] || !/^[A-Z]?$/.test(c) || S.helped[i]) return false;
    S.val[i] = c; S.status = 'laeuft';
    done(S);
    return true;
  }
  // Buchstaben verraten; er bleibt stehen
  function help(S, i) {
    const c = Wortnetz.letters(S.net)[i];
    if (!playing(S) || !c || S.helped[i]) return false;
    S.val[i] = c; S.helped[i] = 1; S.status = 'laeuft';
    done(S);
    return true;
  }
  const wrong = S => { const g = Wortnetz.letters(S.net); return S.val.flatMap((c, i) => (c && c !== g[i] ? [i] : [])); };

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !Object.hasOwn(WOERTER, raw.lang) || !Wortnetz.valid(raw.net, WOERTER[raw.lang], LEVELS[raw.level].size)) return null;
    const net = Wortnetz.copy(raw.net), g = Wortnetz.letters(net);
    if (!Array.isArray(raw.val) || raw.val.length !== g.length || !raw.val.every((c, i) => typeof c === 'string' && /^[A-Z]?$/.test(c) && (g[i] || !c))) return null;
    if (!intList(raw.helped, g.length, 0, 1) || !raw.helped.every((h, i) => !h || raw.val[i] === g[i])) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, lang: raw.lang, net, val: raw.val.slice(), helped: raw.helped.slice() };
  }
  return { LEVELS, create, clue, numbers, put, help, wrong, sanitize };
})();
