'use strict';
// ---------------------------------------------------------------------------
// Kurzweil – Rahmen: Übersicht, Wechsel zwischen den Spielen, Leiste, Spielzeit, Speichern, Dialoge, Einstellungen
//
// Ein neues Spiel braucht ein Objekt mit
//   id, name, text       Kennung (auch Adresse #id und Farbe --id in index.html), Name, ein Satz für die Übersicht
//   levels               Liste [Kennung, Name] der Stufen
//   help                 Spielregeln als HTML
//   preview(), picbg     Vorschaubild (SVG) und sein Hintergrund
//   create(level)        neue Partie; jede hat { v: 1, level, status: 'neu'|'laeuft'|'gewonnen'|'verloren', t: Sekunden }
//   sanitize(raw)        gespeicherte Partie prüfen, null wenn unbrauchbar;  forSave(S) was gespeichert wird
//   start(stage, api, S) Partie im Element stage aufbauen;  resize() neu einpassen;  key(e) Taste, true = verbraucht
// Freiwillig:
//   stop()               laufende Zeitgeber beenden
//   stats                Spalten der Statistik: 'played', 'won', 'best' (Zeit), 'top' (Punkte in S.points), 'low' (wenigste, in S.points), 'goal' (Ziel erreicht)
//   uncounted            Stufen ohne Statistik
//   halt(), idle()       anhalten (Fenster gewechselt, Dialog offen) / steht das Spiel gerade? Dann steht auch die Uhr
//   climb                nach einem Sieg die nächste Stufe anbieten (oder Funktion der Partie, die das entscheidet);  score(S) Punkte, die eine aufgegebene Partie zählt;  depth(S) erreichte Schicht
//   recolor()            Farben haben gewechselt (nur nötig, wenn das Spiel sie selbst ausliest)
// und kommt unten in GAMES. Von api bekommt das Spiel: started() beim ersten Zug, save() nach jedem weiteren, won(text),
// lost(text), finished(Titel, Text, gut) für Spiele um Punkte, goal() Ziel erreicht, party() Konfetti, top() Rekord, restart(S), toast(text), sound(name), motor(Tempo oder null, Schleife; null ohne Schleife hält alle an), facts([[Wert, Name]]) und tools([{ id, icon, label, run, off, pressed }]).
// ---------------------------------------------------------------------------
const GAMES = [Minen, Solitaer, Sudoku, Bilder, Doppelt, Schiffe, MauMau, Wuerfel, Schlange, Rennen, Golf, Stellwerk, Farbcode, Paare, Schatz, Kreuzwort, Gitter, Licht];
const $ = id => document.getElementById(id);
let game = null, S = null;       // laufendes Spiel und seine Partie (null = Übersicht)

// ------------------------------------------------------------------ Sprache und Farben
function applyLang() {
  document.documentElement.lang = LANG;
  if (!EN) return;
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
  document.querySelectorAll('[data-en-aria-label]').forEach(el => el.setAttribute('aria-label', el.dataset.enAriaLabel));
}
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  // Im Kino ist es dunkel, außer jemand möchte es ausdrücklich hell
  const t = Store.get('farben', 'auto'), dark = t === 'dunkel' || (t !== 'hell' && (darkQuery.matches || Kino.live));
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#19252c' : '#ffffff';
  if (game && game.recolor) game.recolor();
  Kino.recolor();
}
darkQuery.addEventListener('change', applyTheme);

// ------------------------------------------------------------------ Speichern
const saveKey = g => 'spiel-' + g.id;
function save() { if (game && S) Store.set(saveKey(game), game.forSave(S)); }
function loadGame(g) { try { return g.sanitize(Store.get(saveKey(g))); } catch (e) { return null; } }
addEventListener('pagehide', save);

// ------------------------------------------------------------------ Spielzeit: läuft nur, solange man wirklich spielt
setInterval(() => {
  if (!S || S.status !== 'laeuft' || document.hidden || $('dlg').open || (game.idle && game.idle())) return;
  S.t++;
  showTime();
  if (S.t % 10 === 0) save();
}, 1000);
const halt = () => { if (game && game.halt) game.halt(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { halt(); save(); } });
addEventListener('blur', halt);
const showTime = () => { const el = $('fTime'); if (el) el.textContent = fmtTime(S.t); };

// ------------------------------------------------------------------ Was die Spiele vom Rahmen bekommen
const statsOf = g => g.stats || ['played', 'won', 'best'];
const counts = () => !(game.uncounted || []).includes(S.level);
// Punktzahl einer beendeten oder aufgegebenen Partie festhalten
function settle() {
  if (!counts()) return false;
  if (game.depth) Stats.depth(game.id, S.level, game.depth(S));
  if (statsOf(game).includes('low')) return S.status === 'gewonnen' && Stats.low(game.id, S.level, S.points);
  return statsOf(game).includes('top') && Stats.points(game.id, S.level, game.score ? game.score(S) : S.points);
}
const api = {
  started() { if (counts()) Stats.count(game.id, S.level, 'played'); save(); },
  save,
  won(text) {
    let best = false;
    if (counts()) { if (statsOf(game).includes('best')) best = Stats.won(game.id, S.level, S.t); else Stats.count(game.id, S.level, 'won'); }
    save(); api.sound('gewonnen');
    showResult(true, best ? tt('Neue Bestzeit!', 'New best time!') : tt('Geschafft!', 'Well done!'), [fmtTime(S.t), text].filter(Boolean).join(' · '));
  },
  goal() { Stats.count(game.id, S.level, 'won'); api.sound('ziel'); },
  top: () => Stats.of(game.id, S.level).top,
  finished(title, text, good = false) {
    const record = settle();
    if (good && counts() && statsOf(game).includes('won')) Stats.count(game.id, S.level, 'won');
    // Geht es ums Gewinnen, bleibt stehen, wie es ausging; der Rekord steht dann daneben
    const solo = !statsOf(game).includes('won'), cheer = good || (record && solo);
    save(); api.sound(cheer ? 'gewonnen' : 'verloren');
    showResult(cheer, record && solo ? tt('Neuer Rekord!', 'New record!') : title, [record && !solo ? tt('Neuer Rekord!', 'New record!') : '', text, fmtTime(S.t)].filter(Boolean).join(' · '));
  },
  // quiet: Das Spiel hat schon einen eigenen Schlussklang (Explosion)
  lost(text, quiet = false) { save(); if (!quiet) api.sound('verloren'); showResult(false, text, fmtTime(S.t)); },
  party,
  restart(next) { confirmLeave(() => begin(game, next), tt('Diese Partie von vorn beginnen?', 'Start this game over?'), tt('Von vorn', 'Start over')); },
  toast,
  sound: name => Sfx.play(name),
  motor: (...a) => Sfx.motor(...a),
  facts(list) { $('facts').innerHTML = list.map(([v, n]) => `<div class="fact">${esc(v)}<small>${esc(n)}</small></div>`).join(''); },
  tools(list) {
    // Unverändert? Dann die Knöpfe stehen lassen – ein Klick während des Neuaufbaus ginge verloren
    const now = JSON.stringify(list);
    if ($('tools').dataset.now === now) { list.forEach((t, k) => { $('tools').children[k].onclick = t.run; }); return; }
    $('tools').dataset.now = now;
    const el = $('tools'), focus = el.contains(document.activeElement) ? document.activeElement.dataset.id : null;
    el.replaceChildren(...list.map(t => {
      const b = document.createElement('button');
      b.dataset.id = t.id; b.disabled = !!t.off; b.title = t.label; b.setAttribute('aria-label', t.label);
      if ('pressed' in t) b.setAttribute('aria-pressed', !!t.pressed);
      b.innerHTML = `<svg class="ic"><use href="#${t.icon}"/></svg><span class="${t.keep ? '' : 'lbl'}">${esc(t.label)}</span>`;
      b.onclick = t.run;
      return b;
    }));
    if (focus) { const b = el.querySelector(`[data-id="${focus}"]`); if (b) b.focus(); }
  },
};

// ------------------------------------------------------------------ Übersicht
function showHome() {
  leaveKino();
  if (game) { save(); if (game.stop) game.stop(); }
  game = S = null; Sfx.theme('');
  hideResult(); $('toast').hidden = true;
  $('stage').replaceChildren();
  $('tiles').replaceChildren(...GAMES.map(g => {
    const saved = loadGame(g), running = saved && saved.status === 'laeuft', b = document.createElement('button');
    const list = g.levels.map(([l]) => Stats.of(g.id, l)), won = list.reduce((n, e) => n + e.won, 0), top = Math.max(...list.map(e => e.top)), low = Math.min(...list.map(e => e.low || Infinity));
    b.className = 'tile';
    b.style.cssText = `--c: var(--${g.id}); --picbg: ${g.picbg}`;
    b.innerHTML = `<span class="pic">${g.preview()}</span><span class="tx"><strong>${esc(g.name)}</strong><span class="ds">${esc(g.text)}</span>
      <span class="st"><span class="go">${running ? tt('Weiterspielen', 'Continue') + ' · ' + fmtTime(saved.t) : tt('Spielen', 'Play')}</span>
      <span>${low < Infinity ? tt(`Rekord ${low} Schläge`, `Best ${low} strokes`) : top ? tt(`Rekord ${top}`, `Best ${top}`) : won ? tt(`${won}× gewonnen`, `${won}× won`) : ''}</span></span></span>`;
    b.onclick = () => { location.hash = g.id; };
    return b;
  }));
  showView();
}
function showView() {
  const kino = Kino.live, name = kino ? tt('Musikkino', 'Music Cinema') : game ? game.name : '';
  $('home').hidden = !!game || kino; $('play').hidden = !game; $('kino').hidden = !kino;
  for (const id of ['titleSep', 'gameTitle']) $(id).hidden = !name;
  $('bHelp').hidden = !game; $('bAudio').hidden = kino;
  $('gameTitle').textContent = name;
  document.title = name ? name + ' – Kurzweil' : 'Kurzweil';
  if (game) { document.documentElement.style.setProperty('--accent', `var(--${game.id})`); $('play').dataset.game = game.id; }
  else if (!kino) document.documentElement.style.removeProperty('--accent');
}

// ------------------------------------------------------------------ Musikkino (kino.js): nur Musik, und die Spiele spielen sich selbst
function showKino(play) {
  if (Kino.live) return;
  if (game) { save(); if (game.stop) game.stop(); }
  game = S = null;
  hideResult(); $('toast').hidden = true; $('stage').replaceChildren();
  $('kino').hidden = false; $('home').hidden = $('play').hidden = true;      // die Leinwand braucht ihre Größe, bevor es losgeht
  Kino.open(play);
  applyTheme(); showView(); updateAudio();
  packHint($('kHint'));
}
function leaveKino() { if (!Kino.live) return; Kino.close(); applyTheme(); }

// ------------------------------------------------------------------ Spiel öffnen
function openGame(g) {
  leaveKino();
  if (game) { save(); if (game.stop) game.stop(); }
  game = g; S = null;
  Sfx.theme(g.id);
  $('bar').innerHTML = `<select id="fLevel" aria-label="${tt('Stufe', 'Level')}">${g.levels.map(([l, n]) => `<option value="${l}">${esc(n)}</option>`).join('')}</select>
    <button id="bNew" aria-label="${tt('Neue Partie', 'New game')}" title="${tt('Neue Partie', 'New game')}"><svg class="ic"><use href="#i-new"/></svg><span class="lbl">${tt('Neu', 'New')}</span></button>
    <div class="fact"><span id="fTime"></span><small>${tt('Zeit', 'Time')}</small></div><div id="facts" style="display:contents"></div><div id="tools" style="display:contents"></div>`;
  $('fLevel').onchange = e => { const l = e.target.value; confirmLeave(() => newGame(l), undefined, undefined, () => { e.target.value = S.level; }); };
  $('bNew').onclick = () => confirmLeave(() => newGame(S.level));
  showView();
  const saved = loadGame(g), last = Store.get('stufe-' + g.id);
  // Worträtsel merken sich ihre Sprache: Ein unberührtes in der anderen Sprache wird ersetzt, ein angefangenes bleibt (mit Hinweis, siehe begin)
  if (saved && (saved.status === 'laeuft' || (saved.status === 'neu' && (saved.lang || LANG) === LANG))) begin(g, saved);
  else newGame(g.levels.some(([l]) => l === last) ? last : g.levels[0][0]);
}
function newGame(level) { Store.set('stufe-' + game.id, level); begin(game, game.create(level)); }
function begin(g, state) {
  if (g.stop) g.stop();
  if (S && S.status === 'laeuft') settle();      // aufgegeben – die Punkte zählen trotzdem
  S = state;
  hideResult(); $('toast').hidden = true;
  $('fLevel').value = S.level;
  $('other').hidden = (S.lang || LANG) === LANG;
  g.start($('stage'), api, S);
  showTime(); save();
}
// Läuft gerade eine Partie, erst nachfragen
function confirmLeave(yes, text = tt('Laufende Partie aufgeben und neu beginnen?', 'Give up the current game and start a new one?'), label = tt('Neu beginnen', 'Start new game'), no = () => {}) {
  if (!S || S.status !== 'laeuft') return yes();
  ask(text, label, yes, no);
}

// ------------------------------------------------------------------ Ergebnis und kurze Hinweise
// Nächste Stufe desselben Spiels (die ohne Statistik, etwa „Zu zweit“, zählen nicht dazu)
const nextLevel = () => { const l = game.levels[game.levels.findIndex(([k]) => k === S.level) + 1]; return l && !(game.uncounted || []).includes(l[0]) ? l : null; };
function showResult(won, title, text) {
  $('toast').hidden = true;
  // Geschafft und es gibt eine schwerere Stufe? Dann gleich dorthin weiter
  const el = $('result'), climb = typeof game.climb === 'function' ? game.climb(S) : game.climb, up = climb && S.status === 'gewonnen' && nextLevel(), more = !up && S.status === 'gewonnen' && statsOf(game).includes('won') && nextLevel();
  el.className = won ? '' : 'lost';
  el.innerHTML = `<div><strong>${esc(title)}</strong><span class="rt">${esc(text)}</span></div>
    <div class="rb">${up ? `<button class="primary" id="rUp">${tt(`Weiter: ${esc(up[1])}`, `Next: ${esc(up[1])}`)}</button>` : ''}<button class="${up ? '' : 'primary'}" id="rNew">${up ? tt('Noch einmal', 'Play again') : tt('Neue Partie', 'New game')}</button>${more ? `<button id="rMore">${tt(`Weiter: ${esc(more[1])}`, `Next: ${esc(more[1])}`)}</button>` : ''}<button id="rHome">${tt('Übersicht', 'Overview')}</button></div>`;
  el.hidden = false;
  // Verdeckt das Fenster einen Teil des Spielfelds (etwa die Siegreihe), rückt das Feld nach oben und wird passend kleiner
  const board = $('stage').firstElementChild, h = el.offsetHeight;
  if (board && board.getBoundingClientRect().bottom > innerHeight - h - 24) $('play').style.paddingBottom = h + 28 + 'px';
  $('rNew').onclick = () => newGame(S.level);
  if (more) $('rMore').onclick = () => newGame(more[0]);
  if (up) $('rUp').onclick = () => newGame(up[0]);
  $('rHome').onclick = () => { location.hash = ''; };
}
// Konfetti für besondere Augenblicke, in den Farben der Spiele
function party() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('div'); el.className = 'party'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = Array.from({ length: 70 }, (_, k) => `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:var(--${GAMES[k % GAMES.length].id});animation-delay:${(Math.random() * 1.1).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(360 + Math.random() * 720)}deg"></i>`).join('');
  document.body.append(el); setTimeout(() => el.remove(), 5400);
}
const hideResult = () => { Feier.stop(); $('result').hidden = true; $('play').style.paddingBottom = ''; };
let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
}

// ------------------------------------------------------------------ Dialoge
function dialog(html) {
  halt();
  const d = $('dlg');
  d.innerHTML = html;
  d.onclose = null;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  d.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => d.close(); });
  return d;
}
// Klick neben das Fenster schließt es
$('dlg').addEventListener('click', e => {
  if (e.target !== $('dlg')) return;
  const r = $('dlg').getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $('dlg').close();
});
function ask(text, label, yes, no = () => {}) {
  const d = dialog(`<h2>${esc(text)}</h2><div class="btns"><button data-close>${tt('Abbrechen', 'Cancel')}</button><button class="primary" id="dYes">${esc(label)}</button></div>`);
  let done = false;
  $('dYes').onclick = () => { done = true; d.close(); yes(); };
  d.onclose = () => { if (!done) no(); };
}
function showHelp() {
  const COLS = { played: [tt('Gespielt', 'Played'), e => e.played], won: [tt('Gewonnen', 'Won'), e => e.won], goal: [tt('Ziel erreicht', 'Goal reached'), e => e.won],
    best: [tt('Bestzeit', 'Best time'), e => (e.best ? fmtTime(e.best) : '–')], top: [tt('Rekord', 'Best score'), e => e.top || '–'], deep: [tt('Schicht', 'Layer'), e => e.deep || '–'], low: [tt('Wenigste Schläge', 'Fewest strokes'), e => e.low || '–'] };
  const cols = [...statsOf(game), ...(game.depth ? ['deep'] : [])].map(k => COLS[k]), levels = game.levels.filter(([l]) => !(game.uncounted || []).includes(l));
  const rows = levels.map(([l, n]) => { const e = Stats.of(game.id, l); return `<tr><td>${esc(n)}</td>${cols.map(c => `<td>${c[1](e)}</td>`).join('')}</tr>`; }).join('');
  dialog(`<h2>${esc(game.name)}</h2>${game.help}<h3>${tt('Deine Statistik', 'Your statistics')}</h3>
    <table><tr><th>${tt('Stufe', 'Level')}</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr>${rows}</table>
    <div class="btns"><button class="primary" data-close>${tt('Schließen', 'Close')}</button></div>`);
}
function showSettings() {
  const link = (file, name) => `<a href="https://github.com/masa3418/kurzweil/blob/main/${file}" target="_blank" rel="noopener">${name}</a>`;
  const t = Store.get('farben', 'auto'), opt = (v, n) => `<option value="${v}"${v === t ? ' selected' : ''}>${n}</option>`;
  dialog(`<h2>${tt('Einstellungen', 'Settings')}</h2>
    <label class="row">${tt('Farben', 'Colours')}<select id="sTheme">${opt('auto', tt('Wie das Gerät', 'Match device'))}${opt('hell', tt('Hell', 'Light'))}${opt('dunkel', tt('Dunkel', 'Dark'))}</select></label>
    <div class="row"><span>${tt('Partien, Statistik und Einstellungen', 'Games, statistics and settings')}</span><button id="sReset">${tt('Alles löschen', 'Delete all')}</button></div>
    <div class="note about"><h3>${tt('Lizenz und KI', 'License and AI')}</h3>
      <p>${tt('Kurzweil ist <b>mit KI entstanden</b>, Musik, Gesang und Aufnahmen sind <b>mit KI erzeugt</b>:', 'Kurzweil was <b>made with AI</b>; music, vocals and recordings were <b>generated with AI</b>:')}</p>
      <ul><li><b>Claude</b> (Anthropic): ${tt('Programmierung und Liedtexte', 'programming and song lyrics')}</li>
      <li><b>Stable Audio</b> (Stability AI): ${tt('Geräusche, Melodien am Partieende und Hintergrundmusik', 'sounds, closing jingles and background music')}</li>
      <li><b>Suno</b>: ${tt('Musik und Gesang im Alten Radio', 'music and vocals of the Old Radio')}</li></ul>
      <p>${tt('Alle Grafiken zeichnet das Programm selbst, während du spielst. In den Spielen steckt keine einzige Bilddatei.', 'All graphics are drawn by the program itself while you play. There is not a single image file in the games.')}</p>
      <p>${tt(`Kurzweil steht unter der ${link('LICENSE', 'MIT-Lizenz')}. Ausgenommen sind die Lieder im Alten Radio, für sie gilt eine ${link('radio/LIZENZ.md', 'eigene Lizenz')}: spielen und mit Kurzweil weitergeben ja, anderswo verwenden nein.`, `Kurzweil is released under the ${link('LICENSE', 'MIT license')}. The Old Radio songs are the exception, they have ${link('radio/LIZENZ.md', 'their own license')}: play them and share them with Kurzweil, but do not use them elsewhere.`)}</p>
      <h3>${tt('Datenschutz', 'Privacy')}</h3>
      <p>${tt(`Keine Cookies, kein Tracking. Partien, Statistik und Einstellungen bleiben nur in deinem Browser. Die Online-Fassung liegt bei GitHub, das technisch nötige Daten wie die IP-Adresse verarbeitet (${link('README.md#datenschutz', 'mehr dazu')}).`, `No cookies, no tracking. Games, statistics and settings stay in your browser only. The online version is hosted by GitHub, which processes technically necessary data such as the IP address (${link('README.md#datenschutz', 'more, in German')}).`)}</p></div>
    <p class="note">Kurzweil ${VERSION} · <a href="https://github.com/masa3418/kurzweil" target="_blank" rel="noopener" style="color:inherit">${tt('Quelltext auf GitHub', 'Source on GitHub')}</a></p>
    <div class="btns"><button class="primary" data-close>${tt('Schließen', 'Close')}</button></div>`);
  $('sTheme').onchange = e => { Store.set('farben', e.target.value); applyTheme(); };
  $('sReset').onclick = () => ask(tt('Alle Partien, Bestzeiten und Einstellungen löschen?', 'Delete all games, best times and settings?'), tt('Alles löschen', 'Delete all'), () => {
    S = game = null;             // sonst speichert „pagehide“ die Partie beim Neuladen wieder
    Store.clear(); location.hash = ''; location.reload();
  });
}

// ------------------------------------------------------------------ Musik und Töne (Knopf in der Kopfzeile)
function updateAudio() {
  const icon = (id, name) => { $(id).querySelector('use').setAttribute('href', '#i-' + name); };
  icon('bAudio', Sfx.on || Sfx.music ? 'sound' : 'mute');
  $('bAudio').classList.toggle('live', Sfx.playing);
  icon('aPlay', Sfx.music ? 'pause' : 'play'); icon('aSound', Sfx.on ? 'sound' : 'mute');
  $('aPlay').setAttribute('aria-label', Sfx.music ? tt('Musik ausschalten', 'Turn music off') : tt('Musik einschalten', 'Turn music on'));
  $('aSound').setAttribute('aria-label', Sfx.on ? tt('Töne ausschalten', 'Turn sounds off') : tt('Töne einschalten', 'Turn sounds on'));
  $('aTitle').textContent = !Sfx.music ? tt('Aus', 'Off') : Sfx.playing ? Sfx.title : Sfx.loading ? tt('Lädt …', 'Loading …') : tt('Nicht erreichbar', 'Not available');
  $('aState').textContent = Sfx.on ? tt('An', 'On') : tt('Aus', 'Off');
  $('aMusic').value = Sfx.musicVolume; $('aVolume').value = Sfx.volume;
  $('aMusic').classList.toggle('off', !Sfx.music); $('aVolume').classList.toggle('off', !Sfx.on);
  const list = Sfx.pieces;
  for (const box of [$('aLists'), $('kLists')]) {
    box.hidden = Sfx.lists.length < 2;
    for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.list === Sfx.list);
  }
  $('aNext').hidden = !Sfx.music || !list.some(p => p.on && !p.playing);
  $('aMore').hidden = list.length < 2;
  if (list.length < 2) $('aList').hidden = true;
  $('aMore').setAttribute('aria-expanded', !$('aList').hidden);
  $('aCount').textContent = tt(`${list.filter(p => p.on).length} von ${list.length} in der Zufallsfolge`, `${list.filter(p => p.on).length} of ${list.length} in the shuffle`);
  $('kCount').textContent = $('aCount').textContent;
  fillPieces($('aPieces'), list); fillPieces($('kPieces'), list);
}
// Stücke als Zeilen: antippen spielt, das Häkchen nimmt sie in die Folge auf
function fillPieces(box, list) {
  // Nur neu bauen, wenn Stücke dazukommen; sonst bleibt der Fokus erhalten
  const key = list.map(p => p.id).join();
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.innerHTML = list.map(p => `<li><button data-id="${esc(p.id)}"><svg class="ic"><use href="#i-play"/></svg><span>${esc(p.name)}</span></button><input type="checkbox" aria-label="${esc(tt(`${p.name} in der Zufallsfolge`, `${p.name} in the shuffle`))}"></li>`).join('');
    [...box.children].forEach((li, k) => { li.children[0].onclick = () => Sfx.pick(list[k].id); li.children[1].onchange = e => { Sfx.choose(list[k].id, e.target.checked); updateAudio(); }; });
  }
  list.forEach((p, k) => {
    const li = box.children[k];
    li.classList.toggle('now', p.playing);
    li.children[0].setAttribute('aria-label', p.playing ? tt(`${p.name}, läuft gerade`, `${p.name}, now playing`) : tt(`${p.name} abspielen`, `Play ${p.name}`));
    li.children[0].querySelector('use').setAttribute('href', p.playing ? '#i-sound' : '#i-play');
    li.children[1].checked = p.on; li.children[1].disabled = p.last;
  });
}
function showAudio(open) {
  if (open === !$('audio').hidden) return;
  $('audio').hidden = !open;
  $('bAudio').setAttribute('aria-expanded', open);
  if (!open) return;
  halt(); updateAudio();
  packHint($('aHint'));
}
// Offline-Fassung: Liegen die Musikpakete daneben? Sonst sagen, dass es mehr gibt
function packHint(el) {
  if (Sfx.packs.length) Sfx.findPack().then(missing => {
    const names = missing.map(p => `<b>${esc(p)}</b>`).join(tt(' und ', ' and ')), one = missing.length === 1;
    el.hidden = !missing.length;
    el.innerHTML = tt(`Mehr Musik steckt in ${names}. Leg ${one ? 'die Datei' : 'die Dateien'} in denselben Ordner wie das Spiel.`, `There is more music in ${names}. Put the ${one ? 'file' : 'files'} into the same folder as the game.`) +
      ` <a href="https://github.com/masa3418/kurzweil/releases" target="_blank" rel="noopener">${tt('Herunterladen ↗', 'Download ↗')}</a>`;
    updateAudio();
  });
}
Sfx.onchange = () => { updateAudio(); Kino.update(); };
$('bAudio').onclick = () => showAudio($('audio').hidden);
$('aPlay').onclick = () => { Sfx.music = !Sfx.music; };
$('aNext').onclick = () => Sfx.next();
for (const b of [...$('aLists').children, ...$('kLists').children]) b.onclick = () => { Sfx.list = b.dataset.list; updateAudio(); };
$('aKino').onclick = $('bKino').onclick = () => { location.hash = 'kino'; };
$('aMore').onclick = () => { $('aList').hidden = !$('aList').hidden; updateAudio(); };
$('aSound').onclick = () => { Sfx.on = !Sfx.on; Sfx.play('klick'); updateAudio(); };
$('aMusic').oninput = e => { Sfx.musicVolume = +e.target.value; };
$('aVolume').oninput = e => { Sfx.volume = +e.target.value; };
$('aVolume').onchange = () => Sfx.play('ablegen');
// Klick daneben oder Escape schließt
document.addEventListener('pointerdown', e => { if (!$('audio').hidden && !e.target.closest('#audio, #bAudio')) showAudio(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('audio').hidden) { showAudio(false); $('bAudio').focus(); } });

// ------------------------------------------------------------------ Eingaben, Adresse, Start
addEventListener('keydown', e => {
  if (Kino.live) { if (!$('dlg').open && !e.altKey && Kino.key(e)) e.preventDefault(); return; }
  if (!game || $('dlg').open || e.altKey || (e.target.closest && e.target.closest('select, #audio, #bAudio'))) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() !== 'z') return;    // nur Strg+Z gehört uns
  if (game.key(e)) e.preventDefault();
});
let sizeTimer = 0;
new ResizeObserver(() => { clearTimeout(sizeTimer); sizeTimer = setTimeout(() => { if (game) game.resize(); }, 40); }).observe($('stage'));
function route(e) {
  showAudio(false);
  if ($('dlg').open) $('dlg').close();
  // Wer das Kino öffnet, möchte Musik; steht es schon beim Laden in der Adresse, wartet es auf die erste Eingabe
  if (location.hash === '#kino') return showKino(!!e);
  const g = GAMES.find(x => x.id === location.hash.slice(1));
  if (g) { if (g !== game) openGame(g); } else showHome();
}
addEventListener('hashchange', route);
$('brand').onclick = () => { location.hash = ''; };
$('bHelp').onclick = showHelp;
$('bSet').onclick = showSettings;
$('bOther').onclick = () => confirmLeave(() => newGame(S.level));
$('bLang').textContent = EN ? 'Deutsch' : 'English';
$('bLang').lang = EN ? 'de' : 'en';
$('bLang').onclick = () => { save(); Store.set('lang', EN ? 'de' : 'en'); location.reload(); };

// Die Viererreihe gab es bis 0.2.0 – ihre gespeicherten Reste wegräumen
for (const k of ['spiel-vier', 'stufe-vier', 'vier-beginn', 'musik-stueck']) Store.remove(k);

applyTheme(); applyLang(); updateAudio(); route();

// Installierbare App nur online (GitHub Pages) – per Doppelklick geöffnet gibt es keinen Service Worker
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
