'use strict';
// ---------------------------------------------------------------------------
// Wörtergitter – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Alle Wörter sind bekannt, nur ihre Plätze nicht. place: Wort je Platz ('' = leer), given: Plätze, die von Anfang an stehen.
// Eingetragene Wörter passen immer zusammen (put prüft das); jedes Rätsel hat genau eine Lösung.
// ---------------------------------------------------------------------------
const GitterRegeln = (() => {
  const LEVELS = { klein: { size: 9, words: 11 }, mittel: { size: 11, words: 17 }, gross: { size: 13, words: 24 } };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  function create(level, rand, lang) {
    const L = LEVELS[level];
    for (;;) {
      const net = Wortnetz.build([...WOERTER[lang].keys()], L.size, L.words, rand, 3);
      const order = shuffle([...net.slots.keys()], rand).sort((a, b) => net.slots[b].word.length - net.slots[a].word.length);
      const given = [order[0]];
      if (Wortnetz.arrangements(net, given) !== 1) continue;
      return { v: 1, level, status: 'neu', t: 0, lang, net, given, place: net.slots.map((s, n) => (given.includes(n) ? s.word : '')) };
    }
  }
  // Buchstaben, die gerade im Gitter stehen; without: diesen Platz nicht mitzählen
  function shown(S, without = -1) {
    const g = new Array(S.net.w * S.net.h).fill('');
    S.net.slots.forEach((s, n) => { if (n !== without && S.place[n]) Wortnetz.cellsOf(S.net, s).forEach((i, k) => { g[i] = S.place[n][k]; }); });
    return g;
  }
  const words = S => S.net.slots.map(s => s.word).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  const fits = (S, n, word) => { const g = shown(S, n), s = S.net.slots[n]; return word.length === s.word.length && Wortnetz.cellsOf(S.net, s).every((i, k) => !g[i] || g[i] === word[k]); };

  // Wort an einen Platz setzen: 'ok', 'nein' (passt nicht) oder null (nicht erlaubt). Steht es schon woanders, zieht es um.
  function put(S, n, word) {
    if (!playing(S) || !isInt(n, 0, S.place.length - 1) || S.given.includes(n) || !S.net.slots.some(s => s.word === word)) return null;
    const old = S.place.indexOf(word);
    if (old === n) return null;
    if (old >= 0 && S.given.includes(old)) return null;
    if (old >= 0) S.place[old] = '';
    if (!fits(S, n, word)) { if (old >= 0) S.place[old] = word; return 'nein'; }
    S.place[n] = word; S.status = 'laeuft';
    if (S.place.every(p => p)) S.status = 'gewonnen';
    return 'ok';
  }
  function take(S, n) {
    if (!playing(S) || S.given.includes(n) || !S.place[n]) return false;
    S.place[n] = '';
    return true;
  }
  // Tipp: einen Platz richtig füllen (am liebsten den gewünschten). Was dem im Weg steht, fliegt raus. Liefert den Platz oder -1.
  function hint(S, want = -1) {
    const open = S.net.slots.flatMap((s, n) => (S.place[n] === s.word ? [] : [n]));
    if (!playing(S) || !open.length) return -1;
    const n = open.includes(want) ? want : open[0], word = S.net.slots[n].word, cells = Wortnetz.cellsOf(S.net, S.net.slots[n]);
    S.place[n] = '';
    S.place = S.place.map((p, m) => (p && p !== word && Wortnetz.cellsOf(S.net, S.net.slots[m]).every((i, k) => !cells.includes(i) || p[k] === word[cells.indexOf(i)]) ? p : ''));
    put(S, n, word);
    return n;
  }
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !Object.hasOwn(WOERTER, raw.lang) || !Wortnetz.valid(raw.net, WOERTER[raw.lang], LEVELS[raw.level].size)) return null;
    const net = Wortnetz.copy(raw.net), n = net.slots.length;
    if (!Array.isArray(raw.given) || !raw.given.length || !raw.given.every(k => isInt(k, 0, n - 1)) || !Array.isArray(raw.place) || raw.place.length !== n) return null;
    const S = { v: 1, level: raw.level, status: 'neu', t: raw.t, lang: raw.lang, net, given: raw.given.slice(), place: net.slots.map((s, k) => (raw.given.includes(k) ? s.word : '')) };
    for (let k = 0; k < n; k++) if (raw.place[k] && !S.given.includes(k) && put(S, k, raw.place[k]) !== 'ok') return null;
    if (S.status === 'neu' && raw.status === 'laeuft') S.status = 'laeuft';
    return S;
  }
  return { LEVELS, create, shown, words, fits, put, take, hint, sanitize };
})();
