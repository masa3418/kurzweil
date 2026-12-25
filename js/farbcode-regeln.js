'use strict';
// ---------------------------------------------------------------------------
// Farbcode – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Der Computer denkt sich eine Farbfolge aus (code). Je Versuch: voll = richtige Farbe am richtigen Platz,
// halb = Farbe kommt vor, aber woanders. Farben sind Zahlen ab 0, -1 = noch leer.
// ---------------------------------------------------------------------------
const FarbcodeRegeln = (() => {
  const LEVELS = {
    leicht: { places: 4, colors: 6, tries: 10, twice: false },
    mittel: { places: 4, colors: 6, tries: 10, twice: true },
    schwer: { places: 5, colors: 8, tries: 12, twice: true },
  };
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  function create(level, rand) {
    const L = LEVELS[level], all = [...Array(L.colors).keys()];
    const code = L.twice ? Array.from({ length: L.places }, () => Math.floor(rand() * L.colors)) : shuffle(all, rand).slice(0, L.places);
    return { v: 1, level, status: 'neu', t: 0, code, rows: [], draft: new Array(L.places).fill(-1) };
  }
  function rate(code, guess) {
    let voll = 0, both = 0;
    code.forEach((c, i) => { if (guess[i] === c) voll++; });
    for (const c of new Set(code)) both += Math.min(code.filter(x => x === c).length, guess.filter(x => x === c).length);
    return { voll, halb: both - voll };
  }
  // Farbe an einen Platz setzen. Auf „Leicht“ kommt jede Farbe nur einmal vor – sie wandert dann mit.
  function put(S, place, color) {
    const L = LEVELS[S.level];
    if (!playing(S) || !isInt(place, 0, L.places - 1) || !isInt(color, -1, L.colors - 1)) return false;
    if (!L.twice && color >= 0) S.draft = S.draft.map(c => (c === color ? -1 : c));
    S.draft[place] = color;
    return true;
  }
  const ready = S => playing(S) && S.draft.every(c => c >= 0);
  function check(S) {
    if (!ready(S)) return null;
    const guess = S.draft, r = rate(S.code, guess);
    S.rows.push(guess);
    S.draft = guess.map(() => -1);
    S.status = r.voll === guess.length ? 'gewonnen' : S.rows.length === LEVELS[S.level].tries ? 'verloren' : 'laeuft';
    return r;
  }
  // Tipp: eine zufällige Folge, die zu allen bisherigen Antworten passt – und wie viele es davon noch gibt
  function hint(S, rand) {
    const { places, colors, twice } = LEVELS[S.level], known = S.rows.map(g => [g, rate(S.code, g)]), g = new Array(places).fill(0);
    let left = 0, pick = null;
    for (let n = 0; n < colors ** places; n++) {
      for (let k = 0, m = n; k < places; k++, m = Math.floor(m / colors)) g[k] = m % colors;
      if (!twice && new Set(g).size < places) continue;
      if (!known.every(([row, r]) => { const q = rate(g, row); return q.voll === r.voll && q.halb === r.halb; })) continue;
      left++;
      if (rand() * left < 1) pick = g.slice();
    }
    return { guess: pick, left };
  }
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const L = LEVELS[raw.level], once = g => L.twice || new Set(g.filter(c => c >= 0)).size === g.filter(c => c >= 0).length;
    const full = g => intList(g, L.places, 0, L.colors - 1) && once(g);
    if (!full(raw.code) || !Array.isArray(raw.rows) || raw.rows.length > L.tries || !raw.rows.every(full)) return null;
    if (!intList(raw.draft, L.places, -1, L.colors - 1) || !once(raw.draft)) return null;
    const S = { v: 1, level: raw.level, status: 'neu', t: raw.t, code: raw.code.slice(), rows: [], draft: raw.draft };
    for (const g of raw.rows) { S.draft = g.slice(); if (!check(S)) return null; }
    S.draft = raw.draft.slice();
    return S;
  }
  return { LEVELS, create, rate, put, ready, check, hint, sanitize };
})();
