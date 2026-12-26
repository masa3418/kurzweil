'use strict';
// ---------------------------------------------------------------------------
// Schatzgräber – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Eingaben werden zu einem Plan (graben in eine Richtung oder ein Weg über freie Felder), den loop() Schritt für Schritt ausführt.
// ---------------------------------------------------------------------------
const Schatz = (() => {
  const R = SchatzRegeln, STEP_MS = 95, HIT_MS = 135, DIR_NAMES = Object.keys(R.DIRS);
  let S, api, box, cv, g, shop = {}, size = 40, cam = { x: 0, y: 0 }, view = { w: 0, h: 0 };
  let plan = null, finger = null, frame = 0, next = 0, from = 0, moveAt = -1e9, hitAt = -1e9, face = 'rechts', fx = [], warned = false;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function start(stage, a, state) {
    stop();
    S = state; api = a; plan = finger = null; fx = []; from = S.at; warned = false; face = 'rechts';
    box = document.createElement('div');
    box.className = 'sg';
    box.innerHTML = `<canvas role="img"></canvas><div class="shop"><div class="money"><b></b><small>${tt('Münzen', 'Coins')}</small></div></div>`;
    cv = box.firstChild; g = cv.getContext('2d');
    for (const [what, name] of [['pick', tt('Spitzhacke', 'Pickaxe')], ['food', tt('Proviant', 'Rations')], ['map', tt('Schatzkarte', 'Treasure map')]]) {
      const b = document.createElement('button');
      b.innerHTML = `<b>${name}</b><small></small>`;
      b.onclick = () => buy(what);
      box.lastChild.append(b);
      shop[what] = b;
    }
    stage.replaceChildren(box);
    cv.onpointerdown = e => {
      if (e.button || over()) return;
      cv.setPointerCapture(e.pointerId);
      finger = { id: e.pointerId, x: e.offsetX, y: e.offsetY };
      const to = cellAt(finger), way = to >= 0 && !beside(to) && S.seen[to] ? R.path(S, to) : null;
      if (way && way.length) { finger = null; go({ way }); } else if (to !== S.at) go({ dir: aim(), hold: true });
    };
    cv.onpointermove = e => { if (finger && e.pointerId === finger.id) { finger.x = e.offsetX; finger.y = e.offsetY; } };
    cv.onpointerup = cv.onpointercancel = () => { finger = null; };
    info(); resize();        // erst beschriften: die Höhe der Einkaufsleiste zählt mit
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; plan = null; finger = null; }

  // ---------------------------------------------------------------- Eingaben und Ablauf
  const cellAt = p => { const x = Math.floor((p.x + cam.x) / size), y = Math.floor((p.y + cam.y) / size); return x < 0 || x >= S.w || y < 0 || y >= S.h ? -1 : y * S.w + x; };
  const beside = i => DIR_NAMES.some(d => R.neighbor(S, S.at, d) === i);
  // Richtung vom Männchen zum Finger
  function aim() {
    const dx = finger.x + cam.x - (S.at % S.w + .5) * size, dy = finger.y + cam.y - (Math.floor(S.at / S.w) + .5) * size;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < size * .5) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'runter' : 'hoch';
  }
  function go(p) { if (over()) return; plan = p; kick(); }
  function kick() { if (!frame) frame = requestAnimationFrame(loop); }
  function home() { const way = R.path(S, R.tent(S)); if (way && way.length) go({ way, home: true }); }
  function halt() { if (plan) { plan = finger = null; api.save(); } }

  function loop(now) {
    frame = 0;
    if (plan && now >= next) turn(now);
    fx = fx.filter(f => now < f.at + 900);
    draw(now);
    if (plan || fx.length || now < moveAt + STEP_MS || now < hitAt + HIT_MS) kick();
  }
  function turn(now) {
    let dir = plan.dir;
    if (plan.way) { const to = plan.way.shift(); dir = DIR_NAMES.find(d => R.neighbor(S, S.at, d) === to); if (!plan.way.length) plan.last = true; }
    else if (plan.hold && finger) { dir = aim() || null; if (dir) plan.dir = dir; else return; }     // Finger liegt auf dem Männchen: warten
    const hit = dir ? S.cells[R.neighbor(S, S.at, dir)] : 0;        // Material vor dem Schlag
    const fresh = S.status === 'neu', was = S.at, r = dir ? R.act(S, dir) : null;
    if (!r) { plan = null; return; }
    if (fresh && S.status !== 'neu') api.started();
    if (dir === 'links' || dir === 'rechts') face = dir;
    if (r.what === 'wand') { plan = null; api.sound('falsch'); hitAt = now; return; }
    if (r.what === 'schritt') { from = was; moveAt = now; next = now + STEP_MS; }
    else { hitAt = now; next = now + HIT_MS; from = S.at; }
    const at = S.at === R.tent(S);
    if (r.find) { fx.push({ i: R.neighbor(S, S.at, dir), text: '+' + R.VALUE[r.find], at: now }); api.sound(r.find === R.TRUHE ? 'truhe' : 'fund'); }
    else if (r.what !== 'schritt') api.sound(hit === R.ERDE ? 'graben' : 'hacke');
    if (r.what === 'schritt' && at) { warned = false; api.sound('ablegen'); }
    if (r.find === R.TRUHE && !over()) api.toast(tt(`Truhe ${S.chests} von ${R.CHESTS} gefunden!`, `Chest ${S.chests} of ${R.CHESTS} found!`));
    // fertig: Weg zu Ende, oder in das freigelegte Feld getreten und niemand hält mehr gedrückt
    if (plan.last || (!plan.way && r.what === 'schritt' && !(plan.hold && finger))) plan = null;
    const way = R.wayHome(S);
    if (!over() && !warned && !at && S.power <= way + 5) {
      warned = true;
      if (!plan || !plan.home) { plan = finger = null; api.toast(tt(`Zeit umzukehren! Kraft ${S.power}, Rückweg ${way}.`, `Time to turn back! Strength ${S.power}, way home ${way}.`)); }
    }
    info();
    if (over()) {
      plan = finger = null;
      const text = tt(`${S.points} Punkte · Tag ${S.day}`, `${S.points} points · day ${S.day}`);
      if (S.status === 'gewonnen') api.finished(tt('Alle drei Truhen gefunden!', 'You found all three chests!'), text, true);
      else api.finished(tt('Deine Kraft ist aufgebraucht.', 'You ran out of strength.'), text);
    } else if (!plan || r.find || at) api.save();
  }
  function buy(what) {
    if (!R.buy(S, what)) return;
    api.sound('ablegen'); info(); kick(); api.save();
    if (what === 'map') api.toast(tt('Die Karte zeigt dir eine Truhe. Such den hellen Fleck im Dunkeln.', 'The map shows you a chest. Look for the lit patch in the dark.'));
  }
  function info() {
    const way = R.wayHome(S), here = S.at === R.tent(S);
    cv.setAttribute('aria-label', tt(`Bergwerk. Tiefe ${Math.floor(S.at / S.w)}, Kraft ${S.power}, Rückweg ${way}`, `Mine. Depth ${Math.floor(S.at / S.w)}, strength ${S.power}, way home ${way}`));
    api.facts([[`${S.chests}/${R.CHESTS}`, tt('Truhen', 'Chests')], [S.power, tt('Kraft', 'Strength')], [way, tt('Rückweg', 'Home')]]);
    api.tools([{ id: 'heim', icon: 'i-home', label: tt('Zum Zelt', 'To the tent'), off: over() || here, run: home }]);
    box.querySelector('.money b').textContent = S.money;
    for (const what of Object.keys(shop)) {
      const p = R.price(S, what);
      shop[what].disabled = !R.canBuy(S, what);
      shop[what].lastChild.textContent = !p ? tt('ausverkauft', 'sold out') : here || S.money < p ? tt(`${p} Münzen`, `${p} coins`) : tt(`${p} · am Zelt`, `${p} · at the tent`);
    }
    box.classList.toggle('low', !over() && S.power <= way + 5 && !here);
  }

  // ---------------------------------------------------------------- Zeichnen
  function resize() {
    const st = box.parentElement, w = st.clientWidth - 16;
    box.style.setProperty('--w', Math.max(Math.min(w, S.w * size), Math.min(w, 460)) + 'px');
    const h = st.clientHeight - 20 - box.lastChild.offsetHeight - 8;
    size = Math.max(28, Math.min(54, Math.floor(w / S.w), Math.floor(h / 9)));
    view = { w: Math.min(w, S.w * size), h: Math.max(180, Math.min(h, (S.h + 2) * size)) };
    const dpr = Math.min(3, devicePixelRatio || 1);
    cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr);
    cv.style.width = view.w + 'px'; cv.style.height = view.h + 'px';
    box.style.setProperty('--w', Math.max(view.w, Math.min(w, 460)) + 'px');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }
  const hash = (i, k) => { let h = Math.imul(i + 11, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const STONE = { [R.ERDE]: ['#8f6238', '#a97848', '#6d4826'], [R.STEIN]: ['#7f8a90', '#98a4aa', '#626c72'], [R.FELS]: ['#505b66', '#66727e', '#3b444e'], [R.GRUND]: ['#2b2f38', '#3a3f4a', '#1d2027'] };
  const BASE = { [R.KOHLE]: R.STEIN, [R.GOLD]: R.STEIN, [R.JUWEL]: R.FELS, [R.TRUHE]: R.ERDE };
  const ORE = { [R.KOHLE]: ['#20252b', '#454d57'], [R.GOLD]: ['#f2b51d', '#ffe28a'], [R.JUWEL]: ['#2fc3c9', '#b5f5f0'] };

  function draw(now) {
    const dark = document.documentElement.dataset.theme === 'dark', s = size, W = S.w, f = calm.matches ? 1 : Math.min(1, Math.max(0, (now - moveAt) / STEP_MS));
    const px = (from % W + (S.at % W - from % W) * f) * s, py = (Math.floor(from / W) + (Math.floor(S.at / W) - Math.floor(from / W)) * f) * s;
    cam.x = Math.max(0, Math.min(W * s - view.w, px + s / 2 - view.w / 2));
    cam.y = Math.max(-2 * s, Math.min(S.h * s - view.h, py + s / 2 - view.h * .45));
    g.save();
    g.translate(-cam.x, -cam.y);
    // Himmel und Wiese
    const sky = g.createLinearGradient(0, -2 * s, 0, s);
    sky.addColorStop(0, dark ? '#101a33' : '#8cc7ea'); sky.addColorStop(1, dark ? '#2a3f63' : '#d9f0fa');
    g.fillStyle = sky; g.fillRect(0, -2 * s, W * s, 3 * s);
    if (cam.y < s) {
      g.fillStyle = dark ? '#f3efd2' : '#ffd95e'; g.beginPath(); g.arc((W - 1.6) * s, -.9 * s, s * .42, 0, 7); g.fill();
      tent((R.tent(S) + .5) * s, s);
    }
    const y0 = Math.max(1, Math.floor(cam.y / s)), y1 = Math.min(S.h - 1, Math.floor((cam.y + view.h) / s));
    for (let y = y0; y <= y1; y++) for (let x = Math.floor(cam.x / s); x <= Math.min(W - 1, Math.floor((cam.x + view.w) / s)); x++) cube(y * W + x, x * s, y * s, s, now);
    miner(px + s / 2, py + s, s, now);
    g.textAlign = 'center'; g.font = `800 ${Math.round(s * .5)}px system-ui, sans-serif`;
    for (const { i, text, at } of fx) {
      const a = (now - at) / 900, X = (i % W + .5) * s, Y = (Math.floor(i / W) + .4) * s - (calm.matches ? 0 : a * s * .9);
      g.globalAlpha = Math.max(0, 1 - a * a); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(text, X, Y); g.fillStyle = '#ffe28a'; g.fillText(text, X, Y);
    }
    g.restore();
  }
  function tent(x, y) {
    const s = size;
    g.fillStyle = '#d9542f'; g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x + s * .95, y); g.lineTo(x - s * .95, y); g.fill();
    g.fillStyle = '#f3d9b0'; g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x + s * .38, y); g.lineTo(x - s * .38, y); g.fill();
    g.fillStyle = '#5b2b1a'; g.beginPath(); g.moveTo(x, y - s * .85); g.lineTo(x + s * .24, y); g.lineTo(x - s * .24, y); g.fill();
  }
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.fill(); };
  function cube(i, x, y, s, now) {
    const c = S.cells[i], shown = S.seen[i] || (over() && c === R.TRUHE), row = Math.floor(i / S.w);
    if (!shown) { g.fillStyle = hash(i, 0) < .5 ? '#0d1115' : '#10151a'; g.fillRect(x, y, s + 1, s + 1); return; }
    if (c === R.FREI) {
      g.fillStyle = '#2d2119'; g.fillRect(x, y, s + 1, s + 1);
      g.fillStyle = '#241a13'; for (let k = 0; k < 3; k++) g.fillRect(x + hash(i, k) * s * .8, y + hash(i, k + 9) * s * .8, s * .2, s * .12);
      if (S.cells[i - S.w] === R.FREI || (i + S.w < S.cells.length && S.cells[i + S.w] === R.FREI)) {     // Leiter in Schächten
        g.fillStyle = '#a9773f'; g.fillRect(x + s * .24, y, s * .07, s + 1); g.fillRect(x + s * .69, y, s * .07, s + 1);
        for (let k = 0; k < 3; k++) g.fillRect(x + s * .24, y + s * (.13 + k / 3), s * .52, s * .07);
      }
    } else {
      const shake = i === S.hurt && now < hitAt + 90 && !calm.matches ? s * .04 * (now % 40 < 20 ? 1 : -1) : 0, [m, hi, lo] = STONE[BASE[c] || c], e = Math.max(2, s * .09);
      x += shake;
      g.fillStyle = m; g.fillRect(x, y, s, s);
      for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? hi : lo; g.globalAlpha = .55; g.fillRect(x + e + hash(i, k) * (s - 3 * e), y + e + hash(i, k + 5) * (s - 3 * e), s * .13, s * .1); }
      g.globalAlpha = 1;
      g.fillStyle = hi; g.fillRect(x, y, s, e); g.fillRect(x, y, e, s);
      g.fillStyle = lo; g.fillRect(x, y + s - e, s, e); g.fillRect(x + s - e, y, e, s);
      if (row === 1) { g.fillStyle = '#4f9a3f'; g.fillRect(x, y, s, s * .22); g.fillStyle = '#6cba55'; g.fillRect(x, y, s, s * .08); for (let k = 0; k < 4; k++) { g.fillStyle = '#4f9a3f'; g.fillRect(x + k * s / 4, y + s * .2, s / 8, s * (.05 + .12 * hash(i, k))); } }
      if (ORE[c]) for (const [a, b, r] of [[.33, .36, .15], [.66, .5, .17], [.38, .7, .13]]) {
        const X = x + a * s, Y = y + b * s, q = r * s;
        poly([[X, Y - q], [X + q, Y], [X, Y + q], [X - q, Y]], ORE[c][0]); poly([[X, Y - q], [X + q * .5, Y - q * .5], [X - q * .3, Y + q * .1], [X - q, Y]], ORE[c][1]);
      }
      if (c === R.GRUND) { g.strokeStyle = '#4a505d'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(x + s * .25, y + s * .25); g.lineTo(x + s * .75, y + s * .75); g.moveTo(x + s * .75, y + s * .25); g.lineTo(x + s * .25, y + s * .75); g.stroke(); }
      if (c === R.TRUHE) {
        g.fillStyle = '#5a2f14'; g.fillRect(x + s * .14, y + s * .26, s * .72, s * .58);
        g.fillStyle = '#b06a2c'; g.fillRect(x + s * .18, y + s * .3, s * .64, s * .2); g.fillRect(x + s * .18, y + s * .55, s * .64, s * .25);
        g.fillStyle = '#ffd04a'; g.fillRect(x + s * .42, y + s * .44, s * .16, s * .2); g.fillRect(x + s * .14, y + s * .5, s * .72, s * .05);
      } else if (c !== R.GRUND && R.glitters(S, i)) for (let k = 0; k < 2; k++) {     // Funkeln: eine Truhe ist nah
        const X = x + s * (.22 + .56 * hash(i, 20 + k)), Y = y + s * (.25 + .5 * hash(i, 30 + k)), q = s * (.1 + .06 * hash(i, 40 + k));
        poly([[X, Y - q], [X + q * .25, Y - q * .25], [X + q, Y], [X + q * .25, Y + q * .25], [X, Y + q], [X - q * .25, Y + q * .25], [X - q, Y], [X - q * .25, Y - q * .25]], '#fff3b0');
      }
      if (i === S.hurt && S.hits) {                      // Risse
        g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = Math.max(1.5, s * .05); g.beginPath();
        for (let k = 0; k <= Math.min(4, S.hits); k++) { const a = hash(i, 50 + k) * 6.28; g.moveTo(x + s / 2, y + s / 2); g.lineTo(x + s / 2 + Math.cos(a) * s * .22, y + s / 2 + Math.sin(a) * s * .26); g.lineTo(x + s / 2 + Math.cos(a + .35) * s * .4, y + s / 2 + Math.sin(a + .35) * s * .4); }
        g.stroke();
      }
    }
    // Außerhalb des Lampenlichts dunkler
    const far = Math.max(Math.abs(i % S.w - S.at % S.w), Math.abs(row - Math.floor(S.at / S.w)));
    if (row > 1 && far > 2 && !over()) { g.fillStyle = `rgba(8,10,14,${Math.min(.5, .2 * (far - 2))})`; g.fillRect(x - 1, y, s + 2, s + 1); }
  }
  // Das Männchen; x, y = Mitte unten
  function miner(x, y, s, now) {
    const dir = face === 'links' ? -1 : 1, swing = now < hitAt + HIT_MS ? Math.sin((now - hitAt) / HIT_MS * Math.PI) : 0;
    const walk = now < moveAt + STEP_MS ? s * .06 : 0;
    g.save(); g.translate(x, y); g.scale(dir, 1);
    g.fillStyle = '#26364f'; g.fillRect(-s * .17, -s * .2, s * .13, s * .2 - walk); g.fillRect(s * .04, -s * .2, s * .13, s * .2);
    g.fillStyle = '#2f62c9'; g.fillRect(-s * .2, -s * .5, s * .4, s * .32);
    g.fillStyle = '#e9b98a'; g.fillRect(-s * .15, -s * .74, s * .32, s * .25);
    g.fillStyle = '#1d1d1d'; g.fillRect(s * .07, -s * .65, s * .05, s * .07);
    g.fillStyle = '#f2b51d'; g.fillRect(-s * .2, -s * .86, s * .4, s * .15); g.fillRect(-s * .2, -s * .75, s * .46, s * .05);
    g.fillStyle = '#fffbe0'; g.fillRect(s * .12, -s * .85, s * .1, s * .1);
    g.translate(s * .14, -s * .36); g.rotate(-.5 + swing * 1.5);
    g.fillStyle = '#8a5a2b'; g.fillRect(-s * .03, -s * .36, s * .07, s * .46);
    g.fillStyle = ['#aeb9bf', '#e2e8eb', '#5fe0dc'][S.pick - 1]; g.beginPath(); g.moveTo(-s * .22, -s * .26); g.quadraticCurveTo(0, -s * .5, s * .26, -s * .24); g.quadraticCurveTo(0, -s * .36, -s * .22, -s * .26); g.fill();
    g.restore();
  }

  function key(e) {
    const k = e.key.toLowerCase();
    const dir = { arrowleft: 'links', arrowright: 'rechts', arrowup: 'hoch', arrowdown: 'runter', a: 'links', d: 'rechts', w: 'hoch', s: 'runter' }[k];
    if (dir) { if (!plan || plan.dir !== dir) go({ dir }); return true; }
    if (k === 'h' || k === 'z') { home(); return true; }
    const n = { 1: 'pick', 2: 'food', 3: 'map' }[k];
    if (n) { buy(n); return true; }
    return false;
  }

  return {
    id: 'schatz', name: tt('Schatzgräber', 'Treasure Digger'), text: tt('Grab dich durch die Tiefe und finde drei versteckte Truhen.', 'Dig into the deep and find three hidden chests.'),
    levels: [['klein', tt('Kleine Welt', 'Small world')], ['mittel', tt('Mittlere Welt', 'Medium world')], ['gross', tt('Große Welt', 'Large world')]],
    stats: ['played', 'won', 'top'],
    help: tt(`
      <p>Irgendwo unter der Wiese liegen <b>drei Schatztruhen</b>. Grab dich durch Erde, Stein und Fels und finde sie alle.</p>
      <ul><li>Jeder Schritt und jeder Schlag kostet <b>1 Kraft</b>. Am Zelt wird sie wieder voll. Ist sie unterwegs aufgebraucht, ist die Partie vorbei.</li>
      <li>Behalte deshalb den <b>Rückweg</b> im Blick. „Zum Zelt“ bringt dich auf dem kürzesten Weg nach oben.</li>
      <li><b>Funkelnde</b> Würfel verraten: Eine Truhe ist nicht weit.</li>
      <li>Kohle bringt 5, Gold 15, Edelsteine 40 und Truhen 100 Punkte und ebenso viele Münzen.</li>
      <li>Am Zelt kaufst du dafür eine bessere Spitzhacke, mehr Proviant (mehr Kraft) oder eine Karte, die eine Truhe zeigt.</li>
      <li>Dunkle Würfel mit einem Kreuz lassen sich nicht abbauen.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Finger oder Maus:</b> auf einen Würfel neben dir tippen gräbt ihn frei, gedrückt halten gräbt weiter. Auf ein freies Feld tippen läuft dorthin.</li>
      <li><b>Tastatur:</b> Pfeiltasten oder <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Z</kbd> zum Zelt, <kbd>1</kbd> bis <kbd>3</kbd> einkaufen</li></ul>`, `
      <p>Somewhere under the meadow lie <b>three treasure chests</b>. Dig through earth, stone and rock and find them all.</p>
      <ul><li>Every step and every blow costs <b>1 strength</b>. The tent restores it. If you run out on the way, the game is over.</li>
      <li>So keep an eye on the <b>way home</b>. “To the tent” takes you back up by the shortest route.</li>
      <li><b>Glittering</b> blocks tell you that a chest is not far away.</li>
      <li>Coal is worth 5, gold 15, gems 40 and chests 100 points, and just as many coins.</li>
      <li>Spend coins at the tent on a better pickaxe, more rations (more strength) or a map that shows a chest.</li>
      <li>Dark blocks with a cross can't be dug.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Touch or mouse:</b> tap a block next to you to dig it out, hold to keep digging. Tap an open space to walk there.</li>
      <li><b>Keyboard:</b> arrow keys or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>H</kbd> to the tent, <kbd>1</kbd> to <kbd>3</kbd> to shop</li></ul>`),
    preview() {
      const map = ['EE.EEEEEE', 'SE.EKSSEE', 'ES...SGES', 'FSSE.TSFS'], s = 36, col = { E: STONE[R.ERDE], S: STONE[R.STEIN], K: STONE[R.STEIN], G: STONE[R.STEIN], F: STONE[R.FELS], T: STONE[R.ERDE] };
      let o = '<rect width="312" height="30" fill="#aad8f0"/>';
      map.forEach((row, y) => [...row].forEach((c, x) => {
        const X = -6 + x * s, Y = 22 + y * s;
        if (c === '.') { o += `<rect x="${X}" y="${Y}" width="${s + 1}" height="${s + 1}" fill="#2d2119"/>`; return; }
        const [m, hi, lo] = col[c];
        o += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" fill="${lo}"/><rect x="${X}" y="${Y}" width="${s - 4}" height="${s - 4}" fill="${hi}"/><rect x="${X + 4}" y="${Y + 4}" width="${s - 8}" height="${s - 8}" fill="${m}"/>`;
        if (!y) o += `<rect x="${X}" y="${Y}" width="${s}" height="9" fill="#4f9a3f"/>`;
        const gem = { K: '#20252b', G: '#f2b51d' }[c];
        if (gem) o += `<path d="M${X + 12} ${Y + 7}l6 6-6 6-6-6zM${X + 24} ${Y + 15}l6 6-6 6-6-6z" fill="${gem}"/>`;
        if (c === 'T') o += `<rect x="${X + 4}" y="${Y + 8}" width="28" height="23" fill="#5a2f14"/><path d="M${X + 6} ${Y + 10}h24v8H${X + 6}zM${X + 6} ${Y + 20}h24v9H${X + 6}z" fill="#b06a2c"/><rect x="${X + 15}" y="${Y + 15}" width="6" height="8" fill="#ffd04a"/>`;
      }));
      o += `<g transform="translate(156 165) scale(.95)"><path d="M-7-8h5v8h-5zM2-8h5v8H2z" fill="#26364f"/><path d="M-8-20H8v13H-8z" fill="#2f62c9"/><path d="M-6-30H7v10H-6z" fill="#e9b98a"/><path d="M-8-35H8v5h3v2H-8z" fill="#f2b51d"/><path d="M5-35h4v4H5z" fill="#fffbe0"/></g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: '#2d2119',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key, halt, recolor: () => draw(performance.now()),
  };
})();
