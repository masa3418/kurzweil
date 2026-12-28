'use strict';
// ---------------------------------------------------------------------------
// Überholspur – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Die Straße besteht aus kurzen Stücken, die von hinten nach vorn gemalt werden; so verdecken Kuppen von selbst, was dahinter liegt.
// Eigene Farben je Landschaft, unabhängig von hell und dunkel. Halbe Straßenbreite: HALF Meter; gerechnet wird in Metern.
// ---------------------------------------------------------------------------
const Rennen = (() => {
  const R = RennenRegeln, HALF = 6, PIECE = 5, BACK = 7, STEP = 1 / 60, LIGHTS = 3, BLINK = 480, HIGH = .4;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Himmel oben/unten, Boden hell/dunkel, Straße hell/dunkel, Randstreifen hell/dunkel, Mittelstreifen, Ferne (Hügelkette) und was am Rand steht
  const SCENES = [
    { sky: ['#5fb0e6', '#d5eefa'], land: ['#74bb52', '#69ae49'], road: ['#6d7278', '#686d73'], edge: ['#f4f4f0', '#d63a30'], line: '#f4f4f0', far: '#79a9a0', side: ['laub', 'laub', 'busch', 'schild'] },
    { sky: ['#3f9fdc', '#e6f6f4'], land: ['#ecd9a0', '#e3ce92'], road: ['#777a7e', '#717478'], edge: ['#f4f4f0', '#2f86b8'], line: '#f4f4f0', far: '#3c93bf', side: ['palme', 'palme', 'schirm', 'busch'] },
    { sky: ['#5a3f83', '#ffae6b'], land: ['#c98549', '#bf7b41'], road: ['#655c62', '#5f575d'], edge: ['#f3dfc2', '#a8452c'], line: '#f6e3c2', far: '#8a4a52', side: ['kaktus', 'fels', 'kaktus', 'fels'] },
    { sky: ['#0a1030', '#2f3569'], land: ['#1d2a3c', '#1a2636'], road: ['#3b404c', '#373c47'], edge: ['#c9ccd8', '#8b3560'], line: '#ffe28a', far: '#161c3f', side: ['laterne', 'haus', 'haus', 'laterne'], night: true },
    { sky: ['#8fb4d6', '#f4e3e2'], land: ['#f3f6f9', '#e8eef3'], road: ['#7d8590', '#78808a'], edge: ['#d63a30', '#f8f8f8'], line: '#f8f8f8', far: '#a9bfd2', side: ['tanne', 'tanne', 'tanne', 'fels'] },
  ];
  const PAINT = ['#2f74d0', '#f0b429', '#2f9e6b', '#8a4fc0', '#e8e8ec', '#ef7d2d'];
  let S, api, box, cv, g, note, W = 0, H = 0, f = 0, camH = 3, hz = 0, run = false, frame = 0, last = 0, sum = 0, start0 = 0, want = 0, turn = 0, held = [], pops = [], bump = 0, board = null, place = 0, flash = null, tally = 0, glow = 0,      // tally: Punkte im Fahrbild, zählen den echten nach
    ghost = null, lead = null, leadAt = 0;      // ghost: Bestzeiten beim Start der Fahrt; lead: Abstand dazu, viermal je Sekunde neu
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const scene = z => SCENES[Math.floor(Math.max(0, z) / R.SCENE) % R.SCENES];
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixed = new Map();
  function mix(a, b, t) {
    const q = Math.round(t * 24), k = a + b + q; let c = mixed.get(k);
    if (!c) { const x = rgb(a), y = rgb(b); c = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * q / 24).toString(16).padStart(2, '0')).join(''); if (mixed.size > 4000) mixed.clear(); mixed.set(k, c); }
    return c;
  }
  const chance = (k, n) => makeRand((S.seed + k * 6113 + n * 7907) >>> 0)();

  function start(stage, a, state) {
    stop();
    S = state; api = a; W = 0; want = turn = 0; held = []; pops = []; bump = 0; start0 = 0; tally = S.points; glow = 0;
    box = document.createElement('div'); box.className = 'rn';
    box.innerHTML = `<canvas role="img" aria-label="${tt('Rennstrecke von hinten gesehen', 'Race track seen from behind the car')}"></canvas><div class="note"></div><div class="best" hidden></div>`;
    [cv, note] = box.children; place = 0; flash = null; board = api.show ? R.tidy(null) : load(); ghost = structuredClone(board); lead = null; leadAt = -1; g = cv.getContext('2d');
    stage.replaceChildren(box);
    // Finger oder Maus: linke Hälfte lenkt nach links, rechte nach rechts, solange man drückt
    const sideOf = e => { const r = stage.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
    stage.onpointerdown = e => { if (e.button || api.show || e.target.closest('.best')) return; held = held.filter(h => h.id !== e.pointerId); held.push({ id: e.pointerId, dir: sideOf(e) }); drive(held[held.length - 1].dir); go(); };
    stage.onpointermove = e => { const h = held.find(q => q.id === e.pointerId); if (h && h.dir !== sideOf(e)) { h.dir = sideOf(e); drive(held[held.length - 1].dir); } };
    stage.onpointerup = stage.onpointercancel = e => { const n = held.length; held = held.filter(h => h.id !== e.pointerId); if (n !== held.length) drive(held.length ? held[held.length - 1].dir : 0); };
    addEventListener('keyup', release);
    resize(); info();
  }
  function stop() {
    if (run) api.motor(null);
    run = false; cancelAnimationFrame(frame); removeEventListener('keyup', release);
    const st = box && box.parentElement; if (st) st.onpointerdown = st.onpointermove = st.onpointerup = st.onpointercancel = null;
  }
  const drive = d => { want = d; };

  // ---------------------------------------------------------------- Bestenliste (Store „rennen-bestenliste“, je Stufe): zehn beste Fahrten, schnellste Zeiten
  const clock = (t, tenth = true) => { const v = Math.floor(t * 10 + 1e-6) / 10, m = Math.floor(v / 60), s = Math.floor(v % 60); return `${m}:${String(s).padStart(2, '0')}` + (tenth ? tt(',', '.') + Math.round((v * 10) % 10) : ''); };
  const load = () => { const all = Store.get('rennen-bestenliste'); return R.tidy(all && typeof all === 'object' ? all[S.level] : null); };
  function keep() { if (api.show) return; const all = Store.get('rennen-bestenliste'); Store.set('rennen-bestenliste', { ...(all && typeof all === 'object' && !Array.isArray(all) ? all : {}), [S.level]: board }); }
  function list(open) {
    const el = box.querySelector('.best'); el.hidden = !open; if (!open) return;
    const day = at => new Date(at).toLocaleDateString(LANG, { day: 'numeric', month: 'numeric', year: '2-digit' }), far = m => (m / 1000).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    el.innerHTML = `<div class="bh"><h3>${tt('Bestenliste', 'Leaderboard')}</h3><button aria-label="${tt('Schließen', 'Close')}"><svg class="ic"><use href="#i-x"/></svg></button></div>
      ${board.runs.length ? `<table><tr><th></th><th>${tt('Punkte', 'Points')}</th><th>km</th><th>${tt('Zeit', 'Time')}</th><th>${tt('Tag', 'Day')}</th></tr>${board.runs.map((q, k) => `<tr class="${k + 1 === place ? 'now' : ''}"><td>${k + 1}.</td><td><b>${q.points}</b></td><td>${far(q.pos)}</td><td>${clock(q.time, false)}</td><td>${day(q.at)}</td></tr>`).join('')}</table>` : `<p>${tt('Noch keine Fahrt auf dieser Stufe.', 'No run on this level yet.')}</p>`}
      <h4>${tt('Schnellste Zeiten', 'Fastest times')}</h4><div class="marks">${R.MARKS.map(m => `<span><small>${m} km</small><b>${board.fast[m - 1] ? clock(board.fast[m - 1]) : '–'}</b></span>`).join('')}</div>`;
    el.querySelector('button').onclick = () => list(false);
  }

  // ---------------------------------------------------------------- Ablauf: drei Ampellichter, dann los (nach einer Pause nur eines)
  function go() {
    if (run || over()) return;
    list(false);
    if (S.status === 'neu') { S.status = 'laeuft'; api.started(); }
    run = true; last = performance.now(); sum = 0; start0 = last + (S.pos ? 1 : LIGHTS) * BLINK; lamp = -1;
    info(); frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (!run) return;
    run = false; cancelAnimationFrame(frame); api.motor(null); want = turn = 0; held = []; start0 = 0;
    api.save(); info(); draw();
  }
  let lamp = -1, off = false;
  function loop(now) {
    if (!run) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (now < start0) {
      const n = Math.floor((start0 - now) / BLINK); if (n !== lamp) { lamp = n; api.sound('ampel'); }
      api.motor(.08); draw(); frame = requestAnimationFrame(loop); return;
    }
    if (start0) { start0 = 0; api.sound('gruen'); }
    sum += dt;
    while (sum >= STEP && run) {
      sum -= STEP;
      // Die Lenkung geht weich auf und zu, dann lassen sich auch kleine Korrekturen tippen
      turn += Math.max(-STEP * 9, Math.min(STEP * 9, want - turn));
      const was = S.pos, news = R.step(S, turn, STEP); R.trace(board, S, was); news.forEach(happen);
    }
    if (S.points - tally > 1.5) glow = .5; tally = Math.min(S.points, tally + Math.max(9, (S.points - tally) * 5) * dt); glow = Math.max(0, glow - dt);
    bump = Math.max(0, bump - dt); if (flash && (flash.t += dt) > 3.2) flash = null; pops = pops.filter(p => (p.t += dt) < 1);
    if (Math.abs(S.x) > 1.06 && !off && run) api.sound('wackelt');      // auf den Grünstreifen geraten
    off = Math.abs(S.x) > 1.06;
    if (run) { api.motor(S.speed / 90); draw(); info(true); frame = requestAnimationFrame(loop); }
  }
  function happen(what) {
    if (what === 'treffer') { api.sound('rums'); bump = .45; if (navigator.vibrate && !api.show) navigator.vibrate(60); }
    else if (what === 'oel') { api.sound('quietsch'); bump = .2; }
    else if (what === 'vorbei') { api.sound('vorbei'); pops.push({ t: 0, text: '+' + R.PASS }); }
    else if (what === 'werkzeug') { api.sound('ratsche'); pops.push({ t: 0, text: tt('Repariert!', 'Repaired!') }); }
    else if (what === 'knapp') { api.sound('vorbei'); api.sound('notiz'); pops.push({ t: 0, text: tt(`Knapp! +${R.PASS + R.CLOSE}`, `Close! +${R.PASS + R.CLOSE}`), gold: true }); }
    else if (what === 'turbo') { api.sound('turbo'); pops.push({ t: 0, text: 'Turbo!', gold: true }); }
    // Jeder Kilometer hat seine Zwischenzeit; verglichen wird mit der schnellsten, die man hier je gefahren ist
    else if (what === 'km') { const d = R.split(board, S); flash = { t: 0, km: S.splits.length, time: S.time, d }; keep(); api.sound(d !== null && d < 0 ? 'fund' : 'ampel'); api.save(); }
    if (what !== 'ende') return;
    run = false; api.motor(null);
    if (!api.show) { place = R.enter(board, S, Date.now()); keep(); }
    draw(); info(); if (!api.show) list(true);
    api.finished(tt('Der Wagen ist hin.', 'The car is wrecked.'), (place ? tt(`Platz ${place} deiner Bestenliste · `, `Number ${place} on your leaderboard · `) : '') + tt(`${S.points} Punkte · ${km()} km · ${S.passed} überholt`, `${S.points} points · ${km()} km · ${S.passed} overtaken`));
    if (place === 1 && board.runs.length > 1) api.party();      // neue beste Fahrt
  }
  const km = () => (S.pos / 1000).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let shown = '';
  function info(quick) {
    const now = [S.points, api.top()].join(); if (quick && now === shown) return; shown = now;
    note.hidden = run || over();
    note.textContent = S.status === 'neu' ? tt('Links oder rechts drücken, um loszufahren', 'Press left or right to start') : tt('Pause – links oder rechts drücken', 'Paused – press left or right');
    api.facts([[S.points, tt('Punkte', 'Points')], [Math.max(api.top(), S.points), tt('Rekord', 'Best')]]);
    api.tools([{ id: 'liste', icon: 'i-cup', label: tt('Bestenliste', 'Leaderboard'), run: () => { pause(); list(box.querySelector('.best').hidden); } }, { id: 'pause', icon: run ? 'i-pause' : 'i-play', label: run ? 'Pause' : S.status === 'neu' ? tt('Los', 'Go') : tt('Weiter', 'Resume'), off: over(), run: () => (run ? pause() : go()) }]);
  }

  // ---------------------------------------------------------------- Zeichnen
  function resize() {
    const st = box.parentElement, w = Math.min(st.clientWidth - 20, 1000), h = Math.min(st.clientHeight - 20, 760), nw = Math.round(Math.max(240, Math.min(w, h * 1.7))), nh = Math.round(Math.max(200, Math.min(h, w * 1.9)));
    if (nw === W && nh === H) return;
    W = nw; H = nh;
    const dpr = Math.min(2, (devicePixelRatio || 1) * (api.scale || 1));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Blickhöhe so, dass der eigene Wagen in jedem Format weit unten steht
    f = Math.min(W * .8, H); hz = H * HIGH; camH = H * .4 * BACK / f;
    draw();
  }
  function draw() {
    if (!W) return;
    const zc = S.pos - BACK, sc = scene(S.pos), nx = scene(S.pos + 150), near = Math.max(0, ((S.pos + 150) % R.SCENE) / 150), t = sc === nx ? 0 : Math.min(1, near);
    const top = mix(sc.sky[0], nx.sky[0], t), low = mix(sc.sky[1], nx.sky[1], t), ground = R.height(S, S.pos), shake = bump && !calm.matches ? Math.sin(bump * 70) * bump * 9 : 0;
    g.save(); g.translate(shake, shake / 2);
    const sky = g.createLinearGradient(0, 0, 0, hz * 1.15); sky.addColorStop(0, top); sky.addColorStop(1, low); g.fillStyle = sky; g.fillRect(-12, -12, W + 24, H + 24);
    // Lage der Straßenstücke: Kurven summieren sich in die Ferne, Hügel verschieben die Höhe
    const first = Math.floor((zc + 1.4) / PIECE), count = Math.ceil(R.VIEW / PIECE), pts = [], camX = S.x * HALF * .8; let dx = 0, off = 0;
    for (let k = 0; k <= count; k++) {
      const z = Math.max(zc + 1.4, (first + k) * PIECE), d = z - zc, s = f / d;
      pts.push({ z, d, s, x: W / 2 + (off - camX) * s, y: hz + (camH + ground - R.height(S, z)) * s, w: HALF * s, off });
      dx += R.curve(S, z) * PIECE * .0027; off += dx * PIECE;
    }
    const spread = pts[Math.min(count, 40)], slope = (spread.x - W / 2);
    backdrop(sc, nx, t, slope, Math.min(...pts.map(p => p.y)));
    const byPiece = new Map(); S.things.forEach(o => { if (o.done === 2) return; const k = Math.floor(o.z / PIECE) - first; if (k >= 0 && k < count) byPiece.set(k, [...(byPiece.get(k) || []), o]); });
    for (let k = count - 1; k >= 0; k--) {
      const a = pts[k], b = pts[k + 1], q = scene(a.z), n = first + k, fog = Math.max(0, Math.min(1, (a.d - 130) / (R.VIEW - 130))) ** 1.3, alt = Math.floor(n / 2) & 1, c = x => mix(x, low, fog * .85);
      if (a.y > b.y) {
        g.fillStyle = c(q.land[alt]); g.fillRect(-12, b.y, W + 24, a.y - b.y + .6);
        const quad = (u, v, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a.x + a.w * u, a.y + .6); g.lineTo(a.x + a.w * v, a.y + .6); g.lineTo(b.x + b.w * v, b.y - 1); g.lineTo(b.x + b.w * u, b.y - 1); g.fill(); };
        quad(-1, 1, c(q.road[alt])); quad(-1.13, -.99, c(q.edge[n & 1])); quad(.99, 1.13, c(q.edge[n & 1]));
        if (a.d < 230 && n % 4 < 2) for (const u of [-.34, .34]) quad(u - .014, u + .014, c(q.line));
        const gate = a.z > R.KM / 2 && Math.floor(a.z / R.KM) !== Math.floor((a.z + PIECE) / R.KM);
        if ((n === 8 || gate) && a.d < 260) banner(a, n === 8 ? 'START' : `${Math.round((a.z + PIECE) / R.KM)} km`);
      }
      if (n % 2 === 0 && a.d > 3) roadside(a, q, n, fog);
      for (const o of (byPiece.get(k) || []).sort((u, v) => v.z - u.z)) {
        const e = (o.z / PIECE) - n, s = f / Math.max(1.5, o.z - zc), x = W / 2 + (a.off + (b.off - a.off) * e - camX + o.x * HALF) * s, y = hz + (camH + ground - R.height(S, o.z)) * s;
        g.globalAlpha = 1 - fog * .6; thing(o, x, y, s, q); g.globalAlpha = 1;
      }
    }
    own(sc); g.restore();
    hud();
  }
  // Ferne: Sonne oder Mond und eine Hügelkette, die in Kurven mitwandert
  function backdrop(sc, nx, t, slope, line) {
    const shift = slope * .35 + W * 4, y = line + 3, c = mix(sc.far, nx.far, t);
    if (sc.night) { g.fillStyle = '#dfe6ff'; for (let i = 0; i < 40; i++) g.fillRect((chance(i, 21) * W + shift * .2) % W, chance(i, 22) * y * .8, 1.6, 1.6); g.beginPath(); g.arc(W * .78, y * .3, H * .035, 0, 7); g.fill(); }
    else { const evening = sc === SCENES[2]; g.fillStyle = evening ? '#ffdf9a' : 'rgba(255,250,220,.9)'; g.beginPath(); g.arc(W * (evening ? .5 : .74) - slope * .06, y * (evening ? .82 : .32), H * (evening ? .11 : .045), 0, 7); g.fill(); }
    g.fillStyle = c; g.beginPath(); g.moveTo(-12, y + 4);
    const n = 26; for (let i = 0; i <= n; i++) { const u = i / n * W, w = (u + shift) / W * 6; g.lineTo(u, y - H * (sc === SCENES[1] ? .012 : .035 + .028 * Math.sin(w * 2.1) + .02 * Math.sin(w * 4.7 + 1))); }
    g.lineTo(W + 12, y + 4); g.fill();
    if (sc.night) { g.fillStyle = '#ffd976'; for (let i = 0; i < 46; i++) g.fillRect((chance(i, 23) * W * 1.2 + shift) % (W * 1.02), y - 2 - chance(i, 24) * H * .03, 2, 2); }
  }
  const poly = (...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const box2 = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const disc = (x, y, r, k = 1) => { g.beginPath(); g.ellipse(x, y, r, r * k, 0, 0, 7); g.fill(); };
  function banner(a, text) {
    const s = a.s, w = a.w * 1.3, h = 6.2 * s;
    g.fillStyle = '#39414f'; g.fillRect(a.x - w, a.y - h, .35 * s, h); g.fillRect(a.x + w - .35 * s, a.y - h, .35 * s, h);
    g.fillStyle = '#c4211f'; g.fillRect(a.x - w, a.y - h, 2 * w, 1.7 * s);
    if (s > 3) { g.fillStyle = '#fff'; g.font = `800 ${1.25 * s}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, a.x, a.y - h + .9 * s); }
  }
  function roadside(a, q, n, fog) {
    const bend = R.curve(S, a.z), s = a.s;
    g.globalAlpha = 1 - fog * .75;
    // Pfeiltafeln an der Außenseite enger Kurven
    if (Math.abs(bend) > .55 && n % 4 === 0) {
      const dir = Math.sign(bend), x = a.x - dir * a.w * 1.35, y = a.y, w = 1.8 * s;
      g.fillStyle = '#4a505a'; g.fillRect(x - .06 * s, y - 1.4 * s, .12 * s, 1.4 * s); g.fillStyle = '#f7f7f2'; box2(x - w / 2, y - 2.3 * s, w, 1.2 * s, .1 * s);
      g.strokeStyle = '#c4211f'; g.lineWidth = .26 * s; g.beginPath(); g.moveTo(x - dir * .3 * s, y - 2.1 * s); g.lineTo(x + dir * .2 * s, y - 1.7 * s); g.lineTo(x - dir * .3 * s, y - 1.3 * s); g.stroke();
    } else for (const side of [-1, 1]) {
      const r = chance(n, side + 5); if (r > .5) continue;
      const kind = q.side[Math.floor(chance(n, side + 9) * 4)], out = kind === 'laterne' ? 1.28 : 1.55 + r * 4.4;
      if (kind !== 'laterne' || n % 6 === 0) prop(kind, a.x + side * a.w * out, a.y, s * (.85 + r * .7), side, q);
    }
    g.globalAlpha = 1;
  }
  function prop(kind, x, y, s, side, q) {
    if (x < -9 * s || x > W + 9 * s || s < .7) return;
    if (kind === 'laub') { g.fillStyle = '#6b4a2c'; g.fillRect(x - .25 * s, y - 2.4 * s, .5 * s, 2.4 * s); g.fillStyle = '#2f7d3a'; disc(x, y - 4 * s, 2.1 * s); g.fillStyle = '#429a48'; disc(x - .5 * s, y - 4.5 * s, 1.4 * s); }
    else if (kind === 'busch') { g.fillStyle = q === SCENES[1] ? '#7da04a' : '#3b8a3f'; disc(x, y - .6 * s, 1.3 * s, .65); disc(x + 1.1 * s, y - .45 * s, .9 * s, .6); }
    else if (kind === 'schild') { g.fillStyle = '#4a505a'; g.fillRect(x - .08 * s, y - 2.2 * s, .16 * s, 2.2 * s); g.fillStyle = '#f0b429'; box2(x - 1 * s, y - 3.4 * s, 2 * s, 1.3 * s, .15 * s); }
    else if (kind === 'palme') { g.strokeStyle = '#8c6a3c'; g.lineWidth = .4 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + .3 * s, y - 3 * s, x - side * .9 * s, y - 5 * s); g.stroke(); g.strokeStyle = '#2f8a4a'; g.lineWidth = .5 * s; for (let i = 0; i < 6; i++) { const v = Math.PI * (1.05 + i * .18), hx = x - side * .9 * s, hy = y - 5 * s; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(v) * 1.6 * s, hy + Math.sin(v) * 1.3 * s, hx + Math.cos(v) * 2.6 * s, hy + Math.sin(v) * .5 * s + .7 * s); g.stroke(); } }
    else if (kind === 'schirm') { g.fillStyle = '#f7f7f2'; g.fillRect(x - .06 * s, y - 2.2 * s, .12 * s, 2.2 * s); g.fillStyle = '#e2523f'; g.beginPath(); g.arc(x, y - 1.9 * s, 1.5 * s, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 3.4 * s); g.lineTo(x - .5 * s, y - 1.9 * s); g.lineTo(x + .5 * s, y - 1.9 * s); g.fill(); }
    else if (kind === 'kaktus') { g.fillStyle = '#4c7a45'; box2(x - .4 * s, y - 3.6 * s, .8 * s, 3.6 * s, .4 * s); box2(x - 1.4 * s, y - 2.6 * s, .55 * s, 1.4 * s, .27 * s); box2(x - 1.4 * s, y - 1.6 * s, 1.3 * s, .5 * s, .2 * s); box2(x + .85 * s, y - 3 * s, .55 * s, 1.5 * s, .27 * s); box2(x, y - 2 * s, 1.4 * s, .5 * s, .2 * s); }
    else if (kind === 'fels') { const snow = q === SCENES[4]; g.fillStyle = snow ? '#8794a3' : '#96583a'; poly(x - 1.8 * s, y, x - 1.1 * s, y - 1.5 * s, x + .1 * s, y - 2.1 * s, x + 1.2 * s, y - 1.1 * s, x + 1.8 * s, y); g.fillStyle = snow ? '#f8fbff' : '#b06c46'; poly(x - 1.1 * s, y - 1.5 * s, x + .1 * s, y - 2.1 * s, x + .4 * s, y - 1.3 * s, x - .5 * s, y - 1 * s); }
    else if (kind === 'laterne') { g.strokeStyle = '#6a7186'; g.lineWidth = .2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 6 * s); g.lineTo(x - side * 1.6 * s, y - 6.4 * s); g.stroke(); g.fillStyle = 'rgba(255,226,138,.25)'; disc(x - side * 1.7 * s, y - 6.2 * s, 1.3 * s); g.fillStyle = '#ffe9a6'; disc(x - side * 1.7 * s, y - 6.2 * s, .36 * s); }
    else if (kind === 'haus') { const h = 9 * s, w = 4.4 * s; g.fillStyle = '#2a3050'; g.fillRect(x - w / 2, y - h, w, h); if (s > 1.6) { g.fillStyle = '#ffd976'; for (let i = 0; i < 12; i++) if ((i * 5 + (side > 0 ? 2 : 0)) % 7 < 4) g.fillRect(x - w * .36 + i % 3 * w * .28, y - h * .92 + Math.floor(i / 3) * h * .2, w * .15, h * .1); } }
    else if (kind === 'tanne') { g.fillStyle = '#5a4330'; g.fillRect(x - .22 * s, y - s, .44 * s, s); for (let i = 0; i < 3; i++) { const h = y - (.7 + i * 1.35) * s, w = (1.9 - i * .5) * s; g.fillStyle = '#2f6250'; poly(x - w, h, x, h - 2.2 * s, x + w, h); g.fillStyle = '#f8fbff'; poly(x - w * .42, h - 1.25 * s, x, h - 2.2 * s, x + w * .42, h - 1.25 * s); } }
  }
  function thing(o, x, y, s, q) {
    if (o.kind === 'wagen') return racer(x, y, s * 1.12, PAINT[Math.floor(Math.abs(o.x * 100 + o.speed * 10)) % PAINT.length], 0, q.night);
    if (o.kind === 'fels') return prop('fels', x, y, s * .62, 1, q === SCENES[1] || q === SCENES[0] ? SCENES[2] : q);
    if (o.kind === 'turbo') {      // Pfeile auf der Straße, die nach vorn zeigen
      const w = 1.02 * s; g.fillStyle = 'rgba(20,90,220,.85)'; poly(x - w, y, x - w * .8, y - 1.05 * s * .5, x + w * .8, y - 1.05 * s * .5, x + w, y);
      g.fillStyle = '#ffe14d'; for (const k of [0, 1]) { const b = y - (.06 + k * .22) * s; poly(x - .6 * s, b, x, b - .2 * s, x + .6 * s, b, x + .6 * s, b - .06 * s, x, b - .26 * s, x - .6 * s, b - .06 * s); } return;
    }
    if (o.kind === 'laster') {
      const w = 3.1 * s, h = 3.3 * s; g.fillStyle = 'rgba(0,0,0,.28)'; disc(x, y, w * .58, .16);
      g.fillStyle = '#1c1f26'; box2(x - w * .46, y - .8 * s, w * .24, .8 * s, .1 * s); box2(x + w * .22, y - .8 * s, w * .24, .8 * s, .1 * s);
      g.fillStyle = '#dfe3e8'; box2(x - w / 2, y - h - .4 * s, w, h, .12 * s); g.fillStyle = '#2f74d0'; g.fillRect(x - w / 2, y - h * .62, w, .5 * s); g.fillStyle = '#9aa3ae'; g.fillRect(x - .04 * s, y - h - .3 * s, .08 * s, h * .92);
      g.fillStyle = q.night ? '#ff5a4d' : '#c4211f'; g.fillRect(x - w * .46, y - .75 * s, .4 * s, .24 * s); g.fillRect(x + w * .46 - .4 * s, y - .75 * s, .4 * s, .24 * s);
    } else if (o.kind === 'kegel') { g.fillStyle = 'rgba(0,0,0,.25)'; disc(x, y, .6 * s, .2); g.fillStyle = '#ef6a1f'; box2(x - .5 * s, y - .14 * s, s, .16 * s, .04 * s); poly(x - .34 * s, y - .1 * s, x - .07 * s, y - 1.15 * s, x + .07 * s, y - 1.15 * s, x + .34 * s, y - .1 * s); g.fillStyle = '#fff'; poly(x - .25 * s, y - .45 * s, x - .17 * s, y - .76 * s, x + .17 * s, y - .76 * s, x + .25 * s, y - .45 * s); }
    else if (o.kind === 'reifen') { g.fillStyle = 'rgba(0,0,0,.28)'; disc(x, y, 1.05 * s, .2); for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? '#f2f2ee' : '#c4211f'; box2(x - .9 * s, y - (i + 1) * .42 * s, 1.8 * s, .4 * s, .18 * s); } g.fillStyle = '#22252c'; disc(x, y - 1.27 * s, .62 * s, .2); }
    else if (o.kind === 'oel') { g.fillStyle = '#14161c'; disc(x, y, 1.05 * s, .24); disc(x + .5 * s, y + .06 * s, .6 * s, .24); g.fillStyle = 'rgba(150,170,255,.5)'; disc(x - .3 * s, y - .04 * s, .35 * s, .2); }
    else { const up = y - (1.1 + (calm.matches ? 0 : .12 * Math.sin(S.pos / 6))) * s; g.fillStyle = '#ffd54a'; disc(x, up, .85 * s); g.fillStyle = '#2c6b36'; g.save(); g.translate(x, up); g.rotate(.75); box2(-.13 * s, -.3 * s, .26 * s, .85 * s, .08 * s); disc(0, -.36 * s, .3 * s); g.fillStyle = '#ffd54a'; g.fillRect(-.1 * s, -.72 * s, .2 * s, .36 * s); g.restore(); }
  }
  // Formelwagen von hinten: breite Reifen, Heckflügel, Helm. lean kippt ihn beim Lenken
  function racer(x, y, s, col, lean, night) {
    const dark = mix(col, '#000000', .35);
    g.save(); g.translate(x, y); g.rotate(lean);
    g.fillStyle = 'rgba(0,0,0,.3)'; disc(0, 0, 1.15 * s, .16);
    g.fillStyle = '#17191f'; box2(-1.04 * s, -.72 * s, .5 * s, .72 * s, .12 * s); box2(.54 * s, -.72 * s, .5 * s, .72 * s, .12 * s);
    if (!calm.matches && s > 8) { g.fillStyle = '#343843'; const k = (S.pos * 1.7) % 1 * .24; for (let i = 0; i < 3; i++) { const yy = -(.05 + (k + i * .24) % .66) * s; g.fillRect(-1.02 * s, yy, .46 * s, .035 * s); g.fillRect(.56 * s, yy, .46 * s, .035 * s); } }
    g.fillStyle = dark; box2(-.62 * s, -.5 * s, 1.24 * s, .36 * s, .08 * s);
    g.fillStyle = col; poly(-.46 * s, -.22 * s, -.34 * s, -.86 * s, .34 * s, -.86 * s, .46 * s, -.22 * s);
    g.fillStyle = '#f6f2e8'; disc(0, -.98 * s, .2 * s); g.fillStyle = '#20242c'; g.fillRect(-.17 * s, -1 * s, .34 * s, .1 * s);
    g.fillStyle = dark; g.fillRect(-.92 * s, -1.2 * s, .08 * s, .62 * s); g.fillRect(.84 * s, -1.2 * s, .08 * s, .62 * s);
    g.fillStyle = col; box2(-.92 * s, -1.24 * s, 1.84 * s, .24 * s, .04 * s); g.fillStyle = '#fff'; g.fillRect(-.3 * s, -1.19 * s, .6 * s, .12 * s);
    g.fillStyle = '#17191f'; box2(-.36 * s, -.2 * s, .72 * s, .16 * s, .04 * s); g.fillStyle = night ? '#ff5a4d' : '#d8392f'; box2(-.1 * s, -.44 * s, .2 * s, .13 * s, .03 * s);
    g.restore();
  }
  function own(sc) {
    const s = f / BACK, x = W / 2 + S.x * HALF * .2 * s, y = hz + camH * s, off = Math.abs(S.x) > 1.06 && S.speed > 5;
    if (S.safe && !over() && !S.spin && Math.floor(S.safe * 9) % 2) return;      // kurz unverwundbar: blinkt
    if (sc.night) { const l = g.createLinearGradient(0, y - 2 * s, 0, y - .4 * s * 12); l.addColorStop(0, 'rgba(255,240,180,.26)'); l.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = l; poly(x - .8 * s, y - .8 * s, x - 2.6 * s, hz + 12, x + 2.6 * s, hz + 12, x + .8 * s, y - .8 * s); }
    const wob = calm.matches ? 0 : S.spin > 0 ? Math.sin(S.spin * 16) * .32 : turn * .045 + (off ? Math.sin(S.pos) * .03 : 0);
    if (S.boost > 0 && !calm.matches) for (const k of [-.3, .3]) { const l = (.7 + .5 * Math.abs(Math.sin(S.pos * .9 + k))) * s; g.fillStyle = 'rgba(255,150,40,.75)'; poly(x + (k - .13) * s, y - .3 * s, x + (k + .13) * s, y - .3 * s, x + k * s, y - .3 * s + l * .7); g.fillStyle = '#fff3b0'; poly(x + (k - .06) * s, y - .3 * s, x + (k + .06) * s, y - .3 * s, x + k * s, y - .3 * s + l * .35); }
    racer(x, y + (off && !calm.matches ? Math.sin(S.pos * 1.3) * 2 : 0), s, '#d8241f', wob, sc.night);
    if (S.spin > 0 || off) { g.fillStyle = off && !S.spin ? 'rgba(150,120,70,.45)' : 'rgba(235,238,242,.55)'; for (let i = 0; i < 5; i++) disc(x + (chance(Math.floor(S.pos / 3) + i, 31) - .5) * 2.8 * s, y - chance(Math.floor(S.pos / 3) + i, 32) * .7 * s, (.18 + chance(i, 33) * .25) * s); }
    pops.forEach(p => { g.globalAlpha = 1 - p.t; g.fillStyle = p.gold ? '#ffe14d' : '#fff'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; g.lineJoin = 'round'; g.font = `800 ${Math.round(H * .042)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.strokeText(p.text, x, y - 1.6 * s - p.t * 30); g.fillText(p.text, x, y - 1.6 * s - p.t * 30); g.globalAlpha = 1; });
  }
  // Oben links die übrigen Leben als kleine Wagen, rechts das Tempo; vor dem Start die Ampel
  function hud() {
    const u = Math.max(13, Math.min(20, W * .03));
    for (let i = 0; i < R.LIVES; i++) { g.globalAlpha = i < S.lives ? 1 : .28; racer(u * 1.5 + i * u * 2.5, u * 2.1, u, i < S.lives ? '#d8241f' : '#555b66', 0, false); } g.globalAlpha = 1;
    g.font = `800 ${u * 1.35}px system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.5)'; g.fillStyle = '#fff';
    const text = `${Math.round(S.speed * 3.6)} km/h`; g.strokeText(text, W - u * .7, u * 1.9); g.fillText(text, W - u * .7, u * 1.9);
    // Uhr und Kilometer in der Mitte; nach jedem Kilometer groß die Zwischenzeit mit dem Unterschied zur Bestzeit
    const write = (t, x, y, size, col = '#fff', al = 'center') => { g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = al; g.lineWidth = Math.max(3, size * .2); g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    write(clock(S.time), W / 2, u * 1.9, u * 1.35); write(`${(S.pos / 1000).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`, W - u * .7, u * 3.4, u * .95, '#fff', 'right');
    // Neben der Uhr der Abstand zur Bestzeit an genau dieser Stelle: grün = schneller, rot = langsamer
    if (Math.floor(S.time * 4) !== leadAt) { leadAt = Math.floor(S.time * 4); lead = S.pos ? R.gap(ghost, S) : null; }
    if (lead !== null) { const v = Math.round(lead * 10) / 10; write((v < 0 ? '–' : v > 0 ? '+' : '±') + Math.abs(v).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), W / 2 + u * 2.7, u * 1.9, u * .95, v < 0 ? '#7dff9a' : v > 0 ? '#ffb3a8' : '#fff', 'left'); }
    // Links unter den Wagen die Punkte: Sie zählen sichtbar hoch, blitzen bei Extrapunkten auf und bleiben golden, sobald der Rekord fällt
    const best = api.top(), beat = best > 0 && S.points > best, size = u * 1.75 * (calm.matches ? 1 : 1 + glow * .4), count = String(over() || calm.matches ? S.points : Math.floor(tally));
    write(count, u * .8, u * 4.4, size, beat || glow > 0 ? '#ffe14d' : '#fff', 'left'); const wide = g.measureText(count).width; write(beat ? tt('Rekord!', 'Record!') : tt('Punkte', 'points'), u * 1.2 + wide, u * 4.4, u * .85, beat ? '#ffe14d' : '#fff', 'left');
    if (S.boost > 0) { const w = u * 5; g.fillStyle = 'rgba(0,0,0,.45)'; box2(W / 2 - w / 2, u * 2.5, w, u * .5, u * .25); g.fillStyle = '#ffe14d'; box2(W / 2 - w / 2, u * 2.5, Math.max(u * .5, w * Math.min(1, S.boost / 3)), u * .5, u * .25); }
    if (flash) { g.globalAlpha = Math.min(1, (3.2 - flash.t) * 2, flash.t * 6); const y = H * .2, z = Math.min(34, W * .075); write(`${flash.km} km  ·  ${clock(flash.time)}`, W / 2, y, z); if (flash.d !== null) write(`${flash.d < 0 ? '–' : '+'}${Math.abs(flash.d).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s` + (flash.d < 0 ? tt('  Bestzeit!', '  Best time!') : ''), W / 2, y + z * 1.05, z * .72, flash.d < 0 ? '#7dff9a' : '#ffb3a8'); else if (!api.show) write(tt('Erste Zeit auf dieser Strecke', 'First time at this distance'), W / 2, y + z, z * .55); g.globalAlpha = 1; }
    if (!start0) return;
    const all = S.pos ? 1 : LIGHTS, on = all - Math.max(0, lamp), r = Math.min(26, W * .05), x0 = W / 2 - (all - 1) * r * 1.4, y = H * .24;
    g.fillStyle = 'rgba(18,20,26,.88)'; box2(x0 - r * 1.6, y - r * 1.5, (all - 1) * r * 2.8 + r * 3.2, r * 3, r * .6);
    for (let i = 0; i < all; i++) { g.fillStyle = i < on ? '#ff3b30' : '#43272a'; disc(x0 + i * r * 2.8, y, r); }
  }

  const DIR = { arrowleft: -1, a: -1, arrowright: 1, d: 1 };
  let keys = [];
  function key(e) {
    const k = e.key.toLowerCase();
    if (DIR[k]) { if (!e.repeat) { keys = [...keys.filter(q => q !== k), k]; drive(DIR[k]); go(); } return true; }
    if (k === 'arrowup' || k === 'arrowdown') return true;
    const on = document.activeElement;
    if ((k === ' ' && !(on && on.closest('button, select'))) || k === 'p') { if (run) pause(); else go(); return true; }
    return false;
  }
  function release(e) { const k = e.key.toLowerCase(); if (!DIR[k]) return; keys = keys.filter(q => q !== k); drive(keys.length ? DIR[keys[keys.length - 1]] : held.length ? held[held.length - 1].dir : 0); }
  const halt = () => { keys = []; pause(); };

  return {
    id: 'rennen', name: tt('Überholspur', 'Passing Lane'), text: tt('Gas gibt der Wagen von selbst. Du lenkst, überholst und weichst aus.', 'The car keeps its foot down. You steer, overtake and dodge.'),
    levels: [['gemuetlich', tt('Gemütlich', 'Relaxed')], ['flott', tt('Flott', 'Brisk')], ['rasant', tt('Rasant', 'Rapid')]],
    stats: ['played', 'top'],
    help: tt(`
      <p>Der Wagen fährt von selbst und wird immer schneller. Du musst nur <b>lenken</b>: an anderen Wagen vorbei und um alles herum, was auf der Straße liegt.</p>
      <ul><li>Je 100 Meter gibt es einen Punkt, für jedes Überholen ${R.PASS}. Fährst du <b>ganz knapp</b> vorbei, gibt es ${R.PASS + R.CLOSE} und einen kurzen Schub.</li>
      <li>Die blauen Felder mit gelben Pfeilen geben <b>Turbo</b>. Sie liegen gern da, wo es eng ist.</li>
      <li>Nach jedem Kilometer siehst du deine <b>Zwischenzeit</b> und den Abstand zu deiner Bestzeit. Neben der Uhr läuft er ständig mit: grün heißt schneller, rot langsamer. Die <b>Bestenliste</b> (Pokal) merkt sich je Stufe deine zehn besten Fahrten, nur in diesem Browser.</li>
      <li>Nach <b>${R.LIVES} Zusammenstößen</b> ist das Rennen vorbei. Direkt nach einem Treffer blinkt der Wagen und ist kurz geschützt.</li>
      <li><b>Kurven</b> tragen dich nach außen: Lenk dagegen. Neben der Straße wirst du langsam, und dort liegen Felsen.</li>
      <li><b>Öl</b> kostet kein Leben, aber der Wagen dreht sich.</li>
      <li>Das gelbe <b>Werkzeug</b> repariert einen Schaden. Ist nichts kaputt, bringt es Punkte.</li>
      <li>Irgendwo ist immer eine Lücke. Schau weit voraus!</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Finger oder Maus:</b> linke Bildhälfte drücken lenkt nach links, rechte nach rechts</li>
      <li><b>Tastatur:</b> Pfeiltasten oder <kbd>A</kbd> <kbd>D</kbd>, <kbd>Leertaste</kbd> macht Pause</li></ul>
      <p>Wechselst du das Fenster, macht das Spiel von selbst Pause.</p>`, `
      <p>The car drives on its own and keeps getting faster. All you do is <b>steer</b>: past other cars and around everything lying on the road.</p>
      <ul><li>You score one point per 100 metres and ${R.PASS} for every car you overtake. Pass <b>really close</b> and you get ${R.PASS + R.CLOSE} and a short push.</li>
      <li>Blue fields with yellow arrows give you <b>turbo</b>. They like to lie where it is tight.</li>
      <li>After every kilometre you see your <b>split time</b> and the gap to your best. Next to the clock it keeps running: green means faster, red slower. The <b>leaderboard</b> (cup) keeps your ten best runs per level, only in this browser.</li>
      <li>After <b>${R.LIVES} crashes</b> the race is over. Right after a hit the car flashes and is safe for a moment.</li>
      <li><b>Bends</b> carry you outwards, so steer against them. Off the road you slow down, and there are rocks.</li>
      <li><b>Oil</b> doesn't cost a life, but it makes the car spin.</li>
      <li>The yellow <b>tool</b> repairs one crash. If nothing is broken, it scores points.</li>
      <li>There is always a gap somewhere. Look far ahead!</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Touch or mouse:</b> press the left half of the picture to steer left, the right half to steer right</li>
      <li><b>Keyboard:</b> arrow keys or <kbd>A</kbd> <kbd>D</kbd>, <kbd>Space</kbd> to pause</li></ul>
      <p>If you switch windows, the game pauses by itself.</p>`),
    preview() {
      const car = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="25" ry="4" fill="#000" opacity=".3"/><path d="M-23-16h11V0h-11zM12-16h11V0H12z" fill="#17191f"/><path d="M-10-4-8-19H8L10-4z" fill="${c}"/><circle cy="-21.5" r="4.5" fill="#f6f2e8"/><rect x="-20.5" y="-27.5" width="41" height="5.5" rx="1" fill="${c}"/><rect x="-7" y="-26" width="14" height="2.5" fill="#fff"/></g>`;
      let o = '<rect width="312" height="168" fill="#8fcdf0"/><circle cx="236" cy="28" r="12" fill="#fff6d2"/><path d="M0 74q40-24 84-8t90-12 74 8 64-6v24H0z" fill="#79a9a0"/><rect y="72" width="312" height="96" fill="#74bb52"/>';
      const edge = y => { const t = (y - 72) / 96; return [172 - t * 20 + (1 - t) ** 2 * 34, 5 + t * 118]; };
      for (let k = 0, y = 72; y < 168; k++) { const n = Math.min(168, y + 2.5 + (y - 72) * .22), [a, w] = edge(y), [b, v] = edge(n); o += `<path d="M${a - w * 1.12} ${y}H${a + w * 1.12}L${b + v * 1.12} ${n}H${b - v * 1.12}z" fill="${k % 2 ? '#d63a30' : '#f4f4f0'}"/><path d="M${a - w} ${y}H${a + w}L${b + v} ${n}H${b - v}z" fill="${k % 2 ? '#6d7278' : '#686d73'}"/>`; if (k % 2) for (const u of [-.33, .33]) o += `<path d="M${a + w * (u - .015)} ${y}H${a + w * (u + .015)}L${b + v * (u + .015)} ${n}H${b + v * (u - .015)}z" fill="#f4f4f0"/>`; y = n; }
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}${car(150, 104, .8, '#2f74d0')}${car(212, 120, 1, '#f0b429')}${car(112, 158, 1.9, '#d8241f')}</svg>`;
    },
    picbg: '#74bb52',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key, halt, drive, go,
    idle: () => !run || start0 > 0,
  };
})();
