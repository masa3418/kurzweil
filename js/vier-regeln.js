'use strict';
// ---------------------------------------------------------------------------
// Viererreihe – Regeln und Computergegner (ohne Oberfläche, geprüft in tools/test.js)
// Sieben Spalten, sechs Reihen; Feld i = Reihe * 7 + Spalte, Reihe 0 ist unten. 1 = Mensch, 2 = Computer (oder zweiter Mensch).
// Gespeichert werden nur der Beginner und die Folge der Spalten (hist) – alles andere ergibt sich durch Nachspielen.
// ---------------------------------------------------------------------------
const VierRegeln = (() => {
  const W = 7, H = 6;
  // depth: so viele Züge schaut der Computer voraus; slip: so oft übersieht er eine Drohung
  const LEVELS = { leicht: { depth: 1, slip: .35 }, mittel: { depth: 3, slip: 0 }, schwer: { depth: 8, slip: 0 }, zuzweit: { two: true } };
  const LINES = [];       // alle 69 möglichen Viererreihen
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const c3 = c + 3 * dc, r3 = r + 3 * dr;
    if (c3 < W && r3 < H && r3 >= 0) LINES.push([0, 1, 2, 3].map(k => (r + k * dr) * W + c + k * dc));
  }
  const THROUGH = [...Array(W * H).keys()].map(i => LINES.filter(l => l.includes(i)));
  const ORDER = [3, 2, 4, 1, 5, 0, 6];    // Mitte zuerst: dort liegen die meisten Reihen, und die Suche wird schneller fertig

  const two = S => !!LEVELS[S.level].two;
  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  const height = (cells, c) => { let r = 0; while (r < H && cells[r * W + c]) r++; return r; };
  const lineAt = (cells, i) => THROUGH[i].find(l => l.every(k => cells[k] === cells[i])) || null;

  function create(level, first = 1) {
    return { v: 1, level, status: 'neu', t: 0, first, turn: first, hist: [], cells: new Array(W * H).fill(0), line: null, winner: 0 };
  }
  const canPlay = (S, c) => playing(S) && isInt(c, 0, W - 1) && !S.cells[(H - 1) * W + c];
  // Stein einwerfen; liefert das Feld, auf dem er landet, oder -1. „laeuft“ gilt erst, wenn ein Mensch gezogen hat.
  function play(S, c) {
    if (!canPlay(S, c)) return -1;
    const i = height(S.cells, c) * W + c, who = S.turn;
    S.cells[i] = who; S.hist.push(c);
    if (who === 1 || two(S)) S.status = 'laeuft';
    S.line = lineAt(S.cells, i);
    if (S.line) { S.winner = who; S.status = who === 1 || two(S) ? 'gewonnen' : 'verloren'; }
    else if (S.hist.length === W * H) S.status = 'unentschieden';
    S.turn = 3 - who;
    return i;
  }
  // Partie aus der Zugfolge neu aufbauen; null, wenn ein Zug nicht erlaubt ist
  function replay(level, first, hist, t = 0) {
    const S = create(level, first);
    S.t = t;
    for (const c of hist) if (play(S, c) < 0) return null;
    return S;
  }
  // Zurück bis zum eigenen vorigen Zug (zu zweit: genau ein Zug)
  const undoCount = S => {
    if (!playing(S)) return 0;
    if (two(S)) return Math.min(1, S.hist.length);
    const n = S.turn === 1 ? 2 : 1;       // Antwort des Computers mit zurücknehmen
    return S.hist.length - n >= (S.first === 1 ? 0 : 1) ? n : 0;
  };
  function undo(S) {
    const n = undoCount(S);
    if (!n) return false;
    const status = S.status;
    Object.assign(S, replay(S.level, S.first, S.hist.slice(0, -n), S.t));
    S.status = status;                    // angefangen bleibt angefangen
    return true;
  }

  // ---------------------------------------------------------------- Computergegner
  const WORTH = [0, 1, 5, 22];
  function rate(cells, who) {
    let sum = 0;
    for (const l of LINES) {
      let mine = 0, other = 0;
      for (const k of l) { if (cells[k] === who) mine++; else if (cells[k]) other++; }
      if (!other) sum += WORTH[mine]; else if (!mine) sum -= WORTH[other];
    }
    return sum;
  }
  // Bewertung aus Sicht von who, der am Zug ist (Alpha-Beta-Suche). Schnelle Siege zählen mehr als späte.
  function search(cells, tops, who, depth, alpha, beta) {
    let any = false;
    for (const c of ORDER) {
      if (tops[c] === H) continue;
      any = true;
      const i = tops[c] * W + c;
      cells[i] = who;
      if (lineAt(cells, i)) { cells[i] = 0; return 10000 + depth; }
      cells[i] = 0;
    }
    if (!any) return 0;
    if (!depth) return rate(cells, who);
    for (const c of ORDER) {
      if (tops[c] === H) continue;
      const i = tops[c]++ * W + c;
      cells[i] = who;
      const v = -search(cells, tops, 3 - who, depth - 1, -beta, -alpha);
      cells[i] = 0; tops[c]--;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  // Spalte, die der Spieler am Zug wählen sollte. Unter gleich guten entscheidet der Zufall, damit nicht jede Partie gleich läuft.
  function choose(S, rand, level = S.level) {
    const { depth, slip } = LEVELS[level], cells = S.cells.slice(), who = S.turn;
    const cols = ORDER.filter(c => canPlay(S, c)), tops = [...Array(W).keys()].map(c => height(cells, c));
    if (!cols.length) return -1;
    const wins = (c, p) => { const i = tops[c] * W + c; cells[i] = p; const l = lineAt(cells, i); cells[i] = 0; return !!l; };
    const win = cols.find(c => wins(c, who));
    if (win !== undefined) return win;
    if (slip && rand() < slip) return cols[Math.floor(rand() * cols.length)];
    let best = -Infinity, good = [];
    for (const c of cols) {
      const i = tops[c]++ * W + c;
      cells[i] = who;
      const v = -search(cells, tops, 3 - who, depth - 1, -Infinity, -(best - 1));
      cells[i] = 0; tops[c]--;
      if (v > best) { best = v; good = [c]; } else if (v === best) good.push(c);
    }
    return good[Math.floor(rand() * good.length)];
  }

  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || !isInt(raw.first, 1, 2) || !Array.isArray(raw.hist) || raw.hist.length > W * H) return null;
    const S = replay(raw.level, raw.first, raw.hist, raw.t);
    if (S && S.status === 'neu' && raw.status === 'laeuft') S.status = 'laeuft';
    return S;
  }
  const forSave = S => ({ v: 1, level: S.level, status: S.status, t: S.t, first: S.first, hist: S.hist });

  return { W, H, LEVELS, two, create, canPlay, play, undo, undoCount, choose, replay, sanitize, forSave };
})();
