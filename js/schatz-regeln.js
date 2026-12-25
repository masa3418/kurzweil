'use strict';
// ---------------------------------------------------------------------------
// Schatzgräber – Regeln und Weltgenerator (ohne Oberfläche, geprüft in tools/test.js)
// Die Welt von der Seite: Feld i = y * w + x. Reihe 0 ist die Wiese mit dem Zelt in der Mitte, darunter liegen Würfel.
// Jeder Schritt und jeder Schlag kostet 1 Kraft; am Zelt wird sie wieder voll. Drei Truhen finden = gewonnen,
// Kraft unterwegs aufgebraucht = verloren. Klettern geht überall, wo schon gegraben ist.
// ---------------------------------------------------------------------------
const SchatzRegeln = (() => {
  const LEVELS = {
    klein: { w: 11, h: 17, power: 60 },
    mittel: { w: 13, h: 27, power: 85 },
    gross: { w: 15, h: 39, power: 115 },
  };
  const FREI = 0, ERDE = 1, STEIN = 2, FELS = 3, KOHLE = 4, GOLD = 5, JUWEL = 6, TRUHE = 7, GRUND = 8;
  // Schläge je Würfel, abhängig von der Spitzhacke (Stufe 1 bis 3)
  const HITS = { [ERDE]: [1, 1, 1], [STEIN]: [3, 2, 1], [FELS]: [6, 4, 2], [KOHLE]: [2, 2, 1], [GOLD]: [3, 2, 1], [JUWEL]: [5, 3, 2], [TRUHE]: [1, 1, 1] };
  const VALUE = { [KOHLE]: 5, [GOLD]: 15, [JUWEL]: 40, [TRUHE]: 100 };
  const CHESTS = 3, SIGHT = 2, GLITTER = 3;
  // Was es am Zelt zu kaufen gibt: Preise der nächsten Stufen
  const SHOP = { pick: [30, 90], food: [25, 60], map: [40, 40, 40] };
  const DIRS = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };

  const tent = S => Math.floor(S.w / 2);
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const maxPower = S => Math.round(LEVELS[S.level].power * (1 + .4 * S.food));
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
  const wayHome = S => distances(S, tent(S), c => c === FREI)[S.at];
  // Weg über freie Felder als Liste von Feldern, null wenn es keinen gibt
  function path(S, to) {
    const dist = distances(S, to, c => c === FREI), way = [];
    if (S.cells[to] !== FREI || dist[S.at] < 0) return null;
    for (let i = S.at; i !== to;) { i = around(S, i).find(n => dist[n] === dist[i] - 1 && dist[n] >= 0); way.push(i); }
    return way;
  }
  const reveal = S => { for (const i of near(S, S.at, SIGHT)) S.seen[i] = 1; };

  // ---------------------------------------------------------------- Welt erzeugen
  function build(level, rand) {
    const { w, h } = LEVELS[level], S = { w, h, cells: new Array(w * h).fill(FREI) };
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
    }
    // Je Drittel der Tiefe eine Truhe, nie direkt unter der Wiese
    for (let k = 0; k < CHESTS; k++) {
      const from = Math.max(4, Math.round(h * k / CHESTS)), to = Math.round(h * (k + 1) / CHESTS);
      S.cells[(from + Math.floor(rand() * (to - from))) * w + Math.floor(rand() * w)] = TRUHE;
    }
    return S;
  }
  // Jede Truhe muss mit der Anfangskraft hin und zurück erreichbar sein – sonst neue Welt
  function fair(S, power) {
    const dist = distances(S, tent(S), c => c !== GRUND), chests = S.cells.flatMap((c, i) => (c === TRUHE ? [i] : []));
    return chests.length === CHESTS && chests.every(i => dist[i] > 0 && 2 * dist[i] + 10 <= power);
  }
  function create(level, rand) {
    let W;
    do W = build(level, rand); while (!fair(W, LEVELS[level].power));
    const S = { v: 1, level, status: 'neu', t: 0, ...W, seen: new Array(W.cells.length).fill(0), at: 0, power: 0, pick: 1, food: 0, maps: 0, money: 0, points: 0, chests: 0, day: 1, hurt: -1, hits: 0 };
    S.at = tent(S); S.power = maxPower(S);
    for (let i = 0; i < 2 * S.w; i++) S.seen[i] = 1;
    reveal(S);
    return S;
  }
  // Funkelt dieser Würfel, weil eine Truhe in der Nähe liegt?
  const glitters = (S, i) => S.cells[i] !== FREI && near(S, i, GLITTER).some(k => S.cells[k] === TRUHE);

  // ---------------------------------------------------------------- Züge
  const hitsFor = (S, i) => (HITS[S.cells[i]] ? HITS[S.cells[i]][S.pick - 1] : 0);
  // Ein Schritt oder ein Schlag: { what: 'schritt'|'schlag'|'frei'|'wand', find } (frei = Würfel eben abgebaut) oder null
  function act(S, dir) {
    if (!playing(S)) return null;
    const to = neighbor(S, S.at, dir);
    if (to < 0) return null;
    const c = S.cells[to];
    if (c === GRUND) return { what: 'wand', find: 0 };
    S.status = 'laeuft'; S.power--;
    const out = { what: 'schritt', find: 0 };
    if (c === FREI) {
      S.at = to; S.hurt = -1; S.hits = 0;
      reveal(S);
      if (to === tent(S)) { S.power = maxPower(S); S.day++; }
    } else {
      if (S.hurt !== to) { S.hurt = to; S.hits = 0; }
      out.what = 'schlag';
      if (++S.hits >= hitsFor(S, to)) {
        S.cells[to] = FREI; S.hurt = -1; S.hits = 0;
        out.what = 'frei';
        if (VALUE[c]) { out.find = c; S.points += VALUE[c]; S.money += VALUE[c]; }
        if (c === TRUHE && ++S.chests === CHESTS) S.status = 'gewonnen';
      }
    }
    if (S.status === 'laeuft' && S.power <= 0) S.status = 'verloren';
    return out;
  }
  // Einkaufen am Zelt. price: Preis der nächsten Stufe, 0 = ausverkauft
  const bought = (S, what) => (what === 'pick' ? S.pick - 1 : what === 'food' ? S.food : S.maps);
  const hidden = S => S.cells.flatMap((c, i) => (c === TRUHE && !S.seen[i] ? [i] : []));
  const price = (S, what) => (what === 'map' && !hidden(S).length ? 0 : SHOP[what][bought(S, what)] || 0);
  const canBuy = (S, what) => playing(S) && S.at === tent(S) && price(S, what) > 0 && S.money >= price(S, what);
  function buy(S, what) {
    if (!canBuy(S, what)) return false;
    S.money -= price(S, what);
    if (what === 'pick') S.pick++;
    else if (what === 'food') { S.food++; S.power = maxPower(S); }
    else { S.maps++; for (const i of near(S, hidden(S)[0], 1)) S.seen[i] = 1; }   // die oberste noch unentdeckte Truhe
    S.hits = 0;
    return true;
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS)) return null;
    const { w, h } = LEVELS[raw.level], n = w * h;
    if (raw.w !== w || raw.h !== h || !intList(raw.cells, n, 0, GRUND) || !intList(raw.seen, n, 0, 1)) return null;
    if (!isInt(raw.pick, 1, 3) || !isInt(raw.food, 0, 2) || !isInt(raw.maps, 0, 3) || !isInt(raw.chests, 0, CHESTS) || !isInt(raw.at, 0, n - 1)) return null;
    if (!isInt(raw.points, 0, 1e6) || !isInt(raw.money, 0, raw.points) || !isInt(raw.day, 1, 1e6) || !isInt(raw.hurt, -1, n - 1) || !isInt(raw.hits, 0, 6)) return null;
    if (raw.cells[raw.at] !== FREI || raw.cells.slice(0, w).some(c => c !== FREI) || raw.cells.filter(c => c === TRUHE).length !== CHESTS - raw.chests) return null;
    const S = {};
    for (const k of ['v', 'level', 'status', 't', 'w', 'h', 'cells', 'seen', 'at', 'power', 'pick', 'food', 'maps', 'money', 'points', 'chests', 'day', 'hurt', 'hits']) S[k] = raw[k];
    S.cells = S.cells.slice(); S.seen = S.seen.slice();
    if (!isInt(raw.power, playing(S) ? 1 : 0, maxPower(S)) || wayHome(S) < 0) return null;
    return S;
  }
  return { LEVELS, FREI, ERDE, STEIN, FELS, KOHLE, GOLD, JUWEL, TRUHE, GRUND, VALUE, CHESTS, SHOP, DIRS, tent, maxPower, neighbor, distances, wayHome, path, create, fair, glitters, hitsFor, act, price, bought, canBuy, buy, sanitize };
})();
