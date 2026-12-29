'use strict';
// ---------------------------------------------------------------------------
// Kurzweil – Grundlagen für alle Spiele: Version, Sprache, Speicher, Zufall, Statistik
// ---------------------------------------------------------------------------

// Versionsnummer: steht in den Einstellungen und bestimmt den Namen des Releases (siehe tools/pack.js, CHANGELOG.md)
const VERSION = '0.8.0';

// Alles, was gespeichert wird, liegt unter „kurzweil-…“. Wichtig: Auf GitHub Pages teilen sich alle Projekte eines
// Kontos denselben Speicher – nie Schlüssel ohne diese Vorsilbe anlegen und nie fremde löschen.
const PREFIX = 'kurzweil-';
const Store = {
  get(key, fallback = null) {
    try { const s = localStorage.getItem(PREFIX + key); return s === null ? fallback : JSON.parse(s); } catch (e) { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch (e) { return false; } },
  remove(key) { try { localStorage.removeItem(PREFIX + key); } catch (e) {} },
  // Alles löschen, was zu Kurzweil gehört („Zurücksetzen“ in den Einstellungen)
  clear() {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX)) localStorage.removeItem(k); } catch (e) {}
  },
};

// Sprache: 'de' oder 'en'. Gewählt über den Sprachknopf (gespeichert), sonst nach Browsersprache.
// Ein Wechsel lädt die Seite neu, daher dürfen alle Texte schon beim Laden festgelegt werden.
// tt(deutsch, englisch) liefert den Text in der aktuellen Sprache – beide Fassungen stehen direkt im Code.
const LANG = (() => {
  const l = Store.get('lang');
  if (l === 'de' || l === 'en') return l;
  const nl = (typeof navigator !== 'undefined' && navigator.language) || 'de';
  return /^de\b/i.test(nl) ? 'de' : 'en';
})();
const EN = LANG === 'en';
const tt = (de, en) => (EN ? en : de);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Sekunden als 0:07, 12:34 oder 1:02:03
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, two = n => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

// ------------------------------------------------------------------ Zufall
// Zufallsgenerator mit Startwert (mulberry32): gleicher Startwert → gleiche Folge. Die Regeln bekommen ihn übergeben,
// damit Tests wiederholbar sind.
function makeRand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const newSeed = () => Math.floor(Math.random() * 4294967296);
function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

// ------------------------------------------------------------------ Prüfen gespeicherter Partien
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const intList = (v, len, min, max) => Array.isArray(v) && v.length === len && v.every(x => isInt(x, min, max));
const STATUS = ['neu', 'laeuft', 'gewonnen', 'verloren'];
// Felder, die jede Partie hat: Stufe, Status, Spielzeit in Sekunden
const baseOk = (raw, levels) => !!raw && typeof raw === 'object' && raw.v === 1 && Object.hasOwn(levels, raw.level) &&
  STATUS.includes(raw.status) && isInt(raw.t, 0, 1e7);

// ------------------------------------------------------------------ Statistik je Spiel und Stufe
const Stats = {
  all() { const s = Store.get('statistik'); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; },
  of(game, level) {
    const e = ((this.all()[game] || {})[level]) || {};
    const n = v => (isInt(v, 0, 1e9) ? v : 0);
    // best: Bestzeit in Sekunden, top: höchste Punktzahl, low: wenigste Schläge (0 = noch nichts)
    return { played: n(e.played), won: n(e.won), best: n(e.best), top: n(e.top), deep: n(e.deep), low: n(e.low) };
  },
  put(game, level, entry) {
    const s = this.all();
    if (!s[game] || typeof s[game] !== 'object') s[game] = {};
    s[game][level] = entry;
    Store.set('statistik', s);
  },
  // Zähler erhöhen: 'played' oder 'won'
  count(game, level, what) { const e = this.of(game, level); e[what]++; this.put(game, level, e); },
  // Punktzahl melden; true, wenn sie eine frühere übertrifft
  points(game, level, points) {
    const e = this.of(game, level), record = e.top > 0 && points > e.top;
    if (points > e.top) { e.top = points; this.put(game, level, e); }
    return record;
  },
  // Wenigste Schläge (Minigolf); true, wenn es weniger sind als je zuvor
  low(game, level, n) {
    const e = this.of(game, level), record = e.low > 0 && n < e.low;
    if (n > 0 && (!e.low || n < e.low)) { e.low = n; this.put(game, level, e); }
    return record;
  },
  // Tiefste Schicht (Schatzgräber, Expedition)
  depth(game, level, n) { const e = this.of(game, level); if (n > e.deep) { e.deep = n; this.put(game, level, e); } },
  // meldet true, wenn es eine neue Bestzeit ist (die erste gewonnene Partie zählt nicht als Rekord)
  won(game, level, sec) {
    const e = this.of(game, level), t = Math.max(1, sec), record = e.best > 0 && t < e.best;
    e.won++;
    if (!e.best || t < e.best) e.best = t;
    this.put(game, level, e);
    return record;
  },
};
