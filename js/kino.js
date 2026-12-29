'use strict';
// ---------------------------------------------------------------------------
// Musikkino – ein Player für alle, die nur Musik hören möchten. Auf der Leinwand spielt sich dazu das Spiel zum Lied von selbst.
// Das ist kein Film: Die Partien entstehen jedes Mal neu. Was gezogen wird, entscheidet der Vorspieler (vorspieler.js); hier wird es
// über die echten Oberflächen der Spiele ausgeführt. Die Spiele bekommen dafür eine eigene api, die nichts speichert und nichts zählt.
// Die Leinwand hat immer dieselbe Höhe in Punkten (HIGH) und wird im Ganzen vergrößert oder verkleinert, wie ein Bild.
// ---------------------------------------------------------------------------
const Kino = (() => {
  const HIGH = 600, TALL = { licht: 950 }, BREAK_MS = 4200, SAY_MS = 5200;      // TALL: dieses Spiel braucht mehr Höhe
  // Zwischentitel je Spiel und Anlass; einer wird zufällig gewählt, nie derselbe zweimal nacheinander
  const LINES = {
    minen: {
      los: tt(['Der erste Klick geht immer gut. Der zweite meistens.', 'Ein schöner Rasen. Da liegt bestimmt nichts.'], ['The first click is always safe. The second one usually is.', 'What a lovely lawn. Surely nothing is buried here.']),
      fahne: tt(['Da liegt eine. Ganz sicher.', 'Fähnchen drauf und Abstand halten.', 'Noch eine. Wer räumt hier eigentlich auf?'], ['There is one. Quite certain.', 'Flag it and keep your distance.', 'Another one. Who tidies up around here?']),
      flaeche: tt(['Ach, wie schön viel Platz.', 'So räumt man gern auf.'], ['Ah, plenty of room.', 'Now that is my kind of cleaning.']),
      raten: tt(['Hier hilft nur Glück. Augen zu!', 'Links oder rechts? Bitte nicht wackeln.'], ['Nothing but luck will help here. Eyes shut!', 'Left or right? Please hold still.']),
      hastig: tt(['Ach was, das wird schon gut gehen …', 'Nur mal kurz schauen, was hier …'], ['Oh, it will probably be fine …', 'Just a quick peek at what is …']),
      verloren: tt(['Vorsicht, Liebling, habe ich gesagt.', 'Das war jetzt unnötig laut.', 'Gefunden!'], ['I did say watch your step, darling.', 'Well, that was needlessly loud.', 'Found one!']),
      gewonnen: tt(['Und keinen Kratzer am Schuh.', 'Der Rasen darf wieder betreten werden.'], ['And not a scratch on the shoes.', 'You may walk on the grass again.']),
    },
    solitaer: {
      los: tt(['Einmal mischen, einmal seufzen, los.', 'Ein Abend zu zweit: du und 52 Karten.'], ['Shuffle once, sigh once, begin.', 'An evening for two: you and 52 cards.']),
      patzer: tt(['Da hätte etwas gepasst. Aber psst.', 'Übersehen. Kommt in den besten Häusern vor.'], ['Something would have fitted there. But shh.', 'Overlooked. It happens in the best of families.']),
      ziehen: tt(['Mal sehen, was der Stapel meint.', 'Die nicht. Die auch nicht.', 'Irgendwo muss sie doch sein.'], ['Let us see what the stock thinks.', 'Not that one. Not that one either.', 'It must be here somewhere.']),
      ablegen: tt(['Eine Karte weniger, eine Sorge weniger.', 'Ab nach Hause.'], ['One card less, one worry less.', 'Off you go, home.']),
      koenig: tt(['Der König bekommt eine eigene Spalte. Natürlich.'], ['The king gets a column of his own. Of course.']),
      fertig: tt(['Ab hier geht es wie von selbst.'], ['From here it all falls into place.']),
      gewonnen: tt(['Und das ganz ohne Schummeln.', 'Noch eine Runde? Es ist ja erst Mitternacht.'], ['And without any cheating.', 'Another round? It is only midnight.']),
      verloren: tt(['Manche Abende gehen nicht auf.', 'Die Karten waren schuld.'], ['Some evenings just do not work out.', 'Blame the cards.']),
    },
    sudoku: {
      los: tt(['Neun kleine Zahlen suchen ein Zuhause.'], ['Nine little numbers are looking for a home.']),
      weiter: tt(['Logisch.', 'Da gehört sie hin.', 'Eine nach der anderen.', 'Das sieht doch jeder. Fast jeder.'], ['Logical.', 'That is where it belongs.', 'One after another.', 'Anyone can see that. Almost anyone.']),
      falsch: tt(['Moment. Die gab es hier schon.', 'Hm. Nein.', 'Wo ist der Radiergummi?'], ['Wait. We already have one of those.', 'Hm. No.', 'Where is the eraser?']),
      ende: tt(['Jetzt fällt eine nach der anderen.'], ['Now they are falling one by one.']),
      gewonnen: tt(['Alle neun sitzen. Keine doppelt.', 'Der Bleistift darf sich ausruhen.'], ['All nine are seated. No doubles.', 'The pencil may rest now.']),
    },
    doppelt: {
      los: tt(['Wir steigen mitten in der Partie ein.'], ['We join the game halfway through.']),
      patzer: tt(['Hoppla. Falsche Richtung.', 'Das war so nicht geplant.'], ['Oops. Wrong direction.', 'That was not the plan.']),
      gross: tt(['Noch einmal verdoppeln, Liebling!', 'Und schon ist es doppelt so viel.', 'Das wächst uns über den Kopf.'], ['Double it once more, baby!', 'And just like that, twice as much.', 'This is getting out of hand.']),
      eng: tt(['Jetzt wird es eng.', 'Bitte einmal durchrücken!'], ['It is getting crowded.', 'Move along, please!']),
      ziel: tt(['2048! Und jetzt einfach weiter.'], ['2048! And now simply carry on.']),
      verloren: tt(['Voll. Bis auf den letzten Platz.', 'Zu viel verdoppelt, zu wenig aufgeräumt.'], ['Full. Not a seat left.', 'Too much doubling, too little tidying.']),
    },
    schiffe: {
      los: tt(['Links die Verehrerin, rechts der Admiral.', 'Erst schön aufstellen, dann schön versenken.'], ['On the left the admirer, on the right the admiral.', 'First line them up nicely, then sink them nicely.']),
      wasser: tt(['Platsch. Nur Fische.', 'Da war nichts. Außer Wasser.', 'Knapp daneben ist auch nass.'], ['Splash. Only fish.', 'Nothing there. Except water.', 'A near miss is still wet.']),
      treffer: tt(['Mitten ins Herz!', 'Das hat gesessen.'], ['Right in the heart!', 'That one landed.']),
      versenkt: tt(['Blubb.', 'Das Orchester spielt weiter.'], ['Blub.', 'The orchestra plays on.']),
      au: tt(['Autsch. Das war unseres.', 'Alle Mann an die Eimer!'], ['Ouch. That was ours.', 'All hands to the buckets!']),
      gewonnen: tt(['Das Meer gehört uns. Und sehr viel Treibholz.'], ['The sea is ours. Along with plenty of driftwood.']),
      verloren: tt(['Nun ja. Schwimmen ist gesund.'], ['Oh well. Swimming is good for you.']),
    },
    schlange: {
      los: tt(['Sie hat schon ein wenig gefrühstückt.'], ['She has already had a little breakfast.']),
      happs: tt(['Happs.', 'Jeden Tag ein Stück länger.', 'Noch ein Äpfelchen?', 'Sie wächst mit ihren Aufgaben.'], ['Yum.', 'Longer every day.', 'Another little apple?', 'She is growing into the job.']),
      lang: tt(['Langsam wird der Platz knapp.', 'Wo vorne ist, weiß sie noch. Wo hinten ist, nicht mehr.'], ['Space is running out.', 'She knows where her head is. The other end is anyone\'s guess.']),
      verloren: tt(['Das war der eigene Schwanz.', 'Zu viel Appetit, zu wenig Übersicht.'], ['That was her own tail.', 'Too much appetite, too little overview.']),
      gewonnen: tt(['Mehr Schlange passt hier nicht hinein.'], ['There is no room for any more snake.']),
    },
    farbcode: {
      los: tt(['Vielleicht rot, vielleicht blau.', 'Erst einmal ins Blaue geraten.'], ['Maybe red, maybe blue.', 'First, a shot in the dark.']),
      patzer: tt(['Einfach mal raten. Was soll schon passieren?', 'Das hatten wir doch schon ausgeschlossen.'], ['Just a wild guess. What could possibly happen?', 'Had we not ruled that out already?']),
      viele: tt(['Bleiben noch ein paar Hundert.', 'Aha. Oder auch nicht.'], ['Only a few hundred left.', 'Aha. Or maybe not.']),
      wenige: tt(['Jetzt wird es warm.', 'So viele können es nicht mehr sein.'], ['Getting warmer.', 'There cannot be many left.']),
      eine: tt(['Nur noch eine einzige kann es sein!'], ['It can only be this one!']),
      gewonnen: tt(['Geknackt!', 'Und du hast so geheimnisvoll getan.'], ['Cracked it!', 'And you acted so mysterious.']),
      verloren: tt(['Dann eben nicht.'], ['Have it your way, then.']),
    },
    paare: {
      los: tt(['Gelb merkt sich alles. Violett … wie war die Frage?'], ['Yellow remembers everything. Purple … what was the question?']),
      paar: tt(['Dich kenn ich doch!', 'Gleich und Gleich gesellt sich gern.', 'Da seid ihr ja beide.'], ['I know that face!', 'A perfect match.', 'There you both are.']),
      falsch: tt(['Das Gesicht kommt mir bekannt vor. Aber nein.', 'Eben lag das noch woanders.', 'Verwechslung. Verzeihung.'], ['That face looks familiar. But no.', 'It was somewhere else a moment ago.', 'Mistaken identity. Pardon me.']),
      gewonnen: tt(['Alle haben sich gefunden.', 'Keiner geht allein nach Hause.'], ['Everyone has found someone.', 'Nobody goes home alone.']),
    },
    schatz: {
      los: tt(['Nur mit Spitzhacke und Zuversicht.', 'Irgendwo hier unten glitzert es.'], ['Armed with a pickaxe and high hopes.', 'Something down here is glittering.']),
      fund: tt(['Oh, das glänzt!', 'Das kommt in den Rucksack.', 'Dafür gräbt man doch gern.'], ['Ooh, shiny!', 'Straight into the backpack.', 'That was worth the digging.']),
      truhe: tt(['Eine Truhe!', 'Der Deckel klemmt. Der Inhalt nicht.'], ['A treasure chest!', 'The lid is stuck. The contents are not.']),
      heim: tt(['Zeit für einen Tee am Zelt.', 'Bergauf ist es immer weiter.'], ['Time for tea at the tent.', 'It is always further uphill.']),
      tiefer: tt(['Heimgehen? Jetzt, wo es gerade spannend wird?', 'Einmal noch. Nur ein kleines bisschen tiefer.'], ['Go home? Now that it is getting interesting?', 'Just once more. Only a tiny bit deeper.']),
      winde: tt(['Aufzug, bitte!'], ['Going up, please!']),
      kauf: tt(['Neue Ausrüstung! Man gönnt sich ja sonst nichts.'], ['New gear! Treat yourself.']),
      gewonnen: tt(['Alle Schätze gefunden. Und Erde in den Schuhen.'], ['All the treasure found. And dirt in the shoes.']),
      verloren: tt(['Er hätte früher umkehren sollen.', 'Der Berg hat gewonnen.'], ['He should have turned back sooner.', 'The mountain wins this one.']),
    },
    kreuzwort: {
      los: tt(['Bleistift gespitzt, Brille gesucht, los.'], ['Pencil sharpened, glasses found, let us begin.']),
      weiter: tt(['Das wusste sogar die Oma.', 'Passt.', 'Ein Wort gibt das andere.', 'Lag mir auf der Zunge.'], ['Even Grandma knew that one.', 'It fits.', 'One word leads to another.', 'It was on the tip of my tongue.']),
      schnell: tt(['Das ist leicht!', 'Weiß ich!'], ['Easy!', 'I know this one!']),
      falsch: tt(['Hm. Passt, stimmt aber nicht.', 'Klang so überzeugend.'], ['Hm. It fits, but it is wrong.', 'It sounded so convincing.']),
      gewonnen: tt(['Fertig. Und der Kaffee ist kalt.'], ['Done. And the coffee has gone cold.']),
    },
    gitter: {
      los: tt(['Alle Wörter sind da. Nur noch nicht am Platz.'], ['All the words are here. Just not in their seats.']),
      weiter: tt(['Da gehörst du hin!', 'Bitte Platz nehmen.', 'Wie angegossen.'], ['That is where you belong!', 'Please take a seat.', 'A perfect fit.']),
      falsch: tt(['Passt nicht. Auch nicht mit Drücken.', 'Besetzt, Verzeihung.'], ['Does not fit. Not even if you push.', 'Sorry, this seat is taken.']),
      gewonnen: tt(['Alle sitzen. Das Licht kann ausgehen.'], ['Everyone is seated. Dim the lights.']),
    },
    bilder: {
      los: tt(['Ein leeres Blatt und ein paar Zahlen. Mehr braucht Kunst nicht.'], ['A blank sheet and a few numbers. Art needs nothing more.']),
      patzer: tt(['Verzählt. Das war eins zu viel.', 'Künstlerische Freiheit!'], ['Miscounted. That was one too many.', 'Artistic licence!']),
      fix: tt(['Na gut. Wieder weg damit.'], ['Fine. Off it comes again.']),
      weiter: tt(['Sieht das schon nach etwas aus?', 'Ein Kreuz ist auch eine Meinung.', 'Das wird entweder ein Tier oder ein Unfall.'], ['Does it look like anything yet?', 'A cross is an opinion too.', 'This will be an animal or an accident.']),
      gewonnen: tt(['Ach, das war es!', 'Bitte nicht berühren, frisch gemalt.'], ['Oh, so that is what it was!', 'Please do not touch, wet paint.']),
    },
    wuerfel: {
      los: tt(['Fünf Würfel, ein Blatt und viel Selbstvertrauen.'], ['Five dice, one sheet and plenty of confidence.']),
      gierig: tt(['Schön. Aber da geht doch noch mehr!', 'Wer braucht schon einen sicheren Gewinn?'], ['Nice. But surely there is more to be had!', 'Who needs a safe score anyway?']),
      verzockt: tt(['Verzockt. Vorher war es besser.', 'Und deshalb hört man auf seine Großmutter.'], ['Gambled away. It was better before.', 'And that is why you listen to your grandmother.']),
      wurf: tt(['Komm schon, eine Sechs!', 'Alles Übung aus dem Handgelenk.', 'Pusten hilft. Angeblich.'], ['Come on, a six!', 'It is all in the wrist.', 'Blowing on them helps. Allegedly.']),
      null: tt(['Das streichen wir. Und reden nicht mehr darüber.'], ['We scratch that one. And never speak of it again.']),
      viel: tt(['Genau so war das geplant!'], ['Exactly as planned!']),
      gewonnen: tt(['Können. Reines Können.'], ['Skill. Pure skill.']),
      verloren: tt(['Die Würfel waren schuld.', 'Glück im Spiel wird überschätzt.'], ['The dice are to blame.', 'Luck is overrated.']),
    },
    golf: {
      los: tt(['Ganz ruhig. Es ist nur ein Ball.', 'Neun Löcher. Was soll da schiefgehen?'], ['Easy now. It is only a ball.', 'Nine holes. What could go wrong?']),
      bahn: tt(['Die nächste Bahn. Er liest das Gras.', 'Neue Bahn, neues Glück.', 'Von hier sieht das leicht aus.'], ['Next hole. He is reading the grass.', 'New hole, new luck.', 'It looks easy from here.']),
      wild: tt(['Mit Gefühl! … Oder so.', 'Er will es jetzt wissen.', 'Viel hilft viel.'], ['Gently! … Or like that.', 'He means business now.', 'More is more.']),
      wasser: tt(['Der Ball konnte nicht schwimmen.', 'Ein Bad war nicht geplant.'], ['The ball could not swim.', 'A swim was not planned.']),
      loch: tt(['Drin. Genau so war das gedacht.', 'Er nickt, als wäre es Absicht.'], ['In. Exactly as intended.', 'He nods as if he had meant it.']),
      ass: tt(['Mit einem Schlag! Hat das jemand gesehen?'], ['Hole in one! Did anyone see that?']),
      viele: tt(['Darüber reden wir nicht.', 'Das zählt als Training.'], ['We do not talk about this one.', 'That counts as practice.']),
      gewonnen: tt(['Schläger putzen, Limonade holen.', 'Eine Runde fürs Fotoalbum.'], ['Clean the putter, fetch some lemonade.', 'A round for the photo album.']),
      verloren: tt(['Der Schläger war schief. Bestimmt.', 'Über Par, aber mit Stil.'], ['The putter was bent. Surely.', 'Over par, but with style.']),
    },
    maumau: {
      los: tt(['Fünf Karten und ein Pokergesicht.', 'Wer mischt, verliert. Sagt man.'], ['Five cards and a poker face.', 'Whoever deals, loses. They say.']),
      sieben: tt(['Eine Sieben. Mit freundlichen Grüßen.', 'Zwei für die Nachbarschaft.'], ['A seven. With kind regards.', 'Two for the neighbours.']),
      bube: tt(['Der Bube. Er hat lange gewartet.', 'Wünschen darf man sich ja was.'], ['The jack. He has waited long.', 'One may make a wish.']),
      ziehen: tt(['Nichts passt. Wie im Kleiderschrank.', 'Noch eine. Die Hand wird langsam voll.'], ['Nothing fits. Like the wardrobe.', 'One more. The hand is filling up.']),
      mau: tt(['Mau! Laut und deutlich.', 'Mau. Diesmal dran gedacht.'], ['Mau! Loud and clear.', 'Mau. Remembered this time.']),
      patzer: tt(['Da war doch noch was …', 'Er sagt nichts. Er müsste aber.'], ['Was there not something …', 'He says nothing. He should, though.']),
      runde: tt(['Neue Karten, alte Feindschaft.', 'Nächste Runde. Da lächelt schon wieder jemand.'], ['New cards, old rivalries.', 'Next round. Somebody is smiling again.']),
      gewonnen: tt(['Mau-Mau! Der Kuchen gehört ihm.', 'Gewonnen. Ganz ohne Schummeln.'], ['Mau-Mau! The cake is his.', 'Won. Without any cheating.']),
      verloren: tt(['Alle Buben auf der Hand. Alle.', 'Die Karten waren schuld.'], ['All the jacks in hand. All of them.', 'It was the cards.']),
    },
    stellwerk: {
      los: tt(['Sechs Uhr früh. Der Kaffee ist heiß.', 'Dienstbeginn. Mütze auf.'], ['Six in the morning. The coffee is hot.', 'On duty. Cap on.']),
      an: tt(['Pünktlich. Das glaubt einem ja keiner.', 'Auf die Minute.'], ['On time. Nobody will believe it.', 'To the minute.']),
      patzer: tt(['Kurz ins Schinkenbrot beißen …', 'Nur einen Schluck Kaffee …', 'Oh, ein Schmetterling.'], ['Just a bite of the sandwich …', 'Just one sip of coffee …', 'Oh, a butterfly.']),
      falsch: tt(['Die wollten ans Meer. Jetzt sind sie auf dem Berg.', 'Schöne Grüße aus dem falschen Bahnhof.'], ['They wanted the sea. Now they are up a mountain.', 'Greetings from the wrong station.']),
      rumms: tt(['Das gibt ein längeres Formular.', 'Rumms. Alle aussteigen, bitte.'], ['That means a long form to fill in.', 'Crash. Everybody off, please.']),
      kuh: tt(['Die Kuh hat keine Fahrkarte.', 'Eine Kuh. Steht so nicht im Fahrplan.'], ['The cow has no ticket.', 'A cow. That is not in the timetable.']),
      signal: tt(['Halt. Du wartest kurz.'], ['Stop. You wait a moment.']),
      gewonnen: tt(['Zweiundzwanzig Uhr. Licht aus, Mütze ab.', 'Feierabend. Die Weichen schlafen auch.'], ['Ten at night. Lights out, cap off.', 'End of shift. The points sleep too.']),
      verloren: tt(['Die Beschwerden stapeln sich bis zur Decke.', 'Morgen übernimmt die Kollegin.'], ['The complaints reach the ceiling.', 'A colleague takes over tomorrow.']),
    },
    rennen: {
      los: tt(['Anschnallen. Eine Bremse gibt es nicht.', 'Nur kurz Brötchen holen.'], ['Buckle up. There are no brakes.', 'Just popping out for some bread.']),
      knapp: tt(['Da passte noch genau ein Blatt Papier dazwischen.', 'Der Außenspiegel war sowieso alt.'], ['There was room for exactly one sheet of paper.', 'That mirror was old anyway.']),
      turbo: tt(['Festhalten!', 'Das ist bestimmt noch erlaubt.'], ['Hold on!', 'Surely that is still legal.']),
      wiese: tt(['Eine Abkürzung war das nicht.', 'Schöne Wiese. Schöne Steine.'], ['That was no short cut.', 'Lovely meadow. Lovely rocks.']),
      vorbei: tt(['Schönen Tag noch!', 'Links ist da, wo Platz ist.', 'Der wollte bestimmt gerade einparken.'], ['Have a nice day!', 'Left is wherever there is room.', 'He was surely just about to park.']),
      treffer: tt(['Das war vorher schon kaputt.', 'Wer stellt denn so etwas auf die Straße?'], ['It was like that before.', 'Who puts a thing like that on the road?']),
      oel: tt(['Eine Pirouette, für die Haltungsnoten.'], ['A pirouette, for the judges.']),
      szene: tt(['Hübsche Gegend. Schon vorbei.'], ['Lovely scenery. There it goes.']),
      verloren: tt(['Den Rest gehen wir zu Fuß.', 'Die Werkstatt freut sich.'], ['We will walk the rest.', 'The garage will be delighted.']),
    },
    licht: {
      los: tt(['Es beginnt mit einer einzigen Kerze.'], ['It all starts with a single candle.']),
      patzer: tt(['Da hat wohl jemand geschlafen.', 'Das hätte man kommen sehen können.'], ['Somebody must have been asleep.', 'One could have seen that coming.']),
      kerze: tt(['Noch eine Kerze.', 'Es wird schon ein bisschen heller.'], ['Another candle.', 'It is getting a little brighter.']),
      kauf: tt(['Das Geschäft leuchtet.', 'Mehr Licht!'], ['Business is glowing.', 'More light!']),
      idee: tt(['Jemandem ist ein Licht aufgegangen.', 'Was für ein heller Kopf.'], ['Somebody has seen the light.', 'What a bright mind.']),
      auftrag: tt(['Bis wann? Ach du liebe Zeit.', 'Das Theater wartet. Die Kerzen auch.'], ['By when? Oh dear.', 'The theatre is waiting. So are the candles.']),
      leitung: tt(['Noch ein Dorf, das nachts lesen kann.', 'Von Dach zu Dach, von Tal zu Tal.'], ['Another village that can read at night.', 'From roof to roof, from vale to vale.']),
      sturm: tt(['Festhalten!', 'Nicht mit uns!'], ['Hold on tight!', 'Not on our watch!']),
      stern: tt(['Von Punkt zu Punkt, wie im Malbuch.', 'Wieder einer mehr zum Wünschen.'], ['Dot to dot, just like a colouring book.', 'One more to wish upon.']),
      schnuppe: tt(['Schnell, wünsch dir was!'], ['Quick, make a wish!']),
      gewonnen: tt(['Eine Million kleine Lichter. Mindestens.'], ['A million little lights. At least.']),
    },
  };

  const el = id => document.getElementById(id);
  let live = false, G = null, T = null, M = {}, queue = [], timer = 0, beat = 0, running = false, over = false, steps = 0, frozen = false;
  let tools = [], facts = [], song = '', order = [], past = [], sayTimer = 0, sayUntil = 0, lastLine = {}, cardTimer = 0, idleTimer = 0, lock = null;
  let box = { w: 0, h: 0, scale: 1 };
  const rand = Math.random, all = sel => [...el('kStage').querySelectorAll(sel)], one = sel => el('kStage').querySelector(sel);

  // ---------------------------------------------------------------- Zwischentitel
  function caption(text, big = false) {
    const p = el('kSay');
    p.textContent = text; p.classList.toggle('on', !!text); p.classList.toggle('big', big);
    clearTimeout(sayTimer); sayUntil = performance.now() + 2600;
    if (text && !big) sayTimer = setTimeout(() => p.classList.remove('on'), SAY_MS);
  }
  // odds: wie oft der Anlass überhaupt einen Titel bekommt; ab 1 auch, wenn gerade noch einer steht
  function say(what, odds = .3) {
    const list = LINES[G.id][what];
    if (!list || (odds < 1 && (rand() > odds || performance.now() < sayUntil))) return;
    const choice = list.length > 1 ? list.filter(t => t !== lastLine[what]) : list;
    caption(lastLine[what] = choice[Math.floor(rand() * choice.length)]);
  }

  // ---------------------------------------------------------------- Was die Spiele statt des Rahmens bekommen: speichert und zählt nichts
  const api = {
    show: true, scale: 1, started() {}, save() {}, goal() { say('ziel', 1); }, top: () => 0, restart() {}, party() {}, sound() {}, motor() {},
    toast(text) { if (performance.now() > sayUntil) caption(text); },
    facts(list) { facts = list.filter(([, n]) => n !== tt('Rekord', 'Best')); showFacts(); }, tools(list) { tools = list; },
    won: text => end('gewonnen', text), lost: text => end('verloren', text), finished: (title, text, good) => end(good ? 'gewonnen' : 'verloren', text),
  };
  function end(how, text = '') {
    if (over) return;
    over = true; queue = [];
    const list = LINES[G.id][how] || LINES[G.id].gewonnen, line = list[Math.floor(rand() * list.length)];
    if (G.id === 'bilder') caption(`${text}. ${line}`); else caption(text ? `${line}\n${text}` : line, true);      // das fertige Bild nicht verdecken
    plan(BREAK_MS);
  }

  // ---------------------------------------------------------------- Handgriffe: führen aus, was der Vorspieler will; liefern die Pause danach (ms)
  const later = (fn, ms) => queue.push([fn, ms]);
  const press = (key, code = '') => G.key({ key, code, shiftKey: false, ctrlKey: false, metaKey: false });
  const ARROW = { links: 'ArrowLeft', rechts: 'ArrowRight', hoch: 'ArrowUp', runter: 'ArrowDown' };
  const DO = {
    minen(a) {
      const b = all('.mf button')[a.flag ?? a.open], had = T.open.reduce((x, y) => x + y, 0);
      if (a.flag !== undefined) {
        b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
        b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        say('fahne', .12);
        return 240;
      }
      if (a.guess) {
        say(a.rash ? 'hastig' : 'raten', 1);
        later(() => b.click(), 900);
        return 1700;
      }
      b.click();
      if (T.open.reduce((x, y) => x + y, 0) - had > 8) say('flaeche', .5);
      return 330;
    },
    solitaer(a) {
      if (a.oops) say('patzer', 1);
      if (a.finish) { say('fertig', 1); const t = tools.find(k => k.id === 'fertig'); if (t) t.run(); return 900; }
      const R = SolitaerRegeln, king = !a.draw && a.to.p === 't' && !T.tab[a.to.c].u.length;
      if (a.draw) { R.draw(T); say('ziehen', .07); } else { R.move(T, a.from, a.to); if (king) say('koenig', .8); else if (a.to.p === 'f') say('ablegen', .12); }
      G.resize();                          // legt die Karten neu; sie gleiten von selbst
      if (T.status === 'gewonnen') { end('gewonnen'); return 0; }
      return a.draw ? 480 : 820;
    },
    sudoku(a) {
      if (a.fix) say('falsch', 1);
      later(() => { all('.cell')[a.i].click(); }, 420);
      later(() => { press(String(a.d), 'Digit' + a.d); if (!a.fix && !a.slip) say(T.val.filter(v => !v).length === 9 ? 'ende' : 'weiter', T.val.filter(v => !v).length === 9 ? 1 : .12); }, a.slip ? 1500 : 720);
      return a.fix ? 1300 : 0;
    },
    doppelt(a) {
      const had = Math.max(...T.cells);
      press(ARROW[a.dir]);
      const top = Math.max(...T.cells);
      if (a.oops) { say('patzer', 1); return 900; }
      if (top > had && top >= 512) say('gross', top === 2048 ? 0 : 1); else if (T.cells.filter(v => !v).length < 2) say('eng', .04);
      return 185;
    },
    schiffe(a) {
      if (a.mix || a.go) { one(`[data-do=${a.mix ? 'mix' : 'go'}]`).click(); return a.mix ? 800 : 1200; }
      const own = T.sides[0], hits = () => own.ships.flat().filter(i => own.shots[i]).length;
      if (a.wait) { const n = hits(); if (n > (M.hurt || 0)) { M.hurt = n; say('au', .35); } return 250; }
      const left = SchiffeRegeln.left(T.sides[1]).length;
      all('.foe .sea button')[a.fire].click();
      const hit = T.sides[1].ships.some(s => s.includes(a.fire)), sunk = SchiffeRegeln.left(T.sides[1]).length < left;
      if (!over) say(sunk ? 'versenkt' : hit ? 'treffer' : 'wasser', sunk ? 1 : hit ? .6 : .22);
      return hit ? 1150 : 500;
    },
    // Die Schlange läuft von selbst weiter; gelenkt wird immer gleich nach einem Schritt
    schlange(a) {
      press(ARROW[a.dir]);
      if (T.points > (M.ate ?? T.points)) say(T.points > 55 ? 'lang' : 'happs', .16);
      M.ate = T.points; M.head = T.snake[0];
      return 15;
    },
    farbcode(a) {
      const pal = all('.pal button');
      if (a.oops) say('patzer', 1); else if (T.rows.length) say(a.left === 1 ? 'eine' : a.left < 25 ? 'wenige' : 'viele', a.left === 1 ? 1 : .6);
      a.guess.forEach((c, k) => {
        // manchmal zögert die Hand und nimmt erst eine andere Farbe
        if (rand() < .12) { later(() => pal[(c + 1) % pal.length].click(), 620); later(() => all('.now .peg')[k].click(), 320); }
        later(() => pal[c].click(), 430);
      });
      later(() => one('.side .primary').click(), 1900);
      return 900;
    },
    paare(a) {
      if (a.wait) return 200;
      const first = !T.up.length, had = T.found.filter(f => f).length;
      all('.pa button')[a.flip].click();
      if (!first && !over) { if (T.found.filter(f => f).length > had) say('paar', .5); else say('falsch', .3); }
      return first ? 850 : 1000;
    },
    schatz(a) {
      const R = SchatzRegeln;
      if (a.buy) {
        const n = ['pick', 'food', 'map', 'bag', 'lamp', 'beam', 'bomb'].filter(w => R.goods(T).includes(w)).indexOf(a.buy);
        press(String(n + 1)); say('kauf', .7);
        return 900;
      }
      // Entscheidungen: kurz überlegen, dann antippen
      const pick = a.choose ? `[data-take=${a.choose}]` : 'deal' in a ? `[data-deal="${a.deal ? 1 : ''}"]` : 'deeper' in a ? `[data-pass="${a.deeper ? 1 : ''}"]` : '';
      if (pick) { if (a.choose) say('truhe', 1); if (a.deeper) say('tiefer', 1); later(() => { const b = one('.over ' + pick); if (b) b.click(); }, 700); return 2400; }
      if (a.use) { say('winde', 1); press('r'); return 900; }
      if (T.points > (M.points ?? 0)) say('fund', .3);
      if (a.home && !M.home) say('heim', .35);
      M.points = T.points; M.home = a.home;
      press(ARROW[a.dir]);
      if (T.cells[R.neighbor(T, T.at, a.dir)] === R.LAVA) { later(() => press(ARROW[a.dir]), 200); return 420; }      // durch Lava nur mit Nachdruck
      return 100;
    },
    kreuzwort(a) {
      const write = word => {
        later(() => one(`.clues button[data-n="${a.slot}"]`).click(), 950);
        [...word].forEach((c, k) => later(() => {
          if (!k) { const i = Wortnetz.cellsOf(T.net, T.net.slots[a.slot])[0]; if (!all('.xgrid > *')[i].classList.contains('sel')) toStart(); }
          press(c);
        }, 130));
      };
      // Sind schon Buchstaben da, steht die Marke auf der ersten Lücke: mit den Pfeilen an den Anfang zurück
      const toStart = () => { const s = T.net.slots[a.slot], back = s.down ? 'ArrowUp' : 'ArrowLeft', at = Wortnetz.cellsOf(T.net, s); for (let k = at.findIndex(i => all('.xgrid > *')[i].classList.contains('sel')); k > 0; k--) press(back); };
      if (a.slip) { say('schnell', 1); write(a.slip); later(() => say('falsch', 1), 1500); }
      write(a.word);
      later(() => say('weiter', .14), 100);
      return 100;
    },
    gitter(a) {
      const at = Wortnetz.cellsOf(T.net, T.net.slots[a.slot]), alone = at.find(i => T.net.slots.filter(s => Wortnetz.cellsOf(T.net, s).includes(i)).length === 1) ?? at[0];
      const put = (w, ms) => { later(() => all('.chips button').find(b => b.dataset.w === w).click(), 750); later(() => all('.xgrid > *')[alone].click(), ms); };
      if (a.slip) { put(a.slip, 200); later(() => say('falsch', 1), 1600); }
      put(a.word, 700);
      // Lag das Wort durch einen Zufall woanders, rückt der Tipp des Spiels es zurecht
      later(() => { if (GitterRegeln.placed(T)[a.slot] !== a.word && !over) { const t = tools.find(k => k.id === 'tipp'); all('.xgrid > *')[alone].click(); t.run(); } say('weiter', .15); }, 150);
      return 200;
    },
    bilder(a) {
      const b = all('.bi-grid button')[a.i], o = { bubbles: true, cancelable: true, pointerId: 1, button: a.v === 2 ? 2 : 0 };
      for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, o));
      if (a.slip) { say('patzer', 1); return 1100; }
      if (a.fix) { say('fix', .4); return 500; }
      say('weiter', .02);
      return a.v === 1 ? 105 : 50;
    },
    wuerfel(a) {
      if (a.wait) return 250;
      if (a.think) { say('gierig', 1); return 1500; }
      if (a.roll) { one('.roll').click(); say('wurf', .12); return 1250; }
      if (a.keep !== undefined) { all('.dice button')[a.keep].click(); return 380; }
      const b = all('.sheet button.p1')[a.write], v = WuerfelRegeln.value(a.write, T.dice);
      b.click(); if (!v) b.click();
      if (!over) { if (a.lost) say('verzockt', 1); else say(v ? 'viel' : 'null', v >= 30 ? .8 : v ? 0 : 1); }
      return 900;
    },
    // Der Wagen fährt von selbst; gelenkt wird zwanzigmal in der Sekunde
    rennen(a) {
      if (!M.on) { M.on = true; Object.assign(M, { lives: T.lives, passed: T.passed, part: 0 }); }
      Rennen.go();                          // beim ersten Mal und nach einer Pause
      Rennen.drive(a.steer);
      const off = Math.abs(T.x) > 1;
      if (T.lives < M.lives) say(off ? 'wiese' : 'treffer', 1); else if (T.turbos > (M.fast || 0)) say('turbo', .5); else if (T.close > (M.tight || 0)) say('knapp', .5); else if (T.passed > M.passed) say('vorbei', .1); else if (T.spin > 0 && !M.spin) say('oel', .8);
      const part = Math.floor(T.pos / RennenRegeln.SCENE); if (part > M.part) { M.part = part; say('szene', .5); }
      M.lives = T.lives; M.passed = T.passed; M.fast = T.turbos; M.tight = T.close; M.spin = T.spin > 0;
      return 50;
    },
    golf(a) {
      if (a.wait) return 200;
      const n = T.hole, had = T.cards[0].length;
      if (M.shots !== undefined && had > M.shots) { const k = T.cards[0][had - 1]; say(k === 1 ? 'ass' : k > 4 ? 'viele' : 'loch', k === 1 || k > 4 ? 1 : .35); } else if (M.wet !== undefined && T.now > M.wet + 1) say('wasser', 1);
      M.shots = had; if (a.look) { M.wet = undefined; if (n) say('bahn', .5); return 1900; }
      M.wet = T.now; if (a.wild) say('wild', 1);
      Golf.shot({ angle: a.angle + 14, power: a.power * .5 });      // die Hand sucht erst noch
      later(() => Golf.shot({ angle: a.angle, power: a.power }), 650); later(() => { Golf.shot({ angle: a.angle, power: a.power }).fire(); }, 500);
      return 450;
    },
    maumau(a) {
      if (a.wait) return 250;
      if (a.round) { const b = one('.mm .over:not([hidden]) .go'); if (!b) return 300; later(() => { const c = one('.mm .over:not([hidden]) .go'); if (c) c.click(); say('runde', .7); }, 700); return 1900; }
      if (a.draw || a.pass) { if (a.draw) say('ziehen', .2); one('.mm .dr').click(); return 700; }
      const R = MauMauRegeln, r = R.rank(a.play), left = T.hands[0].length;
      if (a.mau) { one('.mm .mau').click(); say('mau', .6); } else if (a.last) say('patzer', 1);
      later(() => { one(`.mm .card[data-c="${a.play}"]`).click(); if (r === R.BUBE && left > 1) later(() => { const b = one(`.mm .wish [data-s="${a.wish}"]`); if (b) b.click(); say('bube', .5); }, 300); else if (r === R.SIEBEN) say('sieben', .35); }, 850);
      return a.mau || a.last ? 700 : 300;
    },
    stellwerk(a) {
      Stellwerk.go(); const n = T.wrong, c = T.lives;
      if (M.wrong !== undefined && n > M.wrong) say('falsch', 1); else if (M.lives !== undefined && c < M.lives - 1) say('rumms', 1); else if (T.right > (M.right || 0)) say('an', .07); if (T.cow && !M.cow) say('kuh', .9);
      M.wrong = n; M.lives = c; M.right = T.right; M.cow = !!T.cow;
      if (a.wait) return 90; if (a.bite) { say('patzer', 1); return 200; }
      const b = a.shoo ? one('.sw .cow') : one(a.flip !== undefined ? `.sw [data-w="${a.flip}"]` : `.sw [data-g="${a.signal}"]`); if (b && !b.hidden) b.click(); if (a.signal !== undefined && T.stop[a.signal]) say('signal', .1);
      return 120;
    },
    // Im Zeitraffer: Jeder Handgriff lässt eine Sekunde mehr vergehen
    licht(a) {
      const L = LichtRegeln, t = a.target;
      const out = T.heaven ? T.heaven.on.filter(o => o === 2).length : T.map ? T.map.roads.filter(r => r[2] === 2).length : 0; if (out > (M.out || 0)) say('patzer', 1); M.out = out;
      if (!t) { L.tick(T, 1); return 200; }
      const pick = { wax: '[data-do=wax]', pull: '[data-do=pull]', event: '[data-news] button', town: '.ask button', job: '.ask button', fork: '.fork button:not(:disabled)', road: '.spot [data-road]:not(:disabled)', guard: '[data-do=guard]', einfach: '[data-kind=einfach]', fein: '[data-kind=fein]', sign: '.offer button', meteor: '.meteor', shade: '[data-do=shade]', star: T.heaven ? `.spot [data-light=${L.nextStar(T).task || 'nest'}]:not(:disabled)` : '', task: T.heaven && L.nextSwap(T).star >= 0 ? `.spot [data-take=${L.nextSwap(T).task}]:not(:disabled)` : '' }[t] ||
        (L.SHOP[t] ? `[data-buy=${t}]` : `.list [data-k=${t}]`);
      if (t === 'less' || t === 'more') L.setPrice(T, T.price + (t === 'less' ? -1 : 1));
      else { const swap = t === 'task' ? L.nextSwap(T).star : -1; if (swap >= 0 && !one(`[data-star="${swap}"]`).classList.contains('sel')) one(`[data-star="${swap}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); if (t === 'star' && !one(`[data-star="${L.nextStar(T).star}"]`).classList.contains('sel')) one(`[data-star="${L.nextStar(T).star}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); const b = one(pick); if (b && !b.disabled) b.click(); }
      if (!over) L.tick(T, 1);
      if (t !== 'pull' || rand() < .02) say(t === 'pull' ? 'kerze' : t === 'road' ? 'leitung' : t === 'guard' || t === 'shade' ? 'sturm' : t === 'star' ? 'stern' : t === 'meteor' ? 'schnuppe' : t === 'job' ? 'auftrag' : L.IDEAS[t] || t === 'fork' ? 'idee' : 'kauf', L.IDEAS[t] || t === 'fork' || t === 'job' || t === 'guard' ? .5 : .12);
      return t === 'pull' ? 170 : 420;
    },
  };
  const LIMIT = { schatz: 3000, licht: 9000, doppelt: 4000, schlange: 9000, rennen: 9000, golf: 9000, maumau: 9000, stellwerk: 9000 };      // so viele Handgriffe höchstens, falls sich einer verrennt

  // ---------------------------------------------------------------- Ablauf: ein Handgriff nach dem anderen
  function plan(ms) { clearTimeout(timer); if (running) timer = setTimeout(step, ms); }
  function step() {
    if (!running || !G) return;
    if (over) return round();
    try {
      if (queue.length) { const [fn, ms] = queue.shift(); fn(); return over ? undefined : plan(ms); }
      if (T.status === 'gewonnen' || T.status === 'verloren') return plan(300);
      if (G.id === 'schlange' && M.head === T.snake[0]) return plan(15);
      const a = ++steps > (LIMIT[G.id] || 1500) ? null : Vorspieler[G.id].next(T, M, rand);
      if (!a) return end('verloren');
      const ms = DO[G.id](a);
      if (!over) plan(ms);
    } catch (e) { console.error('Musikkino', G.id, e); round(); }
  }
  // Neue Partie desselben Spiels; gehört das Stück zu keinem Spiel, kommt das nächste
  function round() { const now = Sfx.now; present(now && now.game ? G.id : another()); }
  function another() {
    if (!order.length) order = shuffle(GAMES.map(g => g.id), rand);
    if (G && order[order.length - 1] === G.id) order.unshift(order.pop());
    return order.pop();
  }
  function present(id) {
    const fresh = !G || G.id !== id;
    if (G && G.stop) G.stop(); Feier.stop();
    G = GAMES.find(g => g.id === id);
    M = {}; queue = []; tools = []; facts = []; over = false; steps = 0; frozen = false;
    el('kStage').dataset.game = id;
    document.documentElement.style.setProperty('--accent', `var(--${id})`);
    measure();
    T = Vorspieler[id].create(box.w < box.h * 1.1, rand);
    G.start(el('kStage'), api, T);
    caption('');
    if (fresh) {
      const c = el('kCard');
      c.textContent = G.name; c.classList.add('on');
      clearTimeout(cardTimer); cardTimer = setTimeout(() => c.classList.remove('on'), 1500);
    }
    controls();
    clearTimeout(timer); later(() => say('los', 1), 1100);
    plan(fresh ? 1500 : 500);
  }

  // ---------------------------------------------------------------- Leinwand: feste Höhe, dann im Ganzen auf die richtige Größe gebracht
  function measure() {
    const area = el('kStage').parentElement, w = area.clientWidth, h = area.clientHeight, high = (G && TALL[G.id]) || HIGH;
    if (!w || !h) return false;
    const W = Math.round(Math.max(480, Math.min(high * 2, high * w / h))), scale = Math.min(w / W, h / high), changed = W !== box.w || high !== box.h || Math.abs(scale - box.scale) > .01;
    box = { w: W, h: high, scale }; api.scale = Math.max(1, scale);
    el('kStage').style.cssText = `width:${W}px;height:${high}px;transform:translate(-50%, -50%) scale(${scale})`;
    return changed;
  }

  // ---------------------------------------------------------------- Bedienfeld
  const icon = (id, name) => el(id).querySelector('use').setAttribute('href', '#i-' + name);
  function showFacts() { el('kFacts').textContent = facts.map(([v, n]) => `${n} ${v}`).join(' · '); }
  function clock() {
    const n = Sfx.now, seek = el('kSeek');
    seek.disabled = !n; seek.max = n ? Math.round(n.span) : 1;
    if (seek.dataset.held !== '1') { seek.value = n ? Math.round(n.at) : 0; el('kPos').textContent = fmtTime(n ? n.at : 0); }
    el('kLen').textContent = fmtTime(n ? n.span : 0);
    seek.setAttribute('aria-valuetext', n ? tt(`${fmtTime(n.at)} von ${fmtTime(n.span)}`, `${fmtTime(n.at)} of ${fmtTime(n.span)}`) : '');
  }
  function controls() {
    const n = Sfx.now, on = Sfx.music && !Sfx.waiting;
    icon('kPlay', on ? 'pause' : 'play');
    el('kPlay').setAttribute('aria-label', on ? 'Pause' : tt('Abspielen', 'Play'));
    el('kBig').hidden = on;
    el('kTitle').textContent = n ? n.name : on ? (Sfx.loading ? tt('Lädt …', 'Loading …') : tt('Musik nicht erreichbar', 'Music not available')) : tt('Bereit, wenn du es bist', 'Ready when you are');
    el('kGame').textContent = G ? G.name : '';
    el('kGo').hidden = !G;
    el('kMix').setAttribute('aria-pressed', Sfx.mixed);
    el('kVol').value = Sfx.musicVolume;
    showFacts(); clock();
  }
  const full = () => document.fullscreenElement === el('kMain');
  async function awake(on) {
    // Bildschirm anlassen, solange die Vorstellung läuft (am Handy schwiege sonst auch die Musik)
    try {
      if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!running) awake(false); }
      else if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  // Nach jeder Änderung am Player: Passt das Spiel noch zum Stück, soll die Vorstellung laufen?
  function update() {
    if (!live) return;
    const n = Sfx.now;
    if (n && n.id !== song) {
      song = n.id;
      if (past[past.length - 1] !== n.id) past.push(n.id);
      if (past.length > 50) past.shift();
      const id = n.game || another();
      if (!G || G.id !== id) present(id);
    }
    const go = !document.hidden && Sfx.music && !Sfx.waiting;
    if (go !== running) {
      running = go;
      if (go) {
        if (!G) present(another());
        else if (frozen) { T.at = Date.now(); G.start(el('kStage'), api, T); frozen = false; }
        plan(400);
      } else {
        clearTimeout(timer);
        if (G && G.halt) G.halt();
        if (G && ['licht', 'wuerfel', 'maumau'].includes(G.id)) { G.stop(); frozen = true; }       // sonst liefe die Zeit im Lichtermeer weiter, und der Computer würfelte oder spielte Karten
      }
      awake(go);
    }
    controls();
  }
  // Zurück: erst an den Anfang des Stücks, gleich am Anfang zum vorigen
  function back() {
    const n = Sfx.now;
    if (n && (n.at > 4 || past.length < 2)) return Sfx.seek(0);
    past.pop();
    const id = past.pop();
    if (id) Sfx.pick(id);
  }
  function next() { if (!Sfx.music) Sfx.music = true; Sfx.next(); }
  function toggle() { Sfx.music = Sfx.waiting ? true : !Sfx.music; }
  // Im Vollbild verschwindet das Bedienfeld, wenn sich eine Weile nichts rührt
  function stir() { const m = el('kMain'); m.classList.remove('still'); clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (full()) m.classList.add('still'); }, 3000); }
  function wire() {
    wire = () => {};
    el('kPlay').onclick = el('kBig').onclick = toggle;
    el('kNext').onclick = next; el('kPrev').onclick = back;
    el('kMix').onclick = () => { Sfx.mixed = !Sfx.mixed; };
    el('kVol').oninput = e => { Sfx.musicVolume = +e.target.value; };
    el('kSeek').oninput = e => { e.target.dataset.held = '1'; el('kPos').textContent = fmtTime(+e.target.value); };
    el('kSeek').onchange = e => { e.target.dataset.held = ''; Sfx.seek(+e.target.value); };
    el('kGo').onclick = () => { if (G) location.hash = G.id; };
    el('kFull').hidden = !document.fullscreenEnabled;
    el('kFull').onclick = () => { if (full()) document.exitFullscreen(); else el('kMain').requestFullscreen().catch(() => {}); };
    document.addEventListener('fullscreenchange', () => { el('kFull').setAttribute('aria-label', full() ? tt('Vollbild beenden', 'Exit full screen') : tt('Vollbild', 'Full screen')); stir(); });
    for (const n of ['pointermove', 'pointerdown', 'keydown']) el('kMain').addEventListener(n, stir);
    let wait = 0;
    new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { if (live && measure() && G) G.resize(); }, 60); }).observe(el('kStage').parentElement);
    document.addEventListener('visibilitychange', update);
  }

  return {
    get live() { return live; }, update,
    open(play) {
      wire();
      live = true; song = ''; past = [];
      beat = setInterval(clock, 500);
      if (play && !Sfx.music) Sfx.music = true;
      update();
    },
    close() {
      if (!live) return;
      live = running = false;
      clearTimeout(timer); clearTimeout(sayTimer); clearInterval(beat);
      if (G && G.stop) G.stop(); Feier.stop();
      G = T = null; box = { w: 0, h: 0, scale: 1 };
      el('kStage').replaceChildren(); caption('');
      if (full()) document.exitFullscreen();
      awake(false);
    },
    key(e) {
      const k = e.key.toLowerCase(), on = e.target.closest && e.target.closest('button, input, a, select');
      if (e.ctrlKey || e.metaKey) return false;
      if (k === ' ' && !on) { toggle(); return true; }
      if (k === 'n') { next(); return true; }
      if (k === 'p') { back(); return true; }
      if (k === 'f' && document.fullscreenEnabled) { el('kFull').click(); return true; }
      return false;
    },
    recolor() { if (G && G.recolor) G.recolor(); },
    LINES,
  };
})();
