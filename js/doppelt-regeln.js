'use strict';
// ---------------------------------------------------------------------------
// Verdoppeln – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Ein quadratisches Feld mit Zahlen (0 = leer). Jeder Zug schiebt alle Steine in eine Richtung; zwei gleiche, die sich treffen,
// werden zu einem doppelten. Danach erscheint ein neuer Stein. Es geht weiter, bis kein Zug mehr möglich ist – auch nach dem Ziel.
// ---------------------------------------------------------------------------
const DoppeltRegeln = (() => {
  const LEVELS = {
    klein: { n: 3, goal: 256 },
    normal: { n: 4, goal: 2048 },
    gross: { n: 5, goal: 4096 },
  };
  const MAX = 2 ** 26;   // mehr passt selbst auf das große Feld nicht

  function spawn(S, rand) {
    const free = S.cells.flatMap((v, i) => (v ? [] : [i]));
    if (!free.length) return null;
    const i = free[Math.floor(rand() * free.length)], v = rand() < .9 ? 2 : 4;
    S.cells[i] = v;
    return { i, v };
  }
  function create(level, rand) {
    const { n, goal } = LEVELS[level];
    const S = { v: 1, level, status: 'neu', t: 0, n, goal, cells: new Array(n * n).fill(0), points: 0, reached: false, prev: null };
    spawn(S, rand); spawn(S, rand);
    return S;
  }

  // Felder einer Reihe in Schieberichtung, das vorderste zuerst
  function lines(n, dir) {
    return [...Array(n).keys()].map(a => [...Array(n).keys()].map(b => {
      const k = dir === 'rechts' || dir === 'runter' ? n - 1 - b : b;
      return dir === 'links' || dir === 'rechts' ? a * n + k : k * n + a;
    }));
  }
  // Was ein Zug bewirken würde: neue Felder, Wege der Steine [{ from, to, merged }] und Punkte; null, wenn sich nichts bewegt
  function slide(cells, n, dir) {
    const next = new Array(n * n).fill(0), ways = [];
    let gained = 0, moved = false;
    for (const line of lines(n, dir)) {
      let k = 0, open = false;        // open: der letzte Stein darf noch verschmelzen (jeder nur einmal je Zug)
      for (const from of line) {
        const v = cells[from];
        if (!v) continue;
        const merged = open && next[line[k - 1]] === v, to = merged ? line[k - 1] : line[k++];
        next[to] = merged ? 2 * v : v;
        if (merged) gained += 2 * v;
        open = !merged;
        if (from !== to) moved = true;
        ways.push({ from, to, merged });
      }
    }
    return moved ? { next, ways, gained } : null;
  }
  const DIRS = ['links', 'rechts', 'hoch', 'runter'];
  const stuck = S => DIRS.every(d => !slide(S.cells, S.n, d));
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  // Zug ausführen. Liefert { ways, gained, spawned, goal } (goal: Ziel eben zum ersten Mal erreicht) oder null
  function move(S, dir, rand) {
    const r = playing(S) ? slide(S.cells, S.n, dir) : null;
    if (!r) return null;
    S.prev = { cells: S.cells, points: S.points };
    S.cells = r.next; S.points += r.gained; S.status = 'laeuft';
    const goal = !S.reached && S.cells.some(v => v >= S.goal);
    if (goal) S.reached = true;
    const spawned = spawn(S, rand);
    if (stuck(S)) S.status = 'verloren';
    return { ways: r.ways, gained: r.gained, spawned, goal };
  }
  // Genau ein Zug zurück. „reached“ bleibt, damit das Ziel nicht doppelt zählt.
  function undo(S) {
    if (!playing(S) || !S.prev) return false;
    S.cells = S.prev.cells; S.points = S.prev.points; S.prev = null;
    return true;
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const { n, goal } = LEVELS[raw.level];
    const grid = c => Array.isArray(c) && c.length === n * n && c.every(v => v === 0 || (isInt(v, 2, MAX) && Number.isInteger(Math.log2(v)))) && c.some(v => v);
    const pts = p => isInt(p, 0, 1e9);
    if (!grid(raw.cells) || !pts(raw.points) || typeof raw.reached !== 'boolean') return null;
    if (raw.prev !== null && !(raw.prev && grid(raw.prev.cells) && pts(raw.prev.points))) return null;
    const S = { v: 1, level: raw.level, status: raw.status, t: raw.t, n, goal, cells: raw.cells.slice(), points: raw.points, reached: raw.reached,
      prev: raw.prev && { cells: raw.prev.cells.slice(), points: raw.prev.points } };
    return playing(S) && stuck(S) ? null : S;
  }
  return { LEVELS, DIRS, create, slide, move, undo, stuck, sanitize };
})();
