'use strict';
// ---------------------------------------------------------------------------
// Fünf Würfel – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Wuerfel = (() => {
  const R = WuerfelRegeln, THINK = 750, ROLL_MS = 420;
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const FIELDS = [
    ...['Einer', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'].map((d, i) => [tt(d, ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes'][i]), tt(`zählt alle ${d}`, `counts all ${['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'][i]}`)]),
    [tt('Dreierpasch', 'Three alike'), tt('drei gleiche: zählt alle Augen', 'three alike: counts all dice')], [tt('Viererpasch', 'Four alike'), tt('vier gleiche: zählt alle Augen', 'four alike: counts all dice')],
    [tt('Volles Haus', 'Full house'), tt('drei gleiche und zwei gleiche: 25', 'three alike and a pair: 25')], [tt('Kleine Straße', 'Short straight'), tt('vier in Folge: 30', 'four in a row: 30')],
    [tt('Große Straße', 'Long straight'), tt('fünf in Folge: 40', 'five in a row: 40')], [tt('Fünfling', 'Five alike'), tt('fünf gleiche: 50', 'five alike: 50')], [tt('Alles zählt', 'Anything goes'), tt('zählt alle Augen', 'counts all dice')],
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let S, api, box, msg, go, dice = [], rows = [], sums = [], timer = 0, spin = 0, faces = null, sure = -1, last = null;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const mine = () => !over() && (R.two(S) || S.turn === 1);
  const who = p => (R.two(S) ? (p === 1 ? tt('Gelb', 'Yellow') : tt('Violett', 'Purple')) : p === 1 ? tt('Du', 'You') : 'Computer');
  const die = d => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" class="body"/>${PIPS[d].map(k => `<circle cx="${12.5 + k % 3 * 11.5}" cy="${12.5 + Math.floor(k / 3) * 11.5}" r="4.4" class="pip"/>`).join('')}</svg>`;

  function start(stage, a, state) {
    stop();
    S = state; api = a; sure = -1; last = null; faces = null;
    box = document.createElement('div'); box.className = 'wu' + (R.two(S) ? ' two' : '');
    box.innerHTML = `<div class="play"><p class="msg" role="status"></p><div class="dice"></div><button class="primary roll"></button></div><div class="sheet" role="group" aria-label="${tt('Punkteblatt', 'Score sheet')}"></div>`;
    msg = box.querySelector('.msg'); go = box.querySelector('.roll'); go.onclick = throwDice;
    dice = S.dice.map((_, i) => { const b = document.createElement('button'); b.onclick = () => keep(i); box.querySelector('.dice').append(b); return b; });
    const sheet = box.querySelector('.sheet'), put = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; sheet.append(e); return e; };
    rows = []; sums = [];
    put('span', 'nm'); [1, 2].forEach(p => put('b', 'who p' + p, who(p)));
    FIELDS.forEach(([name, what], f) => {
      if (f === 6) { put('span', 'nm sub', tt(`Ab ${R.NEED} oben: ${R.BONUS} extra`, `${R.NEED} or more above: +${R.BONUS}`)); sums.push([1, 2].map(() => put('span', 'pt sub'))); }
      const nm = put('span', 'nm', `${f < 6 ? `<i>${die(f + 1)}</i>` : ''}${name}`); nm.title = what;
      rows.push([1, 2].map(p => { const b = put('button', 'pt p' + p); b.onclick = () => write(p, f); return b; }));
    });
    put('span', 'nm sum', tt('Summe', 'Total')); sums.push([1, 2].map(() => put('span', 'pt sum')));
    stage.replaceChildren(box);
    resize(); render(); next();
  }
  function stop() { clearTimeout(timer); clearInterval(spin); timer = spin = 0; faces = null; }

  // ---------------------------------------------------------------- Ablauf
  function throwDice() {
    if (!mine() || spin) return;
    const fresh = S.status === 'neu';
    if (!R.roll(S, Math.random)) return;
    if (fresh) api.started();
    sure = -1; last = null; tumble();
  }
  // Die Würfel purzeln kurz, dann liegt das Ergebnis; gewürfelt ist da längst
  function tumble(then) {
    api.sound('wuerfel'); api.save();
    if (calm.matches) { render(); if (then) then(); return; }
    let k = 0; const free = S.dice.map((_, i) => S.rolls === 1 || !S.hold[i]);
    const show = () => { faces = S.dice.map((d, i) => (free[i] ? 1 + (d + (k + 1) * (i + 2)) % 6 : d)); render(); };
    spin = setInterval(() => {
      if (++k * 70 > ROLL_MS) { clearInterval(spin); spin = 0; faces = null; render(); if (then) then(); return; }
      show();
    }, 70);
    show();
  }
  function keep(i) { if (!mine() || spin || !R.keep(S, i)) return; api.sound('klick'); render(); api.save(); }
  function write(p, f) {
    if (!mine() || p !== S.turn || spin || !R.canWrite(S, f)) return;
    if (!R.value(f, S.dice) && sure !== f) { sure = f; render(); return api.toast(tt(`${FIELDS[f][0]} streichen? Tipp noch einmal, um hier 0 einzutragen.`, `Scratch ${FIELDS[f][0]}? Tap again to enter 0 here.`)); }
    enter(f);
  }
  function enter(f) {
    const p = S.turn, v = R.value(f, S.dice); R.write(S, f); sure = -1; last = { p, f, v };
    api.sound('stift'); if (v >= 40) api.sound('ziel'); render();
    if (over()) return finish();
    api.save(); next();
  }
  function finish() {
    const [a, b] = S.sheet.map(R.score), text = `${a} : ${b}`;
    if (R.two(S)) return api.finished(a === b ? tt('Unentschieden!', 'A draw!') : tt(`${who(a > b ? 1 : 2)} gewinnt!`, `${who(a > b ? 1 : 2)} wins!`), text, true);
    api.finished(a > b ? tt('Gewonnen!', 'You win!') : a === b ? tt('Unentschieden', 'A draw') : tt('Der Computer gewinnt.', 'The computer wins.'), text, a > b);
  }
  // Der Computer ist dran: würfeln, zeigen, was liegen bleibt, eintragen
  function next() {
    clearTimeout(timer);
    if (over() || mine()) return;
    timer = setTimeout(() => {
      const p = R.plan(S);
      if (p.write !== undefined) return enter(p.write);
      const act = () => { const fresh = S.status === 'neu'; R.roll(S, Math.random); if (fresh) api.started(); last = null; tumble(next); };
      S.hold = p.hold; render();
      if (S.rolls) timer = setTimeout(act, THINK); else act();
    }, S.rolls ? THINK : last ? 1100 : 600);
  }

  function render() {
    const show = faces || S.dice, me = mine(), rolled = S.rolls > 0;
    box.classList.toggle('p2', !over() && S.turn === 2);
    dice.forEach((b, i) => {
      const held = rolled && !!S.hold[i], key = show[i] + '|' + rolled;
      if (b.dataset.key !== key) { b.dataset.key = key; b.innerHTML = die(show[i]); }
      b.className = (held ? 'held ' : '') + (rolled ? '' : 'idle ') + (faces && !(held && S.rolls > 1) ? 'spin' : '');
      b.disabled = !me || !rolled || S.rolls >= R.ROLLS || !!faces;
      b.setAttribute('aria-pressed', held);
      b.setAttribute('aria-label', rolled ? tt(`Würfel ${i + 1}: ${S.dice[i]}${held ? ', bleibt liegen' : ''}`, `Die ${i + 1}: ${S.dice[i]}${held ? ', kept' : ''}`) : tt('noch nicht gewürfelt', 'not rolled yet'));
    });
    const left = R.ROLLS - S.rolls, kept = S.hold.filter(h => h).length;
    go.disabled = !me || !left || !!faces || (rolled && kept === 5);
    go.textContent = !left ? tt('Wähl ein Feld', 'Choose a box') : !rolled ? tt('Würfeln', 'Roll') : tt(`Noch einmal würfeln (${left})`, `Roll again (${left})`);
    msg.textContent = over() ? '' : last && !rolled ? tt(`${who(last.p)}: ${last.v} für ${FIELDS[last.f][0]}. ${me ? (R.two(S) ? who(S.turn) + ' ist dran.' : 'Du bist dran.') : ''}`, `${who(last.p)}: ${last.v} for ${FIELDS[last.f][0]}. ${me ? (R.two(S) ? who(S.turn) + '\'s turn.' : 'Your turn.') : ''}`)
      : !me ? tt('Der Computer ist dran.', 'The computer\'s turn.') : !rolled ? (R.two(S) ? tt(`${who(S.turn)} ist dran.`, `${who(S.turn)}'s turn.`) : tt('Du bist dran.', 'Your turn.')) : left ? tt('Tipp Würfel an, die liegen bleiben sollen.', 'Tap the dice you want to keep.') : tt('Trag das Ergebnis in ein freies Feld ein.', 'Enter the result in a free box.');
    rows.forEach((pair, f) => pair.forEach((b, k) => {
      const v = S.sheet[k][f], open = v === null, can = open && me && S.turn === k + 1 && rolled && !faces, now = can ? R.value(f, S.dice) : 0;
      b.disabled = !can; b.className = `pt p${k + 1}` + (open ? '' : ' set') + (can ? now ? ' can' : ' zero' : '') + (sure === f && can ? ' sure' : '') + (last && last.p === k + 1 && last.f === f ? ' new' : '');
      const t = !open ? String(v) : can ? String(now) : ''; if (b.textContent !== t) b.textContent = t;
      b.setAttribute('aria-label', `${FIELDS[f][0]}, ${who(k + 1)}: ${!open ? v : can ? tt(`${now} eintragen`, `enter ${now}`) : tt('frei', 'free')}`);
    }));
    [0, 1].forEach(k => { const up = R.upper(S.sheet[k]); sums[0][k].textContent = up >= R.NEED ? '+' + R.BONUS : `${up}/${R.NEED}`; sums[1][k].textContent = R.score(S.sheet[k]); });
    const round = Math.min(R.FIELDS, S.sheet[0].filter(v => v !== null).length + (S.sheet[0].filter(v => v !== null).length <= S.sheet[1].filter(v => v !== null).length ? 1 : 0));
    api.facts([[`${round}/${R.FIELDS}`, tt('Runde', 'Round')]]);
    api.tools([]);
  }
  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, tall = W < 700;
    box.classList.toggle('tall', tall);
    box.style.setProperty('--row', Math.max(25, Math.min(34, Math.floor((H - (tall ? 168 : 8)) / 16.5))) + 'px');
    box.style.setProperty('--d', (tall ? Math.min(62, Math.floor((W - 54) / 5)) : 74) + 'px');
  }
  function key(e) {
    const on = document.activeElement, k = e.key.toLowerCase();
    if (/^[1-5]$/.test(k)) { keep(+k - 1); return true; }
    if (k === 'w' || (k === ' ' && !(on && on.closest('button, select')))) { throwDice(); return true; }
    if ((k === 'arrowdown' || k === 'arrowup') && mine()) {
      const free = rows.map(r => r[S.turn - 1]).filter(b => !b.disabled); if (!free.length) return true;
      const i = free.indexOf(on); free[(i < 0 ? 0 : i + (k === 'arrowdown' ? 1 : free.length - 1)) % free.length].focus();
      return true;
    }
    return false;
  }

  return {
    id: 'wuerfel', name: tt('Fünf Würfel', 'Five Dice'), text: tt('Drei Würfe, dreizehn Felder: Pasch, Straße oder alles auf Risiko?', 'Three rolls, thirteen boxes: play it safe or go for five alike?'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')], ['zuzweit', tt('Zu zweit', 'Two players')]],
    stats: ['played', 'won', 'top'], uncounted: ['zuzweit'],
    help: tt(`
      <p>Ihr würfelt abwechselnd. In jedem Zug hast du bis zu <b>drei Würfe</b>. Dazwischen lässt du liegen, was du behalten willst, und würfelst den Rest noch einmal.</p>
      <p>Danach trägst du das Ergebnis in ein freies Feld ein. Jedes Feld gibt es nur <b>einmal</b>. Passt nichts, musst du eines streichen.</p>
      <ul><li><b>Einer bis Sechser:</b> zählen nur diese Augen. Hast du dort zusammen ${R.NEED} oder mehr, gibt es ${R.BONUS} Punkte extra.</li>
      <li><b>Dreier- und Viererpasch:</b> drei oder vier gleiche, es zählen alle Augen</li>
      <li><b>Volles Haus:</b> drei gleiche und zwei gleiche, 25 Punkte</li>
      <li><b>Kleine Straße:</b> vier in Folge, 30 Punkte. <b>Große Straße:</b> fünf in Folge, 40 Punkte</li>
      <li><b>Fünfling:</b> fünf gleiche, 50 Punkte</li>
      <li><b>Alles zählt:</b> die Summe aller Augen</li></ul>
      <p>Die Zahlen in den freien Feldern zeigen, was dein Wurf dort bringt.</p>
      <h3>Spielt der Computer fair?</h3>
      <p>Ja, er würfelt genauso zufällig wie du. Die Stufen unterscheiden sich nur darin, wie klug er auswählt.</p>
      <h3>Tastatur</h3>
      <ul><li><kbd>W</kbd> oder <kbd>Leertaste</kbd> würfeln, <kbd>1</kbd> bis <kbd>5</kbd> Würfel behalten, Pfeiltasten und <kbd>Enter</kbd> eintragen</li></ul>`, `
      <p>You take turns. Each turn you get up to <b>three rolls</b>. In between, keep the dice you like and roll the rest again.</p>
      <p>Then enter the result in a free box. Each box can be used only <b>once</b>. If nothing fits, you have to scratch one.</p>
      <ul><li><b>Ones to Sixes:</b> only those numbers count. If they add up to ${R.NEED} or more, you get ${R.BONUS} extra points.</li>
      <li><b>Three and four alike:</b> all dice count</li>
      <li><b>Full house:</b> three alike and a pair, 25 points</li>
      <li><b>Short straight:</b> four in a row, 30 points. <b>Long straight:</b> five in a row, 40 points</li>
      <li><b>Five alike:</b> 50 points</li>
      <li><b>Anything goes:</b> the sum of all dice</li></ul>
      <p>The numbers in the free boxes show what your roll is worth there.</p>
      <h3>Does the computer play fair?</h3>
      <p>Yes, its dice are just as random as yours. The levels differ only in how cleverly it chooses.</p>
      <h3>Keyboard</h3>
      <ul><li><kbd>W</kbd> or <kbd>Space</kbd> to roll, <kbd>1</kbd> to <kbd>5</kbd> to keep dice, arrow keys and <kbd>Enter</kbd> to enter a score</li></ul>`),
    preview() {
      const one = (d, x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-21" y="-17" width="44" height="44" rx="10" fill="#000" opacity=".22"/><rect x="-22" y="-22" width="44" height="44" rx="10" fill="#fffaf0"/>${PIPS[d].map(k => `<circle cx="${(k % 3 - 1) * 11.5}" cy="${(Math.floor(k / 3) - 1) * 11.5}" r="4.6" fill="#33261c"/>`).join('')}</g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${one(5, 62, 58, -14, 1.25)}${one(5, 132, 100, 9, 1.25)}${one(5, 196, 52, 20, 1.25)}${one(5, 252, 112, -8, 1.25)}${one(2, 62, 134, 24, 1)}</svg>`;
    },
    picbg: 'var(--table)',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
