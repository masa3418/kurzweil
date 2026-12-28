'use strict';
// ---------------------------------------------------------------------------
// Paare finden – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Paare = (() => {
  const R = PaareRegeln, SHOW_MS = 1000, SHOW_TWO = 1600;      // zu zweit länger: beide müssen sich die Karten merken können
  // 18 selbst gezeichnete Motive (48 × 48): [Name, Bild]
  const L = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const P = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const PICS = [
    [tt('Sonne', 'sun'), L('M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4', '#f0a01e', 4) + O(24, 24, 10, '#f7c22e')],
    [tt('Mond', 'moon'), P('M31 5a20 20 0 1 0 12 28A17 17 0 0 1 31 5z', '#5a78c9') + O(37, 13, 2.2, '#f7c22e') + O(42, 22, 1.6, '#f7c22e')],
    [tt('Herz', 'heart'), P('M24 42C10 31 4 24 4 16A10.5 10.5 0 0 1 24 11a10.5 10.5 0 0 1 20 5c0 8-6 15-20 26z', '#d93c4c')],
    [tt('Blume', 'flower'), L('M24 26v18M24 38c-5 0-8-2-9-6', '#2f8a4c') + [[24, 9], [32, 14.5], [29, 24], [19, 24], [16, 14.5]].map(([x, y]) => O(x, y, 6, '#e06aa6')).join('') + O(24, 17, 4.5, '#f7c22e')],
    [tt('Blatt', 'leaf'), P('M8 40C4 18 18 6 42 6c1 24-11 38-34 34z', '#3f9b57') + L('M6 43 30 19M19 30V19M19 30h11', '#1f6236', 2.4)],
    [tt('Fisch', 'fish'), P('M4 24C10 12 26 11 34 22l9-8v20l-9-8C26 37 10 36 4 24z', '#2a93b5') + O(13, 22, 2.4, '#ffffff') + L('M21 18c3 4 3 8 0 12', '#15607a', 2.4)],
    [tt('Haus', 'house'), P('M9 22h30v21H9z', '#e7c79a') + P('M4 24 24 6l20 18-3 3-17-15L7 27z', '#b8452f') + P('M20 30h8v13h-8z', '#7a4a2a')],
    [tt('Boot', 'boat'), P('M5 32h38l-6 10H12z', '#8b4f2c') + P('M23 5v24H9z', '#e0573e') + P('M26 11v18h11z', '#f0b94a')],
    [tt('Schlüssel', 'key'), `<circle cx="14" cy="16" r="8" fill="none" stroke="#c98a14" stroke-width="5"/>` + L('m20 22 19 19M33 35l5-5M27 29l4-4', '#c98a14', 5)],
    [tt('Pilz', 'mushroom'), P('M18 24h12l2 15a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z', '#ead9bd') + P('M4 26C4 12 13 5 24 5s20 7 20 21z', '#cf3a32') + O(17, 15, 3.4, '#fff') + O(29, 12, 2.8, '#fff') + O(34, 20, 3, '#fff')],
    [tt('Apfel', 'apple'), P('M24 14c-4-3-17-4-17 11 0 10 7 18 12 18 2 0 3-1 5-1s3 1 5 1c5 0 12-8 12-18 0-15-13-14-17-11z', '#6fae35') + L('M24 14c0-4 1-7 4-9', '#6b4a1e') + P('M29 9c2-4 6-5 10-4-1 4-5 6-10 4z', '#2f8a4c')],
    [tt('Anker', 'anchor'), `<circle cx="24" cy="9" r="4" fill="none" stroke="#3d5563" stroke-width="3.6"/>` + L('M24 13v29M15 20h18M7 29c1 8 8 13 17 13s16-5 17-13M7 29l-3 5M41 29l3 5', '#3d5563', 3.8)],
    [tt('Regenschirm', 'umbrella'), P('M4 25a20 19 0 0 1 40 0c-4-4-9-4-13 0-4-4-10-4-14 0-4-4-9-4-13 0z', '#7d47ad') + L('M24 24v14a4.5 4.5 0 0 0 9 0', '#54443d', 3.4)],
    [tt('Glocke', 'bell'), P('M24 5a4 4 0 0 1 4 4c7 2 10 8 10 15 0 7 2 9 5 12H5c3-3 5-5 5-12 0-7 3-13 10-15a4 4 0 0 1 4-4z', '#e8a922') + O(24, 40, 4, '#9a6a0c')],
    [tt('Edelstein', 'gem'), P('M13 8h22l9 11-20 24L4 19z', '#35b5b8') + P('M13 8 4 19h11zM24 8l-9 11h18zM35 8l-2 11h11z', '#8fe0dc') + L('M15 19 24 42l9-23', '#1c7f86', 2)],
    [tt('Stern', 'star'), P('m24 4 6 13.5 14.5 1.5-11 10 3.2 14.5L24 36l-12.7 7.5L14.5 29l-11-10L18 17.5z', '#f29a2e')],
    [tt('Schneeflocke', 'snowflake'), L('M24 4v40M6.7 14l34.6 20M41.3 14 6.7 34M19 8l5 5 5-5M19 40l5-5 5 5M7 21l7-3-1-7M41 27l-7 3 1 7M41 21l-7-3 1-7M7 27l7 3-1 7', '#4a9fd8', 3)],
    [tt('Tasse', 'cup'), P('M7 18h28v13a11 11 0 0 1-11 11h-6A11 11 0 0 1 7 31z', '#d96f8c') + `<path d="M35 22h3a5 5 0 0 1 0 11h-4" fill="none" stroke="#d96f8c" stroke-width="4"/>` + L('M15 12c-3-3 3-4 0-8M25 12c-3-3 3-4 0-8', '#9aafb8', 2.8)],
  ];
  const pic = m => `<svg viewBox="0 0 48 48" aria-hidden="true">${PICS[m][1]}</svg>`;
  let S, api, box, bar, cards = [], timer = 0, focusAt = 0, cols = 4, last = '';

  function start(stage, a, state) {
    stop();
    S = state; api = a; focusAt = 0; last = '';
    box = document.createElement('div');
    box.className = 'pa' + (R.two(S) ? ' t' + S.turn : '');
    box.setAttribute('role', 'group');
    cards = S.cards.map((m, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<span class="in"><span class="front">${pic(m)}</span><span class="back"></span></span>`;
      b.onclick = () => { focusAt = i; flip(i); };
      box.append(b);
      return b;
    });
    // Zu zweit: Leiste über dem gemeinsamen Brett, die zeigt, wer dran ist
    bar = null;
    if (R.two(S)) {
      bar = document.createElement('div');
      bar.className = 'pa-bar'; bar.setAttribute('role', 'status');
      bar.innerHTML = [1, 2].map(p => `<div class="p${p}"><span><b>${p === 1 ? tt('Gelb', 'Yellow') : tt('Violett', 'Purple')}</b><small></small></span><strong></strong></div>`).join('');
    }
    stage.replaceChildren(...(bar ? [bar, box] : [box]));
    resize(); render();
  }
  function stop() { clearTimeout(timer); timer = 0; }

  // Spaltenzahl so wählen, dass die Karten möglichst groß werden
  function resize() {
    const st = box.parentElement, n = S.cards.length, w = st.clientWidth - 20, h = st.clientHeight - 20 - (bar ? bar.offsetHeight + 16 : 0), gap = w < 520 ? 6 : 10;
    let best = 0;
    for (let c = 3; c <= 9; c++) if (n % c === 0) {
      const r = n / c, s = Math.floor(Math.min((w - gap * (c - 1)) / c, (h - gap * (r - 1)) / r, 132));
      if (s > best) { best = s; cols = c; }
    }
    box.style.cssText = `--s:${Math.max(40, best)}px;gap:${gap}px;grid-template-columns:repeat(${cols}, var(--s))`;
  }
  function render() {
    cards.forEach((b, i) => {
      const seen = S.found[i] || S.up.includes(i);
      b.className = (seen ? 'up ' : '') + (S.found[i] ? 'found' + (R.two(S) ? ' f' + S.found[i] : '') : '');
      b.tabIndex = i === focusAt ? 0 : -1;
      const where = tt(`Reihe ${Math.floor(i / cols) + 1}, Karte ${i % cols + 1}: `, `Row ${Math.floor(i / cols) + 1}, card ${i % cols + 1}: `);
      b.setAttribute('aria-label', where + (seen ? PICS[S.cards[i]][0] + (S.found[i] ? tt(', gefunden', ', found') : '') : tt('verdeckt', 'face down')));
    });
    const [a, z] = R.score(S), over = S.status === 'gewonnen';
    box.className = 'pa' + (bar && !over ? ' t' + S.turn : '');
    if (bar) [a, z].forEach((n, k) => {
      const el = bar.children[k], on = !over && S.turn === k + 1;
      el.classList.toggle('on', on);
      el.querySelector('strong').textContent = n;
      el.querySelector('small').textContent = over ? (n === Math.max(a, z) ? tt('gewinnt', 'wins') : '') : !on ? tt('wartet', 'waiting')
        : last === 'paar' ? tt('Paar! Noch einmal', 'A pair! Go again') : last === 'falsch' ? tt('kein Paar', 'no match') : tt('ist dran', 'your turn');
    });
    api.facts([[`${a + z}/${S.cards.length / 2}`, tt('Paare', 'Pairs')], [S.moves, tt('Züge', 'Moves')]]);
    api.tools([]);
  }
  function cover() { stop(); if (!R.close(S)) return; last = ''; render(); api.save(); }
  function flip(i) {
    // Zu zweit dreht der erste Tipp nach einem Fehlversuch nur die Karten um, sonst zöge man versehentlich schon für den anderen
    if (R.two(S) && S.up.length === 2) return cover();
    const fresh = S.status === 'neu', r = R.flip(S, i);
    if (!r) return;
    stop();
    last = r;
    if (fresh) api.started();
    render();
    if (S.status === 'gewonnen') {
      // Die Paare hüpfen gemeinsam, eines nach dem anderen
      const order = [...new Set(S.cards)]; Feier.run(() => Feier.hop(cards, k => order.indexOf(S.cards[k]) * 130, { up: .2, ms: 700, turn: 360 }));
      if (!R.two(S)) return api.won(tt(`${S.moves} Züge`, `${S.moves} moves`));
      const [a, z] = R.score(S);
      return api.finished(a > z ? tt('Gelb gewinnt!', 'Yellow wins!') : tt('Violett gewinnt!', 'Purple wins!'), `${Math.max(a, z)} : ${Math.min(a, z)}`, true);
    }
    api.sound(r === 'paar' ? 'ablegen' : 'karte');
    if (r === 'falsch') timer = setTimeout(cover, R.two(S) ? SHOW_TWO : SHOW_MS);
    api.save();
  }
  function key(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (!step) return false;
    const k = focusAt + step, side = Math.abs(step) === 1 && Math.floor(k / cols) !== Math.floor(focusAt / cols);
    if (box.contains(document.activeElement) && k >= 0 && k < cards.length && !side) focusAt = k;
    cards.forEach((b, i) => { b.tabIndex = i === focusAt ? 0 : -1; });
    cards[focusAt].focus();
    return true;
  }

  return {
    id: 'paare', name: tt('Paare finden', 'Find the Pairs'), text: tt('Aufdecken, merken, wiederfinden – allein oder zu zweit.', 'Turn over, remember, match – alone or with a friend.'),
    levels: [['klein', tt('8 Paare', '8 pairs')], ['mittel', tt('12 Paare', '12 pairs')], ['gross', tt('18 Paare', '18 pairs')], ['zuzweit', tt('Zu zweit', 'Two players')]],
    uncounted: ['zuzweit'],
    help: tt(`
      <p>Alle Karten liegen verdeckt, jedes Bild gibt es zweimal. Decke zwei Karten auf: Sind sie gleich, bleiben sie liegen. Sonst drehen sie sich wieder um.</p>
      <ul><li>Merk dir, wo welches Bild war, und finde alle Paare mit möglichst wenigen Zügen.</li>
      <li><b>Zu zweit</b> spielt ihr auf demselben Brett mit 15 Paaren. Wer ein Paar findet, ist noch einmal dran, nach einem Fehlversuch wechselt es. Die Leiste oben und der Rahmen in Gelb oder Violett zeigen, wer dran ist.</li>
      <li>Du musst nicht warten, bis sich zwei falsche Karten umgedreht haben: Allein tippst du einfach die nächste an, zu zweit dreht ein Tipp sie sofort um.</li></ul>
      <h3>Tastatur</h3>
      <ul><li>Pfeiltasten wählen eine Karte, <kbd>Enter</kbd> deckt sie auf</li></ul>`, `
      <p>All cards lie face down, and every picture appears twice. Turn over two cards: if they match, they stay. If not, they turn back.</p>
      <ul><li>Remember where each picture was and find all pairs in as few moves as you can.</li>
      <li>With <b>Two players</b> you share one board with 15 pairs. Find a pair and you go again; after a miss the turn passes. The bar at the top and the yellow or purple frame show whose turn it is.</li>
      <li>There is no need to wait for two wrong cards to turn back: playing alone, just tap the next one; with two players, a tap turns them back at once.</li></ul>
      <h3>Keyboard</h3>
      <ul><li>Arrow keys choose a card, <kbd>Enter</kbd> turns it over</li></ul>`),
    preview() {
      const map = [[-1, 0, -1, 9, -1], [2, -1, -1, 0, 7]], s = 66;
      let o = '';
      map.forEach((row, y) => row.forEach((m, x) => {
        const X = -17 + x * (s + 4), Y = 16 + y * (s + 4);
        o += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" rx="9" fill="${m < 0 ? 'var(--cover)' : 'var(--card)'}"/>`;
        o += m < 0 ? `<path d="M${X + 33} ${Y + 18}l15 15-15 15-15-15z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>` : `<g transform="translate(${X + 11} ${Y + 11}) scale(.92)">${PICS[m][1]}</g>`;
      }));
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--cover2)', PICS,
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
