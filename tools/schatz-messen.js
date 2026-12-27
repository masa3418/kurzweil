'use strict';
// Misst, wie schwer die Welten im Schatzgräber sind – nur für die Entwicklung, nicht Teil des Spiels.
//   node tools/schatz-messen.js [Partien je Welt] [Welt]
// Der Testspieler ist umsichtig, kennt aber nur, was seine Lampe schon gezeigt hat: Er deutet das Funkeln, meidet gesehene Gefahren,
// kehrt rechtzeitig um und kauft ein. Balken und Dynamit benutzt er nicht, die Seilwinde schon. TIEF=99 davor: kehrt in der Expedition nie freiwillig heim.
const fs = require('fs'), path = require('path'), vm = require('vm');

// Der Testspieler ist der Vorspieler aus dem Musikkino (js/vorspieler.js)
function player(R, S, V, rand) {
  const M = process.env.TIEF ? { brave: +process.env.TIEF } : {}, stats = { hurt: {}, steps: 0, back: 0, blocked: 0 };
  for (; stats.steps < 20000 && (S.status === 'neu' || S.status === 'laeuft'); stats.steps++) {
    const a = V.next(S, M, rand);
    if (!a) { stats.stuck = true; if (process.env.ZEIG) console.log(S.level, 'Schicht', S.layer, 'Truhen', S.chests, 'Kraft', S.power, 'Zelt', S.at === R.tent(S)); break; }
    const r = V.play(S, a);
    if (r && r.ev) for (const e of r.ev) { if (e.what === 'schaden') stats.hurt[e.why] = (stats.hurt[e.why] || 0) + 1; if (e.what === 'einsturz') stats.blocked++; }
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
    let won = 0, days = [], steps = [], points = 0, winter = 0, stuck = 0, make = 0, blocked = 0; const hurt = {}, layers = [], mid = l => l.sort((a, b) => a - b)[l.length >> 1];
    for (let g = 0; g < games; g++) {
      const t0 = Date.now(), S = R.create(level, makeRand(g + 1)); make = Math.max(make, Date.now() - t0);
      const s = player(R, S, V.schatz, makeRand(g + 500));
      if (S.status === 'gewonnen') { won++; days.push(S.day); steps.push(s.steps); }
      points += S.points; winter += !!s.winter; stuck += !!s.stuck; blocked += s.blocked; layers[S.layer] = (layers[S.layer] || 0) + 1;
      for (const k of Object.keys(s.hurt)) hurt[k] = (hurt[k] || 0) + s.hurt[k];
    }
    console.log(`${level.padEnd(10)} Siege ${Math.round(100 * won / games)} % · Züge ${mid(steps)} (${steps[0]}–${steps[steps.length - 1]}) · Tage ${mid(days)} · Winter ${winter}, fest ${stuck} von ${games} · Punkte ${Math.round(points / games)} · Einstürze ${(blocked / games).toFixed(1)} · Treffer ${Object.entries(hurt).map(([k, n]) => k + ' ' + (n / games).toFixed(2)).join(', ') || '–'}${R.LEVELS[level].layers ? ' · Schichten ' + layers.slice(1).map((n, k) => `${k + 1}: ${n || 0}`).join(', ') : ''} · Erzeugung bis ${make} ms`);
  }
}
