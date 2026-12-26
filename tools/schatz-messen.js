'use strict';
// Misst, wie schwer die Welten im Schatzgräber sind – nur für die Entwicklung, nicht Teil des Spiels.
//   node tools/schatz-messen.js [Partien je Welt] [Welt]
// Der Testspieler ist umsichtig, kennt aber nur, was seine Lampe schon gezeigt hat: Er deutet das Funkeln, meidet gesehene Gefahren,
// kehrt rechtzeitig um und kauft ein. Balken und Dynamit benutzt er nicht.
const fs = require('fs'), path = require('path'), vm = require('vm');

function player(R, S, { margin = 8 } = {}) {
  const w = S.w, near = (i, r) => R.near(S, i, r), stats = { hurt: {}, steps: 0 };
  const enter = i => {
    if (!S.seen[i]) return 4;
    const c = S.cells[i];
    if (c === R.GRUND || c === R.LAVA || c === R.GAS || (c === R.KAMMER && S.chests < R.CHESTS)) return 0;
    return (R.ENTER[c] || R.hitsFor(S, i) + 1) + (S.seen[i - w] && S.cells[i - w] === R.GEROELL ? 7 : 0);
  };
  const want = [['pick', 1], ['food', 1], ['map', 1], ['lamp', 1], ['bag', 1], ['pick', 2], ['map', 2], ['food', 2], ['map', 3]];
  const have = { pick: () => S.pick - 1, food: () => S.food, map: () => S.maps, lamp: () => S.lamp, bag: () => S.bags };
  let shopped = -1;
  for (; stats.steps < 20000 && (S.status === 'neu' || S.status === 'laeuft'); stats.steps++) {
    if (S.at === R.tent(S) && shopped !== S.day) {
      shopped = S.day;
      for (const [what, n] of want) if (have[what]() < n && R.goods(S).includes(what) && R.price(S, what) && !R.buy(S, what)) break;
    }
    const from = R.costs(S, S.at, enter), open = R.wayHome(S), way = open < 0 ? R.digHome(S) : open;
    let goal = -1, best = Infinity;
    const offer = (i, score) => { if (from[i] >= 0 && score < best) { best = score; goal = i; } };
    if (S.chests === R.CHESTS) { const k = S.cells.indexOf(R.KAMMER); if (k >= 0) offer(k, 0); }
    else {
      S.cells.forEach((c, i) => { if (S.seen[i] && c === R.TRUHE) offer(i, from[i] - 1000); });
      if (goal < 0) {
        // Wo kann noch eine Truhe liegen? Nicht dort, wo ein gesehener Würfel in der Nähe nicht funkelt.
        const maybe = S.cells.map((c, i) => {
          if (S.seen[i] || i < 4 * w) return 0;
          let hint = 1;
          for (const k of near(i, R.GLITTER)) if (S.seen[k] && R.solid(S.cells[k]) && S.cells[k] !== R.GRUND) { if (!R.glitters(S, k)) return 0; hint = 40; }
          return hint;
        });
        maybe.forEach((m, i) => { if (S.seen[i] || from[i] < 0) return; const gain = near(i, 1).reduce((n, k) => n + maybe[k], 0); if (gain) offer(i, (from[i] + 6) / gain); });
      }
      if (best > -500) S.cells.forEach((c, i) => { if (S.seen[i] && c >= R.KOHLE && c <= R.JUWEL && from[i] >= 0 && from[i] <= R.VALUE[c] / 2.5 && (!R.room(S) || S.bag.length < R.room(S))) offer(i, from[i] / 1000 - 400); });
    }
    if (goal < 0) S.cells.forEach((c, i) => { if (!S.seen[i]) offer(i, from[i]); });
    const tired = S.power <= way + margin && S.at !== R.tent(S) && !(S.chests >= R.CHESTS - (R.LEVELS[S.level].vault ? 0 : 1) && goal >= 0 && S.seen[goal] && [R.TRUHE, R.KAMMER].includes(S.cells[goal]) && from[goal] * 1.8 + 6 < S.power);
    let to = -1;
    if (tired || goal < 0) { const p = R.path(S, R.tent(S)); if (p && p.length) to = p[0]; else goal = R.tent(S); }
    if (to < 0) { const d = R.costs(S, goal, enter); to = R.around(S, S.at).find(n => enter(n) && d[n] >= 0 && d[n] + enter(n) === d[S.at]); }
    if (to === undefined || to < 0) { stats.stuck = true; break; }
    const r = R.act(S, Object.keys(R.DIRS).find(d => R.neighbor(S, S.at, d) === to));
    if (r) for (const e of r.ev) if (e.what === 'schaden') stats.hurt[e.why] = (stats.hurt[e.why] || 0) + 1;
    if (r && r.winter) stats.winter = true;
  }
  return stats;
}
module.exports = player;

if (require.main === module) {
  const code = ['data', 'schatz-regeln'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const { R, makeRand } = new vm.Script(code.replace(/^'use strict';/, '') + ';({ R: SchatzRegeln, makeRand })').runInThisContext();
  const games = +process.argv[2] || 40;
  // Werte zum Ausprobieren, zum Beispiel: node tools/schatz-messen.js 40 gross '{"days":4}'
  if (process.argv[4]) Object.assign(R.LEVELS[process.argv[3]], JSON.parse(process.argv[4]));
  for (const level of process.argv[3] ? [process.argv[3]] : Object.keys(R.LEVELS)) {
    let won = 0, days = [], points = 0, winter = 0, stuck = 0, make = 0; const hurt = {}, chests = [0, 0, 0, 0];
    for (let g = 0; g < games; g++) {
      const t0 = Date.now(), S = R.create(level, makeRand(g + 1)); make = Math.max(make, Date.now() - t0);
      const s = player(R, S);
      if (S.status === 'gewonnen') { won++; days.push(S.day); }
      points += S.points; winter += !!s.winter; stuck += !!s.stuck; chests[S.chests]++;
      for (const k of Object.keys(s.hurt)) hurt[k] = (hurt[k] || 0) + s.hurt[k];
    }
    days.sort((a, b) => a - b);
    console.log(`${level.padEnd(9)} gewonnen ${Math.round(100 * won / games)} % · Tage ${days[0]}–${days[days.length - 1]}, mittel ${days[days.length >> 1]} · Winter ${winter} · fest ${stuck} · Truhen ${chests.join('/')} · Punkte ${Math.round(points / games)} · Treffer je Partie ${Object.entries(hurt).map(([k, n]) => k + ' ' + (n / games).toFixed(1)).join(', ') || '–'} · längste Erzeugung ${make} ms`);
  }
}
