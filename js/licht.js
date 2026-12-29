'use strict';
// ---------------------------------------------------------------------------
// Lichtermeer – Oberfläche. Welche Funktionen der Rahmen erwartet, steht oben in app.js.
// build() baut die Tafeln des laufenden Abschnitts, update() frischt fünfmal je Sekunde nur Zahlen und Knöpfe auf.
// ---------------------------------------------------------------------------
const Licht = (() => {
  const R = LichtRegeln, AWAY_MAX = 1800;     // höchstens so viele Sekunden Abwesenheit zählen
  const NAMES = {
    docht: [tt('Feine Dochte', 'Fine wicks'), tt('Du kannst auch feine Kerzen ziehen, und es kommen Aufträge', 'You can make fine candles too, and orders start coming in')],
    einkauf: [tt('Einkäuferin', 'Buyer'), tt('Wachs wird von selbst nachgekauft', 'Buys wax on her own')],
    verkauf: [tt('Verkäuferin', 'Shopkeeper'), tt('Der Preis passt sich von selbst an', 'Sets the best price on her own')],
    duft: [tt('Duftkerzen', 'Scented candles'), tt('Nachfrage + 60 %', 'Demand + 60%')],
    form: [tt('Doppelformen', 'Twin moulds'), tt('Maschinen ziehen gut doppelt so viel', 'Machines make more than twice as much')],
    farbe: [tt('Bunte Kerzen', 'Coloured candles'), tt('Nachfrage × 4,5, Maschinen + 70 %, feine Kerzen bringen 40 % mehr', 'Demand × 4.5, machines + 70%, fine candles earn 40% more')],
    band: [tt('Fließband', 'Assembly line'), tt('Einfache Kerzen × 4,6', 'Plain candles × 4.6')],
    atelier: [tt('Meisteratelier', "Master's studio"), tt('Feine Kerzen × 7,5', 'Fine candles × 7.5')],
    laden: [tt('Ladenkette', 'Chain of shops'), tt('Nachfrage × 5: mehr Geld für Maschinen', 'Demand × 5: more money for machines')],
    stube: [tt('Tüftlerstube', "Tinkerers' den"), tt('Dreimal so viele Ideen in der Werkstatt', 'Three times as many ideas in the workshop')],
    strom: [tt('Elektrischer Strom', 'Electricity'), tt('Ein neues Zeitalter beginnt (ab 100.0 Lichtern)', 'A new age begins (from 100,000 lights)')],
    schule: [tt('Abendschule', 'Evening school'), tt('Ideen × 2', 'Ideas × 2')],
    faden: [tt('Glühfaden', 'Filament'), tt('Orte werden 50 % schneller hell und bringen mehr Geld', 'Places light up 50% faster and earn more')],
    fluegel: [tt('Lange Flügel', 'Longer blades'), tt('Windräder liefern 60 % mehr Strom', 'Wind turbines give 60% more power')],
    led: [tt('Leuchtdioden', 'Light-emitting diodes'), tt('Orte brauchen ein Viertel weniger Strom und werden 30 % schneller hell', 'Places need a quarter less power and light up 30% faster')],
    netz: [tt('Erdkabel', 'Underground cables'), tt('Stürme richten nichts mehr an, 28 % weniger Strom nötig', 'Storms do no more damage, 28% less power needed')],
    trupp: [tt('Bautrupp', 'Building crew'), tt('Leitungen und Windräder kosten nur noch die Hälfte', 'Lines and turbines cost only half')],
    rakete: [tt('Rakete zu den Sternen', 'Rocket to the stars'), tt('Auf in den Himmel (wenn das ganze Land leuchtet)', 'Off into the sky (once the whole country is lit)')],
    segel: [tt('Sonnensegel', 'Solar sails'), tt('Lichtboten vermehren sich 25 % schneller', 'Light bearers multiply 25% faster')],
    spiegel: [tt('Spiegelwerk', 'Mirrors'), tt('Sterne kosten nur noch gut die Hälfte', 'Stars cost little more than half')],
    schwarm: [tt('Schwarmgeist', 'Swarm mind'), tt('Lichtboten vermehren sich 30 % schneller', 'Light bearers multiply 30% faster')],
    prisma: [tt('Prismen', 'Prisms'), tt('Riesen und Doppelsterne 40 % billiger, Pulsare immer günstig', 'Giants and twin stars 40% cheaper, pulsars always cheap')],
    fernrohr: [tt('Fernrohr', 'Telescope'), tt('Sternschnuppen bringen doppelt so viel', 'Shooting stars are worth twice as much')],
    besen: [tt('Schattenbesen', 'Shadow broom'), tt('Es kommen keine Schatten mehr', 'No more shadows appear')],
  };
  // Kaufbares: Name und was das nächste Stück bringt
  const BUY = {
    machine: [tt('Ziehmaschine', 'Candle machine'), () => { const n = num(per(R.makeRate({ ...S, machine: 1 }))); return tt(`+ ${n} ${n === '1' ? 'Kerze' : 'Kerzen'} je Sekunde, von allein`, `+ ${n} ${n === '1' ? 'candle' : 'candles'} per second, by itself`); }],
    ads: [tt('Werbung', 'Advertising'), () => tt('+ 35 % Nachfrage: Mehr Leute kaufen', '+ 35% demand: more people buy')],
    wind: [tt('Windrad', 'Wind turbine'), () => { const n = num(R.power({ ...S, wind: 1 }) - R.power({ ...S, wind: 0 })); return tt(`+ ${n} Strom`, `+ ${n} power`); }],
  };
  // Städte, Kerzensorten und Auftraggeber
  const TOWNS = {
    hafen: [tt('Hafenstadt', 'Harbour town'), tt('Viele Leute, kleines Geld: Einfache Kerzen gehen weg wie warme Semmeln.', 'Lots of people, little money: plain candles sell like hot cakes.')],
    residenz: [tt('Residenzstadt', 'Royal town'), tt('Reiche Leute mit Geschmack: Feine Kerzen bringen 60 % mehr.', 'Rich people with taste: fine candles earn 60% more.')],
    gelehrte: [tt('Gelehrtenstadt', "Scholars' town"), tt('Kluge Köpfe an jeder Ecke: 60 % mehr Ideen.', 'Bright minds on every corner: 60% more ideas.')],
    messe: [tt('Messestadt', 'Trade-fair town'), tt('Kunden aus aller Welt: Aufträge werden 70 % besser belohnt.', 'Customers from all over: orders pay 70% better.')],
    imker: [tt('Imkerdorf', "Beekeepers' village"), tt('Wachs kostet nicht einmal die Hälfte, Maschinen schaffen 20 % mehr.', 'Wax costs less than half, machines make 20% more.')],
  };
  const KINDS = { einfach: [tt('Einfache Kerzen', 'Plain candles'), tt('viel Licht', 'lots of light')], fein: [tt('Feine Kerzen', 'Fine candles'), tt('wenig, aber teuer', 'few, but expensive')] };
  const JOBS = {
    theater: [tt('Das Theater', 'The theatre'), tt('für die Premiere', 'for opening night')], schloss: [tt('Das Schloss', 'The palace'), tt('für den Ball', 'for the ball')],
    akademie: [tt('Die Akademie', 'The academy'), tt('für den Lesesaal', 'for the reading room')], uhrmacher: [tt('Die Uhrmacherin', 'The clockmaker'), tt('für ihre Werkbank', 'for her workbench')],
    hafen: [tt('Die Hafenmeisterin', 'The harbour master'), tt('für die Mole', 'for the pier')], wirtshaus: [tt('Das Wirtshaus', 'The inn'), tt('für das Sommerfest', 'for the summer party')],
    kloster: [tt('Das Kloster', 'The monastery'), tt('für die lange Nacht', 'for the long night')], werft: [tt('Die Werft', 'The shipyard'), tt('für die Nachtschicht', 'for the night shift')],
  };
  const PAY = {
    money: n => euro(n), ideas: n => `${num(n, 0)} ${tt('Ideen', 'ideas')}`, sell: n => tt(`dauerhaft + ${Math.round(100 * n)} % Nachfrage`, `+ ${Math.round(100 * n)}% demand for good`),
    machines: n => `${n} ${n === 1 ? tt('Ziehmaschine', 'candle machine') : tt('Ziehmaschinen', 'candle machines')}`,
  };
  // Landkarte: Namen der Orte und was die besonderen können; Zeichnung 24 × 24
  const PLACES = tt(['Eichenfeld', 'Silberbach', 'Hohenlinde', 'Moosbrunn', 'Rabenstein', 'Lerchenau', 'Weidental', 'Kupferberg', 'Sonnfeld', 'Nebelsee', 'Fuchswinkel', 'Apfelrain', 'Steinbrück', 'Wiesengrund', 'Tannhöhe', 'Mühlheide', 'Glockental', 'Habichtshof', 'Rosenwerder', 'Krähenmoor', 'Goldacker', 'Brunnweiler', 'Haselhain', 'Sternwald'],
    ['Oakfield', 'Silverbrook', 'Highlinden', 'Mosswell', 'Ravenstone', 'Larkmeadow', 'Willowdale', 'Copperhill', 'Sunfield', 'Mistlake', 'Foxcorner', 'Appleridge', 'Stonebridge', 'Meadowbrook', 'Firheights', 'Millheath', 'Bellvale', 'Hawkstead', 'Rosewater', 'Crowmoor', 'Goldacre', 'Wellby', 'Hazelgrove', 'Starwood']);
  const SPOTS = {
    leuchtturm: [tt('Leuchtturm', 'Lighthouse'), tt('Neue Leitungen kosten 30 % weniger', 'New lines cost 30% less'), 'M9 21 10.5 9h3L15 21zM9.5 5h5v3h-5zM12 2v2M4 6.5h3M17 6.5h3'],
    universitaet: [tt('Universität', 'University'), tt('60 % mehr Ideen', '60% more ideas'), 'M3 9 12 4l9 5zM5 11v7M9.7 11v7M14.3 11v7M19 11v7M3 20h18'],
    theater: [tt('Theater', 'Theatre'), tt('Alle Orte bringen 35 % mehr Geld', 'All places earn 35% more'), 'M5 5c4 2 10 2 14 0v7c0 5-4 8-7 8s-7-3-7-8zM9 10h1.5M13.5 10H15M9 14.5c2 2 4 2 6 0'],
    stausee: [tt('Stausee', 'Reservoir'), tt('Liefert 60 Strom', 'Gives 60 power'), 'M3 9c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 19c3-3 6 3 9 0s6 3 9 0'],
    glashuette: [tt('Glashütte', 'Glassworks'), tt('Orte werden 60 % schneller hell', 'Places light up 60% faster'), 'M12 3a5.5 5.5 0 0 1 3 10v3H9v-3a5.5 5.5 0 0 1 3-10zM9.5 19h5M10.5 21.5h3'],
    wetterwarte: [tt('Wetterwarte', 'Weather station'), tt('Stürme reißen viel seltener Leitungen ab', 'Storms break far fewer lines'), 'M12 21V8M7 21h10M5 8h14M5 6.5v3M19 6.5v3M12 8V4l4 1.5z'],
  };
  const coins = n => tt(num(Math.ceil(n), 0) + ' €', '€' + num(Math.ceil(n), 0));      // auf der Karte geht es um große Beträge, da stören Cent
  const SIZES = { 1: tt('Dorf', 'Village'), 2: tt('Städtchen', 'Small town'), 4: tt('Stadt', 'Town') };
  const THANKS = { money: n => coins(n), ideas: n => `${num(n, 0)} ${tt('Ideen', 'ideas')}`, wind: () => tt('ein Windrad', 'a wind turbine') };
  // Sterne eines Sternbilds: Name und Wirkung
  const ORBS = {
    stern: [tt('Stern', 'Star'), tt('Schafft Platz für mehr Boten.', 'Makes room for more bearers.')],
    doppel: [tt('Doppelstern', 'Twin star'), tt('Als Nest zählt er doppelt.', 'As a nest it counts twice.')],
    riese: [tt('Riese', 'Giant'), tt('Als Linse oder Wache reicht er zwei Sterne weit. Er schafft auch doppelt so viel Platz.', 'As a lens or guard it reaches two stars far. It also makes twice as much room.')],
    pulsar: [tt('Pulsar', 'Pulsar'), tt('Sein Preis schwankt ständig. Warte den günstigen Moment ab.', 'Its price keeps changing. Wait for the right moment.')],
    nebel: [tt('Nebel', 'Nebula'), tt('Was sich darin verbirgt, siehst du erst, wenn er leuchtet.', 'You only find out what it hides once it shines.')],
  };
  const NEBULA = {
    boten: tt('Im Nebel warteten verirrte Lichtboten!', 'Lost light bearers were waiting in the nebula!'), ideen: tt('Im Nebel lagen 400 Ideen!', 'There were 400 ideas in the nebula!'),
    schild: tt('Ein Lichtschild! Der nächste Schatten prallt daran ab.', 'A shield of light! The next shadow will bounce off.'), schatten: tt('Im Nebel lauerte ein Schatten!', 'A shadow was lurking in the nebula!'),
  };
  // Aufgaben der Sterne: Name, was sie an dieser Stelle bringen, Zeichen
  const TASKS = {
    nest: [tt('Nest', 'Nest'), i => { const by = Math.round(100 * R.nestling(S, i)), n = R.beside(S, i).filter(q => S.heaven.on[q] === 1).length; return tt(`Boten + ${by} % bei ${n} ${n === 1 ? 'hellem Nachbarn' : 'hellen Nachbarn'}`, `Bearers + ${by}% with ${n} lit ${n === 1 ? 'neighbour' : 'neighbours'}`); }],
    linse: [tt('Linse', 'Lens'), i => { const n = R.reach(S, i).filter(q => S.heaven.on[q] !== 1).length, by = Math.round(100 - 100 * R.SKYWARD.lens); return n ? tt(`${n} ${n === 1 ? 'dunkler Nachbar' : 'dunkle Nachbarn'} ${by} % billiger`, `${n} dark ${n === 1 ? 'neighbour' : 'neighbours'} ${by}% cheaper`) : tt('Hier bringt sie nichts: kein dunkler Nachbar', 'No use here: no dark neighbours'); }],
    wache: [tt('Wache', 'Guard'), i => { const n = R.reach(S, i).length + 1; return tt(`Schützt ${n} Sterne vor Schatten`, `Protects ${n} stars from shadows`); }],
  };
  const SIGIL = { nest: '<path d="M0-4.4V4.4M-4.4 0H4.4"/>', linse: '<circle cx="-.8" cy="-.8" r="3.4"/><path d="M1.8 1.8 4.6 4.6"/>', wache: '<path d="M0 -4.8 4 -3.2V.4C4 3 2 4.4 0 5.2-2 4.4-4 3-4 .4V-3.2z"/>' };
  const sigil = t => `<svg class="sigil ${t}" viewBox="-7 -7 14 14" aria-hidden="true">${SIGIL[t]}</svg>`;
  // Was jedes Sternbild Neues bringt
  const DUSK = [
    tt('Jeder Stern bekommt eine Aufgabe: Ein Nest bringt mehr Boten, je mehr helle Nachbarn es hat. Eine Linse macht dunkle Nachbarn billiger.', 'Every star gets a task: a nest brings more bearers the more lit neighbours it has. A lens makes dark neighbours cheaper.'),
    tt('Neu: Schatten wachen auf und greifen nach hellen Sternen. Dafür kannst du Sterne jetzt als Wache einteilen.', 'New: shadows awaken and reach for lit stars. You can now post stars as guards against them.'),
    tt('Neu: Sternschnuppen kommen jetzt zu dritt, eine nach der anderen.', 'New: shooting stars now come in threes, one after another.'),
    tt('Zum Schluss: Finsternisse ziehen über den Himmel und löschen alles, was keine Wache schützt.', 'The finale: eclipses sweep across the sky and put out everything without a guard.'),
  ];
  // Wünsche von der Erde
  const HOPES = {
    stern: () => tt('Zünde den markierten Stern an', 'Light the marked star'), nest: w => tt(`${w.n} ${w.n === 1 ? 'Nest' : 'Nester'} am Himmel`, `${w.n} ${w.n === 1 ? 'nest' : 'nests'} in the sky`), linse: w => tt(`${w.n} ${w.n === 1 ? 'Linse' : 'Linsen'} am Himmel`, `${w.n} ${w.n === 1 ? 'lens' : 'lenses'} in the sky`),
    wache: w => tt(`${w.n} ${w.n === 1 ? 'Wache' : 'Wachen'} am Himmel`, `${w.n} ${w.n === 1 ? 'guard' : 'guards'} in the sky`), boten: w => tt(`Sammle ${num(w.n, 0)} Boten`, `Gather ${num(w.n, 0)} bearers`), schnuppe: () => tt('Fang eine Sternschnuppe', 'Catch a shooting star'),
  };
  const GIFTS = { boten: n => tt(`${num(n, 0)} Boten`, `${num(n, 0)} bearers`), ideen: n => tt(`${num(n, 0)} Ideen`, `${num(n, 0)} ideas`), schild: () => tt('ein Lichtschild', 'a shield of light') };
  // Der Ratgeber: Was als Nächstes sinnvoll ist, in Worten
  const TIPS = {
    ziehen: [tt('Zieh ein paar Kerzen', 'Make a few candles'), tt('Sie verkaufen sich von selbst und bringen Geld.', 'They sell by themselves and earn you money.')],
    maschine1: [tt('Kauf deine erste Ziehmaschine', 'Buy your first candle machine'), tt('Sie zieht Kerzen, ohne dass du tippst.', 'It makes candles without any tapping.')],
    maschine: [tt('Kauf eine weitere Ziehmaschine', 'Buy another candle machine'), tt('Mehr Maschinen, mehr Kerzen, mehr Licht.', 'More machines, more candles, more light.')],
    wachs: [tt('Kauf Wachs nach', 'Buy more wax'), tt('Ohne Wachs stehen die Maschinen still.', 'Without wax the machines stop.')],
    geschenk: [tt('Hol dir Wachs von der Imkerin', 'Get wax from the beekeeper'), tt('Du hast nichts mehr – sie schenkt dir einen Neuanfang.', 'You have run out – she gives you a fresh start.')],
    billiger: [tt('Senk den Preis', 'Lower the price'), tt('Im Lager stapeln sich Kerzen. Günstiger kaufen mehr Leute.', 'Candles are piling up. Cheaper means more buyers.')],
    teurer: [tt('Erhöh den Preis', 'Raise the price'), tt('Dir werden die Kerzen aus der Hand gerissen.', 'Your candles are selling faster than you make them.')],
    werbung: [tt('Mach Werbung', 'Advertise'), tt('Du stellst mehr Kerzen her, als die Leute kaufen.', 'You make more candles than people buy.')],
    tueftler: [tt(`Schaff ${num(R.MINDS[0])} Lichter`, `Reach ${num(R.MINDS[0])} lights`), tt('Dein Licht lockt dann die erste Tüftlerin an. Tüftler bringen Ideen, und die brauchst du für Erfindungen.', 'Your light then attracts the first tinkerer. Tinkerers bring ideas, and you need those for inventions.')],
    strom: [tt('Schaff 100.0 Lichter', 'Reach 100,000 lights'), tt('Dann ist die Welt bereit für elektrischen Strom.', 'Then the world is ready for electricity.')],
    windrad1: [tt('Bau ein Windrad', 'Build a wind turbine'), tt('Ein neues Zeitalter: Lampen brauchen Strom, und den macht der Wind.', 'A new age: lamps need power, and the wind provides it.')],
    flicken: [tt('Flick die gerissene Leitung', 'Mend the broken line'), tt('Abgeschnittene Orte werden wieder dunkel und bringen kein Geld.', 'Places that are cut off go dark again and earn nothing.')],
    windrad: [tt('Bau ein weiteres Windrad', 'Build another wind turbine'), tt('Jeder Ort braucht Strom. Reicht er nicht, geht alles langsamer.', 'Every place needs power. If there is not enough, everything slows down.')],
    sichern: [tt('Ein Sturm zieht auf: Sichere die Leitungen', 'A storm is coming: secure the lines'), tt('Oder riskier es und flick hinterher, was reißt.', 'Or take the risk and mend whatever breaks.')],
    hell: [tt('Gleich leuchtet das ganze Land', 'The whole country is almost lit'), tt('Alle Orte sind angeschlossen und werden nach und nach hell.', 'Every place is connected and lighting up bit by bit.')],
    stadt: [tt('Wähl deine Stadt', 'Choose your town'), tt('Sie bestimmt, womit du am besten vorankommst.', 'It decides what will work best for you.')],
    scheideweg: [tt('Ein Scheideweg: Du bekommst nur eine von beiden', 'A crossroads: you can only have one of the two'), tt('Denk daran, was zu deiner Stadt und deinen Kerzen passt.', 'Think about what suits your town and your candles.')],
    auftrag: [tt('Zwei Kunden warten auf Antwort', 'Two customers are waiting for an answer'), tt('Achte auf Sorte, Menge und Frist. Du kannst auch beide ablehnen.', 'Mind the kind, the number and the deadline. You may also turn both down.')],
    sorteauftrag: [tt('Zieh die Sorte für den Auftrag', 'Make the kind your order needs'), tt('Nur sie zählt für deinen Kunden. Das Wachs dafür bringt er mit.', 'Only that kind counts for your customer, who brings the wax for it.')],
    sortefein: [tt('Zieh feine Kerzen', 'Make fine candles'), tt('Sie bringen jetzt mehr Geld, und damit kaufst du Maschinen.', 'They earn more right now, and money buys machines.')],
    sorteeinfach: [tt('Zieh einfache Kerzen', 'Make plain candles'), tt('Jetzt zählt das Licht mehr als das Geld.', 'Light matters more than money now.')],
    begebenheit: [tt('Entscheide dich', 'Make your choice'), tt('Es gibt etwas Neues. Beides hilft dir, nur auf andere Weise.', 'Something has come up. Both options help, just in different ways.')],
    sternbild: [tt('Wähl das nächste Sternbild', 'Choose the next constellation'), tt('Es hilft dir in dieser Partie und bleibt für immer in deinem Sternenatlas.', 'It helps you in this game and stays in your star atlas forever.')],
    schnuppe: [tt('Eine Sternschnuppe! Schnell antippen!', 'A shooting star! Tap it quickly!'), tt('Sie bringt dir neue Lichtboten.', 'It brings you new light bearers.')],
    warten: [tt('Warte auf neue Boten', 'Wait for new bearers'), tt('Halt nach Sternschnuppen Ausschau.', 'Keep an eye out for shooting stars.')],
    finsternis: [tt('Eine Finsternis zieht auf: Schirm den Himmel ab', 'An eclipse is coming: shield the sky'), tt('Oder teil noch schnell eine Wache ein. Was ungeschützt im Streifen liegt, erlischt.', 'Or quickly post a guard. Everything unprotected inside the band goes out.')],
    umteilen: [tt('Gib einem Stern eine neue Aufgabe', 'Give a star a new task'), ''],
    schatten: [tt('Vertreib den Schatten', 'Drive the shadow away'), tt('Sonst löscht er den Stern, und du musst ihn neu anzünden.', 'Otherwise it puts out the star and you have to light it again.')],
  };
  // Sternbilder: Name, bleibender Vorteil, Punkte (0 … 100) und Linien
  const SKY = {
    biene: [tt('Die Biene', 'The Bee'), tt('150 Wachs mehr zum Start', '150 extra wax to start with'), R.FIGURES.biene[0], R.FIGURES.biene[1]],
    krone: [tt('Die Krone', 'The Crown'), tt('5 € Startgeld', '€5 to start with'), R.FIGURES.krone[0], R.FIGURES.krone[1]],
    eule: [tt('Die Eule', 'The Owl'), tt('Eine Tüftlerin ist von Anfang an da', 'One tinkerer is there from the start'), R.FIGURES.eule[0], R.FIGURES.eule[1]],
    fuchs: [tt('Der Fuchs', 'The Fox'), tt('Nachfrage + 15 %', 'Demand + 15%'), R.FIGURES.fuchs[0], R.FIGURES.fuchs[1]],
    hammer: [tt('Der Hammer', 'The Hammer'), tt('Ziehmaschinen + 10 %', 'Candle machines + 10%'), R.FIGURES.hammer[0], R.FIGURES.hammer[1]],
    muehle: [tt('Die Mühle', 'The Mill'), tt('Windräder + 15 %', 'Wind turbines + 15%'), R.FIGURES.muehle[0], R.FIGURES.muehle[1]],
    laterne: [tt('Die Laterne', 'The Lantern'), tt('Orte werden 10 % schneller hell', 'Places light up 10% faster'), R.FIGURES.laterne[0], R.FIGURES.laterne[1]],
    schwan: [tt('Der Schwan', 'The Swan'), tt('Lichtboten vermehren sich 6 % schneller', 'Light bearers multiply 6% faster'), R.FIGURES.schwan[0], R.FIGURES.schwan[1]],
    turm: [tt('Der Leuchtturm', 'The Lighthouse'), tt('Sterne kosten 23 % weniger', 'Stars cost 23% less'), R.FIGURES.turm[0], R.FIGURES.turm[1]],
    buch: [tt('Das Buch', 'The Book'), tt('Erfindungen 10 % billiger', 'Inventions 10% cheaper'), R.FIGURES.buch[0], R.FIGURES.buch[1]],
    kompass: [tt('Der Kompass', 'The Compass'), tt('Sternschnuppen bringen 50 % mehr', 'Shooting stars are worth 50% more'), R.FIGURES.kompass[0], R.FIGURES.kompass[1]],
    schiff: [tt('Das Schiff', 'The Ship'), tt('Doppelt so viele Lichtboten in der Rakete', 'Twice as many light bearers in the rocket'), R.FIGURES.schiff[0], R.FIGURES.schiff[1]],
  };
  const lines = k => SKY[k][3].split(' ').map(l => [SKY[k][2][l[0]], SKY[k][2][l[1]]]);
  const signPic = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${lines(k).map(([a, b]) => `<path d="M${a}L${b}"/>`).join('')}${SKY[k][2].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</svg>`;
  // Was ein Sternbild in dieser Partie bringt, sobald es leuchtet
  const NOW = {
    grow: n => tt(`Boten vermehren sich ${Math.round(100 * n - 100)} % schneller`, `Bearers multiply ${Math.round(100 * n - 100)}% faster`), shine: n => tt(`Sterne kosten ${Math.round(100 - 100 / n)} % weniger`, `Stars cost ${Math.round(100 - 100 / n)}% less`),
    think: n => tt(`${n}-mal so viele Ideen`, `${n} times as many ideas`), catch: n => tt(`Sternschnuppen bringen ${num(n)}-mal so viel`, `Shooting stars are worth ${num(n)} times as much`), clear: () => tt('Es kommen keine Schatten mehr', 'No more shadows appear'),
  };
  // Der Atlas überdauert alle Partien
  const atlas = () => { const a = Store.get('sternenatlas'); return Array.isArray(a) ? Object.keys(SKY).filter(k => a.includes(k)) : []; };
  // Begebenheiten: Überschrift, Lage und zwei Möglichkeiten [Knopf, Wirkung]; dazu, was bei Wagnissen herauskam
  const more = n => tt(`dauerhaft + ${n} %`, `+ ${n}% for good`);
  const NEWS = {
    haendler: w => [tt('Ein Wachshändler klopft an', 'A wax merchant knocks'), tt('Er schuldet dir noch einen Gefallen.', 'He owes you a favour.'), [tt('Wachs nehmen', 'Take wax'), `+ ${num(w.wax)} ${tt('Wachs', 'wax')}`], [tt('Geld nehmen', 'Take money'), `+ ${euro(w.money)}`]],
    fest: w => [tt('Stadtfest', 'Town festival'), tt('Die ganze Stadt ist auf den Beinen.', 'The whole town is out and about.'), [tt('Kerzen verschenken', 'Give candles away'), tt(`Halbes Lager weg, Nachfrage ${more(20)}`, `Half your stock gone, demand ${more(20)}`)], [tt('Kerzen verkaufen', 'Sell candles'), `+ ${euro(w.money)}`]],
    idee: w => [tt('Eine verrückte Idee', 'A crazy idea'), tt('Eine Tüftlerin möchte etwas Gewagtes ausprobieren.', 'A tinkerer wants to try something daring.'), [tt('Ausprobieren!', 'Try it!'), tt(`Gute Chance auf ${num(2 * w.ideas)} Ideen, sonst nichts`, `Good chance of ${num(2 * w.ideas)} ideas, otherwise nothing`)], [tt('Lieber sicher', 'Play it safe'), `+ ${num(Math.ceil(w.ideas * .7))} ${tt('Ideen', 'ideas')}`]],
    gewitter: w => [tt('Gewitter', 'Thunderstorm'), tt('Es ist stockdunkel, alle brauchen Kerzen.', 'It is pitch dark and everybody needs candles.'), [tt('Teuer verkaufen', 'Charge more'), `+ ${euro(w.money)}`], [tt('Preis lassen', 'Keep the price'), tt(`Das spricht sich herum: Nachfrage ${more(15)}`, `Word gets around: demand ${more(15)}`)]],
    lehrling: w => [tt('Ein Lehrling sucht Arbeit', 'An apprentice wants a job'), tt('Wo kann er am besten helfen?', 'Where can he help most?'), [tt('In der Werkstatt', 'In the workshop'), `+ ${w.machines} ${w.machines === 1 ? tt('Ziehmaschine', 'candle machine') : tt('Ziehmaschinen', 'candle machines')}`], [tt('Bei den Tüftlern', 'With the tinkerers'), tt(`Ideen ${more(15)}`, `Ideas ${more(15)}`)]],
    sturm: w => [tt('Steife Brise', 'A stiff breeze'), tt('Viel Wind bringt viel Strom, aber er rüttelt an den Flügeln.', 'Strong wind means lots of power, but it shakes the blades.'), [tt('Weiterlaufen lassen', 'Keep them running'), tt(`Meist + ${euro(1.8 * w.money)}, sonst gehen Windräder kaputt`, `Usually + ${euro(1.8 * w.money)}, otherwise some turbines break`)], [tt('Windräder anhalten', 'Stop the turbines'), tt(`Sicher + ${euro(w.little)}`, `A safe + ${euro(w.little)}`)]],
    fabrik: w => [tt('Eine leere Fabrik', 'An empty factory'), tt('Du darfst sie umbauen.', 'You may convert it.'), [tt('Lampen herstellen', 'Make lamps'), tt('Orte dauerhaft 15 % schneller hell', 'Places light up 15% faster for good')], [tt('Windräder bauen', 'Build turbines'), `+ ${w.wind} ${w.wind === 1 ? tt('Windrad', 'wind turbine') : tt('Windräder', 'wind turbines')}`]],
    lichterfest: w => [tt('Lichterfest', 'Festival of lights'), tt('Das Land feiert die neuen Lampen.', 'The country celebrates the new lamps.'), [tt('Alle helfen mit', 'Everyone lends a hand'), tt('Die nächste Leitung ist geschenkt', 'Your next line is free')], [tt('Eintritt nehmen', 'Sell tickets'), `+ ${euro(w.money)}`]],
    professorin: w => [tt('Eine Professorin zu Besuch', 'A professor visits'), tt('Sie ist begeistert von deinen Tüftlern.', 'She is delighted with your tinkerers.'), [tt('Sie soll bleiben', 'Ask her to stay'), tt(`Ideen ${more(25)}`, `Ideas ${more(25)}`)], [tt('Ein Vortrag genügt', 'One lecture will do'), `+ ${num(w.ideas)} ${tt('Ideen', 'ideas')}`]],
    ingenieur: () => [tt('Eine Ingenieurin hat Zeit', 'An engineer has time'), tt('Was soll sie verbessern?', 'What should she improve?'), [tt('Die Windräder', 'The turbines'), tt(`Strom ${more(20)}`, `Power ${more(20)}`)], [tt('Die Lampen', 'The lamps'), tt(`Orte schneller hell, ${more(12)}`, `Places light up faster, ${more(12)}`)]],
  };
  const OUTCOME = { ideegut: tt('Es hat geklappt!', 'It worked!'), ideeschlecht: tt('Schade, das ist verpufft.', 'Too bad, it fizzled out.'), sturmgut: tt('Der Sturm hat viel Strom gebracht!', 'The storm brought lots of power!'), sturmschlecht: tt('Ein paar Windräder sind umgeknickt.', 'A few turbines have snapped.') };
  function tipText(a) {
    if (a.id === 'stern' || a.id === 'sparen') {
      const n = R.nextStar(S), k = n.star < 0 ? 'stern' : S.heaven.kind[n.star], first = !S.heaven.on.includes(1);
      if (a.id === 'stern') return [first ? tt(`Fang mit diesem Stern an: ${ORBS[k][0]}`, `Start with this star: ${ORBS[k][0]}`) : tt(`Zünde den nächsten Stern an: ${ORBS[k][0]}`, `Light the next star: ${ORBS[k][0]}`), tt(`Hier am besten als ${TASKS[n.task][0]}: ${TASKS[n.task][1](n.star)}.`, `Best as a ${TASKS[n.task][0].toLowerCase()} here: ${TASKS[n.task][1](n.star)}.`)];
      return [tt(`Warte auf ${num(n.bots, 0)} Boten`, `Wait for ${num(n.bots, 0)} bearers`), tt('Gib nicht alle aus: Sind nur wenige übrig, dauert es lange, bis es wieder viele sind.', 'Do not spend them all: with only a few left it takes a long time until there are many again.')];
    }
    if (a.id === 'umteilen') { const q = R.nextSwap(S), t = S.heaven.task[q.star]; if (q.star >= 0) return [tt(`Teil einen Stern um: ${TASKS[t][0]} zu ${TASKS[q.task][0]}`, `This ${TASKS[t][0].toLowerCase()} would do better as a ${TASKS[q.task][0].toLowerCase()}`), TASKS[q.task][1](q.star) + '.']; return TIPS.umteilen; }
    if (a.id === 'leitung' || a.id === 'flicken') {
      const n = goalOf(R.nextRoad(S)), p = S.map.places[n];
      if (a.id === 'leitung') return [tt(`Leg eine Leitung nach ${PLACES[p.name]}`, `Lay a line to ${PLACES[p.name]}`), p.spot ? `${SPOTS[p.spot][0]}: ${SPOTS[p.spot][1]}.` : tt('Oder such dir auf der Karte einen anderen Ort aus.', 'Or pick another place on the map.')];
    }
    if (a.id === 'scheideweg' && S.phase === 2) return [TIPS.scheideweg[0], tt('Denk an Stürme, Strom und daran, wie viel noch zu bauen ist.', 'Think about storms, power and how much is left to build.')];
    if (TIPS[a.id]) return TIPS[a.id];
    const [name, does] = NAMES[a.target] || [tt('Weiter so', 'Keep going'), ''];
    if (a.id === 'erfinden') return [tt(`Erfindung bereit: ${name}`, `Invention ready: ${name}`), does];
    const have = num(a.have, 0), want = num(a.want, 0), up = S.phase === 1 && R.nextMind(S);
    return [tt(`Bald möglich: ${name}`, `Coming up: ${name}`), tt(`Deine Tüftler sammeln die Ideen dafür von allein: ${have} von ${want}.`, `Your tinkerers collect the ideas for it by themselves: ${have} of ${want}.`) + (up ? tt(' Mehr Lichter locken weitere an.', ' More lights attract more of them.') : '')];
  }
  const per = n => n * R.LEVELS[S.level].speed;        // je echte Sekunde: In der kurzen Fassung läuft alles schneller
  let gust = false, dim = false;                // Sturm im Anzug, Schatten da? Der Klang kommt nur beim ersten Mal
  let S, api, box, cv, el = {}, timer = 0, last = 0, shown = '', dots = -1, tip = null, tipAt = 0, seen = null, known = -1, news = null, sky = null, album = '', lit = 0, asked = '', sel = -1, guess = -1, land = {};

  // Zahlen: bis eine Million ausgeschrieben, darüber gekürzt
  function num(n, digits = n < 10 ? 1 : 0, short = 2) {
    const units = tt([[1e12, ' Bio.'], [1e9, ' Mrd.'], [1e6, ' Mio.']], [[1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million']]);
    const f = (v, d) => v.toLocaleString(LANG, { maximumFractionDigits: d });
    const u = units.find(([v]) => n >= v);
    return u ? f(n / u[0], short) + u[1] : f(digits ? Math.floor(n * 10) / 10 : Math.floor(n), digits);
  }
  const time = sec => (sec < 90 ? tt(`${Math.max(1, Math.round(sec))} Sekunden`, `${Math.max(1, Math.round(sec))} seconds`) : sec < 5400 ? tt(`${Math.round(sec / 60)} Minuten`, `${Math.round(sec / 60)} minutes`) : tt('sehr lange', 'a very long time'));
  const euro = n => { const v = n >= 1000 ? num(n, 0) : n.toLocaleString(LANG, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return tt(v + ' €', '€' + v); };

  function start(stage, a, state) {
    stop();
    S = state; api = a; shown = ''; dots = -1; tip = null; seen = null; known = -1; lit = S.full;
    box = document.createElement('div');
    box.className = 'li';
    stage.replaceChildren(box);
    build();
    last = Date.now();
    const away = S.status === 'laeuft' && S.at ? Math.min(AWAY_MAX, (last - S.at) / 1000) : 0;
    if (away > 5) {
      const before = S.phase === 3 ? S.stars : S.total;
      R.tick(S, away);
      const more = (S.phase === 3 ? S.stars : S.total) - before;
      if (more >= 1) api.toast(tt(`Während du weg warst, kamen ${num(more, 0)} Lichter dazu.`, `While you were away, ${num(more, 0)} lights were added.`));
    }
    S.at = last;
    update();
    timer = setInterval(run, 200);
  }
  function stop() { clearInterval(timer); timer = 0; }
  function run() {
    const now = Date.now(), dt = Math.max(0, Math.min(AWAY_MAX, (now - last) / 1000));
    last = S.at = now;
    if (S.status !== 'laeuft') return;
    R.tick(S, dt);
    update();
    finish();
  }
  // Fertige Sternbilder gleich in den Atlas eintragen – sie bleiben, auch wenn die Partie abgebrochen wird
  function collect() {
    const have = atlas(), fresh = R.finished(S).filter(k => !have.includes(k));
    if (fresh.length && !api.show) Store.set('sternenatlas', [...have, ...fresh]);
    if (S.full > lit) {
      const k = S.signs[S.full - 1];
      lit = S.full;
      if (S.status !== 'gewonnen') { api.sound('ziel'); api.toast(tt(`${SKY[k][0]} leuchtet! ${NOW[R.SIGNS[k].now[0]](R.SIGNS[k].now[1])}.`, `${SKY[k][0]} is shining! ${NOW[R.SIGNS[k].now[0]](R.SIGNS[k].now[1])}.`)); }
      api.save();
    }
  }
  function finish() {
    if (S.status !== 'gewonnen') return;
    stop(); box.querySelector('.tip').hidden = true;      // es gibt keinen nächsten Schritt mehr
    const n = atlas().length;
    api.won(tt(`Der ganze Himmel leuchtet · Sternenatlas ${n} von 12${n < 12 ? ': hilft dir in der nächsten Partie' : ', vollständig!'}`, `The whole sky is shining · star atlas ${n} of 12${n < 12 ? ': it helps you in the next game' : ', complete!'}`));
    // Zum Schluss ein Feuerwerk aus Licht über dem fertigen Himmel
    Feier.run(() => Feier.works(box.querySelector('.hero'), ['#ffd98a', '#fff4cf', '#ffb35c', '#a9c8ff'], 22, { count: 55, speed: 190, gravity: 90, size: 2.2, life: 1.5 }));
  }
  // Jeder Handgriff: ausführen, Partie als begonnen melden, sofort anzeigen
  function act(fn, sound = 'klick') {
    const fresh = S.status === 'neu', phase = S.phase;
    if (!fn()) return;
    tipAt = 0;                                  // nach einem Handgriff kommt der nächste Hinweis sofort
    if (fresh && S.status === 'laeuft') { last = S.at = Date.now(); api.started(); }
    api.sound(sound);
    if (S.phase !== phase) { build(); $('stage').scrollTop = 0; api.toast(S.phase === 2 ? tt('Abschnitt 2: Es gibt Strom! Jetzt soll das ganze Land leuchten.', 'Stage 2: electricity! Now light up the whole country.') : tt('Abschnitt 3: Auf in den Himmel! Zünde alle Sterne an.', 'Stage 3: off into the sky! Light all the stars.')); }
    update(); api.save();
    finish();
  }

  // ---------------------------------------------------------------- Tafeln
  const shop = what => `<div class="buy" data-show="${what}"><button data-buy="${what}"><b>${BUY[what][0]} <i data-v="n-${what}"></i></b><small data-v="i-${what}"></small><span data-v="c-${what}"></span></button>${what === 'ads' ? '' : `<button class="more" data-bulk="${what}" data-show="ten"></button>`}</div>`;
  // Die Kette, um die sich alles dreht: Wert und Zu- oder Abfluss, mit Pfeilen dazwischen
  const chain = list => `<div class="chain">${list.map(([id, name]) => `<div><span>${name}</span><b data-v="${id}"></b><small data-v="${id}-r"></small></div>`).join('<i aria-hidden="true">→</i>')}</div>`;
  const METEOR = `<button class="meteor" hidden aria-label="${tt('Sternschnuppe fangen', 'Catch the shooting star')}"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 10 34 34" /><path d="M14 6 38 32"/><path class="s" d="m42 26 3.6 8.2 8.9.9-6.7 5.9 2 8.7L42 45.1l-7.8 4.6 2-8.7-6.7-5.9 8.9-.9z"/></svg></button>`;
  function build() {
    const head = `<div class="hero"><canvas aria-hidden="true"></canvas><div><strong data-v="main"></strong><small data-v="sub"></small></div><progress max="1" data-v="goal" aria-label="${tt('Fortschritt in diesem Abschnitt', 'Progress in this stage')}"></progress>${S.phase < 3 ? METEOR : ''}</div>
      <button class="tip"><em>${tt('Nächster Schritt', 'Next step')}</em><b data-v="tip"></b><small data-v="tip-why"></small><progress max="1" data-v="tip-p" aria-hidden="true"></progress></button><section class="event ask" hidden></section><section class="job" hidden></section><section class="event" data-news hidden></section>`;
    // Woher Erfindungen kommen: Licht lockt Tüftler an, Tüftler denken sich Ideen aus, Ideen bezahlen Erfindungen
    const ideas = `<section class="ideas" data-show="ideas"><h3>${tt('Tüftler und Erfindungen', 'Tinkerers and inventions')}</h3>
      <p>${tt('Dein Licht lockt <b>Tüftler</b> an. Sie denken sich <b>Ideen</b> aus, und damit bezahlst du <b>Erfindungen</b>, die alles schneller machen.', 'Your light attracts <b>tinkerers</b>. They come up with <b>ideas</b>, and you spend those on <b>inventions</b> that speed everything up.')}</p>
      <div class="crew" aria-hidden="true">${R.MINDS.map(() => '<svg viewBox="0 0 24 30"><path class="bulb" d="M12 0a4.6 4.6 0 0 1 2.6 8.4V10H9.4V8.4A4.6 4.6 0 0 1 12 0z"/><circle cx="12" cy="16" r="4.2"/><path d="M4 30c0-5.6 3.4-8.6 8-8.6s8 3 8 8.6z"/></svg>').join('')}</div><p class="next" data-v="crew"></p>
      ${chain([['lights', tt('Lichter', 'Lights')], ['crewn', tt('Tüftler', 'Tinkerers')], ['ideas', tt('Ideen', 'Ideas')]])}<div class="list"></div></section>`;
    const body = {
      1: chain([['wax', tt('Wachs', 'Wax')], ['stock', tt('Kerzen', 'Candles')], ['money', tt('Geld', 'Money')]]) + `<div class="cards">
        <section><h3>${tt('Werkstatt', 'Workshop')}</h3><button class="primary" data-do="pull">${tt('Kerze ziehen', 'Make a candle')}</button>
          <div class="kinds" data-show="kind">${['einfach', 'fein'].map(k => `<button data-kind="${k}"><b>${KINDS[k][0]}</b><small>${KINDS[k][1]}</small><span data-v="k-${k}"></span><span data-v="m-${k}"></span></button>`).join('')}</div>
          ${shop('machine')}<div class="buy" data-show="wax"><button data-do="wax"><b data-v="waxname"></b><small data-v="waxnote"></small><span data-v="waxcost"></span></button></div></section>
        <section data-show="price"><h3 data-v="where"></h3><p data-v="where-why"></p><p class="mood" data-v="mood"></p>
          <div class="price"><span>${tt('Preis je Kerze', 'Price per candle')}</span><button data-do="less" aria-label="${tt('Preis senken', 'Lower the price')}">−</button><b data-v="price"></b><button data-do="more" aria-label="${tt('Preis erhöhen', 'Raise the price')}">+</button></div>${shop('ads')}</section>`,
      2: chain([['power', tt('Strom', 'Power')], ['lamps', tt('Lampen', 'Lamps')], ['money', tt('Geld', 'Money')]]) + `<div class="field"><section class="land">${S.phase === 2 ? chart() : ''}
          <div class="calls"><button data-do="wish"></button><button data-do="guard"></button></div></section>
        <div class="side"><section class="spot"></section><section><h3>${tt('Strom', 'Power')}</h3><p class="mood" data-v="mood"></p>${shop('wind')}</section></div></div><div class="cards">`,
      3: chain([['bots', tt('Lichtboten', 'Light bearers')], ['room', tt('Platz', 'Room')], ['srate', tt('Sterne', 'Stars')]]) + `<section class="offer" hidden></section><div class="field work"><section class="land"><div class="heaven"></div>${METEOR}
          <div class="calls"><button data-do="hope"></button><button data-do="shade"></button></div></section>
        <div class="side"><section class="spot"></section><section><h3>${tt('Deine Lichtboten', 'Your light bearers')}</h3><p class="mood" data-v="mood"></p></section></div></div><div class="cards">`,
    }[S.phase];
    box.innerHTML = head + body + ideas + '<details class="atlas" hidden></details></div>';
    box.classList.toggle('sky', S.phase === 3); box.classList.toggle('night', S.phase === 2);
    land = {}; sel = guess = -1;
    box.querySelectorAll('[data-place]').forEach(g => { const go = () => { sel = +g.dataset.place; api.sound('notiz'); update(); }; g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }; });
    cv = box.querySelector('canvas');
    el = {};
    box.querySelectorAll('[data-v]').forEach(e => { el[e.dataset.v] = e; });
    const on = (name, fn, sound) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.onclick = () => act(fn, sound); };
    on('pull', () => R.pull(S) && plus(), 'wachs'); on('wax', () => R.buyWax(S), 'schieben');
    hold('less', () => R.setPrice(S, S.price - 1)); hold('more', () => R.setPrice(S, S.price + 1));
    box.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => act(() => R.buy(S, b.dataset.buy), b.dataset.buy === 'ads' ? 'ablegen' : 'maschine'); });
    box.querySelectorAll('[data-bulk]').forEach(b => { b.onclick = () => act(() => R.buy(S, b.dataset.bulk, +b.dataset.n), b.dataset.bulk === 'ads' ? 'ablegen' : 'maschine'); });      // genau so viele, wie auf dem Knopf stehen
    box.querySelectorAll('[data-kind]').forEach(b => { b.onclick = () => act(() => R.setKind(S, b.dataset.kind), 'schieben'); });
    on('guard', () => R.guard(S), 'ablegen');
    if (S.phase === 2) box.querySelector('[data-do=wish]').onclick = () => { if (S.map.wish) { sel = S.map.wish.place; update(); } };
    box.querySelector('.tip').onclick = guide;
    box.querySelector('.meteor').onclick = shoot;
    if (S.phase === 3) box.querySelector('[data-do=hope]').onclick = () => { const w = S.heaven && S.heaven.wish; if (w && w.what === 'stern') { sel = w.n; update(); } };
    on('shade', () => { const shield = S.heaven.shield, front = S.heaven.front; const ok = R.repel(S); if (ok) api.toast(front ? tt('Die Finsternis zieht vorüber, kein Stern erlischt.', 'The eclipse passes and no star goes out.') : shield ? tt('Der Schild hat den Schatten abgewehrt.', 'The shield fended off the shadow.') : tt('Der Schatten ist vertrieben.', 'The shadow has been driven away.')); return ok; }, 'fund');
    shown = ''; dots = -1; tip = null; seen = null; news = sky = null; album = asked = '';
    resize();
  }
  // Preisknöpfe: gedrückt halten ändert weiter
  function hold(name, fn) {
    const b = box.querySelector(`[data-do=${name}]`);
    if (!b) return;
    let wait = 0, held = false;
    const stop = () => { clearTimeout(wait); wait = 0; };
    const again = ms => { wait = setTimeout(() => { if (!b.isConnected || b.disabled) return; held = true; act(fn, 'notiz'); again(90); }, ms); };
    b.onpointerdown = () => { held = false; stop(); again(450); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    b.onclick = () => { stop(); if (!held) act(fn); held = false; };
  }
  // Kleine Rückmeldung beim Ziehen von Hand
  function plus() {
    const b = box.querySelector('[data-do=pull]'), s = document.createElement('span');
    s.className = 'plus'; s.textContent = '+1'; s.style.left = 25 + Math.random() * 50 + '%';
    b.append(s); setTimeout(() => s.remove(), 700);
    return true;
  }
  const targetOf = a => a && a.target && box.querySelector(a.target === 'event' ? '[data-news]' : a.target === 'town' || a.target === 'job' ? '.ask' : a.target === 'fork' ? '.fork' : a.target === 'road' ? `[data-place="${goalOf(R.nextRoad(S))}"]` : a.target === 'guard' ? '[data-do=guard]' : a.target === 'star' ? `[data-star="${R.nextStar(S).star}"]` : a.target === 'task' ? `[data-star="${R.nextSwap(S).star}"]` : a.target === 'shade' ? '[data-do=shade]' : R.KINDS[a.target] ? `[data-kind=${a.target}]` : a.target === 'sign' ? '.offer' : a.target === 'meteor' ? '.meteor' : a.target === 'pull' || a.target === 'wax' || a.target === 'less' || a.target === 'more' ? `[data-do=${a.target}]` : R.SHOP[a.target] ? `[data-buy=${a.target}]` : `[data-k=${a.target}]`);
  // Auf den Hinweis tippen führt zum passenden Knopf
  function shoot() { if (R.falling(S)) { const n = num(R.room(S) * R.catchGain(S), 0); act(() => R.catchStar(S), 'fund'); api.toast(tt(`Gefangen! ${n} neue Lichtboten.`, `Caught it! ${n} new light bearers.`)); } }
  function guide() {
    if (tip.id === 'schnuppe') return shoot();           // die wartet nicht
    if (tip.target === 'star') { sel = R.nextStar(S).star; update(); }
    if (tip.target === 'task' && R.nextSwap(S).star >= 0) { sel = R.nextSwap(S).star; update(); }
    if (tip.target === 'road') { sel = goalOf(R.nextRoad(S)); update(); }
    const t = targetOf(tip) || (tip.id === 'tueftler' ? box.querySelector('.ideas') : null);
    if (!t) return;
    t.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    t.classList.remove('look'); void t.offsetWidth; t.classList.add('look');
    if (!t.disabled) t.focus({ preventScroll: true });
  }
  // Was mit den Kerzen, dem Strom oder den Boten gerade los ist, in einem Satz
  function mood() {
    if (S.phase === 1) {
      const make = R.makeRate(S), want = R.demand(S), rates = tt(`Gewünscht ${num(per(want))}, gezogen ${num(per(make))} je Sekunde.`, `Wanted ${num(per(want))}, made ${num(per(make))} per second.`);
      if (R.has(S, 'verkauf')) return [rates + ' ' + (S.price >= 200 && want > make * 1.1 ? tt('Teurer geht es nicht: Jetzt helfen Maschinen mehr als Werbung.', 'The price cannot go any higher: machines now help more than advertising.') : want < make * .95 && S.stock > make * 5 ? tt('Mehr Werbung würde helfen.', 'More advertising would help.') : tt('Die Verkäuferin macht den Preis.', 'The shopkeeper sets the price.')), want < make * .95 ? 'bad' : 'good'];
      if (want < make && S.stock > make * 6) return [rates + ' ' + tt('Es stapeln sich Kerzen: Preis senken.', 'Candles are piling up: lower the price.'), 'bad'];
      if (want > make * 1.4 && S.stock < 1 + make) return [rates + ' ' + tt('Alles sofort weg: Preis erhöhen.', 'Everything sells at once: raise the price.'), 'bad'];
      return [rates + ' ' + tt('Der Preis passt.', 'The price is right.'), 'good'];
    }
    if (S.phase === 2) {
      if (S.lit >= R.LAND) return [tt('Das ganze Land leuchtet. Jetzt fehlt nur noch die Rakete.', 'The whole country is lit. All you need now is the rocket.'), 'good'];
      if (!S.wind) return [tt('Ohne Strom bleibt es dunkel.', 'Without power it stays dark.'), 'bad'];
      const part = Math.floor(100 * R.supply(S));
      return part < 100 ? [tt(`Zu wenig Strom: Alles läuft nur mit ${part} %.`, `Not enough power: everything runs at only ${part}%.`), 'bad'] : [tt('Genug Strom für alle Orte am Netz.', 'Enough power for every place on the grid.'), 'good'];
    }
    if (!S.heaven) return ['', ''];
    const part = Math.round(100 * Math.min(1, S.bots / R.room(S))), state = tt(`Die Rakete ist zu ${part} % besetzt. `, `The rocket is ${part}% full. `);
    return part > 82 ? [state + tt('Jetzt kommen kaum noch neue dazu: Zünde einen Stern an, das schafft Platz.', 'Hardly any new ones arrive now: light a star to make room.'), 'bad'] : part < 15 ? [state + tt('Zu wenige, um schnell mehr zu werden. Lass sie erst wachsen.', 'Too few to multiply quickly. Let them grow first.'), 'bad'] : [state + tt('So vermehren sie sich am besten.', 'This is when they multiply best.'), 'good'];
  }
  // Werkstatt: Stadt wählen, Auftrag annehmen; darunter der laufende Auftrag mit Fortschritt und Frist
  function choices() {
    const ask = box.querySelector('.ask'), now = S.towns.join() + '|' + S.jobs.map(j => j.who + j.need).join() + S.phase;
    if (now !== asked) {
      asked = now; ask.hidden = !S.towns.length && !S.jobs.length;
      if (S.towns.length) {
        ask.innerHTML = `<h3>${tt('Wo eröffnest du deinen Laden?', 'Where will you open your shop?')}</h3><p>${tt('Die Stadt bleibt bis zum Ende der Werkstatt. Sie macht manches leichter.', 'The town stays until the end of the workshop stage. It makes some things easier.')}</p><div class="two">${S.towns.map(k => `<button data-town="${k}"><b>${TOWNS[k][0]}</b><small>${TOWNS[k][1]}</small></button>`).join('')}</div>`;
        ask.querySelectorAll('button').forEach(b => { b.onclick = () => act(() => R.settle(S, b.dataset.town), 'ablegen'); });
      } else if (S.jobs.length) {
        const card = (j, n) => {
          const kind = R.JOBS[j.who][0], sec = j.time / R.LEVELS[S.level].speed, tight = j.pay > 1;
          return `<button data-job="${n}"><b>${JOBS[j.who][0]}</b><small>${tt(`${num(j.need, 0)} ${kind === 'fein' ? 'feine' : 'einfache'} Kerzen ${JOBS[j.who][1]}, in ${Math.round(sec)} Sekunden`, `${num(j.need, 0)} ${kind === 'fein' ? 'fine' : 'plain'} candles ${JOBS[j.who][1]}, in ${Math.round(sec)} seconds`)}</small><em>${tight ? tt('Eilig! ', 'Urgent! ') : ''}${PAY[R.JOBS[j.who][1]](R.reward(S, j.who, j.pay))}</em></button>`;
        };
        ask.innerHTML = `<h3>${tt('Zwei Aufträge. Welchen nimmst du an?', 'Two orders. Which one will you take?')}</h3><div class="two">${S.jobs.map(card).join('')}</div><button data-job="9">${tt('Keinen von beiden', 'Neither')}</button>`;
        ask.querySelectorAll('button').forEach(b => { b.onclick = () => act(() => R.accept(S, +b.dataset.job), 'ablegen'); });
      }
      if (!ask.hidden) { api.sound('klopfen'); ask.classList.remove('fresh'); void ask.offsetWidth; ask.classList.add('fresh'); }
    }
    const j = S.job, el2 = box.querySelector('.job');
    el2.hidden = !j;
    if (j) {
      const kind = R.JOBS[j.who][0], left = Math.max(0, (j.until - S.clock) / R.LEVELS[S.level].speed), html = `<b>${JOBS[j.who][0]}</b><span>${num(j.got, 0)} / ${num(j.need, 0)} ${kind === 'fein' ? tt('feine Kerzen', 'fine candles') : tt('einfache Kerzen', 'plain candles')}</span><span class="${left < 10 ? 'late' : ''}">${tt(`noch ${Math.ceil(left)} s`, `${Math.ceil(left)} s left`)}</span>`;
      if (!el2.firstChild) el2.innerHTML = '<div></div><progress max="1" aria-hidden="true"></progress><small></small>';
      if (el2.firstChild.innerHTML !== html) el2.firstChild.innerHTML = html;
      el2.children[1].value = j.got / j.need;
      const note = kind === S.kind ? tt('Alles, was du ziehst, geht jetzt an den Kunden.', 'Everything you make now goes to the customer.') : tt('Du ziehst gerade die andere Sorte.', 'You are making the other kind right now.');
      if (el2.children[2].textContent !== note) el2.children[2].textContent = note;
      el2.classList.toggle('off', kind !== S.kind);
    }
    if (S.news) {
      const n = S.news; S.news = null;
      if ('storm' in n) {
        api.sound('sturm'); if (n.storm) api.sound('falsch');
        api.toast(n.storm ? tt(`Der Sturm hat ${n.storm === 1 ? 'eine Leitung' : n.storm + ' Leitungen'} abgerissen!`, `The storm tore down ${n.storm === 1 ? 'a line' : n.storm + ' lines'}!`) : n.safe ? tt('Der Sturm ist vorbei. Alle Leitungen haben gehalten.', 'The storm has passed. All the lines held.') : tt('Der Sturm ist vorbei. Glück gehabt!', 'The storm has passed. That was lucky!'));
        return;
      }
      if ('nebula' in n) { api.toast(NEBULA[n.nebula]); return; }
      if ('hope' in n) { api.sound('muenzen'); api.toast(tt(`Wunsch erfüllt! Dank: ${GIFTS[n.hope](n.n)}.`, `Wish granted! Reward: ${GIFTS[n.hope](n.n)}.`)); return; }
      if ('eclipse' in n) { if (n.eclipse) api.sound('falsch'); api.toast(n.eclipse ? tt(`Die Finsternis hat ${n.eclipse === 1 ? 'einen Stern' : n.eclipse + ' Sterne'} gelöscht.`, `The eclipse has put out ${n.eclipse === 1 ? 'a star' : n.eclipse + ' stars'}.`) : tt('Die Finsternis ist vorüber. Alle Sterne leuchten noch.', 'The eclipse has passed. All the stars are still shining.')); return; }
      if ('faded' in n) { api.sound('falsch'); api.toast(tt('Der Schatten hat einen Stern gelöscht.', 'The shadow has put out a star.')); return; }
      if ('wish' in n) {
        const who = PLACES[S.map.places[n.wish].name];
        api.sound(n.done ? 'muenzen' : 'falsch');
        api.toast(n.done ? tt(`${who} dankt dir: ${THANKS[n.what](n.n)}.`, `${who} says thank you: ${THANKS[n.what](n.n)}.`) : tt(`${who} hat zu lange gewartet. Anschließen kannst du den Ort trotzdem.`, `${who} waited too long. You can still connect it.`));
        return;
      }
      api.sound(n.done ? 'muenzen' : 'falsch');
      api.toast(n.done ? tt(`Auftrag erfüllt! ${JOBS[n.who][0]} bedankt sich: ${PAY[n.what](n.n)}.`, `Order filled! ${JOBS[n.who][0]} says thank you: ${PAY[n.what](n.n)}.`) : tt('Die Frist ist um. Bezahlt wird, was du geliefert hast.', 'Time is up. You are paid for what you delivered.'));
    }
  }
  // ---------------------------------------------------------------- Landkarte
  const goalOf = k => { if (k < 0) return S.map.home; const on = R.linked(S), r = S.map.roads[k]; return on.has(r[0]) && !on.has(r[1]) ? r[1] : r[0]; };
  // Einmal zeichnen; danach ändert chartUpdate nur Klassen und Helligkeit
  function chart() {
    const { w, h } = R.MAP, M = S.map;
    let o = `<defs><radialGradient id="k-glow"><stop offset="0" stop-color="#ffdf8a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc55c" stop-opacity=".5"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h + 8}" fill="#131a3d"/>`;
    for (let i = 0; i < 16; i++) o += `<path d="M${(rnd(i, 21) * w).toFixed(0)} ${(rnd(i, 22) * h + 8).toFixed(0)}q14-${(9 + rnd(i, 23) * 10).toFixed(0)} 28 0" fill="none" stroke="#25306a" stroke-width="2" stroke-linecap="round"/>`;
    o += '<g class="glows">' + M.places.map(p => `<circle cx="${p.x}" cy="${p.y}" r="${20 + 7 * p.size}" fill="url(#k-glow)" opacity="0"/>`).join('') + '</g>';
    o += '<g class="lines">' + M.roads.map(r => { const [a, b] = [M.places[r[0]], M.places[r[1]]]; return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`; }).join('') + '</g>';
    o += `<g class="gale" visibility="hidden"><rect y="0" width="${R.STORM.wide}" height="${h + 8}"/>${[0, 1, 2].map(k => `<path d="M${8 + k * 26} ${22 + k * 70}h${R.STORM.wide * .42}q9-1 7-9t-10-2"/>`).join('')}</g>`;
    o += M.places.map((p, i) => {
      const s = p.size, house = (x, z) => `<path d="M${x - z} ${-z * .1}L${x} ${-z}L${x + z} ${-z * .1}V${z * .9}H${x - z}z"/>`;
      const body = p.spot ? `<g class="icon" transform="translate(-12 -13) scale(1)"><path d="${SPOTS[p.spot][2]}"/></g>` : `<g class="town">${s > 3 ? house(-9, 5) + house(9, 5) + house(0, 8) : s > 1 ? house(-5, 5) + house(5, 6) : house(0, 6)}</g>`;
      return `<g data-place="${i}" role="button" tabindex="0" transform="translate(${p.x} ${p.y})"><circle class="hit" r="23"/><circle class="ring" r="17"/>${body}<text x="${p.x < 36 ? 36 - p.x : p.x > w - 36 ? w - 36 - p.x : 0}" y="${p.y > h - 24 ? -17 : 23}">${esc(PLACES[p.name])}</text><g class="mark" transform="translate(13 -15)"><circle r="7.5"/><text y="4">!</text></g></g>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${w} ${h + 8}" aria-label="${tt('Landkarte', 'Map of the country')}">${o}</svg>`;
  }
  function chartUpdate() {
    const M = S.map, svg = box.querySelector('.chart'), on = R.linked(S), put = (key, el2, name, v) => { if (land[key] !== v) { land[key] = v; el2.setAttribute(name, v); } }, speed = R.LEVELS[S.level].speed;
    const next = R.nextRoad(S);
    // Ohne eigene Auswahl zeigt die Tafel den Vorschlag; der bleibt stehen, bis er erledigt ist – sonst tippte man daneben
    if (guess < 0 || on.has(guess) || (next >= 0 && M.roads[next][2] === 2)) guess = next < 0 ? -1 : goalOf(next);
    const at = sel >= 0 ? sel : guess >= 0 ? guess : M.home;
    const glows = svg.querySelector('.glows').children, paths = svg.querySelector('.lines').children;
    M.places.forEach((p, i) => {
      const g = svg.querySelector(`[data-place="${i}"]`), cut = p.lit > .02 && !on.has(i), wish = M.wish && M.wish.place === i;
      put('g' + i, glows[i], 'opacity', p.lit.toFixed(2));
      put('p' + i, g, 'class', [p.lit > .5 ? 'lit' : '', on.has(i) ? 'on' : '', i === at ? 'sel' : '', cut ? 'cut' : '', wish ? 'wish' : ''].filter(Boolean).join(' ') + (g.classList.contains('want') ? ' want' : ''));
      const state = !on.has(i) ? cut ? tt('abgeschnitten', 'cut off') : tt('dunkel', 'dark') : p.lit > .99 ? tt('hell', 'lit') : tt('wird hell', 'lighting up');
      put('a' + i, g, 'aria-label', `${PLACES[p.name]}, ${p.spot ? SPOTS[p.spot][0] : SIZES[p.size]}, ${state}`);
    });
    M.roads.forEach((r, k) => { put('r' + k, paths[k], 'class', r[2] === 1 ? 'built' + (R.inStorm(S, r) && !M.safe ? ' risk' : '') : r[2] === 2 ? 'broken' : R.canWire(S, k) ? 'open' : 'far'); });
    const gale = svg.querySelector('.gale'); put('gale', gale, 'visibility', M.zone >= 0 ? 'visible' : 'hidden'); if (M.zone >= 0) put('zone', gale, 'transform', `translate(${M.zone - R.STORM.wide / 2} 0)`);
    // Bitte und Sturm: feste Plätze unter der Karte, damit nichts springt
    const say = (name, html, off, cls = '') => { const b = box.querySelector(`[data-do=${name}]`); if (land['h' + name] !== html) { land['h' + name] = html; b.innerHTML = html; } b.disabled = off; b.className = cls; return b; };
    const w = M.wish, left = w ? Math.max(0, Math.ceil((w.until - S.clock) / speed)) : 0;
    say('wish', w ? `<b>${tt(`${PLACES[M.places[w.place].name]} ${w.two ? 'möchte eine zweite Leitung' : 'bittet um Licht'}`, `${PLACES[M.places[w.place].name]} ${w.two ? 'wants a second line' : 'asks for light'}`)}</b><small>${tt(`noch ${left} s · Dank: ${THANKS[w.pay](R.thanks(S, w))}`, `${left} s left · reward: ${THANKS[w.pay](R.thanks(S, w))}`)}</small>` : `<small>${tt('Gerade bittet niemand um Licht.', 'Nobody is asking for light right now.')}</small>`, !w, w ? 'go' : '');
    if ((M.zone >= 0) !== gust) { gust = M.zone >= 0; if (gust) api.sound('wind'); }
    const zone = M.zone >= 0, risk = zone ? R.atRisk(S).length : 0, soon = zone ? Math.max(0, Math.ceil((M.storm - S.clock) / speed)) : 0;
    say('guard', R.has(S, 'netz') ? `<small>${tt('Erdkabel: Stürme sind dir egal.', 'Underground cables: storms no longer matter.')}</small>` : !zone ? `<small>${tt('Ruhiges Wetter.', 'Calm weather.')}</small>` : M.safe ? `<b>${tt('Gesichert', 'Secured')}</b><small>${tt(`Sturm in ${soon} s`, `Storm in ${soon} s`)}</small>`
      : `<b>${tt(`Sturm in ${soon} s!`, `Storm in ${soon} s!`)}</b><small>${risk ? tt(`${risk} ${risk === 1 ? 'Leitung' : 'Leitungen'} sichern: ${coins(R.guardCost(S))}`, `Secure ${risk} ${risk === 1 ? 'line' : 'lines'}: ${coins(R.guardCost(S))}`) : tt('Hier liegt keine Leitung.', 'No lines there.')}</small>`, !zone || !R.canGuard(S) || S.money < R.guardCost(S), zone && !M.safe && risk ? 'go bad' : '');
    spot(at, on);
  }
  // Tafel zum gewählten Ort: was er kann und welche Leitungen man dort legen oder flicken kann
  function spot(i, on) {
    const M = S.map, p = M.places[i], el2 = box.querySelector('.spot'), other = r => (r[0] === i ? r[1] : r[0]);
    const list = M.roads.map((r, k) => k).filter(k => M.roads[k].slice(0, 2).includes(i) && R.canWire(S, k)).sort((a, b) => (M.roads[b][2] - M.roads[a][2]) || R.roadCost(S, a) - R.roadCost(S, b));
    const key = [i, list.map(k => k + '.' + M.roads[k][2] + on.has(other(M.roads[k]))).join(), on.has(i), p.lit > .99, p.lit > .02].join('|');
    if (land.spot !== key) {
      land.spot = key;
      const state = i === M.home ? tt('Hier hat alles angefangen.', 'This is where it all began.') : !on.has(i) ? p.lit > .02 ? tt('Abgeschnitten! Hier wird es wieder dunkel.', 'Cut off! It is going dark here again.') : tt('Noch dunkel.', 'Still dark.') : p.lit > .99 ? tt('Hell erleuchtet.', 'Brightly lit.') : tt('Wird gerade hell.', 'Lighting up.');
      const text = k => { const r = M.roads[k], to = PLACES[M.places[other(r)].name]; return r[2] === 2 ? tt(`Leitung nach ${to} flicken`, `Mend the line to ${to}`) : on.has(i) && on.has(other(r)) ? tt(`Zweiter Weg nach ${to}`, `Second route to ${to}`) : on.has(i) ? tt(`Leitung nach ${to}`, `Line to ${to}`) : tt(`Leitung von ${to}`, `Line from ${to}`); };
      el2.innerHTML = `<h3>${esc(PLACES[p.name])} <small>${p.spot ? SPOTS[p.spot][0] : SIZES[p.size]}</small></h3><p>${p.spot ? SPOTS[p.spot][1] + '. ' : ''}${state}</p><div class="list">${list.map(k => `<button data-road="${k}"><b>${text(k)}</b>${on.has(i) && on.has(other(M.roads[k])) && !M.roads[k][2] ? `<small>${tt('schützt, falls ein Sturm die andere abreißt', 'a safeguard in case a storm tears down the other')}</small>` : ''}<span></span></button>`).join('') || (on.has(i) ? '' : `<p>${tt('Noch zu weit weg. Schließ erst einen Nachbarort an.', 'Still too far away. Connect a neighbour first.')}</p>`)}</div>`;
      el2.querySelectorAll('[data-road]').forEach(b => { b.onclick = () => act(() => { const fresh = !on.has(i) || !on.has(other(M.roads[+b.dataset.road])), ok = R.wire(S, +b.dataset.road); if (ok && fresh) sel = guess = -1; return ok; }, 'schalter'); });
    }
    el2.querySelectorAll('[data-road]').forEach(b => { const c = R.roadCost(S, +b.dataset.road), t = c ? coins(c) : tt('geschenkt', 'free'); b.disabled = S.money < c; b.style.setProperty('--p', Math.min(100, Math.floor(100 * S.money / Math.max(1, c))) + '%'); if (b.lastChild.textContent !== t) b.lastChild.textContent = t; });
  }
  // ---------------------------------------------------------------- Himmel: das laufende Sternbild zum Antippen
  const spotAt = ([x, y]) => [Math.round(22 + x * 2.56), Math.round(16 + y * 2.24)];
  function heavenBuild() {
    const k = S.signs[S.full], P = R.pointsOf(S).map(spotAt), H = S.heaven, star = r => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .45 : r; d += `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; } return d + 'z'; };
    const BODY = { stern: `<path d="${star(9)}"/>`, doppel: `<path transform="translate(-5 3)" d="${star(8)}"/><path transform="translate(6 -4)" d="${star(6.5)}"/>`, riese: `<circle r="10.5"/><path class="ray" d="M0-15v4M0 11v4M-15 0h4M11 0h4M-10.5-10.5l3 3M7.5 7.5l3 3M10.5-10.5l-3 3M-7.5 7.5l-3 3"/>`,
      pulsar: `<circle class="wave" r="13"/><circle r="5.5"/>`, nebel: `<path d="M-13 2c-1-7 6-6 8-10 5-4 10 0 10 4 7-1 9 6 5 9 1 5-6 7-9 4-5 3-13 1-14-7z"/>` };
    let o = '<defs><radialGradient id="k-star"><stop offset="0" stop-color="#fff4cf" stop-opacity=".9"/><stop offset=".4" stop-color="#ffd98a" stop-opacity=".4"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><rect width="300" height="256" fill="#0b1030"/>';
    for (let i = 0; i < 60; i++) o += `<circle cx="${(rnd(i, 31) * 300).toFixed(0)}" cy="${(rnd(i, 32) * 256).toFixed(0)}" r="${(.4 + rnd(i, 33) * .7).toFixed(1)}" fill="#aeb9ea" opacity=".6"/>`;
    o += '<g class="lines">' + R.linksOf(S).map(([a, b]) => `<path d="M${P[a]}L${P[b]}"/>`).join('') + '</g>';
    o += `<g class="front" visibility="hidden"><rect y="0" width="${Math.round(R.FRONT.wide * 2.56) + 24}" height="256"/></g>`;
    o += P.map(([x, y], i) => `<g data-star="${i}" role="button" tabindex="0" transform="translate(${x} ${y})"><circle class="glow" r="30" fill="url(#k-star)"/><circle class="hit" r="21"/><circle class="ward" r="16"/><circle class="ring" r="18"/><g class="orb ${H.kind[i]}">${BODY[H.kind[i]]}</g><g class="duty" transform="translate(11 11)"></g><text class="cost" y="27"></text><g class="gloom"><circle r="24"/><text y="4"></text></g></g>`).join('');
    box.querySelector('.heaven').innerHTML = `<svg class="chart" viewBox="0 0 300 256" aria-label="${SKY[k][0]}">${o}</svg>`;
    box.querySelectorAll('[data-star]').forEach(g => { const go = () => {      // der zweite Tipp auf denselben Stern zündet ihn an
      const i = +g.dataset.star, again = box.querySelector(`.spot [data-light=${R.bestTask(S, i)}]`);
      if (g.classList.contains('sel') && again && !again.disabled) { again.click(); return; }
      sel = i; api.sound('notiz'); update();
    }; g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }; });
  }
  function heavenUpdate() {
    const work = box.querySelector('.work'), H = S.heaven, k = S.full + '|' + S.signs[S.full];
    work.hidden = !H || S.offer.length > 0; if (work.hidden) return;
    if (land.sky !== k) { land = { sky: k }; sel = guess = -1; heavenBuild(); }
    const put = (key, e, name, v) => { if (land[key] !== v) { land[key] = v; e.setAttribute(name, v); } }, links = R.linksOf(S), paths = box.querySelectorAll('.heaven .lines path'), speed = R.LEVELS[S.level].speed;
    const next = R.nextStar(S).star; if (guess < 0 || !R.lightable(S, guess)) guess = next;
    if (sel >= 0 && H.on[sel] === 1 && land.was !== sel) { land.was = sel; }
    const at = sel >= 0 ? sel : guess >= 0 ? guess : 0;
    links.forEach(([a, b], n) => put('l' + n, paths[n], 'class', H.on[a] === 1 && H.on[b] === 1 ? 'built' : H.on[a] === 1 || H.on[b] === 1 ? 'open' : 'far'));
    const gone = R.darkened(S), left = H.front || H.shade ? Math.max(0, Math.ceil(((H.front || H.shade).until - S.clock) / speed)) : 0, band = box.querySelector('.front');
    put('front', band, 'visibility', H.front ? 'visible' : 'hidden'); if (H.front) put('frontx', band.firstChild, 'x', spotAt([H.front.x, 0])[0] - 12);
    H.kind.forEach((kind, i) => {
      const g = box.querySelector(`[data-star="${i}"]`), can = R.lightable(S, i), dark = (H.shade && H.shade.star === i) || (H.front && gone.includes(i)), cost = can ? R.starCost(S, i) : 0, job = H.on[i] === 1 ? H.task[i] : '';
      put('s' + i, g, 'class', [H.on[i] === 1 ? 'lit' : can ? 'can' : '', H.on[i] === 2 ? 'cut' : '', i === at ? 'sel' : '', dark ? 'dark' : '', H.on[i] === 1 && R.safe(S, i) ? 'safe' : '', can && R.lenses(S, i) ? 'cheap' : '', can && S.bots >= cost + 1 ? 'pay' : '', H.wish && H.wish.what === 'stern' && H.wish.n === i ? 'asked' : ''].filter(Boolean).join(' ') + (g.classList.contains('want') ? ' want' : ''));
      put('sa' + i, g, 'aria-label', `${ORBS[kind][0]}, ${job ? tt('leuchtet als ', 'shining as ') + TASKS[job][0] : tt('dunkel', 'dark')}${can ? tt(`, kostet ${num(Math.ceil(cost), 0)} Boten`, `, costs ${num(Math.ceil(cost), 0)} bearers`) : ''}${dark ? tt(', ein Schatten greift danach', ', a shadow is reaching for it') : ''}`);
      if (land['j' + i] !== job) { land['j' + i] = job; g.querySelector('.duty').innerHTML = job ? `<g class="${job}"><circle r="7.5"/>${SIGIL[job]}</g>` : ''; }
      const price = can ? num(Math.ceil(cost), 0) : ''; if (land['c' + i] !== price) { land['c' + i] = price; g.querySelector('.cost').textContent = price; }
      if (dark) { const t = String(left), x = g.querySelector('.gloom text'); if (x.textContent !== t) x.textContent = t; }
      if (kind === 'pulsar' && H.on[i] !== 1) put('w' + i, g.querySelector('.wave'), 'r', (6 + 5 * R.beatOf(S, i)).toFixed(1));
    });
    if (!!(H.shade || H.front) !== dim) { dim = !!(H.shade || H.front); if (dim) api.sound(H.front ? 'sturm' : 'schatten'); }
    const c = R.shadeCost(S), threat = H.front || H.shade, how = H.shield ? tt('Mit dem Lichtschild abwehren', 'Fend it off with the shield of light') : (H.front ? tt('Abschirmen: ', 'Shield the sky: ') : tt('Vertreiben: ', 'Drive it away: ')) + tt(`${num(c, 0)} Boten`, `${num(c, 0)} bearers`);
    const say = (name, html, off, cls) => { const b = box.querySelector(`[data-do=${name}]`); if (land['b' + name] !== html) { land['b' + name] = html; b.innerHTML = html; } b.disabled = off; put('k' + name, b, 'class', cls); };
    say('shade', H.front ? `<b>${tt(`Finsternis in ${left} s! `, `Eclipse in ${left} s! `)}${gone.length ? tt(`${gone.length} ${gone.length === 1 ? 'Stern' : 'Sterne'} in Gefahr`, `${gone.length} ${gone.length === 1 ? 'star' : 'stars'} in danger`) : tt('Alles bewacht', 'All guarded')}</b><small>${how}</small>`
      : H.shade ? `<b>${tt(`Ein Schatten greift nach einem Stern! Noch ${left} s`, `A shadow is reaching for a star! ${left} s left`)}</b><small>${how}</small>`
        : `<small>${S.full < R.DUSK ? tt('Noch ist es ruhig am Himmel.', 'The sky is still quiet.') : R.calm(S) && S.full < R.ECLIPSE ? tt('Schatten kommen nicht mehr.', 'No more shadows.') : tt('Alles ruhig, kein Schatten in Sicht.', 'All quiet, no shadow in sight.')}${H.shield ? tt(` Lichtschilde: ${H.shield}`, ` Shields of light: ${H.shield}`) : ''}</small>`, !threat || (!H.shield && S.bots < c + 1), threat ? 'go bad' : '');
    const w = H.wish;
    say('hope', w ? `<b>${tt(`Wunsch aus ${PLACES[w.name]}: `, `A wish from ${PLACES[w.name]}: `)}${HOPES[w.what](w)}</b><small>${tt(`noch ${Math.max(0, Math.ceil((w.until - S.clock) / speed))} s · Dank: `, `${Math.max(0, Math.ceil((w.until - S.clock) / speed))} s left · reward: `)}${GIFTS[w.pay](R.hopePay(S, w.pay))}</small>` : `<small>${tt('Gerade wünscht sich niemand etwas.', 'Nobody is making a wish right now.')}</small>`, !w, w ? 'go' : '');
    // Tafel zum gewählten Stern: anzünden und einteilen, später umteilen
    const kind = H.kind[at], el2 = box.querySelector('.spot'), can = R.lightable(S, at), lit1 = H.on[at] === 1, all = R.tasks(S), cost = can ? R.starCost(S, at) : R.swapCost(S), best = R.bestTask(S, at), key = [at, H.on[at], can, H.task[at], all.length, R.reach(S, at).map(q => H.on[q]).join('')].join('|');
    if (land.spot !== key) {
      land.spot = key;
      const state = lit1 ? '' : H.on[at] === 2 ? tt('Erloschen. Neu anzünden kostet mehr.', 'Gone out. Lighting it again costs more.') : !can ? tt('Noch nicht erreichbar: Zünde erst einen Nachbarn an.', 'Out of reach: light a neighbour first.') : !H.on.includes(1) ? tt('Du darfst anfangen, wo du willst.', 'You may start wherever you like.') : '';
      el2.innerHTML = `<h3>${ORBS[kind][0]}</h3><p>${kind === 'stern' && lit1 ? '' : ORBS[kind][1]} ${state}</p>` + (can || lit1 ? `<p class="ask4"></p><div class="list roles">${all.map(t => `<button data-${can ? 'light' : 'take'}="${t}" ${lit1 && H.task[at] === t ? 'aria-pressed="true"' : ''}>${sigil(t)}<b>${TASKS[t][0]}</b><small>${TASKS[t][1](at)}</small></button>`).join('')}</div><p class="note"></p>` : '');
      el2.querySelectorAll('[data-light]').forEach(b => { b.onclick = () => act(() => { const ok = R.light(S, at, b.dataset.light); if (ok) sel = guess = -1; return ok; }, 'stern'); });
      el2.querySelectorAll('[data-take]').forEach(b => { b.onclick = () => act(() => R.assign(S, at, b.dataset.take), 'schieben'); });
    }
    const q4 = el2.querySelector('.ask4');
    if (q4) {
      const set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, price = tt(`${num(Math.ceil(cost), 0)} Boten`, `${num(Math.ceil(cost), 0)} bearers`), beat = R.beatOf(S, at);
      set(q4, can ? tt(`Anzünden für ${price} als …`, `Light it for ${price} as a …`) + (kind === 'pulsar' ? beat < .8 ? tt(' Gerade günstig!', ' Cheap right now!') : beat > 1.6 ? tt(' Gerade teuer.', ' Expensive right now.') : '' : '') : tt(`Leuchtet. Umteilen kostet ${price}.`, `Shining. Changing its task costs ${price}.`));
      el2.querySelectorAll('.roles button').forEach(b => { const now = b.dataset.take === H.task[at]; b.disabled = now || S.bots < cost + 1; b.style.setProperty('--p', now ? '0%' : Math.min(100, Math.floor(100 * S.bots / (cost + 1))) + '%'); });
      set(el2.querySelector('.note'), can ? tt(`Tippst du noch einmal auf den Stern, wird er: ${TASKS[best][0]}.`, `Tap the star again to make it a ${TASKS[best][0].toLowerCase()}.`) : '');
    }
  }
  // Begebenheit, Sternbilder zur Wahl und Atlas: nur neu bauen, wenn sich etwas geändert hat
  function cards() {
    const ev = box.querySelector('[data-news]'), of = box.querySelector('.offer'), at = box.querySelector('.atlas');
    choices();
    if (S.event !== news) {
      news = S.event; ev.hidden = !news;
      if (news) {
        const [title, text, ...ways] = NEWS[news](R.worth(S)), id = news;
        ev.innerHTML = `<h3>${title}</h3><p>${text}</p><div class="two">${ways.map(([b, t]) => `<button><b>${b}</b><small>${t}</small></button>`).join('')}</div>`;
        api.sound('klopfen'); ev.classList.remove('fresh'); void ev.offsetWidth; ev.classList.add('fresh');
        [...ev.querySelectorAll('button')].forEach((b, n) => { b.onclick = () => act(() => { const r = R.decide(S, n); if (r && r.out) api.toast(OUTCOME[id + r.out]); return r; }, 'ablegen'); });
      }
    }
    if (of && S.offer.join() !== sky) {
      sky = S.offer.join(); of.hidden = !sky;
      const have = atlas();
      of.innerHTML = sky ? `<h3>${tt(`Welches Sternbild zündest du an? (${S.full + 1} von 4)`, `Which constellation will you light? (${S.full + 1} of 4)`)}</h3><p>${tt('Es hilft dir, sobald es leuchtet. Neue Bilder kommen in deinen Atlas und helfen dir in jeder weiteren Partie.', 'It helps you as soon as it is lit. New ones go into your atlas and help you in every future game.')}</p><p class="dusk">${DUSK[S.full]}</p><div class="two">${S.offer.map(k => `<button data-sign="${k}">${signPic(k)}<b>${SKY[k][0]}</b><small>${NOW[R.SIGNS[k].now[0]](R.SIGNS[k].now[1])}</small><em>${have.includes(k) ? tt('schon im Atlas', 'already in your atlas') : tt('Neu! Künftig: ', 'New! From then on: ') + SKY[k][1]}</em></button>`).join('')}</div>` : '';
      of.querySelectorAll('button').forEach(b => { b.onclick = () => { act(() => R.pickSign(S, b.dataset.sign), 'ablegen'); if (!api.show && innerWidth < 900) box.querySelector('.land').scrollIntoView({ block: 'start' }); }; });
    }
    const have = atlas(), now = have.join() + S.phase + S.status;
    if (now !== album) {
      const first = !album;
      album = now; at.hidden = !have.length && S.phase < 3;
      at.innerHTML = `<summary><b>${tt('Sternenatlas', 'Star atlas')}</b> ${tt(`${have.length} von 12`, `${have.length} of 12`)}${S.atlas.length ? tt(` · ${S.atlas.length} ${S.atlas.length === 1 ? 'hilft' : 'helfen'} dir in dieser Partie`, ` · ${S.atlas.length} helping you in this game`) : ''}</summary>
        <p>${tt('Jedes Sternbild, das du am Ende einer Partie anzündest, bleibt hier für immer und hilft dir ab der nächsten Partie.', 'Every constellation you light at the end of a game stays here forever and helps you from the next game on.')}</p>
        <div class="album">${Object.keys(SKY).map(k => { const on = have.includes(k); return `<div class="${on ? 'on' : ''}">${signPic(k)}<b>${on ? SKY[k][0] : '?'}</b><small>${on ? SKY[k][1] : tt('noch nicht entdeckt', 'not discovered yet')}</small></div>`; }).join('')}</div>`;
      if (first && S.status === 'neu' && have.length) at.open = true;
    }
  }
  function update() {
    const set = (k, v) => { if (el[k] && el[k].textContent !== v) el[k].textContent = v; };
    if (S.phase === 3) collect();
    cards();
    if (S.phase === 2) chartUpdate();
    if (S.phase === 3) heavenUpdate();
    const secs = tt('/s', '/s'), pct = (n, d) => n.toLocaleString(LANG, { maximumFractionDigits: d });
    const now = S.signs[S.full], part = S.phase < 3 ? 0 : S.full > 3 ? 1 : Math.min(1, (S.stars - R.base(S)) / (R.goal(S) - R.base(S)));
    set('main', S.phase === 3 ? tt(`${S.full} von 4 Sternbildern`, `${S.full} of 4 constellations`) : tt(`${num(S.total, 0)} Lichter`, `${num(S.total, 0)} lights`));
    set('sub', S.phase === 1 ? tt('Ziel: 100.0 Lichter für den elektrischen Strom', 'Goal: 100,000 lights to discover electricity')
      : S.phase === 2 ? tt(`Ziel: Das ganze Land leuchtet (${pct(100 * S.lit / R.LAND, 1)} %)`, `Goal: the whole country is lit (${pct(100 * S.lit / R.LAND, 1)}%)`)
        : now ? tt(`${SKY[now][0]} leuchtet zu ${pct(100 * part, 0)} %`, `${SKY[now][0]} is ${pct(100 * part, 0)}% lit`) : S.full < 4 ? tt('Die Lichtboten warten auf dich', 'The light bearers are waiting for you') : tt('Der ganze Himmel leuchtet', 'The whole sky is shining'));
    if (el.goal) el.goal.value = S.phase === 1 ? Math.min(1, S.total / 1e5) : S.phase === 2 ? S.lit / R.LAND : part;
    // Sternschnuppe
    const meteor = box.querySelector('.meteor');
    if (meteor.hidden === (S.phase === 3 && R.falling(S))) { meteor.hidden = !meteor.hidden; if (!meteor.hidden) { meteor.style.setProperty('--y', 8 + Math.random() * 60 + '%'); api.sound('schnuppe'); } }
    // Kette
    const make = S.wax >= 1 ? per(R.makeRate(S)) : 0, sold = S.phase === 1 ? per(R.sellRate(S)) : 0;
    set('wax', num(S.wax, 0)); set('wax-r', make ? `− ${num(make)}${secs}` : S.wax < 1 ? tt('leer', 'empty') : ' ');
    set('stock', num(S.stock, 0)); set('stock-r', make || sold ? `+ ${num(make)} − ${num(Math.min(sold, S.stock >= 1 ? sold : make))}${secs}` : ' ');
    set('money', euro(S.money)); set('money-r', S.phase === 1 ? (sold ? `+ ${euro(sold * S.price / 100 * S.value)}${secs}` : ' ') : S.phase === 2 ? `+ ${coins(per(R.fare(S)))}${secs}` : ' ');
    if (S.phase === 2) { set('power', `${num(R.power(S), 0)}`); set('power-r', tt(`${num(R.need(S), 0)} gebraucht`, `${num(R.need(S), 0)} needed`)); }
    if (S.phase === 2) set('lamps', num(S.lit, 0, 1)); if (S.phase === 2) set('lamps-r', `+ ${num(S.lit < R.LAND ? per(R.lampRate(S)) : 0)}${secs}`);
    if (S.phase === 3) {
      const K = R.room(S), H = S.heaven;
      set('bots', num(S.bots, 0)); set('bots-r', H ? `+ ${num(per(R.growRate(S)) * S.bots * Math.max(0, 1 - S.bots / K))}${secs}` : ' ');
      set('room', num(K, 0)); set('room-r', tt(`${Math.round(100 * Math.min(1, S.bots / K))} % besetzt`, `${Math.round(100 * Math.min(1, S.bots / K))}% full`));
      set('srate', H ? `${H.on.filter(o => o === 1).length} / ${H.on.length}` : '–'); set('srate-r', now ? SKY[now][0] : ' ');
    }
    set('waxname', R.gift(S) ? tt('Wachs von der Imkerin', 'Wax from the beekeeper') : tt('500 Wachs kaufen', 'Buy 500 wax'));
    set('waxnote', R.gift(S) ? tt('Sie schenkt dir 100 zum Neuanfang', 'She gives you 100 for a fresh start') : R.has(S, 'einkauf') ? tt('Macht die Einkäuferin von selbst', 'The buyer takes care of this') : tt('Reicht für 500 Kerzen, der Preis schwankt', 'Enough for 500 candles, the price varies'));
    set('waxcost', R.gift(S) ? tt('geschenkt', 'free') : euro(R.waxCost(S)));
    set('price', euro(S.price / 100 * R.valueOf(S)));
    if (S.phase === 1 && R.has(S, 'docht')) for (const k of Object.keys(KINDS)) { const y = R.yields(S, k), m = per(y.money); set('k-' + k, tt(`${num(per(y.light))} Lichter/s`, `${num(per(y.light))} lights/s`)); set('m-' + k, `${m < 0 ? '−' : '+'} ${euro(Math.abs(m))}/s`); }
    set('where', S.phase === 1 ? tt('Verkauf', 'Sales') + (S.town ? ' · ' + TOWNS[S.town][0] : '') : ''); set('where-why', S.town ? TOWNS[S.town][1] : '');
    box.querySelectorAll('[data-kind]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.kind === S.kind); });
    const [text, how] = mood();
    set('mood', text); if (el.mood) el.mood.className = 'mood ' + how;
    // Tüftler: wie viele da sind, wann der nächste kommt, wie schnell sie Ideen sammeln
    const crew = R.minds(S), need = R.nextMind(S), gain = S.phase === 1 ? make : S.phase === 2 ? (S.lit < R.LAND ? per(R.lampRate(S)) : 0) : 0;
    set('lights', num(S.total, 0, 1)); set('lights-r', S.phase === 3 ? ' ' : `+ ${num(gain)}${secs}`);
    set('crewn', String(crew)); set('crewn-r', tt(`von ${R.MINDS.length}`, `of ${R.MINDS.length}`));
    set('ideas', num(S.ideas, 0)); set('ideas-r', `+ ${num(per(R.ideaRate(S)))}${secs}`);
    set('crew', !need ? tt('Alle acht Tüftler sind da.', 'All eight tinkerers are here.') : crew ? tt(`Bei ${num(need)} Lichtern zieht der nächste ein.`, `The next one moves in at ${num(need)} lights.`) : tt(`Bei ${num(need)} Lichtern zieht die erste Tüftlerin ein.`, `The first one moves in at ${num(need)} lights.`));
    box.querySelectorAll('.crew svg').forEach((f, k) => { f.classList.toggle('here', k < crew); f.style.setProperty('--in', k === crew && need ? .25 + .6 * Math.min(1, S.total / need) : k < crew ? 1 : .25); });
    if (known >= 0 && crew > known) {
      api.sound('fund');
      api.toast(known === 0 ? tt('Die erste Tüftlerin zieht ein! Sie denkt sich ab jetzt Ideen für Erfindungen aus.', 'The first tinkerer moves in! From now on she comes up with ideas for inventions.')
        : tt(`Noch ein Tüftler zieht ein (${crew} von 8). Ideen kommen jetzt schneller.`, `Another tinkerer moves in (${crew} of 8). Ideas now come faster.`));
    }
    known = crew;
    // Knöpfe: füllen sich, bis das Geld reicht
    const fill = (b, have, want) => { b.style.setProperty('--p', Math.max(0, Math.min(100, Math.floor(100 * have / want))) + '%'); };
    for (const what of Object.keys(BUY)) if (el['c-' + what]) { set('n-' + what, S[what] ? '× ' + S[what] : ''); set('i-' + what, BUY[what][1]()); set('c-' + what, euro(R.cost(S, what))); }
    box.querySelectorAll('[data-buy]').forEach(b => { b.disabled = !R.canBuy(S, b.dataset.buy); fill(b, S.money, R.cost(S, b.dataset.buy)); });
    box.querySelectorAll('[data-bulk]').forEach(b => {
      const what = b.dataset.bulk, { n, sum } = R.bulk(S, what), text = tt(`${n} auf einmal kaufen: ${euro(sum)}`, `Buy ${n} at once: ${euro(sum)}`);
      b.dataset.n = n; b.disabled = !R.canBuy(S, what) || S.money < sum; fill(b, S.money, sum);
      if (b.textContent !== text) { b.textContent = text; b.setAttribute('aria-label', `${BUY[what][0]}: ${text}`); }
    });
    const dis = (name, off) => { const b = box.querySelector(`[data-do=${name}]`); if (b) b.disabled = off; return b; };
    dis('pull', S.wax < 1 && !R.wanted(S)); dis('less', S.price <= 1 || R.has(S, 'verkauf')); dis('more', S.price >= 200 || R.has(S, 'verkauf'));
    const w = dis('wax', !R.gift(S) && S.money < R.waxCost(S));
    if (w) fill(w, R.gift(S) ? 1 : S.money, R.gift(S) ? 1 : R.waxCost(S));
    // Erfindungen neu bauen nur, wenn sich die Auswahl ändert
    const list = box.querySelector('.ideas .list'), open = R.minds(S) ? R.open(S) : [], key = open.join() + '|' + R.minds(S) + S.phase;
    if (key !== shown) {
      shown = key;
      const one = k => `<button data-k="${k}"><b>${NAMES[k][0]}</b><small>${NAMES[k][1]}</small><span>${tt(`${num(R.ideaCost(S, k))} Ideen`, `${num(R.ideaCost(S, k))} ideas`)}</span></button>`, pair = open.filter(k => R.IDEAS[k].or);
      list.innerHTML = open.length ? (pair.length > 1 ? `<div class="fork"><h4>${tt('Scheideweg: nur eine von beiden', 'Crossroads: only one of the two')}</h4>${pair.map(one).join(`<i>${tt('oder', 'or')}</i>`)}</div>` : '') + open.filter(k => pair.length < 2 || !pair.includes(k)).map(one).join('')
        : R.minds(S) ? `<p>${tt('Alles erfunden, was hier zu erfinden ist.', 'Everything there is to invent here has been invented.')}</p>` : '';
      list.querySelectorAll('button').forEach(b => { b.onclick = () => act(() => R.invent(S, b.dataset.k), 'fund'); });
    }
    list.querySelectorAll('button').forEach(b => { b.disabled = !R.ready(S, b.dataset.k); fill(b, S.ideas, R.ideaCost(S, b.dataset.k)); });
    // Neues erscheint erst, wenn es gebraucht wird, und macht dann kurz auf sich aufmerksam
    const show = R.shown(S);
    box.querySelectorAll('[data-show]').forEach(e => {
      const on = show[e.dataset.show] !== false;
      if (on === e.hidden) { e.hidden = !on; if (on && seen) e.classList.add('fresh'); }
    });
    seen = show;
    // Hinweis: nicht flackern lassen, deshalb bleibt jeder einen Augenblick stehen
    const next = R.advice(S), at = Date.now();
    if (!tip || (next.id === tip.id && next.target === tip.target) || at - tipAt > 1200) {
      if (!tip || next.id !== tip.id || next.target !== tip.target) tipAt = at;
      tip = next;
      const [what, why] = tipText(tip), go = !!tip.target && tip.have >= tip.want;
      set('tip', what); set('tip-why', why);
      el['tip-p'].value = tip.have / tip.want; el['tip-p'].hidden = go;
      box.querySelector('.tip').classList.toggle('go', go);
      const t = targetOf(tip);
      box.querySelectorAll('.want').forEach(e => { if (e !== t) e.classList.remove('want'); });
      if (t) t.classList.toggle('want', go && tip.id !== 'schnuppe');
    }
    api.facts([[`${S.phase}/3`, tt('Abschnitt', 'Stage')]]);
    api.tools([]);
    scene();
  }

  // ---------------------------------------------------------------- Bild: ein Tal bei Nacht, das immer heller wird
  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(3, (devicePixelRatio || 1) * (api.scale || 1));
    if (!w) return;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = -1; scene();
  }
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  function scene() {
    const valley = Math.min(70, Math.floor(12 * Math.log10(S.total + 1))) + (S.phase > 1 ? Math.floor(260 * S.lit / R.LAND) : 0);
    const three = S.phase === 3, n = S.signs.length, part = three && n > S.full ? (S.stars - R.base(S)) / (R.goal(S) - R.base(S)) : 0, points = part ? Math.max(1, Math.ceil(part * SKY[S.signs[S.full]][2].length)) : 0;
    const stars = 26 + (three ? 40 * S.full : 0), now = valley + '|' + stars + '|' + S.signs.join() + S.full + '|' + points + (S.heaven ? S.heaven.on.join('') : '');
    if (now === dots || !cv.clientWidth) return;
    dots = now;
    const g = cv.getContext('2d'), w = cv.clientWidth, h = cv.clientHeight, sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0b1230'); sky.addColorStop(1, '#2b3566');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const hill = (x, k) => h * ((S.phase === 3 ? .74 : .62) + (S.phase === 3 ? .09 : .13) * k) - Math.sin(x / w * (5 + k) + k * 2) * h * .08 - Math.sin(x / w * 11 + k) * h * .03;
    const glow = (x, y, r, a, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r * 4); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = `rgba(${c},1)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (let i = 0; i < stars; i++) { const big = i > 25, x = rnd(i, 1) * w, y = rnd(i, 2) * h * .6; if (x < 340 && y < 68) continue; /* dort steht die Schrift */ glow(x, y, big ? .8 + rnd(i, 3) : .7, big ? .5 : .15, big ? '255,240,190' : '200,210,240'); }
    // Vier Plätze am Himmel: fertige Sternbilder mit Linien, das laufende füllt sich Stern für Stern
    if (three) S.signs.forEach((k, q) => {
      const size = Math.min(w / 4 - 16, h * .42), X = w * (q + .5) / 4 - size / 2, Y = 64 + (q % 2) * 8, done = q < S.full, at = ([x, y]) => [X + x * size / 100, Y + y * size / 100];
      g.strokeStyle = done ? 'rgba(255,217,138,.75)' : 'rgba(200,210,240,.22)'; g.lineWidth = done ? 1.6 : 1;
      for (const [a, b] of lines(k)) { g.beginPath(); g.moveTo(...at(a)); g.lineTo(...at(b)); g.stroke(); }
      SKY[k][2].forEach((c, m) => { const on = done || (q === S.full && S.heaven && S.heaven.on[m] === 1); glow(...at(c), on ? 2.6 : 1.4, on ? .6 : .15, on ? '255,225,150' : '170,180,215'); });
    });
    ['#1a2350', '#131a3d', '#0c112b'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, hill(x, k)); g.lineTo(w, h); g.fill(); });
    for (let i = 0; i < valley; i++) { const x = rnd(i, 5) * w, top = hill(x, 0); glow(x, top + 4 + rnd(i, 6) * (h - top - 6), 1 + rnd(i, 7), .55, '255,205,110'); }
  }

  function key(e) {
    // Leertaste zieht eine Kerze, wenn kein Knopf den Fokus hat
    if (e.key === ' ' && S.phase === 1 && !document.activeElement.closest('button, select, input')) { act(() => R.pull(S), 'wachs'); return true; }
    return false;
  }

  return {
    id: 'licht', name: tt('Lichtermeer', 'Sea of Lights'), text: tt('Von der ersten Kerze bis zum Sternenhimmel: bauen, erfinden, wachsen lassen.', 'From the first candle to a sky full of stars: build, invent, watch it grow.'),
    levels: [['kurz', tt('Kurz, etwa 15 min', 'Short, about 15 min')], ['normal', tt('Lang, etwa 40 min', 'Long, about 40 min')]],
    help: tt(`
      <p>Zieh Kerzen, verkauf sie und bau dein Geschäft aus, bis das ganze Land und am Ende der ganze Himmel leuchtet. <b>Nächster Schritt</b> sagt dir immer, was gerade sinnvoll ist. Tipp darauf, und du landest beim richtigen Knopf.</p>
      <h3>1 · Werkstatt</h3>
      <ul><li>Aus <b>Wachs</b> werden <b>Kerzen</b>, aus Kerzen wird <b>Geld</b>. Maschinen ziehen Kerzen von selbst, solange Wachs da ist.</li>
      <li>Der <b>Preis</b> entscheidet, wie viele Leute kaufen: Stapeln sich Kerzen, senk ihn. Ist alles sofort weg, erhöh ihn.</li>
      <li>Dein Licht lockt <b>Tüftler</b> an, den ersten bei 400 Lichtern, insgesamt acht. Jeder denkt sich von allein <b>Ideen</b> aus. Mit Ideen bezahlst du <b>Erfindungen</b>, die alles schneller machen. Einkäuferin und Verkäuferin nehmen dir Arbeit ab.</li>
      <li><b>Stadt:</b> Am Anfang wählst du eine von zweien. Sie bestimmt mit, was sich lohnt.</li>
      <li><b>Zwei Sorten:</b> Einfache Kerzen bringen viel Licht, feine viel Geld. Auf den Knöpfen steht, was jede gerade abwirft (Wachs schon abgezogen). Wechsle, sooft du magst.</li>
      <li><b>Scheidewege:</b> Dreimal stehen zwei Erfindungen zur Wahl. Du bekommst nur eine davon.</li>
      <li><b>Aufträge:</b> Kunden wollen eine Sorte bis zu einer Frist. Das Wachs bringen sie mit, und solange geht alles an sie. Eilige zahlen besser. Schaffst du es nicht, wird bezahlt, was geliefert ist.</li></ul>
      <h3>2 · Land</h3>
      <ul><li>Auf der <b>Karte</b> legst du Leitungen von Ort zu Ort. Tipp einen Ort an, dann siehst du, was er kann und was der Anschluss kostet.</li>
      <li>Angeschlossene Orte werden hell und bringen Geld, brauchen aber <b>Strom</b> aus Windrädern. Reicht er nicht, geht alles langsamer.</li>
      <li>Sechs <b>besondere Orte</b> helfen dir, sobald sie hell sind, zum Beispiel macht der Leuchtturm neue Leitungen billiger.</li>
      <li><b>Stürme</b> kündigen sich an und reißen Leitungen in ihrer Bahn ab. Sichere sie vorher, leg zweite Wege oder flick hinterher. Abgeschnittene Orte werden wieder dunkel.</li>
      <li>Orte <b>bitten um Licht</b>. Schaffst du es rechtzeitig, bedanken sie sich.</li></ul>
      <h3>3 · Himmel</h3>
      <ul><li>Vier <b>Sternbilder</b> füllen den Himmel. Vor jedem wählst du eines von zweien. Es hilft dir, sobald es leuchtet.</li>
      <li>Du zeichnest das Sternbild selbst: Fang bei irgendeinem Stern an und zünde entlang der Linien weiter. Jeder Stern kostet <b>Lichtboten</b>.</li>
      <li>Die Boten vermehren sich von selbst, am schnellsten, wenn die Rakete <b>halb voll</b> ist. Gib also nicht alle aus und warte nicht, bis sie ganz voll ist. Jeder helle Stern schafft Platz.</li>
      <li>Jeder Stern bekommt beim Anzünden eine <b>Aufgabe</b>: Als <b>Nest</b> lässt er die Boten schneller wachsen, je mehr helle Nachbarn er hat, als <b>Linse</b> macht er dunkle Nachbarn billiger, als <b>Wache</b> schützt er sich und seine Nachbarn. Umteilen kostet nur wenige Boten: Eine Linse ohne dunkle Nachbarn ist als Nest besser aufgehoben.</li>
      <li><b>Doppelsterne</b> zählen als Nest doppelt, <b>Riesen</b> reichen als Linse und Wache weiter, bei <b>Pulsaren</b> schwankt der Preis, und in <b>Nebeln</b> steckt eine Überraschung.</li>
      <li>Von der Erde kommen <b>Wünsche</b>. Erfüllst du sie rechtzeitig, gibt es Boten, Ideen oder einen Lichtschild.</li>
      <li>Jedes Bild bringt etwas Neues: Ab dem zweiten greifen <b>Schatten</b> nach hellen Sternen, im letzten ziehen <b>Finsternisse</b> über den Himmel. Vertreib sie oder stell Wachen auf, sonst erlöschen Sterne. Tipp <b>Sternschnuppen</b> an, sie bringen neue Boten.</li></ul>
      <h3>Jede Partie ist anders</h3>
      <ul><li>Unterwegs gibt es <b>Begebenheiten</b> mit zwei Möglichkeiten. Keine ruiniert dir die Partie.</li>
      <li>Angezündete Sternbilder bleiben für immer im <b>Sternenatlas</b>. Jedes gibt dir ab der nächsten Partie einen kleinen Vorteil. Es gibt zwölf.</li></ul>
      <p>Knöpfe füllen sich, bis Geld oder Ideen reichen. Das Spiel läuft weiter, wenn das Fenster im Hintergrund ist. Warst du ganz weg, zählt die letzte halbe Stunde.</p>`, `
      <p>Make candles, sell them and grow your business until the whole country and finally the whole sky is shining. <b>Next step</b> always tells you what makes sense right now. Tap it to jump to the right button.</p>
      <h3>1 · Workshop</h3>
      <ul><li><b>Wax</b> becomes <b>candles</b>, and candles become <b>money</b>. Machines make candles on their own as long as there is wax.</li>
      <li>The <b>price</b> decides how many people buy: if candles pile up, lower it. If everything sells at once, raise it.</li>
      <li>Your light attracts <b>tinkerers</b>, the first one at 400 lights, eight in all. Each comes up with <b>ideas</b> on their own. You spend ideas on <b>inventions</b> that speed everything up. The buyer and the shopkeeper take work off your hands.</li>
      <li><b>Town:</b> early on you choose one of two. It helps decide what pays off.</li>
      <li><b>Two kinds:</b> plain candles bring lots of light, fine ones lots of money. The buttons show what each yields right now (wax already deducted). Switch as often as you like.</li>
      <li><b>Crossroads:</b> three times you choose between two inventions. You only get one of them.</li>
      <li><b>Orders:</b> customers want one kind by a deadline. They bring the wax, and meanwhile everything goes to them. Urgent ones pay better. If you run out of time, you are paid for what you delivered.</li></ul>
      <h3>2 · Country</h3>
      <ul><li>On the <b>map</b> you lay lines from place to place. Tap a place to see what it can do and what it costs to connect.</li>
      <li>Connected places light up and earn money, but they need <b>power</b> from wind turbines. If there isn't enough, everything slows down.</li>
      <li>Six <b>special places</b> help you once they are lit. The lighthouse, for example, makes new lines cheaper.</li>
      <li><b>Storms</b> announce themselves and tear down lines in their path. Secure them first, lay second routes or mend them afterwards. Places that are cut off go dark again.</li>
      <li>Places <b>ask for light</b>. Make it in time and they will thank you.</li></ul>
      <h3>3 · Sky</h3>
      <ul><li>Four <b>constellations</b> fill the sky. Before each one you choose between two. It helps you as soon as it is lit.</li>
      <li>You draw the constellation yourself: start with any star and light your way along the lines. Every star costs <b>light bearers</b>.</li>
      <li>Bearers multiply on their own, fastest when the rocket is <b>half full</b>. So don't spend them all, and don't wait until it is completely full. Every lit star makes room.</li>
      <li>Every star gets a <b>task</b> when you light it: as a <b>nest</b> it makes your bearers multiply faster the more lit neighbours it has, as a <b>lens</b> it makes dark neighbours cheaper, as a <b>guard</b> it protects itself and its neighbours. Changing it costs only a few bearers: a lens without dark neighbours is better off as a nest.</li>
      <li><b>Twin stars</b> count twice as nests, <b>giants</b> reach further as lenses and guards, <b>pulsars</b> keep changing their price, and <b>nebulae</b> hold a surprise.</li>
      <li>People on earth make <b>wishes</b>. Grant them in time for bearers, ideas or a shield of light.</li>
      <li>Every constellation brings something new: from the second one <b>shadows</b> reach for lit stars, and in the last <b>eclipses</b> sweep across the sky. Drive them away or post guards, or stars will go out. Tap <b>shooting stars</b> for new bearers.</li></ul>
      <h3>Every game is different</h3>
      <ul><li>Along the way <b>things happen</b>, each with two options. None of them ruins your game.</li>
      <li>Constellations you light stay in your <b>star atlas</b> forever. Each gives you a small advantage from the next game on. There are twelve.</li></ul>
      <p>Buttons fill up until you have enough money or ideas. The game keeps going while its window is in the background. If you were away completely, the last half hour counts.</p>`),
    preview() {
      let o = '<defs><linearGradient id="nacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1230"/><stop offset="1" stop-color="#2b3566"/></linearGradient></defs><rect width="312" height="168" fill="url(#nacht)"/>';
      for (let i = 0; i < 34; i++) o += `<circle cx="${(rnd(i, 1) * 312).toFixed(1)}" cy="${(rnd(i, 2) * 96).toFixed(1)}" r="${(.8 + rnd(i, 3) * 1.1).toFixed(1)}" fill="#fff0be"/>`;
      o += '<path d="M0 112q70-26 150-6t162-10v72H0z" fill="#1a2350"/><path d="M0 134q90-22 170-4t142-12v50H0z" fill="#0f1534"/>';
      for (let i = 0; i < 42; i++) { const x = rnd(i, 5) * 312, y = 122 + rnd(i, 6) * 44; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#ffcd6e" opacity=".22"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7" fill="#ffd98a"/>`; }
      o += '<g transform="translate(156 60)"><ellipse cy="-22" rx="30" ry="34" fill="#ffcd6e" opacity=".22"/><path d="M0-44c9 11 11 17 8 24a8.5 8.5 0 0 1-16 0c-3-7 2-12 8-24z" fill="#ffb52e"/><path d="M0-30c4 5 5 8 3 12a3.4 3.4 0 0 1-6 0c-1-4 1-7 3-12z" fill="#fff4cf"/><path d="M-1-13h2v7h-2z" fill="#4a3a2a"/><path d="M-12-6h24v64h-24z" fill="#f6ead2"/><path d="M-12-6h24v7c-3 6-6 0-9 4s-5-3-8 2-5-2-7-4z" fill="#fffaf0"/></g>';
      return `<svg viewBox="0 0 312 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
    },
    picbg: '#0b1230',
    create: level => R.create(level, Math.random, atlas()),
    sanitize: R.sanitize, forSave: s => s, start, stop, resize, key,
  };
})();
