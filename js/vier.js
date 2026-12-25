'use strict';
// ---------------------------------------------------------------------------
// Viererreihe – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Vier = (() => {
  const R = VierRegeln, { W, H } = R, THINK_MS = 480;
  let S, api, box, holes, cols = [], discs = [], timer = 0, tipTimer = 0;
  const mark = who => `<svg viewBox="0 0 40 40" aria-hidden="true">${who === 1 ? '<circle cx="20" cy="20" r="10.5" fill="none" stroke="rgba(90,50,0,.45)" stroke-width="3"/>' : '<path d="M20 9 31 20 20 31 9 20z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linejoin="round"/>'}</svg>`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function start(stage, a, state) {
    stop();
    S = state; api = a;
    box = document.createElement('div');
    box.className = 'vi';
    box.innerHTML = '<div class="air"></div><div class="wall"></div>';
    holes = box.firstChild;
    cols = [...Array(W).keys()].map(c => {
      const b = document.createElement('button');
      b.style.left = `calc(${c} * var(--s))`;
      b.onclick = () => human(c);
      box.append(b);
      return b;
    });
    stage.replaceChildren(box);
    resize(); redraw(); render(); computer();
  }
  function stop() { clearTimeout(timer); timer = 0; clearTimeout(tipTimer); }

  function resize() {
    const st = box.parentElement, s = Math.floor(Math.min((st.clientWidth - 24) / W, (st.clientHeight - 24) / (H + 1), 84));
    box.style.setProperty('--s', Math.max(34, s) + 'px');
  }
  function disc(i, who) {
    const d = document.createElement('div');
    d.className = 'disc p' + who;
    d.innerHTML = mark(who);
    d.style.left = `calc(${i % W} * var(--s))`;
    d.style.top = `calc(${H - Math.floor(i / W)} * var(--s))`;
    holes.append(d);
    discs[i] = d;
    return d;
  }
  function redraw() { holes.replaceChildren(); discs = []; S.cells.forEach((v, i) => { if (v) disc(i, v); }); }
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const mine = () => !over() && !timer && (S.turn === 1 || R.two(S));
  const name = who => (R.two(S) ? (who === 1 ? tt('Gelb', 'Yellow') : tt('Violett', 'Purple')) : who === 1 ? tt('Du', 'You') : 'Computer');

  function render() {
    box.classList.toggle('mine', mine());
    box.dataset.turn = S.turn;
    cols.forEach((b, c) => {
      b.disabled = !mine() || !R.canPlay(S, c);
      const seen = [...Array(H).keys()].map(r => S.cells[r * W + c]).filter(Boolean).map(name).join(', ');
      b.setAttribute('aria-label', tt(`Spalte ${c + 1}, von unten: ${seen || 'leer'}`, `Column ${c + 1}, from the bottom: ${seen || 'empty'}`));
    });
    discs.forEach((d, i) => d.classList.toggle('win', !!S.line && S.line.includes(i)));
    box.classList.toggle('done', !!S.line);
    api.facts([[over() ? '–' : name(S.turn), tt('Am Zug', 'Turn')]]);
    api.tools([
      { id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !!timer || !R.undoCount(S), run: undo },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: !mine(), run: showHint },
    ]);
  }

  function drop(c) {
    const who = S.turn, i = R.play(S, c);
    if (i < 0) return false;
    clearTip();
    const d = disc(i, who), fall = H - Math.floor(i / W);
    if (!calm.matches) d.animate([{ transform: `translateY(calc(${-fall} * var(--s)))`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .8 }, { transform: 'translateY(-5%)', offset: .9 }, { transform: 'none' }], { duration: 170 + 45 * fall });
    api.sound('stein');
    return true;
  }
  function human(c) {
    if (!mine()) return;
    const fresh = S.status === 'neu';
    if (!drop(c)) return;
    if (fresh) api.started();
    ended() || computer();
    render();
  }
  function computer() {
    if (over() || R.two(S) || S.turn !== 2) return;
    timer = setTimeout(() => {
      const c = R.choose(S, Math.random);
      timer = 0;
      drop(c); ended(); render();
    }, THINK_MS);
    render();
  }
  function ended() {
    if (!over()) { api.save(); return false; }
    if (S.status === 'unentschieden') api.draw();
    else if (R.two(S)) api.finished(tt(`${name(S.winner)} gewinnt!`, `${name(S.winner)} wins!`), '', true);
    else if (S.status === 'gewonnen') api.won();
    else api.lost(tt('Der Computer hat vier in einer Reihe.', 'The computer has four in a row.'));
    return true;
  }
  function undo() { if (!timer && R.undo(S)) { api.sound('karte'); clearTip(); redraw(); render(); api.save(); } }
  function clearTip() { clearTimeout(tipTimer); cols.forEach(b => b.classList.remove('tip')); }
  function showHint() {
    if (!mine()) return;
    clearTip();
    const c = R.choose(S, Math.random, 'schwer');
    cols[c].classList.add('tip');
    api.toast(tt(`Spalte ${c + 1} sieht gut aus.`, `Column ${c + 1} looks good.`));
    tipTimer = setTimeout(clearTip, 2600);
  }
  function key(e) {
    const n = /^(?:Digit|Numpad)([1-7])$/.exec(e.code), k = e.key.toLowerCase();
    if (n) { human(n[1] - 1); return true; }
    const step = { arrowleft: -1, arrowright: 1 }[k];
    if (step) {
      // zur nächsten Spalte, in die noch etwas passt
      const at = cols.indexOf(document.activeElement);
      for (let j = 1, c = at < 0 ? 3 - step : at; j <= W; j++) { c = (c + step + W) % W; if (!cols[c].disabled) { cols[c].focus(); break; } }
      return true;
    }
    if (k === 'u' || k === 'z') { undo(); return true; }
    if (k === 't' || k === 'h') { showHint(); return true; }
    return false;
  }

  return {
    id: 'vier', name: tt('Viererreihe', 'Four Across'), text: tt('Wer zuerst vier in einer Reihe hat – gegen den Computer oder zu zweit.', 'First to line up four – against the computer or a friend.'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')], ['zuzweit', tt('Zu zweit', 'Two players')]],
    stats: ['played', 'won', 'draw'], uncounted: ['zuzweit'],
    help: tt(`
      <p>Lasst abwechselnd einen Stein in eine der sieben Spalten fallen. Wer zuerst <b>vier eigene Steine in einer Reihe</b> hat, gewinnt: waagerecht, senkrecht oder schräg.</p>
      <ul><li>Du spielst mit den gelben Steinen gegen den Computer. Wer beginnt, wechselt von Partie zu Partie.</li>
      <li><b>Zu zweit</b> spielt ihr abwechselnd an einem Gerät.</li>
      <li>Ist das Feld voll und niemand hat vier, endet die Partie unentschieden.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Maus oder Finger:</b> auf eine Spalte tippen</li>
      <li><b>Tastatur:</b> <kbd>1</kbd> bis <kbd>7</kbd> oder Pfeiltasten und <kbd>Enter</kbd>, <kbd>U</kbd> zurück, <kbd>T</kbd> Tipp</li></ul>
      <p>Kleiner Rat: Die mittlere Spalte gehört zu den meisten Viererreihen.</p>`, `
      <p>Take turns dropping a disc into one of the seven columns. The first to get <b>four of their own discs in a row</b> wins: across, down or diagonally.</p>
      <ul><li>You play the yellow discs against the computer. Who starts changes from game to game.</li>
      <li>With <b>Two players</b> you take turns on one device.</li>
      <li>If the board is full and nobody has four, the game is a draw.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Mouse or touch:</b> tap a column</li>
      <li><b>Keyboard:</b> <kbd>1</kbd> to <kbd>7</kbd>, or arrow keys and <kbd>Enter</kbd>, <kbd>U</kbd> to undo, <kbd>H</kbd> for a hint</li></ul>
      <p>A little advice: the middle column is part of the most possible lines.</p>`),
    preview() {
      const rows = ['.......', '...2...', '..11...', '.2121..', '1212221'], s = 40;
      let o = '';
      rows.forEach((row, y) => [...row].forEach((c, x) => {
        const X = 16 + (x + .5) * s, Y = -18 + (y + .5) * s;
        o += `<circle cx="${X}" cy="${Y}" r="16" fill="${c === '.' ? 'var(--panel2)' : `var(--p${c})`}"/>`;
        if (c === '1') o += `<circle cx="${X}" cy="${Y}" r="8.5" fill="none" stroke="rgba(90,50,0,.45)" stroke-width="2.4"/>`;
        if (c === '2') o += `<path d="M${X} ${Y - 9}l9 9-9 9-9-9z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2.4"/>`;
      }));
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--rack)',
    // Der Beginner wechselt mit jeder neuen Partie
    create(level) { const first = Store.get('vier-beginn') === 1 ? 2 : 1; Store.set('vier-beginn', first); return R.create(level, first); },
    sanitize: R.sanitize, forSave: R.forSave, start, stop, resize, key,
  };
})();
