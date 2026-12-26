'use strict';
// ---------------------------------------------------------------------------
// Schatzgräber – Regeln und Weltgenerator (ohne Oberfläche, geprüft in tools/test.js)
// Die Welt von der Seite: Feld i = y * w + x. Reihe 0 ist die Wiese mit dem Zelt in der Mitte, darunter liegen Würfel.
// Jeder Schritt und jeder Schlag kostet 1 Kraft; am Zelt wird sie wieder voll. Klettern geht überall, wo schon gegraben ist.
// Klein: drei Truhen finden = gewonnen. Ab Mittel kommen Gefahren, Rucksack und mehr Ausrüstung dazu, ab Groß begrenzte Tage,
// im Abgrund eine Schatzkammer, die sich erst mit drei Schlüsselteilen aus den Truhen öffnet.
// Nach jedem Schritt oder Schlag bewegt sich die Welt einmal (tick): Lunte, Geröll, Wasser, Lava. Zufall gibt es nur beim Erzeugen.
// Beim Ändern von Werten mit node tools/schatz-messen.js nachmessen.
// ---------------------------------------------------------------------------
const SchatzRegeln = (() => {
  // bag: Plätze im Rucksack (ohne: Funde zählen sofort), sight: Lichtweite der Lampe, rubble/gas: Anteil der Würfel,
  // water/lava: Zahl der Kammern, days: so viele Tage bis zum Winter, vault: Schatzkammer, silent: keine Warnung zum Umkehren
  const LEVELS = {
    klein: { w: 11, h: 17, power: 60, sight: 2 },
    mittel: { w: 13, h: 27, power: 50, sight: 2, bag: 6, rubble: .14, water: 5 },
    gross: { w: 15, h: 39, power: 75, sight: 2, bag: 6, rubble: .13, water: 5, gas: .04, lava: 6, days: 4 },
    abgrund: { w: 17, h: 47, power: 75, sight: 1, bag: 6, rubble: .13, water: 6, gas: .045, lava: 8, days: 6, vault: true, silent: true },
  };
  const FREI = 0, ERDE = 1, STEIN = 2, FELS = 3, KOHLE = 4, GOLD = 5, JUWEL = 6, TRUHE = 7, GRUND = 8, GEROELL = 9, WASSER = 10, LAVA = 11, GAS = 12, BALKEN = 13, KAMMER = 14;
  // Schläge je Würfel, abhängig von der Spitzhacke (Stufe 1 bis 3)
  const HITS = {
    [ERDE]: [1, 1, 1], [STEIN]: [3, 2, 1], [FELS]: [6, 4, 2], [KOHLE]: [2, 2, 1], [GOLD]: [3, 2, 1], [JUWEL]: [5, 3, 2], [TRUHE]: [1, 1, 1],
    [GEROELL]: [3, 2, 1], [GAS]: [2, 2, 2], [KAMMER]: [1, 1, 1],
  };
  const VALUE = { [KOHLE]: 5, [GOLD]: 15, [JUWEL]: 40, [TRUHE]: 100, [KAMMER]: 300 };
  const CHESTS = 3, GLITTER = 3, FUSE = 4, CARRY = 5;
  // Was ein Feld beim Betreten kostet; alles andere ist fest
  const ENTER = { [FREI]: 1, [BALKEN]: 1, [WASSER]: 3, [LAVA]: 20 };
  const HURT = { stein: 12, gas: 15, lava: 20, dynamit: 25 };
  // Was es am Zelt zu kaufen gibt: Preise der nächsten Stufen; Balken und Dynamit gibt es einzeln nach
  const SHOP = { pick: [30, 90], food: [25, 60], map: [40, 40, 40], bag: [25, 60], lamp: [30, 70], beam: 8, bomb: 20 };
  const ROOM = 4;                               // so viele Plätze mehr je Rucksack
  const DIRS = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };

  const tent = S => Math.floor(S.w / 2);
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const rules = S => LEVELS[S.level];
  const maxPower = S => Math.round(rules(S).power * (1 + .4 * S.food));
  const sight = S => rules(S).sight + S.lamp;
  const room = S => (rules(S).bag ? rules(S).bag + ROOM * S.bags : 0);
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
  const hitsFor = (S, i) => (HITS[S.cells[i]] ? HITS[S.cells[i]][S.pick - 1] : 0);
  // Rückweg über offene Felder (-1: verschüttet) und zur Not mit Graben
  const wayHome = S => costs(S, tent(S), i => ENTER[S.cells[i]] || 0)[S.at];
  const digHome = S => costs(S, tent(S), i => ENTER[S.cells[i]] || (S.cells[i] === GAS ? 3 + HURT.gas : S.cells[i] === KAMMER ? 0 : hitsFor(S, i) && hitsFor(S, i) + 1))[S.at];
  // Weg über offene Felder als Liste von Feldern, null wenn es keinen gibt. Durch Lava führt er nie.
  function path(S, to) {
    const enter = i => (S.cells[i] === LAVA ? 0 : ENTER[S.cells[i]] || 0), dist = costs(S, to, enter), way = [];
    if (!enter(to) || dist[S.at] < 0) return null;
    for (let i = S.at; i !== to;) { i = around(S, i).find(n => enter(n) && dist[n] >= 0 && dist[n] + enter(n) === dist[i]); way.push(i); }
    return way;
  }
  const reveal = S => { for (const i of near(S, S.at, sight(S))) S.seen[i] = 1; };

  // ---------------------------------------------------------------- Welt erzeugen
  function build(level, rand) {
    const L = LEVELS[level], { w, h } = L, S = { w, h, cells: new Array(w * h).fill(FREI) };
    for (let i = w; i < w * h; i++) {
      const deep = (Math.floor(i / w) - 1) / (h - 2), r = rand();     // deep: 0 oben … 1 unten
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
    if (L.vault) S.cells[(h - 2) * w + 1 + Math.floor(rand() * (w - 2))] = KAMMER;
    return S;
  }
  // Jede Truhe muss mit der Anfangskraft hin und zurück erreichbar sein – sonst neue Welt
  function fair(S, power) {
    const dist = distances(S, tent(S), c => ![GRUND, LAVA, GAS, KAMMER].includes(c)), chests = S.cells.flatMap((c, i) => (c === TRUHE ? [i] : []));
    return chests.length === CHESTS && chests.every(i => dist[i] > 0 && 2 * dist[i] + 10 <= power);
  }
  function fresh(level, W) {
    const S = {
      v: 1, level, status: 'neu', t: 0, ...W, seen: new Array(W.cells.length).fill(0), at: 0, power: 0, pick: 1, food: 0, maps: 0, money: 0, points: 0, chests: 0, day: 1, hurt: -1, hits: 0,
      bag: [], bags: 0, lamp: 0, beams: 0, bombs: 0, bomb: -1, fuse: 0, loose: [], out: 0,
    };
    S.at = tent(S); S.power = maxPower(S);
    for (let i = 0; i < 2 * S.w; i++) S.seen[i] = 1;
    reveal(S);
    return S;
  }
  // Musterlösung: Spielt die Welt nach den echten Regeln zu Ende, kennt aber jedes Feld. Gelingt das nicht, wird die Welt verworfen.
  function solve(world) {
    const S = { ...world, cells: world.cells.slice(), seen: world.seen.slice(), bag: world.bag.slice(), loose: world.loose.map(l => l.slice()) };
    const under = i => (S.cells[i - S.w] === GEROELL ? 8 : 0);
    const enter = i => { const c = S.cells[i]; return c === LAVA || c === GAS || c === GRUND || (c === KAMMER && S.chests < CHESTS) ? 0 : (ENTER[c] || hitsFor(S, i) + 1) + under(i); };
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
  function create(level, rand) {
    for (;;) {
      const W = build(level, rand);
      if (W.cells.filter(c => c === TRUHE).length !== CHESTS || (LEVELS[level].vault && !W.cells.includes(KAMMER))) continue;
      const S = fresh(level, W);
      if (LEVELS[level].bag ? solve(S) : fair(S, S.power)) return S;
    }
  }
  // Funkelt dieser Würfel, weil eine Truhe in der Nähe liegt?
  const solid = c => !ENTER[c];
  const glitters = (S, i) => solid(S.cells[i]) && near(S, i, GLITTER).some(k => S.cells[k] === TRUHE);

  // ---------------------------------------------------------------- Züge
  // Fund einstecken: sofort zählen oder in den Rucksack. Ist er voll, bleibt das Wertloseste liegen (Rückgabe).
  function collect(S, c) {
    if (!room(S) || c === TRUHE || c === KAMMER) { S.points += VALUE[c]; S.money += VALUE[c]; return 0; }
    S.bag.push(c); S.bag.sort((a, b) => VALUE[b] - VALUE[a]);
    return S.bag.length > room(S) ? S.bag.pop() : 0;
  }
  function harm(S, why, ev) { S.power -= HURT[why]; ev.push({ what: 'schaden', why, n: HURT[why] }); }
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
  }
  // Zurück am Zelt: Rucksack leeren, ausruhen. Ein Tag vergeht nur, wenn man unter der Wiese war.
  function arrive(S, out) {
    S.power = maxPower(S);
    out.load = S.bag.reduce((n, c) => n + VALUE[c], 0);
    S.points += out.load; S.money += out.load; S.bag = [];
    if (!S.out) return;
    S.out = 0; S.day++;
    if (rules(S).days && S.day > rules(S).days) { S.status = 'verloren'; out.winter = true; }
  }
  // Ein Schritt oder ein Schlag: { what, find, lost, load, ev } oder null
  // what: 'schritt'|'schlag'|'frei' (Würfel eben abgebaut)|'gas' (es zischt, der nächste Schlag zündet)|'knall'|'wand'|'zu' (Kammer ohne Schlüssel)
  // find: Fund, lost: was dafür liegen blieb, load: am Zelt geleerter Rucksack, winter: Tage aufgebraucht, ev: was sich in der Welt bewegt hat
  function act(S, dir) {
    if (!playing(S)) return null;
    const to = neighbor(S, S.at, dir);
    if (to < 0) return null;
    const c = S.cells[to], out = { what: 'schritt', find: 0, lost: 0, load: 0, winter: false, ev: [] };
    if (c === GRUND || (c === KAMMER && S.chests < CHESTS)) return { ...out, what: c === GRUND ? 'wand' : 'zu' };
    S.status = 'laeuft';
    if (ENTER[c]) {
      S.power -= c === LAVA ? 0 : ENTER[c];
      S.at = to; S.hurt = -1; S.hits = 0;
      if (c === LAVA) { S.cells[to] = FREI; harm(S, 'lava', out.ev); }
      if (to >= S.w) S.out = 1;
      reveal(S);
      if (to === tent(S)) arrive(S, out);
    } else {
      S.power--;
      if (S.hurt !== to) { S.hurt = to; S.hits = 0; }
      out.what = c === GAS ? 'gas' : 'schlag';
      if (++S.hits >= hitsFor(S, to)) {
        S.hurt = -1; S.hits = 0;
        if (c === GAS) { out.what = 'knall'; blast(S, to, 'gas', out.ev); } else { S.cells[to] = FREI; out.what = 'frei'; }
        if (VALUE[c]) { out.find = c; out.lost = collect(S, c); }
        if (c === TRUHE && ++S.chests === CHESTS && !rules(S).vault) S.status = 'gewonnen';
        if (c === TRUHE && S.chests === CHESTS && rules(S).vault) for (const i of near(S, S.cells.indexOf(KAMMER), 1)) S.seen[i] = 1;
        if (c === KAMMER) S.status = 'gewonnen';
      }
    }
    if (S.status === 'laeuft') tick(S, out.ev);
    if (S.status === 'laeuft' && S.power <= 0) S.status = 'verloren';
    if (S.power < 0) S.power = 0;
    return out;
  }
  // Balken und Dynamit benutzen: dort, wo man gerade steht. Das kostet keine Kraft und keine Zeit.
  const canUse = (S, what) => playing(S) && S.at >= S.w && S.cells[S.at] === FREI && (what === 'beam' ? S.beams > 0 : S.bombs > 0 && S.bomb < 0);
  function use(S, what) {
    if (!canUse(S, what)) return false;
    if (what === 'beam') { S.beams--; S.cells[S.at] = BALKEN; S.loose = S.loose.filter(l => l[0] !== S.at - S.w); } else { S.bombs--; S.bomb = S.at; S.fuse = FUSE; }
    return true;
  }
  // Einkaufen am Zelt. price: Preis der nächsten Stufe, 0 = ausverkauft oder nichts mehr tragbar
  const owned = { pick: S => S.pick - 1, food: S => S.food, map: S => S.maps, bag: S => S.bags, lamp: S => S.lamp };
  const goods = S => Object.keys(SHOP).filter(what => room(S) || ['pick', 'food', 'map'].includes(what));
  const hidden = S => S.cells.flatMap((c, i) => (c === TRUHE && !S.seen[i] ? [i] : []));
  function price(S, what) {
    if (!goods(S).includes(what) || (what === 'map' && !hidden(S).length)) return 0;
    if (what === 'beam' || what === 'bomb') return S[what + 's'] < CARRY ? SHOP[what] : 0;
    return SHOP[what][owned[what](S)] || 0;
  }
  const canBuy = (S, what) => playing(S) && S.at === tent(S) && price(S, what) > 0 && S.money >= price(S, what);
  function buy(S, what) {
    if (!canBuy(S, what)) return false;
    S.money -= price(S, what);
    if (what === 'pick') S.pick++;
    else if (what === 'food') { S.food++; S.power = maxPower(S); }
    else if (what === 'map') { S.maps++; for (const i of near(S, hidden(S)[0], 1)) S.seen[i] = 1; }   // die oberste noch unentdeckte Truhe
    else if (what === 'lamp') { S.lamp++; reveal(S); }
    else S[what + 's']++;
    S.hits = 0;
    return true;
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const L = LEVELS[raw.level], { w, h } = L, n = w * h, cell = i => isInt(i, 0, n - 1);
    // Partien aus Version 0.3 kennen die neuen Felder nicht; in der kleinen Welt laufen sie weiter
    const r = !L.bag && raw.bag === undefined ? { ...raw, bag: [], bags: 0, lamp: 0, beams: 0, bombs: 0, bomb: -1, fuse: 0, loose: [], out: 1 } : raw;
    if (r.w !== w || r.h !== h || !intList(r.cells, n, 0, L.bag ? KAMMER : GRUND) || !intList(r.seen, n, 0, 1)) return null;
    if (!isInt(r.pick, 1, 3) || !isInt(r.food, 0, 2) || !isInt(r.maps, 0, 3) || !isInt(r.chests, 0, CHESTS) || !cell(r.at)) return null;
    if (!isInt(r.points, 0, 1e6) || !isInt(r.money, 0, r.points) || !isInt(r.day, 1, L.days ? L.days + 1 : 1e6) || !isInt(r.hurt, -1, n - 1) || !isInt(r.hits, 0, 6)) return null;
    if (!isInt(r.bags, 0, L.bag ? 2 : 0) || !isInt(r.lamp, 0, L.bag ? 2 : 0) || !isInt(r.beams, 0, L.bag ? CARRY : 0) || !isInt(r.bombs, 0, L.bag ? CARRY : 0) || !isInt(r.out, 0, 1)) return null;
    if (!isInt(r.bomb, -1, n - 1) || !isInt(r.fuse, r.bomb < 0 ? 0 : 1, r.bomb < 0 ? 0 : FUSE)) return null;
    if (!Array.isArray(r.loose) || !r.loose.every(l => intList(l, 2, 0, n - 1) && l[1] >= 1 && l[1] <= 2 && r.cells[l[0]] === GEROELL)) return null;
    if (!Array.isArray(r.bag) || r.bag.length > (L.bag ? L.bag + ROOM * r.bags : 0) || !r.bag.every(c => isInt(c, KOHLE, JUWEL))) return null;
    if (solid(r.cells[r.at]) || r.cells.slice(0, w).some(c => c !== FREI) || r.cells.filter(c => c === TRUHE).length !== CHESTS - r.chests) return null;
    if (r.cells.filter(c => c === KAMMER).length !== (L.vault && r.status !== 'gewonnen' ? 1 : 0)) return null;
    const S = {};
    for (const k of Object.keys(fresh(r.level, { w, h, cells: r.cells }))) S[k] = r[k];
    S.cells = S.cells.slice(); S.seen = S.seen.slice(); S.bag = S.bag.slice(); S.loose = S.loose.map(l => l.slice());
    if (!isInt(r.power, playing(S) ? 1 : 0, maxPower(S)) || digHome(S) < 0) return null;
    return S;
  }
  return {
    LEVELS, FREI, ERDE, STEIN, FELS, KOHLE, GOLD, JUWEL, TRUHE, GRUND, GEROELL, WASSER, LAVA, GAS, BALKEN, KAMMER, VALUE, CHESTS, GLITTER, SHOP, HURT, ENTER, DIRS, CARRY, FUSE,
    tent, maxPower, sight, room, goods, neighbor, around, near, distances, costs, wayHome, digHome, path, build, create, solve, fair, glitters, solid, hitsFor, act, canUse, use, price, canBuy, buy, sanitize,
  };
})();
