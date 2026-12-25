'use strict';
// ---------------------------------------------------------------------------
// Wortnetz – legt Wörter so, dass sie sich kreuzen. Grundlage für Kreuzworträtsel und Wörtergitter
// (ohne Oberfläche, geprüft in tools/test.js).
// Ein Netz ist { w, h, slots: [{ i, down, word }] } mit i = y * w + x als erstem Feld. Gelesen von links nach rechts, von oben nach unten;
// nirgends entstehen Buchstabenfolgen, die kein Wort des Netzes sind.
// ---------------------------------------------------------------------------
const Wortnetz = (() => {
  const cellsOf = (net, s) => [...s.word].map((_, k) => s.i + k * (s.down ? net.w : 1));

  // Ein Versuch: das längste Wort in die Mitte, dann immer das Wort an die Stelle mit den meisten Kreuzungen
  function attempt(words, size, target, rand) {
    const g = new Array(size * size).fill(''), used = new Set(), list = [];
    const at = (x, y) => (x < 0 || y < 0 || x >= size || y >= size ? '' : g[y * size + x]);
    // Zahl der Kreuzungen, wenn word dort beginnt; -1 = geht nicht
    function fits(word, x, y, down) {
      const dx = down ? 0 : 1, dy = down ? 1 : 0, n = word.length;
      if (x < 0 || y < 0 || x + dx * (n - 1) >= size || y + dy * (n - 1) >= size) return -1;
      if (at(x - dx, y - dy) || at(x + dx * n, y + dy * n)) return -1;
      let cross = 0;
      for (let k = 0; k < n; k++) {
        const X = x + dx * k, Y = y + dy * k, c = at(X, Y);
        if (c) { if (c !== word[k]) return -1; cross++; } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1;
      }
      return cross === n ? -1 : cross;
    }
    function put(word, x, y, down) {
      [...word].forEach((c, k) => { g[(y + (down ? k : 0)) * size + x + (down ? 0 : k)] = c; });
      used.add(word); list.push({ x, y, down, word });
    }
    const pool = shuffle(words.filter(w => w.length <= size), rand).slice(0, 130);
    const first = pool.slice(0, 40).reduce((a, b) => (b.length > a.length ? b : a));
    put(first, Math.floor((size - first.length) / 2), Math.floor(size / 2), false);
    while (list.length < target) {
      let best = null, score = 0;
      for (const word of pool) {
        if (used.has(word)) continue;
        for (let k = 0; k < word.length; k++) for (let p = 0; p < g.length; p++) {
          if (g[p] !== word[k]) continue;
          for (const down of [true, false]) {
            const x = p % size - (down ? 0 : k), y = Math.floor(p / size) - (down ? k : 0), c = fits(word, x, y, down);
            if (c < 1) continue;
            const s = c * 10 + word.length * .4 + rand() * 4;
            if (s > score) { score = s; best = [word, x, y, down]; }
          }
        }
      }
      if (!best) break;
      put(...best);
    }
    return list;
  }

  // Bestes aus mehreren Versuchen, auf den benutzten Ausschnitt gestutzt und in Lesereihenfolge
  function build(words, size, target, rand, tries = 6) {
    let best = null, top = -1;
    for (let k = 0; k < tries; k++) {
      const list = attempt(words, size, target, rand), letters = list.reduce((n, s) => n + s.word.length, 0);
      if (list.length * 100 + letters > top) { top = list.length * 100 + letters; best = list; }
    }
    const x0 = Math.min(...best.map(s => s.x)), y0 = Math.min(...best.map(s => s.y));
    const w = Math.max(...best.map(s => s.x + (s.down ? 1 : s.word.length))) - x0, h = Math.max(...best.map(s => s.y + (s.down ? s.word.length : 1))) - y0;
    return { w, h, slots: best.map(s => ({ i: (s.y - y0) * w + s.x - x0, down: s.down, word: s.word })).sort((a, b) => a.i - b.i || a.down - b.down) };
  }
  // Buchstaben der Lösung je Feld ('' = kein Feld)
  function letters(net) {
    const g = new Array(net.w * net.h).fill('');
    for (const s of net.slots) cellsOf(net, s).forEach((i, k) => { g[i] = s.word[k]; });
    return g;
  }

  // Auf wie viele Arten (höchstens zwei) lassen sich die Wörter verteilen, wenn einige Plätze schon feststehen?
  function arrangements(net, given, limit = 200000) {
    const g = new Array(net.w * net.h).fill(''), free = new Set(net.slots.keys()), words = net.slots.map(s => s.word);
    const cells = net.slots.map(s => cellsOf(net, s));
    const set = (n, word) => { const was = cells[n].map(i => g[i]); cells[n].forEach((i, k) => { g[i] = word[k]; }); return was; };
    for (const n of given) { set(n, words[n]); free.delete(n); }
    const left = new Set([...free].map(n => words[n]));
    let found = 0, steps = 0;
    (function go() {
      if (++steps > limit) { found = 2; return; }     // zu verzweigt – gilt als nicht eindeutig
      if (!free.size) { found++; return; }
      let slot = -1, opts = null;
      for (const n of free) {
        const o = [...left].filter(w => w.length === cells[n].length && cells[n].every((i, k) => !g[i] || g[i] === w[k]));
        if (!opts || o.length < opts.length) { slot = n; opts = o; if (o.length < 2) break; }
      }
      free.delete(slot);
      for (const w of opts) {
        const was = set(slot, w);
        left.delete(w); go(); left.add(w);
        cells[slot].forEach((i, k) => { g[i] = was[k]; });
        if (found > 1) break;
      }
      free.add(slot);
    })();
    return found;
  }

  // Netz aus einem Spielstand streng prüfen: bekannte Wörter, keine doppelt, passend gekreuzt, alles im Rahmen
  function valid(net, words, size) {
    if (!net || !isInt(net.w, 3, size) || !isInt(net.h, 3, size) || !Array.isArray(net.slots) || net.slots.length < 3 || net.slots.length > 60) return false;
    const g = new Array(net.w * net.h).fill(''), seen = new Set();
    return net.slots.every(s => {
      if (!s || !isInt(s.i, 0, g.length - 1) || typeof s.down !== 'boolean' || typeof s.word !== 'string' || !words.has(s.word) || seen.has(s.word)) return false;
      seen.add(s.word);
      if (s.down ? Math.floor(s.i / net.w) + s.word.length > net.h : s.i % net.w + s.word.length > net.w) return false;
      return cellsOf(net, s).every((i, k) => { if (g[i] && g[i] !== s.word[k]) return false; g[i] = s.word[k]; return true; });
    });
  }
  const copy = net => ({ w: net.w, h: net.h, slots: net.slots.map(s => ({ i: s.i, down: s.down, word: s.word })) });
  return { build, cellsOf, letters, arrangements, valid, copy };
})();
