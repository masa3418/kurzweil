'use strict';
// ---------------------------------------------------------------------------
// Siegfeier: kurze Schlussbilder, die die Spiele nach einem Sieg selbst auslösen, jedes mit seinem eigenen Material.
// hop: Teile des Spielfelds hüpfen in einer Welle; sparks und works: Funken, Münzen, Feuerwerk; cards: Karten springen davon.
// Alles liegt nur über dem Spiel, fängt keine Klicks ab, räumt sich selbst weg und schweigt bei „weniger Bewegung“.
// ---------------------------------------------------------------------------
const Feier = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let timers = [], live = [];
  function stop() { timers.forEach(clearTimeout); timers = []; live.forEach(c => c.remove()); live = []; }
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  // Erst wenn das Ergebnisfenster steht und das Spielfeld seinen Platz gefunden hat
  const run = fn => { stop(); if (!calm.matches) later(fn, 140); };

  // at(i): Verzögerung in ms; tint färbt kurz ein, turn dreht (Grad)
  function hop(els, at, { up = .28, ms = 620, tint = '', turn = 0, times = 1 } = {}) {
    [...els].forEach((el, i) => {
      if (!el || !el.animate) return;
      const h = el.offsetHeight || 30, still = { transform: 'none' }, top = { transform: `translateY(${-h * up}px) rotate(${turn / 2}deg) scale(1.08)`, offset: .35 }, end = { transform: `rotate(${turn}deg)` };
      if (tint) top.background = tint;
      el.animate([still, top, { transform: `translateY(${h * up * .12}px) rotate(${turn}deg)`, offset: .75 }, end], { duration: ms, delay: at(i), iterations: times, easing: 'ease-out' });
    });
  }

  // Zeichenfläche über host; draw(g, dt, w, h) liefert false, wenn nichts mehr kommt
  function sheet(host, draw, fade = 500) {
    if (!host || !host.isConnected) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const c = document.createElement('canvas'), w = host.clientWidth, h = host.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d');
    c.setAttribute('aria-hidden', 'true'); c.width = w * dpr; c.height = h * dpr; c.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none;z-index:30;transition:opacity ${fade}ms`;
    g.scale(dpr, dpr); host.append(c); live.push(c);
    let last = performance.now();
    const frame = now => {
      if (!c.isConnected) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (draw(g, dt, w, h) !== false) requestAnimationFrame(frame); else { c.style.opacity = 0; setTimeout(() => c.remove(), fade); }
    };
    requestAnimationFrame(frame);
  }
  const any = list => list[Math.floor(Math.random() * list.length)];
  // Teilchen: Funken (Striche), Münzen (drehen sich), Schnipsel
  const SHAPES = {
    funke(g, p) { g.globalAlpha = Math.min(1, p.life * 1.6); g.strokeStyle = p.color; g.lineWidth = p.size; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); g.stroke(); },
    muenze(g, p) { const k = Math.abs(Math.cos(p.spin)); g.globalAlpha = Math.min(1, p.life * 3); g.fillStyle = '#b97a10'; g.beginPath(); g.ellipse(p.x, p.y + 1.5, p.size * Math.max(.18, k), p.size, 0, 0, 7); g.fill(); g.fillStyle = p.color; g.beginPath(); g.ellipse(p.x, p.y, p.size * Math.max(.16, k), p.size, 0, 0, 7); g.fill(); },
    schnipsel(g, p) { g.globalAlpha = Math.min(1, p.life * 2); g.save(); g.translate(p.x, p.y); g.rotate(p.spin); g.fillStyle = p.color; g.fillRect(-p.size, -p.size * .6 * Math.abs(Math.cos(p.spin * 1.7)), p.size * 2, p.size * 1.2 * Math.abs(Math.cos(p.spin * 1.7)) + .5); g.restore(); },
  };
  // bursts: [Zeit in s, x, y] als Anteile oder in Pixeln (px: true)
  function sparks(host, bursts, { shape = 'funke', colors = ['#ffd54a'], count = 34, speed = 260, gravity = 260, up = 0, size = 2.4, life = 1.1, px = false } = {}) {
    let t = 0, parts = []; const wait = bursts.slice();
    sheet(host, (g, dt, w, h) => {
      t += dt; g.clearRect(0, 0, w, h);
      while (wait.length && wait[0][0] <= t) {
        const [, bx, by, own] = wait.shift(), tone = own || null;
        for (let k = 0; k < count; k++) { const a = Math.random() * Math.PI * 2, v = speed * (.35 + .65 * Math.sqrt(Math.random())); parts.push({ x: px ? bx : bx * w, y: px ? by : by * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, life: life * (.6 + .4 * Math.random()), size: size * (.7 + .6 * Math.random()), color: tone || any(colors), spin: Math.random() * 6 }); }
      }
      parts = parts.filter(p => (p.life -= dt) > 0 && p.y < h + 30);
      for (const p of parts) { p.vy += gravity * dt; p.vx *= 1 - .9 * dt; p.vy *= 1 - .4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.spin += 9 * dt; SHAPES[shape](g, p); }
      g.globalAlpha = 1;
      return wait.length || parts.length ? true : false;
    }, 100);
  }
  // Feuerwerk: mehrere Raketen, jede in einer Farbe
  function works(host, colors, n = 8, opt = {}) { sparks(host, Array.from({ length: n }, (_, k) => [k * .24 + Math.random() * .12, .12 + Math.random() * .76, .14 + Math.random() * .45, colors[k % colors.length]]), { count: 80, speed: 310, gravity: 190, size: 3.4, life: 1.5, ...opt }); }

  // Karten springen von ihren Stapeln und ziehen eine Spur hinter sich her. starts: [{ x, y }] je Farbe, names: 13 Aufschriften
  function cards(host, starts, cw, ch, names) {
    const SUIT = ['♣', '♦', '♥', '♠'], deck = []; for (let r = 12; r >= 0; r--) starts.forEach((s, k) => deck.push({ ...s, r, k }));
    let t = 0, fly = [];
    sheet(host, (g, dt, w, h) => {
      t += dt; while (deck.length && t > (52 - deck.length) * .1) { const c = deck.shift(); fly.push({ ...c, vx: (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 190), vy: -Math.random() * 160 }); }
      for (let step = 0; step < 2; step++) for (const c of fly) {      // kleinere Schritte, dann ist die Spur dichter
        const d = dt / 2; c.vy += 900 * d; c.x += c.vx * d; c.y += c.vy * d; if (c.y > h - ch) { c.y = h - ch; c.vy *= -.78; }
        const red = c.k === 1 || c.k === 2; g.fillStyle = '#fff'; g.strokeStyle = '#8a979d'; g.lineWidth = 1; g.beginPath(); g.roundRect(c.x, c.y, cw, ch, cw * .09); g.fill(); g.stroke();
        g.fillStyle = red ? '#c4262b' : '#17242b'; g.font = `700 ${cw * .33}px system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(names[c.r], c.x + cw * .08, c.y + ch * .05); g.font = `${cw * .62}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SUIT[c.k] + '\uFE0E', c.x + cw / 2, c.y + ch * .62);
      }
      fly = fly.filter(c => c.x > -cw && c.x < w);
      return deck.length || fly.length ? true : false;
    }, 900);
  }
  return { run, stop, later, hop, sparks, works, cards };
})();
