'use strict';
// ---------------------------------------------------------------------------
// Fünf Würfel – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// ---------------------------------------------------------------------------
const Wuerfel = (() => {
  const R = WuerfelRegeln, THINK = 750, ROLL_MS = 420;
  const LEVEL_KEYS = Object.keys(R.LEVELS);
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const FIELDS = [
    ...['Einer', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'].map((d, i) => [tt(d, ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes'][i]), tt(`zählt alle ${d}`, `counts all ${['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'][i]}`)]),
    [tt('Dreierpasch', 'Three alike'), tt('drei gleiche: zählt alle Augen', 'three alike: counts all dice')], [tt('Viererpasch', 'Four alike'), tt('vier gleiche: zählt alle Augen', 'four alike: counts all dice')],
    [tt('Volles Haus', 'Full house'), tt('drei gleiche und zwei gleiche: 25', 'three alike and a pair: 25')], [tt('Kleine Straße', 'Short straight'), tt('vier in Folge: 30', 'four in a row: 30')],
    [tt('Große Straße', 'Long straight'), tt('fünf in Folge: 40', 'five in a row: 40')], [tt('Fünfling', 'Five alike'), tt('fünf gleiche: 50', 'five alike: 50')], [tt('Alles zählt', 'Anything goes'), tt('zählt alle Augen', 'counts all dice')],
  ];
  // Ausführliche Erklärung je Feld mit Beispielwurf und den Würfeln, die dabei zählen
  const MORE = [
    ...[0, 1, 2, 3, 4, 5].map(f => [tt(`Es zählen nur die ${FIELDS[f][0]}, alles andere nicht. Ziel sind mindestens drei davon, dann reicht es oben für die ${R.BONUS} Extrapunkte.`, `Only ${FIELDS[f][0].toLowerCase()} count, nothing else. Aim for at least three of them, then you earn the ${R.BONUS} extra points for the upper half.`), [f + 1, f + 1, (f + 2) % 6 + 1, f + 1, (f + 4) % 6 + 1], d => d === f + 1]),
    [tt('Mindestens drei gleiche Würfel. Dafür zählen alle fünf zusammen.', 'At least three dice alike. All five are added up.'), [4, 4, 4, 2, 6]], [tt('Mindestens vier gleiche Würfel. Dafür zählen alle fünf zusammen.', 'At least four dice alike. All five are added up.'), [5, 5, 5, 5, 2]],
    [tt('Drei gleiche und dazu zwei gleiche. Bringt immer 25.', 'Three alike plus a pair. Always worth 25.'), [5, 5, 5, 1, 1]], [tt('Vier Zahlen in Folge, der fünfte Würfel ist egal. Bringt immer 30.', 'Four numbers in a row, the fifth die does not matter. Always worth 30.'), [1, 2, 3, 4, 6], d => d < 5],
    [tt('Alle fünf Würfel in Folge: 1 bis 5 oder 2 bis 6. Bringt immer 40.', 'All five dice in a row: 1 to 5 or 2 to 6. Always worth 40.'), [2, 3, 4, 5, 6]], [tt('Alle fünf Würfel gleich. Der seltenste Wurf bringt 50.', 'All five dice alike. The rarest roll is worth 50.'), [6, 6, 6, 6, 6]],
    [tt('Hier zählt jeder Wurf, einfach alle Augen zusammen. Gut für Pech, aber nur einmal!', 'Any roll counts here, just add everything up. Good for bad luck, but only once!'), [1, 3, 4, 6, 6]],
  ];
  // Einführung: zwei Züge mit festen Würfen. want = was jetzt dran ist
  const LESSON = [
    { title: tt('Los geht’s mit Würfeln', 'Start by rolling'), text: tt('Du hast bis zu drei Würfe je Zug.', 'You get up to three rolls per turn.'), roll: [5, 2, 5, 3, 5] },
    { title: tt('Drei Fünfer, nicht schlecht!', 'Three fives, not bad!'), text: tt('Die willst du behalten. Tipp die drei Fünfer an, sie bleiben dann liegen.', 'You want to keep them. Tap the three fives, they stay on the table.'), hold: [0, 2, 4] },
    { title: tt('Noch einmal würfeln', 'Roll again'), text: tt('Nur die beiden anderen Würfel rollen.', 'Only the other two dice will roll.'), roll: [5, 1, 5, 1, 5] },
    { title: tt('Drei gleiche und zwei gleiche', 'Three alike and a pair'), text: tt('Das Blatt zeigt, was dein Wurf in jedem Feld bringt. Fünfer wären 15, <u>Volles Haus</u> ist mehr: Trag dort 25 ein.', 'The sheet shows what your roll is worth in every box. Fives would be 15, <u>Full house</u> is more: enter 25 there.'), write: 8 },
    { title: tt('Jedes Feld gibt es nur einmal', 'Each box can be used only once'), text: tt('Danach wäre der Gegner dran. Hier kommt gleich dein nächster Wurf.', 'Now it would be your opponent’s turn. Here comes your next roll.'), roll: [1, 2, 4, 6, 6], last: true },
    { title: tt('So ein Pech', 'Bad luck'), text: tt('Drei Würfe vorbei, nichts passt. Eintragen musst du trotzdem. Opfere etwas, das selten viel bringt: Nimm die <u>Einser</u> für 1 Punkt.', 'Three rolls gone, nothing fits. You still have to enter something. Give up a box that is rarely worth much: take <u>Ones</u> for 1 point.'), write: 0 },
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let S, api, box, msg, go, dice = [], rows = [], sums = [], timer = 0, spin = 0, faces = null, lead = 0, sure = -1, last = null, lesson = null, tipTimer = 0;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const mine = () => !over() && (R.two(S) || S.turn === 1);
  const who = p => (R.two(S) ? (p === 1 ? tt('Gelb', 'Yellow') : tt('Violett', 'Purple')) : p === 1 ? tt('Du', 'You') : 'Computer');
  const die = d => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" class="body"/>${PIPS[d].map(k => `<circle cx="${12.5 + k % 3 * 11.5}" cy="${12.5 + Math.floor(k / 3) * 11.5}" r="4.4" class="pip"/>`).join('')}</svg>`;

  // Erlaubt die Einführung diesen Handgriff? Sonst wackelt nur der Text
  function allowed(what, k) {
    if (!lesson) return true;
    const L = LESSON[lesson.step], ok = !!L && (what === 'roll' ? !!L.roll : what === 'hold' ? !!L.hold && L.hold.includes(k) && !S.hold[k] : L.write === k);
    if (!ok) { msg.classList.remove('nudge'); void msg.offsetWidth; msg.classList.add('nudge'); }
    return ok;
  }
  function advance() { lesson.step++; if (lesson.step === LESSON.length) api.sound('ziel'); render(); }
  function teach() {
    const stage = box.parentElement, real = lesson ? lesson.real : S, demo = Object.assign(R.create('leicht', Math.random), { status: 'laeuft', turn: 1 });
    Store.set('wuerfel-einfuehrung', true); api.save();
    start(stage, api, demo, { step: 0, real, stage });
  }
  const leave = () => { const { stage, real } = lesson; lesson = null; start(stage, api, real); };
  // Erklärung eines Felds neben seinem Namen: Maus darüber oder antippen
  function explain(f, row) {
    clearTimeout(tipTimer);
    const sheet = box.querySelector('.sheet'), old = sheet.querySelector('.wu-tip'); if (old) old.remove();
    if (f === null || api.show) return;
    const t = document.createElement('div'), bonus = f < 0; t.className = 'wu-tip'; t.setAttribute('role', 'tooltip');
    if (bonus) t.innerHTML = `<b>${tt('Extrapunkte', 'Extra points')}</b><p>${tt(`Bringen Einer bis Sechser zusammen mindestens ${R.NEED} Punkte, gibt es ${R.BONUS} dazu. Das entspricht drei Würfeln von jeder Zahl.`, `If Ones to Sixes add up to at least ${R.NEED}, you get ${R.BONUS} more. That equals three dice of every number.`)}</p>`;
    else {
      const [text, ex, on = () => true] = MORE[f], open = S.sheet[S.turn - 1][f] === null && mine() && S.rolls && !faces;
      t.innerHTML = `<b>${FIELDS[f][0]}</b><p>${text}</p><div class="ex">${ex.map(d => `<i class="${on(d) ? '' : 'dim'}">${die(d)}</i>`).join('')}<span>= ${R.value(f, ex)}</span></div>${open ? `<small>${tt(`Dein Wurf bringt hier ${R.value(f, S.dice)}.`, `Your roll is worth ${R.value(f, S.dice)} here.`)}</small>` : ''}`;
    }
    sheet.append(t); const below = row.offsetTop + row.offsetHeight + 4; t.style.top = (below + t.offsetHeight <= sheet.clientHeight ? below : Math.max(2, row.offsetTop - t.offsetHeight - 4)) + 'px';
  }

  // Kleine Gesichter für Schild und Spaltenkopf: Mensch oder Computer
  const face = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p === 2 && !R.two(S) ? '<path d="M12 3v3M4 12v4M20 12v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="6" y="7" width="12" height="12" rx="3" fill="currentColor"/><circle cx="12" cy="3" r="1.6" fill="currentColor"/><path d="M9.6 11.500v1.500M14.4 11.500v1.500M9.5 16h5" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round"/>' : '<circle cx="12" cy="8" r="4.3" fill="currentColor"/><path d="M4 20.500c0-9 16-9 16 0z" fill="currentColor"/>'}</svg>`;

  function start(stage, a, state, course = null) {
    stop();
    lesson = course;
    S = state; api = a;
    if (!lesson && !a.show && state.status === 'neu' && !Store.get('wuerfel-einfuehrung') && !LEVEL_KEYS.some(l => Stats.of('wuerfel', l).played)) { Store.set('wuerfel-einfuehrung', true); return start(stage, a, Object.assign(R.create('leicht', Math.random), { status: 'laeuft', turn: 1 }), { step: 0, real: state, stage }); } sure = -1; last = null; faces = null;
    box = document.createElement('div'); box.className = 'wu' + (R.two(S) ? ' two' : ' solo') + (lesson ? ' teach' : '');
    box.innerHTML = `<div class="play"><p class="turn"></p><p class="msg" role="status"></p><div class="dice"></div><button class="primary roll"></button></div><div class="sheet" role="group" aria-label="${tt('Punkteblatt', 'Score sheet')}"></div>`;
    msg = box.querySelector('.msg'); go = box.querySelector('.roll'); go.onclick = throwDice;
    dice = S.dice.map((_, i) => { const b = document.createElement('button'); b.onclick = () => keep(i); box.querySelector('.dice').append(b); return b; });
    const help = (e, f) => { e.classList.add('ask'); e.onpointerenter = q => { if (q.pointerType === 'mouse') explain(f, e); }; e.onpointerleave = q => { if (q.pointerType === 'mouse') explain(null); }; e.onclick = q => { if (q.pointerType !== 'mouse') { explain(f, e); tipTimer = setTimeout(() => explain(null), 7000); } }; };
    const sheet = box.querySelector('.sheet'), put = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; sheet.append(e); return e; };
    rows = []; sums = [];
    put('span', 'nm'); [1, 2].forEach(p => put('b', 'who p' + p, face(p) + who(p)));
    FIELDS.forEach(([name, what], f) => {
      if (f === 6) { help(put('span', 'nm sub', tt(`Ab ${R.NEED} oben: ${R.BONUS} extra`, `${R.NEED} or more above: +${R.BONUS}`)), -1); sums.push([1, 2].map(() => put('span', 'pt sub'))); }
      const nm = put('span', 'nm', `${f < 6 ? `<i>${die(f + 1)}</i>` : ''}${name}`); nm.setAttribute('aria-label', `${name}: ${what}`); help(nm, f);
      rows.push([1, 2].map(p => { const b = put('button', 'pt p' + p); b.onclick = () => write(p, f); return b; }));
    });
    put('span', 'nm sum', tt('Summe', 'Total')); sums.push([1, 2].map(p => { const e = put('span', 'pt sum p' + p, '<b></b>'); return e; })); lead = 0;
    stage.replaceChildren(box);
    resize(); render(); next();
  }
  function stop() { lesson = null; clearTimeout(tipTimer); clearTimeout(timer); clearInterval(spin); timer = spin = 0; faces = null; }

  // ---------------------------------------------------------------- Ablauf
  function throwDice() {
    if (!mine() || spin || !allowed('roll')) return;
    explain(null);
    if (lesson) {      // fester Wurf statt Zufall
      const L = LESSON[lesson.step], keepers = S.hold.slice(); S.rolls = L.last ? R.ROLLS : S.rolls + 1; S.dice = L.roll.slice(); if (S.rolls === 1 || L.last) S.hold = [0, 0, 0, 0, 0]; else S.hold = keepers;
      last = null; return tumble(advance);
    }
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
  function keep(i) { if (!mine() || spin || !allowed('hold', i) || !R.keep(S, i)) return; api.sound('klick'); if (lesson) { if (LESSON[lesson.step].hold.every(k => S.hold[k])) advance(); else render(); return; } render(); api.save(); }
  function write(p, f) {
    if (!mine() || p !== S.turn || spin || !R.canWrite(S, f) || !allowed('write', f)) return;
    explain(null);
    if (!R.value(f, S.dice) && sure !== f) { sure = f; render(); return api.toast(tt(`${FIELDS[f][0]} streichen? Tipp noch einmal, um hier 0 einzutragen.`, `Scratch ${FIELDS[f][0]}? Tap again to enter 0 here.`)); }
    enter(f);
  }
  function enter(f) {
    const p = S.turn, v = R.value(f, S.dice); R.write(S, f); sure = -1; last = { p, f, v };
    api.sound('stift'); if (v >= 40) api.sound('ziel'); render();
    if (lesson) { S.turn = 1; last = null; return advance(); }
    if (over()) return finish();
    api.save(); next();
  }
  function finish() {
    const [a, b] = S.sheet.map(R.score), text = `${a} : ${b}`;
    if (R.two(S)) return api.finished(a === b ? tt('Unentschieden!', 'A draw!') : tt(`${who(a > b ? 1 : 2)} gewinnt!`, `${who(a > b ? 1 : 2)} wins!`), text, true), cheer(a > b ? 1 : 2);
    api.finished(a > b ? tt('Gewonnen!', 'You win!') : a === b ? tt('Unentschieden', 'A draw') : tt('Der Computer gewinnt.', 'The computer wins.'), text, a > b);
    if (a > b) cheer(1);
  }
  // Die Würfel tanzen, und bei der Summe des Siegers regnet es Schnipsel
  function cheer(p) {
    Feier.run(() => {
      Feier.hop(dice, i => i * 110, { up: .5, turn: 360, ms: 800, times: 3 });
      const a = sums[1][p - 1].getBoundingClientRect(), b = box.getBoundingClientRect(), k = box.offsetWidth / (b.width || 1), at = [(a.left + a.width / 2 - b.left) * k, (a.top - b.top) * k];
      Feier.sparks(box, [[.1, ...at], [.6, ...at], [1.1, ...at]], { px: true, shape: 'schnipsel', colors: ['#ffd54a', '#4f8a5b', '#d8392f', '#4a7fe0', '#f59bb0'], size: 5, up: 260, gravity: 480, life: 1.9, count: 26 });
    });
  }
  // Der Computer ist dran: würfeln, zeigen, was liegen bleibt, eintragen
  function next() {
    clearTimeout(timer);
    if (over() || mine() || lesson) return;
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
    box.classList.toggle('p2', !over() && S.turn === 2); box.classList.toggle('live', !over() && !lesson);
    // Schild über den Würfeln: Wer ist dran? Tisch und Würfel wechseln dazu die Farbe
    const sign = box.querySelector('.turn'), title = over() || lesson ? '' : R.two(S) ? tt(`${who(S.turn)} ist dran`, `${who(S.turn)}'s turn`) : S.turn === 1 ? tt('Du bist dran', 'Your turn') : tt('Der Computer ist dran', 'The computer\'s turn');
    sign.hidden = !title; if (sign.dataset.t !== title) { sign.dataset.t = title; sign.innerHTML = title ? face(S.turn) + title : ''; }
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
    go.textContent = !me && !over() ? tt('Der Computer würfelt …', 'The computer is rolling …') : !left ? tt('Wähl ein Feld', 'Choose a box') : !rolled ? tt('Würfeln', 'Roll') : tt(`Noch einmal würfeln (${left})`, `Roll again (${left})`);
    msg.textContent = over() ? '' : last && !rolled ? tt(`${who(last.p)}: ${last.v} für ${FIELDS[last.f][0]}.`, `${who(last.p)}: ${last.v} for ${FIELDS[last.f][0]}.`)
      : !rolled ? (me ? tt('Los geht’s mit dem ersten Wurf.', 'Start with the first roll.') : '') : !me ? tt(`Wurf ${S.rolls} von ${R.ROLLS}`, `Roll ${S.rolls} of ${R.ROLLS}`) : left ? tt('Tipp Würfel an, die liegen bleiben sollen.', 'Tap the dice you want to keep.') : tt('Trag das Ergebnis in ein freies Feld ein.', 'Enter the result in a free box.');
    rows.forEach((pair, f) => pair.forEach((b, k) => {
      const v = S.sheet[k][f], open = v === null, can = open && me && S.turn === k + 1 && rolled && !faces, now = can ? R.value(f, S.dice) : 0;
      b.disabled = !can; b.className = `pt p${k + 1}` + (open ? '' : ' set') + (can ? now ? ' can' : ' zero' : '') + (sure === f && can ? ' sure' : '') + (last && last.p === k + 1 && last.f === f ? ' new' : '');
      const t = !open ? String(v) : can ? String(now) : ''; if (b.textContent !== t) b.textContent = t;
      b.setAttribute('aria-label', `${FIELDS[f][0]}, ${who(k + 1)}: ${!open ? v : can ? tt(`${now} eintragen`, `enter ${now}`) : tt('frei', 'free')}`);
    }));
    [0, 1].forEach(k => { const up = R.upper(S.sheet[k]); sums[0][k].textContent = up >= R.NEED ? '+' + R.BONUS : `${up}/${R.NEED}`; sums[1][k].firstChild.textContent = R.score(S.sheet[k]); });
    leader();
    if (lesson) return guideStep();
    const round = Math.min(R.FIELDS, S.sheet[0].filter(v => v !== null).length + (S.sheet[0].filter(v => v !== null).length <= S.sheet[1].filter(v => v !== null).length ? 1 : 0));
    api.facts([[`${round}/${R.FIELDS}`, tt('Runde', 'Round')]]);
    api.tools([{ id: 'einf', icon: 'i-help', label: tt('Einführung', 'Introduction'), run: teach }]);
  }
  // Die Summe des Führenden wackelt ab und zu, beim Wechsel der Führung einmal kräftig; bei Gleichstand und in der Einführung keine
  function leader() {
    const [a, b] = S.sheet.map(R.score), now = lesson || a === b ? 0 : a > b ? 1 : 2, took = now && now !== lead && lead !== 0;
    sums[1].forEach((e, k) => { const on = now === k + 1; e.classList.toggle('lead', on); e.title = on ? tt('liegt vorn', 'in the lead') : ''; if (on && took && !calm.matches) e.firstChild.animate([0, -16, 14, -11, 8, 0].map((r, i) => ({ transform: `rotate(${r}deg) scale(${i && i < 5 ? 1.45 : 1})` })), 900); });
    if (now) lead = now;
  }
  function guideStep() {
    const L = LESSON[lesson.step], n = LESSON.length;
    go.classList.toggle('want', !L || (!!L.roll && !spin)); dice.forEach((b, i) => b.classList.toggle('want', !!L && !!L.hold && L.hold.includes(i) && !S.hold[i])); rows.forEach((r, f) => r[0].classList.toggle('want', !!L && L.write === f && !spin));
    msg.innerHTML = L ? `<span><b>${L.title}</b>${L.text}</span>` : `<span><b>${tt('Das war schon alles!', 'That is all there is to it!')}</b>${tt(`Nach dreizehn Runden ist jedes Feld voll, und die höhere Summe gewinnt. Tipp auf den Namen eines Felds oder fahr mit der Maus darüber, dann steht dort, was es zählt.`, 'After thirteen rounds every box is filled, and the higher total wins. Tap the name of a box or move the mouse over it to see what it counts.')}</span>`;
    if (!L) { go.disabled = false; go.textContent = tt('Los geht’s', 'Let’s go'); go.onclick = leave; } else if (!L.roll) go.disabled = true;
    api.facts([[`${Math.min(lesson.step + 1, n)}/${n}`, tt('Schritt', 'Step')]]);
    api.tools([{ id: 'raus', icon: 'i-x', label: L ? tt('Überspringen', 'Skip') : tt('Schließen', 'Close'), keep: true, run: leave }]);
  }
  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, tall = W < 700;
    box.classList.toggle('tall', tall);
    box.style.setProperty('--row', Math.max(25, Math.min(34, Math.floor((H - (tall ? (lesson ? 236 : 196) : 8)) / 16.5))) + 'px');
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
      <p>Die Zahlen in den freien Feldern zeigen, was dein Wurf dort bringt. Fahr mit der Maus über den Namen eines Felds oder tipp ihn an, dann siehst du ein Beispiel. Der Knopf „Einführung“ führt dich durch zwei Züge.</p>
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
      <p>The numbers in the free boxes show what your roll is worth there. Move the mouse over the name of a box or tap it to see an example. The “Introduction” button takes you through two turns.</p>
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
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key, idle: () => !!lesson,
  };
})();
