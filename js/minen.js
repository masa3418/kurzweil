'use strict';
// ---------------------------------------------------------------------------
// Minenfeld – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Minen = (() => {
  const R = MinenRegeln, HOLD_MS = 330;
  let S, api, box, cells = [], seen = [], flagMode = false, focusAt = 0, hold = 0, held = false, pointer = 'mouse';
  const svg = id => `<svg><use href="#${id}"/></svg>`;

  function start(stage, a, state) {
    S = state; api = a; seen = []; focusAt = 0; flagMode = false;
    box = document.createElement('div');
    box.className = 'mf';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', tt('Minenfeld', 'Minefield'));
    box.style.gridTemplateColumns = `repeat(${S.w}, auto)`;
    cells = S.mine.map((_, i) => {
      const b = document.createElement('button');
      b.dataset.i = i; b.tabIndex = i ? -1 : 0;
      box.append(b);
      return b;
    });
    stage.replaceChildren(box);
    box.addEventListener('click', onClick);
    box.addEventListener('contextmenu', e => {
      e.preventDefault();
      const i = at(e);
      if (i >= 0 && pointer === 'mouse') flag(i);   // beim Finger erledigt das der lange Druck
    });
    // Langer Druck setzt auf dem Handy ein Fähnchen
    let sx = 0, sy = 0;
    box.addEventListener('pointerdown', e => {
      pointer = e.pointerType; held = false; clearTimeout(hold);
      const i = at(e);
      if (pointer === 'mouse' || i < 0) return;
      sx = e.clientX; sy = e.clientY;
      hold = setTimeout(() => { held = true; if (flag(i) && navigator.vibrate) navigator.vibrate(25); }, HOLD_MS);
    });
    box.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12) clearTimeout(hold); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(n, () => clearTimeout(hold));
    resize(); render();
  }
  const at = e => { const b = e.target.closest('button[data-i]'); return b ? +b.dataset.i : -1; };

  function onClick(e) {
    const i = at(e);
    if (i < 0) return;
    if (held) { held = false; return; }
    setFocus(i);
    if (flagMode && !S.open[i]) flag(i); else openAt(i);
  }
  function openAt(i) {
    const fresh = S.status === 'neu', n = S.open[i] ? R.chord(S, i, Math.random) : R.open(S, i, Math.random);
    if (!n) return;
    if (fresh) api.started();
    render();
    if (S.status === 'verloren') { api.sound('boom'); api.lost(tt('Das war eine Mine.', 'That was a mine.'), true); }
    else if (S.status === 'gewonnen') { api.won(); bloom(i); }
    else { api.sound(n > 3 ? 'flaeche' : 'feld'); api.save(); }
  }
  // Geschafft: Auf jeder Mine wächst eine Blume, vom letzten Feld aus nach außen
  const FLOWERS = ['#f06a8a', '#ffb21e', '#8d6be8', '#4a9ee8', '#ff7a45'];
  function bloom(from) {
    const far = i => Math.hypot(i % S.w - from % S.w, Math.floor(i / S.w) - Math.floor(from / S.w));
    Feier.run(() => S.mine.forEach((m, i) => { if (m) Feier.later(() => {
      const c = FLOWERS[i % FLOWERS.length], b = cells[i]; if (!b) return;
      b.className = 'o'; b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 13v10M12 20q-5 0-6-4 5 0 6 4M12 21q5 0 6-4-5 0-6 4" fill="#4f9d4a" stroke="#4f9d4a" stroke-width="1.6"/><g fill="${c}">${[0, 1, 2, 3, 4].map(k => `<circle cx="${(12 + 4.6 * Math.sin(k * 1.257)).toFixed(1)}" cy="${(8.5 - 4.6 * Math.cos(k * 1.257)).toFixed(1)}" r="3.5"/>`).join('')}</g><circle cx="12" cy="8.5" r="2.7" fill="#ffe27a"/></svg>`;
      b.firstChild.animate([{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    }, far(i) * 95); }));
  }
  function flag(i) {
    if (!R.toggleFlag(S, i)) return false;
    api.sound('fahne'); render(); api.save();
    return true;
  }

  function render() {
    const lost = S.status === 'verloren';
    cells.forEach((b, i) => {
      const mine = lost && S.mine[i] && !S.flag[i], wrong = lost && S.flag[i] && !S.mine[i], n = S.open[i] ? R.count(S, i) : 0;
      const key = [S.open[i], S.flag[i], mine, wrong, i === S.boom].join();
      if (seen[i] === key) return;
      seen[i] = key;
      b.className = (S.open[i] || mine ? 'o ' : '') + (S.open[i] && !S.mine[i] && n ? 'n' + n : '') + (i === S.boom ? ' boom' : '') + (wrong ? ' wrong' : '');
      b.innerHTML = mine ? svg('m-mine') : S.flag[i] ? svg('m-flag') : n && !S.mine[i] ? n : '';
      const what = mine ? tt('Mine', 'mine') : S.flag[i] ? tt('Fähnchen', 'flag') : !S.open[i] ? tt('verdeckt', 'covered') : n || tt('leer', 'empty');
      b.setAttribute('aria-label', tt(`Zeile ${Math.floor(i / S.w) + 1}, Spalte ${i % S.w + 1}: ${what}`, `Row ${Math.floor(i / S.w) + 1}, column ${i % S.w + 1}: ${what}`));
    });
    api.facts([[R.minesLeft(S), tt('Minen', 'Mines')]]);
    api.tools([{ id: 'fahne', icon: 'i-flag', label: tt('Markieren', 'Flag mode'), pressed: flagMode, run: () => { flagMode = !flagMode; render(); } }]);
  }

  function resize() {
    const st = box.parentElement, cs = getComputedStyle(st);
    const W = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - S.w - 2;
    const H = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - S.h - 2;
    // unter 22 Pixeln trifft man nichts mehr – dann lieber scrollen
    box.style.setProperty('--s', Math.max(22, Math.min(44, Math.floor(Math.min(W / S.w, H / S.h)))) + 'px');
  }

  function setFocus(i) { cells[focusAt].tabIndex = -1; focusAt = i; cells[i].tabIndex = 0; }
  function key(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.w, ArrowDown: S.w }[e.key];
    if (step) {
      const x = focusAt % S.w, k = focusAt + step;
      const inside = box.contains(document.activeElement);
      if (inside && k >= 0 && k < cells.length && !(step === -1 && !x) && !(step === 1 && x === S.w - 1)) setFocus(k);
      cells[focusAt].focus();
      return true;
    }
    if (e.key.toLowerCase() === 'f') { if (box.contains(document.activeElement)) flag(focusAt); return true; }
    return false;
  }

  return {
    id: 'minen', name: tt('Minenfeld', 'Minefield'), text: tt('Zahlen lesen, Minen meiden, Feld räumen.', 'Read the numbers, dodge the mines, clear the field.'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')]],
    help: tt(`
      <p>Unter manchen Feldern liegen Minen. Decke alle Felder <b>ohne</b> Mine auf.</p>
      <ul><li>Eine Zahl sagt, wie viele Minen auf den acht Feldern ringsum liegen.</li>
      <li>Der erste Klick trifft nie eine Mine und öffnet immer eine Fläche.</li>
      <li>Setze ein Fähnchen, wo du eine Mine vermutest.</li>
      <li>Stehen um eine Zahl genug Fähnchen, öffnet ein Klick auf die Zahl alle übrigen Nachbarn.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Maus:</b> links aufdecken, rechts Fähnchen</li>
      <li><b>Finger:</b> tippen deckt auf, lange drücken setzt ein Fähnchen. Mit „Markieren“ setzt auch Tippen Fähnchen.</li>
      <li><b>Tastatur:</b> Pfeiltasten, <kbd>Enter</kbd> aufdecken, <kbd>F</kbd> Fähnchen</li></ul>
      <p>Manchmal lässt sich ein Feld nicht sicher erschließen. Dann hilft nur Glück.</p>`, `
      <p>Some squares hide mines. Uncover every square <b>without</b> one.</p>
      <ul><li>A number tells you how many mines are on the eight squares around it.</li>
      <li>Your first click never hits a mine and always opens an area.</li>
      <li>Put a flag where you suspect a mine.</li>
      <li>Once a number has enough flags around it, click it to open all its other neighbours.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Mouse:</b> left to uncover, right to flag</li>
      <li><b>Touch:</b> tap to uncover, long-press to flag. With “Flag mode” on, a tap places flags too.</li>
      <li><b>Keyboard:</b> arrow keys, <kbd>Enter</kbd> to uncover, <kbd>F</kbd> to flag</li></ul>
      <p>Now and then a square can't be worked out for certain. Then you need some luck.</p>`),
    // Vorschaubild der Übersicht: ein kleines Stück Minenfeld
    preview() {
      const s = 34, g = 2;
      const map = [['', '', '1', 'f', 'x', 'x', 'x', 'x'], ['', '', '1', '2', 'f', 'x', 'x', 'x'], ['1', '1', '', '1', '2', '3', 'x', 'x'], ['f', '1', '', '', '', '1', 'f', 'x']];
      let o = '';
      map.forEach((row, y) => row.forEach((c, x) => {
        const X = 13 + x * (s + g), Y = 13 + y * (s + g), closed = c === 'x' || c === 'f';
        o += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" rx="4" fill="var(--${closed ? 'closed' : 'open'})"/>`;
        if (closed) o += `<path d="M${X + 3} ${Y + s - 3}V${Y + 3}H${X + s - 3}" fill="none" stroke="var(--closed-hi)" stroke-width="3"/>`;
        if (c === 'f') o += `<use href="#m-flag" x="${X + 5}" y="${Y + 5}" width="24" height="24"/>`;
        else if (+c) o += `<text x="${X + s / 2}" y="${Y + 25}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--n${c})">${c}</text>`;
      }));
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--line)',
    create: level => R.create(level, innerHeight > innerWidth),
    sanitize: R.sanitize, forSave: s => s, start, resize, key,
  };
})();
