'use strict';
// ---------------------------------------------------------------------------
// Lichtermeer – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Ein Aufbauspiel in drei Abschnitten: 1 Werkstatt (Kerzen ziehen und verkaufen), 2 Land (Lampen und Windräder), 3 Himmel (Lichtboten
// vermehren sich und zünden Sterne an). tick(S, dt) rechnet die Zeit weiter; alles andere sind Käufe und Entscheidungen.
// Werte zum Abstimmen stehen oben. Danach mit einem Testspieler messen (tools/test.js spielt eine Partie durch).
// ---------------------------------------------------------------------------
const LichtRegeln = (() => {
  const LEVELS = { normal: { speed: 1 }, kurz: { speed: 3 } };
  const LAND = 3e7, STARS = 1e12;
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
    docht: { phase: 1, cost: 20, mul: { make: 1.5 } },
    einkauf: { phase: 1, cost: 35 },
    verkauf: { phase: 1, cost: 45, after: 'einkauf' },
    duft: { phase: 1, cost: 60, mul: { sell: 1.6 } },
    form: { phase: 1, cost: 100, after: 'docht', mul: { make: 2 } },
    farbe: { phase: 1, cost: 160, after: 'duft', mul: { sell: 2 } },
    band: { phase: 1, cost: 260, after: 'form', mul: { make: 3 } },
    laden: { phase: 1, cost: 380, after: 'farbe', mul: { sell: 3 } },
    strom: { phase: 1, cost: 600, after: 'band', when: S => S.total >= 100000 },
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
  };
  const NUMBERS = ['total', 'stock', 'money', 'wax', 'ideas', 'clock', 'lit', 'bots', 'stars'];
  const COUNTS = ['machine', 'ads', 'wind', 'works'];

  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const mul = (S, what) => S.done.reduce((m, k) => m * ((IDEAS[k].mul || {})[what] || 1), 1);
  const has = (S, k) => S.done.includes(k);
  const minds = S => MINDS.filter(n => S.total >= n).length;

  function create(level) {
    return { v: 1, level, status: 'neu', t: 0, phase: 1, total: 0, stock: 0, money: 0, wax: 200, price: 25, ideas: 0, clock: 0, machine: 0, ads: 0, wind: 0, works: 0, lit: 0, bots: 0, stars: 0, share: 90, done: [], at: 0 };
  }
  // ---------------------------------------------------------------- Größen je Sekunde
  const waxCost = S => 14 + 5 * Math.sin(S.clock / 23);                 // 500 Wachs; der Preis schwankt
  const makeRate = S => S.machine * mul(S, 'make');
  const demand = S => 2 * (25 / S.price) ** 1.4 * 1.35 ** S.ads * mul(S, 'sell');
  const power = S => S.wind * 10 * mul(S, 'power');
  const need = S => S.works * 8 * Math.sqrt(mul(S, 'lamp'));
  const lampRate = S => S.works * 40 * mul(S, 'lamp') * (S.works ? Math.min(1, power(S) / need(S)) : 0);
  const ideaRate = S => (S.phase === 1 ? .45 : 1) * minds(S) * mul(S, 'think');
  const growRate = S => .035 * S.share / 100 * mul(S, 'grow');
  const starRate = S => S.bots * 300 * (1 - S.share / 100) * mul(S, 'shine');

  const sellRate = S => (S.stock >= 1 ? demand(S) : Math.min(demand(S), S.wax >= 1 ? makeRate(S) : 0));
  // Preis, bei dem gerade so viel gekauft wird, wie entsteht (und das Lager nach und nach leer wird). Nie unter LOW Cent: Das Wachs für
  // eine Kerze kostet schon bis zu 4, darunter macht jede Kerze Verlust.
  const LOW = 5;
  const fairPrice = S => Math.max(LOW, Math.min(200, Math.floor(S.price * (demand(S) / (makeRate(S) + S.stock / 30)) ** (1 / 1.4))));
  // Sekunden, bis Land oder Himmel ganz leuchtet, wenn alles so bleibt (Infinity = nie)
  function eta(S, share = S.share, bots = S.bots) {
    const speed = LEVELS[S.level].speed;
    if (S.phase === 2) return (LAND - S.lit) / lampRate(S) / speed;
    const g = growRate({ ...S, share }), r = starRate({ ...S, share, bots }), rest = STARS - S.stars;
    return (r <= 0 ? Infinity : g > 0 ? Math.log(1 + rest * g / r) / g : rest / r) / speed;
  }

  function step(S, dt) {
    S.clock += dt;
    S.ideas += ideaRate(S) * dt;
    if (S.phase === 1) {
      if (has(S, 'einkauf') && S.wax < Math.max(200, makeRate(S) * 4) && S.money >= waxCost(S)) buyWax(S);
      if (has(S, 'verkauf') && S.machine) S.price = fairPrice(S);
      const made = Math.min(makeRate(S) * dt, S.wax), sold = Math.min(demand(S) * dt, S.stock + made);
      S.wax -= made; S.total += made; S.stock += made - sold; S.money += sold * S.price / 100;
    } else if (S.phase === 2) {
      const made = lampRate(S) * dt;
      S.total += made; S.lit = Math.min(LAND, S.lit + made); S.money += made * .06;
    } else {
      const made = starRate(S) * dt;
      S.bots *= Math.exp(growRate(S) * dt);
      S.stars = Math.min(STARS, S.stars + made); S.total += made;
      if (S.stars >= STARS) S.status = 'gewonnen';
    }
  }
  // Zeit weiterrechnen, in Häppchen, damit auch lange Sprünge (Fenster war zu) stimmen
  function tick(S, dt) {
    if (S.status !== 'laeuft') return;
    let left = dt * LEVELS[S.level].speed;
    const h = Math.max(.25, left / 4000);
    for (; left > 0 && S.status === 'laeuft'; left -= h) step(S, Math.min(h, left));
  }

  // ---------------------------------------------------------------- Handgriffe
  const start = S => { if (S.status === 'neu') S.status = 'laeuft'; };
  function pull(S) {                    // eine Kerze von Hand
    if (!playing(S) || S.phase !== 1 || S.wax < 1) return false;
    S.wax--; S.stock++; S.total++; start(S);
    return true;
  }
  // Ohne Wachs, Ware und Geld schenkt die Imkerin etwas – so bleibt niemand stecken
  const gift = S => S.wax < 1 && S.stock < 1 && S.money < waxCost(S);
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
  const open = S => Object.keys(IDEAS).filter(k => { const d = IDEAS[k]; return d.phase === S.phase && !has(S, k) && (!d.after || has(S, d.after)); });
  const ready = (S, k) => playing(S) && open(S).includes(k) && S.ideas >= IDEAS[k].cost && (!IDEAS[k].when || IDEAS[k].when(S));
  function invent(S, k) {
    if (!ready(S, k)) return false;
    S.ideas -= IDEAS[k].cost; S.done.push(k);
    if (k === 'strom') { S.phase = 2; S.money += 3000 + S.stock * S.price / 100; S.stock = 0; }
    if (k === 'rakete') { S.phase = 3; S.bots = 10; }
    return true;
  }

  // ---------------------------------------------------------------- Ratgeber
  // Was als Erstes auftaucht und was erst, wenn man es braucht. Hängt nur an Werten, die nie kleiner werden.
  const shown = S => ({
    machine: S.total >= 5 || S.machine > 0, wax: S.total >= 40 || S.machine > 0, price: S.machine > 0, ads: S.machine >= 4 || S.ads > 0,
    ideas: S.total >= 150 || S.phase > 1, ten: S.phase > 1 || S.machine >= 8,
  });
  const SHARES = { grow: 90, both: 50, shine: 10 };
  // Der nächste sinnvolle Schritt: { id, target, have, want } – target ist der Knopf dazu, have/want der Fortschritt dahin.
  // Wer nur diesen Hinweisen folgt, spielt das Spiel zu Ende (Test).
  function advice(S) {
    const tip = (id, target, have = 1, want = 1) => ({ id, target, have: Math.min(have, want), want });
    const save = (id, what, spare = 0) => tip(id, what, S.money, cost(S, what) + spare), ripe = open(S).find(k => ready(S, k));
    if (S.phase === 1) {
      const make = makeRate(S), low = S.wax < Math.max(1, make * 12);
      if (gift(S)) return tip('geschenk', 'wax');
      if (low && (S.wax < 1 || !has(S, 'einkauf'))) return tip('wachs', 'wax', S.money, waxCost(S));
      if (S.total < 10) return tip('ziehen', 'pull', S.total, 10);
      if (ripe) return tip('erfinden', ripe);
      if (!S.machine) return save('maschine1', 'machine');
      if (!has(S, 'verkauf')) {
        if (S.stock > make * 10 + 20 && demand(S) < make && S.price > LOW) return tip('billiger', 'less');
        if (S.stock < 1 + make && demand(S) > make * 1.4 && S.price < 200) return tip('teurer', 'more');
      }
      // Kaufen die Leute selbst zum kleinsten sinnvollen Preis nicht alles, hilft nur Werbung
      if (S.machine >= 4 && demand({ ...S, price: LOW }) < make * 1.1) return save('werbung', 'ads', waxCost(S));
      if (S.machine < 5 || S.money >= cost(S, 'machine') + waxCost(S)) return save('maschine', 'machine', S.machine < 5 ? 0 : waxCost(S));
      if (!minds(S)) return tip('tueftler', null, S.total, MINDS[0]);
    } else if (ripe) return tip('erfinden', ripe);
    const next = open(S).sort((a, b) => IDEAS[a].cost - IDEAS[b].cost)[0];
    if (S.phase === 2 && S.lit < LAND) {
      if (!S.wind) return save('windrad1', 'wind');
      if (!S.works) return save('werk1', 'works');
      return power(S) < need(S) ? save('windrad', 'wind') : save('werk', 'works');
    }
    if (S.phase === 3 && !(S.stars >= STARS)) {
      // Lohnt es sich, noch eine Weile zu wachsen, bevor alle leuchten?
      const wait = 15, grown = S.bots * Math.exp(growRate({ ...S, share: SHARES.grow }) * wait * LEVELS[S.level].speed);
      const more = wait + eta(S, SHARES.shine, grown) < eta(S, SHARES.shine);
      if (more) return S.share < 80 ? tip('vermehren', 'grow') : tip('wachsen', null, Math.log10(S.bots), Math.log10(S.bots) + 1);
      return S.share > 20 ? tip('leuchten', 'shine') : tip('warten', null, S.stars, STARS);
    }
    if (next === 'strom' && S.total < 1e5) return tip('strom', null, S.total, 1e5);
    return tip('sammeln', next, S.ideas, next ? IDEAS[next].cost : 1);
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !isInt(raw.phase, 1, 3) || !isInt(raw.price, 1, 200) || !isInt(raw.share, 0, 100)) return null;
    if (!NUMBERS.every(k => Number.isFinite(raw[k]) && raw[k] >= 0 && raw[k] < 1e30) || !COUNTS.every(k => isInt(raw[k], 0, 5000)) || !Number.isFinite(raw.at)) return null;
    if (raw.lit > LAND || raw.stars > STARS || !Array.isArray(raw.done) || new Set(raw.done).size !== raw.done.length) return null;
    if (!raw.done.every(k => typeof k === 'string' && Object.hasOwn(IDEAS, k) && IDEAS[k].phase <= raw.phase && (!IDEAS[k].after || raw.done.includes(IDEAS[k].after)))) return null;
    if (raw.phase !== 1 + raw.done.includes('strom') + raw.done.includes('rakete') || (raw.phase === 3 && raw.bots < 1)) return null;
    const S = create(raw.level);
    for (const k of Object.keys(S)) S[k] = k === 'done' ? raw.done.slice() : raw[k];
    return S;
  }
  return { LEVELS, LAND, STARS, SHOP, IDEAS, MINDS, create, minds, waxCost, makeRate, demand, power, need, lampRate, ideaRate, growRate, starRate, tick, pull, gift, buyWax, setPrice, cost, canBuy, buy, bulk, setShare, open, ready, invent, has, sellRate, eta, shown, SHARES, advice, sanitize };
})();
