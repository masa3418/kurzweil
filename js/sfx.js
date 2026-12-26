'use strict';
// ---------------------------------------------------------------------------
// Klänge und Musik (Web Audio). Kurze Klicks entstehen hier im Code, größere Klänge sind Aufnahmen aus toene.js.
// Die Musik ist anfangs aus und wird erst beim Einschalten geladen: auf der Webseite aus js/musik.js, in der Offline-Fassung aus dem
// Musikpaket im selben Ordner (tools/pack.js trägt dessen Namen bei MUSIC_FILE ein). Ist sie nicht erreichbar, spielt das ruhige
// Ersatzstück aus ersatzmusik.js, das in der Offline-Fassung eingebettet ist.
// ---------------------------------------------------------------------------
const Sfx = (() => {
  // je Ton: [Frequenz, Beginn, Dauer, Lautstärke, Wellenform, Endfrequenz]
  const SOUNDS = {
    klick:    [[520, 0, .05, .10, 'triangle']],
    flaeche:  [[420, 0, .06, .10, 'triangle'], [630, .05, .08, .08, 'triangle']],
    fahne:    [[300, 0, .05, .12, 'square', 420]],
    schieben: [[240, 0, .05, .14, 'triangle', 150]],
    ablegen:  [[523, 0, .07, .10, 'triangle'], [784, .06, .1, .09, 'triangle']],
    fund:     [[660, 0, .06, .1, 'triangle'], [990, .05, .12, .1, 'triangle']],
    ziel:     [[523, 0, .14, .12, 'triangle'], [659, .12, .14, .12, 'triangle'], [784, .24, .14, .12, 'triangle'], [1047, .36, .32, .12, 'triangle']],
    notiz:    [[700, 0, .03, .06, 'sine']],
    falsch:   [[190, 0, .14, .12, 'triangle', 140]],
  };
  // Aufnahmen: [Lautstärke, Namen in TOENE] – mehrere wechseln sich zufällig ab, nie zweimal dieselbe hintereinander
  const SAMPLES = {
    karte:    [.5, 'karte-a', 'karte-b'],
    boom:     [.7, 'explosion'],
    platsch:  [.5, 'platsch'],
    treffer:  [.55, 'treffer'],
    hacke:    [.3, 'hacke-a', 'hacke-b', 'hacke-c'],
    graben:   [.45, 'graben-a', 'graben-b', 'graben-c'],
    truhe:    [.5, 'truhe'],
    happs:    [.4, 'biss'],
    gewonnen: [.55, 'sieg'],
    verloren: [.5, 'verloren'],
  };
  const MUSIC_FILE = 'js/musik.js';
  const MUSIC_VOLUME = .45, ROUNDS = 5;           // so oft läuft ein Stück, bevor das nächste kommt (nur bei mehreren)
  let ctx = null, on = Store.get('ton', true) !== false, musicOn = Store.get('musik', false) === true;
  let song = null, songGain = null, songWanted = 0, piece = -1, nextTimer = 0, missing = false, onSpare = false, starting = false;
  const buffers = {};
  // Melodien am Ende einer Partie warten, bis der Klang davor im Wesentlichen vorbei ist (Sekunden)
  const MELODY = ['gewonnen', 'verloren'], LINGER = { boom: 1, treffer: .8, truhe: 1.7, happs: .25, karte: .25, hacke: .2, graben: .25 };
  let clear = 0;
  const lastOf = {};

  // Der Browser erlaubt Ton erst nach einer Eingabe – deshalb entsteht alles beim ersten Bedarf
  function wake() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    return ctx;
  }
  const decode = text => wake().decodeAudioData(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer);
  const sample = name => buffers[name] || (buffers[name] = decode(TOENE[name]));

  function play(name) {
    if (!on) return;
    try {
      wake();
      const wait = MELODY.includes(name) ? Math.max(0, clear - ctx.currentTime) : 0;
      if (LINGER[name]) clear = ctx.currentTime + LINGER[name];
      if (SAMPLES[name]) {
        const [volume, ...all] = SAMPLES[name], names = all.length > 1 ? all.filter(n => n !== lastOf[name]) : all;
        sample(lastOf[name] = names[Math.floor(Math.random() * names.length)]).then(buffer => {
          const s = ctx.createBufferSource(), g = ctx.createGain();
          s.buffer = buffer; g.gain.value = volume;
          s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + wait);
          if (MELODY.includes(name)) duck(wait + buffer.duration);
        }).catch(() => {});
        return;
      }
      const t0 = ctx.currentTime + .005 + wait;
      for (const [f, at, len, vol, wave, end] of SOUNDS[name]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
        o.type = wave; o.frequency.setValueAtTime(f, t);
        if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
      }
    } catch (e) { /* ohne Ton weiterspielen */ }
  }

  // ---------------------------------------------------------------- Musik
  const loadScript = file => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = file; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(file)); };
    document.head.append(s);
  });
  let loading = null;
  // Die eigentliche Musik. Schlägt es fehl, versucht erst der nächste Blick in die Einstellungen es wieder
  const loadMusic = () => loading || (loading = loadScript(MUSIC_FILE).then(() => {
    if (typeof MUSIK !== 'object' || !Array.isArray(MUSIK.stuecke) || !MUSIK.stuecke.length) throw new Error(MUSIC_FILE);
    missing = false;
  }).catch(e => { loading = null; missing = true; throw e; }));
  async function pieces() {
    if (!missing) try { await loadMusic(); onSpare = false; return MUSIK.stuecke; } catch (e) { /* dann der Ersatz */ }
    if (typeof ERSATZMUSIK === 'undefined') await loadScript('js/ersatzmusik.js');
    onSpare = true;
    return [ERSATZMUSIK];
  }
  // Für die Einstellungen: nach dem Musikpaket sehen. Taucht es auf, löst es das Ersatzstück ab
  async function findMusic() {
    await loadMusic();
    if (song && onSpare) { fadeOut(1); startMusic(); }
  }
  async function startMusic() {
    if (!musicOn || song) return;
    starting = true;
    const mine = ++songWanted;                 // wird sie währenddessen wieder ausgeschaltet, gilt der letzte Wunsch
    try {
      wake();
      const list = await pieces();
      if (piece < 0) piece = Math.floor(Math.random() * list.length);
      const p = list[piece % list.length], buffer = await decode(p.data);
      if (!musicOn || song || mine !== songWanted) { if (mine === songWanted) starting = false; return; }
      song = ctx.createBufferSource(); songGain = ctx.createGain();
      Object.assign(song, { buffer, loop: true, loopStart: p.start, loopEnd: p.end });
      songGain.gain.setValueAtTime(.0001, ctx.currentTime);
      songGain.gain.linearRampToValueAtTime(MUSIC_VOLUME, ctx.currentTime + 1.5);
      song.connect(songGain).connect(ctx.destination);
      song.start(0, p.start);
      if (list.length > 1) nextTimer = setTimeout(() => { fadeOut(1); piece++; startMusic(); }, (p.end - p.start) * ROUNDS * 1000);
      starting = false;
    } catch (e) { /* ohne Musik weiterspielen; erst Aus- und Einschalten versucht es wieder */ }
  }
  function fadeOut(sec) {
    clearTimeout(nextTimer);
    if (!song) return;
    const t = ctx.currentTime;
    songGain.gain.cancelScheduledValues(t); songGain.gain.setTargetAtTime(0, t, sec / 5);
    song.stop(t + sec); song = songGain = null;
  }
  function stopMusic() { songWanted++; starting = false; fadeOut(.7); }
  // Musik leiser, solange die Siegmelodie läuft
  function duck(sec) {
    if (!songGain) return;
    const g = songGain.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(MUSIC_VOLUME * .2, t, .15); g.setTargetAtTime(MUSIC_VOLUME, t + sec * .85, .6);
  }
  // War die Musik beim letzten Mal an, beginnt sie mit der ersten Eingabe
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { if (musicOn && !song && !starting) startMusic(); }, { capture: true });
  // Fenster im Hintergrund: Ruhe
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

  return {
    play, get on() { return on; }, set on(v) { on = !!v; Store.set('ton', on); },
    get music() { return musicOn; }, set music(v) { musicOn = !!v; Store.set('musik', musicOn); if (musicOn) startMusic(); else stopMusic(); },
    get playing() { return !!song; },
    // Offline-Fassung: Musik kommt aus einem eigenen Paket. findMusic() sucht es (auch wiederholt)
    get pack() { return MUSIC_FILE === 'js/musik.js' ? '' : MUSIC_FILE; }, findMusic,
  };
})();
