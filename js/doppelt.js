'use strict';
// ---------------------------------------------------------------------------
// Verdoppeln – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Doppelt = (() => {
  const R = DoppeltRegeln, SLIDE_MS = 110;
  // Farben der Steine nach Stufe (2, 4, 8 …): [Fläche, Schrift]
  const COLORS = [['#efe6f7', '#3a2350'], ['#dcc9ef', '#3a2350'], ['#c3a2e2', '#2b1540'], ['#a472cf', '#ffffff'], ['#8347b5', '#ffffff'], ['#632f93', '#ffffff'],
    ['#a82f7c', '#ffffff'], ['#c93a63', '#ffffff'], ['#d9542f', '#ffffff'], ['#f0963a', '#2b1540'], ['#f7c22e', '#2b1540'], ['#1c7650', '#ffffff'], ['#0d5c78', '#ffffff']];
  let S, api, box, tiles = [], finish = null, timer = 0, swipe = null;

  function start(stage, a, state) {
    stop();
    S = state; api = a; tiles = []; swipe = null;
    box = document.createElement('div');
    box.className = 'db';
    box.setAttribute('role', 'group');
    box.innerHTML = S.cells.map(() => '<div class="hole"></div>').join('');
    stage.replaceChildren(box);
    stage.onpointerdown = e => { if (!e.button) swipe = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    stage.onpointermove = e => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
      swipe = null;                       // eine Wischbewegung = ein Zug
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'runter' : 'hoch');
    };
    stage.onpointerup = stage.onpointercancel = () => { swipe = null; };
    resize(); redraw(); info();
  }
  function stop() {
    clearTimeout(timer); finish = null;
    const st = box && box.parentElement;
    if (st) st.onpointerdown = st.onpointermove = st.onpointerup = st.onpointercancel = null;
  }

  function resize() {
    const st = box.parentElement, room = Math.min(st.clientWidth - 24, st.clientHeight - 24, 540);
    const gap = Math.round(room * .022), size = Math.max(44, Math.floor((room - gap * (S.n + 1)) / S.n));
    box.style.cssText = `--s:${size}px;--gap:${gap}px;grid-template-columns:repeat(${S.n}, ${size}px)`;
    tiles.forEach(t => put(t, t.i));
  }
  function put(t, i) {
    t.i = i;
    t.el.style.transform = `translate(calc(${i % S.n} * (var(--s) + var(--gap))), calc(${Math.floor(i / S.n)} * (var(--s) + var(--gap))))`;
  }
  function add(i, v, cls = '') {
    const el = document.createElement('div'), [bg, fg] = COLORS[Math.min(COLORS.length, Math.log2(v)) - 1], len = String(v).length;
    el.className = 'tile2 ' + cls;
    el.innerHTML = `<span style="background:${bg};color:${fg};font-size:calc(var(--s) * ${len < 3 ? .46 : len === 3 ? .38 : len === 4 ? .3 : .24})">${v}</span>`;
    const t = { el, i, v };
    put(t, i); box.append(el); tiles.push(t);
    return t;
  }
  // Alles ohne Bewegung neu zeichnen
  function redraw(pop = []) {
    tiles.forEach(t => t.el.remove());
    tiles = [];
    S.cells.forEach((v, i) => { if (v) add(i, v, pop.includes(i) ? 'pop' : ''); });
  }
  function info() {
    box.setAttribute('aria-label', tt('Spielfeld: ', 'Board: ') + [...Array(S.n).keys()].map(r => S.cells.slice(r * S.n, (r + 1) * S.n).map(v => v || '–').join(' ')).join(' / '));
    api.facts([[S.points, tt('Punkte', 'Points')], [Math.max(api.top(), S.points), tt('Rekord', 'Best')], [S.goal, tt('Ziel', 'Goal')]]);
    api.tools([{ id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !S.prev || S.status === 'verloren', run: undo }]);
  }

  function go(dir) {
    if (finish) finish();                 // schneller Spieler: vorige Bewegung sofort beenden
    const fresh = S.status === 'neu', r = R.move(S, dir, Math.random);
    if (!r) return;
    if (fresh) api.started();
    const at = new Map(tiles.map(t => [t.i, t]));
    r.ways.forEach(w => put(at.get(w.from), w.to));
    finish = () => {
      clearTimeout(timer); finish = null;
      const merged = r.ways.filter(w => w.merged).map(w => w.to);
      redraw(merged);
      const t = tiles.find(k => k.i === r.spawned.i);
      t.el.classList.add('neu');
    };
    timer = setTimeout(finish, SLIDE_MS);
    api.sound(r.gained ? 'klack' : 'gleiten');
    info();
    if (r.goal) { api.goal(); api.toast(tt(`${S.goal} erreicht! Du kannst einfach weiterspielen.`, `You made ${S.goal}! Just keep going if you like.`)); goldrush(); }
    if (S.status === 'verloren') { finish(); api.finished(tt('Kein Zug mehr möglich.', 'No moves left.'), tt(`${S.points} Punkte`, `${S.points} points`)); }
    else api.save();
  }
  // Ziel erreicht: Die Kachel sprüht, das Spiel läuft weiter
  function goldrush() {
    Feier.run(() => { const t = tiles.find(k => S.cells[k.i] === S.goal); if (!t) return; const a = t.el.getBoundingClientRect(), b = box.getBoundingClientRect(), k = box.offsetWidth / (b.width || 1), x = (a.left + a.width / 2 - b.left) * k, y = (a.top + a.height / 2 - b.top) * k; Feier.hop([t.el.firstElementChild || t.el], () => 0, { turn: 360, ms: 800 }); Feier.sparks(box, [[0, x, y], [.25, x, y], [.5, x, y]], { px: true, colors: ['#ffc928', '#fff0a8', '#ff8a2a', '#e24a86'], speed: 420 }); });
  }
  function undo() {
    if (finish) finish();
    if (R.undo(S)) { api.sound('gleiten'); redraw(); info(); api.save(); }
  }
  function key(e) {
    const k = e.key.toLowerCase();
    const dir = { arrowleft: 'links', arrowright: 'rechts', arrowup: 'hoch', arrowdown: 'runter', a: 'links', d: 'rechts', w: 'hoch', s: 'runter' }[k];
    if (dir) { go(dir); return true; }
    if (k === 'u' || k === 'z') { undo(); return true; }
    return false;
  }

  return {
    id: 'doppelt', name: tt('Verdoppeln', 'Double Up'), text: tt('Schieben, verschmelzen, verdoppeln – bis kein Platz mehr ist.', 'Slide, merge, double – until you run out of room.'),
    levels: [['normal', tt('4×4 Normal', '4×4 Normal')], ['klein', tt('3×3 Eng', '3×3 Tight')], ['gross', tt('5×5 Weit', '5×5 Wide')]],
    stats: ['played', 'goal', 'top'],
    help: tt(`
      <p>Schiebe alle Steine in eine Richtung. Treffen sich zwei <b>gleiche Zahlen</b>, werden sie zu einer doppelt so großen.</p>
      <ul><li>Nach jedem Zug kommt ein neuer Stein dazu, meist eine 2, manchmal eine 4.</li>
      <li>Jede Verschmelzung bringt so viele Punkte, wie der neue Stein zeigt.</li>
      <li>Ziel ist die 2048 (eng: 256, weit: 4096). Danach darfst du weiterspielen.</li>
      <li>Schluss ist, wenn sich nichts mehr schieben lässt.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Finger oder Maus:</b> in die gewünschte Richtung wischen</li>
      <li><b>Tastatur:</b> Pfeiltasten oder <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>U</kbd> nimmt den letzten Zug zurück</li></ul>
      <p>Kleiner Rat: Halte die größte Zahl in einer Ecke.</p>`, `
      <p>Slide all tiles in one direction. When two <b>equal numbers</b> meet, they become one of twice the value.</p>
      <ul><li>After every move a new tile appears, usually a 2, sometimes a 4.</li>
      <li>Each merge scores as many points as the new tile shows.</li>
      <li>Your goal is 2048 (tight: 256, wide: 4096). After that you may keep playing.</li>
      <li>The game ends when nothing can move.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Touch or mouse:</b> swipe in the direction you want</li>
      <li><b>Keyboard:</b> arrow keys or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>U</kbd> takes back your last move</li></ul>
      <p>A little advice: keep your biggest number in a corner.</p>`),
    preview() {
      const rows = [[2, 0, 4, 2, 0, 2], [4, 16, 8, 0, 2, 4], [32, 128, 512, 64, 8, 0], [256, 2048, 1024, 128, 16, 4]], s = 46;
      let o = '';
      rows.forEach((row, y) => row.forEach((v, x) => {
        const X = 9 + x * (s + 4), Y = -14 + y * (s + 4), [bg, fg] = v ? COLORS[Math.log2(v) - 1] : ['var(--hole)', ''];
        o += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" rx="7" fill="${bg}"/>`;
        if (v) o += `<text x="${X + s / 2}" y="${Y + s / 2 + (v > 999 ? 5.5 : v > 99 ? 6.5 : 7.5)}" text-anchor="middle" font-size="${v > 999 ? 16 : v > 99 ? 19 : 22}" font-weight="700" fill="${fg}">${v}</text>`;
      }));
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--tray)',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
