'use strict';
// ---------------------------------------------------------------------------
// Schatzgräber – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Eingaben werden zu einem Plan (graben in eine Richtung oder ein Weg über freie Felder), den loop() Schritt für Schritt ausführt.
// ---------------------------------------------------------------------------
const Schatz = (() => {
  const R = SchatzRegeln, STEP_MS = 95, HIT_MS = 135, FALL_MS = 170, DIR_NAMES = Object.keys(R.DIRS);
  let S, api, box, cv, g, shop = {}, size = 40, cam = { x: 0, y: 0 }, view = { w: 0, h: 0 };
  let plan = null, finger = null, frame = 0, next = 0, from = 0, moveAt = -1e9, hitAt = -1e9, face = 'rechts', fx = [], warned = false, shake = -1e9;
  let use = {}, falls = [], blasts = [], ask = { to: -1, at: 0 }, wet = -1e9, full = false, blame = '';
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';
  const deep = () => R.room(S) > 0;             // ab „Mittel“: Gefahren, Rucksack und Ausrüstung
  const vault = () => !!R.LEVELS[S.level].vault, trip = () => !!R.LEVELS[S.level].layers;      // trip: Expedition
  // Fundstücke: [Name, Wirkung, Zeichnung 24 × 24]
  const L = (d, c, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, P = (d, c) => `<path d="${d}" fill="${c}"/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const RELICS = {
    stiefel: [tt('Federstiefel', 'Feather boots'), tt('Jeder zweite Schritt durch freie Gänge kostet keine Kraft.', 'Every other step through open tunnels costs no strength.'), P('M7 3h6v10l7 3v4H6z', '#a9683a') + P('M6 20h14v2H6z', '#4d2c17') + L('M6 6C3 6 2 8 2 10M6 10c-2 0-3 1-3 3', '#dfe9ee', 2)],
    schaufel: [tt('Wunderschaufel', 'Wonder shovel'), tt('Erde räumst du ohne Kraft weg.', 'You clear away earth without using strength.'), L('M19 4 11 12', '#a9683a', 3) + L('m16 3 5 5', '#a9683a') + P('m9 9 6 6c-1 5-5 7-11 7 0-6 1-11 5-13z', '#aebbc3')],
    hammer: [tt('Riesenhammer', 'Giant hammer'), tt('Hartes Gestein braucht einen Schlag weniger.', 'Hard rock takes one blow less.'), L('M12 11 5 21', '#a9683a', 3.2) + P('m8 3 13 7-3 6-13-7z', '#8a98a2')],
    laterne: [tt('Ewige Laterne', 'Everlasting lantern'), tt('Du siehst ein Feld weiter.', 'You can see one square further.'), L('M8 6a4 4 0 0 1 8 0', '#c9d3d8', 2) + P('M6 7h12v3H6zM6 19h12v3H6z', '#7a868e') + P('M7 10h10v9H7z', '#ffd95e') + P('M12 11c2 3 2 6 0 6s-2-3 0-6z', '#ee7d2b')],
    beutel: [tt('Bodenloser Beutel', 'Bottomless bag'), tt('Vier Plätze mehr im Rucksack.', 'Four more slots in your backpack.'), P('M8 7h8c5 5 6 15-4 15S3 12 8 7z', '#a9683a') + L('M7 7h10', '#f2b51d') + P('m8 2 4 2 4-2-1 4H9z', '#8a4f27')],
    rute: [tt('Wünschelrute', 'Divining rod'), tt('Erz im Umkreis von fünf Feldern wird sichtbar.', 'Ore within five squares becomes visible.'), L('M12 21v-8M12 13 5 4M12 13l7-9', '#c08a4c', 3) + O(12, 21, 2, '#2fc3c9')],
    kompass: [tt('Schatzkompass', 'Treasure compass'), tt('Ein Pfeil zeigt zur nächsten Truhe.', 'An arrow points to the nearest chest.'), O(12, 12, 10, '#c98a14') + O(12, 12, 7.5, '#f7f1e0') + P('m12 5 2.6 7H9.4z', '#d23b2f') + P('m12 19 2.6-7H9.4z', '#3d5563')],
    helm: [tt('Glückshelm', 'Lucky helmet'), tt('Der erste Steinschlag jedes Tages prallt ab.', 'The first rockfall of each day bounces off.'), P('M4 16a8 9 0 0 1 16 0z', '#f2b51d') + P('M2 16h20v3H2z', '#c98a14') + O(12, 10, 2.6, '#fffbe0')],
    vogel: [tt('Kanarienvogel', 'Canary'), tt('Er warnt dich rechtzeitig: Gas knallt nicht mehr.', 'It warns you in time: gas no longer explodes.'), P('M6 12a6 6 0 0 1 12-1c0 6-3 9-8 9l-7 2 3-5z', '#ffd43a') + P('m17 8 5 2-5 2z', '#ee7d2b') + O(14.5, 8.5, 1.3, '#22292e') + P('M7 13c3-1 5 0 6 3-3 1-5 0-6-3z', '#e0a91a')],
    oelzeug: [tt('Ölzeug', 'Oilskins'), tt('Wasser bremst dich nicht, Lava kostet nur 10 Kraft.', 'Water does not slow you, lava costs only 10 strength.'), P('M8 3h8l5 6-3 3v10H6V12L3 9z', '#f2b51d') + L('M12 5v16', '#a97708', 1.8) + O(14.5, 12, 1, '#7a5606') + O(14.5, 16, 1, '#7a5606')],
    winde: [tt('Seilwinde', 'Winch'), tt('Zieht dich einmal sofort zum Zelt.', 'Pulls you straight back to the tent, once.'), O(12, 9, 7, '#a9683a') + O(12, 9, 4.5, '#d9b98a') + O(12, 9, 1.6, '#4d2c17') + L('M19 9v9a2.5 2.5 0 0 1-5 0', '#aebbc3')],
    flasche: [tt('Feldflasche', 'Canteen'), tt('Geht dir die Kraft aus, bekommst du einmal 25 zurück.', 'When you run out of strength, you get 25 back, once.'), P('M9 2h6v4H9z', '#7a868e') + O(12, 14, 8, '#3f8a5a') + O(12, 14, 5, '#5fb57d') + P('M12 10c3 4 3 7 0 7s-3-3 0-7z', '#d8f3ff')],
  };
  const relic = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${RELICS[id][2]}</svg>`;
  const DAWN = {
    regen: tt('Regen! Wasser sickert in die Gänge.', 'Rain! Water is seeping into the tunnels.'), beben: tt('Nachts hat die Erde gebebt. Einige Gänge sind verschüttet.', 'The earth shook at night. Some tunnels are blocked.'),
    stark: tt(`Gut geschlafen: heute ${R.REST} Kraft mehr.`, `A good night's sleep: ${R.REST} more strength today.`), markt: tt('Markttag: heute alles zum halben Preis!', 'Market day: everything at half price today!'), haendler: '', '': '',
  };
  const CRATE = {
    muenzen: n => tt(`In der Kiste: ${n} Münzen!`, `In the crate: ${n} coins!`), balken: n => (n ? tt(`In der Kiste: ${n === 1 ? 'ein Balken' : n + ' Balken'}.`, `In the crate: ${n} beam${n === 1 ? '' : 's'}.`) : tt('Balken! Aber du kannst keinen mehr tragen.', 'Beams! But you cannot carry any more.')),
    dynamit: n => (n ? tt('In der Kiste: eine Stange Dynamit.', 'In the crate: a stick of dynamite.') : tt('Dynamit! Aber du kannst keines mehr tragen.', 'Dynamite! But you cannot carry any more.')),
    brot: n => tt(`Eine vergessene Brotzeit: ${n} Kraft zurück.`, `Somebody's forgotten lunch: ${n} strength back.`), karte: () => tt('Eine alte Karte! Sie zeigt eine Truhe.', 'An old map! It shows a chest.'),
    fledermaus: () => tt('Fledermäuse! Sie schnappen sich dein bestes Stück Erz.', 'Bats! They snatch your best piece of ore.'), schreck: () => tt('Fledermäuse! Zum Glück ist dein Rucksack leer.', 'Bats! Luckily your backpack is empty.'),
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function start(stage, a, state) {
    stop();
    S = state; api = a; plan = finger = null; fx = []; from = S.at; warned = false; face = 'rechts'; falls = []; blasts = []; full = false; blame = ''; ask = { to: -1, at: 0 };
    box = document.createElement('div');
    box.className = 'sg' + (deep() ? ' deep' : '');
    box.innerHTML = `<canvas role="img"></canvas><div class="relics"></div><section class="over" role="group" hidden></section><div class="panel"><div class="shop"><div class="money"><b></b><small>${tt('Münzen', 'Coins')}</small></div></div></div>`;
    const panel = box.lastChild; shop = {}; use = {};
    cv = box.firstChild; g = cv.getContext('2d');
    for (const [what, name] of [['pick', tt('Spitzhacke', 'Pickaxe')], ['food', tt('Proviant', 'Rations')], ['map', tt('Schatzkarte', 'Treasure map')], ['bag', tt('Rucksack', 'Backpack')],
      ['lamp', tt('Lampe', 'Lamp')], ['beam', tt('Balken', 'Beam')], ['bomb', tt('Dynamit', 'Dynamite')]]) {
      if (!R.goods(S).includes(what)) continue;
      const b = document.createElement('button');
      b.innerHTML = `<b>${name}</b><small></small>`;
      b.onclick = () => buy(what);
      panel.firstChild.append(b);
      shop[what] = b;
    }
    // Unterwegs steht an derselben Stelle der Rucksack mit dem, was man benutzen kann
    if (deep()) {
      const gear = document.createElement('div');
      gear.className = 'gear';
      gear.innerHTML = '<div class="bag"><span></span><small></small></div>';
      for (const [what, name] of [['beam', tt('Balken setzen', 'Place beam')], ['bomb', tt('Dynamit zünden', 'Light dynamite')], ['winch', tt('Seilwinde', 'Winch')]]) {
        const b = document.createElement('button');
        b.innerHTML = `<b>${name}</b><small></small>`;
        b.onclick = () => apply(what);
        gear.append(b);
        use[what] = b;
      }
      panel.append(gear);
    }
    stage.replaceChildren(box);
    cv.onpointerdown = e => {
      if (e.button || over()) return;
      cv.setPointerCapture(e.pointerId);
      finger = { id: e.pointerId, x: e.offsetX, y: e.offsetY };
      const to = cellAt(finger), way = to >= 0 && !beside(to) && S.seen[to] ? R.path(S, to) : null;
      if (way && way.length) { finger = null; go({ way }); } else if (to !== S.at) go({ dir: aim(), hold: true });
    };
    cv.onpointermove = e => { if (finger && e.pointerId === finger.id) { finger.x = e.offsetX; finger.y = e.offsetY; } };
    cv.onpointerup = cv.onpointercancel = () => { finger = null; };
    ways = ''; info(); resize();        // erst beschriften: die Höhe der Einkaufsleiste zählt mit
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; plan = null; finger = null; }

  // ---------------------------------------------------------------- Eingaben und Ablauf
  const cellAt = p => { const x = Math.floor((p.x + cam.x) / size), y = Math.floor((p.y + cam.y) / size); return x < 0 || x >= S.w || y < 0 || y >= S.h ? -1 : y * S.w + x; };
  const beside = i => DIR_NAMES.some(d => R.neighbor(S, S.at, d) === i);
  // Richtung vom Männchen zum Finger
  function aim() {
    const dx = finger.x + cam.x - (S.at % S.w + .5) * size, dy = finger.y + cam.y - (Math.floor(S.at / S.w) + .5) * size;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < size * .5) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'runter' : 'hoch';
  }
  function go(p) { if (over() || R.waiting(S)) return; plan = p; kick(); }
  function kick() { if (!frame) frame = requestAnimationFrame(loop); }
  function home() {
    const way = R.path(S, R.tent(S));
    if (way && way.length) go({ way, home: true });
    else if (!way) api.toast(tt('Der Rückweg ist versperrt. Grab dir einen neuen!', 'The way home is blocked. Dig yourself a new one!'));
  }
  function halt() { if (plan) { plan = finger = null; api.save(); } }

  function loop(now) {
    frame = 0;
    if (plan && now >= next) turn(now);
    fx = fx.filter(f => now < f.at + 900); falls = falls.filter(f => now < f.t + FALL_MS); blasts = blasts.filter(b => now < b.t + 350);
    draw(now);
    if (plan || fx.length || falls.length || blasts.length || now < shake + 450 || now < moveAt + STEP_MS || now < hitAt + HIT_MS) kick();
  }
  function turn(now) {
    let dir = plan.dir;
    if (plan.way) { const to = plan.way.shift(); dir = DIR_NAMES.find(d => R.neighbor(S, S.at, d) === to); if (!plan.way.length) plan.last = true; }
    else if (plan.hold && finger) { dir = aim() || null; if (dir) plan.dir = dir; else return; }     // Finger liegt auf dem Männchen: warten
    const to = dir ? R.neighbor(S, S.at, dir) : -1, hit = to >= 0 ? S.cells[to] : 0;        // Material vor dem Schlag
    if (plan.way && R.solid(hit)) { plan = null; info(); return; }      // der Weg ist inzwischen verschüttet
    if (hit === R.LAVA) {                       // in Lava nur mit Absicht: zweimal hintereinander
      const sure = ask.to === to && now > ask.at + 350 && now < ask.at + 5000;
      ask = { to: sure ? -1 : to, at: now };
      if (!sure) { plan = finger = null; api.sound('falsch'); api.toast(tt(`Lava! Hindurch kostet ${R.HURT.lava} Kraft. Noch einmal, wenn du es ernst meinst.`, `Lava! Crossing costs ${R.HURT.lava} strength. Once more if you mean it.`)); return; }
    }
    const fresh = S.status === 'neu', was = S.at, r = dir ? R.act(S, dir) : null;
    if (!r) { plan = null; return; }
    if (fresh && S.status !== 'neu') api.started();
    if (dir === 'links' || dir === 'rechts') face = dir;
    if (r.what === 'wand' || r.what === 'zu') {
      plan = null; api.sound('falsch'); hitAt = now;
      if (r.what === 'zu') api.toast(tt(`Die Schatzkammer! Du hast erst ${S.chests} von ${R.CHESTS} Schlüsselteilen.`, `The vault! You have only ${S.chests} of ${R.CHESTS} key pieces.`));
      return;
    }
    if (r.what === 'schritt') { from = was; moveAt = now; next = now + STEP_MS; }
    else { hitAt = now; next = now + HIT_MS; from = S.at; }
    const at = S.at === R.tent(S);
    if (r.find) { fx.push({ i: R.neighbor(S, S.at, dir), text: '+' + R.worth(S, r.find), at: now }); api.sound(r.find === R.TRUHE ? 'truhe' : r.find === R.KAMMER ? 'kammer' : 'fund'); }
    else if (r.what === 'frei') api.sound(hit === R.ERDE ? 'graben' : 'bruch');
    else if (r.what === 'schlag') api.sound('hacke');
    if (r.what === 'schritt' && at) back(r, now);
    if (r.crate) { fx.push({ i: R.neighbor(S, S.at, dir), text: '?', at: now }); if (['fledermaus', 'schreck'].includes(r.crate.what)) api.sound('falsch'); else api.sound('fund'); api.toast(CRATE[r.crate.what](r.crate.n)); }
    if (r.find === R.TRUHE && !over()) api.toast(trip() && S.chests === R.CHESTS ? tt('Alle drei Truhen! Ganz unten leuchtet jetzt das Tor zur nächsten Schicht.', 'All three chests! The gate to the next layer now glows at the very bottom.') : !vault() || trip() ? tt(`Truhe ${S.chests} von ${R.CHESTS} gefunden!`, `Chest ${S.chests} of ${R.CHESTS} found!`)
      : S.chests < R.CHESTS ? tt(`Schlüsselteil ${S.chests} von ${R.CHESTS} gefunden!`, `Key piece ${S.chests} of ${R.CHESTS} found!`)
      : tt('Der Schlüssel ist komplett! Ganz unten leuchtet jetzt die Schatzkammer.', 'The key is complete! The vault now glows at the very bottom.'));
    if (r.lost && !full) { full = true; api.toast(tt('Der Rucksack ist voll. Das Wertloseste bleibt liegen.', 'Your backpack is full. The least valuable piece stays behind.')); }
    if (r.what === 'gas') { plan = finger = null; api.sound('gas'); api.toast(tt('Es zischt: Gas! Der nächste Schlag zündet es.', 'It hisses: gas! The next blow sets it off.')); }
    world(r.ev, now);
    if (R.waiting(S)) plan = finger = null;
    // fertig: Weg zu Ende, oder in das freigelegte Feld getreten und niemand hält mehr gedrückt
    if (plan && (plan.last || (!plan.way && r.what === 'schritt' && !(plan.hold && finger)))) plan = null;
    const open = R.wayHome(S), way = open < 0 ? R.digHome(S) : open;
    if (!over() && !warned && !at && !R.LEVELS[S.level].silent && S.power <= way + 5) {
      warned = true;
      if (!plan || !plan.home) { plan = finger = null; api.toast(tt(`Zeit umzukehren! Kraft ${S.power}, Rückweg ${way}.`, `Time to turn back! Strength ${S.power}, way home ${way}.`)); }
    }
    info();
    if (over()) finish(r); else if (!plan || r.find || at) api.save();
  }
  // Zurück am Zelt, zu Fuß oder mit der Seilwinde: Beute, neuer Tag
  function back(r, now) {
    warned = full = false;
    api.sound(r.load ? 'beute' : 'ablegen');
    if (r.load) fx.push({ i: S.at, text: '+' + r.load, at: now });
    const days = R.limit(S);
    if (over() || !r.dawn) return;
    if (S.today === 'beben') shake = now;
    const day = !days ? tt(`Tag ${S.day}`, `Day ${S.day}`) : S.day === days ? tt('Der letzte Tag vor dem Winter!', 'The last day before winter!') : tt(`Tag ${S.day} von ${days}`, `Day ${S.day} of ${days}`);
    if (deep()) api.toast(day + (DAWN[S.today] ? (S.day === days && days ? ' ' : ' · ') + DAWN[S.today] : ''));
  }
  function finish(r) {
    plan = finger = null;
    const lost = S.status === 'verloren', text = trip() ? tt(`Schicht ${S.layer} · ${S.points} Punkte${lost ? ' (die Hälfte)' : ''}`, `Layer ${S.layer} · ${S.points} points${lost ? ' (half)' : ''}`) : tt(`${S.points} Punkte · Tag ${S.day}`, `${S.points} points · day ${S.day}`);
    if (!lost) { api.finished(trip() ? tt('Heil zurück, mit der ganzen Beute!', 'Safely home with all the loot!') : vault() ? tt('Du hast die Schatzkammer geöffnet!', 'You opened the vault!') : tt('Alle drei Truhen gefunden!', 'You found all three chests!'), text, true); Feier.run(() => Feier.sparks(box, [0, .35, .7, 1.05, 1.4].map(t => [t, .5, .3]), { shape: 'muenze', colors: ['#ffd23f', '#ffe27a', '#f0b429'], size: 8, count: 22, up: 260, speed: 240, gravity: 620, life: 2.2 })); }
    else {
      if (r.winter) api.sound('winter');
      api.finished(r.winter ? tt('Der Winter ist da.', 'Winter has come.') : blame ? tt(`Deine Kraft ist aufgebraucht (${blame}).`, `You ran out of strength (${blame}).`) : tt('Deine Kraft ist aufgebraucht.', 'You ran out of strength.'), text);
    }
  }
  // Was sich nach dem Zug in der Welt bewegt hat: zeigen und hören
  const WHY = { stein: tt('Geröll', 'falling rock'), gas: tt('Gasexplosion', 'gas explosion'), lava: tt('Lava', 'lava'), dynamit: tt('Dynamit', 'dynamite') };
  function world(ev, now) {
    const heard = new Set(), far = i => Math.max(Math.abs(i % S.w - S.at % S.w), Math.abs(Math.floor(i / S.w) - Math.floor(S.at / S.w)));
    let hurt = 0;
    blame = '';
    for (const e of ev) {
      if (e.what === 'helm') { plan = finger = null; api.sound('hacke'); api.toast(tt('Klonk! Der Glückshelm hat gehalten.', 'Clonk! The lucky helmet held.')); continue; }
      if (e.what === 'flasche') { plan = finger = null; api.sound('fund'); api.toast(tt(`Letzter Schluck aus der Feldflasche: ${R.SIP} Kraft!`, `Last sip from the canteen: ${R.SIP} strength!`)); continue; }
      if (e.what === 'grollt') { plan = finger = null; shake = now; api.sound('wackelt'); api.toast(tt('Es grollt im Berg. Gleich bricht irgendwo etwas ein!', 'The mountain rumbles. Something is about to cave in!')); continue; }
      if (e.what === 'einsturz') { shake = now; heard.add('geroell'); if (R.wayHome(S) < 0) api.toast(tt('Einsturz! Der Rückweg ist versperrt.', 'Cave-in! The way home is blocked.')); continue; }
      if (e.what === 'schaden') { hurt += e.n; blame = WHY[e.why]; continue; }
      if (e.what === 'wackelt' && Math.abs(e.at + S.w - S.at) <= 1 && e.at + S.w !== S.at) plan = finger = null;      // eben untergraben: nicht von selbst darunterlaufen
      if (e.what === 'faellt') falls.push({ from: e.at, to: e.to, t: now });
      if (e.what === 'knall') blasts.push({ at: e.at, t: now });
      if (far(e.at) > 7) continue;
      if (e.what === 'wasser') { if (now > wet + 2500) heard.add('wasser'); wet = now; } else heard.add({ wackelt: 'wackelt', faellt: 'geroell', knall: 'boom', lava: 'lava', dampf: 'lava' }[e.what]);
    }
    for (const name of heard) api.sound(name);
    if (!hurt) return;
    plan = finger = null;
    fx.push({ i: S.at, text: '−' + hurt, at: now, bad: true });
    if (!over()) api.toast(tt(`${blame}: ${hurt} Kraft verloren!`, `${blame[0].toUpperCase() + blame.slice(1)}: you lost ${hurt} strength!`));
  }
  function apply(what) {
    const r = R.use(S, what), now = performance.now();
    if (!r) return;
    plan = null;
    if (what === 'winch') { from = S.at; back(r, now); info(); kick(); if (over()) finish(r); else api.save(); return; }
    if (what === 'beam') api.sound('holz');
    else api.sound('lunte');
    if (what === 'bomb') api.toast(tt(`Die Lunte brennt: noch ${S.fuse} Züge. Geh mindestens zwei Felder weg!`, `The fuse is lit: ${S.fuse} moves left. Get at least two squares away!`));
    info(); kick(); api.save();
  }
  function buy(what) {
    if (!R.buy(S, what)) return;
    api.sound('ablegen'); info(); kick(); api.save();
    if (what === 'map') api.toast(tt('Die Karte zeigt dir eine Truhe. Such den hellen Fleck im Dunkeln.', 'The map shows you a chest. Look for the lit patch in the dark.'));
  }
  // Entscheidungen: Fundstück aus der Truhe, Händler, Tor zur nächsten Schicht. Solange eine offen ist, steht das Spiel.
  let ways = '';
  function decide() {
    const el = box.querySelector('.over'), now = [S.offer.join(), S.trade, S.trade && S.money, S.gate, over()].join('|');
    if (now === ways) return;
    ways = now; el.hidden = !R.waiting(S) || over();
    if (el.hidden) return;
    const card = (data, pic, name, text, off) => `<button ${data}${off ? ' disabled' : ''}>${pic}<span><b>${name}</b><small>${text}</small></span></button>`, p = R.tradePrice(S);
    if (S.offer.length) el.innerHTML = `<h3>${S.offer.length > 1 ? tt('In der Truhe liegt ein Fundstück. Welches nimmst du?', 'The chest holds a keepsake. Which one will you take?') : tt('In der Truhe liegt ein Fundstück!', 'The chest holds a keepsake!')}</h3>` + S.offer.map(id => card(`data-take="${id}"`, relic(id), RELICS[id][0], RELICS[id][1])).join('');
    else if (S.trade) el.innerHTML = `<h3>${tt('Ein Händler am Zelt bietet dir ein Fundstück an.', 'A trader at the tent offers you a keepsake.')}</h3>` + card('data-deal="1"', relic(S.trade), RELICS[S.trade][0], `${RELICS[S.trade][1]}<br><b>${S.money < p ? tt(`${p} Münzen, du hast ${S.money}`, `${p} coins, you have ${S.money}`) : tt(`Kaufen für ${p} Münzen`, `Buy for ${p} coins`)}</b>`, S.money < p) + card('data-deal=""', '', tt('Nein, danke', 'No, thank you'), tt('Er zieht weiter.', 'He moves on.'));
    else el.innerHTML = `<h3>${tt(`Das Tor zur Schicht ${S.layer + 1} ist offen!`, `The gate to layer ${S.layer + 1} is open!`)}</h3><p>${tt(`Du hast ${S.points} Punkte. Kehrst du heim, gehören sie dir. Geht weiter unten etwas schief, bleibt dir nur die Hälfte.`, `You have ${S.points} points. Go home and they are yours. If something goes wrong further down, you keep only half.`)}</p>` +
      card('data-pass="1"', '', tt('Tiefer hinab', 'Further down'), tt('Alles ist mehr wert, aber die Luft wird dünner. Der Abstieg dauert einen Tag.', 'Everything is worth more, but the air gets thinner. The descent takes a day.')) + card('data-pass=""', '', tt('Heimkehren', 'Go home'), tt('Beute sichern und die Expedition beenden.', 'Bank the loot and end the expedition.'));
    el.querySelectorAll('button').forEach(b => { b.onclick = () => settle(b.dataset); });
  }
  function settle(d) {
    const layer = S.layer;
    if (d.take ? !R.choose(S, d.take) : d.pass !== undefined ? !R.pass(S, !!d.pass) : !R.deal(S, !!d.deal)) return;
    api.sound(d.take || d.deal ? 'fund' : d.pass ? 'kammer' : 'ablegen');
    if (S.layer !== layer) { from = S.at; falls = []; blasts = []; fx = []; warned = full = false; api.toast(tt(`Schicht ${S.layer}. Tag ${S.day} von ${R.limit(S)}.`, `Layer ${S.layer}. Day ${S.day} of ${R.limit(S)}.`)); }
    info(); kick();
    if (over()) finish({}); else api.save();
  }
  function info() {
    const open = R.wayHome(S), way = open < 0 ? R.digHome(S) : open, here = S.at === R.tent(S), days = R.limit(S);
    cv.setAttribute('aria-label', tt(`Bergwerk. Tiefe ${Math.floor(S.at / S.w)}, Kraft ${S.power}, Rückweg ${way}`, `Mine. Depth ${Math.floor(S.at / S.w)}, strength ${S.power}, way home ${way}`));
    api.facts([[`${S.chests}/${R.CHESTS}`, vault() && !trip() ? tt('Schlüssel', 'Keys') : tt('Truhen', 'Chests')], [S.power, tt('Kraft', 'Strength')], [way, open < 0 ? tt('versperrt', 'blocked') : tt('Rückweg', 'Home')]]);
    // Der Tag steht unten beim Rucksack und bei den Münzen, damit die Leiste oben auf dem Handy einzeilig bleibt
    const today = days ? (trip() ? tt(`Schicht ${S.layer} · `, `Layer ${S.layer} · `) : '') + tt(`Tag ${Math.min(S.day, days)} von ${days}`, `Day ${Math.min(S.day, days)} of ${days}`) : '';
    if (days) box.querySelector('.money small').textContent = today;

    api.tools([{ id: 'heim', icon: 'i-home', label: tt('Zum Zelt', 'To the tent'), off: over() || here, run: home }]);
    box.querySelector('.money b').textContent = days ? tt(`${S.money} Mz.`, `${S.money} c.`) : S.money;
    for (const what of Object.keys(shop)) {
      const p = R.price(S, what);
      shop[what].disabled = !R.canBuy(S, what);
      shop[what].lastChild.textContent = !p ? tt('ausverkauft', 'sold out') : here || S.money < p ? tt(`${p} Münzen`, `${p} coins`) : tt(`${p} · am Zelt`, `${p} · at the tent`);
      if (what === 'beam' || what === 'bomb') shop[what].lastChild.textContent = tt(`${p || 'voll'} · hast ${S[what + 's']}`, `${p || 'full'} · have ${S[what + 's']}`);
    }
    if (deep()) {
      box.classList.toggle('below', !here);
      box.querySelector('.bag span').innerHTML = Array.from({ length: R.room(S) }, (_, k) => `<i class="o${S.bag[k] || 0}"></i>`).join('');
      box.querySelector('.bag small').textContent = tt(`Rucksack ${S.bag.length}/${R.room(S)}`, `Backpack ${S.bag.length}/${R.room(S)}`) + (today ? ' · ' + today : '');
      for (const what of Object.keys(use)) {
        use[what].disabled = !R.canUse(S, what);
        if (what === 'winch') { use.winch.hidden = !R.has(S, 'winde'); use.winch.lastChild.textContent = S.spent.includes('winde') ? tt('verbraucht', 'used up') : tt('zum Zelt', 'to the tent'); continue; }
        use[what].lastChild.textContent = what === 'bomb' && S.bomb >= 0 ? tt(`zündet in ${S.fuse}`, `blows in ${S.fuse}`) : tt(`noch ${S[what + 's']}`, `${S[what + 's']} left`);
      }
    }
    const chips = box.querySelector('.relics'), now = S.relics.join() + S.spent.join();
    if (chips.dataset.now !== now) {
      chips.dataset.now = now;
      chips.innerHTML = S.relics.map(id => `<button data-id="${id}" class="${S.spent.includes(id) ? 'spent' : ''}" aria-label="${esc(RELICS[id][0] + ': ' + RELICS[id][1])}" title="${esc(RELICS[id][0])}">${relic(id)}</button>`).join('');
      chips.querySelectorAll('button').forEach(b => { b.onclick = () => api.toast(`${RELICS[b.dataset.id][0]}: ${RELICS[b.dataset.id][1]}`); });
    }
    decide();
    box.classList.toggle('low', !over() && S.power <= way + 5 && !here);
  }

  // ---------------------------------------------------------------- Zeichnen
  function resize() {
    const st = box.parentElement, w = st.clientWidth - 20;
    box.style.setProperty('--w', Math.max(Math.min(w, S.w * size), Math.min(w, 460)) + 'px');
    const h = st.clientHeight - 20 - box.lastChild.offsetHeight - 8;
    size = Math.max(28, Math.min(54, Math.floor(w / S.w), Math.floor(h / 9)));
    view = { w: Math.min(w, S.w * size), h: Math.max(180, Math.min(h, (S.h + 2) * size)) };
    const dpr = Math.min(3, (devicePixelRatio || 1) * (api.scale || 1));
    cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr);
    cv.style.width = view.w + 'px'; cv.style.height = view.h + 'px';
    box.style.setProperty('--vw', view.w + 'px'); box.style.setProperty('--vh', view.h + 'px');
    box.style.setProperty('--w', Math.max(view.w, Math.min(w, 460)) + 'px');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }
  const hash = (i, k) => { let h = Math.imul(i + 11, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const STONE = { [R.ERDE]: ['#8f6238', '#a97848', '#6d4826'], [R.STEIN]: ['#7f8a90', '#98a4aa', '#626c72'], [R.FELS]: ['#505b66', '#66727e', '#3b444e'], [R.GRUND]: ['#2b2f38', '#3a3f4a', '#1d2027'] };
  const BASE = { [R.KOHLE]: R.STEIN, [R.GOLD]: R.STEIN, [R.JUWEL]: R.FELS, [R.TRUHE]: R.ERDE, [R.GAS]: R.STEIN, [R.KAMMER]: R.GRUND, [R.KISTE]: R.ERDE };
  const ORE = { [R.KOHLE]: ['#20252b', '#454d57'], [R.GOLD]: ['#f2b51d', '#ffe28a'], [R.JUWEL]: ['#2fc3c9', '#b5f5f0'] };

  function draw(now) {
    const dark = document.documentElement.dataset.theme === 'dark', s = size, W = S.w, f = calm.matches ? 1 : Math.min(1, Math.max(0, (now - moveAt) / STEP_MS));
    const px = (from % W + (S.at % W - from % W) * f) * s, py = (Math.floor(from / W) + (Math.floor(S.at / W) - Math.floor(from / W)) * f) * s;
    cam.x = Math.max(0, Math.min(W * s - view.w, px + s / 2 - view.w / 2));
    cam.y = Math.max(-2 * s, Math.min(S.h * s - view.h, py + s / 2 - view.h * .45));
    const quiver = now < shake + 450 && !calm.matches ? Math.sin(now / 18) * s * .09 * (1 - (now - shake) / 450) : 0;
    g.save();
    g.translate(-cam.x + quiver, -cam.y);
    // Himmel und Wiese; ab der zweiten Schicht der Expedition eine Höhle mit Laternen
    const cave = S.layer > 1, sky = g.createLinearGradient(0, -2 * s, 0, s);
    const wet = S.today === 'regen';
    sky.addColorStop(0, cave ? '#14100d' : dark ? '#101a33' : wet ? '#7f94a3' : '#8cc7ea'); sky.addColorStop(1, cave ? '#3b2a1c' : dark ? '#2a3f63' : wet ? '#b7c5cd' : '#d9f0fa');
    g.fillStyle = sky; g.fillRect(0, -2 * s, W * s, 3 * s);
    if (cam.y < s) {
      if (cave) for (const k of [.12, .88]) { g.fillStyle = 'rgba(255,200,90,.22)'; g.beginPath(); g.arc(W * s * k, -.6 * s, s * 1.3, 0, 7); g.fill(); g.fillStyle = '#ffd95e'; g.fillRect(W * s * k - s * .12, -.8 * s, s * .24, s * .36); g.fillStyle = '#6d4826'; g.fillRect(W * s * k - s * .03, -2 * s, s * .06, s * 1.2); }
      else if (wet) { g.strokeStyle = dark ? '#7f9cc4' : '#eef6fa'; g.lineWidth = Math.max(1, s * .04); g.beginPath(); for (let k = 0; k < W * 4; k++) { const X = hash(k, 91) * W * s, Y = (hash(k, 92) * 2.7 - 2) * s; g.moveTo(X, Y); g.lineTo(X - s * .08, Y + s * .3); } g.stroke(); }
      else { g.fillStyle = dark ? '#f3efd2' : '#ffd95e'; g.beginPath(); g.arc((W - 1.6) * s, -.9 * s, s * .42, 0, 7); g.fill(); }
      if (S.trade) trader((R.tent(S) + 2.3) * s, s);
      tent((R.tent(S) + .5) * s, s);
    }
    const y0 = Math.max(1, Math.floor(cam.y / s)), y1 = Math.min(S.h - 1, Math.floor((cam.y + view.h) / s));
    for (let y = y0; y <= y1; y++) for (let x = Math.floor(cam.x / s); x <= Math.min(W - 1, Math.floor((cam.x + view.w) / s)); x++) cube(y * W + x, x * s, y * s, s, now);
    for (const f of falls) {
      const q = Math.min(1, (now - f.t) / FALL_MS), y = Math.floor(f.from / W) + (Math.floor(f.to / W) - Math.floor(f.from / W)) * q * q;
      if (!calm.matches && S.seen[f.to]) boulder(f.from, f.from % W * s, y * s, s);
    }
    miner(px + s / 2, py + s, s, now);
    if (R.has(S, 'kompass') && !over()) needle(px + s / 2, py + s / 2, s);
    if (S.bomb >= 0) dynamite(S.bomb % W * s, Math.floor(S.bomb / W) * s, s);
    for (const b of blasts) {
      const q = (now - b.t) / 350, X = (b.at % W + .5) * s, Y = (Math.floor(b.at / W) + .5) * s;
      for (const [c, r] of [['#ff8a2a', 1.7], ['#ffd95e', 1.15], ['#fffbe0', .6]]) { g.globalAlpha = Math.max(0, .85 * (1 - q)); g.fillStyle = c; g.beginPath(); g.arc(X, Y, s * r * (calm.matches ? 1 : .4 + .6 * q), 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    g.textAlign = 'center'; g.font = `800 ${Math.round(s * .5)}px system-ui, sans-serif`;
    for (const { i, text, at, bad } of fx) {
      const a = (now - at) / 900, X = (i % W + .5) * s, Y = (Math.floor(i / W) + .4) * s - (calm.matches ? 0 : a * s * .9);
      g.globalAlpha = Math.max(0, 1 - a * a); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(text, X, Y); g.fillStyle = bad ? '#ff8d78' : '#ffe28a'; g.fillText(text, X, Y);
    }
    g.restore();
  }
  // Kompass: Pfeil neben dem Männchen zur nächsten Truhe (oder zum offenen Tor)
  function needle(x, y, s) {
    const kind = S.chests < R.CHESTS ? R.TRUHE : R.KAMMER, all = S.cells.flatMap((c, i) => (c === kind ? [[i % S.w - S.at % S.w, Math.floor(i / S.w) - Math.floor(S.at / S.w)]] : []));
    if (!all.length) return;
    const [dx, dy] = all.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0], a = Math.atan2(dy, dx);
    g.save(); g.translate(x + Math.cos(a) * s * 1.05, y + Math.sin(a) * s * 1.05); g.rotate(a);
    g.lineWidth = Math.max(2, s * .08); g.strokeStyle = 'rgba(0,0,0,.7)'; g.fillStyle = '#ff5a48'; g.beginPath(); g.moveTo(s * .3, 0); g.lineTo(-s * .16, -s * .2); g.lineTo(-s * .06, 0); g.lineTo(-s * .16, s * .2); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  // Der Händler mit seinem Karren
  function trader(x, y) {
    const s = size;
    g.fillStyle = '#7a4a2a'; g.fillRect(x - s * .1, y - s * .62, s * 1.1, s * .36);
    g.fillStyle = '#5b8f4a'; g.beginPath(); g.moveTo(x - s * .16, y - s * .62); g.quadraticCurveTo(x + s * .45, y - s * 1.35, x + s * 1.06, y - s * .62); g.fill();
    for (const k of [.12, .8]) { g.fillStyle = '#3a2413'; g.beginPath(); g.arc(x + s * k, y - s * .17, s * .17, 0, 7); g.fill(); g.fillStyle = '#c08a4c'; g.beginPath(); g.arc(x + s * k, y - s * .17, s * .08, 0, 7); g.fill(); }
    g.fillStyle = '#6a3f8a'; g.fillRect(x - s * .5, y - s * .5, s * .32, s * .5); g.fillStyle = '#e9b98a'; g.fillRect(x - s * .46, y - s * .74, s * .24, s * .24); g.fillStyle = '#3a2350'; g.fillRect(x - s * .54, y - s * .84, s * .4, s * .12);
  }
  function tent(x, y) {
    const s = size;
    g.fillStyle = '#d9542f'; g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x + s * .95, y); g.lineTo(x - s * .95, y); g.fill();
    g.fillStyle = '#f3d9b0'; g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x + s * .38, y); g.lineTo(x - s * .38, y); g.fill();
    g.fillStyle = '#5b2b1a'; g.beginPath(); g.moveTo(x, y - s * .85); g.lineTo(x + s * .24, y); g.lineTo(x - s * .24, y); g.fill();
  }
  // Geröll: ein runder Brocken in einer Höhle. Wackelt er, rieselt es darunter.
  function boulder(i, x, y, s) {
    const X = x + s / 2, Y = y + s * .52, r = s * .46;
    g.fillStyle = '#4f453d'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
    g.fillStyle = '#9c8b79'; g.beginPath(); g.arc(X, Y - s * .02, r * .9, 0, 7); g.fill();
    g.fillStyle = '#b9a893'; g.beginPath(); g.arc(X - r * .25, Y - r * .3, r * .45, 0, 7); g.fill();
    g.strokeStyle = '#5f5348'; g.lineWidth = Math.max(1.2, s * .04); g.beginPath();
    const a = hash(i, 3) * 6; g.moveTo(X + Math.cos(a) * r * .8, Y + Math.sin(a) * r * .8); g.lineTo(X, Y + r * .1); g.lineTo(X + Math.cos(a + 2) * r * .6, Y + Math.sin(a + 2) * r * .6); g.stroke();
  }
  function dynamite(x, y, s) {
    g.fillStyle = '#c9352b'; for (const k of [.3, .44, .58]) g.fillRect(x + s * k, y + s * .52, s * .12, s * .4);
    g.fillStyle = '#2b2119'; g.fillRect(x + s * .28, y + s * .68, s * .44, s * .07);
    g.strokeStyle = '#e8dcc0'; g.lineWidth = s * .05; g.beginPath(); g.moveTo(x + s * .5, y + s * .52); g.quadraticCurveTo(x + s * .55, y + s * .3, x + s * .72, y + s * .34); g.stroke();
    g.fillStyle = '#ffd95e'; g.beginPath(); g.arc(x + s * .73, y + s * .33, s * .08, 0, 7); g.fill();
    g.textAlign = 'center'; g.font = `800 ${Math.round(s * .42)}px system-ui, sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(S.fuse, x + s * .3, y + s * .42); g.fillStyle = '#fff'; g.fillText(S.fuse, x + s * .3, y + s * .42);
  }
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.fill(); };
  function cube(i, x, y, s, now) {
    const c = S.cells[i], shown = S.seen[i] || (over() && (c === R.TRUHE || c === R.KAMMER)), row = Math.floor(i / S.w);
    if (!shown) { g.fillStyle = hash(i, 0) < .5 ? '#0d1115' : '#10151a'; g.fillRect(x, y, s + 1, s + 1); return; }
    const open = k => k >= 0 && k < S.cells.length && !R.solid(S.cells[k]), rolling = falls.some(f => f.to === i) && !calm.matches;
    if (!R.solid(c) || c === R.GEROELL) {
      g.fillStyle = '#2d2119'; g.fillRect(x, y, s + 1, s + 1);
      g.fillStyle = '#241a13'; for (let k = 0; k < 3; k++) g.fillRect(x + hash(i, k) * s * .8, y + hash(i, k + 9) * s * .8, s * .2, s * .12);
      if (c !== R.GEROELL && (open(i - S.w) || open(i + S.w))) {     // Leiter in Schächten
        g.fillStyle = '#a9773f'; g.fillRect(x + s * .24, y, s * .07, s + 1); g.fillRect(x + s * .69, y, s * .07, s + 1);
        for (let k = 0; k < 3; k++) g.fillRect(x + s * .24, y + s * (.13 + k / 3), s * .52, s * .07);
      }
      if (c === R.BALKEN) {
        g.fillStyle = '#6f4420'; g.fillRect(x + s * .04, y + s * .1, s * .13, s * .9); g.fillRect(x + s * .83, y + s * .1, s * .13, s * .9);
        g.fillStyle = '#c08a4c'; g.fillRect(x, y, s + 1, s * .17); g.fillStyle = '#8d5a2a'; g.fillRect(x, y + s * .13, s + 1, s * .05);
      }
      if (c === R.WASSER || c === R.LAVA) {
        const [m, hi, lo] = c === R.WASSER ? ['rgba(46,128,196,.82)', '#a9dcf7', '#1d5c93'] : ['#e2541b', '#ffd34d', '#8f2408'], top = open(i - S.w) && S.cells[i - S.w] !== c ? s * .16 : 0;
        g.fillStyle = m; g.fillRect(x, y + top, s + 1, s + 1 - top);
        g.fillStyle = lo; for (let k = 0; k < 3; k++) g.fillRect(x + hash(i, k) * s * .7, y + s * (.35 + .2 * k), s * .26, s * .06);
        g.fillStyle = hi; if (top) g.fillRect(x, y + top, s + 1, s * .07); for (let k = 0; k < 2; k++) g.fillRect(x + hash(i, k + 4) * s * .75, y + s * (.3 + .3 * k), s * .2, s * .06);
      }
      if (c === R.GEROELL && !rolling) {
        const wob = S.loose.some(l => l[0] === i);
        boulder(i, x + (wob && !calm.matches ? s * .05 * (now % 60 < 30 ? 1 : -1) : 0), y, s);
        if (wob) {
          g.fillStyle = '#d8c7ae'; for (let k = 0; k < 4; k++) g.fillRect(x + s * (.2 + .18 * k), y + s * (1.02 + .2 * hash(i, 60 + k)), s * .06, s * .1);
          g.textAlign = 'center'; g.font = `900 ${Math.round(s * .6)}px system-ui, sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText('!', x + s / 2, y + s * .74); g.fillStyle = '#ffdf5a'; g.fillText('!', x + s / 2, y + s * .74);
        }
      }
    } else {
      const shake = i === S.hurt && now < hitAt + 90 && !calm.matches ? s * .04 * (now % 40 < 20 ? 1 : -1) : 0, [m, hi, lo] = STONE[BASE[c] || c], e = Math.max(2, s * .09);
      x += shake;
      g.fillStyle = m; g.fillRect(x, y, s, s);
      for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? hi : lo; g.globalAlpha = .55; g.fillRect(x + e + hash(i, k) * (s - 3 * e), y + e + hash(i, k + 5) * (s - 3 * e), s * .13, s * .1); }
      g.globalAlpha = 1;
      g.fillStyle = hi; g.fillRect(x, y, s, e); g.fillRect(x, y, e, s);
      g.fillStyle = lo; g.fillRect(x, y + s - e, s, e); g.fillRect(x + s - e, y, e, s);
      if (row === 1 && S.layer < 2) { g.fillStyle = '#4f9a3f'; g.fillRect(x, y, s, s * .22); g.fillStyle = '#6cba55'; g.fillRect(x, y, s, s * .08); for (let k = 0; k < 4; k++) { g.fillStyle = '#4f9a3f'; g.fillRect(x + k * s / 4, y + s * .2, s / 8, s * (.05 + .12 * hash(i, k))); } }
      if (ORE[c]) for (const [a, b, r] of [[.33, .36, .15], [.66, .5, .17], [.38, .7, .13]]) {
        const X = x + a * s, Y = y + b * s, q = r * s;
        poly([[X, Y - q], [X + q, Y], [X, Y + q], [X - q, Y]], ORE[c][0]); poly([[X, Y - q], [X + q * .5, Y - q * .5], [X - q * .3, Y + q * .1], [X - q, Y]], ORE[c][1]);
      }
      if (c === R.KISTE) {                                // alte Kiste: was drin ist, zeigt sich erst beim Öffnen
        g.fillStyle = '#4d2f17'; g.fillRect(x + s * .12, y + s * .16, s * .76, s * .72); g.fillStyle = '#9a6a38'; for (let k = 0; k < 3; k++) g.fillRect(x + s * .17, y + s * (.21 + .22 * k), s * .66, s * .18);
        g.textAlign = 'center'; g.font = `900 ${Math.round(s * .52)}px system-ui, sans-serif`; g.lineWidth = Math.max(2, s * .08); g.strokeStyle = '#3a2210'; g.strokeText('?', x + s / 2, y + s * .71); g.fillStyle = '#ffe9b0'; g.fillText('?', x + s / 2, y + s * .71);
      }
      if (c === R.GRUND) { g.strokeStyle = '#4a505d'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(x + s * .25, y + s * .25); g.lineTo(x + s * .75, y + s * .75); g.moveTo(x + s * .75, y + s * .25); g.lineTo(x + s * .25, y + s * .75); g.stroke(); }
      if (c === R.GAS) {                                  // Gas: grüne Schlieren im Stein
        g.strokeStyle = '#b6e34f'; g.lineWidth = Math.max(1.6, s * .06); g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { const X = x + s * (.24 + .26 * k), Y = y + s * (.74 - .1 * hash(i, 70 + k)); g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X - s * .14, Y - s * .16, X + s * .16, Y - s * .26, X, Y - s * .44); g.stroke(); }
        g.lineCap = 'butt';
      }
      if (c === R.KAMMER) {
        g.fillStyle = '#8a6412'; g.fillRect(x + s * .08, y + s * .08, s * .84, s * .88);
        g.fillStyle = S.chests === R.CHESTS ? '#ffd95e' : '#d3a02c'; g.fillRect(x + s * .14, y + s * .14, s * .33, s * .8); g.fillRect(x + s * .53, y + s * .14, s * .33, s * .8);
        g.fillStyle = '#3a2806'; g.beginPath(); g.arc(x + s * .5, y + s * .46, s * .12, 0, 7); g.fill(); g.fillRect(x + s * .45, y + s * .48, s * .1, s * .24);
      }
      if (c === R.TRUHE) {
        g.fillStyle = '#5a2f14'; g.fillRect(x + s * .14, y + s * .26, s * .72, s * .58);
        g.fillStyle = '#b06a2c'; g.fillRect(x + s * .18, y + s * .3, s * .64, s * .2); g.fillRect(x + s * .18, y + s * .55, s * .64, s * .25);
        g.fillStyle = '#ffd04a'; g.fillRect(x + s * .42, y + s * .44, s * .16, s * .2); g.fillRect(x + s * .14, y + s * .5, s * .72, s * .05);
      } else if (c !== R.GRUND && c !== R.KAMMER && R.glitters(S, i)) for (let k = 0; k < 2; k++) {     // Funkeln: eine Truhe ist nah
        const X = x + s * (.22 + .56 * hash(i, 20 + k)), Y = y + s * (.25 + .5 * hash(i, 30 + k)), q = s * (.1 + .06 * hash(i, 40 + k));
        poly([[X, Y - q], [X + q * .25, Y - q * .25], [X + q, Y], [X + q * .25, Y + q * .25], [X, Y + q], [X - q * .25, Y + q * .25], [X - q, Y], [X - q * .25, Y - q * .25]], '#fff3b0');
      }
      if (i === S.hurt && S.hits) {                      // Risse
        g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = Math.max(1.5, s * .05); g.beginPath();
        for (let k = 0; k <= Math.min(4, S.hits); k++) { const a = hash(i, 50 + k) * 6.28; g.moveTo(x + s / 2, y + s / 2); g.lineTo(x + s / 2 + Math.cos(a) * s * .22, y + s / 2 + Math.sin(a) * s * .26); g.lineTo(x + s / 2 + Math.cos(a + .35) * s * .4, y + s / 2 + Math.sin(a + .35) * s * .4); }
        g.stroke();
      }
    }
    // Außerhalb des Lampenlichts dunkler
    const far = Math.max(Math.abs(i % S.w - S.at % S.w), Math.abs(row - Math.floor(S.at / S.w)));
    const dim = far - R.sight(S);
    if (row > 1 && dim > 0 && !over() && c !== R.LAVA) { g.fillStyle = `rgba(8,10,14,${Math.min(.5, .2 * dim)})`; g.fillRect(x - 1, y, s + 2, s + 1); }
  }
  // Das Männchen; x, y = Mitte unten
  function miner(x, y, s, now) {
    const dir = face === 'links' ? -1 : 1, swing = now < hitAt + HIT_MS ? Math.sin((now - hitAt) / HIT_MS * Math.PI) : 0;
    const walk = now < moveAt + STEP_MS ? s * .06 : 0;
    g.save(); g.translate(x, y); g.scale(dir, 1);
    g.fillStyle = '#26364f'; g.fillRect(-s * .17, -s * .2, s * .13, s * .2 - walk); g.fillRect(s * .04, -s * .2, s * .13, s * .2);
    g.fillStyle = '#2f62c9'; g.fillRect(-s * .2, -s * .5, s * .4, s * .32);
    g.fillStyle = '#e9b98a'; g.fillRect(-s * .15, -s * .74, s * .32, s * .25);
    g.fillStyle = '#1d1d1d'; g.fillRect(s * .07, -s * .65, s * .05, s * .07);
    g.fillStyle = '#f2b51d'; g.fillRect(-s * .2, -s * .86, s * .4, s * .15); g.fillRect(-s * .2, -s * .75, s * .46, s * .05);
    g.fillStyle = '#fffbe0'; g.fillRect(s * .12, -s * .85, s * .1, s * .1);
    g.translate(s * .14, -s * .36); g.rotate(-.5 + swing * 1.5);
    g.fillStyle = '#8a5a2b'; g.fillRect(-s * .03, -s * .36, s * .07, s * .46);
    g.fillStyle = ['#aeb9bf', '#e2e8eb', '#5fe0dc'][S.pick - 1]; g.beginPath(); g.moveTo(-s * .22, -s * .26); g.quadraticCurveTo(0, -s * .5, s * .26, -s * .24); g.quadraticCurveTo(0, -s * .36, -s * .22, -s * .26); g.fill();
    g.restore();
  }

  function key(e) {
    const k = e.key.toLowerCase();
    const dir = { arrowleft: 'links', arrowright: 'rechts', arrowup: 'hoch', arrowdown: 'runter', a: 'links', d: 'rechts', w: 'hoch', s: 'runter' }[k];
    if (dir) { if (!plan || plan.dir !== dir) go({ dir }); return true; }
    if (R.waiting(S) && !over()) { const b = /^[1-9]$/.test(k) && box.querySelectorAll('.over button')[k - 1]; if (b) b.click(); return !!b; }
    if (k === 'h' || k === 'z') { home(); return true; }
    if (/^[1-7]$/.test(k)) { const n = Object.keys(shop)[k - 1]; if (n) buy(n); return true; }
    if (deep() && (k === 'b' || k === 'x' || k === 'r')) { apply({ b: 'beam', x: 'bomb', r: 'winch' }[k]); return true; }
    return false;
  }

  return {
    id: 'schatz', name: tt('Schatzgräber', 'Treasure Digger'), text: tt('Grab dich durch die Tiefe und finde drei versteckte Truhen.', 'Dig into the deep and find three hidden chests.'),
    levels: [['klein', tt('Kleine Welt', 'Small world')], ['mittel', tt('Mittlere Welt', 'Medium world')], ['gross', tt('Große Welt', 'Large world')], ['abgrund', tt('Abgrund', 'The Abyss')], ['expedition', tt('Expedition', 'Expedition')]],
    climb: true,
    // Aufgegebene Expedition: wie bei einem Unglück bleibt die Hälfte der Punkte
    score: s => (s.layer !== undefined && R.LEVELS[s.level].layers && s.status === 'laeuft' ? Math.floor(s.points / 2) : s.points), depth: s => (R.LEVELS[s.level].layers ? s.layer : 0),
    stats: ['played', 'won', 'top'],
    help: tt(`
      <p>Irgendwo unter der Wiese liegen <b>drei Schatztruhen</b>. Grab dich durch Erde, Stein und Fels und finde sie alle.</p>
      <ul><li>Jeder Schritt und jeder Schlag kostet <b>1 Kraft</b>. Am Zelt wird sie wieder voll. Ist sie unterwegs aufgebraucht, ist die Partie vorbei.</li>
      <li>Behalte deshalb den <b>Rückweg</b> im Blick. „Zum Zelt“ bringt dich auf dem kürzesten Weg nach oben.</li>
      <li><b>Funkelnde</b> Würfel verraten: Eine Truhe ist nicht weit.</li>
      <li>Kohle bringt 5, Gold 15, Edelsteine 40 und Truhen 100 Punkte und ebenso viele Münzen.</li>
      <li>Am Zelt kaufst du dafür eine bessere Spitzhacke, mehr Proviant (mehr Kraft) oder eine Karte, die eine Truhe zeigt.</li>
      <li>Dunkle Würfel mit einem Kreuz lassen sich nicht abbauen.</li></ul>
      <p>Hast du eine Welt geschafft, geht es auf Wunsch gleich in der nächsten weiter.</p>
      <h3>Ab der mittleren Welt</h3>
      <ul><li>In jeder <b>Truhe</b> liegen außer Münzen zwei <b>Fundstücke</b>. Eines darfst du behalten, es hilft dir bis zum Ende der Partie. Tippe oben links darauf, um nachzulesen, was es kann.</li>
      <li><b>Rucksack:</b> Erz zählt erst, wenn es am Zelt ist, und der Platz ist begrenzt. Truhen zählen sofort.</li>
      <li>Jeder <b>Tag</b> bringt etwas anderes: Regen, ein Beben, einen Markttag, einen Händler mit einem Fundstück oder einfach guten Schlaf. Ein Tag vergeht jedes Mal, wenn du aus der Tiefe zum Zelt zurückkehrst. Wie viele dir bis zum <b>Winter</b> bleiben, steht beim Rucksack.</li>
      <li>In <b>Kisten</b> (?) steckt meist etwas Nützliches. Manchmal sind es Fledermäuse, die Erz stehlen.</li>
      <li><b>Grollt</b> es im Berg, bricht kurz darauf ein Stück deines Rückwegs ein. Plane Kraft ein, um dich freizugraben, oder stütze wichtige Stellen mit Balken.</li>
      <li><b>Geröll</b> über einem offenen Feld wackelt (!) und fällt nach zwei Zügen. Lauf schnell darunter durch oder setz einen <b>Balken</b>: Er hält Geröll und Wasser ab, dort wo du gerade stehst. Ein Treffer kostet ${R.HURT.stein} Kraft.</li>
      <li><b>Wasser</b> läuft in deine Gänge. Jeder Schritt darin kostet 3 Kraft.</li>
      <li><b>Dynamit</b> liegt, wo du es zündest, und sprengt nach ${R.FUSE} Zügen alle Würfel ringsum, auch die mit Kreuz. Erz und Truhen bleiben heil. Bleib zwei Felder weg, sonst kostet es ${R.HURT.dynamit} Kraft.</li></ul>
      <h3>Große Welt und Abgrund</h3>
      <ul><li><b>Grüne Schlieren</b> verraten Gas. Der erste Schlag zischt, der zweite lässt es explodieren (${R.HURT.gas} Kraft). <b>Lava</b> kostet ${R.HURT.lava} Kraft. Trifft Wasser auf Lava, wird sie zu Fels.</li>
      <li>Im <b>Abgrund</b> liegen in den Truhen drei Schlüsselteile. Sie öffnen die Schatzkammer ganz unten. Hier warnt dich niemand vor dem Rückweg.</li></ul>
      <h3>Expedition</h3>
      <ul><li>Drei Truhen öffnen ganz unten das <b>Tor</b> zur nächsten Schicht. Dort entscheidest du: <b>heimkehren</b> und alle Punkte sichern oder <b>tiefer</b> gehen. Ausrüstung, Münzen und Fundstücke kommen mit.</li>
      <li>In jeder Schicht ist alles mehr wert, aber die Luft wird dünner und du hast weniger Kraft. Geht unterwegs etwas schief, bleibt dir nur die Hälfte der Punkte.</li>
      <li>Jede Schicht bringt ${R.LEVELS.expedition.more} zusätzliche Tage. Wer schnell ist, spart sie für später.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Finger oder Maus:</b> auf einen Würfel neben dir tippen gräbt ihn frei, gedrückt halten gräbt weiter. Auf ein freies Feld tippen läuft dorthin.</li>
      <li><b>Tastatur:</b> Pfeiltasten oder <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Z</kbd> zum Zelt, <kbd>1</kbd> bis <kbd>7</kbd> einkaufen, <kbd>B</kbd> Balken, <kbd>X</kbd> Dynamit, <kbd>R</kbd> Seilwinde</li></ul>`, `
      <p>Somewhere under the meadow lie <b>three treasure chests</b>. Dig through earth, stone and rock and find them all.</p>
      <ul><li>Every step and every blow costs <b>1 strength</b>. The tent restores it. If you run out on the way, the game is over.</li>
      <li>So keep an eye on the <b>way home</b>. “To the tent” takes you back up by the shortest route.</li>
      <li><b>Glittering</b> blocks tell you that a chest is not far away.</li>
      <li>Coal is worth 5, gold 15, gems 40 and chests 100 points, and just as many coins.</li>
      <li>Spend coins at the tent on a better pickaxe, more rations (more strength) or a map that shows a chest.</li>
      <li>Dark blocks with a cross can't be dug.</li></ul>
      <p>Once you beat a world, you can go straight on to the next one.</p>
      <h3>From the medium world on</h3>
      <ul><li>Besides coins, every <b>chest</b> holds two <b>keepsakes</b>. You may keep one, and it helps you until the end of the game. Tap it at the top left to read what it does.</li>
      <li><b>Backpack:</b> ore only counts once it is at the tent, and space is limited. Chests count at once.</li>
      <li>Every <b>day</b> brings something different: rain, a tremor, a market day, a trader with a keepsake or simply a good night's sleep. A day passes every time you return to the tent from below. How many are left before <b>winter</b> is shown next to the backpack.</li>
      <li><b>Crates</b> (?) usually hold something useful. Now and then it is bats that steal your ore.</li>
      <li>When the mountain <b>rumbles</b>, part of your way home caves in shortly afterwards. Save some strength to dig yourself out, or prop up important spots with beams.</li>
      <li><b>Loose rock</b> above an open square wobbles (!) and falls after two moves. Hurry underneath or place a <b>beam</b>: it holds back rock and water right where you stand. A hit costs ${R.HURT.stein} strength.</li>
      <li><b>Water</b> runs into your tunnels. Each step through it costs 3 strength.</li>
      <li><b>Dynamite</b> stays where you light it and blasts every block around it after ${R.FUSE} moves, even those with a cross. Ore and chests survive. Keep two squares away or it costs ${R.HURT.dynamit} strength.</li></ul>
      <h3>Large world and the Abyss</h3>
      <ul><li><b>Green streaks</b> give away gas. The first blow makes it hiss, the second sets it off (${R.HURT.gas} strength). <b>Lava</b> costs ${R.HURT.lava} strength. Where water meets lava, it turns to rock.</li>
      <li>In the <b>Abyss</b> the chests hold three key pieces. They open the vault at the very bottom. Nobody warns you about the way home here.</li></ul>
      <h3>Expedition</h3>
      <ul><li>Three chests open the <b>gate</b> to the next layer at the very bottom. There you decide: <b>go home</b> and bank all your points, or go <b>further down</b>. Gear, coins and keepsakes come with you.</li>
      <li>In every layer everything is worth more, but the air gets thinner and you have less strength. If something goes wrong, you keep only half your points.</li>
      <li>Every layer adds ${R.LEVELS.expedition.more} days. Be quick and you save them for later.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Touch or mouse:</b> tap a block next to you to dig it out, hold to keep digging. Tap an open space to walk there.</li>
      <li><b>Keyboard:</b> arrow keys or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>H</kbd> to the tent, <kbd>1</kbd> to <kbd>7</kbd> to shop, <kbd>B</kbd> beam, <kbd>X</kbd> dynamite, <kbd>R</kbd> winch</li></ul>`),
    preview() {
      const map = ['EE.EEEEEE', 'SE.EKSSEE', 'ES...SGES', 'FSSE.TSFS'], s = 36, col = { E: STONE[R.ERDE], S: STONE[R.STEIN], K: STONE[R.STEIN], G: STONE[R.STEIN], F: STONE[R.FELS], T: STONE[R.ERDE] };
      let o = '<rect width="312" height="30" fill="#aad8f0"/>';
      map.forEach((row, y) => [...row].forEach((c, x) => {
        const X = -6 + x * s, Y = 22 + y * s;
        if (c === '.') { o += `<rect x="${X}" y="${Y}" width="${s + 1}" height="${s + 1}" fill="#2d2119"/>`; return; }
        const [m, hi, lo] = col[c];
        o += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" fill="${lo}"/><rect x="${X}" y="${Y}" width="${s - 4}" height="${s - 4}" fill="${hi}"/><rect x="${X + 4}" y="${Y + 4}" width="${s - 8}" height="${s - 8}" fill="${m}"/>`;
        if (!y) o += `<rect x="${X}" y="${Y}" width="${s}" height="9" fill="#4f9a3f"/>`;
        const gem = { K: '#20252b', G: '#f2b51d' }[c];
        if (gem) o += `<path d="M${X + 12} ${Y + 7}l6 6-6 6-6-6zM${X + 24} ${Y + 15}l6 6-6 6-6-6z" fill="${gem}"/>`;
        if (c === 'T') o += `<rect x="${X + 4}" y="${Y + 8}" width="28" height="23" fill="#5a2f14"/><path d="M${X + 6} ${Y + 10}h24v8H${X + 6}zM${X + 6} ${Y + 20}h24v9H${X + 6}z" fill="#b06a2c"/><rect x="${X + 15}" y="${Y + 15}" width="6" height="8" fill="#ffd04a"/>`;
      }));
      o += `<g transform="translate(156 165) scale(.95)"><path d="M-7-8h5v8h-5zM2-8h5v8H2z" fill="#26364f"/><path d="M-8-20H8v13H-8z" fill="#2f62c9"/><path d="M-6-30H7v10H-6z" fill="#e9b98a"/><path d="M-8-35H8v5h3v2H-8z" fill="#f2b51d"/><path d="M5-35h4v4H5z" fill="#fffbe0"/></g>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: '#2d2119',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key, halt, recolor: () => draw(performance.now()),
  };
})();
