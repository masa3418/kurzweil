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
// Land: eine Karte (S.map) mit 15 Orten. Leitungen verbinden sie mit dem Heimatort; verbundene Orte werden nach und nach hell, brauchen Strom
// und bringen Geld. Besondere Orte (SPOTS) helfen, sobald sie hell sind. Stürme kappen Leitungen in ihrer Bahn, abgeschnittene Orte werden
// wieder dunkel – ein zweiter Weg schützt davor, oder man sichert die Leitungen, solange der Sturm erst aufzieht. Orte bitten um Anschluss bis
// zu einer Frist (wish) und bedanken sich mit Geld, Ideen oder einem Windrad.
// Himmel: Lichtboten vermehren sich von selbst; jeder Stern eines Sternbilds kostet Boten. Man fängt irgendwo an und zündet entlang der Linien
// weiter (S.heaven). Sternarten (ORBS) machen Reihenfolge und Zeitpunkt wichtig, Schatten greifen nach hellen Sternen.
// Werte zum Abstimmen stehen oben. Danach mit einem Testspieler messen (tools/test.js spielt eine Partie durch).
// ---------------------------------------------------------------------------
const LichtRegeln = (() => {
  const LEVELS = { normal: { speed: 1 }, kurz: { speed: 3 } };
  const LAND = 3e7, PARTS = [1e7, 3e9, 9e11, 3e14], STARS = PARTS[3];      // Sterne, bis das erste, zweite … Sternbild voll ist
  const CATCH = .09;                            // Sternschnuppe: so viele Boten, gemessen am Platz in der Rakete
  // Himmel: Wachstum je Sekunde, Boten für einen gewöhnlichen Stern je Sternbild. Die Rakete fasst room solcher Portionen, jeder helle Stern
  // more dazu; je voller sie ist, desto langsamer kommen neue Boten. So lohnt sich weder Horten noch Leerkaufen. Schatten: so viel vom Platz
  // kostet das Vertreiben, so lange zögern sie (echte Sekunden), so oft kommen sie; ein erloschener Stern kostet noch einmal again seines Preises
  const SKYWARD = { grow: .044, need: [20, 200, 2600, 42000], room: 2.1, more: .24, shade: .13, wait: 9, every: [9, 16], again: 1.3, beat: 13, nest: .02, mate: .24, lens: .6, swap: .02, front: .28 };
  // Arten: Preisfaktor. doppel: zählt als Nest doppelt, riese: Linse und Wache reichen zwei Schritte weit, er schafft auch mehr Platz, pulsar: Preis schwankt, nebel: Überraschung
  const ORBS = { stern: 1, doppel: 1.8, riese: 2.4, pulsar: 1.5, nebel: 1.2 };
  // Aufgaben, eine je hellem Stern: nest = Boten wachsen schneller, um nest und um mate je hellem Nachbarn (höchstens drei), linse = dunkle Nachbarn billiger, wache = sie und ihre Nachbarn sind vor Schatten und Finsternis sicher.
  // Umteilen kostet swap vom Platz. from: ab diesem Sternbild (0 bis 3)
  const TASKS = { nest: { from: 0 }, linse: { from: 0 }, wache: { from: 1 } };
  // Jedes Sternbild bringt etwas Neues: ab dem zweiten Schatten, im dritten Sternschnuppen zu dreien, im vierten Finsternisse, die über einen Streifen des Himmels ziehen
  const DUSK = 1, SHOWER = 2, ECLIPSE = 3, FRONT = { first: [13, 18], every: [26, 36], warn: 11, wide: 40, most: 3 };
  // Wünsche von der Erde: Pause, Frist (echte Sekunden), Belohnung. stern: diesen anzünden, nest/linse/wache: so viele zugleich, boten: so viele sammeln, schnuppe: eine fangen
  const HOPE = { gap: [7, 13], time: [34, 48], pay: ['boten', 'ideen', 'schild'], boten: .4, ideen: 350 };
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
  // Zeichnung der Sternbilder: Punkte (0 … 100) und Linien zwischen ihnen
  const FIGURES = {
    biene: [[[20, 55], [38, 45], [58, 45], [78, 55], [58, 66], [38, 66], [40, 20], [64, 20]], '01 12 23 34 45 50 16 62 27 73'],
    krone: [[[15, 30], [30, 55], [50, 22], [70, 55], [85, 30], [78, 78], [22, 78]], '01 12 23 34 45 56 60'],
    eule: [[[25, 20], [50, 32], [75, 20], [82, 55], [50, 85], [18, 55], [37, 50], [63, 50]], '01 12 23 34 45 50 67'],
    fuchs: [[[12, 25], [30, 62], [50, 84], [70, 62], [88, 25], [62, 42], [38, 42]], '01 12 23 34 45 56 60'],
    hammer: [[[20, 18], [74, 18], [74, 42], [20, 42], [47, 42], [47, 90]], '01 12 24 43 30 45'],
    muehle: [[[50, 42], [22, 18], [78, 18], [78, 66], [22, 66], [40, 92], [60, 92]], '01 02 03 04 05 06 56'],
    laterne: [[[50, 8], [32, 28], [68, 28], [74, 70], [26, 70], [50, 92]], '01 02 12 23 34 41 35 54'],
    schwan: [[[8, 38], [30, 48], [52, 55], [72, 70], [92, 88], [64, 16], [36, 92]], '01 12 23 34 25 26'],
    turm: [[[50, 6], [36, 26], [64, 26], [60, 48], [40, 48], [70, 92], [30, 92]], '01 02 12 23 14 34 35 46 56'],
    buch: [[[50, 30], [16, 20], [16, 74], [50, 86], [84, 74], [84, 20]], '01 12 23 34 45 50 03'],
    kompass: [[[50, 6], [58, 42], [94, 50], [58, 58], [50, 94], [42, 58], [6, 50], [42, 42]], '01 12 23 34 45 56 67 70'],
    schiff: [[[12, 66], [88, 66], [72, 88], [28, 88], [50, 66], [50, 10], [80, 46]], '04 41 12 23 30 45 56'],
  };
  const MINDS = [400, 1200, 3000, 7000, 15000, 30000, 60000, 120000];   // so viele Lichter insgesamt bringen je einen Tüftler
  // Was es zu kaufen gibt: Preis = base · grow^Anzahl
  const SHOP = {
    machine: { phase: 1, base: 5, grow: 1.11 },
    ads: { phase: 1, base: 40, grow: 2 },
    wind: { phase: 2, base: 400, grow: 1.15 },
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
    schule: { phase: 2, cost: 400, mul: { think: 2 } },
    faden: { phase: 2, cost: 700, mul: { lamp: 1.5 } },
    fluegel: { phase: 2, cost: 1000, after: 'faden', or: 'netz', mul: { power: 1.6 } },
    netz: { phase: 2, cost: 1000, after: 'faden', or: 'fluegel', mul: { thrift: .72 } },      // Erdkabel: Stürme richten nichts mehr an, und es geht weniger Strom verloren
    led: { phase: 2, cost: 2000, after: ['fluegel', 'netz'], or: 'trupp', mul: { thrift: .75, lamp: 1.3 } },
    trupp: { phase: 2, cost: 2000, after: ['fluegel', 'netz'], or: 'led', mul: { wire: .5, mill: .5 } },
    rakete: { phase: 2, cost: 4000, after: ['led', 'trupp'], when: S => S.lit >= LAND },
    segel: { phase: 3, cost: 700, mul: { grow: 1.25 } },
    fernrohr: { phase: 3, cost: 900, mul: { catch: 2 } },
    schwarm: { phase: 3, cost: 1500, after: 'segel', or: 'spiegel', mul: { grow: 1.3 } },
    spiegel: { phase: 3, cost: 1500, after: 'segel', or: 'schwarm', mul: { shine: 1.9 } },
    besen: { phase: 3, cost: 2200, after: ['schwarm', 'spiegel'], or: 'prisma', mul: { clear: 1 } },          // Schatten kommen nicht mehr
    prisma: { phase: 3, cost: 2200, after: ['schwarm', 'spiegel'], or: 'besen', mul: { bright: .6 } },       // Riesen und Doppelsterne billiger, Pulsare immer günstig
  };
  // ---------------------------------------------------------------- Landkarte: 360 × 250 Punkte, Felder in 5 Spalten und 3 Reihen
  const MAP = { w: 360, h: 250, cols: 5, rows: 3, near: 118 };
  // Preis je Punkt Leitung und Aufschlag je gebauter, Strom und Geld je Einwohnerstufe, Sekunden bis hell und bis dunkel
  const TUNE = { wire: 15, more: .16, unit: 14, earn: 3.4, glow: 34, fade: 22 };
  const STORM = { every: [42, 68], warn: 9, wide: 105, hit: .75, most: 5, mend: .6, guard: .16 };      // Abstand, Vorwarnung (echte Sekunden), Breite, Trefferquote, Reparatur und Sichern als Anteil am Preis
  const WISH = { gap: [14, 28], time: [45, 75], pay: ['money', 'ideas', 'wind'] };
  // Besondere Orte; mul wirkt, sobald der Ort hell ist
  const SPOTS = {
    leuchtturm: { mul: { wire: .7 } }, universitaet: { mul: { think: 1.6 } }, theater: { mul: { fare: 1.35 } },
    stausee: { power: 60 }, glashuette: { mul: { lamp: 1.6 } }, wetterwarte: { mul: { storm: .4 } },
  };
  const NUMBERS = ['total', 'stock', 'money', 'wax', 'ideas', 'clock', 'lit', 'bots', 'stars'];
  const COUNTS = ['machine', 'ads', 'wind', 'works'];

  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const finished = S => S.signs.slice(0, S.full);
  const mul = (S, what) => S.done.reduce((m, k) => m * ((IDEAS[k].mul || {})[what] || 1), 1) * (S.luck[what] || 1)
    * finished(S).reduce((m, k) => m * (SIGNS[k].now[0] === what ? SIGNS[k].now[1] : 1), 1) * S.atlas.reduce((m, k) => m * (SIGNS[k].keep[0] === what ? SIGNS[k].keep[1] : 1), 1)
    * ((S.town && TOWNS[S.town].mul[what]) || 1) * (S.phase === 2 && S.map ? S.map.places.reduce((m, p) => m * (p.spot && p.lit > .99 ? (SPOTS[p.spot].mul || {})[what] || 1 : 1), 1) : 1);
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
      kind: 'einfach', value: 1, town: '', towns: [], jobs: [], job: null, nextJob: 0, kept: 0, news: null, map: null, heaven: null };
    S.wax += kept(S, 'wax'); S.money += kept(S, 'money');
    S.nextEvent = later(S, 150, 220);
    return S;
  }
  // ---------------------------------------------------------------- Größen je Sekunde
  const waxCost = S => (10 + 4 * Math.sin(S.clock / 23)) * mul(S, 'waxprice'); // 500 Wachs; der Preis schwankt
  const makeRate = S => S.machine * mul(S, 'make') * KINDS[S.kind].make * mul(S, S.kind === 'fein' ? 'fine' : 'plain');
  const demand = S => 2 * (25 / S.price) ** 1.4 * 1.35 ** S.ads * mul(S, 'sell') * (S.kind === 'fein' ? 1 : mul(S, 'crowd'));
  const valueOf = S => KINDS[S.kind].worth * (S.kind === 'fein' ? mul(S, 'noble') : 1);     // Erlös je Kerze, gemessen am Preis einer einfachen
  // Strom: Windräder und Stausee; gebraucht wird er von allen verbundenen Orten. Reicht er nicht, geht alles langsamer.
  const power = S => S.wind * 10 * mul(S, 'power') + (S.map ? S.map.places.reduce((n, p) => n + (p.spot && p.lit > .99 && SPOTS[p.spot].power || 0), 0) : 0);
  const heads = (S, list) => [...list].reduce((n, i) => n + S.map.places[i].size, 0);
  const need = (S, on = linked(S)) => heads(S, on) * TUNE.unit * mul(S, 'thrift');
  const supply = (S, on) => Math.min(1, power(S) / Math.max(1, need(S, on)));
  const fare = S => { const on = linked(S); return [...on].reduce((n, i) => n + S.map.places[i].size * S.map.places[i].lit, 0) * TUNE.earn * mul(S, 'fare') * Math.sqrt(mul(S, 'lamp')) * supply(S, on); };
  // Lampen, die gerade je Sekunde angehen (für die Anzeige)
  function lampRate(S) { const on = linked(S), all = heads(S, S.map.places.keys()); return [...on].reduce((n, i) => n + (S.map.places[i].lit < 1 ? S.map.places[i].size : 0), 0) / all * LAND * supply(S, on) * mul(S, 'lamp') / TUNE.glow; }
  const ideaRate = S => (S.phase === 1 ? .45 * mul(S, 'muse') : 1) * minds(S) * mul(S, 'think');
  // Nester beschleunigen das Wachstum, solange sie hell sind; voll besetzt wächst nichts mehr
  const nestling = (S, i, more = 0) => (S.heaven.kind[i] === 'doppel' ? 2 : 1) * (SKYWARD.nest + SKYWARD.mate * Math.min(3, beside(S, i).reduce((n, q) => n + (S.heaven.on[q] === 1 ? 1 : more), 0)));
  const nests = S => (S.heaven && S.signs.length > S.full ? S.heaven.task.reduce((n, t, i) => n + (t === 'nest' && S.heaven.on[i] === 1 ? nestling(S, i) : 0), 0) : 0);
  const shining = (S, k) => (S.heaven ? S.heaven.kind.filter((q, i) => S.heaven.on[i] === 1 && (!k || q === k)).length : 0);
  // (die kurze Fassung hat weniger Sterne, ihre Boten lassen sich etwas mehr Zeit)
  const growRate = S => SKYWARD.grow * (S.level === 'kurz' ? .75 : 1) * mul(S, 'grow') * (1 + nests(S));
  const room = S => SKYWARD.need[Math.min(3, S.full)] * (SKYWARD.room + SKYWARD.more * (shining(S) + shining(S, 'riese'))) / Math.sqrt(mul(S, 'shine'));
  const goal = S => PARTS[Math.min(S.full, 3)], base = S => (S.full ? PARTS[S.full - 1] : 0);

  const sellRate = S => (S.stock >= 1 ? demand(S) : Math.min(demand(S), S.wax >= 1 ? makeRate(S) : 0));
  // Preis, bei dem gerade so viel gekauft wird, wie entsteht (und das Lager nach und nach leer wird). Nie unter LOW Cent: Das Wachs für
  // eine Kerze kostet schon bis zu 3, darunter macht jede Kerze Verlust.
  const LOW = 5;
  const fairPrice = S => Math.max(LOW, Math.min(200, Math.floor(S.price * (demand(S) / (makeRate(S) + S.stock / 30)) ** (1 / 1.4))));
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
      country(S, dt);
    } else {
      if (S.full >= S.signs.length) { if (!S.offer.length) offer(S); S.clock -= dt; S.ideas -= ideaRate(S) * dt; return; }     // die Boten warten auf die Wahl
      // begrenztes Wachstum, exakt gerechnet, damit auch lange Zeitsprünge stimmen
      const K = room(S), b = Math.max(1, S.bots);
      S.bots = b >= K ? b : K / (1 + (K / b - 1) * Math.exp(-growRate(S) * dt));
      heavens(S);
    }
    if (S.phase < 3 && !S.event && !S.jobs.length && S.clock >= S.nextEvent && S.total > 300) happen(S);
  }
  // ---------------------------------------------------------------- Land: Karte, Leitungen, Stürme
  // Orte in Feldern verteilt, Wege zwischen Nachbarn ohne Kreuzungen. Der Heimatort liegt in der Mitte, die besonderen Orte verstreut.
  // Führt die Leitung zu Ort i? Nie r.includes(i): An dritter Stelle steht der Zustand, der sonst als Ort 0, 1 oder 2 durchginge
  const at = (r, i) => r[0] === i || r[1] === i;
  function survey(S) {
    const { cols, rows, near } = MAP, cw = MAP.w / cols, ch = MAP.h / rows, home = cols + 1 + Math.floor(roll(S) * (cols - 2));
    for (;;) {
      const places = Array.from({ length: cols * rows }, (_, i) => ({ x: Math.round(cw * (i % cols + .5 + (roll(S) - .5) * .46)), y: Math.round(ch * (Math.floor(i / cols) + .5 + (roll(S) - .5) * .4)) + 2, size: 1, spot: '', name: 0, lit: 0 }));
      // Die Namen unter den Orten dürfen sich nicht überdecken
      if (places.some((p, i) => places.some((q, n) => n > i && Math.abs(p.x - q.x) < 56 && Math.abs(p.y - q.y) < 15))) continue;
      const others = shuffled(S, [...places.keys()].filter(i => i !== home)), names = shuffled(S, [...Array(24).keys()]);
      others.forEach((i, n) => { places[i].size = n < 3 ? 4 : n < 8 ? 2 : 1; });
      shuffled(S, others.slice(3)).slice(0, 6).forEach((i, n) => { places[i].spot = Object.keys(SPOTS)[n]; });
      places.forEach((p, i) => { p.name = names[i]; });
      Object.assign(places[home], { size: 2, lit: 1 });
      const far = (a, b) => Math.hypot(places[a].x - places[b].x, places[a].y - places[b].y), all = [], roads = [];
      for (let a = 0; a < places.length; a++) for (let b = a + 1; b < places.length; b++) if (far(a, b) <= near) all.push([a, b]);
      const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
      const cross = ([a, b], [c, d]) => ![a, b].includes(c) && ![a, b].includes(d) && side(places[a], places[b], places[c]) !== side(places[a], places[b], places[d]) && side(places[c], places[d], places[a]) !== side(places[c], places[d], places[b]);
      for (const e of all.sort((p, q) => far(...p) - far(...q))) if (!roads.some(r => cross(r, e)) && [0, 1].every(k => roads.filter(r => at(r, e[k])).length < 5)) roads.push([...e, 0]);
      const map = { home, places, roads, storm: later(S, ...STORM.every), zone: -1, safe: 0, free: 0, wish: null, nextWish: S.clock + 25 };
      // Alles muss erreichbar sein, und fast jeder Ort soll auch auf einem zweiten Weg zu erreichen sein
      if (linked({ map }, () => true).size === places.length && places.filter((_, i) => roads.filter(r => at(r, i)).length < 2).length < 2 && roads.filter(r => at(r, home)).length > 2) return map;
    }
  }
  // Orte, die über heile Leitungen mit dem Heimatort verbunden sind
  function linked(S, good = r => r[2] === 1) {
    const { home, roads } = S.map, on = new Set([home]), todo = [home];
    while (todo.length) { const i = todo.pop(); for (const r of roads) if (good(r) && (r[0] === i || r[1] === i)) { const n = r[0] === i ? r[1] : r[0]; if (!on.has(n)) { on.add(n); todo.push(n); } } }
    return on;
  }
  const span = (S, r) => { const [a, b] = [S.map.places[r[0]], S.map.places[r[1]]]; return Math.hypot(a.x - b.x, a.y - b.y); };
  // Neue Leitung (jede weitere etwas teurer) oder Reparatur
  function roadCost(S, k) {
    const r = S.map.roads[k], built = S.map.roads.filter(q => q[2]).length;
    return (r[2] === 2 ? STORM.mend * TUNE.wire * span(S, r) : S.map.free ? 0 : TUNE.wire * span(S, r) * (1 + TUNE.more * built)) * mul(S, 'wire');
  }
  const canWire = (S, k) => S.phase === 2 && playing(S) && !!S.map.roads[k] && S.map.roads[k][2] !== 1 && S.map.roads[k].slice(0, 2).some(i => linked(S).has(i));
  function wire(S, k) {
    if (!canWire(S, k) || S.money < roadCost(S, k)) return false;
    const r = S.map.roads[k];
    S.money -= roadCost(S, k);
    if (!r[2]) S.map.free = 0;
    r[2] = 1;
    return true;
  }
  const middle = (S, r) => (S.map.places[r[0]].x + S.map.places[r[1]].x) / 2;
  const inStorm = (S, r) => S.map.zone >= 0 && Math.abs(middle(S, r) - S.map.zone) < STORM.wide / 2;
  // Leitungen, die der aufziehende Sturm treffen könnte, und was es kostet, sie zu sichern
  const atRisk = S => S.map.roads.filter(r => r[2] === 1 && inStorm(S, r));
  const guardCost = S => atRisk(S).reduce((n, r) => n + STORM.guard * TUNE.wire * span(S, r), 0) * mul(S, 'wire');
  const canGuard = S => S.phase === 2 && playing(S) && S.map.zone >= 0 && !S.map.safe && atRisk(S).length > 0;
  function guard(S) { if (!canGuard(S) || S.money < guardCost(S)) return false; S.money -= guardCost(S); S.map.safe = 1; return true; }
  // Bitte eines Ortes: Anschluss bis zur Frist. Sind alle verbunden, möchte einer mit nur einer Leitung eine zweite.
  const lines = (S, i) => S.map.roads.filter(r => r[2] === 1 && at(r, i)).length;
  const granted = (S, w) => (w.two ? lines(S, w.place) > 1 : linked(S).has(w.place));
  function ask(S) {
    const M = S.map, on = linked(S), all = [...M.places.keys()], step1 = all.filter(i => !on.has(i) && M.roads.some(r => at(r, i) && (on.has(r[0]) || on.has(r[1]))));
    const two = !step1.length, list = two ? all.filter(i => i !== M.home && lines(S, i) === 1 && M.roads.some(r => !r[2] && at(r, i))) : step1;
    if (!list.length) { M.nextWish = later(S, ...WISH.gap); return; }
    const place = list[Math.floor(roll(S) * list.length)], sec = Math.round(WISH.time[0] + roll(S) * (WISH.time[1] - WISH.time[0]));
    M.wish = { place, two: two ? 1 : 0, pay: WISH.pay[Math.floor(roll(S) * 3)], until: S.clock + sec, time: sec };
  }
  function thanks(S, w) {
    const rough = TUNE.wire * 75 * (1 + TUNE.more * S.map.roads.filter(r => r[2]).length) * mul(S, 'wire');
    return { money: Math.round(rough * .8), ideas: Math.ceil(60 + 25 * mul(S, 'think') * minds(S) / 2), wind: 1 }[w.pay];
  }
  function country(S, dt) {
    const M = S.map, on = linked(S), part = supply(S, on), all = heads(S, M.places.keys()), glow = dt * part * mul(S, 'lamp') / TUNE.glow;
    S.money += fare(S) * dt;
    M.places.forEach((p, i) => { p.lit = on.has(i) ? Math.min(1, p.lit + glow) : Math.max(0, p.lit - dt / TUNE.fade); });
    const lit = M.places.every(p => p.lit === 1) ? LAND : LAND * M.places.reduce((n, p) => n + p.size * p.lit, 0) / all;
    S.total += Math.max(0, lit - S.lit); S.lit = lit;
    if (M.wish && (granted(S, M.wish) || S.clock >= M.wish.until)) {
      const w = M.wish, done = granted(S, w), n = thanks(S, w);
      if (done) { S[w.pay] += n; S.kept++; }
      M.wish = null; M.nextWish = later(S, ...WISH.gap); S.news = { wish: w.place, done, what: w.pay, n };
    } else if (!M.wish && S.clock >= M.nextWish) ask(S);
    if (has(S, 'netz')) { M.zone = -1; return; }
    if (M.zone < 0 && S.clock >= M.storm - real(S, STORM.warn)) M.zone = Math.round(40 + roll(S) * (MAP.w - 80));
    if (M.zone >= 0 && S.clock >= M.storm) {
      let n = 0;
      if (!M.safe) for (const k of shuffled(S, [...M.roads.keys()])) if (n < STORM.most && M.roads[k][2] === 1 && inStorm(S, M.roads[k]) && roll(S) < STORM.hit * mul(S, 'storm')) { M.roads[k][2] = 2; n++; }
      S.news = { storm: n, safe: M.safe }; M.zone = -1; M.safe = 0; M.storm = later(S, ...STORM.every);
    }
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
    S.signs.push(k); S.offer = []; S.heaven = chartSky(S, k);
    return true;
  }
  // Sternschnuppe antippen: neue Boten. Dunkelwolke vertreiben: kostet Boten, außer mit dem richtigen Helfer.
  const catchGain = S => CATCH * mul(S, 'catch');
  const falling = S => S.phase === 3 && S.meteor > S.clock;
  function catchStar(S) {
    if (!playing(S) || !falling(S)) return false;
    S.bots += room(S) * catchGain(S); S.meteor = 0;
    if (S.heaven && S.heaven.wish && S.heaven.wish.what === 'schnuppe') grant(S);
    return true;
  }

  // ---------------------------------------------------------------- Himmel: Sternbild Stern für Stern
  // Zum Anzünden bekommen lange Linien in der Mitte noch einen Stern: Die Punkte der Zeichnung behalten ihre Nummern, die neuen folgen dahinter. In der kurzen Fassung bleibt es bei der Zeichnung
  const LONGEST = 27, drawn = {};
  function shape(S, k = figure(S)) {
    const id = k + (S.level === 'kurz' ? '-' : ''); if (drawn[id]) return drawn[id];
    const pts = FIGURES[k][0].map(p => p.slice()), links = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const l of FIGURES[k][1].split(' ')) {
      const [a, b] = [+l[0], +l[1]], mid = [Math.round((pts[a][0] + pts[b][0]) / 2), Math.round((pts[a][1] + pts[b][1]) / 2)];
      if (S.level !== 'kurz' && far(pts[a], pts[b]) >= LONGEST && pts.every(p => far(p, mid) > 13)) { links.push([a, pts.length], [pts.length, b]); pts.push(mid); } else links.push([a, b]);
    }
    return drawn[id] = { pts, links };
  }
  const linksOf = (S, k) => shape(S, k).links, pointsOf = (S, k) => shape(S, k).pts;
  function chartSky(S, k) {
    const n = pointsOf(S, k).length, order = shuffled(S, [...Array(n).keys()]), kind = new Array(n).fill('stern');
    ['doppel', 'riese', 'pulsar', 'nebel', 'pulsar', 'doppel', 'riese', 'nebel'].slice(0, Math.floor(n * .62)).forEach((o, i) => { kind[order[i]] = o; });
    const old = S.heaven;
    S.nextCloud = later(S, real(S, 14), real(S, 22)); if (!S.nextMeteor) S.nextMeteor = later(S, real(S, 6), real(S, 10));
    return { kind, on: new Array(n).fill(0), task: new Array(n).fill(''), beat: Math.round(roll(S) * 100), shade: null, shield: old ? old.shield : 0, wish: null, nextWish: later(S, real(S, 9), real(S, 13)), front: null, nextFront: later(S, ...FRONT.first.map(q => real(S, q))), burst: 0 };
  }
  const figure = S => S.signs[S.full];
  const beside = (S, i) => linksOf(S).filter(l => l.includes(i)).map(l => (l[0] === i ? l[1] : l[0]));
  // Alle Sterne, die über Linien zusammenhängen. Manche Bilder haben lose Teile (die Augen der Eule), die fängt man eigens an.
  function part(S, i) { const seen = [i]; for (let k = 0; k < seen.length; k++) for (const n of beside(S, seen[k])) if (!seen.includes(n)) seen.push(n); return seen; }
  const lightable = (S, i) => { const H = S.heaven; return S.phase === 3 && playing(S) && !!H && !!H.kind[i] && H.on[i] !== 1 && (beside(S, i).some(n => H.on[n] === 1) || !part(S, i).some(n => H.on[n] === 1)); };
  // Schwankung der Pulsare: 0,35 bis 2,25; mit Prismen immer am günstigsten
  const beatOf = (S, i) => (mul(S, 'bright') < 1 ? .35 : 1.3 + .95 * Math.sin((S.clock / SKYWARD.beat + S.heaven.beat / 100 + i * .37) * 2 * Math.PI));
  // Wohin Linse und Wache eines Sterns reichen: zu den Nachbarn, beim Riesen auch zu deren Nachbarn
  function reach(S, i) { const near = beside(S, i); return S.heaven.kind[i] === 'riese' ? [...new Set([...near, ...near.flatMap(n => beside(S, n))])].filter(n => n !== i) : near; }
  const doing = (S, what) => [...S.heaven.on.keys()].filter(i => S.heaven.on[i] === 1 && S.heaven.task[i] === what);
  const lenses = (S, i) => Math.min(2, doing(S, 'linse').filter(n => reach(S, n).includes(i)).length);
  const safe = (S, i) => doing(S, 'wache').some(n => n === i || reach(S, n).includes(i));
  const tasks = S => Object.keys(TASKS).filter(t => S.full >= TASKS[t].from);
  function starCost(S, i) {
    const H = S.heaven, k = H.kind[i];
    // Nie mehr, als in die Rakete passt – sonst bliebe man stecken
    return Math.min(room(S) * .9, SKYWARD.need[Math.min(3, S.full)] * ORBS[k] * (k === 'pulsar' ? beatOf(S, i) : 1) * (k === 'riese' || k === 'doppel' ? mul(S, 'bright') : 1) * SKYWARD.lens ** lenses(S, i) * (H.on[i] === 2 ? SKYWARD.again : 1) / mul(S, 'shine'));
  }
  // Anzünden und gleich einteilen
  function light(S, i, task = 'nest') {
    if (!lightable(S, i) || !tasks(S).includes(task) || S.bots < starCost(S, i) + 1) return false;
    const H = S.heaven, first = !H.on[i];
    S.bots -= starCost(S, i); H.on[i] = 1; H.task[i] = task;
    if (first && H.kind[i] === 'nebel') {
      const what = ['boten', 'ideen', 'schild', 'boten', 'schatten'][Math.floor(roll(S) * (S.full < DUSK ? 4 : 5))];
      if (what === 'boten') S.bots += room(S) * .5; else if (what === 'ideen') S.ideas += 400; else if (what === 'schild') H.shield++; else S.nextCloud = Math.min(S.nextCloud, S.clock + real(S, 2));
      S.news = { nebula: what };
    }
    heavens(S);
    return true;
  }
  // Einem hellen Stern eine andere Aufgabe geben
  const swapCost = S => room(S) * SKYWARD.swap;
  function assign(S, i, task) {
    const H = S.heaven; if (S.phase !== 3 || !playing(S) || !H || H.on[i] !== 1 || H.task[i] === task || !tasks(S).includes(task) || S.bots < swapCost(S) + 1) return false;
    S.bots -= swapCost(S); H.task[i] = task; heavens(S);
    return true;
  }
  // Schatten vertreiben oder den Himmel gegen die Finsternis abschirmen: kostet Boten, oder ein Schild wehrt ab
  const calm = S => has(S, 'besen') || finished(S).includes('muehle');
  const shadeCost = S => room(S) * (S.heaven && S.heaven.front ? SKYWARD.front * (calm(S) ? .5 : 1) : SKYWARD.shade);
  function repel(S) {
    const H = S.heaven; if (S.phase !== 3 || !playing(S) || !H || (!H.shade && !H.front) || (!H.shield && S.bots < shadeCost(S) + 1)) return false;
    if (H.shield) H.shield--; else S.bots -= shadeCost(S);
    if (H.front) H.front = null; else H.shade = null;
    return true;
  }
  // Helle Sterne im Streifen der Finsternis, die keine Wache schützt
  const inFront = (S, i) => { const f = S.heaven.front, x = pointsOf(S)[i][0]; return !!f && x >= f.x && x <= f.x + FRONT.wide; };
  const darkened = S => (S.heaven && S.heaven.front ? [...S.heaven.on.keys()].filter(i => S.heaven.on[i] === 1 && inFront(S, i) && !safe(S, i)) : []);
  function fade(S, i) { S.heaven.on[i] = 2; S.heaven.task[i] = ''; }

  // ---- Wünsche von der Erde
  function hope(S) {
    const H = S.heaven, all = [...H.on.keys()], can = all.filter(i => lightable(S, i)), next = can.filter(i => H.on.includes(1)), left = all.filter(i => H.on[i] !== 1).length, w = { what: '', n: 0, name: Math.floor(roll(S) * 24), pay: HOPE.pay[Math.floor(roll(S) * (S.full < DUSK ? 2 : 3))], until: 0, time: 0 };
    const kinds = [...(next.length > 1 ? ['stern', 'stern'] : []), ...(left > 1 ? tasks(S) : []), ...(S.bots < room(S) * .5 ? ['boten'] : []), 'schnuppe']; w.what = kinds[Math.floor(roll(S) * kinds.length)];
    if (w.what === 'stern') w.n = next[Math.floor(roll(S) * next.length)]; else if (TASKS[w.what]) w.n = doing(S, w.what).length + 1; else if (w.what === 'boten') w.n = Math.ceil(room(S) * .78); else S.nextMeteor = Math.min(S.nextMeteor, later(S, real(S, 5), real(S, 14)));
    w.time = Math.round(HOPE.time[0] + roll(S) * (HOPE.time[1] - HOPE.time[0])); w.until = S.clock + real(S, w.time); H.wish = w;
  }
  const fulfilled = S => { const w = S.heaven.wish; return !!w && (w.what === 'stern' ? S.heaven.on[w.n] === 1 : TASKS[w.what] ? doing(S, w.what).length >= w.n : w.what === 'boten' && S.bots >= w.n); };
  const hopePay = (S, pay) => (pay === 'boten' ? room(S) * HOPE.boten : pay === 'ideen' ? HOPE.ideen : 1);
  function grant(S) {
    const H = S.heaven, pay = H.wish.pay, n = hopePay(S, pay); if (pay === 'boten') S.bots += n; else if (pay === 'ideen') S.ideas += n; else H.shield++;
    H.wish = null; H.nextWish = later(S, ...HOPE.gap.map(q => real(S, q))); S.kept++; S.news = { hope: pay, n };
  }
  function heavens(S) {
    const H = S.heaven; if (!H) return;
    if (fulfilled(S)) grant(S);
    const weigh = i => ORBS[H.kind[i]], all = H.kind.reduce((n, _, i) => n + weigh(i), 0), lit = H.kind.reduce((n, _, i) => n + (H.on[i] === 1 ? weigh(i) : 0), 0);
    const stars = lit === all || H.on.every(o => o === 1) ? goal(S) : base(S) + (goal(S) - base(S)) * lit / all;
    S.total += Math.max(0, stars - S.stars); S.stars = stars;
    if (H.on.every(o => o === 1)) { S.full++; S.meteor = 0; H.shade = null; if (S.full === PARTS.length) { S.status = 'gewonnen'; S.heaven = null; } else offer(S); return; }
    if (S.clock >= S.nextMeteor) { S.meteor = S.clock + real(S, 8); H.burst = H.burst ? H.burst - 1 : S.full === SHOWER ? 2 : 0; S.nextMeteor = H.burst ? S.clock + real(S, 8.5) : later(S, ...(S.full ? [15, 26] : [11, 18]).map(q => real(S, q))); }
    if (H.wish && S.clock >= H.wish.until) { H.wish = null; H.nextWish = later(S, ...HOPE.gap.map(q => real(S, q))); }
    if (!H.wish && S.clock >= H.nextWish) hope(S);
    if (H.shade && S.clock >= H.shade.until) { const i = H.shade.star; fade(S, i); H.shade = null; S.news = { faded: i }; heavens(S); return; }
    if (H.front && S.clock >= H.front.until) { const out = shuffled(S, darkened(S)).slice(0, FRONT.most); out.forEach(i => fade(S, i)); H.front = null; S.news = { eclipse: out.length }; heavens(S); return; }
    if (S.full >= ECLIPSE && !H.front && S.clock >= H.nextFront) { const on = [...H.on.keys()].filter(i => H.on[i] === 1), at = on.length ? pointsOf(S)[on[Math.floor(roll(S) * on.length)]][0] : 50; H.shade = null; H.front = { x: Math.round(Math.max(0, Math.min(100 - FRONT.wide, at - roll(S) * FRONT.wide))), until: S.clock + real(S, FRONT.warn) }; H.nextFront = later(S, ...FRONT.every.map(q => real(S, q))); S.nextCloud = Math.max(S.nextCloud, H.front.until + real(S, 6)); }
    if (calm(S) || S.full < DUSK) { H.shade = null; return; }
    if (H.shade && safe(S, H.shade.star)) H.shade = null;
    const bright = [...H.on.keys()].filter(i => H.on[i] === 1 && !safe(S, i));
    if (!H.shade && !H.front && S.clock >= S.nextCloud && bright.length && H.on.filter(o => o === 1).length > 1) { H.shade = { star: bright[Math.floor(roll(S) * bright.length)], until: S.clock + real(S, SKYWARD.wait) }; S.nextCloud = later(S, ...SKYWARD.every.map(s => real(S, s))); }
  }
  // Wie viel eine Aufgabe an diesem Stern bringt, grob in Preisen gewöhnlicher Sterne. Nester lohnen sich früh, Linsen neben teuren dunklen Sternen, Wachen neben vielen hellen
  function taskWorth(S, i, t) {
    const H = S.heaven, need = SKYWARD.need[Math.min(3, S.full)] / mul(S, 'shine'), dark = [...H.on.keys()].filter(n => H.on[n] !== 1 && n !== i), price = n => ORBS[H.kind[n]] * (H.kind[n] === 'pulsar' ? .7 : 1), w = H.wish, wish = w && w.what === t && H.task[i] !== t ? .5 : 0;
    if (t === 'nest') return .62 * nestling(S, i, .4) / (1 + .5 * nests(S)) * dark.reduce((n, d) => n + price(d), 0) + wish;
    if (t === 'linse') return dark.filter(n => reach(S, i).includes(n)).reduce((n, d) => n + price(d) * (1 - SKYWARD.lens) * SKYWARD.lens ** lenses(S, d) * (lenses(S, d) > 1 ? 0 : 1), 0) + wish;
    return (S.full < DUSK || (calm(S) && S.full < ECLIPSE) ? 0 : (S.full >= ECLIPSE ? .3 : .22) * [i, ...reach(S, i)].filter(n => !safe(S, n)).length * Math.min(1, dark.length / 3)) + wish;
  }
  const bestTask = (S, i) => tasks(S).reduce((a, b) => (taskWorth(S, i, b) > taskWorth(S, i, a) ? b : a));
  // Lohnt es sich, einen hellen Stern umzuteilen? Meist eine Linse, die keinen dunklen Nachbarn mehr hat. star -1: nein
  function nextSwap(S) {
    const H = S.heaven, none = { star: -1, task: '', gain: 0 }; if (!H || S.bots < swapCost(S) + 1 || H.on.filter(o => o !== 1).length < 3) return none;
    const price = room(S) * SKYWARD.swap / (SKYWARD.need[Math.min(3, S.full)] / mul(S, 'shine'));
    return [...H.on.keys()].filter(i => H.on[i] === 1).map(star => { const now = H.task[star]; H.task[star] = ''; const task = bestTask(S, star), gain = taskWorth(S, star, task) - taskWorth(S, star, now) - price * 5; H.task[star] = now; return { star, task, gain }; }).reduce((a, b) => (b.gain > a.gain && b.task !== H.task[b.star] ? b : a), none);
  }
  // Der nächste Stern, seine beste Aufgabe und wie viele Boten man dafür abwarten sollte: Wer alles ausgibt, fängt fast bei null an, wer voll ist,
  // verschenkt Wachstum. Pulsare nur, wenn sie gerade günstig sind.
  function nextStar(S) {
    const H = S.heaven, none = { star: -1, task: '', bots: 0 }; if (!H) return none;
    const K = room(S), all = [...H.kind.keys()].filter(i => lightable(S, i) && starCost(S, i) < K * .97);
    if (!all.length) return none;
    const worth = i => (1 + (H.kind[i] === 'nebel' ? .35 : 0) + (H.wish && H.wish.what === 'stern' && H.wish.n === i ? .7 : 0) + taskWorth(S, i, bestTask(S, i))) / starCost(S, i) * (H.kind[i] === 'pulsar' && beatOf(S, i) > .8 && all.length > 1 ? .3 : 1);
    const star = all.reduce((a, b) => (worth(b) > worth(a) ? b : a)), c = starCost(S, star), last = H.on.filter(o => o !== 1).length === 1;
    const wait = last ? c + 1 : Math.max(c + 1, Math.min(c + K * .2, K * .85));
    return { star, task: bestTask(S, star), bots: S.bots >= wait ? 0 : wait };
  }

  // ---------------------------------------------------------------- Begebenheiten: je zwei Möglichkeiten, keine ruiniert die Partie
  const income = S => (S.phase === 1 ? Math.min(makeRate(S), demand(S)) * S.price / 100 * valueOf(S) : fare(S));
  const lucky = (S, what, by) => { S.luck[what] = (S.luck[what] || 1) * by; };
  // Größen, passend zum Stand der Partie – die Oberfläche zeigt sie auf den Knöpfen
  const worth = S => ({
    money: Math.max(10, income(S) * 45), little: Math.max(5, income(S) * 18), wax: Math.ceil(300 + makeRate(S) * 60),
    ideas: Math.ceil(Math.max(12, .5 * Math.min(1200, ...open(S).map(k => ideaCost(S, k))))), machines: Math.max(1, Math.round(S.machine * .1)),
    wind: Math.max(1, Math.round(S.wind * .12)),
  });
  const EVENTS = {
    haendler: { phase: 1, run: [(S, w) => { S.wax += w.wax; }, (S, w) => { S.money += w.money; }] },
    fest: { phase: 1, run: [S => { S.stock = Math.floor(S.stock / 2); lucky(S, 'sell', 1.2); }, (S, w) => { S.money += w.money; }] },
    idee: { phase: 1, run: [(S, w) => { if (roll(S) < .55) { S.ideas += 2 * w.ideas; return 'gut'; } return 'schlecht'; }, (S, w) => { S.ideas += Math.ceil(w.ideas * .7); }] },
    gewitter: { phase: 1, run: [(S, w) => { S.money += w.money; }, S => { lucky(S, 'sell', 1.15); }] },
    lehrling: { phase: 1, run: [(S, w) => { S.machine += w.machines; }, S => { lucky(S, 'think', 1.15); }] },
    sturm: { phase: 2, run: [(S, w) => { if (roll(S) < .6) { S.money += 1.8 * w.money; return 'gut'; } S.wind = Math.max(1, S.wind - Math.ceil(S.wind * .06)); return 'schlecht'; }, (S, w) => { S.money += w.little; }] },
    fabrik: { phase: 2, run: [S => { lucky(S, 'lamp', 1.15); }, (S, w) => { S.wind += w.wind; }] },
    lichterfest: { phase: 2, run: [S => { S.map.free = 1; }, (S, w) => { S.money += w.money; }] },
    professorin: { phase: 2, run: [S => { lucky(S, 'think', 1.25); }, (S, w) => { S.ideas += w.ideas; }] },
    ingenieur: { phase: 2, run: [S => { lucky(S, 'power', 1.2); }, S => { lucky(S, 'lamp', 1.12); }] },
  };
  function happen(S) {
    const all = Object.keys(EVENTS).filter(k => EVENTS[k].phase === S.phase && k !== S.past && (S.phase === 1 ? minds(S) > 0 || !['idee', 'lehrling'].includes(k) : S.wind > 0));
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
  const cost = (S, what) => SHOP[what].base * SHOP[what].grow ** S[what] * (what === 'wind' ? mul(S, 'mill') : 1);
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
    for (; n < 10; n++) { const c = cost({ ...S, [what]: S[what] + n }, what); if (n >= 2 && sum + c > S.money) break; sum += c; }
    return { n, sum };
  }

  // Erfindungen, die gerade zur Wahl stehen
  const open = S => Object.keys(IDEAS).filter(k => { const d = IDEAS[k]; return d.phase === S.phase && !has(S, k) && !(d.or && has(S, d.or)) && (!d.after || [].concat(d.after).some(a => has(S, a))); });
  const ideaCost = (S, k) => Math.round(IDEAS[k].cost * mul(S, 'cheap'));
  const ready = (S, k) => playing(S) && open(S).includes(k) && S.ideas >= ideaCost(S, k) && (!IDEAS[k].when || IDEAS[k].when(S));
  function invent(S, k) {
    if (!ready(S, k)) return false;
    S.ideas -= ideaCost(S, k); S.done.push(k);
    if (k === 'strom') { S.phase = 2; S.money = 1500 + Math.min(1500, S.money); S.stock = 0; S.map = survey(S); S.event = ''; S.job = null; S.jobs = []; S.towns = []; S.nextEvent = later(S, 120, 180); }
    if (k === 'rakete') { S.phase = 3; S.map = null; S.bots = 10 + kept(S, 'bots'); S.event = ''; offer(S); }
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
  // Die beste nächste Leitung: erst flicken, was Orte abschneidet; dann der Ort, der am schnellsten sein Geld (oder seinen Vorteil) wert ist
  const LIKE = { leuchtturm: 5, stausee: 5, theater: 5, universitaet: 3, glashuette: 4, wetterwarte: 1 };
  function nextRoad(S) {
    const on = linked(S), M = S.map, any = [...M.roads.keys()].filter(k => canWire(S, k)), out = k => M.roads[k].slice(0, 2).filter(i => !on.has(i));
    const best = (list, score) => list.reduce((b, k) => { const v = score(k); return !b || v > b[1] ? [k, v] : b; }, null);
    const mend = best(any.filter(k => M.roads[k][2] === 2 && out(k).length), k => 1 / roadCost(S, k)), fresh = best(any.filter(k => !M.roads[k][2] && out(k).length), k => { const p = M.places[out(k)[0]]; return (p.size + (LIKE[p.spot] || 0) + (M.wish && M.wish.place === out(k)[0] ? 3 : 0)) / Math.max(1, roadCost(S, k)); });
    return mend ? mend[0] : fresh ? fresh[0] : -1;
  }
  // Der nächste sinnvolle Schritt: { id, target, have, want } – target ist der Knopf dazu, have/want der Fortschritt dahin.
  // Wer nur diesen Hinweisen folgt, spielt das Spiel zu Ende (Test).
  function advice(S) {
    const tip = (id, target, have = 1, want = 1) => (want > 0 ? { id, target, have: Math.min(have, want), want } : { id, target, have: 1, want: 1 });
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
    else if (ripe) return IDEAS[ripe].or ? tip('scheideweg', 'fork') : tip('erfinden', ripe);
    if (S.event) return tip('begebenheit', 'event');
    const next = open(S).sort((a, b) => IDEAS[a].cost - IDEAS[b].cost)[0];
    if (S.phase === 2) {
      const k = S.lit < LAND ? nextRoad(S) : -1, broken = k >= 0 && S.map.roads[k][2] === 2, more = k >= 0 && !broken ? heads(S, S.map.roads[k].slice(0, 2).filter(i => !linked(S).has(i))) * TUNE.unit * mul(S, 'thrift') : 0;
      if (!S.wind) return save('windrad1', 'wind');
      if (canGuard(S) && atRisk(S).some(r => linked(S, q => q[2] === 1 && q !== r).size < linked(S).size)) return tip('sichern', 'guard', S.money, guardCost(S));
      if (broken) return tip('flicken', 'road', S.money, roadCost(S, k));
      if (power(S) < need(S) + more * .5) return save('windrad', 'wind');
      if (k >= 0) return tip(more ? 'leitung' : 'zweite', 'road', S.money, roadCost(S, k));
      if (S.lit < LAND) return tip('hell', null, S.lit, LAND);
    }
    if (S.phase === 3 && S.status !== 'gewonnen') {
      if (S.offer.length) return tip('sternbild', 'sign');
      if (falling(S)) return tip('schnuppe', 'meteor');
      const H = S.heaven, n = nextStar(S);
      if (H.front && darkened(S).length && (H.shield || darkened(S).length > 1)) return tip('finsternis', 'shade', H.shield ? 1 : S.bots, H.shield ? 1 : shadeCost(S) + 1);
      if (H.shade && (H.shield || starCost(S, H.shade.star) * SKYWARD.again > shadeCost(S) * .5)) return tip('schatten', 'shade', H.shield ? 1 : S.bots, H.shield ? 1 : shadeCost(S) + 1);
      if (nextSwap(S).star >= 0) return tip('umteilen', 'task', S.bots, swapCost(S) + 1);
      return n.star < 0 ? tip('warten', null, S.stars - base(S), goal(S) - base(S)) : n.bots ? tip('sparen', null, S.bots, n.bots) : tip('stern', 'star', S.bots, starCost(S, n.star) + 1);
    }
    if (next === 'strom' && S.total < 1e5) return tip('strom', null, S.total, 1e5);
    return tip('sammeln', next, S.ideas, next ? ideaCost(S, next) : 1);
  }

  // In älteren Partien kann ein Ort um eine zweite Leitung bitten, zu dem gar keine zweite Strecke führt: Solche Bitten verfallen beim Laden
  const possible = M => !M.wish.two || M.roads.filter(r => at(r, M.wish.place)).length > 1;
  function mapOk(M) {
    const n = MAP.cols * MAP.rows, num = v => Number.isFinite(v) && v >= 0 && v < 1e9;
    if (typeof M !== 'object' || !isInt(M.home, 0, n - 1) || !num(M.storm) || !isInt(M.zone, -1, MAP.w) || !isInt(M.free, 0, 1) || !isInt(M.safe, 0, 1) || !num(M.nextWish) || (M.wish !== null && !(M.wish && isInt(M.wish.place, 0, n - 1) && isInt(M.wish.two, 0, 1) && WISH.pay.includes(M.wish.pay) && num(M.wish.until) && isInt(M.wish.time, 1, 1e4))) || !Array.isArray(M.places) || M.places.length !== n || !Array.isArray(M.roads) || M.roads.length > 60) return false;
    if (!M.places.every(p => p && isInt(p.x, 0, MAP.w) && isInt(p.y, 0, MAP.h + 9) && isInt(p.size, 1, 4) && isInt(p.name, 0, 23) && Number.isFinite(p.lit) && p.lit >= 0 && p.lit <= 1 && (p.spot === '' || Object.hasOwn(SPOTS, p.spot)))) return false;
    return M.roads.every(r => intList(r, 3, 0, n - 1) && r[0] !== r[1] && r[2] <= 2) && linked({ map: M }, () => true).size === n;
  }
  function heavenOk(r) {
    const H = r.heaven, n = pointsOf(r).length;
    return !!H && Array.isArray(H.kind) && H.kind.length === n && H.kind.every(k => Object.hasOwn(ORBS, k)) && intList(H.on, n, 0, 2) && isInt(H.beat, 0, 100) && isInt(H.shield, 0, 99)
      && (H.shade === null || (!!H.shade && isInt(H.shade.star, 0, n - 1) && Number.isFinite(H.shade.until)))
      && Array.isArray(H.task) && H.task.length === n && H.task.every((t, i) => (H.on[i] === 1 ? Object.hasOwn(TASKS, t) : t === '')) && Number.isFinite(H.nextWish) && Number.isFinite(H.nextFront) && isInt(H.burst, 0, 2)
      && (H.front === null || (!!H.front && isInt(H.front.x, 0, 100) && Number.isFinite(H.front.until)))
      && (H.wish === null || (!!H.wish && (Object.hasOwn(TASKS, H.wish.what) || ['stern', 'boten', 'schnuppe'].includes(H.wish.what)) && isInt(H.wish.n, 0, H.wish.what === 'stern' ? n - 1 : 1e9) && isInt(H.wish.name, 0, 23) && HOPE.pay.includes(H.wish.pay) && Number.isFinite(H.wish.until) && isInt(H.wish.time, 1, 1e4)));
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
    if (!r.done.every(k => typeof k === 'string' && Object.hasOwn(IDEAS, k) && IDEAS[k].phase <= r.phase && (IDEAS[k].phase < 3 || !IDEAS[k].after || [].concat(IDEAS[k].after).some(q => r.done.includes(q))))) return null;
    if (r.phase !== 1 + r.done.includes('strom') + r.done.includes('rakete') || (r.phase === 3 && r.bots < 1)) return null;
    if (!signList(r.atlas) || !signList(r.signs) || !signList(r.offer) || r.offer.length > 2 || r.offer.some(k => r.signs.includes(k)) || !isInt(r.full, 0, 4) || !isInt(r.signs.length, r.full, Math.min(4, r.full + 1))) return null;
    if ((r.phase < 3 && r.signs.length + r.offer.length) || (r.full === 4) !== (r.status === 'gewonnen') || !isInt(r.rng, -(2 ** 31), 2 ** 31)) return null;
    if (!r.luck || typeof r.luck !== 'object' || !Object.entries(r.luck).every(([k, v]) => ['sell', 'think', 'power', 'lamp'].includes(k) && Number.isFinite(v) && v >= 1 && v < 1e3)) return null;
    if (![r.event, r.past].every(k => k === '' || (typeof k === 'string' && Object.hasOwn(EVENTS, k))) || (r.event && EVENTS[r.event].phase !== r.phase)) return null;
    // Bis 0.7 gab es keine Karte: Eine angefangene Partie bekommt eine, auf der schon so viele Orte leuchten, wie es dem Stand entspricht
    if (r.map === undefined) {
      r.map = null;
      if (r.phase === 2) {
        const T = { ...r, luck: {}, done: [], atlas: [], town: '' }, M = r.map = survey(T);
        r.rng = T.rng; T.map = M;
        r.wind = Math.min(r.wind, 12); r.money = Math.min(r.money, 6000);
        for (let share = 0; share < r.lit / LAND * .98;) { const k = nextRoad({ ...T, money: 1e9, status: 'laeuft' }); if (k < 0) break; M.roads[k][2] = 1; linked(T).forEach(i => { M.places[i].lit = 1; }); share = heads(T, linked(T)) / heads(T, M.places.keys()); }
      }
    }
    // Ebenso der Himmel: so viele Sterne des laufenden Bilds sind an, wie es dem Stand entspricht
    if (r.heaven === undefined) {
      r.heaven = null;
      if (r.phase === 3 && r.signs.length > r.full && r.full < 4) {
        const T = { ...r, done: [], atlas: [], luck: {}, town: '', status: 'laeuft' }, H = r.heaven = T.heaven = chartSky(T, r.signs[r.full]), part = (r.stars - base(r)) / (goal(r) - base(r));
        r.rng = T.rng; r.nextCloud = T.nextCloud; r.nextMeteor = T.nextMeteor; r.bots = Math.max(5, Math.min(r.bots, SKYWARD.need[r.full]));
        for (let n = Math.min(H.on.length - 1, Math.floor(part * H.on.length)); n > 0; n--) { const i = [...H.on.keys()].find(q => lightable(T, q)); H.on[i] = 1; H.task[i] = 'nest'; }
        heavens(Object.assign(T, { nextCloud: 1e29, nextMeteor: 1e29 })); r.stars = T.stars;
      }
    }
    // Bis 0.8.0 hatten Sterne noch keine Aufgaben: Doppelsterne halfen beim Wachsen, Riesen machten Nachbarn billiger
    // Neue Sterne auf den Linien leuchten, wenn beide Enden schon leuchteten
    if (r.heaven && r.heaven.task === undefined && r.signs[r.full] && Array.isArray(r.heaven.kind) && Array.isArray(r.heaven.on) && r.heaven.on.length === FIGURES[r.signs[r.full]][0].length) {
      const k = r.signs[r.full], on = r.heaven.on.slice(), kind = r.heaven.kind.slice();
      for (let i = on.length; i < pointsOf(r, k).length; i++) { kind.push('stern'); on.push(linksOf(r, k).filter(l => l.includes(i)).every(l => on[l[0] === i ? l[1] : l[0]] === 1) ? 1 : 0); }
      r.heaven = { ...r.heaven, kind, on };
    }
    if (r.heaven && r.heaven.task === undefined && Array.isArray(r.heaven.kind) && Array.isArray(r.heaven.on)) r.heaven = { ...r.heaven, task: r.heaven.on.map((o, i) => (o !== 1 ? '' : r.heaven.kind[i] === 'riese' ? 'linse' : 'nest')), wish: null, nextWish: r.clock + 12, front: null, nextFront: r.clock + 60, burst: 0 };
    if (r.phase === 3 && r.status !== 'gewonnen' && r.full < 4 && r.signs.length > r.full ? !heavenOk(r) : r.heaven !== null && !(r.phase === 3 && r.offer.length)) return null;
    if ((r.phase === 2) !== (r.map !== null) || (r.map && !mapOk(r.map))) return null;
    for (const k of Object.keys(S)) S[k] = k === 'jobs' ? r.jobs.map(j => ({ ...j })) : k === 'job' ? r.job && { ...r.job } : k === 'news' ? null : k === 'heaven' ? r.heaven && { ...r.heaven, kind: r.heaven.kind.slice(), on: r.heaven.on.slice(), task: r.heaven.task.slice(), wish: r.heaven.wish && { ...r.heaven.wish }, front: r.heaven.front && { ...r.heaven.front }, shade: r.heaven.shade && { ...r.heaven.shade } } : k === 'map' ? r.map && { ...r.map, wish: r.map.wish && possible(r.map) ? { ...r.map.wish } : null, places: r.map.places.map(p => ({ ...p })), roads: r.map.roads.map(q => q.slice()) } : Array.isArray(S[k]) ? r[k].slice() : k === 'luck' ? { ...r.luck } : r[k];
    return S;
  }
  return { LEVELS, LAND, STARS, SHOP, IDEAS, MINDS, create, minds, waxCost, makeRate, demand, power, need, lampRate, ideaRate, growRate, tick, pull, gift, buyWax, setPrice, cost, canBuy, buy, bulk, open, ready, invent, has, sellRate, shown, advice, SIGNS, EVENTS, PARTS, finished, kept, nextMind, goal, base, falling, catchGain, catchStar, pickSign, decide, worth, ideaCost, sanitize,
    KINDS, TOWNS, JOBS, wanted, valueOf, settle, setKind, offers, accept, reward, yields, bestKind, mul,
    FIGURES, pointsOf, ORBS, SKYWARD, room, shining, linksOf, beside, lightable, beatOf, starCost, light, shadeCost, repel, nextStar, TASKS, FRONT, HOPE, DUSK, SHOWER, ECLIPSE, reach, lenses, safe, doing, tasks, swapCost, assign, nextSwap, nestling, inFront, darkened, calm, hopePay, bestTask, taskWorth,
    MAP, SPOTS, STORM, TUNE, linked, heads, supply, fare, roadCost, canWire, wire, inStorm, atRisk, guardCost, canGuard, guard, thanks, lines, nextRoad, survey };
})();
