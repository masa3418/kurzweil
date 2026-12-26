'use strict';
// ---------------------------------------------------------------------------
// Wortnetz – legt Wörter so, dass sie sich möglichst oft kreuzen. Grundlage für Kreuzworträtsel und Wörtergitter
// (ohne Oberfläche, geprüft in tools/test.js).
// Ein Netz ist { w, h, slots: [{ i, down, word }] } mit i = y * w + x als erstem Feld. Gelesen von links nach rechts, von oben nach unten;
// nirgends entstehen Buchstabenfolgen, die kein Wort des Netzes sind.
// ---------------------------------------------------------------------------
const Wortnetz = (() => {
  const cellsOf = (net, s) => [...s.word].map((_, k) => s.i + k * (s.down ? net.w : 1));

  // ---------------------------------------------------------------- Netz bauen
  // Wörter dürfen dicht nebeneinanderliegen, solange auch quer dazu überall Wörter der Liste entstehen. build füllt das Feld, nimmt
  // dann viele Male eine Gegend heraus und füllt sie neu; bessere Netze bleiben, anfangs auch etwas schlechtere (simuliertes Abkühlen).
  // Zwei Arten: „misch“ fürs Kreuzworträtsel mit Wörtern von 4 bis 8 Buchstaben und wenigen kürzeren, „lang“ fürs Wörtergitter mit vor
  // allem 6 bis 8. cell/one/half/extra/lengths bewerten ein Netz (lengths je Wortlänge, die letzte gilt auch für längere), square/luck die
  // Wahl des nächsten Wortes, zusammen mit lengths; first: Länge des ersten Wortes, heat: Anfangshitze, rare: Anteil der Netze, die als
  // Ausnahme ein Paar gleich langer Wörter ab 9 Buchstaben bekommen sollen.
  const STYLES = {
    misch: { cell: 2, one: 20, half: 6, extra: 8, lengths: [0, 0, 0, -24, -1, 5, 9, 13, 12, -20, -30], square: 4, luck: 7, first: [7, 9], heat: 14, rare: .3 },
    lang: { cell: 3, one: 24, half: 8, extra: 14, lengths: [0, 0, 0, -44, -26, -12, 11, 15, 22, -30, -40], square: 2, luck: 9, first: [7, 8], heat: 18, rare: .3 },
  };
  const code = c => c.charCodeAt(0) - 65;
  const indexes = new WeakMap();                // je Wortliste nur einmal nachschlagbar machen
  function indexOf(words) {
    if (indexes.has(words)) return indexes.get(words);
    const lang = Object.keys(WOERTER).find(l => WOERTER[l] === words), old = WOERTER_ALT[lang] || [], pool = [...words.keys()].filter(w => !old.includes(w));
    const byLetter = new Map(), byGap = new Map();
    const add = (map, key, w) => { if (map.has(key)) map.get(key).push(w); else map.set(key, [w]); };
    for (const w of pool) for (let k = 0; k < w.length; k++) {
      add(byLetter, w.length * 1000 + k * 30 + code(w[k]), w);              // Wörter dieser Länge mit diesem Buchstaben an Stelle k
      add(byGap, w.slice(0, k) + '.' + w.slice(k + 1), w);                  // Wörter, die eine Lücke schließen
    }
    const index = { pool, byLetter, byGap };
    indexes.set(words, index);
    return index;
  }

  function builder(words, size, rand, P) {
    const n = size * size, { pool, byLetter, byGap } = indexOf(words);
    const cells = s => cellsOf({ w: size }, s), rare = rand() < (P.rare || 0) ? 9 + Math.floor(rand() * Math.min(3, size - 8)) : 0;
    const bonus = len => (len === rare ? 40 : P.lengths[Math.min(len, P.lengths.length - 1)]);
    const letterGrid = list => { const g = new Array(n).fill(''); for (const s of list) cells(s).forEach((i, k) => { g[i] = s.word[k]; }); return g; };
    // Alle Buchstabenfolgen ab zwei Feldern, waagerecht und senkrecht
    function runs(g) {
      const out = [];
      for (const down of [false, true]) for (let a = 0; a < size; a++) for (let b = 0, word = ''; b <= size; b++) {
        const c = b < size ? g[down ? b * size + a : a * size + b] : '';
        if (c) { word += c; continue; }
        if (word.length > 1) out.push({ i: down ? (b - word.length) * size + a : a * size + b - word.length, down, word });
        word = '';
      }
      return out;
    }
    // Für jedes leere Feld: Welche Buchstaben (Bits) ergeben quer zur Leserichtung ein Wort? -1 = quer dazu ist nichts
    function crossChecks(g, used) {
      return [false, true].map(down => {
        const step = down ? 1 : size, mask = new Int32Array(n).fill(-1);
        for (let i = 0; i < n; i++) {
          if (g[i]) continue;
          const pos = down ? i % size : Math.floor(i / size);
          let before = '', after = '';
          for (let k = 1; k <= pos && g[i - k * step]; k++) before = g[i - k * step] + before;
          for (let k = 1; pos + k < size && g[i + k * step]; k++) after += g[i + k * step];
          if (!before && !after) continue;
          mask[i] = 0;
          for (const w of byGap.get(before + '.' + after) || []) if (!used.has(w)) mask[i] |= 1 << code(w[before.length]);
        }
        return mask;
      });
    }
    // Beste Stelle für ein weiteres Wort in einer Zeile oder Spalte: { s: Bewertung, i, down, word } oder null
    function bestIn(line, down, g, mask, used) {
      const step = down ? size : 1, first = down ? line : line * size;
      let best = null, top = 0;
      for (let pos = 0; pos < size - 2; pos++) {
        const i = first + pos * step, filled = [];
        if (pos && g[i - step]) continue;
        let near = 0;                           // neu entstehende Wörter quer dazu
        for (let len = 1; pos + len <= size; len++) {
          const at = i + (len - 1) * step;
          if (g[at]) { if (filled[filled.length - 1] === len - 2) break; filled.push(len - 1); } else if (!mask[at]) break; else if (mask[at] > 0) near++;
          if (len < 3 || !filled.length || (pos + len < size && g[i + len * step])) continue;
          let some = null;                      // kürzeste Auswahl über die schon liegenden Buchstaben
          for (const k of filled) { const l = byLetter.get(len * 1000 + k * 30 + code(g[i + k * step])) || []; if (!some || l.length < some.length) some = l; }
          const cross = filled.length + near;
          for (const word of some) {
            let fits = true;
            for (let k = 0; k < len && fits; k++) { const f = i + k * step; fits = g[f] ? g[f] === word[k] : !!(mask[f] >> code(word[k]) & 1); }
            if (!fits || used.has(word)) continue;
            const s = cross * 10 + P.square * cross * cross / len + bonus(len) * .5 + rand() * P.luck;
            if (s > top) { top = s; best = { s, i, down, word }; }
          }
        }
      }
      return best;
    }
    // Immer das Wort mit den meisten Kreuzungen dazulegen, bis nichts mehr passt. null, wenn dabei ein Wort doppelt entsteht.
    // Zeilen und Spalten, in denen sich nichts geändert hat, werden nicht noch einmal abgesucht – das spart den größten Teil der Zeit.
    function fill(list) {
      const memo = new Map();
      for (;;) {
        const g = letterGrid(list), used = new Set(list.map(s => s.word)), checks = crossChecks(g, used);
        let best = null;
        for (const down of [false, true]) for (let line = 0; line < size; line++) {
          const mask = checks[+down], state = [], key = line * 2 + down;
          for (let k = 0; k < size; k++) { const i = down ? k * size + line : line * size + k; state.push(g[i] || mask[i]); }
          let m = memo.get(key);
          if (!m || (m.best && used.has(m.best.word)) || state.some((v, k) => v !== m.state[k])) memo.set(key, m = { state, best: bestIn(line, down, g, mask, used) });
          if (m.best && (!best || m.best.s > best.s)) best = m.best;
        }
        if (!best) return list;
        list = runs(letterGrid([...list, best]));
        if (new Set(list.map(s => s.word)).size !== list.length) return null;
      }
    }
    // Eine Gegend leeren. Danach dürfen nur ganze Wörter stehen, und alle müssen zusammenhängen.
    function thin(list) {
      const cx = Math.floor(rand() * size), cy = Math.floor(rand() * size), r = 1 + Math.floor(rand() * size / 3);
      const inside = i => Math.abs(i % size - cx) <= r && Math.abs(Math.floor(i / size) - cy) <= r;
      const keep = list.filter(s => !(cells(s).some(inside) && rand() < .7)), key = s => s.i * 2 + s.down + s.word;
      if (keep.length === list.length) keep.splice(Math.floor(rand() * keep.length), 1);
      for (;;) {
        const have = new Set(keep.map(key)), torn = runs(letterGrid(keep)).find(s => !have.has(key(s)));
        if (!torn) break;
        const at = cells(torn), hit = keep.filter(s => s.down !== torn.down && cells(s).some(i => at.includes(i)));
        keep.splice(keep.indexOf(hit[Math.floor(rand() * hit.length)]), 1);
      }
      let left = keep, big = [];
      while (left.length) {
        const group = [left[0]]; left = left.slice(1);
        for (const a of group) { const at = new Set(cells(a)), linked = s => cells(s).some(i => at.has(i)); group.push(...left.filter(linked)); left = left.filter(s => !linked(s)); }
        if (group.length > big.length) big = group;
      }
      return big;
    }
    // Viele Kreuzungen und ein volles Feld sind gut, Wörter mit nur einer Kreuzung schlecht; je nach Art auch sehr kurze Wörter
    function value(list) {
      const count = new Uint8Array(n);
      for (const s of list) for (const i of cells(s)) count[i]++;
      let v = 0;
      for (const c of count) v += c > 1 ? 12 : c ? P.cell : 0;
      let pair = 0;
      for (const s of list) {
        const c = cells(s).filter(i => count[i] > 1).length;
        if (s.word.length === rare && ++pair > 2) v -= 90;
        v += P.extra * Math.max(0, c - 2) - (c < 2 ? P.one : 2 * c < s.word.length ? P.half : 0) + bonus(s.word.length);
      }
      return v;
    }
    function seed() {
      const long = pool.filter(w => w.length <= Math.min(size, P.first[1]) && w.length >= Math.min(size - 2, P.first[0])), word = long[Math.floor(rand() * long.length)];
      return [{ i: Math.floor(size / 2) * size + Math.floor((size - word.length) / 2), down: false, word }];
    }
    return { fill, thin, value, seed };
  }

  // Wortlängen, die nur einmal vorkommen
  function lonely(list) {
    const n = {};
    for (const s of list) n[s.word.length] = (n[s.word.length] || 0) + 1;
    return Object.keys(n).filter(k => n[k] === 1).length;
  }
  // auf den benutzten Ausschnitt gestutzt und in Lesereihenfolge
  function trim(list, size) {
    const xs = list.map(s => s.i % size), ys = list.map(s => Math.floor(s.i / size)), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const w = Math.max(...list.map((s, k) => xs[k] + (s.down ? 1 : s.word.length))) - x0, h = Math.max(...list.map((s, k) => ys[k] + (s.down ? s.word.length : 1))) - y0;
    return { w, h, slots: list.map((s, k) => ({ i: (ys[k] - y0) * w + xs[k] - x0, down: s.down, word: s.word })).sort((a, b) => a.i - b.i || a.down - b.down) };
  }
  // Netz in höchstens size × size Feldern.
  // twins: Jede Wortlänge soll mindestens zweimal vorkommen. accept(net): Nur Netze, für die das wahr ist, kommen infrage (null, wenn keines).
  function build(words, size, rand, { rounds = 350, style = 'misch', twins = false, accept = null } = {}) {
    const P = STYLES[style], B = builder(words, size, rand, P), rate = list => B.value(list) - (twins ? 60 * lonely(list) : 0);
    let list = null;
    while (!list) list = B.fill(B.seed());
    let now = rate(list), best = null, top = -Infinity;
    const keep = (l, v) => { if (v > top && !(twins && lonely(l)) && (!accept || accept(trim(l, size)))) { top = v; best = l; } };
    keep(list, now);
    for (let k = 0; k < rounds; k++) {
      const rest = B.thin(list), next = B.fill(rest.length ? rest : B.seed());
      if (!next) continue;
      const v = rate(next), heat = P.heat * (1 - k / rounds) + .5;
      if (v < now && rand() >= Math.exp((v - now) / heat)) continue;
      list = next; now = v;
      keep(next, v);
    }
    return best && trim(best, size);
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
    if (!net || !isInt(net.w, 3, size) || !isInt(net.h, 3, size) || !Array.isArray(net.slots) || net.slots.length < 3 || net.slots.length > 80) return false;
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
