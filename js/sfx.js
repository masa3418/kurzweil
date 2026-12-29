'use strict';
// ---------------------------------------------------------------------------
// Klänge und Musik (Web Audio). Kurze Klicks entstehen hier im Code, größere Klänge sind Aufnahmen aus toene.js.
// Die Musik ist von Anfang an eingeschaltet und wird erst mit der ersten Eingabe geladen. Bedient wird beides über den Knopf in der Kopfzeile (app.js).
// ---------------------------------------------------------------------------
const Sfx = (() => {
  // je Ton: [Frequenz, Beginn, Dauer, Lautstärke, Wellenform, Endfrequenz]
  const SOUNDS = {
    klick:    [[520, 0, .05, .10, 'triangle']],
    schieben: [[240, 0, .05, .14, 'triangle', 150]],
    ablegen:  [[523, 0, .07, .10, 'triangle'], [784, .06, .1, .09, 'triangle']],
    fund:     [[660, 0, .06, .1, 'triangle'], [990, .05, .12, .1, 'triangle']],
    ziel:     [[523, 0, .14, .12, 'triangle'], [659, .12, .14, .12, 'triangle'], [784, .24, .14, .12, 'triangle'], [1047, .36, .32, .12, 'triangle']],
    notiz:    [[700, 0, .03, .06, 'sine']],
    falsch:   [[190, 0, .14, .12, 'triangle', 140]],
    ampel:    [[392, 0, .14, .09, 'triangle']],
    gruen:    [[784, 0, .3, .1, 'triangle']],
  };
  // Aufnahmen: [Lautstärke, Namen in TOENE] – mehrere wechseln sich zufällig ab, nie zweimal dieselbe hintereinander
  const SAMPLES = {
    karte:    [.5, 'karte-a', 'karte-b'],
    boom:     [.7, 'explosion'],
    platsch:  [.5, 'platsch'],
    treffer:  [.55, 'treffer'],
    hacke:    [.4, 'stein-a', 'stein-b', 'stein-c', 'stein-d'],
    bruch:    [.5, 'bruch-a', 'bruch-b'],
    wackelt:  [.5, 'rumpeln'],
    geroell:  [.7, 'geroell'],
    wasser:   [.35, 'wasser'],
    lava:     [.45, 'lava'],
    gas:      [.45, 'gas'],
    lunte:    [.35, 'lunte'],
    holz:     [.55, 'holz'],
    beute:    [.5, 'beute'],
    kammer:   [.6, 'kammer'],
    winter:   [.55, 'winter'],
    graben:   [.45, 'graben-a', 'graben-b', 'graben-c'],
    truhe:    [.5, 'truhe'],
    putt:     [.34, 'putt-a', 'putt-b'],
    putthart: [.5, 'putthart'],
    bande:    [.26, 'bande-a', 'bande-b', 'bande-c'],
    einlochen: [.5, 'einlochen'],
    rohr:     [.3, 'rohr'],
    sand:     [.3, 'sand-a', 'sand-b'],
    fluegel:  [.3, 'fluegel-a', 'fluegel-b'],
    knall:    [.5, 'knall-a', 'knall-b'],
    bremse:   [.16, 'bremse'],
    pfiff:    [.2, 'pfiff'],
    weiche:   [.3, 'weiche-a', 'weiche-b'],
    signal:   [.26, 'signal-a', 'signal-b', 'signal-c'],
    gong:     [.14, 'gong'],
    muh:      [.3, 'muh'],
    rumms:    [.5, 'rumms'],
    happs:    [.42, 'happs-a', 'happs-b', 'happs-c'],
    wende:    [.13, 'wende-a', 'wende-b', 'wende-c'],
    feld:     [.28, 'feld-a', 'feld-b', 'feld-c'],
    flaeche:  [.4, 'flaeche'],
    fahne:    [.3, 'fahne-a', 'fahne-b'],
    mischen:  [.22, 'mischen'],
    strich:   [.24, 'strich-a', 'strich-b', 'strich-c'],
    radieren: [.25, 'radieren'],
    gleiten:  [.2, 'gleiten-a', 'gleiten-b'],
    klack:    [.34, 'klack-a', 'klack-b', 'klack-c'],
    glocke:   [.3, 'glocke'],
    bums:     [.4, 'bums'],
    stecken:  [.24, 'stecken-a', 'stecken-b', 'stecken-c'],
    steine:   [.28, 'steine-a', 'steine-b', 'steine-c'],
    wachs:    [.26, 'wachs-a', 'wachs-b', 'wachs-c'],
    maschine: [.25, 'maschine'],
    schalter: [.45, 'schalter'],
    wind:     [.2, 'wind'],
    sturm:    [.45, 'sturm'],
    muenzen:  [.4, 'muenzen'],
    klopfen:  [.22, 'klopfen'],
    stern:    [.26, 'stern'],
    schnuppe: [.25, 'schnuppe'],
    schatten: [.2, 'schatten'],
    wuerfel:  [.5, 'wurf-a', 'wurf-b', 'wurf-c'],
    stift:    [.32, 'stift'],
    pinsel:   [.2, 'pinsel-a', 'pinsel-b', 'pinsel-c'],
    rums:     [.55, 'crash-a', 'crash-b'],
    quietsch: [.26, 'quietsch'],
    vorbei:   [.24, 'vorbei-a', 'vorbei-b'],
    turbo:    [.5, 'vorbei-b'],
    ratsche:  [.6, 'ratsche'],
    gewonnen: [.55, 'sieg'],
    verloren: [.5, 'verloren'],
  };
  // Musikstücke mit deutschem und englischem Namen (dieselben wie in der Datei). Das erste ist der Ersatz: Es springt ein, wenn ein anderes
  // nicht erreichbar ist. Weitere Dateien aus musik/ hier anhängen (Aufbau siehe CONTRIBUTING.md).
  // In der Offline-Fassung ist nur das erste eingebettet; die übrigen stecken in Paketen, je Liste eines (tools/pack.js trägt die Namen bei PACKS ein).
  const FILES = {
    'js/musik.js': ['Leises Trio', 'Quiet Trio'],
    'musik/bossa.js': ['Nachmittag in Rio', 'Rio Afternoon'],
    'musik/musette.js': ['Kleine Gasse', 'Side Street'],
    'musik/irland.js': ['Regen über Galway', 'Rain over Galway'],
    'musik/uhrwerk.js': ['Uhrwerk', 'Clockwork'],
    'musik/kora.js': ['Am Niger', 'By the Niger River'],
    'musik/oud.js': ['Hof mit Brunnen', 'Fountain Courtyard'],
    'musik/monsun.js': ['Monsungarten', 'Monsoon Garden'],
    'musik/koto.js': ['Kies und Ahorn', 'Gravel and Maple'],
    'musik/jiangnan.js': ['Seide und Bambus', 'Silk and Bamboo'],
    'musik/highlife.js': ['Abend in Accra', 'Accra Evening'],
    'musik/veranda.js': ['Auf der Veranda', 'On the Porch'],
    'musik/nachtlicht.js': ['Nachtlicht', 'Night Light'],
    // Zweite Liste „Altes Radio“: Lieder mit Gesang, zu jedem Spiel eines (Lizenz siehe radio/LIZENZ.md)
    'radio/watch-your-step.js': ['Watch Your Step, Darling', 'Watch Your Step, Darling'],
    'radio/solitaire-for-two.js': ['Solitaire for Two', 'Solitaire for Two'],
    'radio/nine-little-numbers.js': ['Nine Little Numbers', 'Nine Little Numbers'],
    'radio/double-it-baby.js': ['Double It, Baby', 'Double It, Baby'],
    'radio/you-sank-my-heart.js': ['You Sank My Heart', 'You Sank My Heart'],
    'radio/longer-every-day.js': ['Longer Every Day', 'Longer Every Day'],
    'radio/maybe-red-maybe-blue.js': ['Maybe Red, Maybe Blue', 'Maybe Red, Maybe Blue'],
    'radio/seen-that-face.js': ['I Know I\'ve Seen That Face', 'I Know I\'ve Seen That Face'],
    'radio/digging-for-you.js': ['Digging for You', 'Digging for You'],
    'radio/seven-letters.js': ['Seven Letters, Starts With F', 'Seven Letters, Starts With F'],
    'radio/wo-gehoerst-du-hin.js': ['Wo gehörst du hin?', 'Wo gehörst du hin?'],
    'radio/million-little-lights.js': ['A Million Little Lights', 'A Million Little Lights'],
    'radio/is-it-a-cat.js': ['Is It a Cat?', 'Is It a Cat?'],
    'radio/five-little-bones.js': ['Five Little Bones', 'Five Little Bones'],
    'radio/went-out-for-bread.js': ['I Just Went Out for Bread', 'I Just Went Out for Bread'],
    'radio/round-the-windmill.js': ['Round and Round the Windmill', 'Round and Round the Windmill'],
    'radio/woertchen-mau.js': ['Das kleine Wörtchen Mau', 'Das kleine Wörtchen Mau'],
    'radio/wrong-train-right-town.js': ['Wrong Train, Right Town', 'Wrong Train, Right Town'],
  };
  // Welches Lied zu welchem Spiel gehört: Es beginnt, sobald man das Spiel öffnet
  const THEMES = {
    minen: 'watch-your-step', solitaer: 'solitaire-for-two', sudoku: 'nine-little-numbers', doppelt: 'double-it-baby', schiffe: 'you-sank-my-heart', schlange: 'longer-every-day',
    farbcode: 'maybe-red-maybe-blue', paare: 'seen-that-face', schatz: 'digging-for-you', kreuzwort: 'seven-letters', gitter: 'wo-gehoerst-du-hin', licht: 'million-little-lights',
    bilder: 'is-it-a-cat', wuerfel: 'five-little-bones', rennen: 'went-out-for-bread',
    golf: 'round-the-windmill', maumau: 'woertchen-mau', stellwerk: 'wrong-train-right-town',
  };
  const PACKS = [];
  const MUSIC_VOLUME = .45;
  const PLAY_SEC = 240;                         // etwa so lange läuft ein Stück, bevor das nächste kommt (immer ganze Durchläufe)
  // Lautstärken 0 … 100, gespeichert; 70 entspricht den oben eingestellten Werten
  const level = (key, dflt) => { const v = Store.get(key); return isInt(v, 0, 100) ? v : dflt; };
  const vol = { ton: level('ton-laut', 70), musik: level('musik-laut', 70) };
  let ctx = null, soundOut = null, musicOut = null;
  let on = Store.get('ton', true) !== false, musicOn = Store.get('musik', !(navigator.connection && navigator.connection.saveData)) === true;     // an, außer im Datensparmodus
  let song = null, songGain = null, wish = 0, starting = false, nextTimer = 0, current = null, changed = () => {};
  const buffers = {};
  // Melodien am Ende einer Partie warten, bis der Klang davor im Wesentlichen vorbei ist (Sekunden)
  const MELODY = ['gewonnen', 'verloren'], LINGER = { boom: 1, treffer: .8, truhe: 1.7, happs: .25, karte: .25, hacke: .2, graben: .25, bruch: .3, geroell: .8, lava: .6, kammer: 2.2, winter: 1.5, stift: .4, pinsel: .15, rums: .8, bums: .6, einlochen: .4, rumms: .6, gong: .6, feld: .2, flaeche: .35, strich: .15, steine: .2, stern: .6 };
  const VARY = ['hacke', 'bruch', 'graben', 'pinsel', 'vorbei', 'feld', 'strich', 'gleiten', 'klack', 'wachs', 'happs', 'wende', 'putt', 'bande', 'weiche', 'signal', 'fluegel', 'sand', 'bremse'];      // oft hintereinander: Tonhöhe jedes Mal etwas anders
  let clear = 0;
  const lastOf = {};

  // Der Browser erlaubt Ton erst nach einer Eingabe – deshalb entsteht alles beim ersten Bedarf
  function wake() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      [soundOut, musicOut] = ['ton', 'musik'].map(k => { const g = ctx.createGain(); g.gain.value = vol[k] / 70; g.connect(ctx.destination); return g; });
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    return ctx;
  }
  const decode = text => wake().decodeAudioData(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer);
  const sample = name => buffers[name] || (buffers[name] = decode(TOENE[name]));

  function play(name) {
    if (!on || document.hidden) return;         // im Hintergrund höchstens Musik, keine Töne
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;      // vor der ersten Eingabe stumm, sonst käme der Ton verspätet nach
    try {
      wake();
      const wait = MELODY.includes(name) ? Math.max(0, clear - ctx.currentTime) : 0;
      if (LINGER[name]) clear = ctx.currentTime + LINGER[name];
      if (SAMPLES[name]) {
        const [volume, ...all] = SAMPLES[name], names = all.length > 1 ? all.filter(n => n !== lastOf[name]) : all;
        sample(lastOf[name] = names[Math.floor(Math.random() * names.length)]).then(buffer => {
          const s = ctx.createBufferSource(), g = ctx.createGain();
          s.buffer = buffer; g.gain.value = volume;
          if (VARY.includes(name)) s.playbackRate.value = .92 + .16 * Math.random();
          s.connect(g).connect(soundOut); s.start(ctx.currentTime + wait);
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
        o.connect(g).connect(soundOut); o.start(t); o.stop(t + len + .02);
      }
    } catch (e) { /* ohne Ton weiterspielen */ }
  }

  // Fahrgeräusche: laufen als leise Schleifen, die Tonhöhe folgt dem Tempo. v von 0 bis etwa 1, null hält an (ohne Namen: alle).
  // motor = Rennspiel, kriechen = Schlange im Gras, rollen = Ball beim Minigolf, gueter/regio/eil = Züge im Stellwerk (dürfen gleichzeitig laufen).
  // loop: Länge der Schleife ab .1 s, rate: Abspieltempo bei Stillstand und Zuwachs bis v = 1, soft: wird mit dem Tempo auch leiser, fade: so langsam ein und aus (Sekunden)
  const LOOPS = {
    motor: { volume: .13, loop: 1.5622, rate: [1.05, 1.35] }, kriechen: { volume: .1, loop: 1.2, rate: [.85, .5] }, rollen: { volume: .13, loop: 1.3, rate: [.7, .8], soft: true, fade: .04 },
    gueter: { volume: .2, loop: 2.3, rate: [.6, .4], soft: true, fade: .3 }, regio: { volume: .14, loop: 1.5089, rate: [.6, .4], soft: true, fade: .25 }, eil: { volume: .11, loop: 1.44, rate: [.6, .4], soft: true, fade: .2 },
  };
  const engines = {};
  function motor(v, name = 'motor') {
    if (v === null || !on || document.hidden) {
      for (const k of arguments.length > 1 && v === null ? [name] : Object.keys(engines)) { const e = engines[k], ease = e && (LOOPS[k].fade || .06); delete engines[k]; if (e && e.s) { e.g.gain.setTargetAtTime(0, ctx.currentTime, Math.max(.06, ease)); e.s.stop(ctx.currentTime + Math.max(.4, ease * 5)); } }
      return;
    }
    const L = LOOPS[name];
    try {
      let e = engines[name];
      if (!e) {
        e = engines[name] = { rate: 1, level: 1 };
        sample(name).then(buffer => {
          if (engines[name] !== e) return;      // inzwischen schon wieder angehalten
          e.s = ctx.createBufferSource(); e.g = ctx.createGain();
          Object.assign(e.s, { buffer, loop: true, loopStart: .1, loopEnd: .1 + L.loop });
          e.s.playbackRate.value = e.rate; e.g.gain.value = 0; e.g.gain.setTargetAtTime(L.volume * e.level, ctx.currentTime, L.fade || .15);
          e.s.connect(e.g).connect(soundOut); e.s.start(0, .1);
        }).catch(() => {});
      }
      const level = L.soft ? Math.min(1, v * 1.6) : 1;
      e.rate = L.rate[0] + L.rate[1] * v;
      if (e.s) { if (Math.abs(level - e.level) > .02) e.g.gain.setTargetAtTime(L.volume * level, ctx.currentTime, .08); e.s.playbackRate.setTargetAtTime(e.rate, ctx.currentTime, .08); }
      if (!e.s || Math.abs(level - e.level) > .02) e.level = level;
    } catch (e) { /* ohne Ton weiterspielen */ }
  }

  // ---------------------------------------------------------------- Musik
  // Jede Musikdatei trägt sich in KURZWEIL_MUSIK ein; id = Dateiname ohne Ordner und Endung
  const known = () => (Array.isArray(globalThis.KURZWEIL_MUSIK) ? KURZWEIL_MUSIK.filter(p => p && p.id && p.data && p.end > p.start) : []);
  const idOf = file => file.replace(/^.*\//, '').replace(/\.js$/, '');
  const scripts = {};
  const loadScript = file => scripts[file] || (scripts[file] = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = file; s.onload = ok; s.onerror = () => { delete scripts[file]; s.remove(); no(new Error(file)); };
    document.head.append(s);
  }));
  // Offline-Fassung: Pakete im selben Ordner suchen. Nur beim ersten Mal und wenn jemand die Steuerung öffnet
  let packState = null;                         // nicht gefundene Pakete, null = noch nicht gesucht
  const findPack = () => Promise.all(PACKS.map(p => loadScript(p).then(() => '', () => p))).then(v => (packState = v.filter(Boolean)));
  const ids = () => [...new Set([...Object.keys(FILES).map(idOf), ...known().map(p => p.id)])];
  function nameOf(id) {
    const file = Object.keys(FILES).find(f => idOf(f) === id), p = known().find(q => q.id === id), n = file ? FILES[file] : p && p.name ? [p.name.de, p.name.en] : [];
    return String((EN ? n[1] : n[0]) || n[0] || id);
  }
  // Zwei Listen: „radio“ (Lieder, die Vorgabe) und „welt“ (Hintergrundmusik). Gespielt und gemischt wird immer nur innerhalb der gewählten.
  const listOf = id => (Object.keys(FILES).some(f => idOf(f) === id && f.startsWith('radio/')) || known().some(p => p.id === id && p.list === 'radio') ? 'radio' : 'welt');
  let list = Store.get('musik-liste') === 'welt' ? 'welt' : 'radio';
  const here = () => { const a = ids().filter(id => listOf(id) === list); return a.length ? a : ids().filter(id => listOf(id) === 'welt'); };
  // Zufallsfolge: gespeichert sind die abgewählten Stücke, so sind neue von selbst dabei. Jedes kommt einmal dran, bevor sich eines
  // wiederholt. Sind alle abgewählt oder nicht (mehr) da, gelten alle.
  // Der Reihe nach statt gemischt: im Musikkino umschaltbar
  let mixed = Store.get('musik-zufall', true) !== false;
  let off = new Set((v => (Array.isArray(v) ? v.filter(id => typeof id === 'string') : []))(Store.get('musik-aus'))), bag = [];
  const active = () => { const a = here().filter(id => !off.has(id)); return a.length ? a : here(); };
  function draw() {
    const a = active(), last = current && current.id;
    if (!mixed) { const all = here(), at = all.indexOf(last); return [...all.slice(at + 1), ...all].find(id => a.includes(id)); }
    bag = bag.filter(id => a.includes(id) && id !== last);
    if (!bag.length) {
      bag = shuffle(a.slice(), Math.random);
      if (bag.length > 1 && bag[bag.length - 1] === last) bag.unshift(bag.pop());      // nicht zweimal hintereinander
    }
    return bag.pop();
  }
  let ready = [];
  async function fetchPiece(id) {
    if (!known().some(p => p.id === id)) await loadScript(Object.keys(FILES).find(f => idOf(f) === id));
    const p = known().find(q => q.id === id);
    if (!p) throw new Error(id);
    if (ready[0] !== p) ready = [p, await decode(p.data)];        // beim Spulen und nach der Pause ohne neues Entpacken
    return ready;
  }
  // Lied zum gerade geöffneten Spiel: beginnt sofort oder, falls die Musik noch nicht läuft, als erstes. Danach geht es zufällig weiter.
  let fresh = true;                             // noch keine Eingabe, der Browser verbietet Ton
  let wanted = '', coming = '';                 // coming: wird gerade geladen
  function theme(game) {
    const id = THEMES[game] || '';
    wanted = id;
    if (!id || !musicOn || !active().includes(id) || !(song || starting)) return;
    if (song && current.id === id) wanted = ''; else skip(id);
  }
  // Wo im Stück wir sind: begun ist die Zeit, zu der es am Anfang gestanden hätte; held merkt sich die Stelle in der Pause
  let begun = 0, span = 0, held = null;
  const position = () => (song && span ? Math.max(0, ctx.currentTime - begun) % span : 0);
  async function startMusic(id = null, at = 0) {
    if (!musicOn || song) return;
    const mine = ++wish;                        // wird sie währenddessen umgeschaltet, gilt der letzte Wunsch
    starting = true; fresh = false;
    try {
      wake();
      if (packState === null) await findPack();
      const drawn = !ids().includes(id) && !active().includes(wanted);
      if (drawn) id = draw(); else { if (!ids().includes(id)) id = wanted; if (!bag.length) bag = shuffle(active().slice(), Math.random); }
      wanted = ''; coming = id; bag = bag.filter(b => b !== id);        // gezielt gespielte Stücke kommen in dieser Runde nicht noch einmal
      // Ist ein Stück nicht erreichbar, springt der Ersatz ein
      const [p, buffer] = await fetchPiece(id).catch(e => { if (id === ids()[0]) throw e; return fetchPiece(ids()[0]); });
      if (mine !== wish) return;
      song = ctx.createBufferSource(); songGain = ctx.createGain(); current = p;
      // Hintergrundmusik läuft als Schleife, Lieder (once) einmal bis zum Ende, dann kommt das nächste
      Object.assign(song, p.once ? { buffer } : { buffer, loop: true, loopStart: p.start, loopEnd: p.end });
      const mySong = song;
      if (p.once) song.onended = () => { if (song === mySong) skip(); };
      songGain.gain.setValueAtTime(.0001, ctx.currentTime);
      songGain.gain.linearRampToValueAtTime(MUSIC_VOLUME, ctx.currentTime + (p.once ? .2 : 1.5));
      song.connect(songGain).connect(musicOut);
      const len = p.end - p.start;
      span = p.once ? len : len * Math.max(1, Math.round(PLAY_SEC / len));
      if (p.id !== id || !(at < span - 1)) at = 0;
      song.start(0, p.start + at % len); begun = ctx.currentTime - at;
      if (!p.once && (active().length > 1 || !active().includes(p.id))) later(span - at);
      starting = false;
      changed();
    } catch (e) { changed(); /* ohne Musik weiterspielen; erst Aus- und Einschalten versucht es wieder */ }
  }
  // Zum nächsten Stück – ist gerade Ruhe, noch etwas warten
  function later(sec) { clearTimeout(nextTimer); nextTimer = setTimeout(() => (ctx.state !== 'running' ? later(30) : skip()), sec * 1000); }
  function fadeOut(sec) {
    clearTimeout(nextTimer);
    if (!song) return;
    const t = ctx.currentTime;
    songGain.gain.cancelScheduledValues(t); songGain.gain.setTargetAtTime(0, t, sec / 5);
    song.stop(t + sec); song = songGain = null;
  }
  function stopMusic() { wish++; starting = false; fadeOut(.7); }
  // Ohne id: das nächste der Zufallsfolge
  function skip(id = null, at = 0) { held = null; stopMusic(); startMusic(id, at); changed(); }
  // Musik leiser, solange die Siegmelodie läuft
  function duck(sec) {
    if (!songGain) return;
    const g = songGain.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(MUSIC_VOLUME * .2, t, .15); g.setTargetAtTime(MUSIC_VOLUME, t + sec * .85, .6);
  }
  // Browser erlauben Ton erst nach einer Eingabe: Mit der ersten beginnt die Musik. Einen Wimpernschlag später, denn öffnet sie ein Spiel,
  // soll gleich dessen Lied kommen. Der Ton selbst muss noch während der Eingabe geweckt werden (Safari).
  for (const n of ['pointerup', 'click', 'keydown']) addEventListener(n, () => {
    if (!musicOn) return;
    try { wake(); } catch (e) { return; }
    if (!song && !starting) setTimeout(() => { if (!song && !starting) startMusic(); }, 80);
  }, { capture: true });
  // Fenster verdeckt, minimiert oder anderer Tab: Am Rechner spielt die Musik weiter, am Handy ist Ruhe (sonst spielt sie in der Tasche)
  const desk = matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden && !(musicOn && desk.matches)) ctx.suspend(); else ctx.resume(); } });

  function setVolume(key, v) {
    vol[key] = Math.max(0, Math.min(100, Math.round(v)));
    Store.set(key + '-laut', vol[key]);
    if (ctx) (key === 'ton' ? soundOut : musicOut).gain.setTargetAtTime(vol[key] / 70, ctx.currentTime, .03);
  }
  return {
    play, motor, get on() { return on; }, set on(v) { on = !!v; if (!on) motor(null); Store.set('ton', on); },
    // Aus merkt sich die Stelle, An spielt dort weiter – außer man hat inzwischen ein Spiel mit eigenem Lied geöffnet
    get music() { return musicOn; },
    set music(v) {
      if (!!v === musicOn) return;
      musicOn = !!v; Store.set('musik', musicOn);
      if (musicOn) { const h = held && !wanted && here().includes(held.id) ? held : { id: null, at: 0 }; held = null; startMusic(h.id, h.at); }
      else { held = song ? { id: current.id, at: position() } : null; stopMusic(); }
      changed();
    },
    // Für das Musikkino: Was läuft (oder pausiert) gerade, zu welchem Spiel gehört es, wo sind wir? Vor der ersten Eingabe (waiting) ist Ton verboten.
    get now() {
      const id = song ? current.id : held && held.id;
      return id ? { id, name: nameOf(id), game: Object.keys(THEMES).find(g => THEMES[g] === id) || '', at: song ? position() : held.at, span } : null;
    },
    get waiting() { return musicOn && fresh; },
    seek(sec) { const n = this.now; if (!n) return; const at = Math.max(0, Math.min(span - 1, sec)); if (song) skip(n.id, at); else held.at = at; changed(); },
    get mixed() { return mixed; }, set mixed(v) { mixed = !!v; bag = []; Store.set('musik-zufall', mixed); changed(); },
    get volume() { return vol.ton; }, set volume(v) { setVolume('ton', v); },
    get musicVolume() { return vol.musik; }, set musicVolume(v) { setVolume('musik', v); },
    get playing() { return !!song; }, get loading() { return musicOn && (starting || fresh); },
    get title() { return song ? nameOf(current.id) : ''; },
    // Für die Liste: alle Stücke; pick spielt eines sofort, choose nimmt es in die Zufallsfolge auf oder heraus (mindestens eines bleibt)
    get pieces() { const a = active(); return here().map(id => ({ id, name: nameOf(id), on: a.includes(id), last: a.length === 1 && a[0] === id, playing: !!song && current.id === id })); },
    // Welche Listen es gibt (die zweite offline nur mit Paket) und welche gewählt ist; ein Wechsel spielt gleich aus der neuen
    get lists() { return ['radio', 'welt'].filter(l => ids().some(id => listOf(id) === l)); },
    get list() { return this.lists.includes(list) ? list : 'welt'; },
    set list(v) {
      if (!['welt', 'radio'].includes(v) || v === list) return;
      list = v; bag = []; held = null; Store.set('musik-liste', v);
      if (musicOn) skip(); else changed();
    },
    next() { if (musicOn && active().some(id => !song || id !== current.id)) skip(); },
    pick(id) { if (!ids().includes(id)) return; musicOn = true; wanted = ''; Store.set('musik', true); skip(id); },
    choose(id, v) {
      const a = active();
      if (!ids().includes(id) || (!v && a.length === 1 && a[0] === id)) return;
      if (v) off.delete(id); else off.add(id);
      Store.set('musik-aus', [...off]);
      if (!v && (song ? current.id === id : starting && coming === id)) return skip();
      // Wechsel neu planen: vielleicht gibt es jetzt erst ein nächstes Stück, oder keines mehr
      if (song && !current.once) { clearTimeout(nextTimer); if (active().some(k => k !== current.id)) later(span - position()); }
      changed();
    },
    theme, packs: PACKS, findPack, set onchange(fn) { changed = fn; },
  };
})();
