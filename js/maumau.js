'use strict';
// ---------------------------------------------------------------------------
// Mau-Mau – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Alle 32 Karten sind Elemente, die von Platz zu Platz fliegen (wie im Solitär, dieselben Kartenbilder).
// ---------------------------------------------------------------------------
const MauMau = (() => {
  const R = MauMauRegeln, THINK = 950, MERCY = 2100;      // MERCY: so lange wartet der Nächste, wenn man selbst noch „Mau“ sagen müsste
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const RANKS = ['7', '8', '9', '10', tt('B', 'J'), tt('D', 'Q'), tt('K', 'K'), tt('A', 'A')], RANK_NAMES = tt(['Sieben', 'Acht', 'Neun', 'Zehn', 'Bube', 'Dame', 'König', 'Ass'], ['seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace']);
  const SUITS = tt(['Kreuz', 'Karo', 'Herz', 'Pik'], ['clubs', 'diamonds', 'hearts', 'spades']), cardName = c => tt(`${SUITS[R.suit(c)]} ${RANK_NAMES[R.rank(c)]}`, `${RANK_NAMES[R.rank(c)]} of ${SUITS[R.suit(c)]}`);
  const use = id => `<svg><use href="#${id}"/></svg>`, red = s => s === 1 || s === 2;
  // Die Mitspieler: Name, Gesicht, was sie sagen
  const F = (skin, more) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="var(--panel2)"/>${more[0]}<ellipse cx="32" cy="34" rx="16" ry="18" fill="${skin}"/>${more[1]}</svg>`;
  const eyes = '<g fill="#26323a"><circle cx="25.5" cy="33" r="2.1"/><circle cx="38.5" cy="33" r="2.1"/></g>', smile = '<path d="M25 42q7 6 14 0" fill="none" stroke="#8a4238" stroke-width="2.2" stroke-linecap="round"/>';
  const CAST = {
    hedwig: { name: 'Hedwig', face: F('#f3cfae', ['<g fill="#d9dde3"><circle cx="32" cy="15" r="9"/><circle cx="17" cy="27" r="9"/><circle cx="47" cy="27" r="9"/><circle cx="23" cy="18" r="9"/><circle cx="41" cy="18" r="9"/></g>', `<g fill="none" stroke="#7a5a9a" stroke-width="2"><circle cx="25.5" cy="33" r="5.5"/><circle cx="38.5" cy="33" r="5.5"/><path d="M31 33h2"/></g>${eyes}${smile}<circle cx="20" cy="40" r="3" fill="#f0a890" opacity=".7"/><circle cx="44" cy="40" r="3" fill="#f0a890" opacity=".7"/>`]),
      say: tt({ mau: ['Mau! Ha, dran gedacht.', 'Mau, ihr Lieben.'], vergessen: ['Ach herrje, das Mau!', 'Was sollte ich noch gleich sagen?', 'Hätte mich ja mal einer erinnern können.'], sieben: ['Bitte sehr, zwei für dich.'], au: ['Na, vielen Dank auch.'], sieg: ['Mau-Mau! Wer möchte Kuchen?'], pech: ['Ich hole mal Kekse.'] }, { mau: ['Mau! Ha, I remembered.', 'Mau, my dears.'], vergessen: ['Oh dear, the Mau!', 'What was I supposed to say again?', 'Somebody might have reminded me.'], sieben: ['Here you are, two for you.'], au: ['Well, thank you very much.'], sieg: ['Mau-Mau! Who wants cake?'], pech: ['I will fetch some biscuits.'] }) },
    kurt: { name: 'Kurt', face: F('#e9b98f', ['<path d="M14 30c-2-18 38-18 36 0z" fill="#4a3426"/>', `<path d="M12 24h40l-4-9c-8-6-24-6-32 0z" fill="#2f6d8a"/><path d="M12 24h40v3H12z" fill="#24556c"/>${eyes}<path d="M21 41c4-5 18-5 22 0-3 5-7 3-11 1-4 2-8 4-11-1z" fill="#4a3426"/>`]),
      say: tt({ mau: ['Mau.', 'Mau. Nur dass ihr es wisst.'], vergessen: ['Moment, ich hatte Mau gedacht!'], sieben: ['Zwei Karten. Gern geschehen.'], au: ['Das merke ich mir.'], bube: ['Den hatte ich mir aufgehoben.', 'Ein Bube. Es tut mir fast leid.'], sieg: ['Mau-Mau. Alles nach Plan.'], pech: ['Und ich sitze hier mit den Buben.'] }, { mau: ['Mau.', 'Mau. Just so you know.'], vergessen: ['Wait, I was thinking Mau!'], sieben: ['Two cards. You are welcome.'], au: ['I will remember that.'], bube: ['I was saving that one.', 'A jack. I am almost sorry.'], sieg: ['Mau-Mau. All according to plan.'], pech: ['And here I sit with all the jacks.'] }) },
    zoe: { name: 'Zoe', face: F('#c98d62', ['<path d="M12 44C6 14 22 8 32 8s26 6 20 36c-4 4-36 4-40 0z" fill="#7a2f5a"/>', `<path d="M16 30c2-14 30-14 32 0-8-7-14-8-20-9-3 4-7 7-12 9z" fill="#7a2f5a"/>${eyes}<path d="M25 41q8 7 14-1" fill="none" stroke="#7a2f30" stroke-width="2.2" stroke-linecap="round"/><circle cx="15.5" cy="42" r="2.6" fill="#ffd23f"/><circle cx="48.5" cy="42" r="2.6" fill="#ffd23f"/>`]),
      say: tt({ mau: ['Mau! Zieht euch warm an.', 'Mau, Leute!'], vergessen: ['Mist. Mau. Zählt das noch?'], sieben: ['Zwei! Zwei! Zwei!', 'Hast du Platz für zwei mehr?'], acht: ['Aussetzen, bitte.', 'Du machst mal Pause.'], au: ['Das kriegst du zurück!'], sieg: ['Mau-Mau! Noch eine Runde!'], pech: ['Unfair. Noch mal!'] }, { mau: ['Mau! Brace yourselves.', 'Mau, people!'], vergessen: ['Damn. Mau. Does that still count?'], sieben: ['Two! Two! Two!', 'Got room for two more?'], acht: ['Sit this one out, please.', 'You take a break.'], au: ['You will get that back!'], sieg: ['Mau-Mau! One more round!'], pech: ['Unfair. Again!'] }) },
    blum: { name: tt('Herr Blum', 'Mr Blum'), face: F('#f0c8a4', ['<path d="M15 32c-3-16 6-20 17-20s20 4 17 20z" fill="#8a8f98"/>', `<path d="M18 27c6-6 22-6 28 0-4-10-24-10-28 0z" fill="#f0c8a4"/>${eyes}<path d="M21 28.5l8-1M35 27.5l8 1" stroke="#6b7079" stroke-width="2.2" stroke-linecap="round"/><path d="M27 43h10" stroke="#8a4238" stroke-width="2.2" stroke-linecap="round"/><path d="M26 52l6 3 6-3v7l-6-3-6 3z" fill="#b02a3c"/>`]),
      say: tt({ mau: ['Mau. Wie zu erwarten war.', 'Mau. Rechnerisch logisch.'], vergessen: ['Ein Rechenfehler. Unerhört.'], sieben: ['Zwei Karten, statistisch fällig.'], au: ['Das war nicht vorgesehen.'], sieg: ['Mau-Mau. Quod erat demonstrandum.'], pech: ['Ich prüfe das noch einmal nach.'] }, { mau: ['Mau. As was to be expected.', 'Mau. Mathematically sound.'], vergessen: ['A miscalculation. Outrageous.'], sieben: ['Two cards, statistically overdue.'], au: ['That was not foreseen.'], sieg: ['Mau-Mau. Quod erat demonstrandum.'], pech: ['I shall check that again.'] }) },
  };
  let S, api, box, seatEls = [], cards = [], bar, msg, bMau, bDraw, timer = 0, W = 0, H = 0, cw = 0, ch = 0, flat = false, wishing = null, bubbles = [], note = '';
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const mine = () => S.turn === 0 && S.ended === null && !over();
  const nameOf = p => (p ? CAST[S.who[p - 1]].name : tt('Du', 'You'));

  function start(stage, a, state) {
    stop();
    S = state; api = a; wishing = null; note = ''; W = 0; bubbles = [];
    box = document.createElement('div'); box.className = 'mm s' + S.hands.length;
    box.innerHTML = `${S.who.map((w, k) => `<div class="seat${S.who.length > 1 && !k ? ' first' : S.who.length > 1 && k === S.who.length - 1 ? ' last' : ''}" data-p="${k + 1}"><span class="face">${CAST[w].face}</span><b>${CAST[w].name}</b><i></i><span class="say" hidden></span></div>`).join('')}
      <div class="wish" hidden></div><p class="msg" role="status"></p><div class="mb"><button class="mau">Mau!</button><button class="primary dr"></button></div><div class="over" hidden></div>`;
    seatEls = [null, ...box.querySelectorAll('.seat')]; msg = box.querySelector('.msg'); bar = box.querySelector('.mb'); [bMau, bDraw] = bar.children;
    bMau.onclick = sayMau; bDraw.onclick = drawOrPass;
    cards = [...Array(32).keys()].map(c => {
      const d = document.createElement('div'), r = R.rank(c); d.className = 'card'; d.dataset.c = c;
      d.innerHTML = `<div class="in"><div class="front${red(R.suit(c)) ? ' r' : ''}"><div class="ix">${RANKS[r]}${use('s' + R.suit(c))}</div><div class="mid">${use(r >= 4 && r <= 6 ? 'c' + (r + 6) : 's' + R.suit(c))}</div></div><div class="back"></div></div>`;
      d.onclick = () => tap(c); return d;
    });
    box.append(...cards); stage.replaceChildren(box);
    resize(); layout(true); render(); if (S.ended !== null) summary(); else next();
  }
  function stop() { clearTimeout(timer); timer = 0; bubbles.forEach(clearTimeout); bubbles = []; }

  // ---------------------------------------------------------------- Züge
  function tap(c) {
    if (S.stock.includes(c)) return drawOrPass();
    if (!mine() || wishing !== null || !S.hands[0].includes(c)) return;
    if (!R.fits(S, c)) { api.sound('falsch'); cards[c].classList.remove('no'); void cards[c].offsetWidth; cards[c].classList.add('no'); return; }
    if (R.rank(c) === R.BUBE && S.hands[0].length > 1) { wishing = c; render(); const b = box.querySelector('.wish button'); if (b) b.focus({ preventScroll: true }); return; }
    lay(c, null);
  }
  function lay(c, wish) {
    const fresh = S.status === 'neu', p = S.turn, owed = S.owe, r = R.play(S, c, wish); wishing = null; if (!r) return render();
    if (fresh) api.started();
    api.sound(R.rank(c) === R.SIEBEN ? 'knall' : 'karte'); note = '';
    if (r.caught >= 0) caught(r.caught);
    const k = R.rank(c), foe = p ? S.who[p - 1] : null;
    if (r.won) return endRound(p);
    if (foe && Math.random() < .55) { if (k === R.SIEBEN) speak(p, 'sieben'); else if (k === R.ACHT) speak(p, 'acht'); else if (k === R.BUBE) speak(p, 'bube'); }
    if (k === R.BUBE) note = tt(`${nameOf(p)} ${p ? 'wünscht' : 'wünschst'} sich ${SUITS[wish]}.`, `${nameOf(p)} ${p ? 'asks' : 'ask'} for ${SUITS[wish]}.`).replace(/^Du wünschst sich/, 'Du wünschst dir');
    if (r.skipped >= 0) note = r.skipped ? tt(`${nameOf(r.skipped)} setzt aus.`, `${nameOf(r.skipped)} misses a turn.`) : tt('Du setzt aus.', 'You miss a turn.');
    if (k === R.SIEBEN && owed) note = tt(`Gestapelt: schon ${S.owe} Karten!`, `Stacked: ${S.owe} cards by now!`);
    done();
  }
  function drawOrPass() {
    if (!mine() || wishing !== null) return;
    if (S.drawn) { if (!R.skip(S)) return; note = ''; return done(); }
    pull();
  }
  function pull() {
    const fresh = S.status === 'neu', p = S.turn, r = R.draw(S); if (!r) return;
    if (fresh) api.started();
    api.sound(r.took > 1 ? 'schieben' : 'karte'); note = '';
    if (r.caught >= 0) caught(r.caught);
    if (r.fine) { note = p ? tt(`${nameOf(p)} zieht ${r.took} Karten.`, `${nameOf(p)} draws ${r.took} cards.`) : tt(`Du ziehst ${r.took} Karten.`, `You draw ${r.took} cards.`); if (p) speak(p, 'au'); }
    else if (!p) note = r.passed ? tt('Passt nicht, der Nächste ist dran.', 'No match, next player.') : tt('Die passt! Leg sie, oder gib weiter.', 'That one fits! Play it or pass.');
    done();
  }
  function caught(p) { note = p ? tt(`${nameOf(p)} hat „Mau“ vergessen: zwei Karten!`, `${nameOf(p)} forgot to say “Mau”: two cards!`) : tt('Du hast „Mau“ vergessen: zwei Karten!', 'You forgot to say “Mau”: two cards!'); api.sound('falsch'); if (p) speak(p, 'vergessen'); else api.toast(note); }
  function sayMau() { if (!R.say(S, 0)) return; api.sound('klopfen'); speak(0, 'mau'); render(); api.save(); }
  const done = () => { layout(); render(); api.save(); next(); };
  // Der Computer ist dran: kurz überlegen, dann spielen
  function next() {
    clearTimeout(timer); if (over() || S.ended !== null || S.turn === 0) return;
    const wait = S.rules.mau && S.hands[0].length === 1 && !S.said[0] ? MERCY : THINK + Math.random() * 500;
    timer = setTimeout(() => {
      const p = S.turn, a = R.decide(R.view(S, p), S.who[p - 1], Math.random);
      if (a.play === undefined) { if (a.draw) pull(); else { R.skip(S); note = ''; done(); } return; }
      if (a.mau && R.say(S, p)) speak(p, 'mau');
      lay(a.play, a.wish);
    }, wait);
  }
  function speak(p, what) {
    if (!p) { api.toast('„Mau!“'.replace(/[„“]/g, q => (EN ? (q === '„' ? '“' : '”') : q))); return; }
    const list = CAST[S.who[p - 1]].say[what], el = seatEls[p].querySelector('.say'); if (!list) return;
    el.textContent = list[Math.floor(Math.random() * list.length)]; el.hidden = false; clearTimeout(bubbles[p]); bubbles[p] = setTimeout(() => { el.hidden = true; }, 2600);
    if (what === 'mau') api.sound('klopfen');
  }

  // ---------------------------------------------------------------- Ende einer Runde
  function endRound(p) {
    layout(); render(); if (p) speak(p, 'sieg'); const others = S.who.map((w, k) => k + 1).filter(k => k !== p); if (others.length && Math.random() < .6) speak(others[Math.floor(Math.random() * others.length)], 'pech');
    api.save(); if (!over()) api.sound(p ? 'glocke' : 'ziel');
    timer = setTimeout(summary, api.show ? 900 : 1300);
  }
  function summary() {
    const el = box.querySelector('.over'), n = S.ended, best = Math.min(...S.marks);
    el.innerHTML = `<h3>${n ? tt(`${nameOf(n)} macht Mau-Mau!`, `${nameOf(n)} goes Mau-Mau!`) : tt('Mau-Mau! Die Runde gehört dir.', 'Mau-Mau! The round is yours.')}</h3><table><tr><th></th><th>${tt('Rest', 'Left')}</th><th>${tt('Minuspunkte', 'Penalty')}</th></tr>${S.marks.map((m, p) => `<tr class="${m === best ? 'best' : ''}"><td>${nameOf(p)}</td><td>${S.hands[p].length ? '+' + S.hands[p].reduce((a, c) => a + R.cost(c), 0) : '–'}</td><td><b>${m}</b></td></tr>`).join('')}</table>${over() ? '' : `<button class="primary go">${tt(`Runde ${S.round + 2} von ${R.ROUNDS}`, `Round ${S.round + 2} of ${R.ROUNDS}`)}</button>`}`;
    el.hidden = false; box.classList.add('shown');
    if (over()) {
      const good = S.status === 'gewonnen', text = S.marks.join(' : ');
      api.finished(good ? tt('Gewonnen!', 'You win!') : tt(`${nameOf(S.marks.indexOf(best))} gewinnt.`, `${nameOf(S.marks.indexOf(best))} wins.`), tt(`Minuspunkte ${text}`, `Penalty points ${text}`), good);
      if (good) Feier.run(() => { Feier.hop(seatEls.slice(1).map(e => e.querySelector('.face')), i => i * 160, { up: .3, ms: 700, times: 3 }); Feier.sparks(box, [[.1, .5, .5], [.5, .3, .45], [.9, .7, .45]], { shape: 'schnipsel', colors: ['#ffd23f', '#d8392f', '#fff', '#2b8a4a'], size: 5, count: 34, up: 240, gravity: 480, life: 2 }); });
      return;
    }
    el.querySelector('.go').onclick = () => { if (!R.next(S)) return; el.hidden = true; box.classList.remove('shown'); note = ''; api.sound('mischen'); layout(true); render(); api.save(); next(); };
  }

  // ---------------------------------------------------------------- Lage der Karten
  function resize() {
    const st = box.parentElement, w = st.clientWidth, h = st.clientHeight; if (w === W && h === H) return;
    W = w; H = h; flat = H < 400 && W > H * 1.4; cw = Math.round(flat ? Math.max(48, H / 4.4) : Math.max(54, Math.min(96, W / 5.4, H / 6.2))); ch = Math.round(cw * 1.42);
    box.classList.toggle('flat', flat); box.classList.toggle('slim', slim()); box.style.setProperty('--cw', cw + 'px'); box.style.setProperty('--ch', ch + 'px'); box.style.height = H + 'px'; layout(true);
  }
  // Handy quer (flat): Stapel und Knöpfe rechts, Mitspieler und Hand links daneben
  const main = () => (flat ? W * .65 : W), slim = () => main() / (S.hands.length - 1) < 160;
  const seatX = p => { const n = S.hands.length - 1, W = main(); return W / 2 + (p - (n + 1) / 2) * Math.min(W / n, 230); };
  function layout(now) {
    if (!W) return;
    box.classList.toggle('still', !!now || calm.matches);
    const put = (c, x, y, z, up, { scale = 1, turn = 0, cls = '' } = {}) => { const e = cards[c]; e.style.transform = `translate(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px) rotate(${turn}deg) scale(${scale})`; e.style.zIndex = z; e.className = 'card' + (up ? ' up' : '') + cls; e.tabIndex = cls.includes('hand') ? 0 : -1; if (up || cls.includes('stock')) { e.setAttribute('role', 'button'); e.setAttribute('aria-label', cls.includes('stock') ? tt('Karte ziehen', 'Draw a card') : cardName(c)); e.removeAttribute('aria-hidden'); } else e.setAttribute('aria-hidden', 'true'); };
    const top = 104, midY = flat ? ch / 2 + 26 : top + (H - top - ch - 108) / 2 + 6, open = S.ended !== null, X0 = flat ? W * .83 : W / 2, slender = slim();
    S.stock.forEach((c, i) => put(c, X0 - cw * .72 - i * .25, midY - i * .35, 40 - i, false, { cls: i === 0 ? ' stock' : '' }));
    S.pile.forEach((c, i) => { const r = (c * 37 % 17) - 8, k = S.pile.length - 1 - i; put(c, X0 + cw * .72 + (k ? (c * 13 % 9) - 4 : 0), midY + (k ? (c * 29 % 9) - 4 : 0), 60 + i, true, { turn: k ? r : 0, cls: ' pile' + (k > 5 ? ' deep' : '') }); });
    S.hands.forEach((h, p) => {
      const list = h.slice().sort((a, b) => a - b), n = list.length;
      if (p) { const x = seatX(p), slim = slender, s = slim ? .42 : .4, step = Math.min(slim ? 8 : 13, (slim ? 34 : 62) / Math.max(1, n - 1)); list.forEach((c, i) => put(c, x + (slim ? 29 : 44) + (i - (n - 1) / 2) * step, 38 + Math.abs(i - (n - 1) / 2) * 1.2, 20 + i, open, { scale: s, turn: (i - (n - 1) / 2) * 5 })); return; }
      const wide = main(), step = Math.min(cw * 1.06, (wide - 20 - cw) / Math.max(1, n - 1)), y = H - ch / 2 - 10;
      list.forEach((c, i) => put(c, wide / 2 + (i - (n - 1) / 2) * step, y - (mine() && R.fits(S, c) ? 12 : 0), 100 + i, true, { cls: ' hand' + (mine() && !R.fits(S, c) ? ' off' : '') }));
    });
    bar.style.top = (flat ? H - 56 : H - ch - 74) + 'px'; msg.style.top = (flat ? H - ch - 74 : midY + ch / 2 + 8) + 'px'; const w = box.querySelector('.wish'); w.style.top = (flat ? H / 2 : midY) + 'px'; box.querySelector('.over').style.top = (flat ? H / 2 : midY) + 'px';
  }
  function render() {
    const me = mine(), ok = me && R.legal(S).length > 0;
    seatEls.forEach((e, p) => { if (!e) return; e.style.left = seatX(p) + 'px'; e.classList.toggle('on', S.turn === p && S.ended === null && !over()); const n = S.hands[p].length; e.querySelector('i').textContent = tt(`${n} ${n === 1 ? 'Karte' : 'Karten'}`, `${n} ${n === 1 ? 'card' : 'cards'}`) + (S.marks[p] ? ` · ${S.marks[p]}` : ''); });
    box.classList.toggle('me', me);
    const t = R.top(S), w = box.querySelector('.wish');
    w.hidden = wishing === null; if (wishing !== null) { w.innerHTML = `<b>${tt('Welche Farbe wünschst du dir?', 'Which suit do you ask for?')}</b><div>${[0, 1, 2, 3].map(s => `<button class="${red(s) ? 'r' : ''}" data-s="${s}" aria-label="${SUITS[s]}">${use('s' + s)}</button>`).join('')}</div>`; w.querySelectorAll('button').forEach(b => { b.onclick = () => lay(wishing, +b.dataset.s); }); }
    // Was jetzt geht, in einem Satz
    const what = S.owe ? (S.rules.stapeln ? tt(`Leg eine Sieben oder zieh ${S.owe} Karten.`, `Play a seven or draw ${S.owe} cards.`) : tt(`Zieh ${S.owe} Karten.`, `Draw ${S.owe} cards.`)) : S.wish !== null ? tt(`Gewünscht ist ${SUITS[S.wish]}.`, `${SUITS[S.wish][0].toUpperCase() + SUITS[S.wish].slice(1)} were asked for.`) : tt(`Es passt ${SUITS[R.suit(t)]} oder ${RANK_NAMES[R.rank(t)]}.`, `Play ${SUITS[R.suit(t)]} or another ${RANK_NAMES[R.rank(t)]}.`);
    msg.innerHTML = S.ended !== null || over() ? '' : `${note ? `<span>${esc(note)}</span>` : ''}<span class="${me ? 'go' : ''}">${me ? `<b>${tt('Du bist dran.', 'Your turn.')}</b> ${what}` : esc(tt(`${nameOf(S.turn)} überlegt …`, `${nameOf(S.turn)} is thinking …`))}</span>`;
    box.dataset.wish = S.wish === null ? '' : S.wish;
    bDraw.textContent = me && S.drawn ? tt('Weiter', 'Pass') : me && S.owe ? tt(`${S.owe} Karten ziehen`, `Draw ${S.owe} cards`) : tt('Karte ziehen', 'Draw a card');
    bDraw.disabled = !me || wishing !== null; bDraw.classList.toggle('hint', me && !ok && !S.drawn);
    bMau.hidden = !S.rules.mau; bMau.disabled = !R.canSay(S, 0); bMau.classList.toggle('want', S.hands[0].length === 1 && !S.said[0] && S.ended === null); bMau.classList.toggle('said', S.said[0]);
    bar.hidden = S.ended !== null || over();
    api.facts([[`${S.round + 1}/${R.ROUNDS}`, tt('Runde', 'Round')], [S.marks[0], tt('Minus', 'Penalty')]]);
    api.tools([{ id: 'regeln', icon: 'i-gear', label: tt('Hausregeln', 'House rules'), run: house }]);
  }
  // Hausregeln: gelten ab der nächsten Partie
  function house() {
    const el = box.querySelector('.over'), rules = R.tidyRules(Store.get('maumau-regeln')); if (!el.hidden && !el.classList.contains('rules')) return;
    if (el.classList.contains('rules')) return closeHouse();
    const T = tt({ stapeln: ['Siebenen stapeln', 'Wer ziehen müsste, darf selbst eine Sieben legen.'], bube: ['Bube auf Bube', 'Sonst gilt: Bube auf Bube stinkt.'], neun: ['Neun dreht die Richtung', 'Lohnt sich ab drei Spielern.'], mau: ['„Mau“ sagen', 'Wer es bei der vorletzten Karte vergisst, zieht zwei.'] }, { stapeln: ['Stack sevens', 'Instead of drawing, you may play a seven yourself.'], bube: ['Jack on jack', 'Otherwise a jack may not go on a jack.'], neun: ['Nine turns the direction', 'Worthwhile with three or more players.'], mau: ['Say “Mau”', 'Forget it on your last but one card and you draw two.'] });
    el.innerHTML = `<h3>${tt('Hausregeln', 'House rules')}</h3>${Object.keys(R.RULES).map(k => `<label><input type="checkbox" data-k="${k}"${rules[k] ? ' checked' : ''}><span><b>${T[k][0]}</b><small>${T[k][1]}</small></span></label>`).join('')}<p>${tt('Gelten ab der nächsten Partie.', 'They apply from the next game.')}</p><button class="primary go">${tt('Fertig', 'Done')}</button>`;
    el.classList.add('rules'); el.hidden = false;
    el.querySelectorAll('input').forEach(i => { i.onchange = () => { rules[i.dataset.k] = i.checked; Store.set('maumau-regeln', rules); if (S.status === 'neu') { S.rules = R.tidyRules(rules); render(); layout(); api.save(); } }; });
    el.querySelector('.go').onclick = closeHouse;
  }
  function closeHouse() { const el = box.querySelector('.over'); el.hidden = true; el.classList.remove('rules'); }
  function key(e) {
    const k = e.key.toLowerCase(), on = document.activeElement;
    if (wishing !== null && /^[1-4]$/.test(k)) { lay(wishing, +k - 1); return true; } if (wishing !== null && k === 'escape') { wishing = null; render(); return true; }
    if (k === 'm') { sayMau(); return true; }
    if (k === ' ' && !(on && on.closest('button, select, input'))) { drawOrPass(); return true; }
    if ((k === 'arrowleft' || k === 'arrowright') && S.hands[0].length && wishing === null) { const list = S.hands[0].slice().sort((a, b) => a - b), i = on && on.dataset && on.classList.contains('hand') ? list.indexOf(+on.dataset.c) : k === 'arrowright' ? -1 : list.length; cards[list[(i + (k === 'arrowright' ? 1 : -1) + list.length) % list.length]].focus(); return true; }
    if (k === 'enter' && on && on.classList.contains('hand')) { tap(+on.dataset.c); return true; }
    return false;
  }

  return {
    id: 'maumau', name: 'Mau-Mau', text: tt('Karten loswerden, Siebenen verteilen und das „Mau“ nicht vergessen.', 'Get rid of your cards, hand out sevens and don\'t forget to say “Mau”.'),
    levels: [['zwei', tt('Ein Gegner', 'One opponent')], ['drei', tt('Zwei Gegner', 'Two opponents')], ['vier', tt('Drei Gegner', 'Three opponents')]], stats: ['played', 'won'],
    help: tt(`
      <p>Wer zuerst alle Karten loswird, gewinnt die Runde. Die anderen bekommen für jede Karte, die sie noch haben, <b>Minuspunkte</b>. Nach drei Runden gewinnt, wer am wenigsten hat.</p>
      <ul><li><b>Passen</b> muss die Farbe oder der Wert: auf Herz Neun geht jedes Herz und jede Neun. Hast du nichts, zieh eine Karte. Passt sie, darfst du sie gleich legen.</li>
      <li><b>Sieben:</b> Der Nächste zieht zwei Karten, oder er legt selbst eine Sieben, dann werden es vier.</li>
      <li><b>Acht:</b> Der Nächste setzt aus.</li>
      <li><b>Bube:</b> passt auf alles außer auf einen Buben, und du wünschst dir eine Farbe.</li>
      <li><b>Mau!</b> Hast du nur noch eine Karte, drück den Knopf, bevor der Nächste spielt. Sonst ziehst du zwei.</li>
      <li><b>Minuspunkte:</b> Bube 20, Ass 11, Zehn, Dame und König 10, sonst der Zahlenwert.</li>
      <li>Unter <b>Hausregeln</b> stellst du ein, wie ihr zu Hause spielt.</li>
      <li>Deine Mitspieler sehen nur ihre eigenen Karten. Jeder hat aber seine Eigenheiten.</li>
      <li><b>Tastatur:</b> <kbd>←</kbd> <kbd>→</kbd> Karte wählen, <kbd>Eingabe</kbd> legen, <kbd>Leertaste</kbd> ziehen, <kbd>M</kbd> Mau, <kbd>1</kbd>–<kbd>4</kbd> Farbe wünschen</li></ul>`, `
      <p>A German classic, much like Crazy Eights. The first to get rid of all cards wins the round; everyone else collects <b>penalty points</b> for the cards left. After three rounds the lowest total wins.</p>
      <ul><li>Your card must <b>match</b> the suit or the rank: any heart or any nine goes on the nine of hearts. Nothing fits? Draw a card. If it fits, you may play it at once.</li>
      <li><b>Seven:</b> the next player draws two cards, or plays a seven too, which makes it four.</li>
      <li><b>Eight:</b> the next player misses a turn.</li>
      <li><b>Jack:</b> goes on anything except a jack, and you ask for a suit.</li>
      <li><b>Mau!</b> With only one card left, press the button before the next player moves. Otherwise you draw two.</li>
      <li><b>Penalty points:</b> jack 20, ace 11, ten, queen and king 10, the rest count their number.</li>
      <li>Under <b>House rules</b> you set the variations you play at home.</li>
      <li>Your opponents only see their own cards. But each has their quirks.</li>
      <li><b>Keyboard:</b> <kbd>←</kbd> <kbd>→</kbd> choose a card, <kbd>Enter</kbd> play, <kbd>Space</kbd> draw, <kbd>M</kbd> Mau, <kbd>1</kbd>–<kbd>4</kbd> ask for a suit</li></ul>`),
    preview() {
      const card = (x, y, r, t, s) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-32" y="-46" width="64" height="92" rx="7" fill="#fff" stroke="#0003"/><g color="${red(s) ? '#c4262b' : '#17242b'}" fill="currentColor"><text x="-25" y="-22" font-size="25" font-weight="800" font-family="system-ui, sans-serif">${t}</text><svg x="-19" y="-10" width="38" height="38"><use href="#s${s}"/></svg></g></g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${card(84, 104, -16, '7', 2)}${card(128, 92, -5, '7', 0)}${card(172, 96, 7, '7', 1)}<path d="M206 22h84a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-56l-16 15 3-15h-15a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10z" fill="#fff"/><text x="248" y="55" text-anchor="middle" font-size="25" font-weight="800" font-family="system-ui, sans-serif" fill="#8a2f6a">Mau!</text></svg>`;
    },
    picbg: '#5d7f3a',
    create: level => R.create(level, Math.random, Store.get('maumau-regeln')), sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
