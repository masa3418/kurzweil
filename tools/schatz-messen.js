'use strict';
// Misst, wie schwer die Welten im Schatzgräber sind – nur für die Entwicklung, nicht Teil des Spiels.
//   node tools/schatz-messen.js [Partien je Welt] [Welt]
// Der Testspieler ist umsichtig, kennt aber nur, was seine Lampe schon gezeigt hat: Er deutet das Funkeln, meidet gesehene Gefahren,
// kehrt rechtzeitig um und kauft ein. Balken und Dynamit benutzt er nicht.
const fs = require('fs'), path = require('path'), vm = require('vm');

// Der Testspieler ist der Vorspieler aus dem Musikkino (js/vorspieler.js)
function player(R, S, next) {
  const M = {}, stats = { hurt: {}, steps: 0 };
  for (; stats.steps < 20000 && (S.status === 'neu' || S.status === 'laeuft'); stats.steps++) {
    const a = next(S, M);
    if (!a) { stats.stuck = true; break; }
    if (a.buy) { R.buy(S, a.buy); continue; }
    const r = R.act(S, a.dir);
    if (r) for (const e of r.ev) if (e.what === 'schaden') stats.hurt[e.why] = (stats.hurt[e.why] || 0) + 1;
    if (r && r.winter) stats.winter = true;
  }
  return stats;
}
module.exports = player;

if (require.main === module) {
  const code = ['data', 'schatz-regeln', 'vorspieler'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const { R, V, makeRand } = new vm.Script(code.replace(/^'use strict';/, '') + ';({ R: SchatzRegeln, V: Vorspieler, makeRand })').runInThisContext();
  const games = +process.argv[2] || 40;
  // Werte zum Ausprobieren, zum Beispiel: node tools/schatz-messen.js 40 gross '{"days":4}'
  if (process.argv[4]) Object.assign(R.LEVELS[process.argv[3]], JSON.parse(process.argv[4]));
  for (const level of process.argv[3] ? [process.argv[3]] : Object.keys(R.LEVELS)) {
    let won = 0, days = [], points = 0, winter = 0, stuck = 0, make = 0; const hurt = {}, chests = [0, 0, 0, 0];
    for (let g = 0; g < games; g++) {
      const t0 = Date.now(), S = R.create(level, makeRand(g + 1)); make = Math.max(make, Date.now() - t0);
      const s = player(R, S, V.schatz.next);
      if (S.status === 'gewonnen') { won++; days.push(S.day); }
      points += S.points; winter += !!s.winter; stuck += !!s.stuck; chests[S.chests]++;
      for (const k of Object.keys(s.hurt)) hurt[k] = (hurt[k] || 0) + s.hurt[k];
    }
    days.sort((a, b) => a - b);
    console.log(`${level.padEnd(9)} gewonnen ${Math.round(100 * won / games)} % · Tage ${days[0]}–${days[days.length - 1]}, mittel ${days[days.length >> 1]} · Winter ${winter} · fest ${stuck} · Truhen ${chests.join('/')} · Punkte ${Math.round(points / games)} · Treffer je Partie ${Object.entries(hurt).map(([k, n]) => k + ' ' + (n / games).toFixed(1)).join(', ') || '–'} · längste Erzeugung ${make} ms`);
  }
}
