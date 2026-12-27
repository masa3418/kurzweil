'use strict';
// ---------------------------------------------------------------------------
// Bilderrätsel – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Gemalt wird mit einem Strich: Der erste Tipp legt fest, was geschieht (malen, ankreuzen, löschen), der Strich bleibt in seiner Zeile oder Spalte.
// Fertige Bilder sammelt das Album (Store „bilder-album“, je Stufe eine Liste).
// ---------------------------------------------------------------------------
const Bilder = (() => {
  const R = BilderRegeln;
  const INK = { r: '#d8392f', p: '#f59bb0', g: '#3f9142', l: '#8fc65a', b: '#2f6fc4', c: '#8fd0ee', y: '#f4c63d', o: '#ee8a2b', n: '#8a5a33', k: '#2b2f3a', s: '#8f9ba6', w: '#f7f4ec', v: '#8d5ac2' };
  const NAMES = {
    herz: tt('Ein Herz', 'A heart'), haus: tt('Ein Haus', 'A house'), fisch: tt('Ein Fisch', 'A fish'), pilz: tt('Ein Pilz', 'A mushroom'), baum: tt('Ein Baum', 'A tree'), tasse: tt('Eine Tasse', 'A cup'),
    schluessel: tt('Ein Schlüssel', 'A key'), boot: tt('Ein Boot', 'A boat'), apfel: tt('Ein Apfel', 'An apple'), ente: tt('Eine Ente', 'A duck'), blume: tt('Eine Blume', 'A flower'), kater: tt('Ein Kater', 'A tomcat'),
    schirm: tt('Ein Regenschirm', 'An umbrella'), anker: tt('Ein Anker', 'An anchor'), kaktus: tt('Ein Kaktus', 'A cactus'), eule: tt('Eine Eule', 'An owl'), kirschen: tt('Zwei Kirschen', 'Two cherries'), rakete: tt('Eine Rakete', 'A rocket'),
    schneemann: tt('Ein Schneemann', 'A snowman'), krone: tt('Eine Krone', 'A crown'), frosch: tt('Ein Frosch', 'A frog'), birne: tt('Eine Glühbirne', 'A light bulb'), auto: tt('Ein Auto', 'A car'), falter: tt('Ein Schmetterling', 'A butterfly'),
    segler: tt('Ein Segelschiff', 'A sailing ship'), leuchtturm: tt('Ein Leuchtturm', 'A lighthouse'), katze: tt('Eine Katze', 'A cat'), schnecke: tt('Eine Schnecke', 'A snail'), pinguin: tt('Ein Pinguin', 'A penguin'), lok: tt('Eine Dampflok', 'A steam engine'),
    ballon: tt('Ein Heißluftballon', 'A hot-air balloon'), hase: tt('Ein Hase', 'A rabbit'), muehle: tt('Eine Windmühle', 'A windmill'), schildkroete: tt('Eine Schildkröte', 'A turtle'), kanne: tt('Eine Teekanne', 'A teapot'), elefant: tt('Ein Elefant', 'An elephant'),
  };
  let S, api, box, grid, side, corner, cells = [], heads = [], all = [], clue = [], n = 8, cross = false, stroke = null, tip = null, focusAt = 0, typing = false;
  const over = () => S.status === 'gewonnen';
  const album = level => { const a = Store.get('bilder-album'), l = a && typeof a === 'object' ? a[level] : null; return Array.isArray(l) ? l.filter(p => Object.hasOwn(R.PICS[level], p)) : []; };
  function collect() {
    const list = album(S.level); if (api.show || list.includes(S.pic)) return;
    const a = Store.get('bilder-album'), next = a && typeof a === 'object' && !Array.isArray(a) ? a : {};
    next[S.level] = [...list, S.pic]; Store.set('bilder-album', next);
  }
  // Bild als SVG; gleichfarbige Felder nebeneinander werden ein Rechteck
  function picture(level, pic, flip = 0) {
    const c = R.colors(level, pic, flip), N = R.LEVELS[level].n; let o = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N;) { const q = c[y * N + x]; let w = 1; while (x + w < N && c[y * N + x + w] === q) w++; if (q) o += `<path fill="${INK[q]}" d="M${x} ${y}h${w}v1.03h-${w}z"/>`; x += w; }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`;
  }

  function start(stage, a, state) {
    S = state; api = a; n = R.size(S); all = R.lines(n); clue = R.clue(S); stroke = tip = null; cross = false; focusAt = 0; typing = false;
    box = document.createElement('div'); box.className = 'bi';
    grid = document.createElement('div'); grid.className = 'bi-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', tt('Bilderrätsel', 'Picture puzzle'));
    corner = document.createElement('i'); corner.className = 'corner'; grid.append(corner);
    const head = k => { const h = document.createElement('div'); h.className = k < n ? 'rh' : 'ch'; h.innerHTML = (clue[k].length ? clue[k] : [0]).map(v => `<b>${v}</b>`).join(''); heads[k] = h; return h; };
    heads = []; cells = [];
    for (let x = 0; x < n; x++) grid.append(head(n + x));
    for (let y = 0; y < n; y++) {
      grid.append(head(y));
      for (let x = 0; x < n; x++) { const b = document.createElement('button'); b.dataset.i = y * n + x; b.tabIndex = -1; if (x % 5 === 4 && x < n - 1) b.classList.add('r5'); if (y % 5 === 4 && y < n - 1) b.classList.add('b5'); cells.push(b); grid.append(b); }
    }
    side = document.createElement('div'); side.className = 'bi-side';
    box.append(grid, side); stage.replaceChildren(box);
    grid.oncontextmenu = e => e.preventDefault();
    grid.onpointerdown = down; grid.onpointermove = move; grid.onpointerup = up; grid.onpointercancel = () => { stroke = null; render(); };
    shelf(); resize(); render();
  }

  // ---------------------------------------------------------------- Malen
  const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY), c = b && b.closest('.bi-grid button'); return c ? +c.dataset.i : -1; };
  function down(e) {
    const c = e.target.closest('button'); if (!c || over() || e.button === 1) return;
    e.preventDefault();
    const i = +c.dataset.i, v = S.val[i], want = cross || e.button === 2 ? 2 : 1;
    try { grid.setPointerCapture(e.pointerId); } catch (err) {}
    typing = false; focusAt = i; stroke = { id: e.pointerId, from: i, was: v, to: v === want ? 0 : v && want === 1 ? 0 : want, cells: [i], down: null };
    tip = null; render();
  }
  function move(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    const i = at(e); if (i < 0) return;
    const [x0, y0, x, y] = [stroke.from % n, Math.floor(stroke.from / n), i % n, Math.floor(i / n)];
    if (stroke.down === null) { if (i === stroke.from) return; stroke.down = Math.abs(y - y0) > Math.abs(x - x0); }
    const a = stroke.down ? y0 : x0, b = stroke.down ? y : x, list = [];
    for (let k = a; ; k += Math.sign(b - a)) { const c = stroke.down ? k * n + x0 : y0 * n + k; if (S.val[c] === stroke.was) list.push(c); if (k === b) break; }
    if (list.join() !== stroke.cells.join()) { stroke.cells = list; stroke.span = Math.abs(b - a) + 1; render(); }
  }
  function up(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    const s = stroke; stroke = null; paint(s.cells, s.to);
  }
  function paint(list, v) {
    const fresh = S.status === 'neu';
    tip = null;
    if (!R.paint(S, list, v)) return render();
    if (fresh) api.started();
    render();
    if (over()) { collect(); shelf(); reveal(); return api.won(NAMES[S.pic]); }
    api.sound(v === 1 ? 'pinsel' : 'notiz'); api.save();
  }
  // Das fertige Bild bekommt seine Farben, von oben nach unten
  function reveal() { R.colors(S.level, S.pic, S.flip).forEach((c, i) => { cells[i].style.transitionDelay = Math.floor(i / n) * (420 / n) + 'ms'; cells[i].style.background = c ? INK[c] : 'var(--canvas)'; }); }

  function render() {
    const line = tip && tip.line !== undefined ? new Set(all[tip.line]) : null, mark = new Set(tip ? [...(tip.cells || []), ...(tip.off || [])] : []), live = stroke ? new Set(stroke.cells) : null;
    grid.classList.toggle('done', over());
    cells.forEach((b, i) => {
      const v = live && live.has(i) ? stroke.to : S.val[i], x = i % n, y = Math.floor(i / n);
      const cls = [v === 1 ? 'f' : v === 2 && !over() ? 'x' : '', line && line.has(i) ? 'ln' : '', mark.has(i) ? 'tip' : '', tip && tip.wrong === i ? 'bad' : '', x % 5 === 4 && x < n - 1 ? 'r5' : '', y % 5 === 4 && y < n - 1 ? 'b5' : ''].filter(Boolean).join(' ');
      if (b.className !== cls) b.className = cls;
      b.tabIndex = i === focusAt ? 0 : -1;
      const say = tt(`Zeile ${y + 1}, Spalte ${x + 1}: ${v === 1 ? 'ausgemalt' : v === 2 ? 'angekreuzt' : 'offen'}`, `Row ${y + 1}, column ${x + 1}: ${v === 1 ? 'filled' : v === 2 ? 'crossed out' : 'open'}`);
      if (b.getAttribute('aria-label') !== say) b.setAttribute('aria-label', say);
    });
    heads.forEach((h, k) => { h.classList.toggle('ok', R.done(S, k, clue)); h.classList.toggle('ln', !!tip && tip.line === k); });
    corner.textContent = stroke && stroke.span > 1 ? stroke.span : '';
    if (over()) reveal();
    const need = R.goal(S).filter(v => v).length, got = S.val.filter(v => v === 1).length;
    api.facts([[`${got}/${need}`, tt('Felder', 'Squares')]]);
    api.tools([
      { id: 'kreuz', icon: 'i-x', label: tt('Ankreuzen', 'Cross out'), pressed: cross, off: over(), run: () => { cross = !cross; render(); } },
      { id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !S.undo.length || over(), run: undo },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: over(), run: showHint },
    ]);
  }
  function undo() { tip = null; if (R.undo(S)) { api.sound('schieben'); render(); api.save(); } }
  // Erst zeigen, wo etwas sicher ist; der zweite Druck trägt es ein
  function showHint() {
    if (over()) return;
    if (tip) {
      const t = tip; tip = null;
      if (t.wrong !== undefined) return paint([t.wrong], 0);
      if (t.cells.length) { paint(t.cells, 1); if (!over() && t.off.length) paint(t.off, 2); } else paint(t.off, 2);
      return;
    }
    tip = R.hint(S); if (!tip) return;
    render();
    if (tip.wrong !== undefined) return api.toast(tt('Dieses Feld stimmt nicht. Noch ein Tipp löscht es.', 'This square is wrong. Another hint clears it.'));
    const k = tip.line, where = k < n ? tt(`Zeile ${k + 1}`, `row ${k + 1}`) : tt(`Spalte ${k - n + 1}`, `column ${k - n + 1}`);
    api.toast(tip.cells.length ? tt(`In ${where} stehen diese Felder schon fest. Noch ein Tipp trägt sie ein.`, `In ${where} these squares are certain. Another hint fills them in.`) : tt(`In ${where} bleiben diese Felder leer. Noch ein Tipp kreuzt sie an.`, `In ${where} these squares stay empty. Another hint crosses them out.`));
  }

  // Album: fertige Bilder dieser Stufe, die übrigen als Fragezeichen
  function shelf() {
    if (api.show) { side.hidden = true; return; }
    const list = album(S.level), pics = Object.keys(R.PICS[S.level]);
    side.innerHTML = `<h3>${tt('Dein Album', 'Your album')} <small>${list.length}/${pics.length}</small></h3><div class="shelf">${pics.map(p => (list.includes(p) ? `<span title="${NAMES[p]}" role="img" aria-label="${NAMES[p]}">${picture(S.level, p)}</span>` : '<span class="no" aria-hidden="true">?</span>')).join('')}</div>`;
  }

  function resize() {
    const st = box.parentElement, W = st.clientWidth - 22, H = st.clientHeight - 22, tall = W < 760 && !api.show;
    box.classList.toggle('tall', tall);
    const deep = k => Math.max(...clue.slice(k, k + n).map(c => c.length)), room = tall || api.show ? W : W - 250;
    let s = 44;
    for (; s > 15; s--) { const f = Math.max(11, s * .56); if (s * n + deep(0) * f * .92 + 12 <= room && s * n + deep(n) * f * 1.12 + 8 <= H - (tall ? 8 : 0)) break; }
    const f = Math.max(11, s * .56);
    grid.style.cssText = `--s:${s}px;--f:${f.toFixed(1)}px;grid-template-columns:${Math.ceil(deep(0) * f * .92 + 10)}px repeat(${n}, ${s}px);grid-template-rows:${Math.ceil(deep(n) * f * 1.12 + 6)}px repeat(${n}, ${s}px)`;
  }
  function key(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key], k = e.key.toLowerCase();
    if (step) {
      const to = focusAt + step;
      if (typing && to >= 0 && to < n * n && !(Math.abs(step) === 1 && Math.floor(to / n) !== Math.floor(focusAt / n))) focusAt = to;
      typing = true; cells.forEach((b, i) => { b.tabIndex = i === focusAt ? 0 : -1; }); cells[focusAt].focus();
      return true;
    }
    if (k === 'h') { showHint(); return true; }
    if (k === 'u') { undo(); return true; }
    if (!grid.contains(document.activeElement)) return false;
    const v = S.val[focusAt], want = k === 'enter' || k === ' ' ? (v === 1 ? 0 : 1) : k === 'x' ? (v === 2 ? 0 : 2) : k === 'delete' || k === 'backspace' ? 0 : -1;
    if (want < 0) return false;
    if (!over()) paint([focusAt], want);
    return true;
  }

  return {
    id: 'bilder', name: tt('Bilderrätsel', 'Picture Puzzle'), text: tt('Zahlen verraten, welche Felder du ausmalst, bis ein Bild erscheint.', 'Numbers tell you which squares to fill until a picture appears.'),
    levels: [['klein', tt('Klein (8×8)', 'Small (8×8)')], ['mittel', tt('Mittel (10×10)', 'Medium (10×10)')], ['gross', tt('Groß (15×15)', 'Large (15×15)')]],
    help: tt(`
      <p>In jedem Gitter steckt ein Bild. Die Zahlen am Rand sagen, wie viele Felder in dieser Zeile oder Spalte <b>am Stück</b> ausgemalt werden.</p>
      <ul><li><b>3 1</b> heißt: erst drei Felder nebeneinander, dann mindestens ein leeres, dann noch eines.</li>
      <li>Fang mit großen Zahlen an. Eine 8 in einer Zeile mit zehn Feldern lässt nur wenig Spielraum: Die mittleren sechs sind sicher.</li>
      <li>Kreuze Felder an, die leer bleiben müssen. Das hilft beim Weiterdenken, nötig ist es nicht.</li>
      <li>Stimmt eine Zeile oder Spalte mit ihren Zahlen überein, werden die Zahlen blass.</li>
      <li>Jedes Rätsel geht ohne Raten auf. Fertige Bilder kommen in dein <b>Album</b>.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Maus:</b> links ausmalen, rechts ankreuzen, mit gedrückter Taste gleich mehrere Felder</li>
      <li><b>Finger:</b> tippen oder in einer Linie streichen. Mit „Ankreuzen“ setzt du Kreuze.</li>
      <li>Noch einmal auf dasselbe Feld macht es wieder frei.</li>
      <li><b>Tastatur:</b> Pfeiltasten, <kbd>Enter</kbd> ausmalen, <kbd>X</kbd> ankreuzen, <kbd>U</kbd> zurück, <kbd>H</kbd> Tipp</li></ul>`, `
      <p>There is a picture hidden in every grid. The numbers at the edge tell you how many squares <b>in a row</b> are filled in that row or column.</p>
      <ul><li><b>3 1</b> means: first three squares side by side, then at least one empty square, then one more.</li>
      <li>Start with the big numbers. An 8 in a row of ten squares leaves little choice: the six in the middle are certain.</li>
      <li>Cross out squares that must stay empty. It helps you think ahead, but you don't have to.</li>
      <li>When a row or column matches its numbers, they fade.</li>
      <li>Every puzzle works out without guessing. Finished pictures go into your <b>album</b>.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Mouse:</b> left to fill, right to cross out, hold the button to do several squares</li>
      <li><b>Touch:</b> tap or draw along a line. With “Cross out” on, you place crosses.</li>
      <li>Tap the same square again to clear it.</li>
      <li><b>Keyboard:</b> arrow keys, <kbd>Enter</kbd> to fill, <kbd>X</kbd> to cross out, <kbd>U</kbd> to undo, <kbd>H</kbd> for a hint</li></ul>`),
    // Vorschaubild: der Schmetterling, links noch Rätsel, rechts schon farbig
    preview() {
      const N = 10, s = 14, c = R.colors('mittel', 'falter', 0), cl = R.clues('mittel', 'falter', 0); let o = '';
      c.forEach((q, i) => { const x = i % N, y = Math.floor(i / N); o += `<rect x="${104 + x * s}" y="${15 + y * s}" width="${s - 1}" height="${s - 1}" fill="${!q ? 'var(--panel)' : x < 5 ? 'var(--text)' : INK[q]}"/>`; });
      for (let y = 0; y < N; y++) o += `<text x="98" y="${26 + y * s}" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--bilder)">${cl[y].join(' ')}</text>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--paper)',
    create: level => R.create(level, Math.random, album(level)),
    sanitize: R.sanitize, forSave: R.forSave, start, resize, key,
  };
})();
