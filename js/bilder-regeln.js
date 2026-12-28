'use strict';
// ---------------------------------------------------------------------------
// Bilderrätsel – Regeln und Bilder (ohne Oberfläche, geprüft in tools/test.js)
// Die Zahlen am Rand nennen die Gruppen ausgemalter Felder je Zeile und Spalte. val je Feld: 0 = offen, 1 = ausgemalt, 2 = bleibt leer (Kreuz).
// PICS: je Zeichen ein Feld, Punkt = leer, Buchstabe = Farbe des fertigen Bilds. Ein neues Bild muss sich allein durch Betrachten einzelner Zeilen
// und Spalten lösen lassen (Test) – dann ist es eindeutig und braucht kein Raten.
// ---------------------------------------------------------------------------
const BilderRegeln = (() => {
  const LEVELS = { klein: { n: 8 }, mittel: { n: 10 }, gross: { n: 15 }, zeichen: { n: 12, plain: true } };
  const PICS = {
    klein: {
      herz: ['.rr..rr.', 'rprrrrrr', 'rprrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...'],
      haus: ['...rr.n.', '..rrrrn.', '.rrrrrr.', 'rrrrrrrr', '.yyyyyy.', '.y..yyy.', '.y..ynn.', '.yyyynn.'],
      fisch: ['...oo...', '..oooo.o', '.oooooyo', 'okoooooo', 'oooooooo', '.oooooyo', '..oooo.o', '...oo...'],
      pilz: ['..rrrr..', '.rrwrrr.', 'rrrrrwrr', 'rwrrrrrr', 'rrrrrrrr', '..yyyy..', '..yyyy..', '.gyyyyg.'],
      baum: ['...gg...', '..gggg..', '...gg...', '.gggggg.', '..gggg..', 'gggggggg', '...nn...', '...nn...'],
      tasse: ['..s..s..', '...s..s.', '..s..s..', 'bbbbbb..', 'bbbbbbbb', 'bbbbbb.b', 'bbbbbbbb', '.bbbb...'],
      schluessel: ['..yyyy..', '..y..y..', '..yyyy..', '...yy...', '...yy...', '...yyyy.', '...yy...', '...yyyy.'],
      boot: ['...n....', '...nr...', '...nrr..', '...nrrr.', '...n....', 'bbbbbbbb', '.bbbbbb.', '..bbbb..'],
      apfel: ['....n.gg', '....ngg.', '.rrrnrr.', 'rrwrrrrr', 'rwrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rr.rr.'],
      ente: ['..yyy...', '.yykyy..', 'oooyyy..', '..yyy..y', '.yyyyyyy', '.yyyyyyy', '.yyyyyy.', '..oo.oo.'],
      blume: ['..pp.pp.', '.pppppp.', '..pyyp..', '.pppppp.', '..ppgpp.', '.g..g...', '.gggg.gg', '...ggggg'],
      kater: ['n......n', 'nn....nn', 'nnnnnnnn', 'n.nnnn.n', 'nnnnnnnn', 'nnnppnnn', '.nnnnnn.', '..nnnn..'],
      kerze: ['...y....', '..yoy...', '...o....', '..www...', '..www...', '..www...', '.nnnnn..', '..nnn...'],
      eis: ['..pppp..', '.pppppp.', '.pwpppp.', '.yyyyyy.', '..yyyy..', '..yyyy..', '...yy...', '...yy...'],
      glocke: ['...yy...', '..yyyy..', '..yyyy..', '.yyyyyy.', '.yyyyyy.', 'yyyyyyyy', '...oo...', '...oo...'],
      krabbe: ['r......r', 'rr.rr.rr', '.r.rr.r.', '.rrrrrr.', 'rrkrrkrr', '.rrrrrr.', 'r.rrrr.r', '.r....r.'],
      stern: ['...yy...', '...yy...', 'yyyyyyyy', '.yyyyyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.', 'yy....yy'],
      drachen: ['...rr...', '..rryy..', '.rrryyy.', '.bbbggg.', '..bbgg..', '...bg...', '...k....', '....kk..'],
      noten: ['..kkkkkk', '..kkkkkk', '..k....k', '..k....k', '..k....k', 'kkk..kkk', 'kkk..kkk', 'kk...kk.'],
      ufo: ['...cc...', '..cccc..', '.ssssss.', 'ssyssyss', '.ssssss.', '..yyyy..', '..yyyy..', '.yyyyyy.'],
      geschenk: ['.rr..rr.', '..rrrr..', 'rrrrrrrr', 'bbbrrbbb', 'bbbrrbbb', 'rrrrrrrr', 'bbbrrbbb', 'bbbrrbbb'],
      blitz: ['...yyyy.', '..yyyy..', '.yyyy...', 'yyyyyyy.', '...yyyy.', '..yyyy..', '.yyy....', 'yy......'],
      zelt: ['...oo...', '...oo...', '..oooo..', '..oooo..', '.ooonoo.', '.oonnoo.', 'ooonnnoo', 'ooonnnoo'],
      stiefel: ['..nnnn..', '..nnnn..', '..nnn...', '..nnn...', '..nnnn..', '..nnnnnn', '.nnnnnnn', '.kk.kkkk'],
      brief: ['ssssssss', 'ss....ss', 'sss..sss', 's.ssss.s', 's..ss..s', 's......s', 'ssssssss', '........'],
      hund: ['nn....nn', 'nnnnnnnn', 'nn.nn.nn', 'nn.nn.nn', 'n.nnnn.n', '..nkkn..', '..nnnn..', '...rr...'],
      vogel: ['...bb...', '..bbbb..', 'oobkbb..', '..bbbb.b', '.bbbbbbb', '.bbbbbb.', '..bbbb..', '...o.o..'],
      klee: ['.gg..gg.', 'gggggggg', 'gggggggg', '.gggggg.', 'gggggggg', 'gggggggg', '.ggnngg.', '...nn...'],
      regenbogen: ['..rrrr..', '.roooor.', 'royyyyor', 'roy..yor', 'roy..yor', 'roy..yor', 'wwww.www', 'www..www'],
      zauberhut: ['....v...', '...vv...', '...vv...', '..vyvv..', '..vvvv..', '.vvvvyv.', '.vvvvvv.', 'vvvvvvvv'],
    },
    mittel: {
      schirm: ['....kk....', '..rryyrr..', '.rrryyrrr.', 'rrrryyrrrr', 'rrrryyrrrr', 'r..r.k.r.r', '.....k....', '.....k....', '..k..k....', '..kkkk....'],
      anker: ['....ss....', '...s..s...', '....ss....', '..ssssss..', '....ss....', '....ss....', 'ss..ss..ss', 'ss..ss..ss', '.ssssssss.', '...ssss...'],
      kaktus: ['....gg....', '...gggg...', '...gggg.g.', 'g..gggg.gg', 'gg.gggg.gg', 'gg.ggggggg', 'gggggggg..', '.ggggggg..', '..nnnnnn..', '...nnnn...'],
      eule: ['.n......n.', '.nnnnnnnn.', 'nn.nnnn.nn', 'n.k.nn.k.n', 'nn.noon.nn', 'nnnnoonnnn', 'nnyyyyyynn', '.nyyyyyyn.', '..nyyyyn..', '..oo..oo..'],
      kirschen: ['......gggg', '.....ngggg', '....nn.gg.', '...n..n...', '..n...n...', '.rrr..n...', 'rrrrr.rrr.', 'rwrrrrrrrr', 'rrrrrrwrrr', '.rrr..rrr.'],
      rakete: ['....rr....', '...rrrr...', '...ssss...', '..sscsss..', '..scccss..', '..sscsss..', '..ssssss..', '.rrssssrr.', 'rrrssssrrr', '....yy....'],
      schneemann: ['...kkkk...', '...kkkk...', '..kkkkkk..', '...w.w....', '...wwoo...', '..rrrrrr..', '.wwwkww.r.', 'wwwwwwwww.', 'wwwwkwwww.', '.wwwwwww..'],
      krone: ['....rr....', '.r..yy..r.', '.y..yy..y.', '.y.yyyy.y.', '.yyyyyyyy.', '.yyyyyyyy.', '.yyryyryy.', '.yyyyyyyy.', '..........', '.yyyyyyyy.'],
      frosch: ['.ggg..ggg.', 'gg.g..g.gg', 'gggggggggg', 'gggggggggg', 'g........g', 'gg.rrrr.gg', '.gggggggg.', '..gggggg..', 'gggg..gggg', 'ggg....ggg'],
      birne: ['...yyyy...', '..yyyyyy..', '.yywyyyyy.', '.ywyyyyyy.', '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '...ssss...', '...ssss...', '....ss....'],
      auto: ['..........', '...rrrrr..', '..rcc.ccr.', '..rcc.ccr.', 'rrrrrrrrrr', 'yrrrrrrrrr', 'rrrrrrrrrr', '.kkk..kkk.', '.ksk..ksk.', '.kkk..kkk.'],
      falter: ['...k..k...', 'vv..kk..vv', 'vvv.kk.vvv', 'vyvvkkvvyv', 'vvvvkkvvvv', '.vvvkkvvv.', '..vvkkvv..', '.vvokkovv.', '.vvv..vvv.', '..v....v..'],
      wal: ['..c.c.....', '...c......', '...b...bb.', '.bbbbb.bbb', 'bbbbbbb.b.', 'bkbbbbbbb.', 'bbbbbbbbb.', 'wwwwbbbbb.', '.wwwbbbbb.', '..bbbbb...'],
      wecker: ['rr......rr', 'rrr.rr.rrr', '..rrrrrr..', '.rwwwwwwr.', '.rwwkwwwr.', '.rwwkwwwr.', '.rwwkkkwr.', '.rwwwwwwr.', '..rrrrrr..', '.rr....rr.'],
      tulpe: ['...rr.r...', '..rrrrrr..', '..rrprrr..', '..rrprrr..', '...rrrr...', '....gg....', 'gg..gg....', 'ggg.gg.ggg', '.ggggggg..', '....gg....'],
      gitarre: ['....kk....', '....nn....', '....nn....', '....nn....', '...oooo...', '..oooooo..', '...okko...', '..ookkoo..', '.oooooooo.', '..oooooo..'],
      toertchen: ['....rr....', '....rr....', '...pppp...', '..pppppp..', '.ppwppwpp.', '.pppppppp.', 'pppppppppp', '.nynynyny.', '.nynynyny.', '..ynynyn..'],
      roboter: ['....rr....', '....ss....', '..ssssss..', '..sbssbs..', '..ssssss..', '..skkkks..', 's...ss...s', 'ssssssssss', '..ssyyss..', '..ss..ss..'],
      palme: ['..ggg.ggg.', '.gggggggg.', 'gg.ggng.gg', 'g..gnn...g', '....nn....', '...nn.....', '...nn.....', '..nnn.....', '.yyyyyyy..', 'yyyyyyyyyy'],
      igel: ['..........', '...n.n.n..', '..nnnnnnn.', '.nnnnnnnnn', '.nnnnnnnnn', 'yynnnnnnnn', 'ykynnnnnnn', 'kyyynnnnn.', '.yyyyyyyy.', '..yy..yy..'],
      gespenst: ['...wwww...', '..wwwwww..', '.wwwwwwww.', '.wwkwwkww.', '.wwkwwkww.', '.wwwwwwww.', '.wwwkkwww.', '.wwwwwwww.', '.wwwwwwww.', '.w.ww.ww.w'],
      burger: ['..oooooo..', '.ooyooyoo.', 'oooooooooo', 'gggggggggg', '.rrrrrrrr.', 'nnnnnnnnnn', '.yyyyyyyy.', 'oooooooooo', '.oooooooo.', '..........'],
      pokal: ['.yyyyyyyy.', 'yyyyyyyyyy', 'y.yyyyyy.y', 'y.yyyyyy.y', '.yyyyyyyy.', '..yyyyyy..', '....yy....', '....yy....', '...nnnn...', '..nnnnnn..'],
      erdbeere: ['....gg....', '..gggggg..', '.rrggggrr.', 'rrryrrrrrr', 'rrrrrryrrr', 'rryrrrrrrr', '.rrrryrrr.', '..rrrrrr..', '...rrrr...', '....rr....'],
      kamera: ['..........', '..kkk.....', 'kkkkkkkkkk', 'k.k....kkk', 'kkk.cc.kkk', 'kk.cccc.kk', 'kk.cccc.kk', 'kkk.cc.kkk', 'kkkk..kkkk', 'kkkkkkkkkk'],
      maus: ['......ss..', '.....spps.', '..sssspps.', '.sssssssks', 'ssssssssss', 'sssssssssp', 'ssssssss..', '.ss...ss..', 'ss........', '..........'],
      hai: ['...ss.....', '...ss....s', '..sssss.ss', '.sssssssss', 'sksssssss.', 'ssssssssss', 'wwwsssss.s', '.wwwwss...', '...ss.....', '...ss.....'],
      socke: ['..rrrr....', '..wwww....', '..rrrr....', '..wwww....', '..rrrr....', '..wwwww...', '..rrrrrr..', '..wwwwwww.', '...rrrrrr.', '....wwww..'],
      ananas: ['...g.g.g..', '...ggggg..', '....ggg...', '...yoyoy..', '..yoyoyoy.', '..oyoyoyo.', '..yoyoyoy.', '..oyoyoyo.', '...yoyoy..', '....yoy...'],
      giesskanne: ['....bbb...', '...b...b..', 'b..bbbbbb.', 'bb.bbbbbb.', '.bbbbbbbb.', '..bbbbbbb.', '...bbbbbb.', '...bbbbbb.', '...bbbbbb.', '..........'],
    },
    gross: {
      segler: ['.......n.......', '......wnr......', '.....wwnrr.....', '.....wwnrr.....', '....wwwnrrr....', '...wwwwnrrrr...', '...wwwwnrrrr...', '..wwwwwnrrrrr..', '.wwwwwwnrrrrrr.', '.......n.......', 'nnnnnnnnnnnnnnn', '.nnnnnnnnnnnnn.', '..nnnnnnnnnnn..', 'bb..bbb..bbb..b', '..bb...bb...bb.'],
      leuchtturm: ['......rrr......', '.....rrrrr.....', 'yy...kyyyk...yy', '..yyykyyykyyy..', 'yy..kkkkkkk..yy', '.....wwwww.....', '.....rrrrr.....', '.....rrrrr.....', '....wwwwwww....', '....wwwwwww....', '....rrrrrrr....', '...rrrrrrrrr...', '...wwwnnnwww...', '.ggwwwnnnwwwgg.', 'ggggggnnngggggg'],
      katze: ['..n...n........', '..nn.nn.....nn.', '..nnnnn......nn', '..ngngn.......n', '..nnpnn.......n', '...nnn.......nn', '...nnnnnn...nn.', '...wnnnnnnnnn..', '...wwnnnnnnnn..', '...wwnnnnnnnn..', '...nwnnnnnnnn..', '...nn.nnnnnnn..', '...nn..nn.nnn..', '...nn..nn..nn..', '..nnn.nnn.nnn..'],
      schnecke: ['...............', '......nnnn.....', '....nnnnnnnn...', '...nnooooooonn.', '...noonnnnoonn.', '..nnonooonoonn.', '..nnonononoonn.', 'y.nnonoonnoonn.', 'yynnoonnnooonn.', 'y.ynnoooooonn..', 'yyyynnnnnnnn...', 'yyyyyyyyyyyyy..', '.yyyyyyyyyyyyy.', '..yyyyyyyyyyyyy', '...............'],
      pinguin: ['.....kkkkk.....', '....kkkkkkk....', '...kkwkkkwkk...', '...kkwkkkwkk...', '...kkkoookkk...', '....kkkokkk....', '...kkwwwwwkk...', '..kkwwwwwwwkk..', '.kkkwwwwwwwkkk.', '.kk.wwwwwww.kk.', '.kk.wwwwwww.kk.', '....wwwwwww....', '....kwwwwwk....', '....kkkkkkk....', '...ooo...ooo...'],
      lok: ['..sss..........', 'ss..sss........', '.....ss........', '...kk....rrrrrr', '...kk.y..rrrrrr', '..kkk.yy..k..k.', '..rrrrrrrrk..k.', '.rrrrrrrrrk..k.', '.rrrrrrrrrkkkk.', '.rrrrrrrrrrrrr.', '.rrrrrrrrrrrrr.', 'kkkkkkkkkkkkkkk', 'kkk.kkk.kkkkk..', 'ksk.ksk.kksskk.', 'kkk.kkk..kkkk..'],
      ballon: ['.....rryrr.....', '...rrryyyrrr...', '..rrryyyyyrrr..', '.rrryyyyyyyrrr.', '.rrryyyyyyyrrr.', '.rrryyyyyyyrrr.', '.rrryyyyyyyrrr.', '..rrryyyyyrrr..', '...rrryyyrrr...', '....rryyyrr....', '.....k...k.....', '.....k...k.....', '.....nnnnn.....', '.....nnnnn.....', '......nnn......'],
      hase: ['...ss...ss.....', '...sps..sps....', '...sps..sps....', '...sps..sps....', '...sss..sss....', '....sssssss....', '...sssssssss...', '...s.sssss.s...', '...ssssppsss...', '....sssssss....', '...sssssssss...', '..sssswwwssss..', '..ssswwwwwsssww', '..ssswwwwwsssww', '..ssss...ssss..'],
      muehle: ['ww...........ww', 'www.........www', '.www..rrr..www.', '..wwwrrrrrwww..', '...wwwrrrwww...', '....wwwnwww....', '....rwnnnwr....', '....wwwnwww....', '...wwwwwwwww...', '..wwwwwwwwwww..', '.www.wwwww.www.', 'www..wwwww..www', 'ww..wwnnnww..ww', '...wwwnnnwww...', 'ggggggggggggggg'],
      schildkroete: ['...............', '.....ggggg.....', '...ggglglggg...', '..gglgglgglgg..', '..glgglllgglg..', '.gggglgglgggg..', '.glglgggglglg..', '.ggggggggggggll', '.lllllllllllkll', '..lllllllllllll', '..lll....lll.l.', '..lll....lll...', '.llll...llll...', '...............', '...............'],
      kanne: ['.......y.......', '......yyy......', '.....bbbbb.....', '....bbbbbbb....', 'b..bbbbbbbbbbb.', 'bb.bbbbbbbb..bb', '.bbbwwbbwwbb..b', '.bbwwwwwwwwb..b', '..bbwwbbwwbb..b', '..bbbbbbbbbb.bb', '...bbbbbbbbbbb.', '...bbbbbbbbb...', '....bbbbbbb....', '...bbbbbbbbb...', '...............'],
      elefant: ['...............', '...ssssssssss..', '..ssssssssssss.', '.sssssssssssss.', 'ssksssppsssssss', 'sssssspppssssss', 'sss.sspppssss.s', 'ss..ssspsssss.s', 'ss...ssssssss.s', 'ss...ssssssss..', 'ss...ssssssss..', '.ss..sss..sss..', '.ss..sss..sss..', '..s..sss..sss..', '.....sss..sss..'],
      burg: ['...r.......r...', '...rr......rr..', '...k.......k...', '.s.s.s...s.s.s.', '.sssss...sssss.', '.sssss...sssss.', '.sskss...sskss.', '.sskss...sskss.', '.sssssssssssss.', '.sssssssssssss.', '.sssssnnnsssss.', '.ssssnnnnnssss.', '.ssssnnnnnssss.', '.ssssnnnnnssss.', 'gggggnnnnnggggg'],
      teddy: ['.nnn.......nnn.', 'nnnnnnnnnnnnnnn', 'nnynnnnnnnnnynn', '.nnnnnnnnnnnnn.', '..nnknnnnnknn..', '..nnnnyyynnnn..', '..nnnyykyynnn..', '...nnyyyyynn...', '....nnnnnnn....', '..nnnnnnnnnnn..', '.nnnnyyyyynnnn.', '.nn.nyyyyyn.nn.', '....nyyyyyn....', '...nnnn.nnnn...', '...nnnn.nnnn...'],
      traktor: ['......gggggg...', '......g....g...', '..k...g....g...', '..k...g....g...', '..k...g....g...', 'ggggggggggggg..', 'gggggggggkkkkk.', 'ggggggggkkkkkkk', 'ggggggggkkyyykk', '.kkk.gggkkyyykk', 'kkkkk...kkyyykk', 'kkykk...kkkkkkk', 'kkkkk....kkkkk.', '.kkk......kkk..', 'nnnnnnnnnnnnnnn'],
      giraffe: ['...n.n.........', '...yyy.........', '.yyykyy........', '.yyyyyy........', '....yny........', '....yyy........', '....ynn........', '....yyy........', '....nyyyyyyyy..', '....yynnyynnyy.', '....yynnyynnyyn', '....yyyyyyyyy.n', '....yy.yy.yyy..', '....yy.yy.yy...', '....nn.nn.nn...'],
      kamel: ['............nn.', '...........nknn', '....n...n..nnnn', '...nnn.nnn.nnn.', '..nnnnnnnnnnn..', '.nnnnnnnnnnnn..', 'nnnnnnnnnnnn...', 'n.nnnnnnnnn....', 'n.nnnnnnnn.....', '..nn.nn.nn.....', '..nn.nn.nn.....', '..nn.nn.nn.....', '..nn.nn.nn.....', 'yyyyyyyyyyyyyyy', '.yyyyyyyyyyyyy.'],
      dino: ['.ggg...........', 'gkggg..........', 'ggggg..........', '...ggg.........', '...ggg.........', '...ggg...lll...', '....ggg.lgl....', '....gggggggggg.', '....ggggggggggg', '....gggggggg.gg', '....gggggggg..g', '....ggg.ggg...g', '....gg...gg....', '....gg...gg....', 'lllllllllllllll'],
      schwein: ['pp...........pp', 'ppp.ppppppp.ppp', '.ppppppppppppp.', '.ppppppppppppp.', '..ppkpppppkpp..', '..ppppppppppp..', '..pprrrrrrrpp..', '..prrrrrrrrrp..', '..prrkrrrkrrp..', '..prrrrrrrrrp..', '..pprrrrrrrpp..', '..ppppppppppp..', '...ppprrrppp...', '....ppppppp....', '......ppp......'],
      feuerwehr: ['...............', '...ssssssssss..', '...s.s.s.s.s...', '...ssssssssss..', '..b............', '.rrrrrrrrrrrrrr', 'rrccrrrrrrrrrrr', 'rcccryyyyyyyyyr', 'rcccrrrrrrrrrrr', 'rrrrrrrssrrssrr', 'rrrrrrrssrrssrr', 'yrrrrrrrrrrrrrr', 'rrkkkrrrrkkkrrr', '..kkk....kkk...', '...k......k....'],
      loewe: ['....ooooooo....', '..ooooooooooo..', '.oooyyyyyyyooo.', '.ooyyyyyyyyyoo.', 'oooyy.yyy.yyooo', 'ooyyy.yyy.yyyoo', 'ooyyyyyyyyyyyoo', 'ooyyyynnnyyyyoo', 'ooyyyyynyyyyyoo', 'oooyywwnwwyyooo', '.ooyywwwwwyyoo.', '.oooyy...yyooo.', '..oooyyyyyooo..', '...ooooooooo...', '.....ooooo.....'],
      fuchs: ['oo...........oo', 'ooo.........ooo', 'owoo.......oowo', 'owwooooooooowwo', 'ooooooooooooooo', '.ooooooooooooo.', '.oo..ooooo..oo.', 'ooo..ooooo..ooo', 'ooooooooooooooo', 'wwwooooooooowww', '.wwwwooooowwww.', '..wwwwooowwww..', '....wwwwwww....', '.....wkkkw.....', '......kkk......'],
      bus: ['...............', 'ooooooooooooooo', 'o...o...o...ooo', 'o...o...o...o.o', 'o...o...o...o.o', 'ooooooooooooo.o', 'ooooooooooooooo', 'yoooooooooooooo', 'ooooooooooooooo', 'okkkoooooookkko', 'kkkkk.ooo.kkkkk', 'kkskk.....kkskk', 'kkkkk.....kkkkk', '.kkk.......kkk.', '...............'],
      hubschrauber: ['kkkkkkkkkkkkk..', '......k........', '...rrrrrrr.....', '..rcccrrrrr..rr', '.rccccrrrrrrrrr', '.rccccrrrrrrrrr', 'rrcccrrrrrr..rr', 'rrrrrrrrrrr....', '.rrrrrrrrrr....', '..rrrrrrrr.....', '...k....k......', '...k....k......', 'k..k....k..k...', 'kkkkkkkkkkkk...', '...............'],
      sonnenblume: ['.....yy.yy.....', '...yyyyyyyyy...', '..yyyynnnyyyy..', '..yynnnnnnnyy..', '.yyynnnnnnnyyy.', '..yynnnnnnnyy..', '..yyyynnnyyyy..', '...yyyyyyyyy...', '.....yygyy.....', '.......g.......', '.ggg...g...ggg.', '.gggg..g..gggg.', '..ggggggggggg..', '.....ggggg.....', '.......g.......'],
      pferd: ['...........n...', '.........onnn..', '........onnknn.', '........onnnnnn', '.......onnn.nn.', '.o.....onnn....', 'onnnnnnnnnn....', 'onnnnnnnnnn....', 'o.nnnnnnnnn....', 'o.nnnnnnnn.....', '..nnn..nnn.....', '..nn....nn.....', '..nn....nn.....', '..nn....nn.....', '..kk....kk.....'],
      papagei: ['.....rrrr......', '....rrrrrr.....', '...rrwwrrr.....', '...rwkwrrr.....', '..kkwwrrrr.....', '..kkrrrrrrr....', '...krrrrrrrr...', '....rrryyrrr...', '....rrryyggrr..', '....rrrybbggr..', '.....rrbbbbg...', '......rrbbbb...', 'nnnnnnnonbbnnnn', '.......o..bbb..', '...........bb..'],
      flugzeug: ['.......s.......', '......sss......', '......scs......', '......sss......', '......sss......', '.....sssss.....', '...sssssssss...', '.sssssssssssss.', 'sssssssssssssss', 'ssr...sss...rss', '......sss......', '......sss......', '.....sssss.....', '....sssssss....', '......s.s......'],
      totenkopf: ['....wwwwwww....', '..wwwwwwwwwww..', '.wwwwwwwwwwwww.', '.wwwwwwwwwwwww.', '.ww...www...ww.', '.ww...www...ww.', '.ww...www...ww.', '.wwwwww.wwwwww.', '..wwww...wwww..', '...wwwwwwwww...', '....wwwwwww....', '....w.w.w.w....', '....w.w.w.w....', '....wwwwwww....', '.....wwwww.....'],
      trauben: ['.........nn....', '........nn.....', '.gggg...n......', 'gggggggnn......', '..ggvvnvv......', '....vvvvvvvv...', '...vvvvvvvvvv..', '...vvwvvvwvvv..', '....vvvvvvvv...', '....vvvvvvvv...', '.....vvvvvv....', '.....vvwvvv....', '.....vvvvv.....', '......vvv......', '.......v.......'],
    },
    // Schriftzeichen aus verschiedenen Schriften; gespiegelt wären sie falsch (plain)
    zeichen: {
      paragraf: ['....bbbb....', '...bb..bb...', '...bb.......', '....bbb.....', '...bb.bb....', '..bb...bb...', '...bb...bb..', '....bb.bb...', '.....bbb....', '.......bb...', '...bb..bb...', '....bbbb....'],
      klammeraffe: ['...gggggg...', '..gg....gg..', '.gg......gg.', 'gg..gggg..gg', 'g..gg.gg...g', 'g..g...g...g', 'g..g...g..gg', 'g..gg.ggg.g.', 'gg..ggg.ggg.', '.gg.........', '..gg....gg..', '...gggggg...'],
      eszett: ['...ooooo....', '..ooooooo...', '.ooo...ooo..', '.oo.....oo..', '.oo....oo...', '.oo..ooo....', '.oo..oooo...', '.oo.....ooo.', '.oo......oo.', '.oo......oo.', '.oo.oo..ooo.', '.oo.oooooo..'],
      omega: ['....bbbb....', '..bbbbbbbb..', '.bbb....bbb.', '.bb......bb.', 'bb........bb', 'bb........bb', 'bb........bb', '.bb......bb.', '.bbb....bbb.', '..bbb..bbb..', 'bbbbb..bbbbb', 'bbbbb..bbbbb'],
      psi: ['bb...bb...bb', 'bb...bb...bb', 'bb...bb...bb', 'bb...bb...bb', 'bb...bb...bb', '.bb..bb..bb.', '.bbbbbbbbbb.', '...bbbbbb...', '.....bb.....', '.....bb.....', '.....bb.....', '...bbbbbb...'],
      sigma: ['bbbbbbbbbbb.', 'bbbbbbbbbbb.', '.bbb.....bb.', '..bbb.......', '...bbb......', '....bbb.....', '....bbb.....', '...bbb......', '..bbb.......', '.bbb.....bb.', 'bbbbbbbbbbb.', 'bbbbbbbbbbb.'],
      sche: ['rr...rr...rr', 'rrr..rr..rrr', '.rr..rr..rr.', '..rr.rr.rr..', '..rrrrrrrr..', '...rrrrrr...', '..rrrrrrrr..', '..rr.rr.rr..', '.rr..rr..rr.', '.rr..rr..rr.', 'rrr..rr..rrr', 'rr...rr...rr'],
      schtscha: ['rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rr..rr..rr..', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr', '..........rr'],
      alef: ['nn.......nn.', 'nnn......nn.', '.nnn.....nn.', '..nnn....nn.', '..nnnn..nnn.', '.nn.nnnnnn..', 'nn...nnnn...', 'nn....nnn...', 'nn.....nnn..', 'nn......nnn.', 'nnn......nnn', 'nnn.......nn'],
      zbaum: ['.....gg.....', '.....gg.....', '.....gg.....', 'gggggggggggg', '.....gg.....', '....gggg....', '...gggggg...', '..gg.gg.gg..', '.gg..gg..gg.', 'gg...gg...gg', '.....gg.....', '.....gg.....'],
      zberg: ['.....nn.....', '.....nn.....', '.....nn.....', 'nn...nn...nn', 'nn...nn...nn', 'nn...nn...nn', 'nn...nn...nn', 'nn...nn...nn', 'nn...nn...nn', 'nn...nn...nn', 'nnnnnnnnnnnn', 'nnnnnnnnnnnn'],
      zwasser: ['.....bb.....', '.....bb...b.', '.....bb..bb.', 'bbbb.bb.bb..', '...b.bbbb...', '..bb.bbb....', '..b..bbbb...', '.bb..bb.bb..', '.b...bb..bb.', 'bb...bb...bb', '.....bb.....', '...bbbb.....'],
      zsonne: ['..oooooooo..', '..oo....oo..', '..oo....oo..', '..oo....oo..', '..oo....oo..', '..oooooooo..', '..oo....oo..', '..oo....oo..', '..oo....oo..', '..oo....oo..', '..oooooooo..', '..oo....oo..'],
      zmond: ['..vvvvvvvv..', '..vv....vv..', '..vv....vv..', '..vvvvvvvv..', '..vv....vv..', '..vv....vv..', '..vvvvvvvv..', '..vv....vv..', '..v.....vv..', '.vv.....vv..', '.v......vv..', 'vv....vvvv..'],
      zwagen: ['.....kk.....', 'kkkkkkkkkkkk', '.....kk.....', '.kkkkkkkkkk.', '.k...kk...k.', '.kkkkkkkkkk.', '.k...kk...k.', '.kkkkkkkkkk.', '.....kk.....', 'kkkkkkkkkkkk', '.....kk.....', '.....kk.....'],
      ztor: ['nnnnn..nnnnn', 'n...n..n...n', 'nnnnn..nnnnn', 'n...n..n...n', 'nnnnn..nnnnn', 'n..........n', 'n..........n', 'n..........n', 'n..........n', 'n..........n', 'n..........n', 'n.........nn'],
      zregen: ['bbbbbbbbbbbb', '.....bb.....', '.....bb.....', 'bbbbbbbbbbbb', 'b....bb....b', 'b.bb.bb.bb.b', 'b....bb....b', 'b.bb.bb.bb.b', 'b....bb....b', 'b....bb....b', 'b....bb....b', 'b....bb...bb'],
      han: ['...rrr...rr.', '.........rr.', 'rrrrrrrr.rr.', '..rrrr...rr.', '.rr..rr..rrr', '.rr..rr..rrr', '..rrrr...rr.', '.........rr.', '.rr.........', '.rr.........', '.rrrrrrrrrr.', '.rrrrrrrrrr.'],
      euro: ['....gggggg..', '...gggggggg.', '..ggg....gg.', '..gg........', 'gggggggg....', '..gg........', '..gg........', 'gggggggg....', '..gg........', '..ggg....gg.', '...gggggggg.', '....gggggg..'],
      ain: ['...gggggg...', '..gggggggg..', '.ggg....gg..', '.gg.........', '.ggg........', '..gggggggg..', '.ggggggg....', 'ggg.........', 'gg..........', 'ggg......gg.', '.gggggggggg.', '..ggggggg...'],
    },
  };
  const size = S => LEVELS[S.level].n;
  // Bild als Farben je Feld ('' = leer), auf Wunsch gespiegelt
  function colors(level, pic, flip) { return PICS[level][pic].flatMap(r => (flip ? [...r].reverse() : [...r]).map(c => (c === '.' ? '' : c))); }
  // Alle Linien: erst die Zeilen, dann die Spalten, jeweils die Felder in Leserichtung
  const lines = n => [...Array(n).keys()].map(y => Array.from({ length: n }, (_, x) => y * n + x)).concat([...Array(n).keys()].map(x => Array.from({ length: n }, (_, y) => y * n + x)));
  const runs = cells => { const out = []; let k = 0; for (const c of [...cells, 0]) { if (c === 1) k++; else if (k) { out.push(k); k = 0; } } return out; };
  const clues = (level, pic, flip) => { const c = colors(level, pic, flip).map(q => (q ? 1 : 0)); return lines(LEVELS[level].n).map(l => runs(l.map(i => c[i]))); };

  // Eine Linie: Was folgt sicher aus den Zahlen und dem, was schon feststeht? null, wenn es keine Möglichkeit gibt
  function deduce(clue, cells) {
    const n = cells.length, m = clue.length, fit = new Map();
    const can = (i, k) => {                      // passen die Gruppen ab k in die Felder ab i?
      if (i >= n) return k === m;
      const key = i * 20 + k; if (fit.has(key)) return fit.get(key);
      const r = (cells[i] !== 1 && can(i + 1, k)) || (k < m && block(i, clue[k]) && can(i + clue[k] + 1, k + 1));
      fit.set(key, r); return r;
    };
    const block = (i, len) => { if (i + len > n) return false; for (let j = i; j < i + len; j++) if (cells[j] === 2) return false; return cells[i + len] !== 1; };
    if (!can(0, 0)) return null;
    const full = new Array(n).fill(false), empty = new Array(n).fill(false), seen = new Set();
    const walk = (i, k) => {
      const key = i * 20 + k; if (i >= n || seen.has(key)) return; seen.add(key);
      if (cells[i] !== 1 && can(i + 1, k)) { empty[i] = true; walk(i + 1, k); }
      if (k < m && block(i, clue[k]) && can(i + clue[k] + 1, k + 1)) { for (let j = i; j < i + clue[k]; j++) full[j] = true; if (i + clue[k] < n) empty[i + clue[k]] = true; walk(i + clue[k] + 1, k + 1); }
    };
    walk(0, 0);
    return cells.map((c, i) => (full[i] && !empty[i] ? 1 : empty[i] && !full[i] ? 2 : 0));
  }
  // Ganz lösen, nur mit einzelnen Linien; bleibt ein Feld offen, taugt das Bild nicht
  function solve(clue, n, val = new Array(n * n).fill(0)) {
    const all = lines(n); val = val.slice();
    for (let again = true; again;) { again = false; all.forEach((l, k) => { const r = deduce(clue[k], l.map(i => val[i])); if (r) r.forEach((v, j) => { if (v && !val[l[j]]) { val[l[j]] = v; again = true; } }); }); }
    return val;
  }

  // Einführung: ein Herz mit 5 × 5 Feldern. Je Schritt die Linien, um die es geht (0–4 Zeilen, 5–9 Spalten), und was auf ihnen jetzt sicher ist.
  // Der Test prüft, dass jeder Schritt wirklich allein aus diesen Linien folgt und am Ende das ganze Bild dasteht.
  const LESSON = { n: 5, rows: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], steps: [[1], [2], [5, 9], [0], [3], [6, 8], [4]] };
  function lesson() {
    const { n, rows, steps } = LESSON, colors = rows.flatMap(r => [...r].map(c => (c === '.' ? '' : c))), all = lines(n), clue = all.map(l => runs(l.map(i => (colors[i] ? 1 : 0)))), val = new Array(n * n).fill(0);
    return { n, colors, clue, all, steps: steps.map(on => {
      const sure = {};
      on.forEach(k => deduce(clue[k], all[k].map(i => val[i])).forEach((v, j) => { if (v && !val[all[k][j]]) sure[all[k][j]] = v; }));
      Object.entries(sure).forEach(([i, v]) => { val[i] = v; });
      return { on, sure };
    }) };
  }
  // Kann die Linie mit dem, was schon dasteht, überhaupt noch aufgehen?
  const possible = (S, k, all = clue(S)) => deduce(all[k], lines(size(S))[k].map(i => S.val[i])) !== null;

  const playing = S => S.status === 'neu' || S.status === 'laeuft';
  // Sind die ausgemalten Felder gespiegelt dieselben? Dann wäre es dasselbe Rätsel noch einmal, die Farben zählen dabei nicht
  const even = (level, pic) => !!LEVELS[level].plain || PICS[level][pic].every(r => { const f = r.replace(/[^.]/g, 'x'); return f === [...f].reverse().join(''); });
  const key = (pic, flip) => pic + ':' + flip;
  // Bilder, von denen es zwei Fassungen gibt, und wie viele davon in beiden gelöst sind (done: Liste aus key)
  function twins(level, done) { const all = Object.keys(PICS[level]).filter(p => !even(level, p)); return { all, both: all.filter(p => done.includes(key(p, 0)) && done.includes(key(p, 1))) }; }
  // seen: schon fertige Bilder dieser Stufe, done: gelöste Fassungen, last: zuletzt gemaltes Bild. Erst kommen neue Bilder, dann die Spiegelbilder,
  // die noch fehlen, dann alles wieder, nur nicht zweimal dasselbe hintereinander
  function create(level, rand, seen = [], done = [], last = '') {
    const any = list => list[Math.floor(rand() * list.length)], all = Object.keys(PICS[level]), fresh = all.filter(p => !seen.includes(p));
    let pick = null;
    if (!fresh.length) { const open = twins(level, done).all.flatMap(p => [0, 1].filter(f => !done.includes(key(p, f))).map(f => [p, f])), other = open.filter(([p]) => p !== last); if (open.length) pick = any(other.length ? other : open); }
    const [pic, flip] = pick || [any(fresh.length ? fresh : all.filter(p => p !== last)), !LEVELS[level].plain && rand() < .5 ? 1 : 0];
    return { v: 1, level, status: 'neu', t: 0, pic, flip, val: new Array(LEVELS[level].n ** 2).fill(0), undo: [] };
  }
  const clue = S => clues(S.level, S.pic, S.flip);
  const goal = S => colors(S.level, S.pic, S.flip).map(c => (c ? 1 : 0));
  const done = (S, k, all = clue(S)) => { const l = lines(size(S))[k]; return runs(l.map(i => S.val[i])).join() === all[k].join(); };
  const ready = S => { const c = clue(S); return c.every((_, k) => done(S, k, c)); };
  // Felder auf einen Wert setzen (ein Zug, den „Zurück“ im Ganzen zurücknimmt)
  function paint(S, cells, v) {
    if (!playing(S) || !isInt(v, 0, 2)) return false;
    const was = [...new Set(cells)].filter(i => isInt(i, 0, S.val.length - 1) && S.val[i] !== v).map(i => [i, S.val[i]]);
    if (!was.length) return false;
    was.forEach(([i]) => { S.val[i] = v; });
    S.undo.push(was); if (S.undo.length > 300) S.undo.shift();
    S.status = ready(S) ? 'gewonnen' : 'laeuft';
    return true;
  }
  function undo(S) {
    if (!playing(S) || !S.undo.length) return false;
    S.undo.pop().forEach(([i, v]) => { S.val[i] = v; });
    return true;
  }
  // Tipp: erst ein falsches Feld, sonst die Linie, aus der am meisten folgt
  function hint(S) {
    if (!playing(S)) return null;
    const want = goal(S), wrong = S.val.findIndex((v, i) => v && (v === 1) !== !!want[i]);
    if (wrong >= 0) return { wrong };
    const c = clue(S); let best = null;
    lines(size(S)).forEach((l, k) => {
      const r = deduce(c[k], l.map(i => S.val[i])), cells = l.filter((i, j) => r[j] === 1 && !S.val[i]), off = l.filter((i, j) => r[j] === 2 && !S.val[i]);
      const n = cells.length * 3 + off.length; if (n && (!best || n > best.n)) best = { line: k, cells, off, n };
    });
    return best;
  }
  function sanitize(raw) {
    if (!baseOk(raw, LEVELS) || typeof raw.pic !== 'string' || !Object.hasOwn(PICS[raw.level], raw.pic) || !isInt(raw.flip, 0, 1) || !intList(raw.val, LEVELS[raw.level].n ** 2, 0, 2)) return null;
    const S = { v: 1, level: raw.level, status: raw.status, t: raw.t, pic: raw.pic, flip: raw.flip, val: raw.val.slice(), undo: [] };
    return (S.status === 'gewonnen') === ready(S) && S.status !== 'verloren' ? S : null;
  }
  const forSave = S => ({ ...S, undo: [] });

  return { LEVELS, PICS, size, colors, lines, runs, clues, clue, lesson, possible, even, key, twins, goal, deduce, solve, create, done, paint, undo, hint, sanitize, forSave };
})();
