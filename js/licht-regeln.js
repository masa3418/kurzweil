'use strict';
// ---------------------------------------------------------------------------
// Lichtermeer – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Ein Aufbauspiel in drei Abschnitten: 1 Werkstatt (Kerzen ziehen und verkaufen), 2 Land (Lampen und Windräder), 3 Himmel (Lichtboten
// vermehren sich und zünden nacheinander vier Sternbilder an). Zufall steckt in S.rng, damit sich jede Partie nachrechnen lässt:
// Begebenheiten mit zwei Möglichkeiten (Abschnitt 1 und 2), Sternschnuppen und Dunkelwolken (3). Angezündete Sternbilder sammelt die
// Oberfläche im Sternenatlas; S.atlas sind die beim Start der Partie schon gesammelten, sie geben kleine Vorteile. tick(S, dt) rechnet die Zeit weiter; alles andere sind Käufe und Entscheidungen.
// Werkstatt: Einfache Kerzen bringen viel Licht, feine viel Geld (kind). Man wählt eine von zwei Städten (TOWNS) und an drei Scheidewegen
// eine von zwei Erfindungen (or: die andere entfällt). Aufträge (JOBS) verlangen eine Sorte bis zu einer Frist; was dafür gezogen wird, kommt
// nicht in den Verkauf. Welcher Weg der beste ist, hängt an der Stadt – beim Abstimmen mit tools/licht-messen.js nachmessen.
// Werte zum Abstimmen stehen oben. Danach mit einem Testspieler messen (tools/test.js spielt eine Partie durch).
// ---------------------------------------------------------------------------
const LichtRegeln = (() => {
  const LEVELS = { normal: { speed: 1 }, kurz: { speed: 3 } };
  const LAND = 3e7, PARTS = [1e7, 3e9, 9e11, 3e14], STARS = PARTS[3];      // Sterne, bis das erste, zweite … Sternbild voll ist
  const CLOUD = { dim: .4, cost: .12, lasts: 30 }, CATCH = .1;         // Wolke: so hell bleibt es, so viele Boten kostet das Vertreiben; Schnuppe: so viele Boten mehr
  // Sternbilder: now = hilft in dieser Partie, sobald es leuchtet, keep = hilft in jeder späteren. what/by: Faktor, start: Startwert
  const SIGNS = {
    biene: { now: ['grow', 1.35], keep: ['wax', 150] },
    krone: { now: ['shine', 1.8], keep: ['money', 5] },
    eule: { now: ['think', 3], keep: ['minds', 1] },
    fuchs: { now: ['catch', 2.5], keep: ['sell', 1.15] },
    hammer: { now: ['shine', 1.8], keep: ['make', 1.1] },
    muehle: { now: ['clear', 1], keep: ['power', 1.15] },
    laterne: { now: ['shine', 1.8], keep: ['lamp', 1.1] },
    schwan: { now: ['grow', 1.35], keep: ['grow', 1.06] },
    turm: { now: ['think', 3], keep: ['shine', 1.3] },
    buch: { now: ['think', 3], keep: ['cheap', .9] },
    kompass: { now: ['catch', 2.5], keep: ['catch', 1.5] },
    schiff: { now: ['grow', 1.35], keep: ['bots', 10] },
  };
  const KINDS = { einfach: { make: 1, worth: 1 }, fein: { make: .4, worth: 2.5 } };
  // Städte: mul wirkt auf die Größen unten; crowd auf die Nachfrage nach einfachen, noble auf den Erlös feiner Kerzen, pay auf Belohnungen für Aufträge
  const TOWNS = {
    hafen: { mul: { crowd: 2.4 } },
    residenz: { mul: { noble: 1.6 } },
    gelehrte: { mul: { muse: 1.6 } },
    messe: { mul: { pay: 1.7 } },
    imker: { mul: { waxprice: .4, make: 1.2 } },
  };
  // Auftraggeber: gewünschte Sorte und womit sie bezahlen
  const JOBS = {
    theater: ['fein', 'sell'], schloss: ['fein', 'money'], akademie: ['fein', 'ideas'], uhrmacher: ['fein', 'machines'],
    hafen: ['einfach', 'money'], wirtshaus: ['einfach', 'sell'], kloster: ['einfach', 'ideas'], werft: ['einfach', 'machines'],
  };
  const LONG = { normal: 1, kurz: 1.6 };         // in der kurzen Fassung laufen Aufträge länger, sonst bliebe kaum Zeit zum Lesen; dafür zahlen sie mehr
  const HURRY = { time: 1.12, pay: 1.7 }, CALM = { time: 1.9, pay: 1 };     // eilige Aufträge: knappe Frist, bessere Bezahlung
  const MINDS = [400, 1200, 3000, 7000, 15000, 30000, 60000, 120000];   // so viele Lichter insgesamt bringen je einen Tüftler
  // Was es zu kaufen gibt: Preis = base · grow^Anzahl
  const SHOP = {
    machine: { phase: 1, base: 5, grow: 1.11 },
    ads: { phase: 1, base: 40, grow: 2 },
    wind: { phase: 2, base: 250, grow: 1.09 },
    works: { phase: 2, base: 400, grow: 1.09 },
  };
  // Erfindungen: Kosten in Ideen; after = vorher nötig, when = weitere Bedingung; mul = Faktor auf make, sell, lamp, power, grow, shine, think
  const IDEAS = {
    docht: { phase: 1, cost: 20 },                    // schaltet die feinen Kerzen frei
    einkauf: { phase: 1, cost: 35 },
    verkauf: { phase: 1, cost: 45, after: 'einkauf' },
    duft: { phase: 1, cost: 60, mul: { sell: 1.6 } },
    form: { phase: 1, cost: 110, after: 'docht', or: 'farbe', mul: { make: 2.2 } },
    farbe: { phase: 1, cost: 110, after: 'docht', or: 'form', mul: { make: 1.7, sell: 4.5, noble: 1.4 } },
    band: { phase: 1, cost: 260, after: ['form', 'farbe'], or: 'atelier', mul: { plain: 4.6 } },
    atelier: { phase: 1, cost: 260, after: ['form', 'farbe'], or: 'band', mul: { fine: 7.5 } },
    laden: { phase: 1, cost: 380, after: ['band', 'atelier'], or: 'stube', mul: { sell: 5 } },
    stube: { phase: 1, cost: 380, after: ['band', 'atelier'], or: 'laden', mul: { muse: 3 } },
    strom: { phase: 1, cost: 600, after: ['band', 'atelier'], when: S => S.total >= 100000 },
    schule: { phase: 2, cost: 300, mul: { think: 2 } },
    faden: { phase: 2, cost: 500, mul: { lamp: 3 } },
    fluegel: { phase: 2, cost: 800, mul: { power: 3 } },
    led: { phase: 2, cost: 1400, after: 'faden', mul: { lamp: 5, power: 1.5 } },
    netz: { phase: 2, cost: 2200, after: 'led', mul: { lamp: 4, power: 3 } },
    rakete: { phase: 2, cost: 3000, after: 'netz', when: S => S.lit >= LAND },
    segel: { phase: 3, cost: 900, mul: { grow: 1.4 } },
    spiegel: { phase: 3, cost: 1600, mul: { shine: 8 } },
    schwarm: { phase: 3, cost: 2600, after: 'segel', mul: { grow: 1.4 } },
    prisma: { phase: 3, cost: 4000, after: 'spiegel', mul: { shine: 12 } },
    fernrohr: { phase: 3, cost: 1200, mul: { catch: 2 } },
    besen: { phase: 3, cost: 2000, mul: { clear: 1 } },
  };
  const NUMBERS = ['total', 'stock', 'money', 'wax', 'ideas', 'clock', 'lit', 'bots', 'stars'];
  const COUNTS = ['machine', 'ads', 'wind', 'works'];

  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const finished = S => S.signs.slice(0, S.full);
  const mul = (S, what) => S.done.reduce((m, k) => m * ((IDEAS[k].mul || {})[what] || 1), 1) * (S.luck[what] || 1)
    * finished(S).reduce((m, k) => m * (SIGNS[k].now[0] === what ? SIGNS[k].now[1] : 1), 1) * S.atlas.reduce((m, k) => m * (SIGNS[k].keep[0] === what ? SIGNS[k].keep[1] : 1), 1)
    * ((S.town && TOWNS[S.town].mul[what]) || 1);
  const kept = (S, what) => S.atlas.reduce((n, k) => n + (SIGNS[k].keep[0] === what ? SIGNS[k].keep[1] : 0), 0);
  // Zufallszahl 0 … 1 aus dem Spielstand
  function roll(S) {
    S.rng = (S.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const real = (S, sec) => sec * LEVELS[S.level].speed;                // echte Sekunden in Spielzeit
  const later = (S, from, to) => S.clock + from + roll(S) * (to - from);
  const has = (S, k) => S.done.includes(k);
  const minds = S => Math.min(MINDS.length, MINDS.filter(n => S.total >= n).length + kept(S, 'minds'));
  const nextMind = S => (minds(S) < MINDS.length ? MINDS.find(n => S.total < n) : 0);

  function create(level, rand = () => .5, atlas = []) {
    const S = { v: 1, level, status: 'neu', t: 0, phase: 1, total: 0, stock: 0, money: 0, wax: 200, price: 25, ideas: 0, clock: 0, machine: 0, ads: 0, wind: 0, works: 0, lit: 0, bots: 0, stars: 0, share: 90, done: [], at: 0,
      rng: Math.floor(rand() * 2 ** 31), atlas: atlas.slice(), luck: {}, event: '', past: '', nextEvent: 0, signs: [], full: 0, offer: [], meteor: 0, nextMeteor: 0, cloud: 0, nextCloud: 0,
      kind: 'einfach', value: 1, town: '', towns: [], jobs: [], job: null, nextJob: 0, kept: 0, news: null };
    S.wax += kept(S, 'wax'); S.money += kept(S, 'money');
    S.nextEvent = later(S, 150, 220);
    return S;
  }
  // ---------------------------------------------------------------- Größen je Sekunde
  const waxCost = S => (10 + 4 * Math.sin(S.clock / 23)) * mul(S, 'waxprice'); // 500 Wachs; der Preis schwankt
  const makeRate = S => S.machine * mul(S, 'make') * KINDS[S.kind].make * mul(S, S.kind === 'fein' ? 'fine' : 'plain');
  const demand = S => 2 * (25 / S.price) ** 1.4 * 1.35 ** S.ads * mul(S, 'sell') * (S.kind === 'fein' ? 1 : mul(S, 'crowd'));
  const valueOf = S => KINDS[S.kind].worth * (S.kind === 'fein' ? mul(S, 'noble') : 1);     // Erlös je Kerze, gemessen am Preis einer einfachen
  const power = S => S.wind * 10 * mul(S, 'power');
  const need = S => S.works * 8 * Math.sqrt(mul(S, 'lamp'));
  const lampRate = S => S.works * 40 * mul(S, 'lamp') * (S.works ? Math.min(1, power(S) / need(S)) : 0);
  const ideaRate = S => (S.phase === 1 ? .45 * mul(S, 'muse') : 1) * minds(S) * mul(S, 'think');
  const growRate = S => .035 * S.share / 100 * mul(S, 'grow');
  const cloudy = S => S.cloud > S.clock;
  const starRate = S => S.bots * 300 * (1 - S.share / 100) * mul(S, 'shine') * (cloudy(S) ? CLOUD.dim : 1);
  const goal = S => PARTS[Math.min(S.full, 3)], base = S => (S.full ? PARTS[S.full - 1] : 0);

  const sellRate = S => (S.stock >= 1 ? demand(S) : Math.min(demand(S), S.wax >= 1 ? makeRate(S) : 0));
  // Preis, bei dem gerade so viel gekauft wird, wie entsteht (und das Lager nach und nach leer wird). Nie unter LOW Cent: Das Wachs für
  // eine Kerze kostet schon bis zu 3, darunter macht jede Kerze Verlust.
  const LOW = 5;
  const fairPrice = S => Math.max(LOW, Math.min(200, Math.floor(S.price * (demand(S) / (makeRate(S) + S.stock / 30)) ** (1 / 1.4))));
  // Sekunden, bis das Land oder das laufende Sternbild ganz leuchtet, wenn alles so bleibt (Infinity = nie)
  function eta(S, share = S.share, bots = S.bots) {
    const speed = LEVELS[S.level].speed;
    if (S.phase === 2) return (LAND - S.lit) / lampRate(S) / speed;
    const g = growRate({ ...S, share }), r = starRate({ ...S, share, bots }), rest = goal(S) - S.stars;
    return (r <= 0 ? Infinity : g > 0 ? Math.log(1 + rest * g / r) / g : rest / r) / speed;
  }

  function step(S, dt) {
    S.clock += dt;
    S.ideas += ideaRate(S) * dt;
    if (S.phase === 1) {
      if (has(S, 'einkauf') && S.wax < Math.max(200, makeRate(S) * 4) && S.money >= waxCost(S)) buyWax(S);
      if (has(S, 'verkauf') && S.machine) S.price = fairPrice(S);
      // Für einen Auftrag bringt der Kunde das Wachs mit
      const rate = makeRate(S) * dt, given = Math.min(rate, wanted(S)), made = given + Math.min(rate - given, S.wax), sold = demand(S) * dt;
      S.wax -= made - given; S.total += made;
      const spare = made - deliver(S, made), out = Math.min(sold, S.stock + spare);
      if (S.stock + spare > 0) S.value = (S.stock * S.value + spare * valueOf(S)) / (S.stock + spare);
      S.stock += spare - out; S.money += out * S.price / 100 * S.value;
      if (S.job && S.clock >= S.job.until) close(S, false);
      if (!S.town && !S.towns.length && S.total >= 100) S.towns = shuffled(S, Object.keys(TOWNS)).slice(0, 2);
      if (has(S, 'docht') && !S.job && !S.jobs.length && !S.event && S.clock >= S.nextJob) S.jobs = offers(S);
    } else if (S.phase === 2) {
      const made = lampRate(S) * dt;
      S.total += made; S.lit = Math.min(LAND, S.lit + made); S.money += made * .06;
    } else {
      if (S.full >= S.signs.length) { if (!S.offer.length) offer(S); S.clock -= dt; S.ideas -= ideaRate(S) * dt; return; }     // die Boten warten auf die Wahl
      const made = starRate(S) * dt;
      S.bots = Math.min(1e15, S.bots * Math.exp(growRate(S) * dt));
      S.total += made; S.stars += made;
      if (S.stars >= goal(S)) {
        S.stars = goal(S); S.full++;
        if (S.full === PARTS.length) S.status = 'gewonnen'; else offer(S);
      }
      if (!S.nextMeteor) { S.nextMeteor = later(S, real(S, 10), real(S, 16)); S.nextCloud = later(S, real(S, 40), real(S, 60)); }
      if (S.clock >= S.nextMeteor) { S.meteor = S.clock + real(S, 8); S.nextMeteor = later(S, real(S, 18), real(S, 32)); }
      if (S.clock >= S.nextCloud) { S.cloud = S.clock + real(S, CLOUD.lasts); S.nextCloud = later(S, real(S, 60), real(S, 95)); }
    }
    if (S.phase < 3 && !S.event && !S.jobs.length && S.clock >= S.nextEvent && S.total > 300) happen(S);
  }
  // ---------------------------------------------------------------- Werkstatt: Stadt, Sorte, Aufträge
  function shuffled(S, list) { return list.map(k => [roll(S), k]).sort((a, b) => a[0] - b[0]).map(e => e[1]); }
  function settle(S, k) { if (!playing(S) || !S.towns.includes(k)) return false; S.town = k; S.towns = []; return true; }
  function setKind(S, k) { if (!playing(S) || S.phase !== 1 || !has(S, 'docht') || !Object.hasOwn(KINDS, k) || k === S.kind) return false; S.kind = k; return true; }
  // Zwei Aufträge zur Wahl: je Sorte einer, einer davon eilig. Die Menge richtet sich danach, was die Werkstatt gerade schafft.
  function offers(S) {
    const pick = kind => shuffled(S, Object.keys(JOBS).filter(k => JOBS[k][0] === kind))[0], hurry = roll(S) < .5 ? 0 : 1;
    return ['einfach', 'fein'].map((kind, n) => {
      const sec = (28 + roll(S) * 20) * LONG[S.level], rate = Math.max(1, makeRate({ ...S, kind })), mode = n === hurry ? HURRY : CALM;
      return { who: pick(kind), need: Math.max(20, Math.round(rate * sec / 10) * 10), time: Math.round(sec * mode.time + real(S, 6)), pay: mode.pay };
    });
  }
  function accept(S, n) {
    if (!playing(S) || !S.jobs.length) return false;
    const j = S.jobs[n];
    S.jobs = [];
    if (j) S.job = { who: j.who, need: j.need, got: 0, pay: j.pay, until: S.clock + j.time, time: j.time }; else S.nextJob = later(S, 25, 40);
    return true;
  }
  // Wie viele Kerzen der gerade gezogenen Sorte dem Auftrag noch fehlen
  const wanted = S => (S.job && JOBS[S.job.who][0] === S.kind ? S.job.need - S.job.got : 0);
  // Was von der eben gezogenen Menge in den Auftrag geht
  function deliver(S, n) {
    const j = S.job, part = Math.min(n, wanted(S));
    if (!part) return 0;
    j.got += part;
    if (j.got >= j.need - 1e-6) close(S, true);
    return part;
  }
  // Belohnung: passend zum Stand der Partie, mehr wert als die Kerzen, die man dafür nicht verkauft hat
  function reward(S, who, pay) {
    const w = worth(S), p = pay * mul(S, 'pay') * LONG[S.level] ** 1.3;
    return { money: Math.round(w.money * 2 * p), ideas: Math.ceil(w.ideas * .65 * p), sell: Math.round(100 * .16 * p) / 100, machines: Math.max(1, Math.round((1 + S.machine * .06) * p)) }[JOBS[who][1]];
  }
  function close(S, done) {
    const { who, pay, got, need } = S.job, what = JOBS[who][1], n = reward(S, who, pay);
    S.job = null; S.nextJob = later(S, 18, 36);
    if (!done) { S.money += worth(S).money * .8 * got / need; S.news = { who, done: false }; return; }      // die gelieferten Kerzen werden trotzdem bezahlt
    if (what === 'sell') lucky(S, 'sell', 1 + n); else if (what === 'machines') S.machine += n; else S[what] += n;
    S.kept++; S.news = { who, done: true, what, n };
  }
  // Was eine Sorte je Sekunde bringt, wenn der Preis stimmt: Licht und Geld nach Abzug des Wachses (für die Knöpfe)
  function yields(S, kind) {
    const T = { ...S, kind, stock: 0 }, light = makeRate(T);
    if (!light) return { light, money: 0 };
    T.price = has(S, 'verkauf') ? fairPrice(T) : S.price;
    return { light, money: Math.min(light, demand(T)) * T.price / 100 * valueOf(T) - light * waxCost(S) / 500 };
  }

  // Zwei Sternbilder zur Wahl; solche, die im Atlas noch fehlen, zuerst. Möglichst mit verschiedener Hilfe, sonst wäre es keine Wahl.
  function offer(S) {
    const free = Object.keys(SIGNS).filter(k => !S.signs.includes(k)).map(k => [S.atlas.includes(k) ? 1 : 0, roll(S), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const [first, ...rest] = free.map(f => f[2]), other = rest.filter(k => SIGNS[k].now[0] !== SIGNS[first].now[0]), missing = rest.filter(k => !S.atlas.includes(k));
    S.offer = [first, other.find(k => missing.includes(k)) || (missing.length ? missing : other)[0]];
  }
  function pickSign(S, k) {
    if (!playing(S) || !S.offer.includes(k)) return false;
    S.signs.push(k); S.offer = [];
    return true;
  }
  // Sternschnuppe antippen: neue Boten. Dunkelwolke vertreiben: kostet Boten, außer mit dem richtigen Helfer.
  const catchGain = S => CATCH * mul(S, 'catch');
  const falling = S => S.phase === 3 && S.meteor > S.clock;
  function catchStar(S) {
    if (!playing(S) || !falling(S)) return false;
    S.bots *= 1 + catchGain(S); S.meteor = 0;
    return true;
  }
  const clearCost = S => (has(S, 'besen') || finished(S).includes('muehle') ? 0 : CLOUD.cost);
  function clearCloud(S) {
    if (!playing(S) || S.phase !== 3 || !cloudy(S)) return false;
    S.bots *= 1 - clearCost(S); S.cloud = 0;
    return true;
  }

  // ---------------------------------------------------------------- Begebenheiten: je zwei Möglichkeiten, keine ruiniert die Partie
  const income = S => (S.phase === 1 ? Math.min(makeRate(S), demand(S)) * S.price / 100 * valueOf(S) : lampRate(S) * .06);
  const lucky = (S, what, by) => { S.luck[what] = (S.luck[what] || 1) * by; };
  // Größen, passend zum Stand der Partie – die Oberfläche zeigt sie auf den Knöpfen
  const worth = S => ({
    money: Math.max(10, income(S) * 45), little: Math.max(5, income(S) * 18), wax: Math.ceil(300 + makeRate(S) * 60),
    ideas: Math.ceil(Math.max(12, .5 * Math.min(1200, ...open(S).map(k => ideaCost(S, k))))), machines: Math.max(1, Math.round(S.machine * .1)),
    works: Math.max(1, Math.round(S.works * .06)), wind: Math.max(2, Math.round(S.wind * .1)), lamps: LAND * .02,
  });
  const EVENTS = {
    haendler: { phase: 1, run: [(S, w) => { S.wax += w.wax; }, (S, w) => { S.money += w.money; }] },
    fest: { phase: 1, run: [S => { S.stock = Math.floor(S.stock / 2); lucky(S, 'sell', 1.2); }, (S, w) => { S.money += w.money; }] },
    idee: { phase: 1, run: [(S, w) => { if (roll(S) < .55) { S.ideas += 2 * w.ideas; return 'gut'; } return 'schlecht'; }, (S, w) => { S.ideas += Math.ceil(w.ideas * .7); }] },
    gewitter: { phase: 1, run: [(S, w) => { S.money += w.money; }, S => { lucky(S, 'sell', 1.15); }] },
    lehrling: { phase: 1, run: [(S, w) => { S.machine += w.machines; }, S => { lucky(S, 'think', 1.15); }] },
    sturm: { phase: 2, run: [(S, w) => { if (roll(S) < .6) { S.money += 1.8 * w.money; return 'gut'; } S.wind = Math.max(1, S.wind - Math.ceil(S.wind * .06)); return 'schlecht'; }, (S, w) => { S.money += w.little; }] },
    fabrik: { phase: 2, run: [(S, w) => { S.works += w.works; }, (S, w) => { S.wind += w.wind; }] },
    lichterfest: { phase: 2, run: [(S, w) => { S.lit = Math.min(LAND, S.lit + w.lamps); S.total += w.lamps; }, (S, w) => { S.money += w.money; }] },
    professorin: { phase: 2, run: [S => { lucky(S, 'think', 1.25); }, (S, w) => { S.ideas += w.ideas; }] },
    ingenieur: { phase: 2, run: [S => { lucky(S, 'power', 1.2); }, S => { lucky(S, 'lamp', 1.12); }] },
  };
  function happen(S) {
    const all = Object.keys(EVENTS).filter(k => EVENTS[k].phase === S.phase && k !== S.past && (S.phase === 1 ? minds(S) > 0 || !['idee', 'lehrling'].includes(k) : S.works > 0));
    if (all.length) S.event = all[Math.floor(roll(S) * all.length)];
  }
  // Eine der beiden Möglichkeiten wählen: false oder das Ergebnis ('', 'gut', 'schlecht')
  function decide(S, n) {
    if (!playing(S) || !S.event || !EVENTS[S.event].run[n]) return false;
    const out = EVENTS[S.event].run[n](S, worth(S)) || '';
    S.past = S.event; S.event = ''; S.nextEvent = S.phase === 1 ? later(S, 170, 260) : later(S, 120, 200);
    return { out };
  }
  // Zeit weiterrechnen, in Häppchen, damit auch lange Sprünge (Fenster war zu) stimmen
  function tick(S, dt) {
    if (S.status !== 'laeuft') return;
    S.news = null;
    let left = dt * LEVELS[S.level].speed;
    const h = Math.max(.25, left / 4000);
    for (; left > 0 && S.status === 'laeuft'; left -= h) step(S, Math.min(h, left));
  }

  // ---------------------------------------------------------------- Handgriffe
  const start = S => { if (S.status === 'neu') S.status = 'laeuft'; };
  function pull(S) {                    // eine Kerze von Hand
    if (!playing(S) || S.phase !== 1 || (S.wax < 1 && !wanted(S))) return false;
    S.total++; start(S);
    if (!deliver(S, 1)) { S.wax--; S.value = (S.stock * S.value + valueOf(S)) / (S.stock + 1); S.stock++; }
    return true;
  }
  // Ohne Wachs, Ware und Geld schenkt die Imkerin etwas – so bleibt niemand stecken
  const gift = S => S.wax < 1 && S.stock < 1 && S.money < waxCost(S) && !(S.machine && wanted(S));
  function buyWax(S) {
    if (!playing(S) || S.phase !== 1) return false;
    if (gift(S)) { S.wax += 100; return true; }
    const c = waxCost(S);
    if (S.money < c) return false;
    S.money -= c; S.wax += 500;
    return true;
  }
  function setPrice(S, cents) {
    if (!playing(S) || S.phase !== 1 || !isInt(cents, 1, 200)) return false;
    S.price = cents;
    return true;
  }
  const cost = (S, what) => SHOP[what].base * SHOP[what].grow ** S[what];
  const canBuy = (S, what) => playing(S) && SHOP[what].phase === S.phase && S.money >= cost(S, what);
  function buy(S, what, n = 1) {
    let k = 0;
    while (k < n && canBuy(S, what)) { S.money -= cost(S, what); S[what]++; k++; }
    if (k) start(S);
    return k;
  }
  // Mehrere auf einmal: wie viele das Geld hergibt (2 bis 10) und was sie zusammen kosten
  function bulk(S, what) {
    let n = 0, sum = 0;
    for (; n < 10; n++) { const c = cost({ [what]: S[what] + n }, what); if (n >= 2 && sum + c > S.money) break; sum += c; }
    return { n, sum };
  }
  function setShare(S, percent) { if (!playing(S) || !isInt(percent, 0, 100)) return false; S.share = percent; return true; }

  // Erfindungen, die gerade zur Wahl stehen
  const open = S => Object.keys(IDEAS).filter(k => { const d = IDEAS[k]; return d.phase === S.phase && !has(S, k) && !(d.or && has(S, d.or)) && (!d.after || [].concat(d.after).some(a => has(S, a))); });
  const ideaCost = (S, k) => Math.round(IDEAS[k].cost * mul(S, 'cheap'));
  const ready = (S, k) => playing(S) && open(S).includes(k) && S.ideas >= ideaCost(S, k) && (!IDEAS[k].when || IDEAS[k].when(S));
  function invent(S, k) {
    if (!ready(S, k)) return false;
    S.ideas -= ideaCost(S, k); S.done.push(k);
    if (k === 'strom') { S.phase = 2; S.money += 3000 + S.stock * S.price / 100; S.stock = 0; S.event = ''; S.job = null; S.jobs = []; S.towns = []; S.nextEvent = later(S, 120, 180); }
    if (k === 'rakete') { S.phase = 3; S.bots = 10 + kept(S, 'bots'); S.event = ''; offer(S); }
    return true;
  }

  // ---------------------------------------------------------------- Ratgeber
  // Was als Erstes auftaucht und was erst, wenn man es braucht. Hängt nur an Werten, die nie kleiner werden.
  const shown = S => ({
    kind: has(S, 'docht') || S.phase > 1,
    machine: S.total >= 5 || S.machine > 0, wax: S.total >= 40 || S.machine > 0, price: S.machine > 0, ads: S.machine >= 4 || S.ads > 0,
    ideas: S.total >= 150 || S.phase > 1 || minds(S) > 0, ten: S.phase > 1 || S.machine >= 8,
  });
  // Welche Sorte gerade sinnvoll ist: für einen Auftrag dessen Sorte, solange er noch zu schaffen ist. Sonst feine Kerzen, wenn das Geld,
  // das sie mehr bringen (nach Abzug des Wachses), über neue Maschinen bis zum Ziel mehr Licht ergibt, als einfache jetzt gleich brächten.
  function bestKind(S) {
    const j = S.job, k = j && JOBS[j.who][0];
    if (j && (j.need - j.got) / Math.max(.01, makeRate({ ...S, kind: k })) <= (j.until - S.clock) * 1.02) return k;
    const a = yields(S, 'einfach'), b = yields(S, 'fein'), more = b.money - a.money, less = a.light - b.light;
    if (less <= 0) return 'fein';
    if (more <= 0) return 'einfach';
    if (a.money < b.money * .25) return 'fein';                          // einfache bringen kaum mehr, als ihr Wachs kostet
    const gain = Math.max(0, 1e5 - S.total) / Math.max(1, S.machine), loss = less * cost(S, 'machine') / more;
    return loss < gain * (S.kind === 'fein' ? 1.15 : .85) ? 'fein' : 'einfach';
  }
  const SHARES = { grow: 90, both: 50, shine: 10 };
  // Der nächste sinnvolle Schritt: { id, target, have, want } – target ist der Knopf dazu, have/want der Fortschritt dahin.
  // Wer nur diesen Hinweisen folgt, spielt das Spiel zu Ende (Test).
  function advice(S) {
    const tip = (id, target, have = 1, want = 1) => ({ id, target, have: Math.min(have, want), want });
    const save = (id, what, spare = 0) => tip(id, what, S.money, cost(S, what) + spare), ripe = open(S).find(k => ready(S, k));
    if (S.phase === 1) {
      const make = makeRate(S), spare = waxCost(S) * Math.ceil(makeRate({ ...S, kind: 'einfach' }) * 15 / 500 + .01), low = S.wax < Math.max(1, make * 12) && !wanted(S);
      if (gift(S)) return tip('geschenk', 'wax');
      if (low && (S.wax < 1 || !has(S, 'einkauf'))) return tip('wachs', 'wax', S.money, waxCost(S));
      if (S.total < 10) return tip('ziehen', 'pull', S.total, 10);
      if (S.towns.length) return tip('stadt', 'town');
      if (ripe) return IDEAS[ripe].or ? tip('scheideweg', 'fork') : tip('erfinden', ripe);
      if (!S.machine) return save('maschine1', 'machine');
      if (S.jobs.length) return tip('auftrag', 'job');
      if (has(S, 'docht')) { const k = bestKind(S); if (k !== S.kind) return tip(S.job ? 'sorteauftrag' : k === 'fein' ? 'sortefein' : 'sorteeinfach', k); }
      if (!has(S, 'verkauf')) {
        if (S.stock > make * 10 + 20 && demand(S) < make && S.price > LOW) return tip('billiger', 'less');
        if (S.stock < 1 + make && demand(S) > make * 1.4 && S.price < 200) return tip('teurer', 'more');
      }
      // Kaufen die Leute selbst zum kleinsten sinnvollen Preis nicht alles, hilft nur Werbung
      // (auch wenn man gerade feine Kerzen zieht, weil die einfachen keinen Absatz mehr fänden)
      const plain = { ...S, kind: 'einfach', price: LOW };
      if (S.machine >= 4 && (demand({ ...S, price: LOW }) < make * 1.1 || demand(plain) < makeRate(plain) * 1.3) && cost(S, 'ads') < cost(S, 'machine') * 4) return save('werbung', 'ads', spare);
      if (S.machine < 5 || S.money >= cost(S, 'machine') + spare) return save('maschine', 'machine', S.machine < 5 ? 0 : spare);
      if (!minds(S)) return tip('tueftler', null, S.total, MINDS[0]);
    } else if (S.offer.length && S.phase === 3) return tip('sternbild', 'sign');
    else if (falling(S)) return tip('schnuppe', 'meteor');
    else if (ripe) return tip('erfinden', ripe);
    if (S.event) return tip('begebenheit', 'event');
    const next = open(S).sort((a, b) => IDEAS[a].cost - IDEAS[b].cost)[0];
    if (S.phase === 2 && S.lit < LAND) {
      if (!S.wind) return save('windrad1', 'wind');
      if (!S.works) return save('werk1', 'works');
      return power(S) < need(S) ? save('windrad', 'wind') : save('werk', 'works');
    }
    if (S.phase === 3 && S.status !== 'gewonnen') {
      if (S.offer.length) return tip('sternbild', 'sign');
      if (falling(S)) return tip('schnuppe', 'meteor');
      const left = eta(S, SHARES.shine), speed = LEVELS[S.level].speed;
      if (cloudy(S) && (!clearCost(S) || (S.share < 50 && left > 8 && S.cloud - S.clock > real(S, 8)))) return tip('wolke', 'cloud');
      // Lohnt es sich, noch eine Weile zu wachsen, bevor alle leuchten?
      const wait = 5, grown = S.bots * Math.exp(growRate({ ...S, share: SHARES.grow }) * wait * speed);
      if (wait + eta(S, SHARES.shine, grown) < left) return S.share < 80 ? tip('vermehren', 'grow') : tip('wachsen', null, S.stars - base(S), goal(S) - base(S));
      return S.share > 20 ? tip('leuchten', 'shine') : tip('warten', null, S.stars - base(S), goal(S) - base(S));
    }
    if (next === 'strom' && S.total < 1e5) return tip('strom', null, S.total, 1e5);
    return tip('sammeln', next, S.ideas, next ? ideaCost(S, next) : 1);
  }

  const signList = v => Array.isArray(v) && new Set(v).size === v.length && v.every(k => typeof k === 'string' && Object.hasOwn(SIGNS, k));
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !isInt(raw.phase, 1, 3) || !isInt(raw.price, 1, 200) || !isInt(raw.share, 0, 100)) return null;
    const S = create(raw.level), old = raw.signs === undefined;      // Partien bis 0.4.0 kennen Sternbilder und Begebenheiten noch nicht
    const s = old ? { ...S, ...raw, wax: raw.wax, money: raw.money, nextEvent: raw.clock + 60, full: raw.status === 'gewonnen' ? 4 : 0, signs: raw.status === 'gewonnen' ? Object.keys(SIGNS).slice(0, 4) : [] } : raw;
    // Bis 0.7 gab es weder Städte noch Sorten und Aufträge
    const r = s.town === undefined ? { ...s, kind: 'einfach', value: 1, town: '', towns: [], jobs: [], job: null, nextJob: s.clock + 40, kept: 0, news: null } : s;
    const job = j => j && typeof j === 'object' && Object.hasOwn(JOBS, j.who) && isInt(j.need, 1, 1e9) && Number.isFinite(j.pay) && j.pay >= 1 && j.pay < 5 && isInt(j.time, 1, 1000);
    if (!Object.hasOwn(KINDS, r.kind) || !Number.isFinite(r.value) || r.value < 0 || r.value > 100 || (r.town !== '' && !Object.hasOwn(TOWNS, r.town)) || !isInt(r.kept, 0, 1e6) || !Number.isFinite(r.nextJob)) return null;
    if (![r.towns, r.jobs].every(l => Array.isArray(l) && (l.length === 0 || l.length === 2)) || !r.towns.every(k => Object.hasOwn(TOWNS, k)) || !r.jobs.every(job)) return null;
    if (r.job !== null && !(job(r.job) && Number.isFinite(r.job.got) && r.job.got >= 0 && r.job.got <= r.job.need && Number.isFinite(r.job.until))) return null;
    if (r.phase > 1 && (r.job || r.jobs.length || r.towns.length)) return null;
    if (![...NUMBERS, 'nextEvent', 'meteor', 'nextMeteor', 'cloud', 'nextCloud'].every(k => Number.isFinite(r[k]) && r[k] >= 0 && r[k] < 1e30) || !COUNTS.every(k => isInt(r[k], 0, 5000)) || !Number.isFinite(r.at)) return null;
    if (r.lit > LAND || r.stars > STARS || !Array.isArray(r.done) || new Set(r.done).size !== r.done.length) return null;
    // In der Werkstatt gelten die Voraussetzungen erst seit 0.8 so; Partien von früher haben dort manches in anderer Reihenfolge erfunden
    if (!r.done.every(k => typeof k === 'string' && Object.hasOwn(IDEAS, k) && IDEAS[k].phase <= r.phase && (IDEAS[k].phase === 1 || !IDEAS[k].after || r.done.includes(IDEAS[k].after)))) return null;
    if (r.phase !== 1 + r.done.includes('strom') + r.done.includes('rakete') || (r.phase === 3 && r.bots < 1)) return null;
    if (!signList(r.atlas) || !signList(r.signs) || !signList(r.offer) || r.offer.length > 2 || r.offer.some(k => r.signs.includes(k)) || !isInt(r.full, 0, 4) || !isInt(r.signs.length, r.full, Math.min(4, r.full + 1))) return null;
    if ((r.phase < 3 && r.signs.length + r.offer.length) || (r.full === 4) !== (r.status === 'gewonnen') || !isInt(r.rng, -(2 ** 31), 2 ** 31)) return null;
    if (!r.luck || typeof r.luck !== 'object' || !Object.entries(r.luck).every(([k, v]) => ['sell', 'think', 'power', 'lamp'].includes(k) && Number.isFinite(v) && v >= 1 && v < 1e3)) return null;
    if (![r.event, r.past].every(k => k === '' || (typeof k === 'string' && Object.hasOwn(EVENTS, k))) || (r.event && EVENTS[r.event].phase !== r.phase)) return null;
    for (const k of Object.keys(S)) S[k] = k === 'jobs' ? r.jobs.map(j => ({ ...j })) : k === 'job' ? r.job && { ...r.job } : k === 'news' ? null : Array.isArray(S[k]) ? r[k].slice() : k === 'luck' ? { ...r.luck } : r[k];
    return S;
  }
  return { LEVELS, LAND, STARS, SHOP, IDEAS, MINDS, create, minds, waxCost, makeRate, demand, power, need, lampRate, ideaRate, growRate, starRate, tick, pull, gift, buyWax, setPrice, cost, canBuy, buy, bulk, setShare, open, ready, invent, has, sellRate, eta, shown, SHARES, advice, SIGNS, EVENTS, PARTS, CLOUD, finished, kept, nextMind, goal, base, cloudy, falling, catchGain, catchStar, clearCost, clearCloud, pickSign, decide, worth, ideaCost, sanitize,
    KINDS, TOWNS, JOBS, wanted, valueOf, settle, setKind, offers, accept, reward, yields, bestKind, mul };
})();
