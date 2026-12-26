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
  const BUY = {
    machine: [tt('Ziehmaschine', 'Candle machine'), () => tt(`${num(R.makeRate(S))} Kerzen je Sekunde`, `${num(R.makeRate(S))} candles per second`)],
    ads: [tt('Werbung', 'Advertising'), () => tt('Mehr Leute wollen Kerzen', 'More people want candles')],
    wind: [tt('Windrad', 'Wind turbine'), () => tt(`${num(R.power(S))} Strom erzeugt`, `${num(R.power(S))} power generated`)],
    works: [tt('Lampenwerk', 'Lamp works'), () => tt(`${num(R.need(S))} Strom gebraucht`, `${num(R.need(S))} power needed`)],
  };
  let S, api, box, cv, el = {}, timer = 0, last = 0, shown = '', dots = -1;

  // Zahlen: bis eine Million ausgeschrieben, darüber gekürzt
  function num(n, digits = n < 10 ? 1 : 0) {
    const units = tt([[1e12, ' Bio.'], [1e9, ' Mrd.'], [1e6, ' Mio.']], [[1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million']]);
    const f = (v, d) => v.toLocaleString(LANG, { maximumFractionDigits: d });
    const u = units.find(([v]) => n >= v);
    return u ? f(n / u[0], 2) + u[1] : f(digits ? Math.floor(n * 10) / 10 : Math.floor(n), digits);
  }
  const euro = n => (n >= 1e6 ? num(n) : n.toLocaleString(LANG, { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' €';

  function start(stage, a, state) {
    stop();
    S = state; api = a; shown = ''; dots = -1;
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
    if (fresh && S.status === 'laeuft') { last = S.at = Date.now(); api.started(); }
    api.sound(sound);
    if (S.phase !== phase) build();
    update(); api.save();
  }

  // ---------------------------------------------------------------- Tafeln
  const row = (id, name) => `<div class="v"><span>${name}</span><b data-v="${id}"></b></div>`;
  const shop = what => `<div class="buy"><button data-buy="${what}"><b>${BUY[what][0]} <i data-v="n-${what}"></i></b><small data-v="i-${what}"></small><span data-v="c-${what}"></span></button>${what === 'ads' ? '' : `<button data-buy="${what}" data-n="10" aria-label="${BUY[what][0]} × 10">× 10</button>`}</div>`;
  function build() {
    const head = `<div class="hero"><canvas aria-hidden="true"></canvas><div><strong data-v="main"></strong><small data-v="sub"></small></div></div>`;
    const ideas = `<section class="ideas"><h3>${tt('Erfindungen', 'Inventions')}</h3>${row('ideas', tt('Ideen', 'Ideas'))}${row('minds', tt('Tüftler', 'Tinkerers'))}<div class="list"></div></section>`;
    const body = {
      1: `<section><h3>${tt('Werkstatt', 'Workshop')}</h3><button class="primary" data-do="pull">${tt('Kerze ziehen', 'Make a candle')}</button>
          ${row('wax', tt('Wachs', 'Wax'))}<div class="buy"><button data-do="wax"><b data-v="waxname"></b><small data-v="waxnote"></small><span data-v="waxcost"></span></button></div>${shop('machine')}</section>
        <section><h3>${tt('Verkauf', 'Sales')}</h3>${row('money', tt('Geld', 'Money'))}${row('stock', tt('Kerzen im Lager', 'Candles in stock'))}${row('demand', tt('Nachfrage', 'Demand'))}
          <div class="v price"><span>${tt('Preis je Kerze', 'Price per candle')}</span><button data-do="less" aria-label="${tt('Preis senken', 'Lower the price')}">−</button><b data-v="price"></b><button data-do="more" aria-label="${tt('Preis erhöhen', 'Raise the price')}">+</button></div>${shop('ads')}</section>`,
      2: `<section><h3>${tt('Das Land', 'The country')}</h3><progress max="1" data-p="lit" aria-label="${tt('Erleuchteter Teil des Landes', 'Part of the country that is lit')}"></progress>${row('money', tt('Geld', 'Money'))}${row('rate', tt('Lampen je Sekunde', 'Lamps per second'))}${row('power', tt('Strom', 'Power'))}${shop('works')}${shop('wind')}</section>`,
      3: `<section><h3>${tt('Der Himmel', 'The sky')}</h3><progress max="1" data-p="stars" aria-label="${tt('Angezündete Sterne', 'Stars lit')}"></progress>${row('bots', tt('Lichtboten', 'Light bearers'))}${row('srate', tt('Sterne je Sekunde', 'Stars per second'))}
          <label class="share"><span>${tt('Wofür nutzen die Boten ihre Kraft?', 'What do the bearers spend their strength on?')}</span><input type="range" min="0" max="100" step="5" value="${S.share}"><span class="ends"><span data-v="shine"></span><span data-v="grow"></span></span></label></section>`,
    }[S.phase];
    box.innerHTML = head + `<div class="cards">${body}${ideas}</div>`;
    cv = box.querySelector('canvas');
    el = {};
    box.querySelectorAll('[data-v]').forEach(e => { el[e.dataset.v] = e; });
    const on = (name, fn, sound) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.onclick = () => act(fn, sound); };
    on('pull', () => R.pull(S)); on('wax', () => R.buyWax(S), 'schieben');
    on('less', () => R.setPrice(S, S.price - 1)); on('more', () => R.setPrice(S, S.price + 1));
    box.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => act(() => R.buy(S, b.dataset.buy, +b.dataset.n || 1), 'ablegen'); });
    const range = box.querySelector('input[type=range]');
    if (range) range.oninput = () => { R.setShare(S, +range.value); update(); };
    shown = ''; dots = -1;
    resize();
  }
  function update() {
    const set = (k, v) => { if (el[k] && el[k].textContent !== v) el[k].textContent = v; };
    const secs = tt('/s', '/s');
    set('main', S.phase === 3 ? tt(`${num(S.stars, 0)} Sterne`, `${num(S.stars, 0)} stars`) : tt(`${num(S.total, 0)} Lichter`, `${num(S.total, 0)} lights`));
    set('sub', S.phase === 1 ? tt('Bring Licht in die Welt, Kerze für Kerze.', 'Bring light into the world, candle by candle.')
      : S.phase === 2 ? tt(`${(100 * S.lit / R.LAND).toLocaleString(LANG, { maximumFractionDigits: 1 })} % des Landes leuchten`, `${(100 * S.lit / R.LAND).toLocaleString(LANG, { maximumFractionDigits: 1 })}% of the country is lit`)
        : tt(`${(100 * S.stars / R.STARS).toLocaleString(LANG, { maximumFractionDigits: 2 })} % des Himmels leuchten`, `${(100 * S.stars / R.STARS).toLocaleString(LANG, { maximumFractionDigits: 2 })}% of the sky is lit`));
    set('money', euro(S.money)); set('stock', num(S.stock, 0));
    set('wax', num(S.wax, 0)); set('waxname', R.gift(S) ? tt('Wachs von der Imkerin', 'Wax from the beekeeper') : tt('500 Wachs kaufen', 'Buy 500 wax'));
    set('waxnote', R.gift(S) ? tt('Sie schenkt dir 100 zum Neuanfang', 'She gives you 100 for a fresh start') : tt('Der Preis schwankt', 'The price goes up and down')); set('waxcost', R.gift(S) ? tt('geschenkt', 'free') : euro(R.waxCost(S)));
    set('demand', num(R.demand(S)) + secs); set('price', euro(S.price / 100));
    set('rate', num(R.lampRate(S))); set('power', `${num(R.power(S), 0)} / ${num(R.need(S), 0)}`);
    if (el.power) el.power.classList.toggle('short', R.power(S) < R.need(S));
    set('bots', num(S.bots, 0)); set('srate', num(R.starRate(S)));
    set('shine', tt(`Sterne anzünden ${100 - S.share} %`, `Light stars ${100 - S.share}%`)); set('grow', tt(`Vermehren ${S.share} %`, `Multiply ${S.share}%`));
    const next = R.MINDS[R.minds(S)];
    set('ideas', `${num(S.ideas, 0)} (+${num(R.ideaRate(S))}${secs})`);
    set('minds', R.minds(S) + (next && S.phase === 1 ? tt(` · nächster bei ${num(next)}`, ` · next at ${num(next)}`) : ''));
    for (const what of Object.keys(BUY)) if (el['c-' + what]) { set('n-' + what, S[what] ? '× ' + S[what] : ''); set('i-' + what, BUY[what][1]()); set('c-' + what, euro(R.cost(S, what))); }
    box.querySelectorAll('[data-buy]').forEach(b => { b.disabled = !R.canBuy(S, b.dataset.buy); });
    const dis = (name, off) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.disabled = off; };
    dis('pull', S.wax < 1); dis('wax', !R.gift(S) && S.money < R.waxCost(S)); dis('less', S.price <= 1);
    box.querySelectorAll('progress').forEach(p => { p.value = p.dataset.p === 'lit' ? S.lit / R.LAND : S.stars / R.STARS; });
    // Erfindungen: erst zeigen, wenn es Tüftler gibt; neu bauen nur, wenn sich die Auswahl ändert
    const list = box.querySelector('.list'), open = R.minds(S) ? R.open(S) : [], now = open.join() + '|' + R.minds(S) + S.phase;
    if (now !== shown) {
      shown = now;
      list.innerHTML = open.length ? open.map(k => `<button data-k="${k}"><b>${NAMES[k][0]}</b><small>${NAMES[k][1]}</small><span>${tt(`${num(R.IDEAS[k].cost)} Ideen`, `${num(R.IDEAS[k].cost)} ideas`)}</span></button>`).join('')
        : `<p>${R.minds(S) ? tt('Alles erfunden, was hier zu erfinden ist.', 'Everything there is to invent here has been invented.') : tt(`Ab ${num(R.MINDS[0])} Lichtern meldet sich die erste Tüftlerin.`, `The first tinkerer will turn up at ${num(R.MINDS[0])} lights.`)}</p>`;
      list.querySelectorAll('button').forEach(b => { b.onclick = () => act(() => R.invent(S, b.dataset.k), 'fund'); });
    }
    list.querySelectorAll('button').forEach(b => { b.disabled = !R.ready(S, b.dataset.k); });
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
    for (let i = 0; i < stars; i++) { const big = i > 25, x = rnd(i, 1) * w, y = rnd(i, 2) * h * .6; if (x < 270 && y < 68) continue; /* dort steht die Schrift */ glow(x, y, big ? .8 + rnd(i, 3) : .7, big ? .5 : .15, big ? '255,240,190' : '200,210,240'); }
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
      <p>Du beginnst mit einer Werkstatt und etwas Wachs. Zieh Kerzen, verkauf sie und bau dein Geschäft aus, bis das ganze Land und am Ende der ganze Himmel leuchtet.</p>
      <h3>Werkstatt</h3>
      <ul><li>Maschinen ziehen Kerzen von selbst, solange <b>Wachs</b> da ist.</li>
      <li>Der <b>Preis</b> entscheidet: Je günstiger, desto mehr wird gekauft. Stapeln sich Kerzen im Lager, senk ihn. Ist das Lager leer, erhöh ihn.</li>
      <li>Je mehr Lichter du schaffst, desto mehr <b>Tüftler</b> kommen. Sie sammeln Ideen für Erfindungen.</li></ul>
      <h3>Danach</h3>
      <ul><li><b>Land:</b> Lampenwerke brauchen Strom aus Windrädern. Reicht er nicht, laufen sie langsamer.</li>
      <li><b>Himmel:</b> Lichtboten vermehren sich oder zünden Sterne an. Erst wachsen lassen, dann leuchten lohnt sich.</li></ul>
      <p>Das Spiel läuft weiter, wenn das Fenster im Hintergrund ist. Warst du ganz weg, zählt die letzte halbe Stunde.</p>`, `
      <p>You start with a workshop and some wax. Make candles, sell them and grow your business until the whole country and finally the whole sky is shining.</p>
      <h3>Workshop</h3>
      <ul><li>Machines make candles on their own as long as there is <b>wax</b>.</li>
      <li>The <b>price</b> matters: the cheaper, the more people buy. If candles pile up, lower it. If the stock is empty, raise it.</li>
      <li>The more lights you make, the more <b>tinkerers</b> turn up. They collect ideas for inventions.</li></ul>
      <h3>After that</h3>
      <ul><li><b>Country:</b> lamp works need power from wind turbines. If there isn't enough, they run more slowly.</li>
      <li><b>Sky:</b> light bearers either multiply or light stars. Let them grow first, then let them shine.</li></ul>
      <p>The game keeps going while its window is in the background. If you were away completely, the last half hour counts.</p>`),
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
