'use strict';
// ---------------------------------------------------------------------------
// Minigolf – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Gezeichnet wird auf eine Zeichenfläche. Die Bahn liegt quer, im Hochformat um 90 Grad gedreht. Der Boden wird je Bahn einmal vorgezeichnet.
// ---------------------------------------------------------------------------
const Golf = (() => {
  const R = GolfRegeln, STEP = R.STEP, SHOW = 1500;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Umgebung, Filz hell/dunkel, Bande oben/Seite, Klotz oben/Seite, Akzent
  const LOOK = {
    park: { out: ['#86c05f', '#7ab554'], felt: ['#3f9a55', '#3a914f'], rim: ['#c98a4d', '#8a5528'], block: ['#d79a5c', '#8f5a2c'], flag: '#d8392f' },
    see: { out: ['#4f9cc9', '#4791bd'], felt: ['#4aa38a', '#439a81'], rim: ['#d9c39a', '#97805a'], block: ['#e6d2a8', '#a08a62'], flag: '#f0b429' },
    burg: { out: ['#8a8f7a', '#7e836f'], felt: ['#5b8a4a', '#548244'], rim: ['#a9adb5', '#686d78'], block: ['#b9bdc5', '#6f7480'], flag: '#8a3fa0' },
  };
  let S, api, box, cv, g, card, msg, W = 0, H = 0, u = 1, dpr = 1, tall = false, base = null, frame = 0, last = 0, sum = 0, aim = null, drag = null, show = null, trail = [], pops = [], best = {}, hinted = false, dirty = true, hits = 0, sandy = false, rolling = false;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const name = h => tt(...h.name), who = p => (p ? tt('Violett', 'Purple') : tt('Gelb', 'Yellow'));
  const BALLS = ['#ffd23f', '#a77bf0'];
  const lively = h => h.mill.length || h.slide.length;

  function start(stage, a, state) {
    stop();
    S = state; api = a; aim = drag = show = null; trail = []; pops = []; W = 0; sum = 0; hits = 0;
    best = api.show ? {} : Store.get('golf-bahnen') || {}; if (typeof best !== 'object' || Array.isArray(best)) best = {};
    box = document.createElement('div'); box.className = 'gf';
    box.innerHTML = `<div class="gm" role="status"></div><canvas tabindex="0" role="img"></canvas><div class="gc"></div>`;
    [msg, cv, card] = box.children; g = cv.getContext('2d');
    stage.replaceChildren(box);
    stage.onpointerdown = e => { if (e.button || drag || show || over() || R.moving(S) || e.target.closest('.gc')) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; aim = null; if (stage.setPointerCapture) try { stage.setPointerCapture(e.pointerId); } catch (x) { /* künstliches Ereignis */ } };
    stage.onpointermove = e => { if (drag && e.pointerId === drag.id) { pull(e.clientX, e.clientY); dirty = true; } };
    stage.onpointerup = e => { if (!drag || e.pointerId !== drag.id) return; pull(e.clientX, e.clientY); drag = null; if (aim && aim.power > .04) shoot(); else { aim = null; dirty = true; } };
    stage.onpointercancel = () => { drag = aim = null; dirty = true; };
    info(); resize(); last = performance.now(); frame = requestAnimationFrame(loop);
  }
  function stop() {
    hush(); cancelAnimationFrame(frame); frame = 0; const st = box && box.parentElement;
    if (st) st.onpointerdown = st.onpointermove = st.onpointerup = st.onpointercancel = null;
  }

  // ---------------------------------------------------------------- Zielen: wie eine Schleuder, der Ball fliegt entgegen der Zugrichtung
  function pull(x, y) {
    const r = cv.getBoundingClientRect(), k = r.width / W || 1, dx = (drag.x - x) / k, dy = (drag.y - y) / k, len = Math.hypot(dx, dy);
    if (len < 6) { aim = null; return; }
    const [a, b] = tall ? [-dy, dx] : [dx, dy];      // Bildschirm → Bahn
    aim = { angle: Math.atan2(b, a) * 180 / Math.PI, power: Math.min(1, (len - 6) / Math.min(230, Math.min(W, H) * .52)) };
  }
  function shoot() {
    const fresh = S.status === 'neu';
    if (!aim || !R.shoot(S, aim.angle, aim.power)) { aim = null; return false; }
    if (fresh) api.started();
    api.sound(aim.power > .6 ? 'putthart' : 'putt'); aim = null; trail = []; dirty = true; hits = 0; info(); api.save(); return true;
  }
  function key(e) {
    const k = e.key.toLowerCase(), turnBy = { arrowleft: -1, arrowright: 1 }[k], more = { arrowup: 1, arrowdown: -1 }[k];
    if (over()) return false;
    if (turnBy || more) {
      if (R.moving(S) || show) return true;
      if (!aim) { const h = R.hole(S); aim = { angle: Math.atan2(h.cup[1] - S.ball.y, h.cup[0] - S.ball.x) * 180 / Math.PI, power: .45 }; }
      else if (turnBy) aim.angle += turnBy * (e.shiftKey ? .5 : 3); else aim.power = Math.max(.05, Math.min(1, aim.power + more * (e.shiftKey ? .01 : .05)));
      dirty = true; return true;
    }
    if ((k === ' ' || k === 'enter') && aim && !(document.activeElement && document.activeElement.closest('button, select'))) { shoot(); return true; }
    if (k === 'escape' && aim) { aim = null; dirty = true; return true; }
    return false;
  }

  // ---------------------------------------------------------------- Ablauf
  function loop(now) {
    if (!frame) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (show) { hush(); show.t += dt * 1000; dirty = true; if (show.t > SHOW) { show = null; base = null; trail = []; if (over()) finish(); else info(); } }
    else if (!over()) {
      sum += dt;
      while (sum >= STEP && !show) { sum -= STEP; const h = R.hole(S), n = S.hole, p = S.turn, was = S.now, from = { x: S.ball.x, y: S.ball.y }, what = R.tick(S); if (what) happen(what, h, n, p, was, from); }
      // Rollt der Ball in den Sand, knirscht es einmal
      const inSand = !show && R.moving(S) && R.hole(S).sand.some(q => S.ball.x > q[0] && S.ball.x < q[0] + q[2] && S.ball.y > q[1] && S.ball.y < q[1] + q[3]); if (inSand && !sandy && Math.hypot(S.ball.vx, S.ball.vy) > .8) api.sound('sand'); sandy = inSand;
      const pace = !show && R.moving(S) ? Math.hypot(S.ball.vx, S.ball.vy) : 0; if (pace > .25) { rolling = true; api.motor(Math.min(1, pace / 9) * (inSand ? .6 : 1), 'rollen'); } else hush();
      if (R.moving(S)) { trail.push([S.ball.x, S.ball.y]); if (trail.length > 26) trail.shift(); dirty = true; } else if (trail.length) { trail.shift(); dirty = true; }
      if (lively(R.hole(S)) || (demo() && !calm.matches)) dirty = true;
    }
    if (pops.length) { pops = pops.filter(q => (q.t += dt) < 1.3); dirty = true; }
    if (dirty) { dirty = false; draw(); }
    frame = requestAnimationFrame(loop);
  }
  const hush = () => { if (rolling) { rolling = false; api.motor(null); } };
  function happen(what, h, n, p, was, from) {
    if (what === 'bande') { if (hits++ < 12 && S.ball.bump > .8) api.sound(S.ball.by || 'bande'); return; }
    if (what === 'rohr') { api.sound('rohr'); trail = []; return; }
    if (what === 'ruht') { api.save(); return info(); }
    if (what === 'wasser') { api.sound('platsch'); trail = []; pops.push({ t: 0, x: from.x, y: from.y, text: tt('Platsch! +1', 'Splash! +1') }); api.save(); return info(); }
    // Bahn zu Ende: noch einen Augenblick zeigen, dann weiter
    const strokes = S.cards[p][n]; show = { t: 0, h, n, p, strokes, x: h.cup[0], y: h.cup[1], in: what === 'loch', from };
    if (what === 'loch') {
      api.sound('einlochen'); if (strokes === 1) api.sound('ziel');
      const d = strokes - h.par; pops.push({ t: -.2, x: h.cup[0], y: h.cup[1], gold: d < 0, text: strokes === 1 ? tt('Mit einem Schlag!', 'Hole in one!') : d < 0 ? tt('Unter Par!', 'Under par!') : d === 0 ? 'Par' : `+${d}` });
      if (!api.show && p === 0 && !R.two(S)) { const list = Array.isArray(best[S.level]) ? best[S.level] : []; if (!list[n] || strokes < list[n]) { while (list.length < n) list.push(0); list[n] = strokes; best[S.level] = list; Store.set('golf-bahnen', best); } }
    } else api.sound('falsch');
    api.save(); info();
  }
  function finish() {
    const t = S.cards.map((_, p) => R.total(S, p)), par = R.parOf(S.level); info(); dirty = true;
    if (R.two(S)) api.finished(t[0] === t[1] ? tt('Unentschieden!', 'A draw!') : tt(`${who(t[0] < t[1] ? 0 : 1)} gewinnt!`, `${who(t[0] < t[1] ? 0 : 1)} wins!`), `${t[0]} : ${t[1]}`, true);
    else api.finished(t[0] < par ? tt('Unter Par!', 'Under par!') : t[0] === par ? tt('Genau Par!', 'Right on par!') : tt('Runde geschafft!', 'Round complete!'), tt(`${t[0]} Schläge, Par ist ${par}`, `${t[0]} strokes, par is ${par}`), t[0] <= par);
    if (R.two(S) || t[0] <= par) Feier.run(() => Feier.works(box, ['#ffd23f', '#ff6b57', '#fff', '#7ee0ff'], 9));
  }
  function info() {
    const n = show ? show.n : S.hole, p = show ? show.p : S.turn, h = show ? show.h : R.hole(S), list = R.holesOf(S.level), mine = !R.two(S) && Array.isArray(best[S.level]) ? best[S.level][n] : 0, now = show ? show.strokes : S.now;
    msg.innerHTML = over() && !show ? '' : `<b>${tt('Bahn', 'Hole')} ${n + 1}: ${esc(name(h))}</b><span>Par ${h.par}${mine ? ` · ${tt('dein Bestes', 'your best')} ${mine}` : ''}</span>${R.two(S) ? `<i class="b${p}">${tt(`${who(p)} ist dran`, `${who(p)}'s turn`)}</i>` : ''}`;
    const row = (label, cells, sumUp, cls = '') => `<tr class="${cls}"><th>${label}</th>${cells.map((v, k) => `<td class="${k === n && !(over() && !show) ? 'now' : ''}">${v}</td>`).join('')}<td class="sum">${sumUp}</td></tr>`;
    card.innerHTML = `<table><tbody>${row(tt('Bahn', 'Hole'), list.map((_, k) => k + 1), '∑', 'hd')}${row('Par', list.map(q => q.par), R.parOf(S.level))}${S.cards.map((c, q) => row(R.two(S) ? who(q) : tt('Du', 'You'), list.map((z, k) => (c[k] ? `<b class="${c[k] < z.par ? 'good' : c[k] > z.par ? 'bad' : ''}">${c[k]}</b>` : k === n && q === p && !over() ? S.now || '·' : '')), R.total(S, q) + (q === p && !show && !over() ? S.now : 0), 'me b' + q)).join('')}</tbody></table>`;
    cv.setAttribute('aria-label', tt(`Bahn ${n + 1}, ${name(h)}, Par ${h.par}, ${now} Schläge`, `Hole ${n + 1}, ${name(h)}, par ${h.par}, ${now} strokes`));
    api.facts([[`${n + 1}/${R.HOLES}`, tt('Bahn', 'Hole')], [now, tt('Schläge', 'Strokes')]]);
    api.tools([]);
  }

  // ---------------------------------------------------------------- Zeichnen
  function resize() {
    const st = box.parentElement, w = st.clientWidth - 16, h = st.clientHeight - 12; if (w < 50 || h < 50) return;
    card.hidden = h < 340;      // Handy quer: Die Bahn braucht den Platz, die Schläge stehen auch in der Leiste
    tall = w < h * 1.02; box.classList.toggle('tall', tall);
    const top = msg.offsetHeight || 30, low = card.hidden ? 0 : card.offsetHeight || 96, room = h - top - low - 12, k = tall ? Math.min(w / R.H, room / R.W) : Math.min(w / R.W, room / R.H, 62), nw = Math.round((tall ? R.H : R.W) * k), nh = Math.round((tall ? R.W : R.H) * k);
    if (nw === W && nh === H) return;
    W = nw; H = nh; u = k; dpr = Math.min(2, (devicePixelRatio || 1) * (api.scale || 1));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; base = null; draw();
  }
  // Ab hier wird in Bahnmaßen gezeichnet (16 × 10), gedreht oder nicht
  const place = q => { q.setTransform(dpr, 0, 0, dpr, 0, 0); if (tall) q.transform(0, -u, u, 0, 0, H); else q.scale(u, u); };
  const shade = tall0 => (tall0 ? [-.1, .1] : [.1, .1]);      // Schatten fallen auf dem Bildschirm immer nach rechts unten
  const path = (q, p) => { q.beginPath(); p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); };
  const round = (q, x, y, r) => { q.beginPath(); q.arc(x, y, r, 0, 7); };
  const rect = r => [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0] + r[2], r[1] + r[3]], [r[0], r[1] + r[3]]];
  const rnd = (h, n) => makeRand(n * 7919 + Math.round(h.tee[0] * 100 + h.cup[1] * 977))();
  function ground(h, look, theme) {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); place(q);
    const [sx, sy] = shade(tall);
    q.fillStyle = look.out[0]; q.fillRect(0, 0, R.W, R.H);
    // Umgebung: Wiese mit Blumen, Wasser mit Wellen oder Pflaster
    for (let i = 0; i < 150; i++) {
      const x = rnd(h, i) * R.W, y = rnd(h, i + 400) * R.H, z = rnd(h, i + 800);
      if (theme === 'park') { q.fillStyle = look.out[1]; round(q, x, y, .1 + z * .5); q.fill(); if (z > .72) { q.fillStyle = ['#fff', '#ffd54a', '#f59bb0'][i % 3]; for (let k = 0; k < 5; k++) { round(q, x + Math.cos(k * 1.257) * .1, y + Math.sin(k * 1.257) * .1, .07); q.fill(); } q.fillStyle = '#c98a14'; round(q, x, y, .06); q.fill(); } }
      else if (theme === 'see') { q.strokeStyle = z > .5 ? 'rgba(255,255,255,.28)' : look.out[1]; q.lineWidth = .06; q.beginPath(); q.arc(x, y, .3, .4, 2.7); q.stroke(); }
      else { q.fillStyle = z > .5 ? look.out[1] : '#969b86'; q.beginPath(); q.roundRect(x, y, .5 + z * .4, .35 + z * .2, .1); q.fill(); }
    }
    // Bande: Schatten, Seitenfläche, Oberseite; danach der Filz
    q.lineJoin = 'round'; path(q, h.floor); q.save(); q.translate(sx * 2.4, sy * 2.4); q.strokeStyle = 'rgba(0,0,0,.22)'; q.lineWidth = .8; q.stroke(); q.restore();
    path(q, h.floor); q.strokeStyle = look.rim[1]; q.lineWidth = .74; q.stroke(); q.strokeStyle = look.rim[0]; q.lineWidth = .56; q.stroke();
    q.save(); path(q, h.floor); q.clip(); q.fillStyle = look.felt[0]; q.fillRect(0, 0, R.W, R.H);
    q.fillStyle = look.felt[1]; for (let x = 0; x < R.W; x += 2) q.fillRect(x, 0, 1, R.H);
    for (const s of h.slope) {
      const d = Math.hypot(s[4], s[5]), gx = s[4] / d, gy = s[5] / d, cx = s[0] + s[2] / 2, cy = s[1] + s[3] / 2, L = Math.abs(gx) * s[2] / 2 + Math.abs(gy) * s[3] / 2, v = q.createLinearGradient(cx - gx * L, cy - gy * L, cx + gx * L, cy + gy * L);
      v.addColorStop(0, 'rgba(255,255,255,.3)'); v.addColorStop(1, 'rgba(0,0,0,.26)'); q.fillStyle = v; q.fillRect(...s.slice(0, 4));
      q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = .09; q.lineCap = 'round';
      for (let x = s[0] + .7; x < s[0] + s[2] - .2; x += 1.25) for (let y = s[1] + .7; y < s[1] + s[3] - .2; y += 1.25) { q.beginPath(); q.moveTo(x - gx * .16 - gy * .22, y - gy * .16 + gx * .22); q.lineTo(x + gx * .16, y + gy * .16); q.lineTo(x - gx * .16 + gy * .22, y - gy * .16 - gx * .22); q.stroke(); }
    }
    for (const s of h.sand) { q.fillStyle = '#e8cf92'; q.beginPath(); q.roundRect(...s, .5); q.fill(); q.strokeStyle = '#cdb072'; q.lineWidth = .1; q.stroke(); q.fillStyle = '#d3b97c'; for (let i = 0; i < s[2] * s[3] * 5; i++) { round(q, s[0] + .15 + rnd(h, i + 1500) * (s[2] - .3), s[1] + .15 + rnd(h, i + 2500) * (s[3] - .3), .035); q.fill(); } }
    for (const s of h.water) { q.fillStyle = '#2b7fb8'; q.beginPath(); q.roundRect(...s, .28); q.fill(); q.fillStyle = '#3f97cf'; q.beginPath(); q.roundRect(s[0] + .12, s[1] + .12, s[2] - .24, s[3] - .24, .22); q.fill(); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = .05; for (let i = 0; i < s[2] * s[3] * .8; i++) { q.beginPath(); q.arc(s[0] + .4 + rnd(h, i + 60) * (s[2] - .8), s[1] + .3 + rnd(h, i + 90) * (s[3] - .6), .18, .5, 2.6); q.stroke(); } }
    // Schattenkante an der Bande
    path(q, h.floor); q.save(); q.translate(sx * 1.2, sy * 1.2); q.strokeStyle = 'rgba(0,0,0,.2)'; q.lineWidth = .34; q.stroke(); q.restore();
    for (const [x, y, tx, ty, a] of h.pipe) {
      q.fillStyle = '#5d6673'; round(q, x, y, .5); q.fill(); q.fillStyle = '#0f1318'; round(q, x, y, .38); q.fill();
      q.save(); q.translate(tx, ty); q.rotate(a * Math.PI / 180); q.fillStyle = '#5d6673'; q.beginPath(); q.roundRect(-.75, -.46, .8, .92, .16); q.fill(); q.fillStyle = '#0f1318'; q.fillRect(-.12, -.32, .17, .64); q.restore();
    }
    q.fillStyle = 'rgba(255,255,255,.22)'; round(q, ...h.tee, .42); q.fill(); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = .05; q.stroke();
    q.restore();
    for (const p of h.block) {
      q.save(); q.translate(sx * 2.2, sy * 2.2); path(q, p); q.fillStyle = 'rgba(0,0,0,.25)'; q.fill(); q.restore();
      path(q, p); q.fillStyle = look.block[1]; q.fill(); q.save(); q.clip(); q.translate(-sx * .9, -sy * .9); path(q, p); q.fillStyle = look.block[0]; q.fill();
      if (theme === 'burg') { q.strokeStyle = 'rgba(60,65,78,.35)'; q.lineWidth = .05; const [x0, y0] = p[0], [x1, y1] = p[2]; for (let y = y0; y < y1; y += .5) { q.beginPath(); q.moveTo(x0, y); q.lineTo(x1, y); q.stroke(); for (let x = x0 + ((y - y0) % 1 ? .3 : .65); x < x1; x += .7) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + .5); q.stroke(); } } }
      q.restore();
    }
    for (const [x, y, r] of h.post) post(q, x, y, r, theme, sx, sy);
    return c;
  }
  function post(q, x, y, r, theme, sx, sy) {
    q.fillStyle = 'rgba(0,0,0,.25)'; round(q, x + sx * 3, y + sy * 3, r); q.fill();
    if (theme === 'park') { q.fillStyle = '#2c6e36'; round(q, x, y, r); q.fill(); q.fillStyle = '#3b8a44'; for (let k = 0; k < 7; k++) { round(q, x + Math.cos(k * .9) * r * .55, y + Math.sin(k * .9) * r * .55, r * .36); q.fill(); } q.fillStyle = '#5aa858'; round(q, x - sx * 2, y - sy * 2, r * .42); q.fill(); return; }
    const ring = theme === 'see' ? ['#f4f1e8', '#d8392f', '#f4f1e8', '#39424f'] : ['#8d929c', '#b4b8c0', '#8d929c', '#6b707b'];
    ring.forEach((c, k) => { q.fillStyle = c; round(q, x, y, r * [1, .78, .56, .32][k]); q.fill(); });
    if (theme === 'burg') { q.fillStyle = '#c6cad1'; for (let k = 0; k < 8; k++) { round(q, x + Math.cos(k * .785) * r * .88, y + Math.sin(k * .785) * r * .88, r * .13); q.fill(); } } else { q.fillStyle = '#ffd54a'; round(q, x, y, r * .2); q.fill(); }
  }
  function draw() {
    if (!W) return;
    const h = show ? show.h : R.hole(S), n = show ? show.n : S.hole, theme = R.themeOf(S.level, n), look = LOOK[theme], id = [n, W, H, dpr].join(), [sx, sy] = shade(tall), t = S.clock;
    if (!base || base.id !== id) { base = ground(h, look, theme); base.id = id; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); place(g);
    // Loch und Fahne; ist der Ball nah, steht die Fahne höher
    const [cx, cy] = h.cup, b = show ? { x: cx, y: cy } : S.ball, near = Math.hypot(b.x - cx, b.y - cy) < 1.6;
    g.fillStyle = 'rgba(255,255,255,.35)'; round(g, cx, cy, R.CUP + .06); g.fill(); g.fillStyle = '#12161a'; round(g, cx, cy, R.CUP); g.fill();
    for (const m of h.slide) {
      const r = R.slideAt(m, t), q = [r.x, r.y, r.w, r.h]; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect(q[0] + sx * 2, q[1] + sy * 2, q[2], q[3], .16); g.fill();
      if (theme === 'see') { g.fillStyle = '#b8452f'; g.beginPath(); g.roundRect(...q, .4); g.fill(); g.fillStyle = '#e8d7b0'; g.beginPath(); g.roundRect(r.x + .14, r.y + .14, r.w - .28, r.h - .28, .3); g.fill(); g.fillStyle = '#2f5f8a'; g.fillRect(r.x + r.w * .3, r.y + r.h * .34, r.w * .4, r.h * .32); }
      else { g.fillStyle = '#6f7480'; g.beginPath(); g.roundRect(...q, .14); g.fill(); g.fillStyle = '#c9ccd4'; g.beginPath(); g.roundRect(r.x + .1, r.y + .1, r.w - .2, r.h - .2, .1); g.fill(); g.fillStyle = look.flag; round(g, r.x + r.w / 2, r.y + r.h / 2, .22); g.fill(); }
    }
    // Spur und Ball
    trail.forEach(([x, y], k) => { g.fillStyle = `rgba(255,255,255,${(k / trail.length * .28).toFixed(2)})`; round(g, x, y, R.BALL * (.3 + .6 * k / trail.length)); g.fill(); });
    const col = BALLS[show ? show.p : S.turn], sink = show && show.in ? Math.min(1, show.t / 260) : 0;
    if (!(show && !show.in) && sink < 1 && (show || !over())) {
      const x = show ? show.from.x + (cx - show.from.x) * sink : b.x, y = show ? show.from.y + (cy - show.from.y) * sink : b.y, r = R.BALL * (1 - sink * .45);
      if (!sink) { g.fillStyle = 'rgba(0,0,0,.32)'; round(g, x + sx * .8, y + sy * .8, r); g.fill(); }
      g.fillStyle = R.two(S) ? col : '#fff'; round(g, x, y, r); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .03; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; round(g, x - sx * .7, y - sy * .7, r * .3); g.fill();
    }
    for (const m of h.mill) mill(m, t, theme, sx, sy);
    if (aim && !show && !R.moving(S)) arrow(h, aim);
    // Alles Weitere aufrecht, auch wenn die Bahn gedreht ist
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const at = (x, y) => (tall ? [y * u, H - x * u] : [x * u, y * u]);
    const [fx, fy] = at(cx, cy), up = (near ? 1.9 : 1.45) * u; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = u * .07; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + up * .55, fy + up * .3); g.stroke();
    g.strokeStyle = '#f4f4f0'; g.lineWidth = u * .08; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - up); g.stroke(); g.fillStyle = look.flag; g.beginPath(); g.moveTo(fx, fy - up); g.lineTo(fx + u * .8, fy - up + u * .24); g.lineTo(fx, fy - up + u * .5); g.fill();
    if (demo()) teach(h, at);
    pops.forEach(q => { const [x, y] = at(q.x, q.y), k = Math.max(0, q.t); g.globalAlpha = Math.min(1, (1.3 - k) * 3); label(q.text, Math.max(70, Math.min(W - 70, x)), y - u * (1.3 + (calm.matches ? 0 : k * .8)), Math.max(17, u * .62), q.gold ? '#ffe14d' : '#fff'); g.globalAlpha = 1; });
  }
  function label(text, x, y, size, col) { g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .24; g.strokeStyle = 'rgba(16,30,24,.7)'; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); }
  function mill([x, y, r, w], t, theme, sx, sy) {
    const a = R.millAt([x, y, r, w], t), c = Math.cos(a) * r, s = Math.sin(a) * r; g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .24; g.beginPath(); g.moveTo(x - c + sx * 2, y - s + sy * 2); g.lineTo(x + c + sx * 2, y + s + sy * 2); g.stroke();
    for (const k of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + (k < 0 ? Math.PI : 0)); g.fillStyle = theme === 'burg' ? '#d8dbe1' : '#fff6e4'; g.strokeStyle = theme === 'burg' ? '#5d626e' : '#a8642f'; g.lineWidth = .06; g.beginPath(); g.roundRect(.1, -.15, r - .04, .3, .08); g.fill(); g.stroke(); g.beginPath(); for (let q = .35; q < r; q += .25) { g.moveTo(q, -.15); g.lineTo(q, .15); } g.stroke(); g.restore(); }
    g.fillStyle = theme === 'burg' ? '#5d626e' : '#c4452f'; round(g, x, y, .24); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; round(g, x - sx * .6, y - sy * .6, .08); g.fill();
  }
  // Zielen: vorn ein kräftiger Pfeil, danach Punkte bis kurz nach der ersten Bande; hinten der Schläger, je stärker, desto weiter ausgeholt.
  // Beides sieht mit Absicht ganz verschieden aus, damit vorn und hinten nicht zu verwechseln sind
  function arrow(h, { angle, power }, alpha = 1) {
    const a = angle * Math.PI / 180, v = R.speed(power), b = { x: S.ball.x, y: S.ball.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, col = power < .4 ? '#a8ff9a' : power < .75 ? '#ffe14d' : '#ff9a5c', way = [], max = 1.6 + power * 5.2, still = { ...h, mill: [], slide: [], pipe: [] };
    let far = 0, wall = 99, t = S.clock, x0 = b.x, y0 = b.y, dot = 0;
    while (far < max) { t += STEP * 2; const what = R.roll(still, b, t, STEP * 2); far += Math.hypot(b.x - x0, b.y - y0); x0 = b.x; y0 = b.y; if (far > dot) { way.push([b.x, b.y, far]); dot += .34; } if (what === 'bande') { if (wall < 99) break; wall = far; } else if (what) break; }
    const len = Math.max(.75, Math.min(.95 + power * 2.1, wall - .1)); g.save(); g.globalAlpha = alpha;
    g.fillStyle = col; way.forEach(([x, y, d]) => { if (d < len + .25) return; g.globalAlpha = alpha * (1 - d / max * .7); round(g, x, y, .09); g.fill(); }); g.globalAlpha = alpha;
    g.translate(S.ball.x, S.ball.y); g.rotate(a); g.lineJoin = 'round';
    // Schläger
    const back = .36 + power * .85; g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-back - .1, .12); g.lineTo(-back - 1.05, .52); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = .11; g.beginPath(); g.moveTo(-back - .16, 0); g.lineTo(-back - 1.1, .36); g.stroke(); g.strokeStyle = '#2b3138'; g.lineWidth = .19; g.beginPath(); g.moveTo(-back - .72, .22); g.lineTo(-back - 1.1, .36); g.stroke();
    g.fillStyle = '#4b5561'; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = .04; g.beginPath(); g.roundRect(-back - .24, -.42, .24, .84, .07); g.fill(); g.stroke(); g.fillStyle = '#dfe4ea'; g.fillRect(-back - .06, -.36, .06, .72);
    // Pfeil: breiter Schaft mit großer Spitze, vom Ball weg
    const tip = Math.min(.62, len * .5), body = () => { g.beginPath(); g.moveTo(.3, -.09); g.lineTo(len - tip, -.17); g.lineTo(len - tip, -.42); g.lineTo(len, 0); g.lineTo(len - tip, .42); g.lineTo(len - tip, .17); g.lineTo(.3, .09); g.closePath(); };
    body(); g.strokeStyle = 'rgba(16,30,24,.6)'; g.lineWidth = .16; g.stroke(); g.fillStyle = col; g.fill(); g.restore();
  }
  // Vor dem ersten Schlag: Ein Finger macht es vor, zieht nach hinten und lässt los
  const demo = () => S.status === 'neu' && !aim && !drag && !api.show && !show;
  function teach(h, at) {
    const k = calm.matches ? .7 : (performance.now() % 3000) / 3000, pull = Math.min(1, k / .55), soft = pull * pull * (3 - 2 * pull), power = .08 + .5 * soft, alpha = k < .82 ? 1 : Math.max(0, 1 - (k - .82) / .12), angle = Math.atan2(h.cup[1] - S.ball.y, h.cup[0] - S.ball.x) * 180 / Math.PI, c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180);
    place(g); arrow(h, { angle, power }, .9 * alpha); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Man darf überall ziehen, deshalb liegt der Finger mitten auf dem Feld, neben der Bahn des Balls
    const x0 = Math.max(4.6, Math.min(R.W - 4.6, S.ball.x + c * 6)), y0 = Math.max(2.2, Math.min(R.H - 2.2, S.ball.y + (tall ? 2 : 2.3))), d = soft * 2, [fx, fy] = at(x0 - c * d, y0 - s * d), [sx, sy] = at(x0, y0), r = Math.max(9, u * .27);
    g.globalAlpha = alpha; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .5; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(fx, fy); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = 'rgba(16,30,24,.6)'; g.lineWidth = 2.5; g.beginPath(); g.arc(fx, fy, r * (k > .75 && !calm.matches ? 1.35 : 1), 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1;
    const size = Math.max(14, Math.min(20, u * .42)), text = tt('Nach hinten ziehen, loslassen', 'Pull back, then let go'); g.font = `800 ${size}px system-ui, sans-serif`; const half = g.measureText(text).width / 2 + 8, [bx, by] = at(x0 - c, y0 - s); label(text, Math.max(half, Math.min(W - half, bx)), by + (tall ? u * 2.1 : r * 2 + size * .6), size, '#fff');
  }

  return {
    id: 'golf', name: tt('Minigolf', 'Mini Golf'), text: tt('Ziehen, zielen, loslassen: neun Bahnen mit Mühlen, Wasser und Banden.', 'Pull, aim, release: nine holes with windmills, water and cushions.'),
    levels: [['park', tt('Im Park', 'In the park')], ['see', tt('Am See', 'By the lake')], ['burg', tt('Auf der Burg', 'At the castle')], ['zuzweit', tt('Zu zweit', 'Two players')]],
    stats: ['played', 'low'], uncounted: ['zuzweit'], climb: true,
    help: tt(`
      <p>Bring den Ball mit möglichst wenigen Schlägen ins Loch. Eine Runde hat <b>neun Bahnen</b>.</p>
      <ul><li><b>Zielen:</b> Zieh irgendwo auf dem Spielfeld vom Ziel weg, wie bei einer Schleuder, und lass los. Je weiter du ziehst, desto fester der Schlag. Zum Abbrechen zieh zurück zum Anfang.</li>
      <li>Der <b>Pfeil</b> zeigt nach vorn, dorthin rollt der Ball. Der Schläger holt dahinter aus. Je länger der Pfeil, desto fester. Die Punkte zeigen den Weg bis kurz nach der ersten Bande.</li>
      <li>Ist der Ball zu schnell, springt er über das Loch.</li>
      <li><b>Sand</b> bremst, auf <b>Schrägen</b> rollt der Ball in Pfeilrichtung, <b>Rohre</b> bringen ihn woandershin.</li>
      <li><b>Wasser</b> kostet einen Strafschlag, und du schlägst noch einmal von derselben Stelle.</li>
      <li>Nach ${R.LIMIT} Schlägen geht es mit der nächsten Bahn weiter.</li>
      <li><b>Par</b> ist die Zahl der Schläge, die eine ruhige Hand braucht.</li>
      <li><b>Tastatur:</b> <kbd>←</kbd> <kbd>→</kbd> drehen, <kbd>↑</kbd> <kbd>↓</kbd> Kraft, mit <kbd>Umschalt</kbd> feiner, <kbd>Leertaste</kbd> schlagen</li></ul>`, `
      <p>Get the ball into the hole in as few strokes as you can. A round has <b>nine holes</b>.</p>
      <ul><li><b>Aiming:</b> anywhere on the board, pull away from your target like a slingshot and let go. The further you pull, the harder the stroke. To cancel, move back to where you started.</li>
      <li>The <b>arrow</b> points forward, that is where the ball will roll. The putter swings back behind it. The longer the arrow, the harder the stroke. The dots show the path until just after the first cushion.</li>
      <li>If the ball is too fast, it jumps over the hole.</li>
      <li><b>Sand</b> slows the ball, on <b>slopes</b> it rolls with the arrows, <b>pipes</b> take it somewhere else.</li>
      <li><b>Water</b> costs a penalty stroke, and you play again from the same spot.</li>
      <li>After ${R.LIMIT} strokes you move on to the next hole.</li>
      <li><b>Par</b> is the number of strokes a steady hand needs.</li>
      <li><b>Keyboard:</b> <kbd>←</kbd> <kbd>→</kbd> turn, <kbd>↑</kbd> <kbd>↓</kbd> power, finer with <kbd>Shift</kbd>, <kbd>Space</kbd> to shoot</li></ul>`),
    preview() {
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#7ab554"><circle cx="24" cy="22" r="17"/><circle cx="290" cy="150" r="22"/><circle cx="286" cy="14" r="12"/></g>
        <path d="M22 52H188L214 28H292V104H206L182 140H22z" fill="#3f9a55" stroke="#8a5528" stroke-width="13" stroke-linejoin="round"/><path d="M22 52H188L214 28H292V104H206L182 140H22z" fill="none" stroke="#c98a4d" stroke-width="8" stroke-linejoin="round"/>
        <rect x="92" y="96" width="50" height="38" rx="9" fill="#e8cf92"/><circle cx="254" cy="66" r="9" fill="#12161a"/><path d="M254 66V22" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M254 20l26 9-26 9z" fill="#d8392f"/>
        <g transform="translate(168 84) rotate(34)"><rect x="-37" y="-5" width="74" height="10" rx="3" fill="#fff6e4" stroke="#a8642f" stroke-width="2"/><circle r="8" fill="#c4452f"/></g>
        <g fill="#ffe14d"><circle cx="78" cy="84" r="2.6"/><circle cx="92" cy="80" r="2.6"/><circle cx="106" cy="76" r="2.6"/><circle cx="120" cy="72" r="2.6"/><circle cx="134" cy="68" r="2.6"/></g><ellipse cx="60" cy="94" rx="10" ry="6" fill="#0003"/><circle cx="57" cy="89" r="9.5" fill="#fff" stroke="#0002"/></svg>`;
    },
    picbg: '#86c05f',
    create: level => R.create(level), sanitize: R.sanitize, forSave: s => ({ ...s, ball: { ...s.ball }, clock: Math.round(s.clock * 100) / 100 }), score: s => s.points,
    start, stop, resize, key, halt: hush, idle: () => !!api && document.hidden, shot(a) { aim = { angle: a.angle, power: a.power }; dirty = true; return { fire: shoot, busy: () => !!show || R.moving(S) }; },
  };
})();
