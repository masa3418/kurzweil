'use strict';
// ---------------------------------------------------------------------------
// Klänge – kurz und leise, im Code erzeugt (Web Audio), keine Audiodateien
// ---------------------------------------------------------------------------
const Sfx = (() => {
  // je Ton: [Frequenz, Beginn, Dauer, Lautstärke, Wellenform, Endfrequenz]
  const SOUNDS = {
    klick:    [[520, 0, .05, .10, 'triangle']],
    flaeche:  [[420, 0, .06, .10, 'triangle'], [630, .05, .08, .08, 'triangle']],
    fahne:    [[300, 0, .05, .12, 'square', 420]],
    karte:    [[240, 0, .05, .14, 'triangle', 150]],
    ablegen:  [[523, 0, .07, .10, 'triangle'], [784, .06, .1, .09, 'triangle']],
    hacke:    [[190, 0, .05, .13, 'square', 85]],
    fund:     [[660, 0, .06, .1, 'triangle'], [990, .05, .12, .1, 'triangle']],
    platsch:  [[520, 0, .18, .1, 'sine', 130]],
    treffer:  [[170, 0, .28, .2, 'sawtooth', 48]],
    happs:    [[330, 0, .05, .12, 'triangle', 520], [560, .05, .06, .1, 'triangle', 700]],
    notiz:    [[700, 0, .03, .06, 'sine']],
    falsch:   [[190, 0, .14, .12, 'triangle', 140]],
    boom:     [[130, 0, .5, .28, 'sawtooth', 34], [70, .02, .6, .3, 'triangle', 28]],
    gewonnen: [[523, 0, .14, .12, 'triangle'], [659, .12, .14, .12, 'triangle'], [784, .24, .14, .12, 'triangle'], [1047, .36, .32, .12, 'triangle']],
  };
  let ctx = null, on = Store.get('ton', true) !== false;
  function play(name) {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + .005;
      for (const [f, at, len, vol, wave, end] of SOUNDS[name]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
        o.type = wave; o.frequency.setValueAtTime(f, t);
        if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
      }
    } catch (e) { /* ohne Ton weiterspielen */ }
  }
  return { play, get on() { return on; }, set on(v) { on = !!v; Store.set('ton', on); } };
})();
