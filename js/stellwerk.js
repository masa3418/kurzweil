'use strict';
// ---------------------------------------------------------------------------
// Stellwerk – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Gezeichnet wird auf eine Zeichenfläche; Weichen, Signale und die Kuh sind unsichtbare Knöpfe darüber (für Finger und Tastatur).
// Der Gleisplan liegt quer, im Hochformat fahren die Züge von oben nach unten.
// ---------------------------------------------------------------------------
const Stellwerk = (() => {
  const R = StellwerkRegeln, STEP = 1 / 60;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Ziele: Name, Farbe, Schriftfarbe, Zeichen (24 × 24)
  const GOALS = [
    { name: tt('Hafen', 'Harbour'), col: '#1f7fc4', ink: '#fff', d: 'M12 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 8v12M7 11h10M4 14c0 4 4 6 8 6s8-2 8-6' },
    { name: tt('Wald', 'Forest'), col: '#2c8a4b', ink: '#fff', d: 'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5' },
    { name: tt('Markt', 'Market'), col: '#e0a019', ink: '#2b1d00', d: 'M4 9l2-5h12l2 5zM5 9v11h14V9M10 20v-6h4v6' },
    { name: tt('Berge', 'Mountains'), col: '#8b56c2', ink: '#fff', d: 'M2 19l7-12 4 7 2-3 7 8zM7 11l2 2 2-2' },
    { name: tt('See', 'Lake'), col: '#d9486e', ink: '#fff', d: 'M3 9q3-3 6 0t6 0 6 0M3 14q3-3 6 0t6 0 6 0M3 19q3-3 6 0t6 0 6 0' },
  ];
  // Dienstwoche: Tage und ihre Besonderheiten
  const DAYS = tt('Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag', 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday').split(' ');
  const TWIST = [
    [tt('Ruhiger Anfang', 'A gentle start'), tt('Stell die Weichen, damit jeder Zug zu seiner Farbe findet.', 'Set the points so that every train finds its colour.')],
    [tt('Nebel', 'Fog'), tt('Wohin ein Zug will, siehst du erst, wenn er aus dem Nebel kommt.', 'You only see where a train is going once it leaves the fog.')],
    [tt('Markttag', 'Market day'), tt('Jeder zweite Zug will zum Markt. Rote Signale halten Züge auf.', 'Every other train is heading for the market. Red signals hold trains back.')],
    [tt('Rost', 'Rust'), tt('Immer wieder klemmt eine Weiche. Tipp sie dreimal an, bis sie nachgibt.', 'Now and then a set of points jams. Tap it three times until it gives way.')],
    [tt('Feierabendverkehr', 'Rush hour'), tt('Von 16 bis 19 Uhr kommen die Züge besonders dicht.', 'Between 4 and 7 pm the trains come thick and fast.')],
    [tt('Offenes Gatter', 'The open gate'), tt('Der Bauer hat das Gatter offen gelassen: Heute laufen viele Kühe herum.', 'The farmer left the gate open: lots of cows are about today.')],
    [tt('Der große Sonntag', 'The big Sunday'), tt('Klemmende Weichen, Kühe und Feierabendverkehr, alles an einem Tag.', 'Jammed points, cows and rush hour, all in one day.')],
  ];
  const ICON = GOALS.map(q => new Path2D(q.d));
  let S, api, box, cv, g, pads = [], cowPad, lab, W = 0, H = 0, u = 1, ox = 0, oy = 0, dpr = 1, tall = false, run = false, frame = 0, last = 0, sum = 0, pops = [], boom = null, base = null, note = null, said = {}, braked = new Set(), rolls = new Set(), squeal = -9;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft', P = () => R.plan(S), fog = T => !R.known(S, T);
  const FX = 16, FY = 9, at = (x, y) => (tall ? [ox + (FY - y) * u, oy + x * u] : [ox + x * u, oy + y * u]);      // Plan → Bild

  function start(stage, a, state) {
    stop();
    S = state; api = a; said = {}; build(stage);
  }
  function build(stage) {
    W = 0; sum = 0; pops = []; boom = null; base = null; shown = ''; braked = new Set(); rolls = new Set(); squeal = -9;
    box = document.createElement('div'); box.className = 'sw'; const p = P();
    box.innerHTML = `<canvas role="img" aria-label="${tt('Gleisplan', 'Track plan')}"></canvas>${p.switches.map((_, k) => `<button class="pad w" data-w="${k}"></button>`).join('')}${p.sig.map((_, k) => `<button class="pad s" data-g="${k}"></button>`).join('')}<button class="pad cow" hidden aria-label="${tt('Kuh verscheuchen', 'Shoo the cow')}"></button><div class="note"></div>`;
    cv = box.querySelector('canvas'); g = cv.getContext('2d'); note = box.querySelector('.note'); cowPad = box.querySelector('.cow');
    pads = [...box.querySelectorAll('.w, .s')];
    pads.forEach(b => { b.onpointerdown = e => { if (!e.button) { e.preventDefault(); hit(b); } }; b.onclick = e => { if (e.detail === 0) hit(b); }; });      // detail 0: Tastatur oder Skript
    cowPad.onpointerdown = e => { e.preventDefault(); shoo(); }; cowPad.onclick = e => { if (e.detail === 0) shoo(); };
    note.onclick = e => { if (e.target.closest('button')) go(); };
    stage.replaceChildren(box); resize(); info();
  }
  function stop() { if (run) api.motor(null); run = false; cancelAnimationFrame(frame); }
  function go() {
    if (run || over()) return; cancelAnimationFrame(frame); if (S.rest) { R.morning(S); build(box.parentElement); api.sound('pfiff'); api.save(); }
    if (S.status === 'neu') { S.status = 'laeuft'; api.started(); api.sound('pfiff'); } run = true; last = performance.now(); sum = 0; info(); frame = requestAnimationFrame(loop);
  }
  function pause() { if (!run) return; run = false; cancelAnimationFrame(frame); api.motor(null); rolls.clear(); api.save(); info(); draw(); }
  function hit(b) {
    if (over() || S.rest) return; go();
    if (b.dataset.w !== undefined) { const k = +b.dataset.w, did = R.flip(S, k); if (did === 'klemmt') { api.sound('weiche'); const [x, y] = P().node[P().switches[k]]; pops = pops.filter(q => !q.jam); pop(x, y, S.jam.left > 1 ? tt(`Klemmt! Noch ${S.jam.left}-mal`, `Jammed! ${S.jam.left} more`) : tt('Klemmt! Noch einmal', 'Jammed! Once more'), '#ffd0a0'); pops[pops.length - 1].jam = true; } else if (did) api.sound('weiche'); else { api.sound('falsch'); const [x, y] = P().node[P().switches[+b.dataset.w]]; pop(x, y, tt('Besetzt!', 'Occupied!'), '#ffe08a'); } }
    else if (R.signal(S, +b.dataset.g)) api.sound('signal');
    labels(); draw();
  }
  function shoo() { if (over() || S.rest) return; go(); if (R.shoo(S)) { api.sound('muh'); draw(); } }
  const pop = (x, y, text, col) => pops.push({ t: 0, x, y, text, col });

  function loop(now) {
    if (!run) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; sum += dt;
    while (sum >= STEP && run) { sum -= STEP; R.step(S, STEP).forEach(happen); }
    pops = pops.filter(q => (q.t += dt) < 1.5); if (boom && (boom.t += dt) > 1.4) boom = null;
    if (run) noises(); draw(); if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) info(true);
    if (run || boom || pops.length) frame = requestAnimationFrame(run ? loop : rest);
  }
  // Jede Zugart hat ihr Fahrgeräusch, solange eine davon rollt: Güterzüge schwer und langsam, Eilzüge schnell. Wer vor Signal oder Kuh hält, bremst hörbar
  function noises() {
    for (const kind of Object.keys(R.KINDS)) { const v = Math.max(0, ...S.trains.filter(T => T.kind === kind).map(T => T.v / R.KINDS[kind].speed)); if (v > .08) { rolls.add(kind); api.motor(Math.min(1, v), kind); } else if (rolls.delete(kind)) api.motor(null, kind); }
    for (const T of S.trains) { const full = R.KINDS[T.kind].speed; if (T.v > full * .9) braked.delete(T.id); else if (T.v < full * .55 && T.pos > .8 && !braked.has(T.id)) { braked.add(T.id); if (S.clock - squeal > 1.2) { squeal = S.clock; api.sound('bremse'); } } }
  }
  // Nach dem Ende noch ausklingen lassen
  function rest(now) { const dt = Math.min(.1, (now - last) / 1000); last = now; pops = pops.filter(q => (q.t += dt) < 1.5); if (boom && (boom.t += dt) > 1.4) boom = null; draw(); if (boom || pops.length) frame = requestAnimationFrame(rest); }
  function happen(what) {
    const L = S.last;
    if (what === 'kommt') { const q = [...S.trains, ...S.queue.flat()].reduce((a, b) => (a.id > b.id ? a : b)); if (q.kind !== 'regio' && !said[q.kind]) { said[q.kind] = true; api.toast(q.kind === 'eil' ? tt('Ein Eilzug: schneller und ungeduldiger.', 'An express: faster and less patient.') : tt('Ein Güterzug: lang und langsam.', 'A freight train: long and slow.')); } return; }
    if (what === 'an') { api.sound('gong'); pop(...L.at, `+${L.got}`, L.got > 15 ? '#ffe14d' : '#fff'); }
    else if (what === 'spaet') { api.sound('gong'); pop(...L.at, tt(`Verspätet +${L.got}`, `Late +${L.got}`), '#ffd0a0'); }
    else if (what === 'falsch') { api.sound('falsch'); pop(...L.at, tt(`Falsch! Ziel war: ${GOALS[L.to].name}`, `Wrong! It wanted: ${GOALS[L.to].name}`), '#ffb3a8'); }
    else if (what === 'rumms') { api.sound('rumms'); boom = { t: 0, x: L.at[0], y: L.at[1] }; pop(...L.at, tt('Rumms! Zwei Beschwerden', 'Crash! Two complaints'), '#ffb3a8'); }
    else if (what === 'stau') { api.sound('falsch'); api.toast(tt('Stau vor der Einfahrt: ein Zug wurde umgeleitet.', 'Jam at the entrance: a train was diverted.')); }
    else if (what === 'kuh') { api.sound('muh'); if (!said.kuh) { said.kuh = true; api.toast(tt('Eine Kuh auf dem Gleis! Tipp sie an.', 'A cow on the line! Tap it.')); } }
    else if (what === 'klemmt') { api.sound('signal'); if (!said.jam) { said.jam = true; api.toast(tt('Eine Weiche klemmt! Tipp sie dreimal an.', 'A set of points is jammed! Tap it three times.')); } }
    if (what === 'tag') { run = false; api.motor(null); rolls.clear(); api.sound('pfiff'); draw(); api.save(); }
    if (what === 'ende') {
      run = false; api.motor(null); draw(); info(); const good = S.status === 'gewonnen', text = tt(`${S.points} Punkte · ${S.right} Züge am Ziel`, `${S.points} points · ${S.right} trains delivered`);
      const day = R.today(S) && DAYS[S.day];
      if (day) { if (good) api.party(); api.finished(good ? tt('Dienstwoche geschafft!', 'You made it through the week!') : tt(`Zu viele Beschwerden am ${day}.`, `Too many complaints on ${day}.`), text, good); }
      else api.finished(good ? tt('Feierabend! Schicht geschafft.', 'End of shift! Well done.') : tt('Zu viele Beschwerden.', 'Too many complaints.'), text, good);
      if (good) Feier.run(() => Feier.works(box, ['#ffd54a', '#ff6b57', '#7ee0ff', '#fff', '#8dff9e'], 12));
    } else if (what !== 'tag') api.save();
    info();
  }
  // Dienstplan der Woche: was geschafft ist, was heute kommt und womit zu rechnen ist
  function diary() {
    const next = S.day + (S.rest ? 1 : 0), [name, text] = TWIST[next], lives = S.rest ? Math.min(R.LIVES, S.lives + R.REST) : S.lives, begun = !S.rest && S.clock > 0;
    return `${S.rest ? `<strong>${tt(`${DAYS[S.day]} geschafft!`, `${DAYS[S.day]} done!`)}</strong>` : ''}<div class="week" role="img" aria-label="${tt(`Tag ${next + 1} von 7`, `Day ${next + 1} of 7`)}">${DAYS.map((d, i) => `<i class="${i < next ? 'done' : i === next ? 'now' : ''}">${d.slice(0, tt(2, 3))}</i>`).join('')}</div><b>${DAYS[next]}: ${name}</b><span>${text}</span>${S.rest ? `<span class="calm">${tt(`Geduld ${lives} von ${R.LIVES}`, `Patience ${lives} of ${R.LIVES}`)}${lives > S.lives ? tt(' (+1 über Nacht)', ' (+1 overnight)') : ''}</span>` : ''}<button class="primary">${begun ? tt('Weiter', 'Resume') : tt(`${DAYS[next]} beginnen`, `Start ${DAYS[next]}`)}</button>`;
  }
  const time = () => { const h = R.hour(S); return `${Math.floor(h)}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`; };
  let shown = '';
  function info(quick) {
    note.hidden = run || over(); if (quick && run && [time(), S.points, S.lives, run, over()].join() === shown) return; note.innerHTML = R.today(S) ? diary() : `<button class="primary">${S.status === 'neu' ? tt('Schicht beginnen', 'Start the shift') : tt('Weiter', 'Resume')}</button><span>${tt('Stell die Weichen, damit jeder Zug zu seiner Farbe findet.', 'Set the points so that every train finds its colour.')}${P().merges.length ? ' ' + tt('Rote Signale halten Züge auf.', 'Red signals hold trains back.') : ''}</span>`;
    const now = [time(), S.points, S.lives, run, over()].join(); if (quick && now === shown) return; shown = now;
    api.facts([[time(), R.today(S) ? DAYS[S.day] : tt('Uhr', 'Clock')], [S.points, tt('Punkte', 'Points')], [`${S.lives}/${R.LIVES}`, tt('Geduld', 'Patience')]]);
    api.tools([{ id: 'pause', icon: run ? 'i-pause' : 'i-play', label: run ? 'Pause' : S.status === 'neu' ? tt('Los', 'Go') : tt('Weiter', 'Resume'), off: over(), run: () => (run ? pause() : go()) }]);
    labels();
  }
  function labels() {
    const p = P();
    pads.forEach(b => { if (b.dataset.w !== undefined) { const k = +b.dataset.w, e = p.edge[p.outOf(p.switches[k])[S.set[k]]], to = p.out.indexOf(e.b); b.setAttribute('aria-label', tt(`Weiche ${k + 1}, ${to >= 0 ? 'nach ' + GOALS[to].name : S.set[k] ? 'abzweigend' : 'geradeaus'}`, `Points ${k + 1}, ${to >= 0 ? 'to ' + GOALS[to].name : S.set[k] ? 'diverging' : 'straight'}`)); } else { const k = +b.dataset.g; b.setAttribute('aria-label', tt(`Signal ${k + 1}, ${S.stop[k] ? 'rot' : 'grün'}`, `Signal ${k + 1}, ${S.stop[k] ? 'red' : 'green'}`)); b.setAttribute('aria-pressed', !!S.stop[k]); } });
  }

  // ---------------------------------------------------------------- Zeichnen
  function sigAt(k) { const p = P(), i = p.sig[k], e = p.edge[i], [x, y, a] = R.spot(e, e.len - R.POST), other = p.into(e.b).find(j => j !== i), side = other === undefined ? 1 : (q => (Math.sin(a) * (q[0] - x) - Math.cos(a) * (q[1] - y) > 0 ? -1 : 1))(R.spot(p.edge[other], p.edge[other].len - R.POST)); return [x, y, a, side]; }
  function resize() {
    const st = box.parentElement, w = st.clientWidth - 20, h = st.clientHeight - 20; if (w < 50 || h < 50) return;
    tall = w < h; const nw = Math.round(Math.min(w, tall ? h * .74 : 1180)), nh = Math.round(Math.min(h, tall ? 1000 : w * .66)); if (nw === W && nh === H) return;
    W = nw; H = nh; const mx = tall ? 26 : 30, my = tall ? 40 : 26; u = tall ? Math.min((W - 2 * mx) / FY, (H - 2 * my - 26) / FX) : Math.min((W - mx - 124) / FX, (H - 2 * my) / FY);
    ox = tall ? (W - FY * u) / 2 : mx; oy = tall ? my - 8 : (H - FY * u) / 2; dpr = Math.min(2, (devicePixelRatio || 1) * (api.scale || 1));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; box.style.width = W + 'px'; box.style.height = H + 'px'; base = null;
    const p = P(), size = Math.max(44, Math.min(64, u * 1.35)), put = (b, x, y, s) => { const [px, py] = at(x, y); b.style.cssText = `left:${px - s / 2}px;top:${py - s / 2}px;width:${s}px;height:${s}px`; };
    pads.forEach(b => { if (b.dataset.w !== undefined) put(b, ...p.node[p.switches[+b.dataset.w]], size); else { const [x, y, a, s] = sigAt(+b.dataset.g); put(b, x + Math.sin(a) * .55 * s, y - Math.cos(a) * .55 * s, Math.max(40, size * .86)); } });
    draw();
  }
  const rnd = n => makeRand(n * 6113 + 17)();
  const trace = (q, pts) => { q.beginPath(); pts.forEach((p, i) => { const [x, y] = at(...p); if (!i || i === pts.length - 1) return i ? q.lineTo(x, y) : q.moveTo(x, y); const [nx, ny] = at(...pts[i + 1]); q.arcTo(x, y, nx, ny, u * .5); }); };
  // Landschaft und Gleise, einmal je Größe
  function ground() {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'), p = P(); q.scale(dpr, dpr);
    q.fillStyle = '#8fb873'; q.fillRect(0, 0, W, H);
    const clear = (x, y) => p.edge.every(e => e.pts.slice(1).every((b, i) => { const a = e.pts[i], [ax, ay] = at(...a), [bx, by] = at(...b), dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) > u * .85; }));
    for (let i = 0; i < 26; i++) { const x = rnd(i) * W, y = rnd(i + 99) * H, r = u * (.8 + rnd(i + 5) * 1.6); q.fillStyle = ['#86b069', '#9ac27e', '#a5c777', '#d9cf82'][i % 4]; q.save(); q.translate(x, y); q.rotate(rnd(i + 31) - .5); q.beginPath(); q.roundRect(-r, -r * .6, r * 2, r * 1.2, u * .15); q.fill(); if (i % 4 === 3) { q.strokeStyle = 'rgba(150,130,50,.35)'; q.lineWidth = 1.5; for (let k = -r * .45; k < r * .5; k += u * .22) { q.beginPath(); q.moveTo(-r * .9, k); q.lineTo(r * .9, k); q.stroke(); } } q.restore(); }
    for (let i = 0; i < 90; i++) {
      const x = rnd(i + 200) * W, y = rnd(i + 300) * H; if (!clear(x, y)) continue; const r = u * (.2 + rnd(i + 400) * .16);
      if (i % 11 === 0) { q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(x - r * 1.2, y - r * .6, r * 3, r * 2.2); q.fillStyle = '#f0e4cf'; q.fillRect(x - r * 1.4, y - r, r * 2.8, r * 2); q.fillStyle = '#b8503a'; q.beginPath(); q.moveTo(x - r * 1.7, y - r * .3); q.lineTo(x - r * 1.1, y - r * 1.7); q.lineTo(x + r * 1.1, y - r * 1.7); q.lineTo(x + r * 1.7, y - r * .3); q.fill(); (c.homes = c.homes || []).push([x - r * .7, y + r * .1, r * .5], [x + r * .3, y + r * .1, r * .5]); q.fillStyle = '#5c7f96'; q.fillRect(x - r * .7, y + r * .1, r * .5, r * .5); q.fillRect(x + r * .3, y + r * .1, r * .5, r * .5); }
      else { q.fillStyle = 'rgba(0,0,0,.18)'; q.beginPath(); q.arc(x + r * .4, y + r * .4, r, 0, 7); q.fill(); q.fillStyle = '#3f7d3f'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.fillStyle = '#5a9a52'; q.beginPath(); q.arc(x - r * .25, y - r * .3, r * .6, 0, 7); q.fill(); }
    }
    q.lineCap = 'butt'; q.lineJoin = 'round';
    for (const [w, col, dash] of [[.62, '#b9a98a'], [.44, '#6b4f37', [.09, .17]]]) for (const e of p.edge) { trace(q, e.pts); q.strokeStyle = col; q.lineWidth = u * w; q.setLineDash(dash ? dash.map(d => d * u) : []); q.stroke(); }
    q.setLineDash([]); for (const [w, col] of [[.3, '#5d6670'], [.17, '#6b4f37']]) for (const e of p.edge) { trace(q, e.pts); q.strokeStyle = col; q.lineWidth = u * w; q.stroke(); }
    return c;
  }
  const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // Tageslicht: früh rosig, mittags klar, abends golden, nachts blau
  function light() { const h = R.hour(S), T = [[6, [255, 170, 120, .26]], [8.5, [255, 240, 210, .04]], [16, [255, 240, 210, .04]], [19, [255, 140, 60, .26]], [20.5, [40, 40, 110, .42]], [22, [18, 24, 78, .46]]]; let i = 0; while (i < T.length - 2 && h > T[i + 1][0]) i++; return mixed(T[i][1], T[i + 1][1], Math.max(0, Math.min(1, (h - T[i][0]) / (T[i + 1][0] - T[i][0])))); }
  function badge(x, y, r, k, ring) {
    if (k === null) { g.fillStyle = ring; g.beginPath(); g.arc(x, y, r + 2.5, 0, 7); g.fill(); g.fillStyle = '#6d7880'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${r * 1.5}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + r * .08); return; }
    g.fillStyle = ring || 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x, y, r + 2.5, 0, 7); g.fill(); g.fillStyle = GOALS[k].col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); const s = r / 14.5; g.save(); g.translate(x - 12 * s, y - 12.3 * s); g.scale(s, s); g.strokeStyle = GOALS[k].ink; g.lineWidth = 2.3; g.lineCap = g.lineJoin = 'round'; g.stroke(ICON[k]); g.restore(); }
  function draw() {
    if (!W) return; const p = P(), id = [W, H, dpr, S.level, S.day, tall].join(); if (!base || base.id !== id) { base = ground(); base.id = id; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineJoin = 'round';
    // Gestellter Weg: hell; die andere Seite der Weiche bleibt grau und hat eine Lücke
    p.switches.forEach((n, k) => { const [a, b] = p.outOf(n), on = p.edge[S.set[k] ? b : a], off = p.edge[S.set[k] ? a : b], piece = (e, x, y) => { const pts = [R.spot(e, x)]; for (let d = x + .2; d < y; d += .2) pts.push(R.spot(e, d)); pts.push(R.spot(e, y)); g.beginPath(); pts.forEach(q => g.lineTo(...at(q[0], q[1]))); }; g.lineCap = 'round'; piece(off, .3, 1.05); g.strokeStyle = 'rgba(70,45,30,.75)'; g.lineWidth = u * .36; g.stroke(); piece(on, 0, 1.75); g.strokeStyle = '#22303a'; g.lineWidth = u * .42; g.stroke(); g.strokeStyle = '#ffe14d'; g.lineWidth = u * .2; g.stroke(); });
    if (S.cow) cow();
    const list = [...S.trains].sort((a, b) => a.pos - b.pos); list.forEach(train);
    const [r, gg, b, a] = light(); g.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},${a.toFixed(3)})`; g.fillRect(0, 0, W, H);
    const night = Math.max(0, Math.min(1, (R.hour(S) - 18.8) / 1.5)); if (night) { (base.homes || []).forEach(([x, y, s]) => { g.fillStyle = `rgba(255,214,110,${night})`; g.fillRect(x, y, s, s); }); g.globalCompositeOperation = 'lighter'; list.forEach(T => { const [x, y, d] = R.along(S, T, .1), [px, py] = at(x, y), [qx, qy] = at(x + Math.cos(d) * 1.5, y + Math.sin(d) * 1.5), v = g.createRadialGradient(px, py, 0, (px + qx) / 2, (py + qy) / 2, u * 1.25); v.addColorStop(0, `rgba(255,230,150,${.6 * night})`); v.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = v; g.beginPath(); g.arc((px + qx) / 2, (py + qy) / 2, u * 1.25, 0, 7); g.fill(); }); g.globalCompositeOperation = 'source-over'; }
    if (R.has(S, 'nebel')) mist();
    // Ab hier immer gut sichtbar, auch nachts: Weichen, Signale, Ziele, Zugschilder
    p.switches.forEach((n, k) => { const [x, y] = at(...p.node[n]), lock = R.locked(S, k), jam = S.jam && S.jam.k === k, e = p.edge[p.outOf(n)[S.set[k]]], q = R.spot(e, .9), [tx, ty] = at(q[0], q[1]), an = Math.atan2(ty - y, tx - x), rr = Math.max(13, u * .36); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 1.5, y + 2, rr + 1, 0, 7); g.fill(); g.fillStyle = lock ? '#c9c2b4' : jam ? '#ffb27a' : '#fff'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.strokeStyle = jam ? '#a33a10' : '#22303a'; g.lineWidth = jam ? 3.5 : 2.5; g.stroke(); if (jam) for (let i = 0; i < 3; i++) { g.strokeStyle = i < S.jam.left ? '#a33a10' : 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, rr + 6, -1.571 + i * 2.094 + .16, -1.571 + (i + 1) * 2.094 - .16); g.stroke(); } g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = lock ? '#857c6c' : '#b85c00'; g.beginPath(); g.moveTo(rr * .68, 0); g.lineTo(-rr * .25, -rr * .55); g.lineTo(-rr * .05, 0); g.lineTo(-rr * .25, rr * .55); g.fill(); g.restore(); });
    p.sig.forEach((_, k) => { const [x, y, d, s] = sigAt(k), [sx, sy] = at(x, y), [px, py] = at(x + Math.sin(d) * .55 * s, y - Math.cos(d) * .55 * s), rr = Math.max(9, u * .2); g.strokeStyle = S.stop[k] ? '#ff3b30' : 'rgba(30,40,46,.6)'; g.lineWidth = S.stop[k] ? 5 : 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke(); g.fillStyle = '#1c242a'; g.beginPath(); g.roundRect(px - rr * 1.15, py - rr * 1.95, rr * 2.3, rr * 3.9, rr * .7); g.fill(); [['#ff3b30', '#4a2422', S.stop[k], -1], ['#3ddc6b', '#1f3d2a', !S.stop[k], 1]].forEach(([on, off, lit, s]) => { if (lit) { g.fillStyle = on + '55'; g.beginPath(); g.arc(px, py + s * rr * .88, rr * 1.35, 0, 7); g.fill(); } g.fillStyle = lit ? on : off; g.beginPath(); g.arc(px, py + s * rr * .88, rr * .72, 0, 7); g.fill(); }); });
    list.forEach(T => { const [x, y] = R.along(S, T, .55), [px, py] = at(x, y), wait = R.KINDS[T.kind].wait, hot = T.age > wait * .75; badge(px, py, Math.max(11, u * .3), fog(T) ? null : T.to, hot ? (T.age > wait ? '#ff3b30' : '#ffb020') : '#fff'); });
    p.out.forEach((n, k) => { const [x, y] = at(...p.node[n]), rr = Math.max(14, u * .42), [bx, by] = tall ? [x, y + rr + 2] : [x + rr + 2, y]; badge(bx, by, rr, k, '#fff'); g.font = `750 ${tall ? Math.max(10.5, Math.min(14, u * .29)) : Math.max(12, Math.min(15, u * .32))}px system-ui, sans-serif`; g.textBaseline = 'middle'; const text = GOALS[k].name, tx = tall ? bx : bx + rr + 6, ty = tall ? by + rr + 11 : by; g.textAlign = tall ? 'center' : 'left'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(20,30,24,.75)'; g.strokeText(text, tx, ty); g.fillStyle = '#fff'; g.fillText(text, tx, ty); });
    // Wartende vor der Einfahrt
    S.queue.forEach((q, i) => q.forEach((T, k) => { const [x, y] = at(...p.node[p.in[i]]), d = 15 + k * 24; badge(tall ? x + (k + 1) * 26 : x + 2, tall ? y - 8 : y - 20 - d + 8, 9, fog(T) ? null : T.to, '#ffb020'); }));
    if (S.cow) { const e = p.edge[S.cow.edge], [x, y] = R.spot(e, S.cow.at), [px, py] = at(x, y), s = Math.max(48, u * 1.3); cowPad.hidden = false; cowPad.style.cssText = `left:${px - s / 2}px;top:${py - s / 2}px;width:${s}px;height:${s}px`; } else cowPad.hidden = true;
    if (boom) { const [x, y] = at(boom.x, boom.y), k = Math.min(1, boom.t / .5); for (let i = 0; i < 9; i++) { const v = i * .7 + 1, d = u * (.3 + k * 1.1) * (.5 + rnd(i) * .7); g.fillStyle = `rgba(${i % 3 ? '235,238,242' : '255,190,90'},${(.85 * Math.max(0, 1 - boom.t / 1.4)).toFixed(2)})`; g.beginPath(); g.arc(x + Math.cos(v) * d, y + Math.sin(v) * d, u * (.25 + rnd(i + 7) * .3) * (1 + k * .6), 0, 7); g.fill(); } }
    pops.forEach(q => { const [x, y] = at(q.x, q.y), size = Math.max(14, Math.min(20, u * .42)); g.globalAlpha = Math.min(1, (1.5 - q.t) * 2.5); g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const half = g.measureText(q.text).width / 2 + 6, tx = Math.max(half, Math.min(W - half, x)), ty = Math.max(14, y - u * .75 - (calm.matches ? 0 : q.t * 22)); g.lineWidth = 4; g.strokeStyle = 'rgba(20,26,30,.8)'; g.strokeText(q.text, tx, ty); g.fillStyle = q.col; g.fillText(q.text, tx, ty); g.globalAlpha = 1; });
  }
  // Nebelbank über der Einfahrt, dazu ein leichter Schleier über allem
  function mist() {
    const [x0, y0] = at(0, 4.5), [x1, y1] = at(2.9, 4.5), v = g.createLinearGradient(x0, tall ? y0 : 0, tall ? x0 : x1, tall ? y1 : 0); v.addColorStop(0, 'rgba(226,232,236,.92)'); v.addColorStop(.4, 'rgba(226,232,236,.72)'); v.addColorStop(1, 'rgba(226,232,236,0)');
    g.fillStyle = 'rgba(226,232,236,.16)'; g.fillRect(0, 0, W, H); g.fillStyle = v; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const drift = calm.matches ? 0 : Math.sin(S.clock * .25 + i * 1.7) * .5, [x, y] = at(.1 + rnd(i + 60) * 1.4 + drift, .6 + i * 1.3), r = u * (.8 + rnd(i + 70) * .6), c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(240,244,246,.5)'); c.addColorStop(1, 'rgba(240,244,246,0)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }
  // Zug: Wagen für Wagen auf der Strecke, die Lok vorn
  function train(T) {
    const len = R.cars(T), n = T.kind === 'gueter' ? 5 : T.kind === 'eil' ? 3 : 2, gap = .07, one = (len - gap * (n - 1)) / n, col = fog(T) ? '#8b969d' : GOALS[T.to].col, wide = u * .44;
    for (let k = n - 1; k >= 0; k--) {
      const mid = k * (one + gap) + one / 2, [x, y] = R.along(S, T, mid - one * .4), [x2, y2] = R.along(S, T, mid + one * .4), [ax, ay] = at(x, y), [bx, by] = at(x2, y2), an = Math.atan2(ay - by, ax - bx), L = one * u;
      g.save(); g.translate((ax + bx) / 2, (ay + by) / 2); g.fillStyle = 'rgba(0,0,0,.28)'; g.save(); g.translate(2, 3); g.rotate(an); g.beginPath(); g.roundRect(-L / 2, -wide / 2, L, wide, u * .1); g.fill(); g.restore(); g.rotate(an);
      const front = k === 0, r = front ? [u * .1, u * .22, u * .22, u * .1] : u * .08;
      g.fillStyle = T.kind === 'gueter' && !front ? ['#8a5a3a', '#6f7a84', '#a8763a', '#5f7a5a'][k % 4] : col; g.beginPath(); g.roundRect(-L / 2, -wide / 2, L, wide, r); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; g.stroke();
      if (T.kind === 'gueter' && !front) { g.fillStyle = col; g.fillRect(-L / 2 + u * .05, -wide * .12, L - u * .1, wide * .24); }
      else { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-L / 2 + u * .06, -wide * .3, L - u * .16, wide * .6); if (T.kind === 'eil') { g.fillStyle = '#fff'; g.fillRect(-L / 2, -wide * .06, L * .96, wide * .12); } if (front) { g.fillStyle = '#1d2b35'; g.beginPath(); g.roundRect(L / 2 - u * .2, -wide * .32, u * .1, wide * .64, u * .03); g.fill(); } }
      g.restore();
    }
  }
  function cow() {
    const [x, y] = R.spot(P().edge[S.cow.edge], S.cow.at), [px, py] = at(x, y), s = u * .42, nod = calm.matches ? 0 : Math.sin(S.clock * 3) * s * .08;
    g.save(); g.translate(px, py); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(2, s * .55, s * 1.05, s * .3, 0, 0, 7); g.fill(); g.fillStyle = '#4a3a30'; for (const k of [-.6, -.3, .35, .6]) g.fillRect(k * s - s * .06, s * .1, s * .13, s * .5);
    g.fillStyle = '#fbf7ee'; g.beginPath(); g.ellipse(0, -s * .1, s * .9, s * .5, 0, 0, 7); g.fill(); g.fillStyle = '#4a3a30'; g.beginPath(); g.ellipse(-s * .3, -s * .2, s * .28, s * .2, .4, 0, 7); g.ellipse(s * .3, s * .02, s * .2, s * .16, 0, 0, 7); g.fill();
    g.translate(s * .95, -s * .45 + nod); g.fillStyle = '#fbf7ee'; g.beginPath(); g.ellipse(0, 0, s * .34, s * .28, .2, 0, 7); g.fill(); g.fillStyle = '#f2a9a0'; g.beginPath(); g.ellipse(s * .2, s * .1, s * .17, s * .14, 0, 0, 7); g.fill(); g.fillStyle = '#22262a'; g.beginPath(); g.arc(s * .02, -s * .07, s * .055, 0, 7); g.fill(); g.strokeStyle = '#cbb68a'; g.lineWidth = s * .08; g.beginPath(); g.moveTo(-s * .12, -s * .24); g.lineTo(-s * .2, -s * .42); g.moveTo(s * .1, -s * .25); g.lineTo(s * .14, -s * .43); g.stroke(); g.restore();
  }
  function key(e) {
    const k = e.key.toLowerCase(), on = document.activeElement, p = P(); if (over()) return false;
    if (k === ' ' && !(on && on.closest('button, select'))) { if (run) pause(); else go(); return true; }
    if (/^[1-9]$/.test(k) && +k <= p.switches.length) { hit(pads[+k - 1]); return true; }
    const i = 'qwertzuiop'.indexOf(k); if (i >= 0 && i < p.sig.length && !e.ctrlKey && !e.metaKey) { hit(pads[p.switches.length + i]); return true; }
    if (k === 'k' && S.cow) { shoo(); return true; }
    return false;
  }

  return {
    id: 'stellwerk', name: tt('Stellwerk', 'Signal Box'), text: tt('Weichen stellen, Züge halten, Kühe verscheuchen: eine Schicht im Bahnhof.', 'Set points, hold trains, shoo cows: one shift at the station.'),
    levels: [['dorf', tt('Dorfbahnhof', 'Village station')], ['stadt', tt('Stadtbahnhof', 'Town station')], ['knoten', tt('Knotenbahnhof', 'Junction')], ['woche', tt('Dienstwoche', 'Full week')]], stats: ['played', 'won', 'top'],
    help: tt(`
      <p>Züge kommen von links (am Handy von oben) und wollen zu einem Ziel. Farbe und Zeichen auf dem Zug verraten, zu welchem. Deine Schicht geht von 6 bis 22 Uhr, das sind etwa vier Minuten.</p>
      <ul><li><b>Weichen:</b> Tipp auf die runden Schilder. Der Pfeil zeigt, wohin der nächste Zug fährt. Solange ein Zug darüberfährt, ist die Weiche verriegelt.</li>
      <li><b>Signale:</b> Wo zwei Gleise zusammenlaufen, stehen Signale. Tipp eines an, dann wird es rot, und der Zug wartet. Treffen sich dort zwei Züge, macht es Rumms.</li>
      <li>Hintereinander auf demselben Gleis halten die Züge von selbst Abstand.</li>
      <li><b>Punkte:</b> 10 je Zug, 15 für Eilzüge, 12 für Güterzüge, jeder fünfte pünktliche in Folge bringt 10 extra. Wer zu lange wartet, kommt verspätet an und zählt weniger. Ein roter Ring heißt: Es ist schon zu spät.</li>
      <li><b>Geduld:</b> Ein falsches Ziel oder ein Stau vor der Einfahrt kostet einen Punkt Geduld, ein Zusammenstoß zwei. Sind alle fünf weg, ist die Schicht vorbei.</li>
      <li>Manchmal steht eine <b>Kuh</b> auf dem Gleis. Tipp sie an.</li>
      <li><b>Dienstwoche:</b> sieben kürzere Schichten auf allen drei Bahnhöfen, jede dichter als die letzte und mit einer Besonderheit. Die Geduld nimmst du mit in den nächsten Tag, über Nacht kommt ein Punkt zurück. Geschafft ist sie am Sonntagabend. Zwischen den Tagen kannst du aufhören und später weiterspielen.</li>
      <li><b>Tastatur:</b> <kbd>1</kbd>–<kbd>6</kbd> Weichen, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> … Signale, <kbd>K</kbd> Kuh, <kbd>Leertaste</kbd> Pause</li></ul>`, `
      <p>Trains arrive from the left (on phones from the top) and want to reach a destination. The colour and sign on the train tell you which one. Your shift runs from 6 am to 10 pm, which is about four minutes.</p>
      <ul><li><b>Points:</b> tap the round plates. The arrow shows where the next train will go. While a train is passing, the points are locked.</li>
      <li><b>Signals:</b> where two tracks meet there are signals. Tap one to turn it red, and the train waits. If two trains meet there, they crash.</li>
      <li>On the same track, trains keep their distance by themselves.</li>
      <li><b>Score:</b> 10 per train, 15 for expresses, 12 for freight trains, and every fifth one on time in a row earns 10 extra. If a train waits too long it arrives late and counts for less. A red ring means it is already too late.</li>
      <li><b>Patience:</b> a wrong destination or a jam at the entrance costs one point of patience, a crash two. When all five are gone, the shift is over.</li>
      <li>Sometimes a <b>cow</b> stands on the line. Tap it.</li>
      <li><b>Full week:</b> seven shorter shifts at all three stations, each busier than the last and with a twist of its own. Your patience carries over to the next day, and one point returns overnight. You have made it on Sunday evening. You can stop between days and carry on later.</li>
      <li><b>Keyboard:</b> <kbd>1</kbd>–<kbd>6</kbd> points, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> … signals, <kbd>K</kbd> cow, <kbd>Space</kbd> to pause</li></ul>`),
    preview() {
      const track = 'M-10 84H92C118 84 122 40 150 40H322M92 84H322M150 84C176 84 180 130 208 130H322', wagon = (x, y, c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-25" y="-10" width="50" height="20" rx="5" fill="${c}" stroke="#0005"/><rect x="-20" y="-6" width="37" height="12" rx="2" fill="#fff5"/></g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#9ac27e"><rect x="12" y="8" width="70" height="42" rx="8"/><rect x="60" y="112" width="84" height="44" rx="8"/></g><g fill="#3f7d3f"><circle cx="34" cy="30" r="11"/><circle cx="58" cy="24" r="8"/><circle cx="98" cy="140" r="12"/><circle cx="262" cy="14" r="9"/></g>
        <g fill="none"><path d="${track}" stroke="#b9a98a" stroke-width="21"/><path d="${track}" stroke="#6b4f37" stroke-width="15" stroke-dasharray="3.5 6"/><path d="${track}" stroke="#5d6670" stroke-width="9"/><path d="${track}" stroke="#6b4f37" stroke-width="5"/><path d="M92 84C118 84 122 40 150 40" stroke="#ffe14d" stroke-width="6" stroke-linecap="round"/></g>
        ${wagon(30, 84, '#1f7fc4')}${wagon(-24, 84, '#1f7fc4')}${wagon(212, 40, '#2c8a4b')}${wagon(266, 40, '#2c8a4b')}${wagon(246, 130, '#e0a019')}<g><circle cx="92" cy="84" r="14" fill="#fff" stroke="#22303a" stroke-width="3"/><path d="M99 75l-12 1 6 5-4 9 9-4z" fill="#b85c00"/></g><rect x="166" y="54" width="14" height="25" rx="5" fill="#1c242a"/><circle cx="173" cy="61" r="4.2" fill="#4a2422"/><circle cx="173" cy="72" r="4.2" fill="#3ddc6b"/></svg>`;
    },
    picbg: '#8fb873',
    create: level => R.create(level, Math.random), sanitize: R.sanitize, forSave: ({ last: _, ...s }) => s, start, stop, resize, key, go, halt: pause, idle: () => !run,
  };
})();
