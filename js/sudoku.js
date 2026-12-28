'use strict';
// ---------------------------------------------------------------------------
// Sudoku – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Sudoku = (() => {
  const R = SudokuRegeln, DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let S, api, box, cells = [], pad = [], bNote, sel = 40, notes = false, tip = -1;

  function start(stage, a, state) {
    S = state; api = a; notes = false; tip = -1;
    sel = S.val.indexOf(0) < 0 ? 40 : S.val.indexOf(0);
    box = document.createElement('div');
    box.className = 'su';
    const grid = document.createElement('div');
    grid.className = 'grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Sudoku');
    cells = S.val.map((_, i) => { const b = document.createElement('button'); b.dataset.i = i; grid.append(b); return b; });
    grid.addEventListener('click', e => { const b = e.target.closest('.cell'); if (b) select(+b.dataset.i); });
    const p = document.createElement('div');
    p.className = 'pad';
    pad = DIGITS.map(d => { const b = document.createElement('button'); b.className = 'd'; b.onclick = () => enter(d, notes); p.append(b); return b; });
    bNote = document.createElement('button');
    bNote.className = 'wide';
    bNote.innerHTML = `<svg class="ic"><use href="#i-pen"/></svg>${tt('Notizen', 'Notes')}`;
    bNote.onclick = () => { notes = !notes; render(); };
    const bDel = document.createElement('button');
    bDel.className = 'wide';
    bDel.innerHTML = `<svg class="ic"><use href="#i-del"/></svg>${tt('Löschen', 'Erase')}`;
    bDel.onclick = erase;
    p.append(bNote, bDel);
    box.append(grid, p);
    stage.replaceChildren(box);
    resize(); render();
  }

  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, tall = W < H * 1.12;
    box.classList.toggle('tall', tall);
    const g = tall ? Math.min(W, H - 116) : Math.min(H, W - 236);
    box.style.setProperty('--g', Math.max(252, Math.min(620, Math.floor(g))) + 'px');
  }

  function render() {
    const bad = R.conflicts(S.val), d = S.val[sel], left = DIGITS.map(k => 9 - S.val.filter(v => v === k).length), over = S.status === 'gewonnen';
    cells.forEach((b, i) => {
      const v = S.val[i], c = R.col(i), r = R.row(i), cls = ['cell'];
      if (S.given[i]) cls.push('gv');
      if (c === 8) cls.push('er'); else if (c % 3 === 2) cls.push('br');
      if (r === 8) cls.push('eb'); else if (r % 3 === 2) cls.push('bb');
      if (!over) {
        if (i === sel) cls.push('sel');
        else if (i === tip) cls.push('tip');
        else if (d && v === d) cls.push('same');
        else if (R.PEERS[sel].includes(i)) cls.push('peer');
      }
      if (bad.has(i)) cls.push('bad');
      b.className = cls.join(' ');
      b.tabIndex = i === sel ? 0 : -1;
      b.innerHTML = v || (S.notes[i] ? `<span class="nt">${DIGITS.map(k => `<span class="${k === d ? 'on' : ''}">${S.notes[i] & R.bit(k) ? k : ''}</span>`).join('')}</span>` : '');
      const noted = DIGITS.filter(k => S.notes[i] & R.bit(k)).join(' ');
      const what = v ? v + (S.given[i] ? tt(' (vorgegeben)', ' (given)') : '') + (bad.has(i) ? tt(', doppelt', ', duplicate') : '') : noted ? tt('Notizen ', 'notes ') + noted : tt('leer', 'empty');
      b.setAttribute('aria-label', tt(`Zeile ${r + 1}, Spalte ${c + 1}: ${what}`, `Row ${r + 1}, column ${c + 1}: ${what}`));
    });
    pad.forEach((b, k) => {
      const n = Math.max(0, left[k]);
      b.innerHTML = `${k + 1}<small>${n || '✓'}</small>`;
      b.setAttribute('aria-label', tt(`${k + 1}, noch ${n}`, `${k + 1}, ${n} left`));
      b.disabled = over || (!n && d !== k + 1);
    });
    bNote.setAttribute('aria-pressed', notes);
    api.facts([[S.val.filter(v => !v).length, tt('Offen', 'Left')]]);
    api.tools([
      { id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !S.undo.length || over, run: undo },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: over, run: showHint },
      { id: 'nochmal', icon: 'i-again', label: tt('Von vorn', 'Restart'), off: S.status === 'neu',
        run: () => api.restart({ ...S, status: 'neu', t: 0, val: S.given.slice(), notes: new Array(81).fill(0), undo: [] }) },
    ]);
  }

  // ---------------------------------------------------------------- Eingaben
  function select(i) { sel = i; if (tip === i) tip = -1; render(); cells[i].focus({ preventScroll: true }); }
  function changed(fresh, sound) {
    if (fresh) api.started();
    tip = -1; render();
    if (S.status === 'gewonnen') { api.won(); const x = sel % 9, y = Math.floor(sel / 9); Feier.run(() => Feier.hop(cells, i => 75 * Math.hypot(i % 9 - x, Math.floor(i / 9) - y), { tint: 'var(--hint)' })); } else { api.sound(sound); api.save(); }
  }
  function enter(d, asNote) {
    const fresh = S.status === 'neu', had = S.val[sel];
    if (!(asNote ? R.note(S, sel, d) : R.place(S, sel, d))) return;
    changed(fresh, asNote ? 'notiz' : had !== d && R.conflicts(S.val).has(sel) ? 'falsch' : 'strich');
    if (S.status === 'laeuft' && !asNote && !S.val.includes(0)) api.toast(tt('Alles ausgefüllt, aber etwas stimmt noch nicht. „Tipp“ zeigt dir, wo.', "Everything is filled in, but something isn't right yet. “Hint” shows you where."));
  }
  function erase() { if (R.erase(S, sel)) changed(false, 'radieren'); }
  function undo() { if (R.undo(S)) changed(false, 'notiz'); }
  function showHint() {
    const h = R.hint(S);
    if (!h) return;
    if (h.wrong !== undefined) { select(h.wrong); api.toast(tt(`Die ${S.val[h.wrong]} hier stimmt nicht.`, `This ${S.val[h.wrong]} is not right.`)); return; }
    const why = {
      feld: tt(`In dieses Feld passt nur noch die ${h.d}.`, `Only ${h.d} fits in this square.`),
      block: tt(`In diesem Block passt die ${h.d} nur hierhin.`, `In this block, ${h.d} fits only here.`),
      zeile: tt(`In dieser Zeile passt die ${h.d} nur hierhin.`, `In this row, ${h.d} fits only here.`),
      spalte: tt(`In dieser Spalte passt die ${h.d} nur hierhin.`, `In this column, ${h.d} fits only here.`),
    }[h.why];
    select(h.i); tip = h.i;
    api.toast((h.deep ? tt('Über Paare und Blöcke ausgeschlossen: ', 'After ruling out pairs and blocks: ') : '') + why);
  }
  function key(e) {
    const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (n) { enter(+n[1], notes || e.shiftKey); return true; }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) { select((R.row(sel) + step[1] + 9) % 9 * 9 + (R.col(sel) + step[0] + 9) % 9); return true; }
    const k = e.key.toLowerCase();
    if (k === 'backspace' || k === 'delete' || k === '0') { erase(); return true; }
    if (k === 'n') { notes = !notes; render(); return true; }
    if (k === 'u' || k === 'z') { undo(); return true; }
    if (k === 't' || k === 'h') { showHint(); return true; }
    return false;
  }

  return {
    id: 'sudoku', name: 'Sudoku', text: tt('Neun Ziffern, reine Logik. Jedes Rätsel geht ohne Raten auf.', 'Nine digits, pure logic. Every puzzle works out without guessing.'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')]],
    help: tt(`
      <p>Fülle das Gitter so, dass in jeder <b>Zeile</b>, jeder <b>Spalte</b> und jedem <b>3×3-Block</b> die Ziffern 1 bis 9 genau einmal stehen.</p>
      <ul><li>Jedes Rätsel hat genau eine Lösung und lässt sich ohne Raten lösen.</li>
      <li>Doppelte Ziffern werden rot unterstrichen.</li>
      <li>Mit <b>Notizen</b> merkst du dir mögliche Ziffern. Sie verschwinden von selbst, sobald eine Ziffer nicht mehr geht.</li>
      <li><b>Tipp</b> zeigt zuerst einen Fehler, sonst die nächste sichere Ziffer samt Begründung.</li></ul>
      <h3>Tastatur</h3>
      <ul><li>Pfeiltasten wählen das Feld, <kbd>1</kbd> bis <kbd>9</kbd> trägt ein</li>
      <li><kbd>Umschalt</kbd> + Ziffer oder <kbd>N</kbd> für Notizen</li>
      <li><kbd>Entf</kbd> löschen, <kbd>U</kbd> zurück, <kbd>T</kbd> Tipp</li></ul>`, `
      <p>Fill the grid so that every <b>row</b>, every <b>column</b> and every <b>3×3 block</b> contains the digits 1 to 9 exactly once.</p>
      <ul><li>Every puzzle has exactly one solution and can be solved without guessing.</li>
      <li>Duplicate digits are underlined in red.</li>
      <li>Use <b>Notes</b> to keep track of possible digits. They disappear on their own once a digit no longer fits.</li>
      <li><b>Hint</b> points out a mistake first, otherwise the next certain digit and why it goes there.</li></ul>
      <h3>Keyboard</h3>
      <ul><li>Arrow keys choose a square, <kbd>1</kbd> to <kbd>9</kbd> fill it in</li>
      <li><kbd>Shift</kbd> + digit or <kbd>N</kbd> for notes</li>
      <li><kbd>Del</kbd> to erase, <kbd>U</kbd> to undo, <kbd>H</kbd> for a hint</li></ul>`),
    preview() {
      const rows = ['53  7    ', '6  195   ', ' 98    6 ', '8   6   3'], s = 40;
      let o = `<rect x="-24" y="4" width="${9 * s}" height="${4.2 * s}" fill="var(--panel)"/><rect x="${-24 + 3 * s}" y="${4 + s}" width="${s}" height="${s}" fill="var(--sel)"/>`;
      for (let k = 0; k <= 9; k++) o += `<path d="M${-24 + k * s} 4V200${k < 5 ? `M-24 ${4 + k * s}H340` : ''}" stroke="var(--${k % 3 ? 'line' : 'text'})" stroke-width="${k % 3 ? 1 : 2.5}"/>`;
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') o += `<text x="${-24 + (x + .5) * s}" y="${4 + y * s + 28}" text-anchor="middle" font-size="24" font-weight="${x === 3 ? 500 : 700}" fill="var(--${x === 3 ? 'sudoku' : 'text'})">${c}</text>`; }));
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--panel2)',
    create: level => R.create(level, newSeed()),
    sanitize: R.sanitize, forSave: R.forSave, start, resize, key,
  };
})();
