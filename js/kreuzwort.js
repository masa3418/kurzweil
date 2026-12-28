'use strict';
// ---------------------------------------------------------------------------
// Kreuzworträtsel – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Kreuzwort = (() => {
  const R = KreuzwortRegeln, KEYS = EN ? ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] : ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM'];
  let S, api, box, grid, bar, lists, cells = [], sol = [], nums = [], slotsOf = [], cur = 0, sel = 0, marked = new Set(), markTimer = 0;
  const slot = n => S.net.slots[n], cellsAt = n => Wortnetz.cellsOf(S.net, slot(n));
  const over = () => S.status === 'gewonnen';
  const dirName = n => (slot(n).down ? tt('senkrecht', 'down') : tt('waagerecht', 'across'));

  function start(stage, a, state) {
    stop();
    S = state; api = a; marked = new Set();
    sol = Wortnetz.letters(S.net); nums = R.numbers(S.net);
    slotsOf = sol.map(() => []);
    S.net.slots.forEach((s, n) => cellsAt(n).forEach(i => slotsOf[i].push(n)));
    box = document.createElement('div');
    box.className = 'kw';
    grid = document.createElement('div');
    grid.className = 'xgrid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', tt('Kreuzworträtsel', 'Crossword'));
    cells = sol.map((c, i) => {
      const el = document.createElement(c ? 'button' : 'div');
      if (c) {
        const n = slotsOf[i].find(k => slot(k).i === i);
        el.innerHTML = `${n === undefined ? '' : `<small>${nums[n]}</small>`}<span></span>`;
        el.onclick = () => pick(i);
      }
      grid.append(el);
      return el;
    });
    bar = document.createElement('div');
    bar.className = 'clue';
    bar.innerHTML = `<button aria-label="${tt('Vorige Frage', 'Previous clue')}">‹</button><p aria-live="polite"></p><button aria-label="${tt('Nächste Frage', 'Next clue')}">›</button>`;
    bar.children[0].onclick = () => jump(-1);
    bar.children[2].onclick = () => jump(1);
    lists = document.createElement('div');
    lists.className = 'clues';
    for (const down of [false, true]) {
      const h = document.createElement('h3');
      h.textContent = down ? tt('Senkrecht', 'Down') : tt('Waagerecht', 'Across');
      lists.append(h);
      S.net.slots.forEach((s, n) => {
        if (s.down !== down) return;
        const b = document.createElement('button');
        b.dataset.n = n;
        b.innerHTML = `<b>${nums[n]}</b><span>${esc(R.clue(S, n))} <i>(${s.word.length})</i></span>`;
        b.onclick = () => go(n);
        lists.append(b);
      });
    }
    const kb = document.createElement('div');
    kb.className = 'keys';
    kb.innerHTML = KEYS.map((row, r) => `<div>${[...row].map(c => `<button data-c="${c}">${c}</button>`).join('')}${r === 2 ? `<button data-c="" aria-label="${tt('Löschen', 'Delete')}"><svg class="ic"><use href="#i-del"/></svg></button>` : ''}</div>`).join('');
    kb.onclick = e => { const b = e.target.closest('button'); if (b) { if (b.dataset.c) type(b.dataset.c); else back(); } };
    const side = document.createElement('div');
    side.className = 'xside';
    side.append(bar, lists, kb);
    box.append(grid, side);
    stage.replaceChildren(box);
    cur = order()[0]; sel = firstOpen(cur);
    resize(); render();
  }
  function stop() { clearTimeout(markTimer); }
  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, tall = W < 720;
    box.classList.toggle('tall', tall);
    const { w, h } = S.net, s = tall ? Math.min((W - 4) / w, (H - 204) / h, 44) : Math.min((W - 380) / w, (H - 4) / h, 50);
    box.style.setProperty('--s', Math.max(16, Math.floor(s)) + 'px');
    box.style.setProperty('--h', H + 'px');
    grid.style.gridTemplateColumns = `repeat(${w}, calc(var(--s) - 2px))`;    // dazu 2px Abstand, ein Feld belegt also genau --s
  }

  // Reihenfolge der Fragen: erst alle waagerechten, dann alle senkrechten
  const order = () => [...S.net.slots.keys()].sort((a, b) => slot(a).down - slot(b).down || slot(a).i - slot(b).i);
  const firstOpen = n => cellsAt(n).find(i => !S.val[i]) ?? slot(n).i;
  function go(n) { cur = n; sel = firstOpen(n); render(true); }
  function jump(step) { const o = order(); go(o[(o.indexOf(cur) + step + o.length) % o.length]); }
  // Feld antippen: noch einmal auf dasselbe Feld wechselt die Richtung
  function pick(i) {
    const at = slotsOf[i];
    if (!at.includes(cur)) cur = at[0]; else if (i === sel && at.length > 1) cur = at.find(n => n !== cur);
    sel = i; render(true);
  }

  function render(focus) {
    const word = cellsAt(cur);
    cells.forEach((el, i) => {
      if (!sol[i]) { el.className = 'no'; return; }
      el.className = (word.includes(i) && !over() ? 'word ' : '') + (i === sel && !over() ? 'sel ' : '') + (S.helped[i] ? 'help ' : '') + (marked.has(i) ? 'bad' : '');
      el.lastChild.textContent = S.val[i];
      el.tabIndex = i === sel ? 0 : -1;
      el.setAttribute('aria-label', tt(`Zeile ${Math.floor(i / S.net.w) + 1}, Spalte ${i % S.net.w + 1}: `, `Row ${Math.floor(i / S.net.w) + 1}, column ${i % S.net.w + 1}: `) + (S.val[i] || tt('leer', 'empty')));
    });
    if (focus) cells[sel].focus({ preventScroll: true });
    bar.children[1].innerHTML = `<b>${nums[cur]} ${dirName(cur)}:</b> ${esc(R.clue(S, cur))} <i>(${slot(cur).word.length})</i>`;
    lists.querySelectorAll('button').forEach(b => {
      const n = +b.dataset.n, now = n === cur && !over();
      b.classList.toggle('now', now);
      b.classList.toggle('full', cellsAt(n).every(i => S.val[i]));
      // nur die Liste rollen, nicht die ganze Seite
      if (now && (b.offsetTop < lists.scrollTop || b.offsetTop + b.offsetHeight > lists.scrollTop + lists.clientHeight)) lists.scrollTop = b.offsetTop - lists.clientHeight / 2;
    });
    api.facts([[sol.filter((c, i) => c && !S.val[i]).length, tt('Offen', 'Left')]]);
    api.tools([
      { id: 'pruefen', icon: 'i-end', label: tt('Prüfen', 'Check'), off: over() || !S.val.some(c => c), run: check },
      { id: 'tipp', icon: 'i-tip', label: tt('Buchstabe', 'Letter'), off: over(), run: help },
    ]);
  }
  function changed(fresh, sound) {
    if (fresh) api.started();
    marked = new Set();
    if (over()) { render(); const h = S.helped.reduce((a, b) => a + b, 0); api.won(h ? tt(`${h} ${h === 1 ? 'Buchstabe' : 'Buchstaben'} verraten`, `${h} ${h === 1 ? 'letter' : 'letters'} revealed`) : ''); wave(); return; }
    api.sound(sound); api.save(); render(true);
    if (sol.every((c, i) => !c || S.val[i])) api.toast(tt('Alles ausgefüllt, aber etwas stimmt noch nicht. „Prüfen“ zeigt dir, wo.', "Everything is filled in, but something isn't right yet. “Check” shows you where."));
  }
  // Die fertigen Wörter laufen als Welle durchs Gitter
  const wave = () => { const x = sel % S.net.w, y = Math.floor(sel / S.net.w); Feier.run(() => cells.forEach((c, i) => { if (sol[i]) Feier.hop([c], () => 60 * Math.hypot(i % S.net.w - x, Math.floor(i / S.net.w) - y), { tint: 'var(--hint)' }); })); };
  // weiter zum nächsten Feld des Wortes; am Ende zum nächsten Wort mit Lücken
  function advance() {
    const w = cellsAt(cur), k = w.indexOf(sel);
    if (k < w.length - 1) { sel = w[k + 1]; return; }
    if (w.some(i => !S.val[i])) { sel = firstOpen(cur); return; }
    const o = order(), from = o.indexOf(cur), next = o.map((_, j) => o[(from + 1 + j) % o.length]).find(n => cellsAt(n).some(i => !S.val[i]));
    if (next !== undefined) { cur = next; sel = firstOpen(next); }
  }
  function type(c) {
    if (over()) return;
    const fresh = S.status === 'neu', ok = R.put(S, sel, c);
    if (!ok && !S.helped[sel]) return;
    advance();
    if (ok) changed(fresh, 'strich'); else render(true);
  }
  function back() {
    if (over()) return;
    const w = cellsAt(cur), k = w.indexOf(sel);
    if (!S.val[sel] || S.helped[sel]) { if (!k) return; sel = w[k - 1]; }
    if (R.put(S, sel, '')) changed(false, 'radieren'); else render(true);
  }
  function check() {
    const bad = R.wrong(S);
    if (!bad.length) { api.sound('ablegen'); api.toast(tt('Bis jetzt stimmt alles.', 'Everything is right so far.')); return; }
    marked = new Set(bad); api.sound('falsch'); render();
    api.toast(bad.length === 1 ? tt('Ein Buchstabe stimmt nicht.', 'One letter is wrong.') : tt(`${bad.length} Buchstaben stimmen nicht.`, `${bad.length} letters are wrong.`));
    clearTimeout(markTimer); markTimer = setTimeout(() => { marked = new Set(); render(); }, 4000);
  }
  function help() {
    const fresh = S.status === 'neu';
    if (S.val[sel] === sol[sel]) sel = cellsAt(cur).find(i => S.val[i] !== sol[i]) ?? sel;
    if (!R.help(S, sel)) { api.toast(tt('Dieses Wort ist schon richtig.', 'This word is already right.')); return; }
    advance(); changed(fresh, 'strich');
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey) return false;
    if (/^[a-z]$/i.test(e.key)) { type(e.key.toUpperCase()); return true; }
    if (e.key === 'Backspace' || e.key === 'Delete') { back(); return true; }
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.net.w, ArrowDown: S.net.w }[e.key];
    if (!d) return false;
    const down = Math.abs(d) !== 1, turned = slotsOf[sel].find(n => slot(n).down === down);
    // Pfeil quer zum Wort dreht zuerst die Richtung, sonst weiter zum nächsten Feld (auch über Lücken)
    if (turned !== undefined && slot(cur).down !== down) { cur = turned; render(true); return true; }
    for (let i = sel + d; i >= 0 && i < sol.length && (down || Math.floor(i / S.net.w) === Math.floor(sel / S.net.w)); i += d) if (sol[i]) {
      sel = i;
      if (!slotsOf[i].includes(cur)) cur = slotsOf[i].find(n => slot(n).down === down) ?? slotsOf[i][0];
      break;
    }
    render(true);
    return true;
  }

  return {
    id: 'kreuzwort', name: tt('Kreuzworträtsel', 'Crossword'), text: tt('Fragen beantworten, Wörter kreuzen. Jedes Mal ein neues Rätsel.', 'Answer the clues, cross the words. A new puzzle every time.'),
    levels: [['klein', tt('Klein', 'Small')], ['mittel', tt('Mittel', 'Medium')], ['gross', tt('Groß', 'Large')]],
    help: tt(`
      <p>Beantworte die Fragen und trag die Wörter ein: waagerecht von links nach rechts, senkrecht von oben nach unten. Wo sich zwei Wörter kreuzen, teilen sie sich einen Buchstaben.</p>
      <ul><li>Die Zahl in Klammern sagt, wie viele Buchstaben das Wort hat.</li>
      <li>Umlaute und ß kommen nicht vor.</li>
      <li><b>Prüfen</b> zeigt falsche Buchstaben an, <b>Buchstabe</b> verrät den nächsten.</li></ul>
      <h3>Bedienung</h3>
      <ul><li>Feld antippen wählt es, noch einmal antippen wechselt die Richtung.</li>
      <li><b>Tastatur:</b> einfach schreiben, Pfeiltasten zum Bewegen, <kbd>Rücktaste</kbd> zum Löschen</li></ul>`, `
      <p>Answer the clues and fill in the words: across from left to right, down from top to bottom. Where two words cross, they share a letter.</p>
      <ul><li>The number in brackets tells you how many letters the word has.</li>
      <li><b>Check</b> marks wrong letters, <b>Letter</b> reveals the next one.</li></ul>
      <h3>Controls</h3>
      <ul><li>Tap a square to choose it, tap it again to change direction.</li>
      <li><b>Keyboard:</b> just type, arrow keys to move, <kbd>Backspace</kbd> to delete</li></ul>`),
    preview: () => wordPreview(tt(['..K....', '..RATEN', '..E.O..', '..U.R..', '..ZIEL.'], ['..C....', 'WORDS..', '..O.T..', '..S.A..', '..STRAW']), (c, x, y) => (y === 1 ? 'var(--sel)' : 'var(--panel)')),
    picbg: 'var(--ink)',
    create: level => R.create(level, Math.random, LANG),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();

// Vorschaubild für beide Worträtsel: Buchstabenfelder auf dunklem Grund
function wordPreview(rows, fill) {
  const s = 32;
  let o = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    const X = 28 + x * s, Y = 5 + y * s;
    o += `<rect x="${X}" y="${Y}" width="${s - 2}" height="${s - 2}" rx="3" fill="${fill(c, x, y)}"/><text x="${X + 15}" y="${Y + 22}" text-anchor="middle" font-size="19" font-weight="700" fill="var(--text)">${c}</text>`;
  }));
  return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
}
