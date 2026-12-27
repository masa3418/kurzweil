'use strict';
// ---------------------------------------------------------------------------
// Fünf Würfel – Regeln (ohne Oberfläche, geprüft in tools/test.js)
// Je Zug bis zu drei Würfe, dazwischen darf man Würfel liegen lassen (hold). Danach kommt das Ergebnis in ein freies Feld des Blatts.
// sheet: zwei Blätter, je Feld die Punkte oder null. turn: 1 oder 2. Der Computer würfelt mit derselben Funktion wie man selbst (roll) und
// entscheidet nur, was er liegen lässt und wohin er schreibt.
// ---------------------------------------------------------------------------
const WuerfelRegeln = (() => {
  const LEVELS = { leicht: { skill: 0 }, mittel: { skill: 1 }, schwer: { skill: 2 }, zuzweit: { two: true } };
  // 0–5: Einser bis Sechser, dann Dreierpasch, Viererpasch, volles Haus, kleine und große Straße, Fünfling, Alles zählt
  const FIELDS = 13, BONUS = 35, NEED = 63, ROLLS = 3;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const two = S => !!LEVELS[S.level].two;
  const total = d => d.reduce((a, b) => a + b, 0);

  function value(f, dice) {
    const n = [0, 0, 0, 0, 0, 0, 0]; dice.forEach(d => { n[d]++; });
    const most = Math.max(...n), long = [1, 2, 3, 4, 5, 6].reduce(([best, run], d) => (n[d] ? [Math.max(best, run + 1), run + 1] : [best, 0]), [0, 0])[0];
    if (f < 6) return (f + 1) * n[f + 1];
    return [most >= 3 ? total(dice) : 0, most >= 4 ? total(dice) : 0, (most === 3 && n.includes(2)) || most === 5 ? 25 : 0, long >= 4 ? 30 : 0, long >= 5 ? 40 : 0, most === 5 ? 50 : 0, total(dice)][f - 6];
  }
  const upper = sheet => sheet.slice(0, 6).reduce((a, v) => a + (v || 0), 0);
  const score = sheet => sheet.reduce((a, v) => a + (v || 0), 0) + (upper(sheet) >= NEED ? BONUS : 0);

  function create(level, rand) {
    return { v: 1, level, status: 'neu', t: 0, dice: [1, 2, 3, 4, 5].map(() => 1 + Math.floor(rand() * 6)), hold: [0, 0, 0, 0, 0], rolls: 0, turn: two({ level }) || rand() < .5 ? 1 : 2, sheet: [1, 2].map(() => new Array(FIELDS).fill(null)), points: 0 };
  }
  function roll(S, rand) {
    if (!playing(S) || S.rolls >= ROLLS || (S.rolls && S.hold.every(h => h))) return false;
    S.status = 'laeuft';
    S.dice = S.dice.map((d, i) => (S.rolls && S.hold[i] ? d : 1 + Math.floor(rand() * 6)));
    if (!S.rolls) S.hold = [0, 0, 0, 0, 0];
    S.rolls++;
    return true;
  }
  function keep(S, i) {
    if (!playing(S) || !S.rolls || S.rolls >= ROLLS || !isInt(i, 0, 4)) return false;
    S.hold[i] = S.hold[i] ? 0 : 1;
    return true;
  }
  const canWrite = (S, f) => playing(S) && S.rolls > 0 && isInt(f, 0, FIELDS - 1) && S.sheet[S.turn - 1][f] === null;
  function write(S, f) {
    if (!canWrite(S, f)) return false;
    S.sheet[S.turn - 1][f] = value(f, S.dice);
    S.points = score(S.sheet[0]);
    S.rolls = 0; S.hold = [0, 0, 0, 0, 0]; S.turn = 3 - S.turn;
    if (S.sheet.every(s => s.every(v => v !== null))) { const [a, b] = S.sheet.map(score); S.status = a > b || two(S) ? 'gewonnen' : 'verloren'; }
    return true;
  }

  // ---------------------------------------------------------------- Computer: rechnet alle Möglichkeiten eines Zugs durch
  // Alle Würfe als sortierte Fünfer, dazu alle Teilmengen, die man liegen lassen kann, und wie wahrscheinlich daraus welcher Wurf wird
  let table = null;
  function tables() {
    if (table) return table;
    const hands = [], keeps = new Map(), make = (len, from, cur, out) => { if (cur.length === len) { out.push(cur.join('')); return; } for (let d = from; d <= 6; d++) make(len, d, [...cur, d], out); };
    make(5, 1, [], hands);
    for (let len = 5; len >= 0; len--) { const list = []; make(len, 1, [], list); list.forEach(k => keeps.set(k, len === 5 ? [[k, 1]] : null)); }
    const next = k => {                         // Verteilung der fertigen Würfe, wenn k liegen bleibt
      if (keeps.get(k)) return keeps.get(k);
      const sum = new Map(); for (let d = 1; d <= 6; d++) for (const [h, p] of next([...k, d].sort().join(''))) sum.set(h, (sum.get(h) || 0) + p / 6);
      keeps.set(k, [...sum]); return keeps.get(k);
    };
    const subs = h => { const out = new Set(); for (let m = 0; m < 32; m++) out.add([...h].filter((_, i) => m >> i & 1).join('')); return [...out]; };
    hands.forEach(h => subs(h).forEach(next));
    return table = { hands, keeps, subs: new Map(hands.map(h => [h, subs(h)])) };
  }
  // Was ein Feld im Schnitt einbringt: So viel verschenkt, wer es zu früh für wenig hergibt
  const PAR = [2.1, 5.3, 8.6, 12.2, 15.7, 19.2, 21.7, 13.1, 22.6, 29.5, 32.7, 16.9, 22];
  function worth(S, f, dice, skill) {
    const v = value(f, dice);
    if (skill < 2) return v;
    return v - PAR[f] + (f < 6 ? (v / (f + 1) - 3) * (f + 1) * .28 + 1.4 : 0);      // oben mitzählen, wie nah der Bonus rückt
  }
  // Nächste Handlung des Spielers am Zug: { roll: true, hold } oder { write: Feld }
  function plan(S, skill = LEVELS[S.level].skill ?? 2) {
    if (!S.rolls) return { roll: true, hold: [0, 0, 0, 0, 0] };
    const { hands, keeps, subs } = tables(), open = [...Array(FIELDS).keys()].filter(f => S.sheet[S.turn - 1][f] === null), dig = h => [...h].map(Number);
    const field = h => open.reduce((a, f) => { const w = worth(S, f, dig(h), skill); return w > a[1] ? [f, w] : a; }, [open[0], -1e9]);
    const now = [...S.dice].sort().join(''), write = { write: field(now)[0] };
    if (S.rolls >= ROLLS) return write;
    let val = new Map(hands.map(h => [h, field(h)[1]]));
    const mean = (k, v) => keeps.get(k).reduce((a, [h, p]) => a + p * v.get(h), 0);
    // „Leicht“ rechnet nicht: Es lässt liegen, was am häufigsten da ist, und nimmt sofort, was fertig ist
    if (!skill) {
      const n = d => S.dice.filter(x => x === d).length, most = [6, 5, 4, 3, 2, 1].reduce((a, d) => (n(d) > n(a) ? d : a), 6);
      return n(most) === 5 || open.some(f => f > 7 && f < 12 && value(f, S.dice)) ? write : stay(S, new Array(n(most)).fill(most));
    }
    if (S.rolls === 1) { const seen = new Map(), m = k => { if (!seen.has(k)) seen.set(k, mean(k, val)); return seen.get(k); }; val = new Map(hands.map(h => [h, Math.max(...subs.get(h).map(m))])); }
    const best = subs.get(now).reduce((a, k) => { const w = mean(k, val); return w > a[1] + 1e-9 || (w > a[1] - 1e-9 && k.length > a[0].length) ? [k, w] : a; }, ['', -1e9])[0];
    if (best.length === 5) return write;
    return stay(S, dig(best));
  }
  const stay = (S, left) => {
    return { roll: true, hold: S.dice.map(d => { const i = left.indexOf(d); if (i < 0) return 0; left.splice(i, 1); return 1; }) };
  };

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !intList(raw.dice, 5, 1, 6) || !intList(raw.hold, 5, 0, 1) || !isInt(raw.rolls, 0, ROLLS) || !isInt(raw.turn, 1, 2)) return null;
    if (!Array.isArray(raw.sheet) || raw.sheet.length !== 2 || !raw.sheet.every(s => Array.isArray(s) && s.length === FIELDS && s.every((v, f) => v === null || (isInt(v, 0, 50) && (f > 5 || v % (f + 1) === 0))))) return null;
    const [a, b] = raw.sheet.map(s => s.filter(v => v !== null).length), full = a + b === 2 * FIELDS;
    if (Math.abs(a - b) > 1 || full !== !playing(raw)) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, dice: raw.dice.slice(), hold: raw.hold.slice(), rolls: raw.rolls, turn: raw.turn, sheet: raw.sheet.map(s => s.slice()), points: score(raw.sheet[0]) };
  }
  return { LEVELS, FIELDS, BONUS, NEED, ROLLS, two, value, upper, score, create, roll, keep, canWrite, write, plan, sanitize };
})();
