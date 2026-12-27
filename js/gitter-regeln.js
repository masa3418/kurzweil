'use strict';
// ---------------------------------------------------------------------------
// Wörtergitter – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Alle Wörter sind bekannt, nur ihre Plätze nicht. place: Wort je Platz ('' = leer), given: Plätze, die von Anfang an stehen.
// Eingetragene Wörter passen immer zusammen (put prüft das); jedes Rätsel hat genau eine Lösung.
// ---------------------------------------------------------------------------
const GitterRegeln = (() => {
  const LEVELS = { klein: { size: 11, rounds: 500 }, mittel: { size: 13, rounds: 420 }, gross: { size: 15, rounds: 340 } };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  // Welches Wort steht von Anfang an da? Keine Wortlänge darf nur einmal vorkommen, sonst wäre der Platz geschenkt. Auch ohne das
  // vorgegebene Wort müssen deshalb mindestens zwei seiner Länge übrig sein. Genommen wird das längste, mit dem das Rätsel genau eine
  // Lösung hat; -1, wenn es keines gibt.
  function starter(net) {
    const len = n => net.slots[n].word.length, all = [...net.slots.keys()];
    return all.filter(n => all.filter(m => len(m) === len(n)).length > 2).sort((a, b) => len(b) - len(a)).slice(0, 5).find(n => Wortnetz.arrangements(net, [n]) === 1) ?? -1;
  }
  function create(level, rand, lang) {
    const { size, rounds } = LEVELS[level];
    let net = null;
    while (!net) net = Wortnetz.build(WOERTER[lang], size, rand, { rounds, style: 'lang', twins: true, accept: n => starter(n) >= 0 });
    const given = [starter(net)];
    return { v: 1, level, status: 'neu', t: 0, lang, net, given, place: net.slots.map((s, n) => (given.includes(n) ? s.word : '')) };
  }
  // Buchstaben, die gerade im Gitter stehen; without: diesen Platz nicht mitzählen
  function shown(S, without = -1) {
    const g = new Array(S.net.w * S.net.h).fill('');
    S.net.slots.forEach((s, n) => { if (n !== without && S.place[n]) Wortnetz.cellsOf(S.net, s).forEach((i, k) => { g[i] = S.place[n][k]; }); });
    return g;
  }
  // Wort je Platz, auch wenn es sich nur aus den Buchstaben der kreuzenden Wörter ergibt. S.place bleibt das, was man selbst eingesetzt hat:
  // Nimmt man ein kreuzendes Wort heraus, ist der Platz von allein wieder offen.
  function placed(S) {
    const g = shown(S), all = new Set(S.net.slots.map(s => s.word)), out = S.place.slice();
    S.net.slots.forEach((s, n) => { if (out[n]) return; const w = Wortnetz.cellsOf(S.net, s).map(i => g[i] || ' ').join(''); if (all.has(w) && !out.includes(w)) out[n] = w; });
    return out;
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
    if (placed(S).every(p => p)) S.status = 'gewonnen';
    return 'ok';
  }
  function take(S, n) {
    if (!playing(S) || S.given.includes(n) || !S.place[n]) return false;
    S.place[n] = '';
    return true;
  }
  // Tipp: einen Platz richtig füllen (am liebsten den gewünschten). Was dem im Weg steht, fliegt raus. Liefert den Platz oder -1.
  function hint(S, want = -1) {
    const now = placed(S), open = S.net.slots.flatMap((s, n) => (now[n] === s.word ? [] : [n]));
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
    // Das Gitter kann schon voll sein, bevor alle eingesetzten Wörter wiederholt sind: Die übrigen müssen dann dazu passen
    for (let k = 0; k < n; k++) if (raw.place[k] && !S.given.includes(k)) {
      if (S.status !== 'gewonnen') { if (put(S, k, raw.place[k]) !== 'ok') return null; } else if (placed(S)[k] !== raw.place[k]) return null; else S.place[k] = raw.place[k];
    }
    if (S.status === 'neu' && raw.status === 'laeuft') S.status = 'laeuft';
    return S;
  }
  return { LEVELS, create, shown, placed, words, fits, put, take, hint, sanitize };
})();
