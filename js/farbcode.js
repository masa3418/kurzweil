'use strict';
// ---------------------------------------------------------------------------
// Farbcode – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// Jede Farbe trägt zusätzlich ein eigenes Zeichen – so ist das Spiel auch ohne Farbensehen spielbar.
// ---------------------------------------------------------------------------
const Farbcode = (() => {
  const R = FarbcodeRegeln;
  const W = '#ffffff', K = '#33250a';
  const COLORS = [
    ['#cc3a34', tt('Rot', 'red'), `<circle cx="20" cy="20" r="7" fill="${W}"/>`],
    ['#2f62c9', tt('Blau', 'blue'), `<rect x="13.5" y="13.5" width="13" height="13" rx="1.5" fill="${W}"/>`],
    ['#1b8449', tt('Grün', 'green'), `<path d="M20 11.5 28 26H12z" fill="${W}"/>`],
    ['#f3c42f', tt('Gelb', 'yellow'), `<path d="m20 10.5 2.8 6.2 6.7.7-5 4.5 1.4 6.6-5.9-3.4-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" fill="${K}"/>`],
    ['#8a45b5', tt('Violett', 'purple'), `<path d="m20 10.5 9.5 9.5-9.5 9.5-9.5-9.5z" fill="${W}"/>`],
    ['#ee8430', tt('Orange', 'orange'), `<path d="M17.5 11.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z" fill="${K}"/>`],
    ['#2aa7ae', tt('Türkis', 'turquoise'), `<circle cx="20" cy="20" r="6.5" fill="none" stroke="${K}" stroke-width="4"/>`],
    ['#54443d', tt('Braun', 'brown'), `<path d="m13.5 13.5 13 13m0-13-13 13" stroke="${W}" stroke-width="4.5" stroke-linecap="round"/>`],
  ];
  let S, api, box, list, palette, bCheck, sel = 0;
  const peg = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="${COLORS[c][0]}"/><path d="M8 15a13.5 13.5 0 0 1 9-8.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>${COLORS[c][2]}</svg>`;
  const over = () => S.status !== 'neu' && S.status !== 'laeuft';

  function start(stage, a, state) {
    S = state; api = a; sel = Math.max(0, S.draft.indexOf(-1));
    const L = R.LEVELS[S.level];
    box = document.createElement('div');
    box.className = 'fc';
    box.style.setProperty('--pins', Math.ceil(L.places / 2));
    list = document.createElement('div');
    list.className = 'rows';
    list.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) slot(+b.dataset.k); });
    const side = document.createElement('div');
    side.className = 'side';
    palette = document.createElement('div');
    palette.className = 'pal';
    for (let c = 0; c < L.colors; c++) {
      const b = document.createElement('button');
      b.innerHTML = peg(c) + `<small>${c + 1}</small>`;
      b.setAttribute('aria-label', COLORS[c][1]);
      b.onclick = () => choose(c);
      palette.append(b);
    }
    bCheck = document.createElement('button');
    bCheck.className = 'primary';
    bCheck.textContent = tt('Prüfen', 'Check');
    bCheck.onclick = check;
    side.append(palette, bCheck);
    box.append(list, side);
    stage.replaceChildren(box);
    resize(); render();
  }
  function resize() {
    const st = box.parentElement, L = R.LEVELS[S.level], w = st.clientWidth - 20, h = st.clientHeight - 20, tall = w < 620;
    box.classList.toggle('tall', tall);
    const rows = L.tries + 1, room = tall ? h - 134 : h;
    box.style.setProperty('--s', Math.max(24, Math.min(54, Math.floor(room / rows) - 5, Math.floor(((tall ? w : w - 260) - 92) / L.places) - 6)) + 'px');
  }

  function render() {
    const L = R.LEVELS[S.level], names = g => g.map(c => (c < 0 ? tt('leer', 'empty') : COLORS[c][1])).join(', ');
    const pins = r => `<span class="pins" role="img" aria-label="${tt(`${r.voll} richtig, ${r.halb} am falschen Platz`, `${r.voll} right, ${r.halb} in the wrong place`)}">${'<i class="voll"></i>'.repeat(r.voll)}${'<i class="halb"></i>'.repeat(r.halb)}${'<i></i>'.repeat(L.places - r.voll - r.halb)}</span>`;
    let html = `<div class="row code" aria-label="${over() ? tt('Lösung: ', 'Solution: ') + names(S.code) : tt('Geheime Farbfolge', 'Secret colours')}"><span class="no"></span>${S.code.map(c => `<span class="peg">${over() ? peg(c) : '?'}</span>`).join('')}<span class="pins none"></span></div>`;
    for (let n = 0; n < L.tries; n++) {
      const g = S.rows[n], now = n === S.rows.length && !over();
      html += `<div class="row${now ? ' now' : ''}${g ? '' : ' free'}"><span class="no">${n + 1}</span>`;
      for (let k = 0; k < L.places; k++) {
        if (g) html += `<span class="peg" role="img" aria-label="${COLORS[g[k]][1]}">${peg(g[k])}</span>`;
        else if (now) html += `<button class="peg${k === sel ? ' sel' : ''}" data-k="${k}" aria-label="${tt(`Platz ${k + 1}: `, `Place ${k + 1}: `)}${S.draft[k] < 0 ? tt('leer', 'empty') : COLORS[S.draft[k]][1]}">${S.draft[k] < 0 ? '' : peg(S.draft[k])}</button>`;
        else html += '<span class="peg"></span>';
      }
      html += (g ? pins(R.rate(S.code, g)) : '<span class="pins none"></span>') + '</div>';
    }
    const had = list.contains(document.activeElement);
    list.innerHTML = html;
    if (had && !over()) list.querySelector('.sel').focus();
    [...palette.children].forEach((b, c) => { b.disabled = over(); b.classList.toggle('used', !L.twice && S.draft.includes(c)); });
    bCheck.disabled = !R.ready(S);
    api.facts([[over() ? S.rows.length : `${S.rows.length + 1}/${L.tries}`, tt('Versuch', 'Try')]]);
    api.tools([{ id: 'tipp', icon: 'i-tip', label: tt('Tipp', 'Hint'), off: over(), run: showHint }]);
  }

  function choose(c) {
    if (!R.put(S, sel, c)) return;
    api.sound('stecken');
    const next = S.draft.indexOf(-1);
    if (next >= 0) sel = next;
    render(); api.save();
  }
  // Auf einen Platz tippen wählt ihn; ein zweiter Tipp leert ihn wieder
  function slot(k) {
    if (k === sel && S.draft[k] >= 0) { R.put(S, k, -1); api.save(); }
    sel = k;
    render();
  }
  function check() {
    const fresh = S.status === 'neu', r = R.check(S);
    if (!r) return;
    if (fresh) api.started();
    sel = 0;
    render();
    if (S.status === 'gewonnen') { api.won(tt(`${S.rows.length}. Versuch`, `try no. ${S.rows.length}`)); Feier.run(() => { const rows = [box.querySelector('.code'), box.querySelectorAll('.rows .row:not(.code)')[S.rows.length - 1]].filter(Boolean); rows.forEach(r => Feier.hop(r.querySelectorAll('.peg'), i => i * 130, { up: .12, turn: 360, ms: 900, times: 2 })); }); }
    else if (S.status === 'verloren') api.lost(tt('Nicht geknackt. Oben steht die Lösung.', 'Not cracked. The solution is at the top.'));
    else { api.sound('ablegen'); api.save(); }
  }
  function showHint() {
    if (over()) return;
    if (!S.rows.length) { api.toast(tt('Fang einfach mit irgendeiner Folge an. Danach helfe ich dir weiter.', 'Just start with any colours. After that I can help.')); return; }
    const h = R.hint(S, Math.random);
    S.draft = h.guess; sel = 0;
    render(); api.save();
    bCheck.focus();                        // Enter prüft dann gleich die vorgeschlagene Folge
    api.toast(h.left === 1 ? tt('Nur noch diese eine Folge ist möglich.', 'This is the only one still possible.') : tt(`Diese Folge passt zu allen Antworten. Möglich sind noch ${h.left}.`, `This one fits every answer so far. ${h.left} are still possible.`));
  }
  function key(e) {
    const L = R.LEVELS[S.level], n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code), on = document.activeElement;
    if (over()) return false;
    if (n && +n[1] <= L.colors) { choose(n[1] - 1); return true; }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { sel = (sel + step + L.places) % L.places; render(); return true; }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      if (S.draft[sel] < 0 && e.key === 'Backspace') sel = Math.max(0, S.draft.findLastIndex((c, k) => c >= 0 && k < sel));
      R.put(S, sel, -1); render(); api.save();
      return true;
    }
    if (e.key === 'Enter' && !(on && on.closest('button, select') && !box.contains(on))) { check(); return true; }
    if (/^[th]$/i.test(e.key)) { showHint(); return true; }
    return false;
  }

  return {
    id: 'farbcode', name: tt('Farbcode', 'Colour Code'), text: tt('Knack die geheime Farbfolge mit möglichst wenigen Versuchen.', 'Crack the secret colours in as few tries as you can.'),
    levels: [['leicht', tt('Leicht', 'Easy')], ['mittel', tt('Mittel', 'Medium')], ['schwer', tt('Schwer', 'Hard')]],
    help: tt(`
      <p>Der Computer hat sich eine Farbfolge ausgedacht. Leg eine eigene Folge und lass sie prüfen. Jede Antwort besteht aus kleinen Punkten:</p>
      <ul><li><b>Voller Punkt:</b> eine Farbe stimmt und liegt am richtigen Platz.</li>
      <li><b>Ring:</b> eine Farbe kommt vor, liegt aber am falschen Platz.</li>
      <li>Welche Farbe gemeint ist, verraten die Punkte nicht.</li></ul>
      <h3>Stufen</h3>
      <ul><li><b>Leicht:</b> 4 Plätze, 6 Farben, jede höchstens einmal</li>
      <li><b>Mittel:</b> wie Leicht, aber Farben dürfen mehrfach vorkommen</li>
      <li><b>Schwer:</b> 5 Plätze, 8 Farben, auch mehrfach</li></ul>
      <h3>Bedienung</h3>
      <ul><li>Farbe antippen füllt den markierten Platz, ein Tipp auf den Platz leert ihn wieder.</li>
      <li><b>Tastatur:</b> <kbd>1</kbd> bis <kbd>8</kbd> Farbe, Pfeiltasten Platz, <kbd>Enter</kbd> prüfen, <kbd>T</kbd> Tipp</li></ul>`, `
      <p>The computer has thought up a row of colours. Lay your own row and have it checked. Each answer is made of small dots:</p>
      <ul><li><b>Solid dot:</b> a colour is right and in the right place.</li>
      <li><b>Ring:</b> a colour is in the code but in a different place.</li>
      <li>The dots don't tell you which colour they mean.</li></ul>
      <h3>Levels</h3>
      <ul><li><b>Easy:</b> 4 places, 6 colours, each at most once</li>
      <li><b>Medium:</b> like Easy, but colours may repeat</li>
      <li><b>Hard:</b> 5 places, 8 colours, repeats allowed</li></ul>
      <h3>Controls</h3>
      <ul><li>Tap a colour to fill the marked place, tap the place to clear it.</li>
      <li><b>Keyboard:</b> <kbd>1</kbd> to <kbd>8</kbd> colour, arrow keys place, <kbd>Enter</kbd> to check, <kbd>H</kbd> for a hint</li></ul>`),
    preview() {
      const rows = [[[3, 0, 1, 5], 1, 1], [[0, 4, 1, 2], 2, 1], [[4, 0, 1, 1], 3, 0]];
      let o = '';
      rows.forEach(([g, voll, halb], y) => {
        const Y = 15 + y * 48;
        o += `<rect x="32" y="${Y}" width="248" height="42" rx="21" fill="var(--panel)"/>`;
        g.forEach((c, x) => { o += `<g transform="translate(${40 + x * 41} ${Y + 3}) scale(.9)">${peg(c).replace(/<\/?svg[^>]*>/g, '')}</g>`; });
        for (let k = 0; k < 4; k++) o += `<circle cx="${226 + k % 2 * 17}" cy="${Y + 13 + (k > 1 ? 16 : 0)}" r="5.5" fill="${k < voll ? 'var(--text)' : 'none'}" stroke="var(--${k < voll + halb ? 'text' : 'line'})" stroke-width="2.4"/>`;
      });
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: 'var(--rose)',
    create: level => R.create(level, Math.random),
    sanitize: R.sanitize, forSave: s => s, start, resize, key,
  };
})();
