'use strict';
// ---------------------------------------------------------------------------
// Schiffe versenken – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Erst aufstellen (Status „neu“: ziehen, antippen dreht), nach „Los geht's“ abwechselnd schießen.
// ---------------------------------------------------------------------------
const Schiffe = (() => {
  const R = SchiffeRegeln, N = R.N, THINK_MS = 750;
  let S, api, box, msg, seas = [], timer = 0, tipTimer = 0, tip = -1, drag = null, text = '', focusAt = 44;
  const place = i => String.fromCharCode(65 + i % N) + (Math.floor(i / N) + 1);      // A1 … J10
  const over = () => S.status === 'gewonnen' || S.status === 'verloren';
  const mine = () => S.status === 'laeuft' && S.turn === 0;
  const NAMES = { 5: tt('Flugzeugträger', 'aircraft carrier'), 4: tt('Schlachtschiff', 'battleship'), 3: tt('Kreuzer', 'cruiser'), 2: tt('Schnellboot', 'patrol boat') };

  // Schiff von oben, waagerecht gezeichnet; senkrecht wird die Zeichnung gedreht
  function hull(len, down) {
    const L = len * 40, d = `M6 20C6 9 16 7 26 7H${L - 26}C${L - 14} 7 ${L - 5} 14 ${L - 3} 20C${L - 5} 26 ${L - 14} 33 ${L - 26} 33H26C16 33 6 31 6 20z`;
    let deck = '';
    if (len === 5) deck = `<path d="M22 13H${L - 34}V27H22z" fill="var(--deck)"/><path d="M30 20H${L - 44}" stroke="#fff" stroke-width="2" stroke-dasharray="9 7" opacity=".8"/><path d="M${L - 74} 8h22v7h-22z" fill="var(--tower)"/>`;
    else for (let k = 0; k < len; k++) deck += k === Math.floor(len / 2) ? `<rect x="${k * 40 + 6}" y="12" width="24" height="16" rx="4" fill="var(--tower)"/>` : `<path d="M${k * 40 + 20} 20h15" stroke="var(--tower)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${k * 40 + 20}" cy="20" r="6.5" fill="var(--deck)" stroke="var(--tower)" stroke-width="2"/>`;
    return `<svg viewBox="0 0 ${down ? 40 : L} ${down ? L : 40}" aria-hidden="true"><g ${down ? 'transform="matrix(0 1 -1 0 40 0)"' : ''}><path d="${d}" fill="var(--hull)" stroke="var(--tower)" stroke-width="1.5"/>${deck}</g></svg>`;
  }

  function start(stage, a, state) {
    stop();
    S = state; api = a; tip = -1; drag = null; focusAt = 44;
    text = S.status === 'laeuft' ? (S.turn ? '' : tt('Du bist dran.', 'Your turn.')) : '';
    box = document.createElement('div');
    box.className = 'sv';
    box.innerHTML = `<p class="msg" aria-live="polite"></p><div class="seas"></div><div class="setup"><button data-do="mix">${tt('Neu verteilen', 'Shuffle')}</button><button class="primary" data-do="go">${tt("Los geht's", "Let's go")}</button></div>`;
    msg = box.firstChild;
    seas = [1, 0].map(who => {            // links bzw. oben das Feld des Gegners
      const el = document.createElement('section');
      el.className = who ? 'foe' : 'own';
      el.innerHTML = `<h3></h3><div class="sea" role="group" aria-label="${who ? tt('Gewässer des Computers', "The computer's waters") : tt('Deine Gewässer', 'Your waters')}"></div>`;
      const sea = el.lastChild;
      const cells = Array.from({ length: N * N }, (_, i) => {
        const c = document.createElement(who ? 'button' : 'div');
        c.className = 'w';
        if (who) { c.onclick = () => fire(i); c.onfocus = () => { focusAt = i; }; }
        sea.append(c);
        return c;
      });
      box.children[1].append(el);
      return { who, el, sea, cells, ships: [] };
    });
    box.querySelector('[data-do=mix]').onclick = () => { S.sides[0].ships = R.fleet(Math.random); api.sound('gleiten'); api.save(); render(); };
    box.querySelector('[data-do=go]').onclick = go;
    const own = seas[1].sea;
    own.onpointerdown = down; own.onpointermove = moveShip; own.onpointerup = up;
    own.onpointercancel = () => { drag = null; render(); };
    stage.replaceChildren(box);
    render(); resize(); computer();
  }
  function stop() { clearTimeout(timer); timer = 0; clearTimeout(tipTimer); }

  function resize() {
    const st = box.parentElement, W = st.clientWidth - 20, H = st.clientHeight - 20, setup = S.status === 'neu', tall = W < 700;
    box.classList.toggle('tall', tall && !over());
    let big, small;
    if (setup) big = small = Math.min((W - 4) / N, (H - 138) / N, 46);
    else if (tall && over()) big = small = Math.min((W - 14) / 2 / N, (H - 40) / N);      // am Ende beide Felder nebeneinander
    else if (tall) { small = Math.max(14, Math.min((H - 96) * .3 / N, W * .6 / N)); big = Math.min((W - 4) / N, (H - 96 - small * N) / N, 46); }
    else { big = Math.min((W - 40) / 2 / N, (H - 76) / N, 48); small = big; }
    box.style.setProperty('--big', Math.floor(big) + 'px');
    box.style.setProperty('--small', Math.floor(small) + 'px');
  }

  // ---------------------------------------------------------------- Anzeige
  function render() {
    const setup = S.status === 'neu';
    box.classList.toggle('plan', setup);
    msg.textContent = setup ? tt('Zieh deine Schiffe an ihren Platz. Antippen dreht sie.', 'Drag your ships into place. Tap one to turn it.') : over() ? '' : text;
    for (const sea of seas) {
      const side = S.sides[sea.who], v = R.view(side), gone = R.FLEET.length - R.left(side).length;
      sea.el.firstChild.textContent = sea.who ? tt(`Computer · ${gone} von ${R.FLEET.length} versenkt`, `Computer · ${gone} of ${R.FLEET.length} sunk`) : setup ? tt('Deine Flotte', 'Your fleet') : tt(`Du · ${gone} von ${R.FLEET.length} verloren`, `You · ${gone} of ${R.FLEET.length} lost`);
      sea.cells.forEach((c, i) => {
        const shot = side.shots[i], last = S.last[1 - sea.who] === i && !setup;
        c.className = 'w' + (v[i] >= R.HIT ? ' hit' : v[i] === R.WATER ? (shot ? ' miss' : ' sure') : '') + (last ? ' last' : '') + (sea.who && i === tip ? ' tip' : '');
        if (!sea.who) return;
        c.disabled = !mine() || v[i] !== R.UNKNOWN;
        c.tabIndex = i === focusAt ? 0 : -1;
        c.setAttribute('aria-label', place(i) + ': ' + [tt('unbekannt', 'unknown'), tt('Wasser', 'water'), tt('Treffer', 'hit'), tt('versenkt', 'sunk')][v[i]]);
      });
      sea.ships.forEach(el => el.remove());
      sea.ships = side.ships.map((cells, n) => {
        const dead = !setup && R.sunk(side, cells);
        if (sea.who && !dead && !over()) return null;       // fremde Schiffe erst zeigen, wenn sie versenkt sind oder die Partie vorbei ist
        const el = document.createElement('div'), turned = R.isDown(cells);
        el.className = 'ship' + (dead ? ' dead' : '');
        el.dataset.n = n;
        el.innerHTML = hull(cells.length, turned);
        el.style.cssText = `left:calc(${cells[0] % N} * var(--c));top:calc(${Math.floor(cells[0] / N)} * var(--c));width:calc(${turned ? 1 : cells.length} * var(--c));height:calc(${turned ? cells.length : 1} * var(--c))`;
        sea.sea.append(el);
        return el;
      }).filter(Boolean);
    }
    seas[0].el.classList.toggle('now', mine());
    seas[1].el.classList.toggle('now', S.status === 'laeuft' && S.turn === 1);
    const shots = S.sides[1].shots.reduce((a, b) => a + b, 0);
    api.facts([[setup || over() ? '–' : S.turn ? 'Computer' : tt('Du', 'You'), tt('Am Zug', 'Turn')], [shots, tt('Schüsse', 'Shots')]]);
    api.tools([{ id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: !mine(), run: showHint }]);
  }

  // ---------------------------------------------------------------- Aufstellen: ziehen oder antippen
  const cellAt = e => { const r = seas[1].sea.getBoundingClientRect(), s = r.width / N; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; };
  function down(e) {
    if (S.status !== 'neu' || e.button) return;
    const [x, y] = cellAt(e), i = Math.floor(y) * N + Math.floor(x), n = S.sides[0].ships.findIndex(s => s.includes(i));
    if (n < 0) return;
    const c = S.sides[0].ships[n];
    drag = { id: e.pointerId, n, x, y, dx: x - c[0] % N, dy: y - Math.floor(c[0] / N), to: c[0], on: false, turned: R.isDown(c) };
    seas[1].sea.setPointerCapture(e.pointerId);
  }
  function moveShip(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const [x, y] = cellAt(e), len = R.FLEET[drag.n], el = seas[1].ships[drag.n];
    if (!drag.on && Math.hypot(x - drag.x, y - drag.y) < .3) return;
    drag.on = true;
    const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v))), cx = clamp(x - drag.dx, N - (drag.turned ? 1 : len)), cy = clamp(y - drag.dy, N - (drag.turned ? len : 1));
    drag.to = cy * N + cx;
    el.style.left = `calc(${cx} * var(--c))`; el.style.top = `calc(${cy} * var(--c))`;
    el.classList.add('move');
    el.classList.toggle('bad', !R.free(S.sides[0].ships, R.line(drag.to, len, drag.turned), drag.n));
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag, c = S.sides[0].ships[d.n];
    drag = null;
    let ok = false;
    if (d.on) ok = R.move(S, d.n, d.to, d.turned);
    else {
      // Drehen um das angetippte Schiff; passt es dort nicht, die nächstgelegene freie Stelle in der neuen Richtung
      const spots = [...Array(N * N).keys()].sort((a, b) => dist(a, c[0]) - dist(b, c[0]));
      ok = spots.slice(0, 40).some(i => R.move(S, d.n, i, !d.turned));
    }
    api.sound(ok ? 'gleiten' : 'falsch');
    if (ok) api.save(); else if (d.on) api.toast(tt('Schiffe dürfen sich nicht berühren, auch nicht über Eck.', 'Ships must not touch, not even at the corners.'));
    render();
  }
  const dist = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N));

  // ---------------------------------------------------------------- Gefecht
  function go() {
    if (!R.begin(S)) return;
    text = S.turn ? tt('Der Computer beginnt.', 'The computer starts.') : tt('Du beginnst. Wohin soll der erste Schuss?', 'You start. Where will your first shot go?');
    api.started(); api.sound('glocke');
    render(); resize(); computer();
  }
  function fire(i) {
    if (!mine()) return;
    focusAt = i;
    result(0, i, R.shoot(S, 0, i));
  }
  function computer() {
    if (S.status !== 'laeuft' || S.turn !== 1 || timer) return;
    timer = setTimeout(() => {
      timer = 0;
      const side = S.sides[0], i = R.aim(R.view(side), R.left(side), S.level, Math.random);
      result(1, i, R.shoot(S, 1, i));
    }, THINK_MS);
  }
  function result(who, i, what) {
    if (!what) return;
    tip = -1;
    const ship = what === 'versenkt' ? NAMES[S.sides[1 - who].ships.find(s => s.includes(i)).length] : '';
    text = who ? { wasser: tt(`Der Computer schießt auf ${place(i)}: Wasser. Du bist dran.`, `The computer fires at ${place(i)}: water. Your turn.`), treffer: tt(`Der Computer trifft auf ${place(i)}!`, `The computer hits at ${place(i)}!`), versenkt: tt(`Der Computer versenkt dein Schiff: ${ship}.`, `The computer sinks your ${ship}.`) }[what]
      : { wasser: tt(`${place(i)}: Wasser.`, `${place(i)}: water.`), treffer: tt(`${place(i)}: Treffer! Du darfst noch einmal.`, `${place(i)}: a hit! Go again.`), versenkt: tt(`Versenkt: ${ship}! Du darfst noch einmal.`, `You sank the ${ship}! Go again.`) }[what];
    const hadFocus = seas[0].sea.contains(document.activeElement);
    render();
    if (hadFocus && mine()) seas[0].cells[focusAt].focus();
    api.sound({ wasser: 'platsch', treffer: 'treffer', versenkt: 'boom' }[what]);
    if (over()) {
      resize();
      const shots = S.sides[1].shots.reduce((a, b) => a + b, 0);
      if (S.status === 'gewonnen') { api.won(tt(`${shots} Schüsse`, `${shots} shots`)); Feier.run(() => { Feier.works(box, ['#ffd54a', '#ff6b57', '#7ee0ff', '#fff', '#8dff9e'], 11); Feier.hop(box.querySelectorAll('.own .ship'), i => 300 + i * 160, { up: .16, ms: 900, times: 2 }); }); } else api.lost(tt('Deine Flotte ist versenkt.', 'Your fleet has been sunk.'));
      return;
    }
    api.save(); computer();
  }
  function showHint() {
    if (!mine()) return;
    const side = S.sides[1];
    tip = R.aim(R.view(side), R.left(side), 'schwer', Math.random);
    render();
    api.toast(tt(`${place(tip)} ist gerade am wahrscheinlichsten.`, `${place(tip)} is the most likely spot right now.`));
    clearTimeout(tipTimer); tipTimer = setTimeout(() => { tip = -1; render(); }, 3000);
  }
  function key(e) {
    if (/^[th]$/i.test(e.key)) { showHint(); return true; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d || !mine()) return false;
    // zum nächsten Feld in dieser Richtung, auf das man noch schießen kann
    const inside = seas[0].sea.contains(document.activeElement);
    let x = focusAt % N, y = Math.floor(focusAt / N);
    if (inside || seas[0].cells[focusAt].disabled) do { x += d[0]; y += d[1]; } while (x >= 0 && y >= 0 && x < N && y < N && seas[0].cells[y * N + x].disabled);
    if (x >= 0 && y >= 0 && x < N && y < N) { focusAt = y * N + x; seas[0].cells.forEach((c, i) => { c.tabIndex = i === focusAt ? 0 : -1; }); }
    if (seas[0].cells[focusAt].disabled) focusAt = seas[0].cells.findIndex(c => !c.disabled);
    seas[0].cells[focusAt].focus();
    return true;
  }

  return {
    id: 'schiffe', name: tt('Schiffe versenken', 'Sink the Fleet'), text: tt('Flotte verstecken, Gegner aufspüren. Mit Köpfchen und etwas Glück.', 'Hide your fleet, track down the enemy. With wits and a little luck.'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')]],
    stats: ['played', 'won'],
    help: tt(`
      <p>Du und der Computer habt je sechs Schiffe versteckt: eins mit 5 Feldern, eins mit 4, zwei mit 3 und zwei mit 2. Wer zuerst alle Schiffe des anderen versenkt, gewinnt.</p>
      <ul><li><b>Aufstellen:</b> Zieh deine Schiffe auf dem Feld umher, antippen dreht sie. Schiffe berühren sich nie, auch nicht über Eck.</li>
      <li><b>Schießen:</b> Tipp auf ein Feld des Gegners. Wer trifft, darf gleich noch einmal.</li>
      <li>Rund um ein versenktes Schiff liegt sicher Wasser. Diese Felder werden für dich markiert.</li>
      <li>Wer beginnt, wechselt von Partie zu Partie.</li></ul>
      <h3>Spielt der Computer fair?</h3>
      <p>Ja. Er weiß nur, was seine eigenen Schüsse verraten haben. <b>Leicht</b> schießt oft aufs Geratewohl, <b>Mittel</b> verfolgt jeden Treffer, <b>Schwer</b> rechnet aus, wo deine Schiffe am wahrscheinlichsten liegen.</p>
      <h3>Tastatur</h3>
      <ul><li>Pfeiltasten und <kbd>Enter</kbd> schießen, <kbd>T</kbd> gibt einen Tipp</li></ul>`, `
      <p>You and the computer have each hidden six ships: one of 5 squares, one of 4, two of 3 and two of 2. The first to sink all the other's ships wins.</p>
      <ul><li><b>Placing:</b> drag your ships around the board, tap one to turn it. Ships never touch, not even at the corners.</li>
      <li><b>Firing:</b> tap a square in the enemy's waters. If you hit, you go again.</li>
      <li>There is always water around a sunken ship. These squares are marked for you.</li>
      <li>Who starts changes from game to game.</li></ul>
      <h3>Does the computer play fair?</h3>
      <p>Yes. It only knows what its own shots have revealed. <b>Easy</b> often fires at random, <b>Medium</b> follows up every hit, <b>Hard</b> works out where your ships are most likely to be.</p>
      <h3>Keyboard</h3>
      <ul><li>Arrow keys and <kbd>Enter</kbd> to fire, <kbd>H</kbd> for a hint</li></ul>`),
    preview() {
      const s = 34, X = x => 3 + x * s, Y = y => -1 + y * s;
      let o = '';
      for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) o += `<rect x="${X(x)}" y="${Y(y)}" width="${s - 2}" height="${s - 2}" rx="4" fill="var(--sea)"/>`;
      const ship = (x, y, len) => `<svg x="${X(x) - 1}" y="${Y(y) - 1}" width="${len * s}" height="${s}" viewBox="0 0 ${len * 40} 40">${hull(len, false).replace(/<\/?svg[^>]*>/g, '')}</svg>`;
      o += ship(1, 1, 4) + ship(4, 3, 3);
      for (const [x, y] of [[4, 3], [5, 3], [6, 3]]) o += `<path d="M${X(x) + 10} ${Y(y) + 10}l12 12m0-12-12 12" stroke="var(--fire)" stroke-width="5" stroke-linecap="round"/>`;
      for (const [x, y] of [[0, 3], [2, 4], [7, 1], [6, 0], [8, 3]]) o += `<circle cx="${X(x) + 16}" cy="${Y(y) + 16}" r="6" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--sea2)',
    // Der Beginner wechselt mit jeder neuen Partie
    create(level) { const first = Store.get('schiffe-beginn') === 0 ? 1 : 0; Store.set('schiffe-beginn', first); return R.create(level, Math.random, first); },
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
