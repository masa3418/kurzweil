'use strict';
// ---------------------------------------------------------------------------
// Vorspieler – spielt die achtzehn Spiele von selbst, für das Musikkino (kino.js). Ohne Oberfläche, geprüft in tools/test.js.
// Je Spiel: create(narrow) sucht eine sehenswerte Partie aus, next(S, M) liefert den nächsten Handgriff oder null (nichts geht mehr).
// M ist das Gedächtnis des Spielers für diese Partie ({} am Anfang). Mit Absicht macht er hin und wieder Fehler – sonst wäre es langweilig.
// ---------------------------------------------------------------------------
const Vorspieler = (() => {
  const any = (list, rand) => list[Math.floor(rand() * list.length)];

  // ---------------------------------------------------------------- Minenfeld: nur aus offenen Zahlen schließen, sonst raten
  const minen = {
    create: (narrow, rand) => MinenRegeln.create(!narrow && rand() < .35 ? 'schwer' : 'mittel', narrow),
    next(S, M, rand) {
      const R = MinenRegeln, xy = i => [i % S.w, Math.floor(i / S.w)];
      if (S.status === 'neu') return { open: M.at = Math.floor(S.h / 2) * S.w + Math.floor(S.w / 2) };
      const facts = [];
      S.open.forEach((o, i) => {
        if (!o) return;
        const nb = R.neighbors(S, i), rest = nb.filter(k => !S.open[k] && !S.flag[k]);
        if (rest.length) facts.push({ rest, n: R.count(S, i) - nb.reduce((a, k) => a + S.flag[k], 0) });
      });
      const safe = new Set(), mine = new Set(), learn = (rest, n) => { if (!n) rest.forEach(k => safe.add(k)); else if (n === rest.length) rest.forEach(k => mine.add(k)); };
      facts.forEach(f => learn(f.rest, f.n));
      // Liegt eine Gruppe ganz in einer anderen, verrät der Unterschied etwas über den Rest
      if (!safe.size && !mine.size) for (const a of facts) for (const b of facts) if (a !== b && a.rest.length < b.rest.length && a.rest.every(k => b.rest.includes(k))) learn(b.rest.filter(k => !a.rest.includes(k)), b.n - a.n);
      // Einmal je Partie juckt es ihn in den Fingern: ein Klick ins Blaue
      M.n = (M.n || 0) + 1;
      if (!M.rash && M.n > 45 && facts.length && rand() < .012) { M.rash = true; return { open: M.at = any(any(facts, rand).rest, rand), guess: true, rash: true }; }
      // in der Nähe weitermachen, wie ein Mensch
      const [x, y] = xy(M.at || 0), near = set => [...set].sort((a, b) => Math.hypot(xy(a)[0] - x, xy(a)[1] - y) - Math.hypot(xy(b)[0] - x, xy(b)[1] - y))[0];
      if (mine.size || safe.size) { const i = near([...mine, ...safe]); M.at = i; return mine.has(i) ? { flag: i } : { open: i }; }
      const left = [...S.open.keys()].filter(i => !S.open[i] && !S.flag[i]), risk = new Map(left.map(i => [i, R.minesLeft(S) / left.length]));
      facts.forEach(f => f.rest.forEach(k => risk.set(k, Math.max(f.n / f.rest.length, risk.get(k)))));
      const low = Math.min(...risk.values());
      return { open: M.at = any(left.filter(i => risk.get(i) === low), rand), guess: true };
    },
  };

  // ---------------------------------------------------------------- Solitär: nach den Tipps, am liebsten mit Karten, die aufgehen
  const solitaer = {
    create(narrow, rand) {
      const R = SolitaerRegeln;
      let seed = 0;
      for (let k = 0; k < 25; k++) {
        seed = Math.floor(rand() * 4294967296);
        const S = R.create('eins', seed);
        for (let n = 0; n < 260 && !R.canFinish(S); n++) { const h = R.hint(S); if (!h) break; S.undo = []; if (h.draw) R.draw(S); else R.move(S, h.from, h.to); }
        if (R.canFinish(S)) break;
      }
      return R.create('eins', seed);
    },
    next(S, M, rand) {
      const R = SolitaerRegeln;
      M.n = (M.n || 0) + 1;
      if (M.n > 500) return null;
      if (R.canFinish(S)) return { finish: true };
      const h = R.hint(S);
      // Hin und wieder übersieht er den besten Zug und zieht lieber eine Karte
      if (h && !h.draw && S.stock.length && (M.miss || 0) < 4 && rand() < .07) { M.miss = (M.miss || 0) + 1; return { draw: true, oops: true }; }
      return h;
    },
  };

  // ---------------------------------------------------------------- Sudoku: nächste sichere Ziffer, ab und zu erst eine falsche
  const sudoku = {
    create: (narrow, rand) => SudokuRegeln.create(any(['leicht', 'mittel'], rand), Math.floor(rand() * 4294967296)),
    next(S, M, rand) {
      const R = SudokuRegeln, h = R.hint(S);
      if (!h) return null;
      if (h.wrong !== undefined) return { i: h.wrong, d: S.sol[h.wrong], fix: true };
      const seen = R.PEERS[h.i].map(k => S.val[k]).filter(d => d);
      return rand() < .06 && seen.length ? { i: h.i, d: any(seen, rand), slip: true } : { i: h.i, d: h.d };
    },
  };

  // ---------------------------------------------------------------- Verdoppeln: jeden Zug und den schlimmsten neuen Stein durchdenken
  const value = v => (v ? Math.log2(v) : 0);
  function worth(cells, n) {
    let sum = 0;
    for (let a = 0; a < n; a++) for (const row of [cells.slice(a * n, a * n + n), Array.from({ length: n }, (_, b) => cells[b * n + a])]) {
      let up = 0, down = 0;
      row.forEach((v, k) => {
        const q = value(v);
        if (!v) sum += 270;
        if (!k) return;
        const p = value(row[k - 1]);
        if (v && row[k - 1] === v) sum += 700;
        if (p > q) down += p ** 4 - q ** 4; else up += q ** 4 - p ** 4;
      });
      sum -= 47 * Math.min(up, down) + 11 * row.reduce((t, v) => t + value(v) ** 3.5, 0);
    }
    return sum;
  }
  function think(cells, n, deep) {
    const R = DoppeltRegeln;
    let best = null;
    for (const dir of R.DIRS) {
      const r = R.slide(cells, n, dir);
      if (!r) continue;
      let score = worth(r.next, n);
      if (deep) {
        const free = r.next.flatMap((v, i) => (v ? [] : [i])), some = free.filter((_, k) => k % Math.ceil(free.length / 6) === 0);
        score = some.reduce((t, i) => { const c = r.next.slice(); c[i] = 2; const b = think(c, n, deep - 1); return t + (b ? b.score : -4e5); }, 0) / some.length;
      }
      if (!best || score > best.score) best = { dir, score };
    }
    return best;
  }
  const doppelt = {
    // Die ersten Züge sind immer gleich: Die Vorstellung beginnt mitten in der Partie
    create(narrow, rand) {
      for (;;) {
        const S = DoppeltRegeln.create('normal', rand);
        while (S.status !== 'verloren' && Math.max(...S.cells) < 256) DoppeltRegeln.move(S, think(S.cells, S.n, 0).dir, rand);
        if (S.status === 'laeuft') { S.prev = null; return S; }
      }
    },
    next(S, M, rand) {
      const b = think(S.cells, S.n, S.cells.filter(v => !v).length > 5 ? 1 : 2);
      // Ab und zu rutscht der Finger in die falsche Richtung
      if (b && rand() < .012) { const other = ['links', 'rechts', 'hoch', 'runter'].filter(d => d !== b.dir && DoppeltRegeln.move(JSON.parse(JSON.stringify(S)), d, () => 0)); if (other.length) return { dir: any(other, rand), oops: true }; }
      return b && { dir: b.dir };
    },
  };

  // ---------------------------------------------------------------- Schiffe versenken: dieselbe Rechnung wie der Computergegner auf „Schwer“
  const schiffe = {
    create: (narrow, rand) => SchiffeRegeln.create(any(['mittel', 'schwer'], rand), rand, rand() < .5 ? 0 : 1),
    next(S, M, rand) {
      const R = SchiffeRegeln, side = S.sides[1];
      if (S.status === 'neu') { M.mix = (M.mix || 0) + 1; return M.mix < 3 ? { mix: true } : { go: true }; }
      return S.turn ? { wait: true } : { fire: R.aim(R.view(side), R.left(side), 'schwer', rand) };
    },
  };

  // ---------------------------------------------------------------- Schlange: kürzester Weg zum Futter, solange der Rückweg offen bleibt.
  // Ab M.brave Punkten wird sie übermütig und schaut nicht mehr hinter sich.
  function reach(from, to, wall) {
    const { N, DIRS } = SchlangeRegeln, prev = new Array(N * N).fill(-1), todo = [from];
    prev[from] = from;
    for (let k = 0; k < todo.length; k++) for (const [dx, dy] of Object.values(DIRS)) {
      const i = todo[k], x = i % N + dx, y = Math.floor(i / N) + dy, n = y * N + x;
      if (x < 0 || y < 0 || x >= N || y >= N || prev[n] >= 0 || (wall.has(n) && n !== to)) continue;
      prev[n] = i;
      if (n === to) { const way = []; for (let j = n; j !== from; j = prev[j]) way.unshift(j); return { way, size: todo.length }; }
      todo.push(n);
    }
    return { way: null, size: todo.length };
  }
  const schlange = {
    create(narrow, rand) {
      const R = SchlangeRegeln;
      for (;;) {
        const S = R.create('flott', rand), M = { brave: 99 };
        while (S.status !== 'verloren' && S.points < 9) { R.steer(S, schlange.next(S, M, rand).dir); R.step(S, rand); }
        if (S.status === 'laeuft') return S;
      }
    },
    next(S, M, rand) {
      const { N, DIRS } = SchlangeRegeln, s = S.snake, head = s[0];
      M.brave = M.brave || 45 + Math.floor(rand() * 60);
      if (M.fed !== S.points) { M.fed = S.points; M.idle = 0; }
      M.idle++;                                 // zu lange nichts gefressen: dann eben mit Risiko
      const dirTo = i => Object.keys(DIRS).find(d => head % N + DIRS[d][0] === i % N && Math.floor(head / N) + DIRS[d][1] === Math.floor(i / N));
      const { way } = reach(head, S.food, new Set(s.slice(0, -1)));
      if (way) {
        const later = [...way.slice().reverse(), ...s].slice(0, s.length + 1);         // so läge sie nach dem Fressen
        if (S.points >= M.brave || M.idle > 350 || reach(later[0], later[later.length - 1], new Set(later.slice(0, -1))).way) return { dir: dirTo(way[0]) };
      }
      // Umweg: dorthin, wo der Schwanz erreichbar bleibt, möglichst weit weg von ihm
      let best = null;
      for (const [d, [dx, dy]] of Object.entries(DIRS)) {
        const x = head % N + dx, y = Math.floor(head / N) + dy, i = y * N + x;
        if (x < 0 || y < 0 || x >= N || y >= N || s.slice(0, -1).includes(i)) continue;
        const body = [i, ...s.slice(0, -1)], r = reach(i, body[body.length - 1], new Set(body.slice(0, -1))), score = M.idle > 350 ? rand() : r.way ? 1000 + r.way.length : r.size;
        if (!best || score > best.score) best = { dir: d, score };
      }
      return best ? { dir: best.dir } : { dir: S.dir };       // eingekesselt: Augen zu
    },
  };

  // ---------------------------------------------------------------- Farbcode: eine Folge, die zu allen Antworten passt
  const farbcode = {
    create: (narrow, rand) => FarbcodeRegeln.create(any(['mittel', 'schwer', 'schwer'], rand), rand),
    next(S, M, rand) {
      const h = FarbcodeRegeln.hint(S, rand), L = FarbcodeRegeln.LEVELS[S.level];
      // Einmal je Partie rät er drauflos, obwohl die Antworten längst dagegen sprechen
      if (!M.oops && S.rows.length > 1 && S.rows.length < 5 && h.left > 1 && rand() < .45) { M.oops = true; return { guess: S.code.map(() => Math.floor(rand() * L.colors)), left: h.left, oops: true }; }
      return h.guess && { guess: h.guess, left: h.left };
    },
  };

  // ---------------------------------------------------------------- Paare finden: Gelb merkt sich viel, Violett ist zerstreut
  const paare = {
    create: (narrow, rand) => PaareRegeln.create(rand() < .7 ? 'zuzweit' : 'gross', rand),
    next(S, M, rand) {
      if (S.up.length === 2) return { wait: true };
      M.known = M.known || [new Map(), new Map()];
      const mind = M.known[S.turn - 1], shut = [...S.cards.keys()].filter(i => !S.found[i] && !S.up.includes(i));
      for (const m of M.known) for (const i of [...m.keys()]) if (S.found[i]) m.delete(i);
      let i;
      const fresh = shut.filter(k => !mind.has(k));
      if (S.up.length) i = shut.find(k => mind.get(k) === S.cards[S.up[0]]);
      else i = shut.find(k => mind.has(k) && shut.some(j => j !== k && mind.get(j) === mind.get(k)));
      const sure = i !== undefined;
      if (!sure) i = any(fresh.length ? fresh : shut, rand);
      M.known.forEach((m, p) => { if (rand() < (p ? .5 : .8)) m.set(i, S.cards[i]); });
      return { flip: i, sure };
    },
  };

  // ---------------------------------------------------------------- Schatzgräber: umsichtig, kennt aber nur, was seine Lampe schon gezeigt hat.
  // Er deutet das Funkeln, meidet gesehene Gefahren, kehrt rechtzeitig um und kauft ein. Mit ihm misst auch tools/schatz-messen.js.
  const schatz = {
    create: (narrow, rand) => SchatzRegeln.create(any(['klein', 'mittel', 'gross', 'expedition', 'expedition'], rand), rand),
    next(S, M, rand, margin = 11) {
      const R = SchatzRegeln, w = S.w, near = (i, r) => R.near(S, i, r);
      // Fundstücke in dieser Reihenfolge am liebsten; tiefer nur, solange die Tage noch für eine Schicht reichen
      const LIKE = ['schaufel', 'stiefel', 'hammer', 'flasche', 'winde', 'laterne', 'helm', 'beutel', 'oelzeug', 'vogel', 'rute', 'kompass'];
      if (S.offer.length) return { choose: LIKE.find(id => S.offer.includes(id)) };
      if (S.trade) return { deal: S.money >= R.tradePrice(S) + (S.pick < 2 ? 30 : 0) && LIKE.indexOf(S.trade) < 9 };
      if (S.gate) return { deeper: R.limit(S) - S.day >= 0 && S.layer < (M.brave = M.brave || 2 + Math.floor((rand ? rand() : .5) * 4)) };
      const enter = i => {
        if (!S.seen[i]) return 4;
        const c = S.cells[i];
        if (c === R.GRUND || (c === R.LAVA && !M.bold) || (c === R.GAS && !R.has(S, 'vogel')) || (c === R.KAMMER && S.chests < R.CHESTS)) return 0;
        return R.work(S, i) + (S.seen[i - w] && S.cells[i - w] === R.GEROELL ? 7 : 0);
      };
      if (S.at === R.tent(S) && M.shopped !== S.day) {
        const have = { pick: S.pick - 1, food: S.food, map: S.maps, lamp: S.lamp, bag: S.bags };
        for (const [what, n] of [['pick', 1], ['food', 1], ['map', 1], ['lamp', 1], ['bag', 1], ['pick', 2], ['map', 2], ['food', 2], ['map', 3]]) {
          if (have[what] >= n || !R.goods(S).includes(what) || !R.price(S, what)) continue;
          if (R.canBuy(S, what)) return { buy: what };
          break;
        }
        M.shopped = S.day;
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
        if (best > -500) S.cells.forEach((c, i) => { if (S.seen[i] && c === R.KISTE && from[i] >= 0 && from[i] < 12) offer(i, from[i] / 40); });
          if (best > -500) S.cells.forEach((c, i) => { if (S.seen[i] && c >= R.KOHLE && c <= R.JUWEL && from[i] >= 0 && from[i] <= R.VALUE[c] / 2.5 && (!R.room(S) || S.bag.length < R.room(S))) offer(i, from[i] / 1000 - 400); });
      }
      if (goal < 0) S.cells.forEach((c, i) => { if (!S.seen[i]) offer(i, from[i]); });
      const tired = S.power <= way + margin && S.at !== R.tent(S) && !(S.chests >= R.CHESTS - (R.LEVELS[S.level].vault ? 0 : 1) && goal >= 0 && S.seen[goal] && [R.TRUHE, R.KAMMER].includes(S.cells[goal]) && from[goal] * 1.8 + 6 < S.power);
      if (tired && R.canUse(S, 'winch') && way > 14) return { use: 'winch' };
      let to = -1;
      if (tired || goal < 0) { const p = R.path(S, R.tent(S)); if (p && p.length) to = p[0]; else goal = R.tent(S); }
      if (to < 0) { const d = R.costs(S, goal, enter); to = R.around(S, S.at).find(n => enter(n) && d[n] >= 0 && d[n] + enter(n) === d[S.at]); }
      // Kein Weg mehr: notfalls durch die Lava
      if ((to === undefined || to < 0) && !M.bold) { M.bold = true; const a = schatz.next(S, M, rand, margin); M.bold = false; return a; }
      return to === undefined || to < 0 ? null : { dir: Object.keys(R.DIRS).find(d => R.neighbor(S, S.at, d) === to), home: tired };
    },
    // Handgriff nach den Regeln ausführen (ohne Oberfläche: Messung und Tests)
    play(S, a) {
      const R = SchatzRegeln;
      return a.choose ? R.choose(S, a.choose) : 'deal' in a ? R.deal(S, a.deal) : 'deeper' in a ? R.pass(S, a.deeper) : a.use ? R.use(S, a.use) : a.buy ? R.buy(S, a.buy) : R.act(S, a.dir);
    },
  };

  // ---------------------------------------------------------------- Kreuzworträtsel: am liebsten dort weiter, wo schon Buchstaben stehen
  const filled = (S, n, val) => Wortnetz.cellsOf(S.net, S.net.slots[n]).filter(i => val[i]).length;
  const kreuzwort = {
    create: (narrow, rand) => KreuzwortRegeln.create(narrow ? 'klein' : any(['klein', 'mittel'], rand), rand, LANG),
    next(S, M, rand) {
      const slots = S.net.slots, open = [...slots.keys()].filter(n => filled(S, n, S.val) < slots[n].word.length);
      if (!open.length) return null;
      const n = open.sort((a, b) => filled(S, b, S.val) - filled(S, a, S.val) || slots[a].i - slots[b].i)[0], word = slots[n].word;
      // Eine leere Zeile verleitet manchmal zu einem Schnellschuss
      const slip = !filled(S, n, S.val) && rand() < .5 ? any([...WOERTER[S.lang].keys()].filter(w => w.length === word.length && w !== word), rand) : '';
      return { slot: n, word, slip };
    },
  };

  // ---------------------------------------------------------------- Wörtergitter: von den Kreuzungen aus, ab und zu ein Wort, das nicht passt
  const gitter = {
    create: (narrow, rand) => GitterRegeln.create(narrow ? 'klein' : any(['klein', 'mittel'], rand), rand, LANG),
    next(S, M, rand) {
      const R = GitterRegeln, g = R.shown(S), there = R.placed(S), open = [...S.place.keys()].filter(n => there[n] !== S.net.slots[n].word);
      if (!open.length) return null;
      const n = open.sort((a, b) => filled(S, b, g) - filled(S, a, g))[0], word = S.net.slots[n].word;
      const no = S.net.slots.map(s => s.word).filter(w => w.length === word.length && !there.includes(w) && !R.fits(S, n, w));
      return { slot: n, word, slip: M.slip !== n && no.length && rand() < .25 ? (M.slip = n, any(no, rand)) : '' };
    },
  };

  // ---------------------------------------------------------------- Lichtermeer: tut, was der Ratgeber rät. target ist sein nächster Handgriff
  const licht = {
    create: (narrow, rand) => LichtRegeln.create('kurz', rand),
    next(S, M, rand) {
      const L = LichtRegeln;
      if (S.status === 'neu' || (S.phase === 1 && S.machine < 6)) { const a = L.advice(S); if (!a.target || a.target === 'pull' || a.have < a.want) return { target: 'pull' }; }
      const a = L.advice(S);
      // Manchmal verschläft er einen Sturm oder einen Schatten, das entscheidet sich je Gefahr nur einmal
      if (['guard', 'shade'].includes(a.target)) { const id = a.target === 'guard' ? S.map.storm : (S.heaven.front || S.heaven.shade).until; if (M.danger !== id) { M.danger = id; M.asleep = rand() < .35; } if (M.asleep) { const L2 = L.advice({ ...S, map: S.map && { ...S.map, safe: 1 }, heaven: S.heaven && { ...S.heaven, shade: null, front: null } }); return L2.target && L2.have >= L2.want ? { target: L2.target } : { wait: true }; } }
      return a.target && a.have >= a.want ? { target: a.target } : { wait: true };
    },
  };

  // ---------------------------------------------------------------- Bilderrätsel: immer die Linie, aus der am meisten folgt, Feld für Feld
  const bilder = {
    create: (narrow, rand) => BilderRegeln.create(any(['mittel', 'gross', 'gross', 'zeichen'], rand), rand),
    next(S, M, rand) {
      // Verzählt: ein Feld zu viel ausgemalt. Beim nächsten Handgriff fällt es ihm auf
      if (M.wrong !== undefined) { const i = M.wrong; delete M.wrong; return { i, v: 0, fix: true }; }
      if (M.todo && M.todo.length > 2 && (M.slips || 0) < 4 && rand() < .03) {
        const want = BilderRegeln.goal(S), n = BilderRegeln.size(S), near = [M.at - 1, M.at + 1, M.at - n, M.at + n].filter(i => i >= 0 && i < n * n && !want[i] && !S.val[i]);
        if (near.length) { M.slips = (M.slips || 0) + 1; M.wrong = any(near, rand); return { i: M.wrong, v: 1, slip: true }; }
      }
      if (!M.todo || !M.todo.length) { const h = BilderRegeln.hint(S); if (!h) return null; M.todo = [...h.cells.map(i => ({ i, v: 1 })), ...h.off.map(i => ({ i, v: 2 }))]; }
      const a = M.todo.shift(); if (a.v === 1) M.at = a.i; return a;
    },
  };

  // ---------------------------------------------------------------- Fünf Würfel: gegen den Computer, die ersten Runden sind schon gespielt
  const wuerfel = {
    create(narrow, rand) {
      const R = WuerfelRegeln, S = R.create(any(['mittel', 'schwer'], rand), rand);
      for (let done = 0; done < 12;) { const p = R.plan(S); if (p.write !== undefined) { R.write(S, p.write); done++; } else { S.hold = p.hold; R.roll(S, rand); } }
      return S;
    },
    next(S, M, rand) {
      const R = WuerfelRegeln;
      if (S.turn === 2) return { wait: true };
      if (!S.rolls) { M.bet = null; M.had = 0; return { roll: true }; }
      let p = R.plan(S, 2);
      // Übermut: Ein gutes Ergebnis liegt da, aber er will den Fünfling
      if (!M.bet && p.write !== undefined && S.rolls < R.ROLLS && rand() < .5) { const n = d => S.dice.filter(x => x === d).length, d = [6, 5, 4, 3, 2, 1].reduce((a, x) => (n(x) > n(a) ? x : a)); if (n(d) < 5) { M.bet = d; M.had = R.value(p.write, S.dice); M.shout = true; } }
      if (M.bet && S.rolls < R.ROLLS) p = { hold: S.dice.map(x => (x === M.bet ? 1 : 0)) };
      if (M.shout) { M.shout = false; return { think: true }; }
      if (p.write !== undefined) return { write: p.write, lost: !!M.bet && R.value(p.write, S.dice) < M.had };
      const i = S.hold.findIndex((h, k) => h !== p.hold[k]);
      return i >= 0 ? { keep: i } : { roll: true };
    },
  };

  // ---------------------------------------------------------------- Überholspur: schaut voraus, reagiert mit Verzögerung und träumt ab und zu
  const rennen = {
    create: (narrow, rand) => RennenRegeln.create(any(['flott', 'flott', 'rasant'], rand), rand),
    next(S, M, rand) {
      M.seen = M.seen || []; M.dream = Math.max(0, (M.dream || 0) - 1);
      if (S.pos > 1500 && !M.dream && rand() < .0035) M.dream = 22;
      M.seen.push(M.dream ? M.to || 0 : RennenRegeln.aim(S)); if (M.seen.length > 5) M.to = M.seen.shift();
      const d = (M.to || 0) - S.x; return { steer: Math.abs(d) < .07 ? 0 : Math.sign(d) };
    },
  };

  // Minigolf: zielt gut, hat aber keine ruhige Hand. An Mühlen wartet er manchmal, manchmal nicht; ab und zu packt ihn der Übermut
  const golf = {
    create(narrow, rand) { const R = GolfRegeln, S = R.create(any(['park', 'see', 'burg'], rand)); return S; },
    next(S, M, rand) {
      const R = GolfRegeln; if (R.moving(S)) return { wait: true };
      if (M.seen !== S.hole) { M.seen = S.hole; return { look: true }; }
      const h = R.hole(S), b = S.ball, wild = S.now === 0 && rand() < .16, near = Math.hypot(h.cup[0] - b.x, h.cup[1] - b.y) < 2.2;
      const a = R.best(h, b.x, b.y, S.clock + 1.2, 28, [.24, .36, .5, .68, .9]), shake = near ? 5 : 9;
      return { angle: a.angle + (rand() - .5) * shake, power: Math.max(.08, Math.min(1, wild ? .85 + rand() * .15 : a.power * (.9 + rand() * .22))), wild };
    },
  };
  // Mau-Mau: spielt ordentlich, vergisst aber gern das „Mau“ und sammelt Buben
  const maumau = {
    create: (narrow, rand) => MauMauRegeln.create(narrow ? 'drei' : any(['drei', 'vier'], rand), rand, { mau: true, stapeln: true, neun: false, bube: false }),
    next(S, M, rand) {
      const R = MauMauRegeln; if (S.ended !== null) return { round: true }; if (S.turn !== 0) return { wait: true };
      const a = R.decide(R.view(S, 0), rand() < .5 ? 'kurt' : 'zoe', rand); if (a.play === undefined) return a;
      const last = S.hands[0].length === 2; return { play: a.play, wish: a.wish, mau: last && rand() < .62, oops: false, last };
    },
  };
  // Stellwerk: hat alles im Blick, bis er kurz ins Schinkenbrot beißt (dream) – dann fährt schon mal einer falsch
  const stellwerk = {
    create: (narrow, rand) => StellwerkRegeln.create(any(['dorf', 'stadt', 'knoten'], rand), rand),
    next(S, M, rand) {
      M.dream = Math.max(0, (M.dream || 0) - 1); if (!M.dream && S.clock > 25 && rand() < .012) { M.dream = 26; return { bite: true }; }
      const a = M.dream ? null : StellwerkRegeln.advise(S); M.rest = Math.max(0, (M.rest || 0) - 1); if (!a || M.rest) return { wait: true }; M.rest = 3; return a;
    },
  };

  return { minen, solitaer, sudoku, doppelt, schiffe, schlange, farbcode, paare, schatz, kreuzwort, gitter, licht, bilder, wuerfel, rennen, golf, maumau, stellwerk };
})();
