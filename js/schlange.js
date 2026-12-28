'use strict';
// ---------------------------------------------------------------------------
// Schlange – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Gezeichnet wird auf eine Zeichenfläche (canvas); zwischen zwei Schritten gleitet die Schlange weiter.
// ---------------------------------------------------------------------------
const Schlange = (() => {
  const R = SchlangeRegeln, N = R.N;
  let S, api, box, cv, g, note, size = 0, run = false, frame = 0, last = 0, sum = 0, tail = -1, swipe = null, colors = {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';

  function start(stage, a, state) {
    stop();
    S = state; api = a; tail = -1; swipe = null; size = 0;
    box = document.createElement('div');
    box.className = 'sl';
    box.innerHTML = `<canvas role="img" aria-label="${tt('Spielfeld mit der Schlange', 'Board with the snake')}"></canvas><div class="note"></div>`;
    [cv, note] = box.children;
    g = cv.getContext('2d');
    stage.replaceChildren(box);
    // Wischen lenkt sofort; danach zählt die nächste Bewegung ab hier, so geht auch Zickzack ohne Absetzen
    stage.onpointerdown = e => { if (!e.button) swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false }; };
    stage.onpointermove = e => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      Object.assign(swipe, { x: e.clientX, y: e.clientY, used: true });
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'runter' : 'hoch');
    };
    stage.onpointerup = () => { if (swipe && !swipe.used && !over()) { if (run) pause(); else go(); } swipe = null; };
    stage.onpointercancel = () => { swipe = null; };
    resize(); info();
  }
  function stop() {
    if (run) api.motor(null);
    run = false; cancelAnimationFrame(frame);
    const st = box && box.parentElement;
    if (st) st.onpointerdown = st.onpointermove = st.onpointerup = st.onpointercancel = null;
  }

  // ---------------------------------------------------------------- Ablauf
  function go() {
    if (run || over()) return;
    if (S.status === 'neu') { S.status = 'laeuft'; api.started(); }
    run = true; last = performance.now(); sum = 0; tail = -1;
    info();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (!run) return;
    run = false; cancelAnimationFrame(frame); api.motor(null);
    api.save(); info(); draw(1);
  }
  function loop(now) {
    if (!run) return;
    const ms = R.pace(S);
    sum += Math.min(now - last, 3 * ms);          // nach einer Stockung nicht mehrere Felder auf einmal springen
    last = now;
    while (sum >= ms && run) { sum -= ms; step(); }
    // Leises Gleiten im Gras, bei höherem Tempo etwas heller
    if (run) { api.motor(Math.max(0, Math.min(1, (190 - ms) / 125)), 'kriechen'); draw(sum / ms); frame = requestAnimationFrame(loop); }
  }
  function step() {
    const before = S.snake[S.snake.length - 1], dir = S.dir, what = R.step(S, Math.random);
    if (S.dir !== dir && what === 'weiter') api.sound('wende');
    tail = what === 'weiter' ? before : -1;
    if (what === 'frisst') { api.sound('happs'); api.save(); info(); }
    if (what !== 'ende') return;
    run = false; tail = -1; api.motor(null);
    draw(1); info(); if (S.status !== 'gewonnen') api.sound('bums');
    api.finished(S.status === 'gewonnen' ? tt('Das ganze Feld ist voll!', 'You filled the whole board!') : tt('Angestoßen!', 'You crashed!'), tt(`${S.points} gefressen`, `${S.points} eaten`), S.status === 'gewonnen');
    if (S.status === 'gewonnen') Feier.run(() => Feier.works(box, ['#ffd54a', '#ff5a45', '#ff9ec4', '#fff'], 14, { shape: 'schnipsel', size: 6, count: 60 }));
  }
  function turn(dir) {
    if (over()) return;
    R.steer(S, dir);
    go();
  }
  function info() {
    note.hidden = run || over();
    note.textContent = S.status === 'neu' ? tt('Wisch oder drück eine Pfeiltaste, um loszulegen', 'Swipe or press an arrow key to start') : tt('Pause – wisch oder drück eine Pfeiltaste', 'Paused – swipe or press an arrow key');
    api.facts([[S.points, tt('Punkte', 'Points')], [Math.max(api.top(), S.points), tt('Rekord', 'Best')]]);
    api.tools([{ id: 'pause', icon: run ? 'i-pause' : 'i-play', label: run ? 'Pause' : S.status === 'neu' ? tt('Los', 'Go') : tt('Weiter', 'Resume'), off: over(), run: () => (run ? pause() : go()) }]);
  }

  // ---------------------------------------------------------------- Zeichnen
  function resize() {
    const st = box.parentElement, was = size;
    size = Math.max(14, Math.floor(Math.min(st.clientWidth - 24, st.clientHeight - 24, 640) / N));
    if (size === was) return;
    if (run) pause();
    const px = size * N, dpr = Math.min(3, (devicePixelRatio || 1) * (api.scale || 1));
    cv.width = cv.height = Math.round(px * dpr);
    cv.style.width = cv.style.height = px + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    recolor();
  }
  function recolor() {
    const cs = getComputedStyle(document.documentElement);
    for (const k of ['meadow', 'meadow2', 'snake', 'snake2', 'food', 'stem']) colors[k] = cs.getPropertyValue('--' + k).trim();
    draw(1);
  }
  // f: Anteil des laufenden Schritts (0 … 1) – der Kopf kommt gerade an, der Schwanz zieht nach
  function draw(f) {
    if (calm.matches) f = 1;
    const xy = i => [(i % N + .5) * size, (Math.floor(i / N) + .5) * size], mix = (a, b) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    g.fillStyle = colors.meadow; g.fillRect(0, 0, N * size, N * size);
    g.fillStyle = colors.meadow2;
    for (let i = 0; i < N * N; i += 2) g.fillRect(i % N * size, Math.floor(i / N) * size, size, size);
    if (S.food >= 0) {
      const [x, y] = xy(S.food), r = size * .36;
      g.fillStyle = colors.food; g.beginPath(); g.arc(x, y + size * .05, r, 0, 7); g.fill();
      g.strokeStyle = colors.stem; g.lineWidth = size * .1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y - r * .8); g.quadraticCurveTo(x, y - r * 1.4, x + r * .5, y - r * 1.35); g.stroke();
    }
    const pts = S.snake.map(xy), moving = run || f < 1;
    if (moving && pts.length > 1) pts[0] = mix(pts[1], pts[0]);
    if (tail >= 0 && f < 1) pts.push(mix(xy(tail), pts[pts.length - 1]));
    g.lineJoin = g.lineCap = 'round';
    for (const [w, c] of [[.82, colors.snake], [.3, colors.snake2]]) {
      g.strokeStyle = c; g.lineWidth = size * w;
      g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
    }
    // Kopf mit zwei Augen in Laufrichtung
    const [hx, hy] = pts[0], [dx, dy] = R.DIRS[S.dir];
    g.fillStyle = colors.snake; g.beginPath(); g.arc(hx, hy, size * .47, 0, 7); g.fill();
    for (const s of [-1, 1]) {
      const ex = hx + dx * size * .14 - dy * s * size * .2, ey = hy + dy * size * .14 + dx * s * size * .2;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, size * .14, 0, 7); g.fill();
      g.fillStyle = '#15252d'; g.beginPath(); g.arc(ex + dx * size * .05, ey + dy * size * .05, size * .075, 0, 7); g.fill();
    }
  }

  function key(e) {
    const k = e.key.toLowerCase();
    const dir = { arrowleft: 'links', arrowright: 'rechts', arrowup: 'hoch', arrowdown: 'runter', a: 'links', d: 'rechts', w: 'hoch', s: 'runter' }[k];
    if (dir) { if (!e.repeat) turn(dir); return true; }
    const on = document.activeElement;
    if ((k === ' ' && !(on && on.closest('button, select'))) || k === 'p') { if (run) pause(); else go(); return true; }
    return false;
  }

  return {
    id: 'schlange', name: tt('Schlange', 'Snake'), text: tt('Fressen, wachsen und bloß nirgends anstoßen.', 'Eat, grow, and don\'t bump into anything.'),
    levels: [['gemuetlich', tt('Gemütlich', 'Relaxed')], ['flott', tt('Flott', 'Brisk')], ['rasant', tt('Rasant', 'Rapid')]],
    stats: ['played', 'top'],
    help: tt(`
      <p>Lenke die Schlange zum Futter. Mit jedem Bissen wächst sie um ein Feld und du bekommst einen Punkt.</p>
      <ul><li>Stößt sie an den Rand oder an sich selbst, ist die Partie vorbei.</li>
      <li>Umdrehen auf der Stelle geht nicht.</li>
      <li>Die Stufen unterscheiden sich nur im Tempo. Auf „Flott“ und „Rasant“ wird die Schlange mit jedem Bissen etwas schneller, bis ${R.FULL} Punkte erreicht sind; auf „Gemütlich“ bleibt sie gleich schnell.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Finger:</b> irgendwo wischen lenkt, tippen macht Pause</li>
      <li><b>Tastatur:</b> Pfeiltasten oder <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Leertaste</kbd> macht Pause</li></ul>
      <p>Wechselst du das Fenster, macht das Spiel von selbst Pause.</p>`, `
      <p>Steer the snake to the food. Every bite makes it one square longer and scores a point.</p>
      <ul><li>If it hits the edge or itself, the game is over.</li>
      <li>It cannot turn around on the spot.</li>
      <li>The levels differ only in speed. On Brisk and Rapid the snake gets a little faster with every bite, up to ${R.FULL} points; on Relaxed it keeps its pace.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Touch:</b> swipe anywhere to steer, tap to pause</li>
      <li><b>Keyboard:</b> arrow keys or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Space</kbd> to pause</li></ul>
      <p>If you switch windows, the game pauses by itself.</p>`),
    preview() {
      const s = 28;
      let o = '';
      for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) o += `<rect x="${x * s - 12}" y="${y * s}" width="${s}" height="${s}" fill="var(--meadow2)"/>`;
      const d = `M30 126H114V70H58V42H170V98H198`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}
        <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="var(--snake)" stroke-width="23"/><path d="${d}" stroke="var(--snake2)" stroke-width="8"/></g>
        <circle cx="198" cy="98" r="13.5" fill="var(--snake)"/><g fill="#fff"><circle cx="202" cy="92" r="4"/><circle cx="202" cy="104" r="4"/></g><g fill="#15252d"><circle cx="203.5" cy="92" r="2.2"/><circle cx="203.5" cy="104" r="2.2"/></g>
        <circle cx="254" cy="99" r="10" fill="var(--food)"/><path d="M254 90c0-5 2-7 6-7" fill="none" stroke="var(--stem)" stroke-width="3" stroke-linecap="round"/></svg>`;
    },
    picbg: 'var(--meadow)',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: R.forSave, start, stop, resize, key, recolor,
    halt: pause, idle: () => !run,
  };
})();
