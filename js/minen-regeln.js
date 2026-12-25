'use strict';
// ---------------------------------------------------------------------------
// Minenfeld – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Felder sind durchnummeriert: i = y * w + x. Zustand: mine/open/flag je Feld 0 oder 1.
// ---------------------------------------------------------------------------
const MinenRegeln = (() => {
  const LEVELS = {
    leicht: { w: 9, h: 9, mines: 10 },
    mittel: { w: 16, h: 16, mines: 40 },
    schwer: { w: 30, h: 16, mines: 99 },
  };

  // hochkant: breite Felder drehen, damit sie aufs Handy passen
  function create(level, portrait = false) {
    let { w, h, mines } = LEVELS[level];
    if (portrait && w > h) [w, h] = [h, w];
    const zero = () => new Array(w * h).fill(0);
    return { v: 1, level, status: 'neu', t: 0, w, h, mines, mine: zero(), open: zero(), flag: zero(), boom: -1 };
  }

  function neighbors(S, i) {
    const x = i % S.w, y = Math.floor(i / S.w), out = [];
    for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++)
      if (a >= 0 && b >= 0 && a < S.w && b < S.h && (a !== x || b !== y)) out.push(b * S.w + a);
    return out;
  }
  const count = (S, i) => neighbors(S, i).reduce((n, k) => n + S.mine[k], 0);

  // Die Minen werden erst nach dem ersten Klick gelegt: Das Feld und seine Nachbarn bleiben frei,
  // so öffnet sich zu Beginn immer eine Fläche.
  function layMines(S, first, rand) {
    const safe = new Set([first, ...neighbors(S, first)]);
    const spots = shuffle([...S.mine.keys()].filter(i => !safe.has(i)), rand);
    for (const i of spots.slice(0, S.mines)) S.mine[i] = 1;
  }

  // Feld aufdecken; leere Flächen öffnen sich mit. Liefert die Zahl der neu geöffneten Felder.
  function open(S, i, rand) {
    if (S.status !== 'neu' && S.status !== 'laeuft') return 0;
    if (S.open[i] || S.flag[i]) return 0;
    if (S.status === 'neu') { layMines(S, i, rand); S.status = 'laeuft'; }
    if (S.mine[i]) { S.open[i] = 1; S.boom = i; S.status = 'verloren'; return 1; }
    let opened = 0;
    const todo = [i];
    while (todo.length) {
      const k = todo.pop();
      if (S.open[k] || S.flag[k]) continue;
      S.open[k] = 1; opened++;
      if (!count(S, k)) todo.push(...neighbors(S, k));
    }
    if (S.open.every((o, k) => o || S.mine[k])) {
      S.status = 'gewonnen';
      S.flag = S.mine.slice();
    }
    return opened;
  }

  function toggleFlag(S, i) {
    if ((S.status !== 'neu' && S.status !== 'laeuft') || S.open[i]) return false;
    S.flag[i] = S.flag[i] ? 0 : 1;
    return true;
  }

  // Klick auf eine offene Zahl: Stehen ringsum genau so viele Fähnchen, öffnen sich die übrigen Nachbarn.
  // Ein falsch gesetztes Fähnchen kostet dabei die Partie.
  function chord(S, i, rand) {
    if (S.status !== 'laeuft' || !S.open[i]) return 0;
    const n = count(S, i), nb = neighbors(S, i);
    if (!n || nb.reduce((s, k) => s + S.flag[k], 0) !== n) return 0;
    let opened = 0;
    for (const k of nb) if (S.status === 'laeuft') opened += open(S, k, rand);
    return opened;
  }

  const minesLeft = S => S.mines - S.flag.reduce((a, b) => a + b, 0);

  // Gespeicherte Partie streng prüfen – null, wenn etwas nicht stimmt
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const L = LEVELS[raw.level], n = L.w * L.h;
    if (!((raw.w === L.w && raw.h === L.h) || (raw.w === L.h && raw.h === L.w))) return null;
    if (![raw.mine, raw.open, raw.flag].every(a => intList(a, n, 0, 1)) || !isInt(raw.boom, -1, n - 1)) return null;
    if (raw.mine.reduce((a, b) => a + b, 0) !== (raw.status === 'neu' ? 0 : L.mines)) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, w: raw.w, h: raw.h, mines: L.mines,
      mine: raw.mine.slice(), open: raw.open.slice(), flag: raw.flag.slice(), boom: raw.boom };
  }

  return { LEVELS, create, neighbors, count, open, toggleFlag, chord, minesLeft, sanitize };
})();
