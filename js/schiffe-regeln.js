'use strict';
// ---------------------------------------------------------------------------
// Schiffe versenken – Regeln und Computergegner (ohne Oberfläche, geprüft in tools/test.js)
// Zwei Felder mit 10 × 10; Feld i = y * 10 + x. sides[0] gehört dem Menschen, sides[1] dem Computer.
// Jede Seite: ships = Felder je Schiff, shots = 1, wo der Gegner hingeschossen hat. Schiffe berühren sich nie, auch nicht über Eck.
// Wer trifft, schießt noch einmal.
//
// Der Computer schummelt nicht: aim() bekommt nur view() – das, was man durch die eigenen Schüsse weiß – und nie die Schiffe selbst.
// ---------------------------------------------------------------------------
const SchiffeRegeln = (() => {
  const N = 10, FLEET = [5, 4, 3, 3, 2, 2];
  const LEVELS = { leicht: {}, mittel: {}, schwer: {} };
  const UNKNOWN = 0, WATER = 1, HIT = 2, SUNK = 3;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';

  const line = (i, len, down) => ((down ? Math.floor(i / N) : i % N) + len > N ? null : Array.from({ length: len }, (_, k) => i + k * (down ? N : 1)));
  const AROUND = Array.from({ length: N * N }, (_, i) => {
    const x = i % N, y = Math.floor(i / N), out = [];
    for (let b = Math.max(0, y - 1); b <= Math.min(N - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(N - 1, x + 1); a++) if (b * N + a !== i) out.push(b * N + a);
    return out;
  });
  const SIDES = AROUND.map((l, i) => l.filter(k => k % N === i % N || Math.floor(k / N) === Math.floor(i / N)));   // nur gerade Nachbarn

  // ---------------------------------------------------------------- Aufstellen
  // Darf hier ein Schiff liegen, ohne ein anderes zu berühren? skip: Nummer des Schiffs, das gerade bewegt wird
  const free = (ships, cells, skip = -1) => !!cells && ships.every((s, n) => n === skip || !cells.some(i => s.includes(i) || AROUND[i].some(k => s.includes(k))));
  function fleet(rand) {
    for (;;) {
      const ships = [];
      for (const len of FLEET) for (let k = 0; k < 200; k++) {
        const cells = line(Math.floor(rand() * N * N), len, rand() < .5);
        if (free(ships, cells)) { ships.push(cells); break; }
      }
      if (ships.length === FLEET.length) return ships;
    }
  }
  function create(level, rand, first = 0) {
    const side = () => ({ ships: fleet(rand), shots: new Array(N * N).fill(0) });
    return { v: 1, level, status: 'neu', t: 0, turn: first, sides: [side(), side()], last: [-1, -1] };
  }
  const isDown = cells => cells.length > 1 && cells[1] - cells[0] === N;
  // Eigenes Schiff vor dem Start versetzen (i = neues erstes Feld) oder drehen
  function move(S, n, i, down) {
    const ships = S.sides[0].ships, cells = isInt(i, 0, N * N - 1) ? line(i, ships[n].length, down) : null;
    if (S.status !== 'neu' || !free(ships, cells, n)) return false;
    ships[n] = cells;
    return true;
  }
  function begin(S) { if (S.status !== 'neu') return false; S.status = 'laeuft'; return true; }

  // ---------------------------------------------------------------- Schießen
  const sunk = (side, cells) => cells.every(i => side.shots[i]);
  const left = side => side.ships.filter(s => !sunk(side, s)).map(s => s.length);
  // Was der Schütze weiß; rund um versenkte Schiffe ist sicher Wasser
  function view(side) {
    const v = side.shots.map(s => (s ? WATER : UNKNOWN));
    for (const s of side.ships) {
      const down = sunk(side, s);
      for (const i of s) { if (side.shots[i]) v[i] = down ? SUNK : HIT; if (down) for (const k of AROUND[i]) if (v[k] === UNKNOWN) v[k] = WATER; }
    }
    return v;
  }
  // who schießt auf das Feld des anderen: 'wasser', 'treffer', 'versenkt' oder null (nicht erlaubt)
  function shoot(S, who, i) {
    const side = S.sides[1 - who];
    if (S.status !== 'laeuft' || S.turn !== who || !isInt(i, 0, N * N - 1) || view(side)[i] !== UNKNOWN) return null;
    side.shots[i] = 1; S.last[who] = i;
    const ship = side.ships.find(s => s.includes(i));
    if (!ship) { S.turn = 1 - who; return 'wasser'; }
    if (!left(side).length) S.status = who ? 'verloren' : 'gewonnen';
    return sunk(side, ship) ? 'versenkt' : 'treffer';
  }

  // ---------------------------------------------------------------- Computergegner
  // Zählt für jedes unbekannte Feld, auf wie viele Arten die übrigen Schiffe (Längen in ships) dort liegen könnten.
  // Gibt es offene Treffer, zählen nur Lagen, die einen davon erklären – je mehr, desto stärker.
  function chances(v, ships) {
    const score = new Array(N * N).fill(0), open = v.includes(HIT);
    for (const len of ships) for (let i = 0; i < N * N; i++) for (const down of [false, true]) {
      const cells = line(i, len, down);
      if (!cells || cells.some(k => v[k] === WATER || v[k] === SUNK)) continue;
      const hits = cells.filter(k => v[k] === HIT).length;
      if (open && !hits) continue;
      // neben dem Schiff darf kein weiterer Treffer liegen (Schiffe berühren sich nicht)
      if (cells.some(k => AROUND[k].some(m => v[m] === HIT && !cells.includes(m)))) continue;
      for (const k of cells) if (v[k] === UNKNOWN) score[k] += open ? 20 ** hits : 1;
    }
    return score;
  }
  function aim(v, ships, level, rand) {
    const any = list => list[Math.floor(rand() * list.length)], cells = [...v.keys()].filter(i => v[i] === UNKNOWN);
    // Felder neben offenen Treffern; liegen zwei Treffer in einer Reihe, nur deren Verlängerung
    const near = cells.filter(i => SIDES[i].some(k => v[k] === HIT)), inLine = near.filter(i => SIDES[i].some(k => v[k] === HIT && v[2 * k - i] === HIT && SIDES[k].includes(2 * k - i)));
    if (level === 'leicht') return near.length && rand() < .65 ? any(near) : any(cells);
    if (level === 'mittel') return any(inLine.length ? inLine : near.length ? near : cells);
    const score = chances(v, ships), top = Math.max(...cells.map(i => score[i]));
    return any(cells.filter(i => score[i] === top));
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !isInt(raw.turn, 0, 1) || !intList(raw.last, 2, -1, N * N - 1) || !Array.isArray(raw.sides) || raw.sides.length !== 2) return null;
    const sides = [];
    for (const side of raw.sides) {
      if (!side || !intList(side.shots, N * N, 0, 1) || !Array.isArray(side.ships) || side.ships.length !== FLEET.length) return null;
      const ships = [];
      for (const [n, s] of side.ships.entries()) {
        if (!intList(s, FLEET[n], 0, N * N - 1)) return null;
        const cells = line(s[0], s.length, isDown(s));
        if (!cells || cells.join() !== s.join() || !free(ships, cells)) return null;
        ships.push(cells);
      }
      sides.push({ ships, shots: side.shots.slice() });
    }
    const lost = sides.map(s => !left(s).length), shot = sides.some(s => s.shots.includes(1));
    if ((lost[1] !== (raw.status === 'gewonnen')) || (lost[0] !== (raw.status === 'verloren')) || (raw.status === 'neu' && shot)) return null;
    return { v: 1, level: raw.level, status: raw.status, t: raw.t, turn: raw.turn, sides, last: raw.last.slice() };
  }
  return { N, FLEET, LEVELS, UNKNOWN, WATER, HIT, SUNK, AROUND, line, free, fleet, create, isDown, move, begin, sunk, left, view, shoot, chances, aim, playing, sanitize };
})();
