'use strict';
// ---------------------------------------------------------------------------
// Solitär – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Jede Karte ist ein festes Element, das layout() nur verschiebt – dadurch gleiten die Karten von selbst.
// ---------------------------------------------------------------------------
const Solitaer = (() => {
  const R = SolitaerRegeln;
  const RANKS = [tt('A', 'A'), '2', '3', '4', '5', '6', '7', '8', '9', '10', tt('B', 'J'), tt('D', 'Q'), tt('K', 'K')];
  const RANK_NAMES = tt(['Ass', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Bube', 'Dame', 'König'], ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king']);
  const SUIT_NAMES = tt(['Kreuz', 'Karo', 'Herz', 'Pik'], ['clubs', 'diamonds', 'hearts', 'spades']);
  let S, api, box, cards = [], stock, founds = [], geo = {}, pos = [], place = [], drag = null, finishing = 0, tipTimer = 0;
  const cardName = c => tt(`${SUIT_NAMES[R.suit(c)]} ${RANK_NAMES[R.rank(c)]}`, `${RANK_NAMES[R.rank(c)]} of ${SUIT_NAMES[R.suit(c)]}`);
  const use = id => `<svg><use href="#${id}"/></svg>`;

  function start(stage, a, state) {
    stop();
    S = state; api = a; drag = null; pos = []; place = [];
    box = document.createElement('div');
    box.className = 'so';
    stock = document.createElement('button');
    stock.className = 'slot';
    stock.innerHTML = '<svg class="ic"><use href="#i-again"/></svg>';
    stock.onclick = () => drawCard();
    founds = [0, 1, 2, 3].map(s => { const d = document.createElement('div'); d.className = 'slot'; d.innerHTML = use('s' + s); return d; });
    const cols = [...Array(7)].map(() => { const d = document.createElement('div'); d.className = 'slot'; return d; });
    cards = [...Array(52).keys()].map(c => {
      const d = document.createElement('div'), r = R.rank(c);
      d.className = 'card'; d.dataset.c = c;
      d.innerHTML = `<div class="in"><div class="front${R.red(c) ? ' r' : ''}"><div class="ix">${RANKS[r]}${use('s' + R.suit(c))}</div>` +
        `<div class="mid">${use(r > 9 ? 'c' + r : 's' + R.suit(c))}</div></div><div class="back"></div></div>`;
      return d;
    });
    box.append(stock, ...founds, ...cols, ...cards);
    box.cols = cols;
    stage.replaceChildren(box);
    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerup', onUp);
    box.addEventListener('pointercancel', () => { if (drag) { drag = null; layout(); } });
    resize();
  }
  function stop() { clearInterval(finishing); finishing = 0; clearTimeout(tipTimer); }

  // ---------------------------------------------------------------- Lage der Karten
  function resize() {
    const st = box.parentElement, W = Math.min(st.clientWidth - 16, 900), H = st.clientHeight - 20;
    const gap = W < 520 ? 4 : 14, cw = Math.floor(Math.min((W - 6 * gap) / 7, Math.max(44, H / 5.2), 112)), ch = Math.round(cw * 1.4);
    geo = { gap, cw, ch, W: 7 * cw + 6 * gap, H, top: ch + Math.max(12, gap * 1.5) };
    box.style.cssText = `width:${geo.W}px;height:${H}px;--cw:${cw}px;--ch:${ch}px`;
    const slot = (el, c, y) => { el.style.transform = `translate(${colX(c)}px, ${y}px)`; };
    slot(stock, 0, 0);
    founds.forEach((el, s) => slot(el, 3 + s, 0));
    box.cols.forEach((el, c) => slot(el, c, geo.top));
    layout();
  }
  const colX = c => c * (geo.cw + geo.gap);

  function layout() {
    const { cw, ch } = geo, old = pos;
    pos = []; place = [];
    const put = (c, x, y, z, up, at) => { pos[c] = { x, y, z, up }; place[c] = at; };
    S.stock.forEach((c, k) => put(c, -Math.min(2, Math.floor((S.stock.length - 1 - k) / 8)), 0, k, false, { p: 's' }));
    const fan = R.LEVELS[S.level].draw === 3 ? 3 : 1, shown = Math.min(fan, S.waste.length);
    S.waste.forEach((c, k) => {
      const n = Math.max(0, k - (S.waste.length - shown));
      put(c, colX(1) + n * cw * .36, 0, k, true, k === S.waste.length - 1 ? { p: 'w' } : null);
    });
    S.found.forEach((n, s) => { for (let r = 0; r < n; r++) put(s * 13 + r, colX(3 + s), 0, r, true, r === n - 1 ? { p: 'f', s } : null); });
    let bottom = 0;
    S.tab.forEach((col, c) => {
      // Lange Spalten rücken zusammen, damit alles auf den Bildschirm passt
      const room = geo.H - geo.top - ch, want = col.d.length * ch * .14 + Math.max(0, col.u.length - 1) * ch * .3;
      const f = want > room ? Math.max(.45, room / want) : 1;
      let y = geo.top;
      col.d.forEach((k, i) => { put(k, colX(c), y, i, false, null); y += ch * .14 * f; });
      col.u.forEach((k, i) => { put(k, colX(c), y, 20 + i, true, { p: 't', c, i }); y += ch * .3 * f; });
      bottom = Math.max(bottom, y + ch * .7);
    });
    box.style.height = Math.max(geo.H, bottom) + 'px';
    cards.forEach((el, c) => {
      const p = pos[c], o = old[c], moved = o && (Math.abs(o.x - p.x) > 3 || o.y !== p.y);
      el.classList.remove('drag');
      el.classList.toggle('up', p.up);
      el.classList.toggle('deep', !place[c] || (place[c].p === 's' && c !== S.stock[S.stock.length - 1]));
      el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      // Während die Karte gleitet, liegt sie über allen anderen
      el.style.zIndex = p.z + (moved ? 100 : 0);
      if (moved) setTimeout(() => { if (pos[c] === p) el.style.zIndex = p.z; }, 210);
      const at = place[c], live = at && at.p !== 's';
      if (live) { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', cardName(c)); el.removeAttribute('aria-hidden'); }
      else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); el.setAttribute('aria-hidden', 'true'); }
    });
    stock.setAttribute('aria-label', S.stock.length ? tt(`Vom Stapel ziehen, noch ${S.stock.length}`, `Draw from stock, ${S.stock.length} left`) : tt('Ablage wieder zum Stapel machen', 'Turn the waste back into the stock'));
    api.facts([[S.moves, tt('Züge', 'Moves')]]);
    api.tools([
      { id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !S.undo.length || S.status === 'gewonnen' || !!finishing, run: undo },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: S.status === 'gewonnen' || !!finishing, run: showHint },
      { id: 'nochmal', icon: 'i-again', label: tt('Von vorn', 'Restart'), off: S.status === 'neu', run: () => api.restart(R.create(S.level, S.seed)) },
      ...(R.canFinish(S) && !finishing ? [{ id: 'fertig', icon: 'i-end', label: tt('Fertig ablegen', 'Finish'), keep: true, run: finish }] : []),
    ]);
  }

  // ---------------------------------------------------------------- Züge
  function after(sound, fresh) {
    if (fresh) api.started();
    api.sound(sound); clearTip(); layout();
    if (S.status === 'gewonnen') { stop(); layout(); api.won(tt(`${S.moves} Züge`, `${S.moves} moves`)); Feier.run(goodbye); } else api.save();
  }
  // Die fertigen Stapel springen davon, Karte für Karte
  function goodbye() {
    const stage = box.parentElement, r = stage.getBoundingClientRect(), k = stage.offsetWidth / (r.width || 1), kings = [...box.querySelectorAll('.card')].filter(c => c.classList.contains('up')).map(c => c.getBoundingClientRect()).filter((q, i, all) => all.findIndex(z => Math.abs(z.left - q.left) < 3) === i).sort((a, b) => a.left - b.left).slice(0, 4);
    if (kings.length === 4) Feier.cards(stage, kings.map(q => ({ x: (q.left - r.left) * k, y: (q.top - r.top) * k })), kings[0].width * k, kings[0].height * k, RANKS);
  }
  function doMove(from, to) {
    const fresh = S.status === 'neu';
    if (!to || !R.move(S, from, to)) return false;
    after(to.p === 'f' ? 'ablegen' : 'karte', fresh);
    return true;
  }
  function drawCard() { const fresh = S.status === 'neu', turn = !S.stock.length; if (!finishing && R.draw(S)) after(turn ? 'mischen' : 'karte', fresh); }
  function undo() { if (!finishing && R.undo(S)) { api.sound('karte'); clearTip(); layout(); api.save(); } }
  function finish() {
    if (finishing || !R.canFinish(S)) return;
    finishing = setInterval(() => {
      if (!R.finishStep(S)) { stop(); layout(); return; }
      after('ablegen');
    }, 110);
    layout();
  }
  function clearTip() { clearTimeout(tipTimer); box.querySelectorAll('.tip').forEach(el => el.classList.remove('tip')); }
  function showHint() {
    if (finishing) return;
    clearTip();
    const h = R.hint(S);
    if (!h) { if (S.status !== 'gewonnen') api.toast(tt('Kein hilfreicher Zug in Sicht. Geh ein paar Züge zurück oder gib neu.', 'No helpful move in sight. Undo a few moves or deal again.')); return; }
    if (h.draw) (S.stock.length ? cards[S.stock[S.stock.length - 1]] : stock).classList.add('tip');
    else {
      R.cardsAt(S, h.from).forEach(c => cards[c].classList.add('tip'));
      if (h.to.p === 'f') (S.found[h.to.s] ? cards[h.to.s * 13 + S.found[h.to.s] - 1] : founds[h.to.s]).classList.add('tip');
      else { const u = S.tab[h.to.c].u; (u.length ? cards[u[u.length - 1]] : box.cols[h.to.c]).classList.add('tip'); }
    }
    tipTimer = setTimeout(clearTip, 2600);
  }
  function tap(c) {
    const at = place[c];
    if (!at) return;
    if (at.p !== 'f' && at.p !== 's' && !doMove(at, R.bestTarget(S, at))) api.sound('falsch');
  }

  // ---------------------------------------------------------------- Ziehen mit Maus oder Finger
  function onDown(e) {
    const el = e.target.closest('.card');
    if (!el || drag || finishing || e.button) return;
    // Auf dem Platz des Stapels heißt jeder Druck „ziehen“ – auch wenn dort gerade noch die vorige Karte wegfliegt
    const b = box.getBoundingClientRect(), onStock = e.clientX - b.left < geo.cw && e.clientY - b.top < geo.ch;
    const c = +el.dataset.c, at = onStock ? { p: 's' } : place[c];
    if (!at) return;
    drag = { id: e.pointerId, c, at, x: e.clientX, y: e.clientY, list: at.p === 's' ? [] : R.cardsAt(S, at), on: false };
    box.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id || !drag.list.length) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 7) return;
    if (!drag.on) { drag.on = true; clearTip(); }
    drag.dx = dx; drag.dy = dy;
    drag.list.forEach((c, k) => {
      const el = cards[c];
      el.classList.add('drag'); el.style.zIndex = 200 + k;
      el.style.transform = `translate(${pos[c].x + dx}px, ${pos[c].y + dy}px)`;
    });
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.on) return d.at.p === 's' ? drawCard() : tap(d.c);
    // Ziel ist der erlaubte Platz, den die gezogene Karte am weitesten überdeckt
    const x = pos[d.c].x + d.dx, y = pos[d.c].y + d.dy, { cw, ch } = geo;
    let best = null, area = 0;
    const test = (to, tx, ty, th) => {
      const w = Math.min(x + cw, tx + cw) - Math.max(x, tx), h = Math.min(y + ch, ty + th) - Math.max(y, ty);
      if (w > 0 && h > 0 && w * h > area && R.canMove(S, d.at, to)) { area = w * h; best = to; }
    };
    for (let s = 0; s < 4; s++) test({ p: 'f', s: R.suit(d.c) }, colX(3 + s), 0, ch);   // jeder Zielplatz nimmt die Karte an
    for (let c = 0; c < 7; c++) {
      const u = S.tab[c].u, last = u.length ? pos[u[u.length - 1]].y : geo.top;
      test({ p: 't', c }, colX(c), geo.top, last - geo.top + ch * 1.4);
    }
    if (!doMove(d.at, best)) layout();
  }
  function key(e) {
    const k = e.key.toLowerCase(), el = document.activeElement;
    // Leertaste zieht immer: Eine angeklickte Karte behält den Fokus und würde sonst statt des Stapels ausgelöst
    if (k === 'enter' && el && el.classList.contains('card')) { tap(+el.dataset.c); return true; }
    if (k === ' ' && !(el && el.closest('button, select'))) { drawCard(); return true; }
    if (k === 'u' || k === 'z') { undo(); return true; }
    if (k === 't' || k === 'h') { showHint(); return true; }
    return false;
  }

  return {
    id: 'solitaer', name: tt('Solitär', 'Solitaire'), text: tt('Der Klassiker mit 52 Karten: sortieren und ablegen.', 'The 52-card classic: sort them and send them home.'),
    levels: [['eins', tt('1 Karte ziehen', 'Draw 1')], ['drei', tt('3 Karten ziehen', 'Draw 3')]],
    help: tt(`
      <p>Lege alle 52 Karten oben rechts ab: je Farbe vom Ass bis zum König.</p>
      <ul><li>In den sieben Spalten legst du Karten <b>absteigend</b> und <b>abwechselnd rot und schwarz</b> an, auch ganze Reihen.</li>
      <li>Liegt eine verdeckte Karte frei, dreht sie sich um.</li>
      <li>In eine leere Spalte darf nur ein König.</li>
      <li>Der Stapel oben links liefert Nachschub und lässt sich beliebig oft durchblättern.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Antippen:</b> Die Karte geht an den besten erlaubten Platz.</li>
      <li><b>Ziehen:</b> Du bestimmst den Platz selbst.</li>
      <li><b>Tastatur:</b> <kbd>Leertaste</kbd> ziehen, <kbd>Tab</kbd> und <kbd>Enter</kbd> Karte spielen, <kbd>U</kbd> zurück, <kbd>T</kbd> Tipp</li></ul>
      <p>Nicht jede Partie geht auf. Mit „Von vorn“ spielst du dieselben Karten noch einmal.</p>`, `
      <p>Move all 52 cards to the top right: each suit from ace to king.</p>
      <ul><li>In the seven columns, build <b>downwards</b> in <b>alternating red and black</b>. You can move whole runs.</li>
      <li>When a face-down card is exposed, it turns over.</li>
      <li>Only a king may go into an empty column.</li>
      <li>The stock at the top left gives you more cards, and you can go through it as often as you like.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Tap:</b> the card goes to the best legal spot.</li>
      <li><b>Drag:</b> you choose the spot.</li>
      <li><b>Keyboard:</b> <kbd>Space</kbd> to draw, <kbd>Tab</kbd> and <kbd>Enter</kbd> to play a card, <kbd>U</kbd> to undo, <kbd>H</kbd> for a hint</li></ul>
      <p>Not every deal can be won. “Restart” gives you the same cards again.</p>`),
    preview() {
      const card = (x, y, rot, r, suit) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-37" y="-52" width="74" height="104" rx="8" fill="var(--card)" stroke="var(--card-line)"/>
        <g color="var(--card-${suit === 1 || suit === 2 ? 'red' : 'black'})"><text x="-29" y="-26" font-size="25" font-weight="700" fill="currentColor">${RANKS[r]}</text>
        <use href="#s${suit}" x="8" y="-45" width="19" height="19"/><use href="#${r > 9 ? 'c' + r : 's' + suit}" x="-21" y="-8" width="42" height="42"/></g></g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${card(82, 100, -17, 12, 3)}${card(131, 88, -6, 11, 2)}${card(181, 88, 6, 10, 0)}${card(230, 100, 17, 0, 1)}</svg>`;
    },
    picbg: 'var(--felt)',
    create: level => R.create(level, newSeed()),
    sanitize: R.sanitize, forSave: R.forSave, start, stop, resize, key,
  };
})();
