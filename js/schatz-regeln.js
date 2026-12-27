'use strict';
// ---------------------------------------------------------------------------
// Schatzgräber – Regeln und Weltgenerator (ohne Oberfläche, geprüft in tools/test.js)
// Die Welt von der Seite: Feld i = y * w + x. Reihe 0 ist die Wiese mit dem Zelt in der Mitte, darunter liegen Würfel.
// Jeder Schritt und jeder Schlag kostet 1 Kraft; am Zelt wird sie wieder voll. Klettern geht überall, wo schon gegraben ist.
// Klein: drei Truhen finden = gewonnen. Ab Mittel kommen Gefahren, Rucksack und mehr Ausrüstung dazu, ab Groß begrenzte Tage,
// im Abgrund eine Schatzkammer, die sich erst mit drei Schlüsselteilen aus den Truhen öffnet. Die Expedition hat kein festes Ende: Drei Truhen
// öffnen das Tor zur nächsten Schicht. Dort entscheidet man, ob man heimkehrt (alle Punkte) oder weitergeht (stirbt man, bleibt die Hälfte).
// Nach jedem Schritt oder Schlag bewegt sich die Welt einmal (tick): Lunte, Geröll, Wasser, Lava, Erdstöße.
// Ab Mittel liegt in jeder Truhe ein Fundstück zur Wahl (RELICS), jeder Tag bringt etwas anderes (DAWN), und in alten Kisten steckt
// Unerwartetes (CRATE). Dieser Zufall kommt nur aus S.rng. S.still schaltet ihn ab: für die Musterlösung und für Tests.
// Beim Ändern von Werten mit node tools/schatz-messen.js nachmessen.
// ---------------------------------------------------------------------------
const SchatzRegeln = (() => {
  // bag: Plätze im Rucksack (ohne: Funde zählen sofort), sight: Lichtweite der Lampe, rubble/gas: Anteil der Würfel,
  // water/lava: Zahl der Kammern, days: so viele Tage bis zum Winter, vault: Schatzkammer, silent: keine Warnung zum Umkehren,
  // caves: Höhlen, crates: Kisten, quake: Wahrscheinlichkeit eines Erdstoßes je Zug, layers: Expedition, more: zusätzliche Tage je Schicht,
  // was: Höhe bis Version 0.7 (angefangene Partien laufen weiter), shell: Anteil Fels rund um die Truhen, thin: Um so viel schwächer ist man in jeder tieferen Schicht (dünne Luft)
  const LEVELS = {
    klein: { w: 11, h: 17, power: 60, sight: 2 },
    mittel: { w: 13, h: 31, was: 27, power: 50, sight: 2, bag: 6, rubble: .14, water: 5, shell: .6, days: 7, caves: 2, crates: 5, quake: .012 },
    gross: { w: 15, h: 43, was: 39, power: 75, sight: 2, bag: 6, rubble: .13, water: 5, gas: .04, lava: 6, shell: .7, days: 4, caves: 3, crates: 6, quake: .014 },
    abgrund: { w: 17, h: 47, power: 75, sight: 1, bag: 6, rubble: .13, water: 6, gas: .045, lava: 8, shell: .75, days: 5, vault: true, silent: true, caves: 3, crates: 6, quake: .014 },
    expedition: { w: 13, h: 30, power: 60, thin: .11, sight: 2, bag: 6, rubble: .13, water: 4, gas: .03, lava: 3, shell: .6, days: 4, more: 2, vault: true, layers: true, caves: 2, crates: 5, quake: .012 },
  };
  const FREI = 0, ERDE = 1, STEIN = 2, FELS = 3, KOHLE = 4, GOLD = 5, JUWEL = 6, TRUHE = 7, GRUND = 8, GEROELL = 9, WASSER = 10, LAVA = 11, GAS = 12, BALKEN = 13, KAMMER = 14, KISTE = 15;
  // Schläge je Würfel, abhängig von der Spitzhacke (Stufe 1 bis 3)
  const HITS = {
    [ERDE]: [1, 1, 1], [STEIN]: [3, 2, 1], [FELS]: [6, 4, 2], [KOHLE]: [2, 2, 1], [GOLD]: [3, 2, 1], [JUWEL]: [5, 3, 2], [TRUHE]: [1, 1, 1],
    [GEROELL]: [3, 2, 1], [GAS]: [2, 2, 2], [KAMMER]: [1, 1, 1], [KISTE]: [1, 1, 1],
  };
  const VALUE = { [KOHLE]: 5, [GOLD]: 15, [JUWEL]: 40, [TRUHE]: 100, [KAMMER]: 300 };
  const CHESTS = 3, GLITTER = 3, FUSE = 4, CARRY = 5;
  // Was ein Feld beim Betreten kostet; alles andere ist fest
  const ENTER = { [FREI]: 1, [BALKEN]: 1, [WASSER]: 3, [LAVA]: 20 };
  const HURT = { stein: 12, gas: 15, lava: 20, dynamit: 25 };
  // Was es am Zelt zu kaufen gibt: Preise der nächsten Stufen; Balken und Dynamit gibt es einzeln nach
  const SHOP = { pick: [30, 90], food: [25, 60], map: [40, 40, 40], bag: [25, 60], lamp: [30, 70], beam: 8, bomb: 20 };
  const ROOM = 4;                               // so viele Plätze mehr je Rucksack
  // Fundstücke aus den Truhen: behält man bis zum Ende der Partie. helm wirkt einmal am Tag, winde und flasche einmal je Schicht.
  const RELICS = ['stiefel', 'schaufel', 'hammer', 'laterne', 'beutel', 'rute', 'kompass', 'helm', 'vogel', 'oelzeug', 'winde', 'flasche'];
  const SIP = 25, REST = 15, TRADE = 80, QUAKE = 3;      // Kraft aus der Feldflasche, Zusatzkraft nach gutem Schlaf, Preis beim Händler, Züge zwischen Grollen und Einsturz
  // Was ein neuer Tag bringt und was in Kisten steckt: [Name, Gewicht]
  const DAWN = [['', 25], ['regen', 16], ['beben', 14], ['haendler', 20], ['stark', 14], ['markt', 11]];
  const CRATE = [['muenzen', 30], ['balken', 13], ['dynamit', 13], ['brot', 17], ['karte', 8], ['fledermaus', 19]];
  const DIRS = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };

  const tent = S => Math.floor(S.w / 2);
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const rules = S => LEVELS[S.level];
  const has = (S, id) => S.relics.includes(id);
  const maxPower = S => Math.round(rules(S).power * (1 + .4 * S.food) * Math.max(.4, 1 - (rules(S).thin || 0) * (S.layer - 1))) + (S.today === 'stark' ? REST : 0);
  const sight = S => rules(S).sight + S.lamp + (has(S, 'laterne') ? 1 : 0);
  const room = S => (rules(S).bag ? rules(S).bag + ROOM * (S.bags + (has(S, 'beutel') ? 1 : 0)) : 0);
  const limit = S => (rules(S).days ? rules(S).days + (rules(S).more || 0) * (S.layer - 1) : 0);      // letzter Tag vor dem Winter, 0 = keiner
  const worth = (S, c) => Math.round(VALUE[c] * (1 + .5 * (S.layer - 1)));                           // tiefer unten ist alles mehr wert
  // Zufall der laufenden Partie (wie makeRand, der Stand steckt in S.rng)
  function roll(S) {
    S.rng = (S.rng + 0x6D2B79F5) >>> 0;
    let t = S.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const some = (S, list) => list[Math.floor(roll(S) * list.length)];
  function lot(S, table) { let r = roll(S) * table.reduce((n, e) => n + e[1], 0); return (table.find(e => (r -= e[1]) < 0) || table[0])[0]; }
  function neighbor(S, i, dir) {
    const x = i % S.w + DIRS[dir][0], y = Math.floor(i / S.w) + DIRS[dir][1];
    return x < 0 || y < 0 || x >= S.w || y >= S.h ? -1 : y * S.w + x;
  }
  const around = (S, i) => Object.keys(DIRS).map(d => neighbor(S, i, d)).filter(k => k >= 0);
  // Alle Felder im Umkreis r (Quadrat)
  function near(S, i, r) {
    const cx = i % S.w, cy = Math.floor(i / S.w), out = [];
    for (let y = Math.max(0, cy - r); y <= Math.min(S.h - 1, cy + r); y++) for (let x = Math.max(0, cx - r); x <= Math.min(S.w - 1, cx + r); x++) out.push(y * S.w + x);
    return out;
  }
  // Entfernungen von einem Feld aus über alle Felder, die pass erlaubt (-1 = nicht erreichbar)
  function distances(S, from, pass) {
    const dist = new Array(S.cells.length).fill(-1), todo = [from];
    dist[from] = 0;
    for (let k = 0; k < todo.length; k++) for (const n of around(S, todo[k])) if (dist[n] < 0 && pass(S.cells[n])) { dist[n] = dist[todo[k]] + 1; todo.push(n); }
    return dist;
  }
  // Kraft, die der billigste Weg von jedem Feld nach „to“ kostet. enter(i): Kosten, um Feld i zu betreten, 0 = geht nicht
  function costs(S, to, enter) {
    const { w } = S, n = S.cells.length, dist = new Array(n).fill(-1), best = new Array(n).fill(Infinity), lists = [[to]];
    best[to] = 0;
    for (let d = 0; d < lists.length; d++) if (lists[d]) for (const i of lists[d]) {
      if (dist[i] >= 0) continue;
      dist[i] = d;
      const e = enter(i), k = d + e, x = i % w;
      if (!e) continue;
      const list = lists[k] = lists[k] || [];
      if (x > 0 && k < best[i - 1]) { best[i - 1] = k; list.push(i - 1); }
      if (x < w - 1 && k < best[i + 1]) { best[i + 1] = k; list.push(i + 1); }
      if (i >= w && k < best[i - w]) { best[i - w] = k; list.push(i - w); }
      if (i + w < n && k < best[i + w]) { best[i + w] = k; list.push(i + w); }
    }
    return dist;
  }
  function hitsFor(S, i) {
    const n = HITS[S.cells[i]] ? HITS[S.cells[i]][S.pick - 1] : 0;
    return n > 1 && has(S, 'hammer') && S.cells[i] !== GAS ? n - 1 : n;
  }
  // Was es kostet, ein offenes Feld zu betreten (0 = fest), und was es insgesamt kostet, in ein Feld zu kommen (0 = geht nicht)
  const step = (S, c) => (!has(S, 'oelzeug') ? ENTER[c] : c === WASSER ? 1 : c === LAVA ? 10 : ENTER[c]) || 0;
  const work = (S, i) => step(S, S.cells[i]) || (hitsFor(S, i) && (S.cells[i] === ERDE && has(S, 'schaufel') ? 0 : hitsFor(S, i)) + 1);
  // Rückweg über offene Felder (-1: verschüttet) und zur Not mit Graben. In Federstiefeln ist jeder zweite einfache Schritt umsonst.
  function wayHome(S) {
    const n = costs(S, tent(S), i => step(S, S.cells[i]))[S.at], way = n > 0 && has(S, 'stiefel') ? path(S, tent(S)) : null;
    if (!way) return n;
    let odd = S.odd, sum = 0;
    for (const i of way) { const c = step(S, S.cells[i]); if (c === 1) { if (!odd) sum++; odd = 1 - odd; } else sum += c; }
    return sum;
  }
  const digHome = S => costs(S, tent(S), i => (S.cells[i] === GAS && !has(S, 'vogel') ? 3 + HURT.gas : S.cells[i] === KAMMER ? 0 : work(S, i)))[S.at];
  // Weg über offene Felder als Liste von Feldern, null wenn es keinen gibt. Durch Lava führt er nie.
  function path(S, to) {
    const enter = i => (S.cells[i] === LAVA ? 0 : step(S, S.cells[i])), dist = costs(S, to, enter), way = [];
    if (!enter(to) || dist[S.at] < 0) return null;
    for (let i = S.at; i !== to;) { i = around(S, i).find(n => enter(n) && dist[n] >= 0 && dist[n] + enter(n) === dist[i]); way.push(i); }
    return way;
  }
  function reveal(S) {
    for (const i of near(S, S.at, sight(S))) S.seen[i] = 1;
    if (has(S, 'rute')) for (const i of near(S, S.at, 5)) if (S.cells[i] >= KOHLE && S.cells[i] <= JUWEL) S.seen[i] = 1;
  }

  // ---------------------------------------------------------------- Welt erzeugen
  // layer: Schicht der Expedition. Jede beginnt so hart, wie die vorige aufgehört hat; Gas kommt ab der zweiten, Lava ab der dritten dazu.
  function build(level, rand, layer = 1) {
    const L = { ...LEVELS[level] }, { w, h } = L, S = { w, h, cells: new Array(w * h).fill(FREI) }, base = L.layers ? Math.min(.6, .2 * (layer - 1)) : 0;
    if (L.layers) { if (layer < 2) L.gas = 0; L.lava = layer < 3 ? 0 : Math.min(8, layer); L.water += Math.min(4, layer); }
    for (let i = w; i < w * h; i++) {
      const deep = base + (1 - base) * (Math.floor(i / w) - 1) / (h - 2) * (L.layers && layer === 1 ? .8 : 1), r = rand();     // deep: 0 oben … 1 unten
      const ore = rand();
      if (ore < .055 * (1.2 - deep)) S.cells[i] = KOHLE;
      else if (ore < .055 * (1.2 - deep) + .02 + .035 * deep) S.cells[i] = GOLD;
      else if (ore < .055 * (1.2 - deep) + .02 + .035 * deep + .035 * deep * deep) S.cells[i] = JUWEL;
      else if (Math.floor(i / w) > 1 && r < .06) S.cells[i] = GRUND;
      else if (r < .06 + .3 * deep * deep) S.cells[i] = FELS;
      else if (r < .2 + .55 * deep) S.cells[i] = STEIN;
      else S.cells[i] = ERDE;
      if (!L.bag || i < 3 * w || S.cells[i] > FELS) continue;
      const danger = rand();
      if (danger < L.rubble) S.cells[i] = GEROELL;
      else if (L.gas && deep > .3 && danger < L.rubble + L.gas) S.cells[i] = GAS;
    }
    // Höhlen: offene Hohlräume; was darüber lose läge, ist fest, sonst rollte es gleich los
    for (let k = 0; k < (L.caves || 0); k++) {
      const cx = 1 + Math.floor(rand() * (w - 2)), cy = 6 + Math.floor(rand() * (h - 13)), wide = 1.4 + rand() * 1.3;
      for (const i of near(S, cy * w + cx, 2)) if (Math.hypot((i % w - cx) / wide, Math.floor(i / w) - cy) < 1.05) S.cells[i] = FREI;
      if (rand() < .6 && S.cells[(cy + 1) * w + cx] === FREI) S.cells[(cy + 1) * w + cx] = KISTE;
    }
    for (let i = w; i < w * (h - 1); i++) if (S.cells[i] === GEROELL && S.cells[i + w] === FREI) S.cells[i] = STEIN;
    for (let k = 0; k < (L.crates || 0); k++) S.cells[(3 + Math.floor(rand() * (h - 4))) * w + Math.floor(rand() * w)] = KISTE;
    // Kammern mit Wasser oder Lava: zwei bis vier Felder nebeneinander
    const pocket = (what, from, to) => {
      const y = Math.floor(h * (from + rand() * (to - from))), x = Math.floor(rand() * (w - 3)), n = 2 + Math.floor(rand() * 3);
      for (let k = 0; k < n; k++) S.cells[y * w + x + k % 3 + (k > 2 ? w : 0)] = what;
    };
    for (let k = 0; k < (L.water || 0); k++) pocket(WASSER, .2, .85);
    for (let k = 0; k < (L.lava || 0); k++) pocket(LAVA, .68, .94);
    // Je Drittel der Tiefe eine Truhe, nie direkt unter der Wiese; die Schatzkammer liegt ganz unten
    const floor = L.vault ? h - 6 : h;
    for (let k = 0; k < CHESTS; k++) {
      const from = Math.max(4, Math.round(floor * k / CHESTS)), to = Math.round(floor * (k + 1) / CHESTS);
      S.cells[(from + Math.floor(rand() * (to - from))) * w + Math.floor(rand() * w)] = TRUHE;
    }
    // Ab Mittel stecken Truhen in hartem Gestein: ohne gute Hacke kostet die letzte Schicht viel Kraft
    if (L.shell) for (const i of S.cells.flatMap((c, k) => (c === TRUHE ? [k] : []))) for (const k of near(S, i, 1)) if (k >= 3 * w && [ERDE, STEIN, KOHLE, FREI, KISTE].includes(S.cells[k]) && rand() < L.shell) S.cells[k] = FELS;
    if (L.vault) S.cells[(h - 2) * w + 1 + Math.floor(rand() * (w - 2))] = KAMMER;
    return S;
  }
  // Jede Truhe muss mit der Anfangskraft hin und zurück erreichbar sein – sonst neue Welt
  function fair(S, power) {
    const dist = distances(S, tent(S), c => ![GRUND, LAVA, GAS, KAMMER].includes(c)), chests = S.cells.flatMap((c, i) => (c === TRUHE ? [i] : []));
    return chests.length === CHESTS && chests.every(i => dist[i] > 0 && 2 * dist[i] + 10 <= power);
  }
  function fresh(level, W, rng = 0) {
    const S = {
      v: 1, level, status: 'neu', t: 0, ...W, seen: new Array(W.cells.length).fill(0), at: 0, power: 0, pick: 1, food: 0, maps: 0, money: 0, points: 0, chests: 0, day: 1, hurt: -1, hits: 0,
      bag: [], bags: 0, lamp: 0, beams: 0, bombs: 0, bomb: -1, fuse: 0, loose: [], out: 0,
      rng, still: 0, layer: 1, relics: [], spent: [], offer: [], trade: '', gate: 0, today: '', odd: 0, quake: 0,
    };
    S.at = tent(S); S.power = maxPower(S);
    for (let i = 0; i < 2 * S.w; i++) S.seen[i] = 1;
    reveal(S);
    return S;
  }
  // Musterlösung: Spielt die Welt nach den echten Regeln zu Ende, kennt aber jedes Feld. Gelingt das nicht, wird die Welt verworfen.
  function solve(world) {
    const S = { ...world, cells: world.cells.slice(), seen: world.seen.slice(), bag: world.bag.slice(), loose: world.loose.map(l => l.slice()), spent: world.spent.slice(), still: 1 };
    const under = i => (S.cells[i - S.w] === GEROELL ? 8 : 0);
    const enter = i => { const c = S.cells[i]; return c === LAVA || c === GAS || c === GRUND || (c === KAMMER && S.chests < CHESTS) ? 0 : work(S, i) + under(i); };
    let goal = -1;
    for (let k = 0; k < 3000 && playing(S); k++) {
      if (S.at === tent(S)) for (const what of ['pick', 'food']) buy(S, what);
      if (goal < 0 || (S.cells[goal] !== TRUHE && S.cells[goal] !== KAMMER)) {                          // das billigste nächste Ziel
        const kind = S.chests < CHESTS ? TRUHE : KAMMER;
        const all = S.cells.flatMap((c, i) => (c === kind ? [[i, costs(S, i, enter)[S.at]]] : [])).filter(g => g[1] >= 0).sort((a, b) => a[1] - b[1]);
        if (!all.length) return false;
        goal = all[0][0];
      }
      const plan = costs(S, goal, enter), way = wayHome(S);
      if (plan[S.at] < 0 || way < 0) return false;
      const next = around(S, S.at).find(n => enter(n) && plan[n] >= 0 && plan[n] + enter(n) === plan[S.at]);
      const back = S.power <= way + hitsFor(S, next) + 8 && S.at !== tent(S) && plan[S.at] > S.power - 2;
      const to = back ? path(S, tent(S)) : [next];
      if (!to || !to.length) return false;
      for (const i of back ? to : to.slice(0, 1)) {
        const dir = Object.keys(DIRS).find(d => neighbor(S, S.at, d) === i);
        for (let n = 0; n < 9 && playing(S) && S.at !== i; n++) act(S, dir);
        if (S.at !== i) break;
      }
    }
    return S.status === 'gewonnen';
  }
  const whole = (W, level) => W.cells.filter(c => c === TRUHE).length === CHESTS && (!LEVELS[level].vault || W.cells.includes(KAMMER));
  // Tiefer: neue Schicht mit allem, was man bei sich hat. Der Abstieg dauert einen Tag, das Lager steht wieder oben.
  function descend(S) {
    S.money += S.bag.reduce((n, c) => n + worth(S, c), 0); S.points += S.bag.reduce((n, c) => n + worth(S, c), 0);
    S.layer++; S.day++;
    for (let k = 0; ; k++) {
      const W = build(S.level, () => roll(S), S.layer);
      if (!whole(W, S.level)) continue;
      const T = { ...S, ...fresh(S.level, W, S.rng), t: S.t, layer: S.layer, day: S.day, status: 'laeuft' };
      for (const key of ['pick', 'food', 'money', 'points', 'bags', 'lamp', 'beams', 'bombs', 'relics', 'still']) T[key] = S[key];
      T.power = maxPower(T); reveal(T);
      if (k > 25 || solve(T)) { T.rng = S.rng; return Object.assign(S, T); }
    }
  }
  function create(level, rand) {
    for (;;) {
      const W = build(level, rand);
      if (!whole(W, level)) continue;
      const S = fresh(level, W, LEVELS[level].bag ? Math.floor(rand() * 4294967296) : 0);
      if (LEVELS[level].bag ? solve(S) : fair(S, S.power)) return S;
    }
  }
  // Funkelt dieser Würfel, weil eine Truhe in der Nähe liegt?
  const solid = c => !ENTER[c];
  const glitters = (S, i) => solid(S.cells[i]) && near(S, i, GLITTER).some(k => S.cells[k] === TRUHE);

  // ---------------------------------------------------------------- Züge
  // Fund einstecken: sofort zählen oder in den Rucksack. Ist er voll, bleibt das Wertloseste liegen (Rückgabe).
  function collect(S, c) {
    if (!room(S) || c === TRUHE || c === KAMMER) { S.points += worth(S, c); S.money += worth(S, c); return 0; }
    S.bag.push(c); S.bag.sort((a, b) => VALUE[b] - VALUE[a]);
    return S.bag.length > room(S) ? S.bag.pop() : 0;
  }
  function harm(S, why, ev) {
    if (why === 'stein' && has(S, 'helm') && !S.spent.includes('helm')) { S.spent.push('helm'); ev.push({ what: 'helm', at: S.at }); return; }
    const n = why === 'lava' ? step(S, LAVA) : HURT[why];
    S.power -= n; ev.push({ what: 'schaden', why, n });
  }
  // Einsturz: ein, zwei Stellen auf dem Rückweg brechen ein – nie direkt neben einem, nie unter Balken
  function collapse(S, ev) {
    const { w } = S, far = i => Math.abs(i % w - S.at % w) + Math.abs(Math.floor(i / w) - Math.floor(S.at / w)) > 2;
    const list = (path(S, tent(S)) || []).filter(i => i >= 3 * w && S.cells[i] === FREI && far(i));
    for (let n = 1 + (roll(S) < .5 ? 1 : 0); n && list.length; n--) { const i = some(S, list); list.splice(list.indexOf(i), 1); S.cells[i] = GEROELL; ev.push({ what: 'einsturz', at: i }); }
  }
  // Ein neuer Tag: Regen sickert neben die Gänge, ein Beben verschüttet welche, ein Händler bietet ein Fundstück an, …
  function dawn(S) {
    S.today = S.trade = ''; S.spent = S.spent.filter(id => id !== 'helm');
    if (S.still || !room(S)) return;
    S.today = lot(S, DAWN);
    const { w } = S, mine = [...S.cells.keys()].slice(3 * w).filter(i => S.cells[i] === FREI && S.seen[i]);
    if (S.today === 'regen') {
      const wall = [...new Set(mine.flatMap(i => around(S, i)))].filter(i => i >= 2 * w && (S.cells[i] === ERDE || S.cells[i] === STEIN));
      for (let n = 5; n && wall.length; n--) { const i = some(S, wall); wall.splice(wall.indexOf(i), 1); S.cells[i] = WASSER; }
    } else if (S.today === 'beben') for (let n = Math.min(5, Math.floor(mine.length / 4)); n > 0; n--) S.cells[some(S, mine)] = GEROELL;
    else if (S.today === 'haendler') { if (left(S).length) S.trade = some(S, left(S)); else S.today = 'markt'; }
  }
  // Was man noch finden kann; der Kanarienvogel nützt nur, wo es Gas gibt
  const left = S => RELICS.filter(id => !has(S, id) && (id !== 'vogel' || rules(S).gas));
  // Fundstück nehmen: aus der Truhe eines von zweien, beim Händler gegen Münzen (oder ablehnen)
  function gain(S, id) { S.relics.push(id); if (id === 'laterne' || id === 'rute') reveal(S); }
  function choose(S, id) { if (!playing(S) || !S.offer.includes(id)) return false; S.offer = []; gain(S, id); return true; }
  const tradePrice = S => TRADE + 20 * (S.layer - 1);
  function deal(S, yes) {
    if (!playing(S) || !S.trade || (yes && S.money < tradePrice(S))) return false;
    if (yes) { S.money -= tradePrice(S); gain(S, S.trade); }
    S.trade = '';
    return true;
  }
  // Am offenen Tor: tiefer oder heim
  function pass(S, deeper) {
    if (!playing(S) || !S.gate) return false;
    if (deeper) descend(S); else S.status = 'gewonnen';
    S.gate = 0;
    return true;
  }
  const waiting = S => S.offer.length > 0 || !!S.trade || !!S.gate;        // erst entscheiden, dann geht es weiter
  // Kiste aufbrechen: liefert { what, n } für die Anzeige
  function open(S) {
    let what = lot(S, CRATE), n = 0;
    if (what === 'karte' && !hidden(S).length) what = 'muenzen';
    if (what === 'fledermaus' && !S.bag.length) what = 'schreck';
    if (what === 'muenzen') { n = 5 * (3 + Math.floor(roll(S) * 6)) * S.layer; S.money += n; S.points += n; }
    else if (what === 'balken') { n = Math.min(2, CARRY - S.beams); S.beams += n; } else if (what === 'dynamit') { n = Math.min(1, CARRY - S.bombs); S.bombs += n; }
    else if (what === 'brot') { n = Math.min(20, maxPower(S) - S.power); S.power += n; } else if (what === 'karte') chart(S);
    else if (what === 'fledermaus') n = S.bag.shift();                   // das Wertvollste
    return { what, n };
  }
  const chart = S => { for (const i of near(S, hidden(S)[0], 1)) S.seen[i] = 1; };                     // die oberste noch unentdeckte Truhe
  // Explosion: räumt Gestein im Umkreis von einem Feld weg und zündet weiteres Gas. Dynamit schafft auch Kreuzwürfel. Erz und Truhen bleiben.
  function blast(S, at, why, ev) {
    const gone = [ERDE, STEIN, FELS, GEROELL, BALKEN, ...(why === 'dynamit' ? [GRUND] : [])], chain = [];
    ev.push({ what: 'knall', at });
    for (const k of near(S, at, 1)) {
      if (k !== at && S.cells[k] === GAS) chain.push(k);
      else if (k === at ? S.cells[k] === GAS : gone.includes(S.cells[k])) S.cells[k] = FREI;
    }
    if (near(S, at, 1).includes(S.at)) harm(S, why, ev);
    for (const k of chain) if (S.cells[k] === GAS) { S.cells[k] = FREI; blast(S, k, 'gas', ev); }
  }
  // Die Welt bewegt sich um einen Schritt
  function tick(S, ev) {
    const { w } = S, c = S.cells;
    if (S.bomb >= 0 && --S.fuse <= 0) { const at = S.bomb; S.bomb = -1; S.fuse = 0; blast(S, at, 'dynamit', ev); }
    if (!room(S)) return;
    // Geröll über einem offenen Feld wackelt erst und fällt dann: Zeit, um darunter durchzulaufen oder abzustützen
    const loose = new Map(S.loose);
    S.loose = [];
    for (let i = c.length - w - 1; i >= w; i--) {
      if (c[i] !== GEROELL || c[i + w] !== FREI) continue;
      const left = loose.has(i) ? loose.get(i) - 1 : 2;
      if (left > 0) { S.loose.push([i, left]); if (left === 2) ev.push({ what: 'wackelt', at: i }); continue; }
      let to = i;
      while (to + w < c.length && c[to + w] === FREI && S.at !== to) to += w;
      c[i] = FREI;
      ev.push({ what: 'faellt', at: i, to });
      if (S.at === to) harm(S, 'stein', ev); else c[to] = GEROELL;      // auf dem Kopf zerbricht es
    }
    // Wasser und Lava fließen in offene Felder nach unten, Wasser auch schräg und unter Druck zur Seite
    const moved = new Set();
    for (let i = c.length - 1; i >= w; i--) {
      if ((c[i] !== WASSER && c[i] !== LAVA) || moved.has(i)) continue;
      const x = i % w, down = i + w < c.length ? i + w : -1;
      let to = down >= 0 && c[down] === FREI ? down : -1;
      if (to < 0 && c[i] === WASSER) for (const s of (x + i) % 2 ? [-1, 1] : [1, -1]) {
        if (to >= 0 || x + s < 0 || x + s >= w || c[i + s] !== FREI) continue;
        if ((down >= 0 && c[down + s] === FREI) || c[i - w] === WASSER) to = i + s;
      }
      if (to < 0) continue;
      c[to] = c[i]; c[i] = FREI; moved.add(to);
      ev.push({ what: c[to] === WASSER ? 'wasser' : 'lava', at: to });
      if (c[to] === LAVA && S.at === to) { c[to] = FREI; harm(S, 'lava', ev); }
    }
    // Wo sich beide berühren, erstarrt die Lava und das Wasser verdampft
    for (let i = w; i < c.length; i++) if (c[i] === WASSER) {
      const hot = around(S, i).find(n => c[n] === LAVA);
      if (hot >= 0) { c[hot] = FELS; c[i] = FREI; ev.push({ what: 'dampf', at: hot }); }
    }
    // Erdstöße: Erst grollt es, ein paar Züge später bricht irgendwo auf dem Rückweg etwas ein
    if (S.still) return;
    if (S.quake) { if (!--S.quake) collapse(S, ev); } else if (S.at >= 5 * w && roll(S) < rules(S).quake) { S.quake = QUAKE; ev.push({ what: 'grollt', at: S.at }); }
  }
  // Zurück am Zelt: Rucksack leeren, ausruhen. Ein Tag vergeht nur, wenn man unter der Wiese war.
  function arrive(S, out) {
    S.power = maxPower(S); S.quake = 0;
    out.load = S.bag.reduce((n, c) => n + worth(S, c), 0);
    S.points += out.load; S.money += out.load; S.bag = [];
    if (!S.out) return;
    S.out = 0; S.day++;
    if (limit(S) && S.day > limit(S)) { S.status = 'verloren'; out.winter = true; return; }
    dawn(S); out.dawn = true;
    S.power = maxPower(S);
  }
  // Ein Schritt oder ein Schlag: { what, find, lost, load, ev } oder null
  // what: 'schritt'|'schlag'|'frei' (Würfel eben abgebaut)|'gas' (es zischt, der nächste Schlag zündet)|'knall'|'wand'|'zu' (Kammer ohne Schlüssel)
  // crate: Inhalt einer Kiste, dawn: ein neuer Tag beginnt (S.today)
  // find: Fund, lost: was dafür liegen blieb, load: am Zelt geleerter Rucksack, winter: Tage aufgebraucht, ev: was sich in der Welt bewegt hat
  function act(S, dir) {
    if (!playing(S) || waiting(S)) return null;
    const to = neighbor(S, S.at, dir);
    if (to < 0) return null;
    const c = S.cells[to], out = { what: 'schritt', find: 0, lost: 0, load: 0, winter: false, crate: null, dawn: false, ev: [] };
    if (c === GRUND || (c === KAMMER && S.chests < CHESTS)) return { ...out, what: c === GRUND ? 'wand' : 'zu' };
    S.status = 'laeuft';
    if (ENTER[c]) {
      let cost = c === LAVA ? 0 : step(S, c);
      if (cost === 1 && has(S, 'stiefel')) { if (S.odd) cost = 0; S.odd = 1 - S.odd; }
      S.power -= cost;
      S.at = to; S.hurt = -1; S.hits = 0;
      if (c === LAVA) { S.cells[to] = FREI; harm(S, 'lava', out.ev); }
      if (to >= S.w) S.out = 1;
      reveal(S);
      if (to === tent(S)) arrive(S, out);
    } else {
      if (c !== ERDE || !has(S, 'schaufel')) S.power--;
      if (S.hurt !== to) { S.hurt = to; S.hits = 0; }
      const gas = c === GAS && !has(S, 'vogel');
      out.what = gas ? 'gas' : 'schlag';
      if (++S.hits >= hitsFor(S, to)) {
        S.hurt = -1; S.hits = 0;
        if (gas) { out.what = 'knall'; blast(S, to, 'gas', out.ev); } else { S.cells[to] = FREI; out.what = 'frei'; }
        if (VALUE[c]) { out.find = c; out.lost = collect(S, c); }
        if (c === KISTE) out.crate = open(S);
        if (c === TRUHE && ++S.chests === CHESTS && !rules(S).vault) S.status = 'gewonnen';
        else if (c === TRUHE && room(S) && !S.still) S.offer = shuffle(left(S), () => roll(S)).slice(0, 2);
        if (c === TRUHE && S.chests === CHESTS && rules(S).vault) for (const i of near(S, S.cells.indexOf(KAMMER), 1)) S.seen[i] = 1;
        if (c === KAMMER) { if (rules(S).layers && !S.still) { S.gate = 1; S.points += 200 * (S.layer - 1); } else S.status = 'gewonnen'; }
      }
    }
    if (S.status === 'laeuft' && !S.gate) tick(S, out.ev);
    if (S.status === 'laeuft' && S.power <= 0 && has(S, 'flasche') && !S.spent.includes('flasche')) { S.spent.push('flasche'); S.power = SIP; out.ev.push({ what: 'flasche', at: S.at }); }
    if (S.status === 'laeuft' && S.power <= 0 && !S.gate) S.status = 'verloren';
    if (S.status === 'verloren' && rules(S).layers) { S.points = Math.floor(S.points / 2); S.money = Math.min(S.money, S.points); }
    S.power = Math.max(S.gate ? 1 : 0, S.power);
    return out;
  }
  // Balken und Dynamit benutzen: dort, wo man gerade steht. Das kostet keine Kraft und keine Zeit.
  const canUse = (S, what) => playing(S) && !waiting(S) && S.at >= S.w && (what === 'winch' ? has(S, 'winde') && !S.spent.includes('winde')
    : S.cells[S.at] === FREI && (what === 'beam' ? S.beams > 0 : S.bombs > 0 && S.bomb < 0));
  // Die Seilwinde bringt sofort ans Zelt und liefert, was dort geschieht (wie act)
  function use(S, what) {
    if (!canUse(S, what)) return false;
    if (what === 'winch') {
      const out = { what: 'schritt', find: 0, lost: 0, load: 0, winter: false, crate: null, dawn: false, ev: [] };
      S.spent.push('winde'); S.at = tent(S); S.hurt = -1; S.hits = 0; arrive(S, out);
      if (S.status === 'verloren' && rules(S).layers) { S.points = Math.floor(S.points / 2); S.money = Math.min(S.money, S.points); }
      return out;
    }
    if (what === 'beam') { S.beams--; S.cells[S.at] = BALKEN; S.loose = S.loose.filter(l => l[0] !== S.at - S.w); } else { S.bombs--; S.bomb = S.at; S.fuse = FUSE; }
    return true;
  }
  // Einkaufen am Zelt. price: Preis der nächsten Stufe, 0 = ausverkauft oder nichts mehr tragbar
  const owned = { pick: S => S.pick - 1, food: S => S.food, map: S => S.maps, bag: S => S.bags, lamp: S => S.lamp };
  const goods = S => Object.keys(SHOP).filter(what => room(S) || ['pick', 'food', 'map'].includes(what));
  const hidden = S => S.cells.flatMap((c, i) => (c === TRUHE && !S.seen[i] ? [i] : []));
  function price(S, what) {
    if (!goods(S).includes(what) || (what === 'map' && !hidden(S).length)) return 0;
    const p = what === 'beam' || what === 'bomb' ? (S[what + 's'] < CARRY ? SHOP[what] : 0) : SHOP[what][owned[what](S)] || 0;
    return S.today === 'markt' ? Math.ceil(p / 2) : p;
  }
  const canBuy = (S, what) => playing(S) && !waiting(S) && S.at === tent(S) && price(S, what) > 0 && S.money >= price(S, what);
  function buy(S, what) {
    if (!canBuy(S, what)) return false;
    S.money -= price(S, what);
    if (what === 'pick') S.pick++;
    else if (what === 'food') { S.food++; S.power = maxPower(S); }
    else if (what === 'map') { S.maps++; chart(S); }
    else if (what === 'lamp') { S.lamp++; reveal(S); }
    else S[what + 's']++;
    S.hits = 0;
    return true;
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const L = LEVELS[raw.level], w = L.w, h = L.was && raw.h === L.was ? L.was : L.h, n = w * h, cell = i => isInt(i, 0, n - 1);
    // Partien aus Version 0.3 kennen die neuen Felder nicht; in der kleinen Welt laufen sie weiter
    const old = !L.bag && raw.bag === undefined ? { ...raw, bag: [], bags: 0, lamp: 0, beams: 0, bombs: 0, bomb: -1, fuse: 0, loose: [], out: 1 } : raw;
    // Bis 0.7 gab es keine Fundstücke und Kisten; angefangene Partien bekommen sie ab jetzt
    const r = old.relics === undefined ? { rng: L.bag ? 1 : 0, still: 0, layer: 1, relics: [], spent: [], offer: [], trade: '', gate: 0, today: '', odd: 0, quake: 0, ...old, day: L.days ? Math.min(old.day, L.days) : old.day } : old;
    const ids = (v, max) => Array.isArray(v) && v.length <= max && new Set(v).size === v.length && v.every(id => RELICS.includes(id));
    if (!isInt(r.rng, 0, 4294967295) || !isInt(r.still, 0, 1) || !isInt(r.layer, 1, L.layers ? 99 : 1) || !ids(r.relics, L.bag ? 99 : 0) || !ids(r.offer, 2) || !ids(r.spent, 3)) return null;
    if (r.spent.some(id => !r.relics.includes(id)) || r.offer.some(id => r.relics.includes(id)) || (r.trade !== '' && (!RELICS.includes(r.trade) || r.relics.includes(r.trade)))) return null;
    if (!isInt(r.gate, 0, L.layers ? 1 : 0) || !isInt(r.odd, 0, 1) || !isInt(r.quake, 0, QUAKE) || !DAWN.some(d => d[0] === r.today) || (!L.bag && (r.today || r.trade || r.offer.length))) return null;
    if (r.w !== w || r.h !== h || !intList(r.cells, n, 0, L.bag ? KISTE : GRUND) || !intList(r.seen, n, 0, 1)) return null;
    if (!isInt(r.pick, 1, 3) || !isInt(r.food, 0, 2) || !isInt(r.maps, 0, 3) || !isInt(r.chests, 0, CHESTS) || !cell(r.at)) return null;
    if (!isInt(r.points, 0, 1e6) || !isInt(r.money, 0, r.points) || !isInt(r.day, 1, L.days ? limit(r) + 1 : 1e6) || !isInt(r.hurt, -1, n - 1) || !isInt(r.hits, 0, 6)) return null;
    if (!isInt(r.bags, 0, L.bag ? 2 : 0) || !isInt(r.lamp, 0, L.bag ? 2 : 0) || !isInt(r.beams, 0, L.bag ? CARRY : 0) || !isInt(r.bombs, 0, L.bag ? CARRY : 0) || !isInt(r.out, 0, 1)) return null;
    if (!isInt(r.bomb, -1, n - 1) || !isInt(r.fuse, r.bomb < 0 ? 0 : 1, r.bomb < 0 ? 0 : FUSE)) return null;
    if (!Array.isArray(r.loose) || !r.loose.every(l => intList(l, 2, 0, n - 1) && l[1] >= 1 && l[1] <= 2 && r.cells[l[0]] === GEROELL)) return null;
    if (!Array.isArray(r.bag) || r.bag.length > room(r) || !r.bag.every(c => isInt(c, KOHLE, JUWEL))) return null;
    if (solid(r.cells[r.at]) || r.cells.slice(0, w).some(c => c !== FREI) || r.cells.filter(c => c === TRUHE).length !== CHESTS - r.chests) return null;
    if (r.cells.filter(c => c === KAMMER).length !== (L.vault && r.status !== 'gewonnen' && !r.gate ? 1 : 0)) return null;
    const S = {};
    for (const k of Object.keys(fresh(r.level, { w, h, cells: r.cells }))) S[k] = r[k];
    S.cells = S.cells.slice(); S.seen = S.seen.slice(); S.bag = S.bag.slice(); S.loose = S.loose.map(l => l.slice()); for (const k of ['relics', 'spent', 'offer']) S[k] = S[k].slice();
    if (!isInt(r.power, playing(S) ? 1 : 0, maxPower(S)) || digHome(S) < 0) return null;
    return S;
  }
  return {
    LEVELS, FREI, ERDE, STEIN, FELS, KOHLE, GOLD, JUWEL, TRUHE, GRUND, GEROELL, WASSER, LAVA, GAS, BALKEN, KAMMER, KISTE, VALUE, CHESTS, GLITTER, SHOP, HURT, ENTER, DIRS, CARRY, FUSE, RELICS, DAWN, CRATE, SIP, REST,
    tent, maxPower, sight, room, goods, neighbor, around, near, distances, costs, wayHome, digHome, path, build, create, solve, fair, glitters, solid, hitsFor, work, has, limit, worth, waiting, choose, deal, tradePrice, pass, descend, hidden, act, canUse, use, price, canBuy, buy, sanitize,
  };
})();
