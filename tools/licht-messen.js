'use strict';
// Misst, wie sehr Entscheidungen im Lichtermeer zählen – nur für die Entwicklung, nicht Teil des Spiels.
//   node tools/licht-messen.js [Partien] [kurz|normal]
// Spielt die Werkstatt mit den Hinweisen durch, einmal für jede Stadt und jeden der acht Wege, dazu mit und ohne Aufträge und mit fester Sorte,
// danach Land und Himmel mit verschiedenen Reihenfolgen und Scheidewegen. WERTE='{"wire":20}' davor probiert andere Werte aus TUNE.
const fs = require('fs'), path = require('path'), vm = require('vm');

// Führt einen Hinweis aus. way: gewünschte Erfindungen an den Scheidewegen, job: 'gut' | 'nie', kind: feste Sorte
function follow(L, S, a, { way = [], job = 'gut', event = 0, sign = 0 } = {}) {
  const t = a.target;
  if (t === 'fork') { const all = L.open(S).filter(k => L.IDEAS[k].or && L.ready(S, k)); return L.invent(S, all.find(k => way.includes(k)) || all[0]); }
  if (t === 'road') return L.wire(S, L.nextRoad(S));
  if (t === 'guard') return L.guard(S);
  if (t === 'task') { const q = L.nextSwap(S); return L.assign(S, q.star, q.task); }
  if (t === 'job') return L.accept(S, job === 'nie' ? 9 : best(L, S));
  return t === 'town' ? L.settle(S, S.towns[0]) : L.KINDS[t] ? L.setKind(S, t) : t === 'wax' ? L.buyWax(S) : t === 'pull' ? L.pull(S) : t === 'less' ? L.setPrice(S, S.price - 1) : t === 'more' ? L.setPrice(S, S.price + 1)
    : t === 'event' ? L.decide(S, event) : t === 'sign' ? L.pickSign(S, S.offer[sign]) : t === 'meteor' ? L.catchStar(S) : t === 'star' ? L.light(S, L.nextStar(S).star, L.nextStar(S).task) : t === 'shade' ? L.repel(S)
      : L.SHOP[t] ? L.buy(S, t) : L.invent(S, t);
}
// Von zwei Aufträgen der wertvollere, der zu schaffen ist
function best(L, S) {
  const value = j => (j.need / Math.max(1, L.yields(S, L.JOBS[j.who][0]).light) > j.time ? 0 : j.pay * { ideas: 1.3, sell: 1.2, machines: 1.1, money: 1 }[L.JOBS[j.who][1]]);
  return value(S.jobs[1]) > value(S.jobs[0]) ? 1 : 0;
}
function workshop(L, makeRand, level, seed, opt = {}) {
  const S = L.create(level, makeRand(seed));
  let sec = 0, idle = 0;
  const did = {};
  for (; S.phase === 1 && sec < 6000; sec++) {
    L.tick(S, 1);
    if (S.machine < 6) for (let k = 0; k < 3; k++) L.pull(S);
    if (S.towns.length && opt.town) { S.town = opt.town; S.towns = []; }
    let n = 0;
    for (let g = 0; g < 4; g++) {
      const a = L.advice(S);
      if (!a.target || a.have < a.want || a.target === 'pull') break;
      if (opt.kind && L.KINDS[a.target]) { if (S.kind !== opt.kind) L.setKind(S, opt.kind); break; }
      if (!follow(L, S, a, opt)) break;
      did[a.id] = (did[a.id] || 0) + 1; n++;
    }
    if (!n) idle++;
  }
  return { min: sec / 60, idle: idle / sec, S, did };
}
// Das Land allein, ab dem Stand nach der Werkstatt. road: 'hinweis' | 'billig' | 'gross' | 'zufall', way: Scheidewege, repair: false = nie flicken
function land(L, makeRand, level, seed, { road = 'hinweis', way = [], repair = true, delay = 0, ring = false, secure = true } = {}) {
  const rand = makeRand(seed), S = Object.assign(L.create(level, rand), { status: 'laeuft', total: 1e5, ideas: 600, money: 1500, machine: 40, done: ['docht', 'form', 'band'] });
  L.invent(S, 'strom');
  let sec = 0, idle = 0, broken = 0, allLit = 0;
  const did = {}, count = id => { did[id] = (did[id] || 0) + 1; };
  for (; S.phase === 2 && sec < 4000; sec++) {
    L.tick(S, 1);
    if (S.news && S.news.storm) broken += S.news.storm;
    if (!allLit && S.lit >= L.LAND) allLit = sec;
    let n = 0;
    for (let g = 0; g < 4; g++) {
      const a = L.advice(S);
      if (a.target === 'road' && road !== 'hinweis' && a.id !== 'flicken') {
        const on = L.linked(S), all = [...S.map.roads.keys()].filter(k => L.canWire(S, k) && !S.map.roads[k][2] && S.map.roads[k].slice(0, 2).some(i => !on.has(i))), size = k => Math.max(...S.map.roads[k].slice(0, 2).map(i => (on.has(i) ? 0 : S.map.places[i].size)));
        const k = road === 'billig' ? all.sort((a, b) => L.roadCost(S, a) - L.roadCost(S, b))[0] : road === 'gross' ? all.sort((a, b) => size(b) - size(a))[0] : all[(seed + S.map.roads.filter(r => r[2]).length * 7) % all.length];
        if (k === undefined || !L.wire(S, k)) break;
        count('leitung'); n++; continue;
      }
      // ring: überschüssiges Geld in zweite Wege stecken, bevor der nächste Sturm kommt
      if (S.phase !== 2) break;
      if (ring && a.id !== 'flicken') {
        const on = L.linked(S), k = [...S.map.roads.keys()].filter(q => !S.map.roads[q][2] && S.map.roads[q].slice(0, 2).every(i => on.has(i)) && S.map.roads[q].slice(0, 2).some(i => S.map.roads.filter(r => r[2] === 1 && r.slice(0, 2).includes(i)).length === 1)).sort((x, y) => L.roadCost(S, x) - L.roadCost(S, y))[0];
        if (k !== undefined && L.roadCost(S, k) < S.money * .8 && L.wire(S, k)) { count('zweite'); n++; continue; }
      }
      if (!a.target || a.have < a.want || (a.id === 'flicken' && !repair) || (a.id === 'sichern' && !secure) || (delay && a.id === 'flicken' && sec % delay)) break;
      if (!follow(L, S, a, { way })) break;
      count(a.id); n++;
    }
    if (!n) idle++;
  }
  return { min: sec / 60, idle: idle / sec, broken, allLit: allLit / 60, S, did };
}
// Der Himmel allein. star: 'hinweis' | 'billig' | 'zufall', task: 'hinweis' | 'zufall' | feste Aufgabe, swap: false = teilt nie um, shade: 'klug' | 'nie' | 'immer', meteor: false = keine Sternschnuppen fangen
function sky(L, makeRand, level, seed, { star = 'hinweis', task = 'hinweis', swap = true, shade = 'klug', meteor = true, way = [], sign = 0 } = {}) {
  const S = Object.assign(L.create(level, makeRand(seed)), { status: 'laeuft', phase: 2, total: 3e7, lit: L.LAND, ideas: 4000, done: ['docht', 'form', 'band', 'strom', 'schule', 'faden', 'fluegel', 'led'] });
  S.map = L.survey(S); L.invent(S, 'rakete');
  let sec = 0, idle = 0, lost = 0, tick = seed;
  const did = {}, at = [], pick = i => { const all = L.tasks(S); tick = (tick * 16807) % 2147483647; return task === 'hinweis' ? L.bestTask(S, i) : task === 'zufall' ? all[tick % all.length] : all.includes(task) ? task : 'nest'; }, light = i => { const t = pick(i), ok = L.light(S, i, t); if (ok) did['als ' + t] = (did['als ' + t] || 0) + 1; return ok; };
  for (; S.status !== 'gewonnen' && sec < 4000; sec++) {
    const f = S.full; L.tick(S, 1); if (S.news && 'faded' in S.news) lost++; if (S.news && S.news.eclipse) lost += S.news.eclipse;
    let n = 0;
    for (let g = 0; g < 4 && S.status !== 'gewonnen'; g++) {
      if (S.heaven && (S.heaven.shade || S.heaven.front) && shade === 'immer') { L.repel(S); n++; }
      let a = L.advice(S);
      if (a.target === 'task' && (task !== 'hinweis' || !swap)) { const q = L.nextStar(S); a = { id: q.bots ? 'sparen' : 'stern', target: q.bots ? null : 'star', have: 1, want: q.bots ? 2 : 1 }; }
      if ((star !== 'hinweis') && ['stern', 'sparen', 'schatten', 'finsternis'].includes(a.id) && !(a.target === 'shade' && shade === 'klug')) {
        const all = [...S.heaven.kind.keys()].filter(i => L.lightable(S, i)), i = star === 'billig' ? all.sort((x, y) => L.starCost(S, x) - L.starCost(S, y))[0] : all[(seed * 7 + S.heaven.on.filter(o => o === 1).length * 5) % all.length];
        if (!light(i)) break; n++; did.stern = (did.stern || 0) + 1; continue;
      }
      if (!a.target || a.have < a.want || (a.target === 'shade' && shade === 'nie') || (a.id === 'schnuppe' && !meteor)) {
        if (a.target === 'shade' || a.id === 'schnuppe') { const q = L.nextStar(S); if (q.star >= 0 && !q.bots && light(q.star)) { n++; continue; } }
        break;
      }
      if (!(a.target === 'star' ? light(L.nextStar(S).star) : follow(L, S, a, { way, sign }))) break;
      did[a.id] = (did[a.id] || 0) + 1; n++;
    }
    if (S.full > f) at.push(sec);
    if (!n) idle++;
  }
  did.wunsch = S.kept;
  return { min: sec / 60, idle: idle / sec, lost, at, S, did };
}
module.exports = { follow, workshop, land, sky };

if (require.main === module) {
  const code = ['data', 'licht-regeln'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8').replace("'use strict';", '')).join('\n');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const { L, makeRand } = vm.runInThisContext(code + ';({ L: LichtRegeln, makeRand })');
  if (process.env.WERTE) { const w = JSON.parse(process.env.WERTE); for (const k of Object.keys(w)) (k in L.TUNE ? L.TUNE : L.SKYWARD)[k] = w[k]; }
  const games = +process.argv[2] || 6, level = process.argv[3] || 'normal', mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  const time = opt => mean([...Array(games).keys()].map(k => workshop(L, makeRand, level, k + 1, opt).min));
  const ways = ['form', 'farbe'].flatMap(a => ['band', 'atelier'].flatMap(b => ['laden', 'stube'].map(c => [a, b, c])));
  console.log(`Werkstatt (${level}), Minuten je Weg`.padEnd(38) + ways.map(w => w.map(k => k.slice(0, 3)).join('-').padStart(12)).join(''));
  for (const town of Object.keys(L.TOWNS)) { const t = ways.map(way => time({ town, way })), low = Math.min(...t); console.log(town.padEnd(38) + t.map(m => (m.toFixed(1) + (m === low ? '*' : ' ')).padStart(12)).join('')); }
  const way = ['form', 'band', 'stube'];
  for (const [name, opt] of [['mit Hinweisen', { way }], ['ohne Aufträge', { way, job: 'nie' }], ['immer einfache Kerzen', { way, kind: 'einfach' }], ['immer feine Kerzen', { way, kind: 'fein' }]]) console.log(name.padEnd(38) + time(opt).toFixed(1));
  const lands = opt => { const l = [...Array(games * 2).keys()].map(k => land(L, makeRand, level, k + 1, opt)); return `${mean(l.map(r => r.min)).toFixed(1).padStart(5)} min (hell nach ${mean(l.map(r => r.allLit)).toFixed(1)}, ${mean(l.map(r => r.broken)).toFixed(1)} Sturmschäden, ohne Handgriff ${Math.round(100 * mean(l.map(r => r.idle)))} %)`; };
  console.log(`\nLand (${level})`);
  for (const [name, opt] of [['mit Hinweisen', {}], ['billigste Leitung zuerst', { road: 'billig' }], ['größter Ort zuerst', { road: 'gross' }], ['Leitungen nach Zufall', { road: 'zufall' }], ['mit zweiten Wegen', { ring: true }], ['nie sichern', { secure: false }], ['nie flicken', { repair: false }],
    ...['fluegel', 'netz'].flatMap(a => ['led', 'trupp'].map(b => [`${a} und ${b}`, { way: [a, b] }]))]) console.log(name.padEnd(30) + lands(opt));
  const q = land(L, makeRand, level, 1); console.log(`Eine Partie: ` + Object.entries(q.did).map(([k, n]) => `${k} ${n}`).join(', ') + '\n');
  const skies = opt => { const l = [...Array(games * 3).keys()].map(k => sky(L, makeRand, level, k + 1, opt)); return `${mean(l.map(r => r.min)).toFixed(1).padStart(5)} min (Bilder nach ${[0, 1, 2, 3].map(n => Math.round(mean(l.map(r => r.at[n] || r.min * 60)))).join('/')} s, ${mean(l.map(r => r.lost)).toFixed(1)} Sterne verloren, ohne Handgriff ${Math.round(100 * mean(l.map(r => r.idle)))} %)`; };
  console.log(`Himmel (${level})`);
  for (const [name, opt] of [['mit Hinweisen', {}], ['billigster Stern zuerst', { star: 'billig' }], ['Sterne nach Zufall', { star: 'zufall' }], ['Aufgaben nach Zufall', { task: 'zufall' }], ['nie umteilen', { swap: false }], ['nur Nester', { task: 'nest' }], ['nur Linsen', { task: 'linse' }], ['nur Wachen', { task: 'wache' }], ['alles nach Zufall', { star: 'zufall', task: 'zufall' }], ['Schatten nie vertreiben', { shade: 'nie' }], ['Schatten immer vertreiben', { shade: 'immer' }], ['ohne Sternschnuppen', { meteor: false }],
    ...['schwarm', 'spiegel'].flatMap(a => ['besen', 'prisma'].map(b => [`${a} und ${b}`, { way: [a, b] }]))]) console.log(name.padEnd(30) + skies(opt));
  console.log('Eine Partie: ' + Object.entries(sky(L, makeRand, level, 1).did).map(([k, n]) => `${k} ${n}`).join(', ') + '\n');
  const r = workshop(L, makeRand, level, 1, { way });
  console.log(`Eine Partie: ${r.min.toFixed(1)} min, ${Math.round(100 * r.idle)} % der Sekunden ohne Handgriff, ${r.S.kept} Aufträge erfüllt; ` + Object.entries(r.did).map(([k, n]) => `${k} ${n}`).join(', '));
}
