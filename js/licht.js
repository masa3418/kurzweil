'use strict';
// ---------------------------------------------------------------------------
// Lichtermeer – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// build() baut die Tafeln des laufenden Abschnitts, update() frischt fünfmal je Sekunde nur Zahlen und Knöpfe auf.
// ---------------------------------------------------------------------------
const Licht = (() => {
  const R = LichtRegeln, AWAY_MAX = 1800;     // höchstens so viele Sekunden Abwesenheit zählen
  const NAMES = {
    docht: [tt('Bessere Dochte', 'Better wicks'), tt('Maschinen ziehen 50 % mehr', 'Machines make 50% more')],
    einkauf: [tt('Einkäuferin', 'Buyer'), tt('Wachs wird von selbst nachgekauft', 'Buys wax on her own')],
    verkauf: [tt('Verkäuferin', 'Shopkeeper'), tt('Der Preis passt sich von selbst an', 'Sets the best price on her own')],
    duft: [tt('Duftkerzen', 'Scented candles'), tt('Nachfrage + 60 %', 'Demand + 60%')],
    form: [tt('Doppelformen', 'Twin moulds'), tt('Maschinen ziehen doppelt so viel', 'Machines make twice as much')],
    farbe: [tt('Bunte Kerzen', 'Coloured candles'), tt('Nachfrage × 2', 'Demand × 2')],
    band: [tt('Fließband', 'Assembly line'), tt('Maschinen ziehen dreimal so viel', 'Machines make three times as much')],
    laden: [tt('Ladenkette', 'Chain of shops'), tt('Nachfrage × 3', 'Demand × 3')],
    strom: [tt('Elektrischer Strom', 'Electricity'), tt('Ein neues Zeitalter beginnt (ab 100.000 Lichtern)', 'A new age begins (from 100,000 lights)')],
    schule: [tt('Abendschule', 'Evening school'), tt('Ideen × 2', 'Ideas × 2')],
    faden: [tt('Glühfaden', 'Filament'), tt('Lampenwerke × 3', 'Lamp works × 3')],
    fluegel: [tt('Lange Flügel', 'Longer blades'), tt('Windräder × 3', 'Wind turbines × 3')],
    led: [tt('Leuchtdioden', 'Light-emitting diodes'), tt('Lampenwerke × 5, Windräder × 1,5', 'Lamp works × 5, turbines × 1.5')],
    netz: [tt('Stromnetz', 'Power grid'), tt('Lampenwerke × 4, Windräder × 3', 'Lamp works × 4, turbines × 3')],
    rakete: [tt('Rakete zu den Sternen', 'Rocket to the stars'), tt('Auf in den Himmel (wenn das ganze Land leuchtet)', 'Off into the sky (once the whole country is lit)')],
    segel: [tt('Sonnensegel', 'Solar sails'), tt('Lichtboten vermehren sich 40 % schneller', 'Light bearers multiply 40% faster')],
    spiegel: [tt('Spiegelwerk', 'Mirrors'), tt('Jeder Bote zündet achtmal so viele Sterne an', 'Each bearer lights eight times as many stars')],
    schwarm: [tt('Schwarmgeist', 'Swarm mind'), tt('Noch einmal 40 % schneller', 'Another 40% faster')],
    prisma: [tt('Prismen', 'Prisms'), tt('Zwölfmal so viele Sterne je Bote', 'Twelve times as many stars per bearer')],
  };
  // Kaufbares: Name und was das nächste Stück bringt
  const BUY = {
    machine: [tt('Ziehmaschine', 'Candle machine'), () => { const n = num(per(R.makeRate({ ...S, machine: 1 }))); return tt(`+ ${n} ${n === '1' ? 'Kerze' : 'Kerzen'} je Sekunde, von allein`, `+ ${n} ${n === '1' ? 'candle' : 'candles'} per second, by itself`); }],
    ads: [tt('Werbung', 'Advertising'), () => tt('+ 35 % Nachfrage: Mehr Leute kaufen', '+ 35% demand: more people buy')],
    wind: [tt('Windrad', 'Wind turbine'), () => tt(`+ ${num(R.power({ ...S, wind: 1 }))} Strom`, `+ ${num(R.power({ ...S, wind: 1 }))} power`)],
    works: [tt('Lampenwerk', 'Lamp works'), () => { const one = { ...S, works: 1, wind: 1e6 }; return tt(`+ ${num(per(R.lampRate(one)))} Lampen je Sekunde, braucht ${num(R.need(one))} Strom`, `+ ${num(per(R.lampRate(one)))} lamps per second, needs ${num(R.need(one))} power`); }],
  };
  // Der Ratgeber: Was als Nächstes sinnvoll ist, in Worten
  const TIPS = {
    ziehen: [tt('Zieh ein paar Kerzen', 'Make a few candles'), tt('Sie verkaufen sich von selbst und bringen Geld.', 'They sell by themselves and earn you money.')],
    maschine1: [tt('Kauf deine erste Ziehmaschine', 'Buy your first candle machine'), tt('Sie zieht Kerzen, ohne dass du tippst.', 'It makes candles without any tapping.')],
    maschine: [tt('Kauf eine weitere Ziehmaschine', 'Buy another candle machine'), tt('Mehr Maschinen, mehr Kerzen, mehr Licht.', 'More machines, more candles, more light.')],
    wachs: [tt('Kauf Wachs nach', 'Buy more wax'), tt('Ohne Wachs stehen die Maschinen still.', 'Without wax the machines stop.')],
    geschenk: [tt('Hol dir Wachs von der Imkerin', 'Get wax from the beekeeper'), tt('Du hast nichts mehr – sie schenkt dir einen Neuanfang.', 'You have run out – she gives you a fresh start.')],
    billiger: [tt('Senk den Preis', 'Lower the price'), tt('Im Lager stapeln sich Kerzen. Günstiger kaufen mehr Leute.', 'Candles are piling up. Cheaper means more buyers.')],
    teurer: [tt('Erhöh den Preis', 'Raise the price'), tt('Dir werden die Kerzen aus der Hand gerissen.', 'Your candles are selling faster than you make them.')],
    werbung: [tt('Mach Werbung', 'Advertise'), tt('Du stellst mehr Kerzen her, als die Leute kaufen.', 'You make more candles than people buy.')],
    tueftler: [tt(`Schaff ${num(R.MINDS[0])} Lichter`, `Reach ${num(R.MINDS[0])} lights`), tt('Dein Licht lockt dann die erste Tüftlerin an. Tüftler bringen Ideen, und die brauchst du für Erfindungen.', 'Your light then attracts the first tinkerer. Tinkerers bring ideas, and you need those for inventions.')],
    strom: [tt('Schaff 100.000 Lichter', 'Reach 100,000 lights'), tt('Dann ist die Welt bereit für elektrischen Strom.', 'Then the world is ready for electricity.')],
    windrad1: [tt('Bau ein Windrad', 'Build a wind turbine'), tt('Ein neues Zeitalter: Lampen brauchen Strom, und den macht der Wind.', 'A new age: lamps need power, and the wind provides it.')],
    werk1: [tt('Bau ein Lampenwerk', 'Build a lamp works'), tt('Es stellt Lampen auf, bis das ganze Land leuchtet.', 'It puts up lamps until the whole country is lit.')],
    windrad: [tt('Bau Windräder', 'Build wind turbines'), tt('Der Strom reicht nicht, die Lampenwerke laufen zu langsam.', 'There is not enough power, so the lamp works run slowly.')],
    werk: [tt('Bau Lampenwerke', 'Build lamp works'), tt('Strom ist genug da.', 'There is plenty of power.')],
    vermehren: [tt('Lass die Lichtboten sich vermehren', 'Let the light bearers multiply'), tt('Erst viele werden, dann leuchten: So geht es am schnellsten.', 'Grow first, shine later: that is the fastest way.')],
    wachsen: [tt('Lass sie noch wachsen', 'Let them keep growing'), tt('Je mehr Boten, desto schneller leuchtet nachher der Himmel.', 'The more bearers, the faster the sky will light up.')],
    leuchten: [tt('Jetzt Sterne anzünden!', 'Now light the stars!'), tt('Es sind genug Boten da.', 'There are enough bearers.')],
    warten: [tt('Lehn dich zurück', 'Sit back'), tt('Der Himmel füllt sich mit Sternen.', 'The sky is filling with stars.')],
  };
  function tipText(a) {
    if (TIPS[a.id]) return TIPS[a.id];
    const [name, does] = NAMES[a.target] || [tt('Weiter so', 'Keep going'), ''];
    if (a.id === 'erfinden') return [tt(`Erfindung bereit: ${name}`, `Invention ready: ${name}`), does];
    const have = num(a.have, 0), want = num(a.want, 0), more = S.phase === 1 && R.MINDS[R.minds(S)];
    return [tt(`Bald möglich: ${name}`, `Coming up: ${name}`), tt(`Deine Tüftler sammeln die Ideen dafür von allein: ${have} von ${want}.`, `Your tinkerers collect the ideas for it by themselves: ${have} of ${want}.`) + (more ? tt(' Mehr Lichter locken weitere an.', ' More lights attract more of them.') : '')];
  }
  const per = n => n * R.LEVELS[S.level].speed;        // je echte Sekunde: In der kurzen Fassung läuft alles schneller
  let S, api, box, cv, el = {}, timer = 0, last = 0, shown = '', dots = -1, tip = null, tipAt = 0, seen = null, known = -1;

  // Zahlen: bis eine Million ausgeschrieben, darüber gekürzt
  function num(n, digits = n < 10 ? 1 : 0) {
    const units = tt([[1e12, ' Bio.'], [1e9, ' Mrd.'], [1e6, ' Mio.']], [[1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million']]);
    const f = (v, d) => v.toLocaleString(LANG, { maximumFractionDigits: d });
    const u = units.find(([v]) => n >= v);
    return u ? f(n / u[0], 2) + u[1] : f(digits ? Math.floor(n * 10) / 10 : Math.floor(n), digits);
  }
  const time = sec => (sec < 90 ? tt(`${Math.max(1, Math.round(sec))} Sekunden`, `${Math.max(1, Math.round(sec))} seconds`) : sec < 5400 ? tt(`${Math.round(sec / 60)} Minuten`, `${Math.round(sec / 60)} minutes`) : tt('sehr lange', 'a very long time'));
  const euro = n => (n >= 1000 ? num(n, 0) : n.toLocaleString(LANG, { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' €';

  function start(stage, a, state) {
    stop();
    S = state; api = a; shown = ''; dots = -1; tip = null; seen = null; known = -1;
    box = document.createElement('div');
    box.className = 'li';
    stage.replaceChildren(box);
    build();
    last = Date.now();
    const away = S.status === 'laeuft' && S.at ? Math.min(AWAY_MAX, (last - S.at) / 1000) : 0;
    if (away > 5) {
      const before = S.phase === 3 ? S.stars : S.total;
      R.tick(S, away);
      const more = (S.phase === 3 ? S.stars : S.total) - before;
      if (more >= 1) api.toast(tt(`Während du weg warst, kamen ${num(more, 0)} Lichter dazu.`, `While you were away, ${num(more, 0)} lights were added.`));
    }
    S.at = last;
    update();
    timer = setInterval(run, 200);
  }
  function stop() { clearInterval(timer); timer = 0; }
  function run() {
    const now = Date.now(), dt = Math.max(0, Math.min(AWAY_MAX, (now - last) / 1000));
    last = S.at = now;
    if (S.status !== 'laeuft') return;
    R.tick(S, dt);
    update();
    if (S.status === 'gewonnen') { stop(); api.won(tt('Der ganze Himmel leuchtet', 'The whole sky is shining')); }
  }
  // Jeder Handgriff: ausführen, Partie als begonnen melden, sofort anzeigen
  function act(fn, sound = 'klick') {
    const fresh = S.status === 'neu', phase = S.phase;
    if (!fn()) return;
    tipAt = 0;                                  // nach einem Handgriff kommt der nächste Hinweis sofort
    if (fresh && S.status === 'laeuft') { last = S.at = Date.now(); api.started(); }
    api.sound(sound);
    if (S.phase !== phase) { build(); $('stage').scrollTop = 0; api.toast(S.phase === 2 ? tt('Abschnitt 2: Es gibt Strom! Jetzt soll das ganze Land leuchten.', 'Stage 2: electricity! Now light up the whole country.') : tt('Abschnitt 3: Auf in den Himmel! Zünde alle Sterne an.', 'Stage 3: off into the sky! Light all the stars.')); }
    update(); api.save();
  }

  // ---------------------------------------------------------------- Tafeln
  const shop = what => `<div class="buy" data-show="${what}"><button data-buy="${what}"><b>${BUY[what][0]} <i data-v="n-${what}"></i></b><small data-v="i-${what}"></small><span data-v="c-${what}"></span></button>${what === 'ads' ? '' : `<button class="more" data-bulk="${what}" data-show="ten"></button>`}</div>`;
  // Die Kette, um die sich alles dreht: Wert und Zu- oder Abfluss, mit Pfeilen dazwischen
  const chain = list => `<div class="chain">${list.map(([id, name]) => `<div><span>${name}</span><b data-v="${id}"></b><small data-v="${id}-r"></small></div>`).join('<i aria-hidden="true">→</i>')}</div>`;
  function build() {
    const head = `<div class="hero"><canvas aria-hidden="true"></canvas><div><strong data-v="main"></strong><small data-v="sub"></small></div><progress max="1" data-v="goal" aria-label="${tt('Fortschritt in diesem Abschnitt', 'Progress in this stage')}"></progress></div>
      <button class="tip"><em>${tt('Nächster Schritt', 'Next step')}</em><b data-v="tip"></b><small data-v="tip-why"></small><progress max="1" data-v="tip-p" aria-hidden="true"></progress></button>`;
    // Woher Erfindungen kommen: Licht lockt Tüftler an, Tüftler denken sich Ideen aus, Ideen bezahlen Erfindungen
    const ideas = `<section class="ideas" data-show="ideas"><h3>${tt('Tüftler und Erfindungen', 'Tinkerers and inventions')}</h3>
      <p>${tt('Dein Licht lockt <b>Tüftler</b> an. Sie denken sich <b>Ideen</b> aus, und damit bezahlst du <b>Erfindungen</b>, die alles schneller machen.', 'Your light attracts <b>tinkerers</b>. They come up with <b>ideas</b>, and you spend those on <b>inventions</b> that speed everything up.')}</p>
      <div class="crew" aria-hidden="true">${R.MINDS.map(() => '<svg viewBox="0 0 24 30"><path class="bulb" d="M12 0a4.6 4.6 0 0 1 2.6 8.4V10H9.4V8.4A4.6 4.6 0 0 1 12 0z"/><circle cx="12" cy="16" r="4.2"/><path d="M4 30c0-5.6 3.4-8.6 8-8.6s8 3 8 8.6z"/></svg>').join('')}</div><p class="next" data-v="crew"></p>
      ${chain([['lights', tt('Lichter', 'Lights')], ['crewn', tt('Tüftler', 'Tinkerers')], ['ideas', tt('Ideen', 'Ideas')]])}<div class="list"></div></section>`;
    const body = {
      1: chain([['wax', tt('Wachs', 'Wax')], ['stock', tt('Kerzen', 'Candles')], ['money', tt('Geld', 'Money')]]) + `<div class="cards">
        <section><h3>${tt('Werkstatt', 'Workshop')}</h3><button class="primary" data-do="pull">${tt('Kerze ziehen', 'Make a candle')}</button>
          ${shop('machine')}<div class="buy" data-show="wax"><button data-do="wax"><b data-v="waxname"></b><small data-v="waxnote"></small><span data-v="waxcost"></span></button></div></section>
        <section data-show="price"><h3>${tt('Verkauf', 'Sales')}</h3><p class="mood" data-v="mood"></p>
          <div class="price"><span>${tt('Preis je Kerze', 'Price per candle')}</span><button data-do="less" aria-label="${tt('Preis senken', 'Lower the price')}">−</button><b data-v="price"></b><button data-do="more" aria-label="${tt('Preis erhöhen', 'Raise the price')}">+</button></div>${shop('ads')}</section>`,
      2: chain([['power', tt('Strom', 'Power')], ['lamps', tt('Lampen', 'Lamps')], ['money', tt('Geld', 'Money')]]) + `<div class="cards">
        <section><h3>${tt('Das Land', 'The country')}</h3><p class="mood" data-v="mood"></p>${shop('wind')}${shop('works')}</section>`,
      3: chain([['bots', tt('Lichtboten', 'Light bearers')], ['srate', tt('Sterne', 'Stars')]]) + `<div class="cards">
        <section><h3>${tt('Was sollen die Lichtboten tun?', 'What should the light bearers do?')}</h3><div class="share">${[['grow', tt('Vermehren', 'Multiply')], ['both', tt('Beides', 'Both')], ['shine', tt('Leuchten', 'Shine')]].map(([k, n]) => `<button data-share="${k}">${n}</button>`).join('')}</div><p class="mood" data-v="mood"></p></section>`,
    }[S.phase];
    box.innerHTML = head + body + ideas + '</div>';
    cv = box.querySelector('canvas');
    el = {};
    box.querySelectorAll('[data-v]').forEach(e => { el[e.dataset.v] = e; });
    const on = (name, fn, sound) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.onclick = () => act(fn, sound); };
    on('pull', () => R.pull(S) && plus()); on('wax', () => R.buyWax(S), 'schieben');
    hold('less', () => R.setPrice(S, S.price - 1)); hold('more', () => R.setPrice(S, S.price + 1));
    box.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => act(() => R.buy(S, b.dataset.buy), 'ablegen'); });
    box.querySelectorAll('[data-bulk]').forEach(b => { b.onclick = () => act(() => R.buy(S, b.dataset.bulk, +b.dataset.n), 'ablegen'); });      // genau so viele, wie auf dem Knopf stehen
    box.querySelectorAll('[data-share]').forEach(b => { b.onclick = () => act(() => R.setShare(S, R.SHARES[b.dataset.share])); });
    box.querySelector('.tip').onclick = guide;
    shown = ''; dots = -1; tip = null; seen = null;
    resize();
  }
  // Preisknöpfe: gedrückt halten ändert weiter
  function hold(name, fn) {
    const b = box.querySelector(`[data-do=${name}]`);
    if (!b) return;
    let wait = 0, held = false;
    const stop = () => { clearTimeout(wait); wait = 0; };
    const again = ms => { wait = setTimeout(() => { if (!b.isConnected || b.disabled) return; held = true; act(fn, 'notiz'); again(90); }, ms); };
    b.onpointerdown = () => { held = false; stop(); again(450); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    b.onclick = () => { stop(); if (!held) act(fn); held = false; };
  }
  // Kleine Rückmeldung beim Ziehen von Hand
  function plus() {
    const b = box.querySelector('[data-do=pull]'), s = document.createElement('span');
    s.className = 'plus'; s.textContent = '+1'; s.style.left = 25 + Math.random() * 50 + '%';
    b.append(s); setTimeout(() => s.remove(), 700);
    return true;
  }
  const targetOf = a => a && a.target && box.querySelector(a.target === 'pull' || a.target === 'wax' || a.target === 'less' || a.target === 'more' ? `[data-do=${a.target}]` : R.SHOP[a.target] ? `[data-buy=${a.target}]` : R.SHARES[a.target] ? `[data-share=${a.target}]` : `[data-k=${a.target}]`);
  // Auf den Hinweis tippen führt zum passenden Knopf
  function guide() {
    const t = targetOf(tip) || (tip.id === 'tueftler' ? box.querySelector('.ideas') : null);
    if (!t) return;
    t.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    t.classList.remove('look'); void t.offsetWidth; t.classList.add('look');
    if (!t.disabled) t.focus({ preventScroll: true });
  }
  // Was mit den Kerzen, dem Strom oder den Boten gerade los ist, in einem Satz
  function mood() {
    if (S.phase === 1) {
      const make = R.makeRate(S), want = R.demand(S), rates = tt(`Gewünscht ${num(per(want))}, gezogen ${num(per(make))} je Sekunde.`, `Wanted ${num(per(want))}, made ${num(per(make))} per second.`);
      if (R.has(S, 'verkauf')) return [rates + ' ' + (want < make * .95 && S.stock > make * 5 ? tt('Mehr Werbung würde helfen.', 'More advertising would help.') : tt('Die Verkäuferin macht den Preis.', 'The shopkeeper sets the price.')), want < make * .95 ? 'bad' : 'good'];
      if (want < make && S.stock > make * 6) return [rates + ' ' + tt('Es stapeln sich Kerzen: Preis senken.', 'Candles are piling up: lower the price.'), 'bad'];
      if (want > make * 1.4 && S.stock < 1 + make) return [rates + ' ' + tt('Alles sofort weg: Preis erhöhen.', 'Everything sells at once: raise the price.'), 'bad'];
      return [rates + ' ' + tt('Der Preis passt.', 'The price is right.'), 'good'];
    }
    if (S.phase === 2) {
      if (S.lit >= R.LAND) return [tt('Das ganze Land leuchtet. Jetzt fehlt nur noch die Rakete.', 'The whole country is lit. All you need now is the rocket.'), 'good'];
      if (!S.works) return [tt('Noch leuchtet hier keine Lampe.', 'There is no lamp here yet.'), ''];
      if (R.power(S) < R.need(S)) return [tt(`Zu wenig Strom: Die Werke schaffen nur ${Math.floor(100 * R.power(S) / R.need(S))} %.`, `Not enough power: the works only manage ${Math.floor(100 * R.power(S) / R.need(S))}%.`), 'bad'];
      return [tt(`Genug Strom. So dauert es noch ${time(R.eta(S))}, bis das Land leuchtet.`, `Plenty of power. At this rate the country is lit in ${time(R.eta(S))}.`), 'good'];
    }
    const left = R.eta(S), what = tt(`${S.share} % der Kraft fürs Vermehren, ${100 - S.share} % für die Sterne.`, `${S.share}% of their strength goes to multiplying, ${100 - S.share}% to the stars.`);
    return [what + ' ' + (left < 5400 ? tt(`So leuchtet der Himmel in etwa ${time(left)}.`, `At this rate the sky is full in about ${time(left)}.`) : tt('So dauert es noch sehr lange.', 'At this rate it will take a very long time.')), ''];
  }
  function update() {
    const set = (k, v) => { if (el[k] && el[k].textContent !== v) el[k].textContent = v; };
    const secs = tt('/s', '/s'), pct = (n, d) => n.toLocaleString(LANG, { maximumFractionDigits: d });
    set('main', S.phase === 3 ? tt(`${num(S.stars, 0)} Sterne`, `${num(S.stars, 0)} stars`) : tt(`${num(S.total, 0)} Lichter`, `${num(S.total, 0)} lights`));
    set('sub', S.phase === 1 ? tt('Ziel: 100.000 Lichter für den elektrischen Strom', 'Goal: 100,000 lights to discover electricity')
      : S.phase === 2 ? tt(`Ziel: Das ganze Land leuchtet (${pct(100 * S.lit / R.LAND, 1)} %)`, `Goal: the whole country is lit (${pct(100 * S.lit / R.LAND, 1)}%)`)
        : tt(`Ziel: Der ganze Himmel leuchtet (${pct(100 * S.stars / R.STARS, 1)} %)`, `Goal: the whole sky is lit (${pct(100 * S.stars / R.STARS, 1)}%)`));
    if (el.goal) el.goal.value = S.phase === 1 ? Math.min(1, S.total / 1e5) : S.phase === 2 ? S.lit / R.LAND : S.stars / R.STARS;
    // Kette
    const make = S.wax >= 1 ? per(R.makeRate(S)) : 0, sold = S.phase === 1 ? per(R.sellRate(S)) : 0;
    set('wax', num(S.wax, 0)); set('wax-r', make ? `− ${num(make)}${secs}` : S.wax < 1 ? tt('leer', 'empty') : ' ');
    set('stock', num(S.stock, 0)); set('stock-r', make || sold ? `+ ${num(make)} − ${num(Math.min(sold, S.stock >= 1 ? sold : make))}${secs}` : ' ');
    set('money', euro(S.money)); set('money-r', S.phase === 1 ? (sold ? `+ ${euro(sold * S.price / 100)}${secs}` : ' ') : R.lampRate(S) && S.lit < R.LAND ? `+ ${euro(per(R.lampRate(S)) * .06)}${secs}` : ' ');
    set('power', `${num(R.power(S), 0)}`); set('power-r', tt(`${num(R.need(S), 0)} gebraucht`, `${num(R.need(S), 0)} needed`));
    set('lamps', num(S.lit, 0)); set('lamps-r', `+ ${num(S.lit < R.LAND ? per(R.lampRate(S)) : 0)}${secs}`);
    set('bots', num(S.bots, 0)); set('bots-r', `+ ${pct(100 * per(R.growRate(S)), 1)} %${secs}`);
    set('srate', num(S.stars, 0)); set('srate-r', `+ ${num(per(R.starRate(S)))}${secs}`);
    set('waxname', R.gift(S) ? tt('Wachs von der Imkerin', 'Wax from the beekeeper') : tt('500 Wachs kaufen', 'Buy 500 wax'));
    set('waxnote', R.gift(S) ? tt('Sie schenkt dir 100 zum Neuanfang', 'She gives you 100 for a fresh start') : R.has(S, 'einkauf') ? tt('Macht die Einkäuferin von selbst', 'The buyer takes care of this') : tt('Reicht für 500 Kerzen, der Preis schwankt', 'Enough for 500 candles, the price varies'));
    set('waxcost', R.gift(S) ? tt('geschenkt', 'free') : euro(R.waxCost(S)));
    set('price', euro(S.price / 100));
    const [text, how] = mood();
    set('mood', text); if (el.mood) el.mood.className = 'mood ' + how;
    // Tüftler: wie viele da sind, wann der nächste kommt, wie schnell sie Ideen sammeln
    const crew = R.minds(S), need = R.MINDS[crew], gain = S.phase === 1 ? make : S.phase === 2 ? (S.lit < R.LAND ? per(R.lampRate(S)) : 0) : per(R.starRate(S));
    set('lights', num(S.total, 0)); set('lights-r', `+ ${num(gain)}${secs}`);
    set('crewn', String(crew)); set('crewn-r', tt(`von ${R.MINDS.length}`, `of ${R.MINDS.length}`));
    set('ideas', num(S.ideas, 0)); set('ideas-r', `+ ${num(per(R.ideaRate(S)))}${secs}`);
    set('crew', !need ? tt('Alle acht Tüftler sind da.', 'All eight tinkerers are here.') : crew ? tt(`Bei ${num(need)} Lichtern zieht der nächste ein.`, `The next one moves in at ${num(need)} lights.`) : tt(`Bei ${num(need)} Lichtern zieht die erste Tüftlerin ein.`, `The first one moves in at ${num(need)} lights.`));
    box.querySelectorAll('.crew svg').forEach((f, k) => { f.classList.toggle('here', k < crew); f.style.setProperty('--in', k === crew && need ? .25 + .6 * Math.min(1, S.total / need) : k < crew ? 1 : .25); });
    if (known >= 0 && crew > known) {
      api.sound('fund');
      api.toast(known === 0 ? tt('Die erste Tüftlerin zieht ein! Sie denkt sich ab jetzt Ideen für Erfindungen aus.', 'The first tinkerer moves in! From now on she comes up with ideas for inventions.')
        : tt(`Noch ein Tüftler zieht ein (${crew} von 8). Ideen kommen jetzt schneller.`, `Another tinkerer moves in (${crew} of 8). Ideas now come faster.`));
    }
    known = crew;
    // Knöpfe: füllen sich, bis das Geld reicht
    const fill = (b, have, want) => { b.style.setProperty('--p', Math.max(0, Math.min(100, Math.floor(100 * have / want))) + '%'); };
    for (const what of Object.keys(BUY)) if (el['c-' + what]) { set('n-' + what, S[what] ? '× ' + S[what] : ''); set('i-' + what, BUY[what][1]()); set('c-' + what, euro(R.cost(S, what))); }
    box.querySelectorAll('[data-buy]').forEach(b => { b.disabled = !R.canBuy(S, b.dataset.buy); fill(b, S.money, R.cost(S, b.dataset.buy)); });
    box.querySelectorAll('[data-bulk]').forEach(b => {
      const what = b.dataset.bulk, { n, sum } = R.bulk(S, what), text = tt(`${n} auf einmal kaufen: ${euro(sum)}`, `Buy ${n} at once: ${euro(sum)}`);
      b.dataset.n = n; b.disabled = !R.canBuy(S, what) || S.money < sum; fill(b, S.money, sum);
      if (b.textContent !== text) { b.textContent = text; b.setAttribute('aria-label', `${BUY[what][0]}: ${text}`); }
    });
    const dis = (name, off) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.disabled = off; return b; };
    dis('pull', S.wax < 1); dis('less', S.price <= 1 || R.has(S, 'verkauf')); dis('more', S.price >= 200 || R.has(S, 'verkauf'));
    const w = dis('wax', !R.gift(S) && S.money < R.waxCost(S));
    if (w) fill(w, R.gift(S) ? 1 : S.money, R.gift(S) ? 1 : R.waxCost(S));
    box.querySelectorAll('[data-share]').forEach(b => { b.setAttribute('aria-pressed', R.SHARES[b.dataset.share] === S.share); });
    // Erfindungen neu bauen nur, wenn sich die Auswahl ändert
    const list = box.querySelector('.list'), open = R.minds(S) ? R.open(S) : [], now = open.join() + '|' + R.minds(S) + S.phase;
    if (now !== shown) {
      shown = now;
      list.innerHTML = open.length ? open.map(k => `<button data-k="${k}"><b>${NAMES[k][0]}</b><small>${NAMES[k][1]}</small><span>${tt(`${num(R.IDEAS[k].cost)} Ideen`, `${num(R.IDEAS[k].cost)} ideas`)}</span></button>`).join('')
        : R.minds(S) ? `<p>${tt('Alles erfunden, was hier zu erfinden ist.', 'Everything there is to invent here has been invented.')}</p>` : '';
      list.querySelectorAll('button').forEach(b => { b.onclick = () => act(() => R.invent(S, b.dataset.k), 'fund'); });
    }
    list.querySelectorAll('button').forEach(b => { b.disabled = !R.ready(S, b.dataset.k); fill(b, S.ideas, R.IDEAS[b.dataset.k].cost); });
    // Neues erscheint erst, wenn es gebraucht wird, und macht dann kurz auf sich aufmerksam
    const show = R.shown(S);
    box.querySelectorAll('[data-show]').forEach(e => {
      const on = show[e.dataset.show] !== false;
      if (on === e.hidden) { e.hidden = !on; if (on && seen) e.classList.add('fresh'); }
    });
    seen = show;
    // Hinweis: nicht flackern lassen, deshalb bleibt jeder einen Augenblick stehen
    const next = R.advice(S), at = Date.now();
    if (!tip || (next.id === tip.id && next.target === tip.target) || at - tipAt > 1200) {
      if (!tip || next.id !== tip.id || next.target !== tip.target) tipAt = at;
      tip = next;
      const [what, why] = tipText(tip), go = !!tip.target && tip.have >= tip.want;
      set('tip', what); set('tip-why', why);
      el['tip-p'].value = tip.have / tip.want; el['tip-p'].hidden = go;
      box.querySelector('.tip').classList.toggle('go', go);
      const t = targetOf(tip);
      box.querySelectorAll('.want').forEach(e => { if (e !== t) e.classList.remove('want'); });
      if (t) t.classList.toggle('want', go);
    }
    api.facts([[`${S.phase}/3`, tt('Abschnitt', 'Stage')]]);
    api.tools([]);
    scene();
  }

  // ---------------------------------------------------------------- Bild: ein Tal bei Nacht, das immer heller wird
  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
    if (!w) return;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = -1; scene();
  }
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  function scene() {
    const valley = Math.min(70, Math.floor(12 * Math.log10(S.total + 1))) + (S.phase > 1 ? Math.floor(260 * S.lit / R.LAND) : 0);
    const stars = 26 + (S.phase === 3 ? Math.floor(420 * Math.min(1, Math.log10(1 + S.stars) / 12) ** 3) : 0), now = valley * 1000 + stars;
    if (now === dots || !cv.clientWidth) return;
    dots = now;
    const g = cv.getContext('2d'), w = cv.clientWidth, h = cv.clientHeight, sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0b1230'); sky.addColorStop(1, '#2b3566');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const hill = (x, k) => h * (.62 + .13 * k) - Math.sin(x / w * (5 + k) + k * 2) * h * .08 - Math.sin(x / w * 11 + k) * h * .03;
    const glow = (x, y, r, a, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r * 4); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = `rgba(${c},1)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (let i = 0; i < stars; i++) { const big = i > 25, x = rnd(i, 1) * w, y = rnd(i, 2) * h * .6; if (x < 340 && y < 68) continue; /* dort steht die Schrift */ glow(x, y, big ? .8 + rnd(i, 3) : .7, big ? .5 : .15, big ? '255,240,190' : '200,210,240'); }
    ['#1a2350', '#131a3d', '#0c112b'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, hill(x, k)); g.lineTo(w, h); g.fill(); });
    for (let i = 0; i < valley; i++) { const x = rnd(i, 5) * w, top = hill(x, 0); glow(x, top + 4 + rnd(i, 6) * (h - top - 6), 1 + rnd(i, 7), .55, '255,205,110'); }
  }

  function key(e) {
    // Leertaste zieht eine Kerze, wenn kein Knopf den Fokus hat
    if (e.key === ' ' && S.phase === 1 && !document.activeElement.closest('button, select, input')) { act(() => R.pull(S)); return true; }
    return false;
  }

  return {
    id: 'licht', name: tt('Lichtermeer', 'Sea of Lights'), text: tt('Von der ersten Kerze bis zum Sternenhimmel: bauen, erfinden, wachsen lassen.', 'From the first candle to a sky full of stars: build, invent, watch it grow.'),
    levels: [['kurz', tt('Kurz, etwa 15 min', 'Short, about 15 min')], ['normal', tt('Lang, etwa 40 min', 'Long, about 40 min')]],
    help: tt(`
      <p>Zieh Kerzen, verkauf sie und bau dein Geschäft aus, bis das ganze Land und am Ende der ganze Himmel leuchtet. <b>Nächster Schritt</b> sagt dir immer, was gerade sinnvoll ist. Tipp darauf, und du landest beim richtigen Knopf.</p>
      <h3>1 · Werkstatt</h3>
      <ul><li>Aus <b>Wachs</b> werden <b>Kerzen</b>, aus Kerzen wird <b>Geld</b>. Maschinen ziehen Kerzen von selbst, solange Wachs da ist.</li>
      <li>Der <b>Preis</b> entscheidet, wie viele Leute kaufen: Stapeln sich Kerzen, senk ihn. Ist alles sofort weg, erhöh ihn.</li>
      <li>Dein Licht lockt <b>Tüftler</b> an, den ersten bei 400 Lichtern, insgesamt acht. Jeder denkt sich von allein <b>Ideen</b> aus. Mit Ideen bezahlst du <b>Erfindungen</b>, die alles schneller machen. Einkäuferin und Verkäuferin nehmen dir Arbeit ab.</li></ul>
      <h3>2 · Land</h3>
      <ul><li>Lampenwerke brauchen Strom aus Windrädern. Reicht er nicht, laufen sie langsamer.</li></ul>
      <h3>3 · Himmel</h3>
      <ul><li>Lichtboten vermehren sich oder zünden Sterne an. Erst wachsen lassen, dann leuchten.</li></ul>
      <p>Knöpfe füllen sich, bis Geld oder Ideen reichen. Das Spiel läuft weiter, wenn das Fenster im Hintergrund ist. Warst du ganz weg, zählt die letzte halbe Stunde.</p>`, `
      <p>Make candles, sell them and grow your business until the whole country and finally the whole sky is shining. <b>Next step</b> always tells you what makes sense right now. Tap it to jump to the right button.</p>
      <h3>1 · Workshop</h3>
      <ul><li><b>Wax</b> becomes <b>candles</b>, and candles become <b>money</b>. Machines make candles on their own as long as there is wax.</li>
      <li>The <b>price</b> decides how many people buy: if candles pile up, lower it. If everything sells at once, raise it.</li>
      <li>Your light attracts <b>tinkerers</b>, the first one at 400 lights, eight in all. Each comes up with <b>ideas</b> on their own. You spend ideas on <b>inventions</b> that speed everything up. The buyer and the shopkeeper take work off your hands.</li></ul>
      <h3>2 · Country</h3>
      <ul><li>Lamp works need power from wind turbines. If there isn't enough, they run more slowly.</li></ul>
      <h3>3 · Sky</h3>
      <ul><li>Light bearers either multiply or light stars. Let them grow first, then let them shine.</li></ul>
      <p>Buttons fill up until you have enough money or ideas. The game keeps going while its window is in the background. If you were away completely, the last half hour counts.</p>`),
    preview() {
      let o = '<defs><linearGradient id="nacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1230"/><stop offset="1" stop-color="#2b3566"/></linearGradient></defs><rect width="312" height="168" fill="url(#nacht)"/>';
      for (let i = 0; i < 34; i++) o += `<circle cx="${(rnd(i, 1) * 312).toFixed(1)}" cy="${(rnd(i, 2) * 96).toFixed(1)}" r="${(.8 + rnd(i, 3) * 1.1).toFixed(1)}" fill="#fff0be"/>`;
      o += '<path d="M0 112q70-26 150-6t162-10v72H0z" fill="#1a2350"/><path d="M0 134q90-22 170-4t142-12v50H0z" fill="#0f1534"/>';
      for (let i = 0; i < 42; i++) { const x = rnd(i, 5) * 312, y = 122 + rnd(i, 6) * 44; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#ffcd6e" opacity=".22"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7" fill="#ffd98a"/>`; }
      o += '<g transform="translate(156 60)"><ellipse cy="-22" rx="30" ry="34" fill="#ffcd6e" opacity=".22"/><path d="M0-44c9 11 11 17 8 24a8.5 8.5 0 0 1-16 0c-3-7 2-12 8-24z" fill="#ffb52e"/><path d="M0-30c4 5 5 8 3 12a3.4 3.4 0 0 1-6 0c-1-4 1-7 3-12z" fill="#fff4cf"/><path d="M-1-13h2v7h-2z" fill="#4a3a2a"/><path d="M-12-6h24v64h-24z" fill="#f6ead2"/><path d="M-12-6h24v7c-3 6-6 0-9 4s-5-3-8 2-5-2-7-4z" fill="#fffaf0"/></g>';
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: '#0b1230',
    create: level => R.create(level),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
