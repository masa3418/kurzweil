'use strict';
// ---------------------------------------------------------------------------
// Wörtergitter – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Man wählt einen Platz und dann ein Wort – oder umgekehrt.
// ---------------------------------------------------------------------------
const Gitter = (() => {
  const R = GitterRegeln;
  let S, api, box, grid, chips, cells = [], used = [], slotsOf = [], slot = -1, word = '', focusAt = -1;
  const cellsAt = n => Wortnetz.cellsOf(S.net, S.net.slots[n]);
  const over = () => S.status === 'gewonnen';

  function start(stage, a, state) {
    S = state; api = a; slot = -1; word = '';
    used = Wortnetz.letters(S.net);
    slotsOf = used.map(() => []);
    S.net.slots.forEach((s, n) => cellsAt(n).forEach(i => slotsOf[i].push(n)));
    focusAt = used.findIndex(c => c);
    box = document.createElement('div');
    box.className = 'wg';
    grid = document.createElement('div');
    grid.className = 'xgrid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', tt('Wörtergitter', 'Word grid'));
    cells = used.map((c, i) => {
      const el = document.createElement(c ? 'button' : 'div');
      if (c) el.onclick = () => pick(i);
      grid.append(el);
      return el;
    });
    chips = document.createElement('div');
    chips.className = 'chips';
    const list = R.words(S);
    for (const len of new Set(list.map(w => w.length))) {
      const p = document.createElement('div');
      p.innerHTML = `<h3>${len} ${tt('Buchstaben', 'letters')}</h3>`;
      for (const w of list.filter(k => k.length === len)) {
        const b = document.createElement('button');
        b.textContent = w; b.dataset.w = w;
        b.onclick = () => take(w);
        p.append(b);
      }
      chips.append(p);
    }
    box.append(grid, chips);
    stage.replaceChildren(box);
    resize(); render();
  }
  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, tall = W < 720;
    box.classList.toggle('tall', tall);
    const { w, h } = S.net, s = tall ? Math.min((W - 4) / w, (H * .58) / h, 44) : Math.min((W - 380) / w, (H - 4) / h, 50);
    box.style.setProperty('--s', Math.max(18, Math.floor(s)) + 'px');
    box.style.setProperty('--h', H + 'px');
    grid.style.gridTemplateColumns = `repeat(${w}, calc(var(--s) - 2px))`;    // dazu 2px Abstand, ein Feld belegt also genau --s
  }

  function render(focus) {
    const there = R.placed(S);             // auch Wörter, die sich aus den kreuzenden ergeben
    const g = R.shown(S), mark = slot >= 0 ? cellsAt(slot) : [], len = slot >= 0 ? mark.length : 0;
    // Zu einem gewählten Wort: alle Plätze gleicher Länge andeuten
    const could = new Set(word ? S.net.slots.flatMap((s, n) => (s.word.length === word.length && !there[n] ? cellsAt(n) : [])) : []);
    const fixed = new Set(S.given.flatMap(cellsAt));
    cells.forEach((el, i) => {
      if (!used[i]) { el.className = 'no'; return; }
      el.className = (mark.includes(i) && !over() ? 'word ' : could.has(i) ? 'could ' : '') + (fixed.has(i) ? 'fix' : '');
      el.textContent = g[i];
      el.tabIndex = i === focusAt ? 0 : -1;
      el.setAttribute('aria-label', tt(`Zeile ${Math.floor(i / S.net.w) + 1}, Spalte ${i % S.net.w + 1}: `, `Row ${Math.floor(i / S.net.w) + 1}, column ${i % S.net.w + 1}: `) + (g[i] || tt('leer', 'empty')));
    });
    if (focus && focusAt >= 0) cells[focusAt].focus({ preventScroll: true });
    chips.querySelectorAll('button').forEach(b => {
      const w = b.dataset.w, at = there.indexOf(w);
      b.className = (at >= 0 ? 'used ' : '') + (w === word ? 'sel ' : '') + (len && w.length === len && at < 0 ? 'can' : '');
      b.disabled = over() || S.given.includes(at);
      b.setAttribute('aria-label', w + (at >= 0 ? tt(', eingesetzt', ', placed') : ''));
      b.setAttribute('aria-pressed', w === word);
    });
    api.facts([[there.filter(p => !p).length, tt('Offen', 'Left')]]);
    api.tools([
      { id: 'weg', icon: 'i-del', label: tt('Entfernen', 'Remove'), off: over() || slot < 0 || !S.place[slot] || S.given.includes(slot), run: remove },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: over(), run: showHint },
    ]);
  }
  // Feld antippen wählt den Platz; liegt es auf zweien, wechselt ein weiteres Antippen
  function pick(i) {
    if (over()) return;
    focusAt = i;
    const at = slotsOf[i];
    if (word) {
      const fit = at.filter(n => S.net.slots[n].word.length === word.length && !S.given.includes(n));
      if (fit.length) { const w = word; word = ''; slot = fit.find(n => R.fits(S, n, w)) ?? fit[0]; return place(w); }
      word = '';
    }
    slot = at.includes(slot) && at.length > 1 ? at.find(n => n !== slot) : at.includes(slot) ? slot : at.find(n => !R.placed(S)[n]) ?? at[0];
    render(true);
  }
  function take(w) {
    if (over()) return;
    if (slot >= 0 && !S.given.includes(slot) && S.net.slots[slot].word.length === w.length && R.placed(S)[slot] !== w) return place(w);
    // sonst das Wort in die Hand nehmen; steht es schon im Gitter, dessen Platz zeigen
    const at = R.placed(S).indexOf(w);
    if (at >= 0) { slot = at; word = ''; } else { word = word === w ? '' : w; slot = -1; }
    render();
  }
  // Ein Wort nach dem anderen hüpft, in der Reihenfolge der Plätze
  function finish() {
    slot = -1; render(); api.won();
    const grid = box.querySelector('.xgrid'); Feier.run(() => S.net.slots.forEach((s, n) => Feier.hop(Wortnetz.cellsOf(S.net, s).map(i => grid.children[i]), k => n * 90 + k * 28, { up: .22, tint: 'var(--hint)' })));
  }
  function place(w) {
    const fresh = S.status === 'neu', r = R.put(S, slot, w);
    if (r === 'nein') { api.sound('falsch'); api.toast(tt(`${w} passt hier nicht zu den Buchstaben, die schon stehen.`, `${w} doesn't fit the letters already there.`)); }
    if (r !== 'ok') { render(); return; }
    if (fresh) api.started();
    if (over()) return finish();
    api.sound('steine'); api.save(); render();
  }
  function remove() { if (R.take(S, slot)) { api.sound('gleiten'); api.save(); render(); } }
  function showHint() {
    const fresh = S.status === 'neu', n = R.hint(S, slot);
    if (n < 0) return;
    if (fresh) api.started();
    slot = n; word = '';
    if (over()) return finish();
    api.sound('steine'); api.save(); render();
    api.toast(tt(`${S.place[n]} gehört hierhin.`, `${S.place[n]} goes here.`));
  }
  function key(e) {
    if (e.key === 'Backspace' || e.key === 'Delete') { if (slot >= 0) remove(); return true; }
    if (e.key === 'Escape') { slot = -1; word = ''; render(); return true; }
    if (/^[th]$/i.test(e.key) && !e.ctrlKey) { showHint(); return true; }
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.net.w, ArrowDown: S.net.w }[e.key];
    if (!d || chips.contains(document.activeElement)) return false;
    if (!grid.contains(document.activeElement)) { cells[focusAt].focus(); return true; }
    for (let i = focusAt + d; i >= 0 && i < used.length && (Math.abs(d) > 1 || Math.floor(i / S.net.w) === Math.floor(focusAt / S.net.w)); i += d) if (used[i]) { focusAt = i; break; }
    render(true);
    return true;
  }

  return {
    id: 'gitter', name: tt('Wörtergitter', 'Word Grid'), text: tt('Alle Wörter sind da. Aber welches gehört wohin?', 'All the words are there. But which one goes where?'),
    levels: [['klein', tt('Klein', 'Small')], ['mittel', tt('Mittel', 'Medium')], ['gross', tt('Groß', 'Large')]],
    help: tt(`
      <p>Unter oder neben dem Gitter stehen alle Wörter, nach Länge sortiert. Setze jedes an seinen Platz, sodass an jeder Kreuzung beide Wörter denselben Buchstaben haben.</p>
      <ul><li>Ein Wort steht schon da. Fang bei seinen Kreuzungen an.</li>
      <li>Ein guter Einstieg sind Längen, die nur zwei- oder dreimal vorkommen.</li>
      <li>Jedes Rätsel hat genau eine Lösung.</li></ul>
      <h3>Bedienung</h3>
      <ul><li>Erst den Platz antippen, dann das Wort, oder umgekehrt. Kreuzen sich zwei Plätze, wechselt ein zweites Antippen.</li>
      <li>„Entfernen“ nimmt ein Wort wieder heraus. Setzt du es woanders ein, zieht es um.</li>
      <li><b>Tastatur:</b> Pfeiltasten und <kbd>Enter</kbd>, <kbd>Entf</kbd> entfernt, <kbd>T</kbd> Tipp</li></ul>`, `
      <p>All the words are listed below or beside the grid, sorted by length. Put each one in its place so that both words share the same letter wherever they cross.</p>
      <ul><li>One word is already there. Start with the words that cross it.</li>
      <li>Lengths that appear only two or three times are a good way in.</li>
      <li>Every puzzle has exactly one solution.</li></ul>
      <h3>Controls</h3>
      <ul><li>Tap a place and then a word, or the other way round. Where two places cross, tap again to switch.</li>
      <li>“Remove” takes a word out again. If you put it somewhere else, it moves.</li>
      <li><b>Keyboard:</b> arrow keys and <kbd>Enter</kbd>, <kbd>Del</kbd> to remove, <kbd>H</kbd> for a hint</li></ul>`),
    preview: () => wordPreview(tt(['.M.....', '.OBST..', '.N..A..', '.DING..', '.......'], ['.M.....', '.OVEN..', '.O..E..', '.NEST..', '.......']).map((r, y) => (y === 4 ? '.......' : r + '.')), (c, x) => (x === 1 ? 'var(--hint)' : 'var(--panel)')).replace('</svg>', ['#f0e3df', '#f0e3df', '#f0e3df'].map((f, k) => `<rect x="${64 + k * 66}" y="138" width="60" height="22" rx="11" fill="${f}"/><rect x="${74 + k * 66}" y="146" width="40" height="6" rx="3" fill="#a3362a"/>`).join('') + '</svg>'),
    picbg: 'var(--brick)',
    create: level => R.create(level, Math.random, LANG),
    sanitize: R.sanitize, forSave: s => s, start, resize, key,
  };
})();
