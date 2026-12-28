'use strict';
// ---------------------------------------------------------------------------
// Bilderrätsel – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Gemalt wird mit einem Strich: Der erste Tipp legt fest, was geschieht (malen, ankreuzen, löschen), der Strich bleibt in seiner Zeile oder Spalte.
// Fertige Bilder sammelt das Album (Store „bilder-album“, je Stufe eine Liste). Wer noch nie gespielt hat, bekommt zuerst eine Einführung (lesson).
// ---------------------------------------------------------------------------
const Bilder = (() => {
  const R = BilderRegeln;
  const INK = { r: '#d8392f', p: '#f59bb0', g: '#3f9142', l: '#8fc65a', b: '#2f6fc4', c: '#8fd0ee', y: '#f4c63d', o: '#ee8a2b', n: '#8a5a33', k: '#2b2f3a', s: '#8f9ba6', w: '#f7f4ec', v: '#8d5ac2' };
  const NAMES = {
    herz: tt('Ein Herz', 'A heart'), haus: tt('Ein Haus', 'A house'), fisch: tt('Ein Fisch', 'A fish'), pilz: tt('Ein Pilz', 'A mushroom'), baum: tt('Ein Baum', 'A tree'), tasse: tt('Eine Tasse', 'A cup'),
    schluessel: tt('Ein Schlüssel', 'A key'), boot: tt('Ein Boot', 'A boat'), apfel: tt('Ein Apfel', 'An apple'), ente: tt('Eine Ente', 'A duck'), blume: tt('Eine Blume', 'A flower'), kater: tt('Ein Kater', 'A tomcat'),
    schirm: tt('Ein Regenschirm', 'An umbrella'), anker: tt('Ein Anker', 'An anchor'), kaktus: tt('Ein Kaktus', 'A cactus'), eule: tt('Eine Eule', 'An owl'), kirschen: tt('Zwei Kirschen', 'Two cherries'), rakete: tt('Eine Rakete', 'A rocket'),
    schneemann: tt('Ein Schneemann', 'A snowman'), krone: tt('Eine Krone', 'A crown'), frosch: tt('Ein Frosch', 'A frog'), birne: tt('Eine Glühbirne', 'A light bulb'), auto: tt('Ein Auto', 'A car'), falter: tt('Ein Schmetterling', 'A butterfly'),
    segler: tt('Ein Segelschiff', 'A sailing ship'), leuchtturm: tt('Ein Leuchtturm', 'A lighthouse'), katze: tt('Eine Katze', 'A cat'), schnecke: tt('Eine Schnecke', 'A snail'), pinguin: tt('Ein Pinguin', 'A penguin'), lok: tt('Eine Dampflok', 'A steam engine'),
    ballon: tt('Ein Heißluftballon', 'A hot-air balloon'), hase: tt('Ein Hase', 'A rabbit'), muehle: tt('Eine Windmühle', 'A windmill'), schildkroete: tt('Eine Schildkröte', 'A turtle'), kanne: tt('Eine Teekanne', 'A teapot'), elefant: tt('Ein Elefant', 'An elephant'),
    kerze: tt('Eine Kerze', 'A candle'), eis: tt('Ein Eis', 'An ice cream'), glocke: tt('Eine Glocke', 'A bell'), krabbe: tt('Eine Krabbe', 'A crab'), stern: tt('Ein Stern', 'A star'), drachen: tt('Ein Drachen', 'A kite'), noten: tt('Zwei Noten', 'Two notes'), ufo: tt('Ein Ufo', 'A UFO'),
    wal: tt('Ein Wal', 'A whale'), wecker: tt('Ein Wecker', 'An alarm clock'), tulpe: tt('Eine Tulpe', 'A tulip'), gitarre: tt('Eine Gitarre', 'A guitar'), toertchen: tt('Ein Törtchen', 'A cupcake'), roboter: tt('Ein Roboter', 'A robot'), palme: tt('Eine Palme', 'A palm tree'), igel: tt('Ein Igel', 'A hedgehog'),
    burg: tt('Eine Burg', 'A castle'), teddy: tt('Ein Teddybär', 'A teddy bear'), traktor: tt('Ein Traktor', 'A tractor'), giraffe: tt('Eine Giraffe', 'A giraffe'), kamel: tt('Ein Kamel', 'A camel'), dino: tt('Ein Dinosaurier', 'A dinosaur'), schwein: tt('Ein Schwein', 'A pig'), feuerwehr: tt('Ein Feuerwehrauto', 'A fire engine'),
    geschenk: tt('Ein Geschenk', 'A present'), blitz: tt('Ein Blitz', 'A bolt of lightning'), zelt: tt('Ein Zelt', 'A tent'), stiefel: tt('Ein Stiefel', 'A boot'), brief: tt('Ein Brief', 'A letter'), hund: tt('Ein Hund', 'A dog'), vogel: tt('Ein Vogel', 'A bird'), klee: tt('Ein Kleeblatt', 'A clover leaf'),
    regenbogen: tt('Ein Regenbogen', 'A rainbow'), zauberhut: tt('Ein Zauberhut', 'A wizard\'s hat'), gespenst: tt('Ein Gespenst', 'A ghost'), burger: tt('Ein Burger', 'A burger'), pokal: tt('Ein Pokal', 'A trophy'), erdbeere: tt('Eine Erdbeere', 'A strawberry'), kamera: tt('Eine Kamera', 'A camera'), maus: tt('Eine Maus', 'A mouse'),
    hai: tt('Ein Hai', 'A shark'), socke: tt('Eine Ringelsocke', 'A stripy sock'), ananas: tt('Eine Ananas', 'A pineapple'), giesskanne: tt('Eine Gießkanne', 'A watering can'), loewe: tt('Ein Löwe', 'A lion'), fuchs: tt('Ein Fuchs', 'A fox'), bus: tt('Ein Bus', 'A bus'), hubschrauber: tt('Ein Hubschrauber', 'A helicopter'),
    sonnenblume: tt('Eine Sonnenblume', 'A sunflower'), pferd: tt('Ein Pferd', 'A horse'), papagei: tt('Ein Papagei', 'A parrot'), flugzeug: tt('Ein Flugzeug', 'A plane'), totenkopf: tt('Ein Totenkopf', 'A skull'), trauben: tt('Weintrauben', 'Grapes'),
    paragraf: tt('§, das Paragrafenzeichen', '§, the section sign'), klammeraffe: tt('@, der Klammeraffe', '@, the at sign'), eszett: tt('ß, das Eszett, gibt es nur im Deutschen', 'ß, a letter found only in German'), euro: tt('€, das Eurozeichen', '€, the euro sign'),
    omega: tt('Ω, Omega, der letzte griechische Buchstabe', 'Ω, omega, the last Greek letter'), psi: tt('Ψ, Psi (Griechisch)', 'Ψ, psi (Greek)'), sigma: tt('Σ, Sigma (Griechisch), in der Mathematik die Summe', 'Σ, sigma (Greek), the sum in mathematics'),
    sche: tt('Ж (Kyrillisch), klingt wie das G in Garage', 'Ж (Cyrillic), sounds like the s in measure'), schtscha: tt('Щ, Schtscha (Kyrillisch)', 'Щ, shcha (Cyrillic)'), alef: tt('א, Alef, der erste hebräische Buchstabe', 'א, alef, the first Hebrew letter'), ain: tt('ع, Ain (Arabisch)', 'ع, ain (Arabic)'),
    han: tt('한, Han (Koreanisch)', '한, han (Korean)'), zbaum: tt('木, Baum (Chinesisch und Japanisch)', '木, tree (Chinese and Japanese)'), zberg: tt('山, Berg (Chinesisch und Japanisch)', '山, mountain (Chinese and Japanese)'), zwasser: tt('水, Wasser (Chinesisch und Japanisch)', '水, water (Chinese and Japanese)'),
    zsonne: tt('日, Sonne oder Tag (Chinesisch und Japanisch)', '日, sun or day (Chinese and Japanese)'), zmond: tt('月, Mond oder Monat (Chinesisch und Japanisch)', '月, moon or month (Chinese and Japanese)'), zwagen: tt('車, Wagen (Chinesisch und Japanisch)', '車, vehicle (Chinese and Japanese)'),
    ztor: tt('門, Tor (Chinesisch und Japanisch)', '門, gate (Chinese and Japanese)'), zregen: tt('雨, Regen (Chinesisch und Japanisch)', '雨, rain (Chinese and Japanese)'),
  };
  let S, api, box, grid, side, corner, cells = [], heads = [], all = [], clue = [], n = 8, cross = false, stroke = null, tip = null, focusAt = 0, typing = false, lesson = null;
  const over = () => S.status === 'gewonnen';
  const album = level => { const a = Store.get('bilder-album'), l = a && typeof a === 'object' ? a[level] : null; return Array.isArray(l) ? l.filter(p => Object.hasOwn(R.PICS[level], p)) : []; };
  // Gelöste Fassungen (Store „bilder-fassungen“): jedes Bild gibt es auch gespiegelt
  const versions = level => { const a = Store.get('bilder-fassungen'), l = a && typeof a === 'object' ? a[level] : null; return Array.isArray(l) ? l.filter(k => typeof k === 'string') : []; };
  function collect() {
    if (!api.show) {
      const a = Store.get('bilder-fassungen'), next = a && typeof a === 'object' && !Array.isArray(a) ? a : {}, k = R.key(S.pic, S.flip);
      if (!versions(S.level).includes(k)) { next[S.level] = [...versions(S.level), k]; Store.set('bilder-fassungen', next); }
    }
    const list = album(S.level); if (api.show || list.includes(S.pic)) return;
    const a = Store.get('bilder-album'), next = a && typeof a === 'object' && !Array.isArray(a) ? a : {};
    next[S.level] = [...list, S.pic]; Store.set('bilder-album', next);
  }
  // Bild als SVG; gleichfarbige Felder nebeneinander werden ein Rechteck
  function picture(level, pic, flip = 0) {
    const c = R.colors(level, pic, flip), N = R.LEVELS[level].n; let o = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N;) { const q = c[y * N + x]; let w = 1; while (x + w < N && c[y * N + x + w] === q) w++; if (q) o += `<path fill="${INK[q]}" d="M${x} ${y}h${w}v1.03h-${w}z"/>`; x += w; }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`;
  }

  // ---------------------------------------------------------------- Einführung: ein kleines Herz, Schritt für Schritt
  const STEPS = [
    [tt('Fang mit der größten Zahl an', 'Start with the biggest number'), tt('Die <b>5</b> heißt: fünf Felder direkt nebeneinander. Die Zeile hat genau fünf Felder, also werden alle ausgemalt. Tipp sie an.', 'The <b>5</b> means five squares side by side. The row has exactly five squares, so all of them are filled. Tap them.')],
    [tt('Gleich noch einmal', 'And again'), tt('Auch hier steht eine <b>5</b>. Mal die ganze Zeile aus.', 'Here is another <b>5</b>. Fill the whole row.')],
    [tt('Jetzt die Spalten', 'Now the columns'), tt('Über den beiden Randspalten steht eine <b>2</b>, und zwei Felder sind dort schon ausgemalt. Alle anderen bleiben also leer. Tipp sie an, um sie <b>anzukreuzen</b>. Das X ist nur eine Merkhilfe: Hier kommt nichts hin.', 'The two outer columns say <b>2</b>, and two squares are already filled there. So all the others stay empty. Tap them to <b>cross them out</b>. The X is just a reminder: nothing goes here.')],
    [tt('Zwei Zahlen: 1 und 1', 'Two numbers: 1 and 1'), tt('<b>1 &nbsp;1</b> heißt: ein Feld, dann <b>mindestens eine Lücke</b>, dann noch ein Feld. Direkt nebeneinander wären sie eine 2. Drei Felder sind noch frei, also bleibt nur: ausmalen, Lücke, ausmalen.', '<b>1 &nbsp;1</b> means one square, then <b>at least one gap</b>, then another square. Side by side they would be a 2. Three squares are still free, so it can only be: fill, gap, fill.')],
    [tt('Kreuze helfen', 'Crosses help'), tt('Hier gehören <b>3</b> Felder am Stück hin. Zwei sind angekreuzt, genau drei sind übrig.', 'This row needs <b>3</b> squares side by side. Two are crossed out, exactly three are left.')],
    [tt('Schau wieder auf die Spalten', 'Look at the columns again'), tt('Diese beiden Spalten verlangen eine <b>4</b>, und vier Felder am Stück stehen schon da. Das unterste bleibt leer.', 'These two columns ask for a <b>4</b>, and four squares side by side are already there. The bottom one stays empty.')],
    [tt('Das letzte Feld', 'The last square'), tt('In der untersten Zeile fehlt noch eine <b>1</b>, und nur ein Feld ist frei.', 'The bottom row still needs a <b>1</b>, and only one square is free.')],
  ];
  function teach(stage) {
    const L = R.lesson(), val = new Array(L.n * L.n).fill(0); let step = 0;
    Store.set('bilder-einfuehrung', true);
    box = document.createElement('div'); box.className = 'bi teach';
    box.innerHTML = `<div class="bi-say" role="status"></div><div class="bi-grid" role="group" aria-label="${tt('Übungsgitter', 'Practice grid')}"></div>`;
    const [say, board] = box.children, put = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; board.append(e); return e; }, head = k => put('div', k < L.n ? 'rh' : 'ch', L.clue[k].map(v => `<b>${v}</b>`).join(''));
    put('i', 'corner'); const hs = []; for (let x = 0; x < L.n; x++) hs[L.n + x] = head(L.n + x);
    const cs = []; for (let y = 0; y < L.n; y++) { hs[y] = head(y); for (let x = 0; x < L.n; x++) { const i = y * L.n + x, b = put('button', ''); cs[i] = b; b.onclick = () => tap(i); } }
    const leave = () => { lesson = null; start(stage, api, S); };
    function tap(i) {
      const now = L.steps[step]; if (!now) return;
      if (now.sure[i] === undefined || val[i]) { if (!val[i]) { api.sound('falsch'); say.classList.remove('nudge'); void say.offsetWidth; say.classList.add('nudge'); } return; }
      val[i] = now.sure[i]; api.sound(val[i] === 1 ? 'pinsel' : 'notiz');
      if (Object.keys(now.sure).every(k => val[k])) { step++; if (step === L.steps.length) api.sound('gewonnen'); }
      show();
    }
    function show() {
      const now = L.steps[step], line = new Set(now ? now.on.flatMap(k => L.all[k]) : []);
      board.classList.toggle('done', !now);
      cs.forEach((b, i) => {
        b.className = [val[i] === 1 ? 'f' : val[i] === 2 && now ? 'x' : '', line.has(i) ? 'ln' : '', now && now.sure[i] !== undefined && !val[i] ? 'tip' : ''].filter(Boolean).join(' ');
        b.style.background = now ? '' : L.colors[i] ? INK[L.colors[i]] : 'var(--canvas)';
        b.setAttribute('aria-label', tt(`Zeile ${Math.floor(i / L.n) + 1}, Spalte ${i % L.n + 1}: ${val[i] === 1 ? 'ausgemalt' : val[i] === 2 ? 'angekreuzt' : 'offen'}`, `Row ${Math.floor(i / L.n) + 1}, column ${i % L.n + 1}: ${val[i] === 1 ? 'filled' : val[i] === 2 ? 'crossed out' : 'open'}`));
      });
      hs.forEach((h, k) => { h.classList.toggle('ln', !!now && now.on.includes(k)); h.classList.toggle('ok', !(now && now.on.includes(k)) && L.all[k].filter(i => val[i] === 1).length === L.clue[k].reduce((a, v) => a + v, 0)); });
      say.innerHTML = now ? `<small>${tt(`Einführung, Schritt ${step + 1} von ${L.steps.length}`, `Introduction, step ${step + 1} of ${L.steps.length}`)}</small><h3>${STEPS[step][0]}</h3><p>${STEPS[step][1]}</p>`
        : `<small>${tt('Geschafft!', 'Well done!')}</small><h3>${tt('Ein Herz!', 'A heart!')}</h3><p>${tt('So geht jedes Rätsel: Such eine Zeile oder Spalte, in der etwas feststeht, und schau dann, was das für die anderen heißt.', 'Every puzzle works like this: find a row or column where something is certain, then see what that means for the others.')}</p><ul><li>${tt('Fahr mit der Maus über eine Zahl oder <b>tipp sie an</b>: Dann steht dort, was sie bedeutet.', 'Move the mouse over a number or <b>tap it</b> to see what it means.')}</li><li>${tt('<b>Blasse Zahlen</b>: Die Anzahl stimmt. Ob die Felder richtig liegen, zeigt erst der Vergleich mit der anderen Richtung.', '<b>Faded numbers</b>: the count is right. Whether the squares are in the right place only shows when you compare the other direction.')}</li><li>${tt('<b>Rote Zahlen</b>: So kann es nicht mehr aufgehen.', '<b>Red numbers</b>: it cannot work out like this.')}</li><li>${tt('Kommst du nicht weiter, hilft der <b>Tipp</b>.', 'If you are stuck, use a <b>hint</b>.')}</li></ul><button class="primary">${tt('Los geht’s', 'Let’s go')}</button>`;
      const b = say.querySelector('button'); if (b) { b.onclick = leave; b.focus({ preventScroll: true }); }
      if (!now && lesson) lesson.resize();      // der Schlusstext ist länger, das fertige Herz rückt zusammen
      api.facts([[`${Math.min(step + 1, L.steps.length)}/${L.steps.length}`, tt('Schritt', 'Step')]]);
      api.tools([{ id: 'raus', icon: 'i-x', label: now ? tt('Überspringen', 'Skip') : tt('Schließen', 'Close'), keep: true, run: leave }]);
    }
    lesson = { resize() { const st = box.parentElement, W = st.clientWidth - 22, tall = W < 760; box.classList.toggle('tall', tall); const s = Math.max(step < L.steps.length ? 34 : 22, Math.min(64, Math.floor(((tall ? W : W - 380) - 12) / 6), Math.floor((st.clientHeight - (tall ? Math.max(190, box.firstChild.offsetHeight) + 40 : 40)) / 6.2))), f = s * .5; board.style.cssText = `--s:${s}px;--f:${f}px;grid-template-columns:${Math.ceil(f * 1.9 + 10)}px repeat(${L.n}, ${s}px);grid-template-rows:${Math.ceil(f * 1.2 + 6)}px repeat(${L.n}, ${s}px)`; } };
    stage.replaceChildren(box); lesson.resize(); show();
  }

  // ---------------------------------------------------------------- Erklärung zu den Zahlen am Rand: mit der Maus darüberfahren oder antippen
  const NUM = tt(['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn'], ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen']);
  const TIMES = tt(['', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal', 'siebenmal', 'achtmal'], ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times']);
  function meaning(k) {
    const c = clue[k], total = c.length, down = k >= n, where = down ? tt('Spalte', 'column') : tt('Zeile', 'row'), dir = down ? tt('Von oben nach unten', 'From top to bottom') : tt('Von links nach rechts', 'From left to right');
    if (!total) return tt(`Diese ${where} bleibt ganz leer.`, `This ${where} stays completely empty.`);
    if (total === 1) return c[0] === n ? tt(`Alle ${NUM[n]} Felder dieser ${where} werden ausgemalt.`, `All ${NUM[n]} squares of this ${where} are filled.`) : c[0] === 1 ? tt(`Genau ein Feld in dieser ${where}, alle anderen bleiben leer.`, `Exactly one square in this ${where}, all the others stay empty.`)
      : tt(`${NUM[c[0]][0].toUpperCase() + NUM[c[0]].slice(1)} Felder direkt nebeneinander, alle anderen bleiben leer.`.replace('nebeneinander', down ? 'untereinander' : 'nebeneinander'), `${NUM[c[0]][0].toUpperCase() + NUM[c[0]].slice(1)} squares ${down ? 'in one block' : 'side by side'}, all the others stay empty.`);
    if (c.every(v => v === 1)) return tt(`Genau ${TIMES[total]} ein einzelnes Feld, dazwischen immer mindestens eine Lücke.`, `Exactly ${TIMES[total]} a single square, always with at least one gap in between.`);
    const one = v => (v === 1 ? tt('ein Feld', 'one square') : tt(`${NUM[v]} am Stück`, `${NUM[v]} in a block`));
    return `${dir}: ${c.map(one).join(tt(', Lücke, ', ', gap, '))}. ${tt('Jede Lücke ist mindestens ein Feld breit.', 'Every gap is at least one square wide.')}`;
  }
  let tipTimer = 0;
  function explain(k, tapped) {
    clearTimeout(tipTimer);
    const old = grid.querySelector('.bi-tip'); if (old) old.remove();
    cells.forEach(b => b.classList.remove('look'));
    if (k < 0 || api.show || over()) return;
    const t = document.createElement('div'), h = heads[k], c = clue[k], state = R.done(S, k, clue) ? tt('Die Anzahl stimmt schon.', 'The count is already right.') : !R.possible(S, k, clue) ? tt('So kann es nicht mehr aufgehen.', 'It cannot work out like this.') : '';
    t.className = 'bi-tip'; t.setAttribute('role', 'tooltip');
    t.innerHTML = `<b>${c.length ? c.join(' – ') : 0}</b><span class="pat" aria-hidden="true">${c.map(v => `<span>${'<i></i>'.repeat(v)}</span>`).join('<em></em>')}</span><p>${meaning(k)}</p>${state ? `<small class="${R.done(S, k, clue) ? '' : 'no'}">${state}</small>` : ''}`;
    grid.append(t); all[k].forEach(i => cells[i].classList.add('look'));
    // Neben die Zahl, aber nie über die Linie selbst: bei Zeilen darunter (unten darüber), bei Spalten seitlich davon
    const W = grid.clientWidth, H = grid.clientHeight, right = W - h.offsetLeft - h.offsetWidth;
    if (k >= n) t.style.maxWidth = Math.min(270, Math.max(right, h.offsetLeft) - 9) + 'px';
    const w = t.offsetWidth, g = t.offsetHeight, s = cells[0].offsetHeight;
    const x = k < n ? 4 : right >= h.offsetLeft ? h.offsetLeft + h.offsetWidth + 7 : h.offsetLeft - w - 7, below = h.offsetTop + s + 5;
    t.style.left = Math.max(2, Math.min(x, W - w - 2)) + 'px'; t.style.top = (k < n ? (below + g <= H ? below : h.offsetTop - g - 5) : 4) + 'px';
    if (tapped) tipTimer = setTimeout(() => explain(-1), 6000);
  }

  function start(stage, a, state) {
    lesson = null;
    if (!a.show && state.status === 'neu' && !Store.get('bilder-einfuehrung') && !Store.get('bilder-album')) { S = state; api = a; return teach(stage); }
    S = state; api = a; n = R.size(S); all = R.lines(n); clue = R.clue(S); stroke = tip = null; cross = false; focusAt = 0; typing = false;
    box = document.createElement('div'); box.className = 'bi';
    grid = document.createElement('div'); grid.className = 'bi-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', tt('Bilderrätsel', 'Picture puzzle'));
    corner = document.createElement('i'); corner.className = 'corner'; grid.append(corner);
    const head = k => { const h = document.createElement('div'); h.className = k < n ? 'rh' : 'ch'; h.innerHTML = (clue[k].length ? clue[k] : [0]).map(v => `<b>${v}</b>`).join(''); heads[k] = h;
      h.onpointerenter = e => { if (e.pointerType === 'mouse' && !stroke) explain(k); }; h.onpointerleave = e => { if (e.pointerType === 'mouse') explain(-1); };
      h.onclick = e => { if (e.pointerType !== 'mouse') explain(k, true); };
      h.setAttribute('role', 'img'); h.setAttribute('aria-label', `${k < n ? tt(`Zeile ${k + 1}`, `Row ${k + 1}`) : tt(`Spalte ${k - n + 1}`, `Column ${k - n + 1}`)}, ${clue[k].join(', ') || 0}: ${meaning(k)}`);
      return h; };
    heads = []; cells = [];
    for (let x = 0; x < n; x++) grid.append(head(n + x));
    for (let y = 0; y < n; y++) {
      grid.append(head(y));
      for (let x = 0; x < n; x++) { const b = document.createElement('button'); b.dataset.i = y * n + x; b.tabIndex = -1; if (x % 5 === 4 && x < n - 1) b.classList.add('r5'); if (y % 5 === 4 && y < n - 1) b.classList.add('b5'); cells.push(b); grid.append(b); }
    }
    side = document.createElement('div'); side.className = 'bi-side';
    box.append(grid, side); stage.replaceChildren(box);
    grid.oncontextmenu = e => e.preventDefault();
    grid.onpointerdown = down; grid.onpointermove = move; grid.onpointerup = up; grid.onpointercancel = () => { stroke = null; render(); };
    shelf(); resize(); render();
  }

  // ---------------------------------------------------------------- Malen
  const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY), c = b && b.closest('.bi-grid button'); return c ? +c.dataset.i : -1; };
  function down(e) {
    const c = e.target.closest('button'); if (!c || over() || e.button === 1) return;
    e.preventDefault();
    explain(-1);
    const i = +c.dataset.i, v = S.val[i], want = cross || e.button === 2 ? 2 : 1;
    try { grid.setPointerCapture(e.pointerId); } catch (err) {}
    typing = false; focusAt = i; stroke = { id: e.pointerId, from: i, was: v, to: v === want ? 0 : v && want === 1 ? 0 : want, cells: [i], down: null };
    tip = null; render();
  }
  function move(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    const i = at(e); if (i < 0) return;
    const [x0, y0, x, y] = [stroke.from % n, Math.floor(stroke.from / n), i % n, Math.floor(i / n)];
    if (stroke.down === null) { if (i === stroke.from) return; stroke.down = Math.abs(y - y0) > Math.abs(x - x0); }
    const a = stroke.down ? y0 : x0, b = stroke.down ? y : x, list = [];
    for (let k = a; ; k += Math.sign(b - a)) { const c = stroke.down ? k * n + x0 : y0 * n + k; if (S.val[c] === stroke.was) list.push(c); if (k === b) break; }
    if (list.join() !== stroke.cells.join()) { stroke.cells = list; stroke.span = Math.abs(b - a) + 1; render(); }
  }
  function up(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    const s = stroke; stroke = null; paint(s.cells, s.to);
  }
  function paint(list, v) {
    const fresh = S.status === 'neu';
    tip = null;
    if (!R.paint(S, list, v)) return render();
    if (fresh) api.started();
    render();
    if (over()) return finish();
    api.sound(v === 1 ? 'pinsel' : 'notiz'); api.save();
  }
  // Fertig: Bild ins Album; ist die letzte Lücke gefüllt, wird gefeiert
  const count = level => [album(level).length, Object.keys(R.PICS[level]).length], full = level => { const [a, b] = count(level); return a === b; };
  function finish() {
    const was = full(S.level), had = R.twins(S.level, versions(S.level)).both.length; collect(); shelf(); reveal();
    const [a, b] = count(S.level), fresh = !was && full(S.level) && !api.show, all = Object.keys(R.PICS).every(full), total = Object.keys(R.PICS).reduce((n, l) => n + count(l)[1], 0);
    const { all: pairs, both } = R.twins(S.level, versions(S.level)), done = was && both.length === pairs.length && had < pairs.length;
    if (fresh || done) api.party();
    api.won(api.show ? NAMES[S.pic] : `${NAMES[S.pic]} · ` + (fresh ? all ? tt(`Unglaublich: Du hast alle ${total} Bilder und Zeichen gefunden!`, `Incredible: you have found all ${total} pictures and characters!`) : tt(`Album voll, alle ${b} gefunden!`, `Album complete, all ${b} found!`) + (pairs.length ? tt(' Jetzt kommen die Spiegelbilder.', ' Now for the mirror images.') : '') : done ? tt('Auch alle Spiegelbilder gefunden!', 'All the mirror images found too!') : was && both.length < pairs.length ? tt(`Spiegelbilder ${both.length} von ${pairs.length}`, `Mirror images ${both.length} of ${pairs.length}`) : tt(`Album ${a} von ${b}`, `Album ${a} of ${b}`)));
  }
  // Was es geworden ist: steht über dem fertigen Bild, wo vorher die Zahlen waren, und beim Darüberfahren
  function caption() {
    grid.title = NAMES[S.pic];
    let c = grid.querySelector('.bi-name');
    if (!c) { c = document.createElement('div'); c.className = 'bi-name'; c.textContent = NAMES[S.pic].replace(/ \(.*$/, ''); grid.append(c); }
    c.style.left = cells[0].offsetLeft + 'px'; c.style.bottom = grid.clientHeight - cells[0].offsetTop + 'px';
  }
  // Name eines Bilds im Album: Maus darüber oder antippen
  let nameTimer = 0;
  function nameTip(span) {
    clearTimeout(nameTimer); const old = side.querySelector('.bi-tip'); if (old) old.remove(); if (!span) return;
    const t = document.createElement('div'); t.className = 'bi-tip'; t.setAttribute('role', 'tooltip'); t.textContent = span.dataset.name; side.append(t);
    t.style.left = Math.max(0, Math.min(span.offsetLeft + span.offsetWidth / 2 - t.offsetWidth / 2, side.clientWidth - t.offsetWidth)) + 'px'; t.style.top = span.offsetTop - t.offsetHeight - 5 + 'px';
  }
  // Das fertige Bild bekommt seine Farben, von oben nach unten
  function reveal() { R.colors(S.level, S.pic, S.flip).forEach((c, i) => { cells[i].style.transitionDelay = Math.floor(i / n) * (420 / n) + 'ms'; cells[i].style.background = c ? INK[c] : 'var(--canvas)'; }); }

  function render() {
    const line = tip && tip.line !== undefined ? new Set(all[tip.line]) : null, mark = new Set(tip ? [...(tip.cells || []), ...(tip.off || [])] : []), live = stroke ? new Set(stroke.cells) : null;
    grid.classList.toggle('done', over());
    cells.forEach((b, i) => {
      const v = live && live.has(i) ? stroke.to : S.val[i], x = i % n, y = Math.floor(i / n);
      const cls = [v === 1 ? 'f' : v === 2 && !over() ? 'x' : '', line && line.has(i) ? 'ln' : '', mark.has(i) ? 'tip' : '', tip && tip.wrong === i ? 'bad' : '', x % 5 === 4 && x < n - 1 ? 'r5' : '', y % 5 === 4 && y < n - 1 ? 'b5' : ''].filter(Boolean).join(' ');
      if (b.className !== cls) b.className = cls;
      b.tabIndex = i === focusAt ? 0 : -1;
      const say = tt(`Zeile ${y + 1}, Spalte ${x + 1}: ${v === 1 ? 'ausgemalt' : v === 2 ? 'angekreuzt' : 'offen'}`, `Row ${y + 1}, column ${x + 1}: ${v === 1 ? 'filled' : v === 2 ? 'crossed out' : 'open'}`);
      if (b.getAttribute('aria-label') !== say) b.setAttribute('aria-label', say);
    });
    heads.forEach((h, k) => { const ok = R.done(S, k, clue); h.classList.toggle('ok', ok); h.classList.toggle('no', !ok && !R.possible(S, k, clue)); h.classList.toggle('ln', !!tip && tip.line === k); });
    corner.textContent = stroke && stroke.span > 1 ? stroke.span : '';
    if (over()) { reveal(); caption(); }
    const need = R.goal(S).filter(v => v).length, got = S.val.filter(v => v === 1).length;
    api.facts([[`${got}/${need}`, tt('Felder', 'Squares')]]);
    api.tools([
      { id: 'kreuz', icon: 'i-x', label: tt('Ankreuzen', 'Cross out'), pressed: cross, off: over(), run: () => { cross = !cross; render(); } },
      { id: 'zurueck', icon: 'i-undo', label: tt('Zurück', 'Undo'), off: !S.undo.length || over(), run: undo },
      { id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: over(), run: showHint },
    ]);
  }
  function undo() { tip = null; if (R.undo(S)) { api.sound('schieben'); render(); api.save(); } }
  // Erst zeigen, wo etwas sicher ist; der zweite Druck trägt es ein
  function showHint() {
    if (over()) return;
    if (tip) {
      const t = tip; tip = null;
      if (t.wrong !== undefined) return paint([t.wrong], 0);
      if (t.cells.length) { paint(t.cells, 1); if (!over() && t.off.length) paint(t.off, 2); } else paint(t.off, 2);
      return;
    }
    tip = R.hint(S); if (!tip) return;
    render();
    if (tip.wrong !== undefined) return api.toast(tt('Dieses Feld stimmt nicht. Noch ein Tipp löscht es.', 'This square is wrong. Another hint clears it.'));
    const k = tip.line, where = k < n ? tt(`Zeile ${k + 1}`, `row ${k + 1}`) : tt(`Spalte ${k - n + 1}`, `column ${k - n + 1}`);
    api.toast(tip.cells.length ? tt(`In ${where} stehen diese Felder schon fest. Noch ein Tipp trägt sie ein.`, `In ${where} these squares are certain. Another hint fills them in.`) : tt(`In ${where} bleiben diese Felder leer. Noch ein Tipp kreuzt sie an.`, `In ${where} these squares stay empty. Another hint crosses them out.`));
  }

  // Album: fertige Bilder dieser Stufe, die übrigen als Fragezeichen
  function shelf() {
    if (api.show) { side.hidden = true; return; }
    const list = album(S.level), pics = Object.keys(R.PICS[S.level]), { all: pairs, both } = R.twins(S.level, versions(S.level)), whole = list.length === pics.length;
    side.innerHTML = `<h3>${tt('Dein Album', 'Your album')} <small>${list.length}/${pics.length}</small></h3><div class="shelf${whole ? ' gold' : ''}">${pics.map(p => (list.includes(p) ? `<span class="${both.includes(p) ? 'both' : ''}" data-name="${NAMES[p]}${both.includes(p) ? tt(', auch gespiegelt', ', mirrored too') : ''}" role="img" aria-label="${NAMES[p]}">${picture(S.level, p)}</span>` : '<span class="no" aria-hidden="true">?</span>')).join('')}</div>${whole && pairs.length ? `<p class="twin">${tt(`Spiegelbilder: ${both.length} von ${pairs.length}`, `Mirror images: ${both.length} of ${pairs.length}`)}</p>` : ''}<button class="again">${tt('Einführung ansehen', 'Show the introduction')}</button>`;
    side.querySelectorAll('.shelf [data-name]').forEach(q => { q.onpointerenter = e => { if (e.pointerType === 'mouse') nameTip(q); }; q.onpointerleave = e => { if (e.pointerType === 'mouse') nameTip(null); }; q.onclick = e => { if (e.pointerType !== 'mouse') { nameTip(q); nameTimer = setTimeout(() => nameTip(null), 4000); } }; });
    side.querySelector('.again').onclick = () => { api.save(); teach(box.parentElement); };
  }

  function resize() {
    if (lesson) return lesson.resize();
    const st = box.parentElement, W = st.clientWidth - 22, H = st.clientHeight - 22, tall = W < 760 && !api.show;
    box.classList.toggle('tall', tall);
    const deep = k => Math.max(...clue.slice(k, k + n).map(c => c.length)), room = tall || api.show ? W : W - 250;
    let s = 44;
    for (; s > 15; s--) { const f = Math.max(11, s * .56); if (s * n + deep(0) * f * .98 + 12 <= room && s * n + deep(n) * f * 1.12 + 8 <= H - (tall ? 8 : 0)) break; }
    const f = Math.max(11, s * .56);
    grid.style.cssText = `--s:${s}px;--f:${f.toFixed(1)}px;grid-template-columns:${Math.ceil(deep(0) * f * .98 + 10)}px repeat(${n}, ${s}px);grid-template-rows:${Math.ceil(deep(n) * f * 1.12 + 6)}px repeat(${n}, ${s}px)`;
    if (over()) caption();
  }
  function key(e) {
    if (lesson) return false;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key], k = e.key.toLowerCase();
    if (step) {
      const to = focusAt + step;
      if (typing && to >= 0 && to < n * n && !(Math.abs(step) === 1 && Math.floor(to / n) !== Math.floor(focusAt / n))) focusAt = to;
      typing = true; cells.forEach((b, i) => { b.tabIndex = i === focusAt ? 0 : -1; }); cells[focusAt].focus();
      return true;
    }
    if (k === 'h') { showHint(); return true; }
    if (k === 'u') { undo(); return true; }
    if (!grid.contains(document.activeElement)) return false;
    const v = S.val[focusAt], want = k === 'enter' || k === ' ' ? (v === 1 ? 0 : 1) : k === 'x' ? (v === 2 ? 0 : 2) : k === 'delete' || k === 'backspace' ? 0 : -1;
    if (want < 0) return false;
    if (!over()) paint([focusAt], want);
    return true;
  }

  return {
    id: 'bilder', name: tt('Bilderrätsel', 'Picture Puzzle'), text: tt('Zahlen verraten, welche Felder du ausmalst, bis ein Bild erscheint.', 'Numbers tell you which squares to fill until a picture appears.'),
    levels: [['klein', tt('Klein (8×8)', 'Small (8×8)')], ['mittel', tt('Mittel (10×10)', 'Medium (10×10)')], ['gross', tt('Groß (15×15)', 'Large (15×15)')], ['zeichen', tt('Schriftzeichen (12×12)', 'Characters (12×12)')]],
    help: tt(`
      <p>In jedem Gitter steckt ein Bild. Die Zahlen am Rand sagen, wie viele Felder in dieser Zeile oder Spalte <b>am Stück</b> ausgemalt werden.</p>
      <ul><li><b>3 1</b> heißt: erst drei Felder nebeneinander, dann <b>mindestens ein leeres</b>, dann noch eines. Zwei Gruppen dürfen sich nie berühren.</li>
      <li>Fang mit großen Zahlen an. Eine 8 in einer Zeile mit zehn Feldern lässt nur wenig Spielraum: Die mittleren sechs sind sicher.</li>
      <li>Fahr mit der Maus über eine Zahl oder tipp sie an, dann steht dort, was sie bedeutet.</li>
      <li>Kreuze Felder an, die leer bleiben müssen. Das hilft beim Weiterdenken, nötig ist es nicht.</li>
      <li><b>Blasse</b> Zahlen: Die Anzahl stimmt, die Lage muss noch zur anderen Richtung passen. <b>Rote</b> Zahlen: So kann es nicht mehr aufgehen.</li>
      <li>Unter dem Album kannst du dir die Einführung noch einmal ansehen.</li>
      <li>Jedes Rätsel geht ohne Raten auf. Fertige Bilder kommen in dein <b>Album</b>. Ist es voll, warten noch die Spiegelbilder.</li>
      <li>Unter <b>Schriftzeichen</b> verstecken sich Zeichen aus sieben Schriften. Am Ende steht, was sie bedeuten.</li></ul>
      <h3>Bedienung</h3>
      <ul><li><b>Maus:</b> links ausmalen, rechts ankreuzen, mit gedrückter Taste gleich mehrere Felder</li>
      <li><b>Finger:</b> tippen oder in einer Linie streichen. Mit „Ankreuzen“ setzt du Kreuze.</li>
      <li>Noch einmal auf dasselbe Feld macht es wieder frei.</li>
      <li><b>Tastatur:</b> Pfeiltasten, <kbd>Enter</kbd> ausmalen, <kbd>X</kbd> ankreuzen, <kbd>U</kbd> zurück, <kbd>H</kbd> Tipp</li></ul>`, `
      <p>There is a picture hidden in every grid. The numbers at the edge tell you how many squares <b>in a row</b> are filled in that row or column.</p>
      <ul><li><b>3 1</b> means: first three squares side by side, then <b>at least one empty square</b>, then one more. Two groups never touch.</li>
      <li>Start with the big numbers. An 8 in a row of ten squares leaves little choice: the six in the middle are certain.</li>
      <li>Move the mouse over a number or tap it to see what it means.</li>
      <li>Cross out squares that must stay empty. It helps you think ahead, but you don't have to.</li>
      <li><b>Faded</b> numbers: the count is right, but the position must still fit the other direction. <b>Red</b> numbers: it cannot work out like this.</li>
      <li>You can watch the introduction again below the album.</li>
      <li>Every puzzle works out without guessing. Finished pictures go into your <b>album</b>. Once it is full, the mirror images are waiting.</li>
      <li><b>Characters</b> hides signs from seven writing systems. At the end you learn what they mean.</li></ul>
      <h3>Controls</h3>
      <ul><li><b>Mouse:</b> left to fill, right to cross out, hold the button to do several squares</li>
      <li><b>Touch:</b> tap or draw along a line. With “Cross out” on, you place crosses.</li>
      <li>Tap the same square again to clear it.</li>
      <li><b>Keyboard:</b> arrow keys, <kbd>Enter</kbd> to fill, <kbd>X</kbd> to cross out, <kbd>U</kbd> to undo, <kbd>H</kbd> for a hint</li></ul>`),
    // Vorschaubild: der Schmetterling, links noch Rätsel, rechts schon farbig
    preview() {
      const N = 10, s = 14, c = R.colors('mittel', 'falter', 0), cl = R.clues('mittel', 'falter', 0); let o = '';
      c.forEach((q, i) => { const x = i % N, y = Math.floor(i / N); o += `<rect x="${104 + x * s}" y="${15 + y * s}" width="${s - 1}" height="${s - 1}" fill="${!q ? 'var(--panel)' : x < 5 ? 'var(--text)' : INK[q]}"/>`; });
      for (let y = 0; y < N; y++) o += `<text x="98" y="${26 + y * s}" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--bilder)">${cl[y].join(' ')}</text>`;
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--paper)',
    create: level => R.create(level, Math.random, album(level), versions(level), S ? S.pic : ''),
    climb: S => full(S.level),
    sanitize: R.sanitize, forSave: R.forSave, start, resize, key,
    stop() { lesson = null; clearTimeout(tipTimer); clearTimeout(nameTimer); }, idle: () => !!lesson,
  };
})();
