# Kurzweil – Hinweise für Claude

Sammlung kleiner Browserspiele auf einer Seite, technisch nach dem Vorbild von https://github.com/masa3418/archipel.
Repository: https://github.com/masa3418/kurzweil · Online: https://masa3418.github.io/kurzweil/ (GitHub Pages aus `main`, Root-Ordner).

## Zusammenarbeit

- Sprache: **Deutsch** – im Gespräch, in Kommentaren und Commit-Nachrichten. Die Spiele selbst sind zweisprachig (Deutsch/Englisch).
- Verständlich über das Ergebnis berichten, ohne Code-Fachjargon. Änderungen vorher im Browser prüfen.
- Neue Version nur auf Wunsch (Ablauf: [CONTRIBUTING.md](CONTRIBUTING.md#releases)).

## Grundsätze

Stehen in [CONTRIBUTING.md](CONTRIBUTING.md): keine Abhängigkeiten, kein Build, läuft per Doppelklick (`file://`), keine Bild-
oder losen Audiodateien (Ausnahmen: `favicon.svg`, `docs/uebersicht.png` fürs README), Regeln getrennt von der Oberfläche, eigene Namen und Grafik.
Dort steht auch, wie ein neues Spiel dazukommt; was es können muss, beschreibt der Kopf von `js/app.js`.

## Wichtige Zusammenhänge

- **Gemeinsamer Speicher:** Auf `masa3418.github.io` teilen sich Kurzweil und Archipel localStorage und Cache. Schlüssel nur über
  `Store` (Vorsilbe `kurzweil-`), Caches ebenso benennen, nie Fremdes löschen.
- **Skripte** teilen sich den globalen Namensraum, Reihenfolge in `index.html`: `data.js` (im Kopf), `toene.js`, `sfx.js`, `feier.js`, Regeln, Spiele, `app.js`.
  Nach den Spielen kommen `vorspieler.js` und `kino.js`. Jedes Spiel ist ein Objekt (`Minen`, `Solitaer`, `Sudoku`, `Doppelt`, `Schiffe`, `Schlange`, `Farbcode`, `Paare`,
  `Schatz`, `Kreuzwort`, `Gitter`, `Licht`, `Bilder`, `Wuerfel`, `Rennen`, `Golf`, `MauMau`, `Stellwerk`), die Regeln `MinenRegeln` usw. Neue Skripte auch in `CORE` von `sw.js`.
- **Partie** = einfaches Objekt mit `v, level, status, t` und den Feldern des Spiels, gespeichert unter `kurzweil-spiel-<id>`.
  Ändert sich der Aufbau unverträglich: `v` erhöhen, `sanitize` verwirft dann alte Partien.
- **Sieg:** Melodie und Ergebnisfenster kommen vom Rahmen; `api.party()` lässt Konfetti fallen (volles Bilderalbum, neue beste Fahrt).
  Jedes Spiel feiert mit eigenem Material über `Feier.run(…)` (`feier.js`): nie Klicks abfangen, das Ergebnis lesbar lassen, bei „weniger Bewegung“ nichts. `hideResult` räumt auf. Die nächste Stufe bietet der Rahmen nach jedem Sieg an (`nextLevel`). Bei Spielen mit Gegner bleibt der Ausgang der Titel, ein Rekord steht daneben.
- **Statistik:** „gespielt“ zählt beim ersten Zug (`api.started()`), nicht beim Öffnen. Welche Spalten ein Spiel hat, steht in seinem
  Feld `stats`; bei Punktespielen hält der Rahmen die Punkte auch fest, wenn eine Partie aufgegeben wird (`settle`).
- **Texte** werden beim Laden festgelegt; ein Sprachwechsel lädt die Seite neu.
- **Sudoku:** Der Generator nimmt Zahlen weg, solange der Logiklöser das Rätsel schafft. Das garantiert Eindeutigkeit und Lösbarkeit ohne
  Raten – den Löser deshalb nie durch Ausprobieren ergänzen.
- **Solitär:** Der Platz des Stapels gilt in `onDown` immer als „ziehen“, weil dort beim schnellen Tippen noch die vorige Karte fliegt.
  Die Leertaste zieht immer; Karten spielt man mit Enter (eine angeklickte Karte behält den Fokus).
- **Schiffe versenken:** Der Computer schummelt nicht – `aim` bekommt nur `view()` (Wissen aus den eigenen Schüssen), nie die Schiffe. Das so
  lassen. Beim Ändern die Staffelung messen (Test); gegen gleich starkes Spiel soll es etwa halb und halb stehen.
- **Computergegner** nur bei Spielen mit Glück oder verdeckter Information (Wunsch des Nutzers): Bei Spielen wie der früheren Viererreihe ist
  er entweder unschlagbar oder durchschaubar.
- **Schlange:** startet nach dem Laden immer in Pause; `halt()` ruft der Rahmen bei Fensterwechsel und Dialogen auf. Farben liest sie aus den
  CSS-Variablen (`recolor`).
- **Bilderrätsel:** `PICS` sind von Hand gezeichnet, je Zeichen ein Feld in seiner Farbe. Jedes muss sich allein aus einzelnen Linien lösen lassen (`deduce`, Test), dann ist es
  eindeutig. Das Album liegt unter `kurzweil-bilder-album`; `create` nimmt erst Bilder, die dort fehlen, danach die
  Spiegelbilder, die noch fehlen (gelöste Fassungen unter `kurzweil-bilder-fassungen`, `twins`). Die Stufe `zeichen` enthält Schriftzeichen und wird nie gespiegelt (`plain`).
  Die Regel erklärt sich nicht von selbst (Rückmeldung des Nutzers): Beim ersten Öffnen kommt die Einführung (`LESSON`, `teach`), Zahlen werden rot, wenn ihre Linie nicht mehr aufgehen kann (`possible`).
- **Fünf Würfel:** Der Computer entscheidet nur (`plan`), gewürfelt wird für alle mit `roll` – so lassen. „Schwer“ rechnet die Züge durch und verschenkt keine Felder unter `PAR`; die
  Stufen sollen im Schnitt etwa 180, 212 und 235 Punkte schaffen (Test). Geschützte Namen bekannter Würfelspiele nicht verwenden.
  Einführung (`LESSON`, feste Würfe auf einem eigenen Blatt) und Erklärung je Feld (`MORE`): Der Nutzer fand es für Anfänger zu komplex.
  Wer dran ist, muss man sofort sehen (Wunsch des Nutzers): Schild, Tisch und Würfel wechseln die Farbe (`p2`), nur ankreuzbare Felder sehen aus wie Knöpfe, die Spalte des Computers ist reine Anzeige. `leader` lässt die Summe des Führenden wackeln.
- **Überholspur:** Die Regeln rechnen in festen Schritten, Zufall kommt nur aus `seed` (Strecke) und `S.rng` (Hindernisse). Es muss immer ein Durchkommen geben: `busy` in `fill` verhindert, dass man
  einen Wagen genau dort einholt, wo schon etwas steht. Wer vorausschaut, kommt mehrere Kilometer weit, wer nicht lenkt, etwa einen (Test).
  Stur am Rand oder auf der Wiese zu bleiben darf sich nie lohnen (Wunsch des Nutzers, Test): Dort liegen Felsen (`verge`). Zeit gewinnt nur, wer etwas wagt (`turbo`, `knapp`). Bestenliste und schnellste
  Kilometerzeiten je Stufe unter `kurzweil-rennen-bestenliste` (`tidy`, `split`, `enter`); `trace` merkt sich die Bestzeit alle 100 m (`fine`), `gap` vergleicht laufend damit, immer mit dem Stand vom Start der Fahrt (`ghost`). Motor, Reifen und Zusammenstöße gefallen dem Nutzer sehr – so lassen. Landschaften stehen in `SCENES`, eigene Farben, dort auch Sonne und Schatten (`sun`, `shade`).
  Licht: `beams` hellt nachts den Boden auf, `lit` sagt, wie hell es irgendwo ist, `heaven` zeichnet den Himmel einmal vor (sonst ruckelt es auf schwachen Geräten; `fine` senkt dort die Auflösung).
  Schleudern auf Öl macht nicht unverwundbar, nur ein Zusammenstoß (Rückmeldung des Nutzers, Test).
- **Minigolf:** Bahnen als Daten in `COURSES` (`golf-regeln.js`), Feld 16 × 10, im Hochformat dreht nur die Oberfläche. Feste Rechenschritte, bewegte Hindernisse hängen nur an `S.clock`, also gleicher Schlag → gleicher Weg.
  Neue oder geänderte Bahnen müssen laut Test mit höchstens Par + 1 zu schaffen sein (`best` probiert Schläge aus, `field` misst den Weg zum Loch). Beim Zielen müssen vorn und hinten klar verschieden aussehen (Wunsch des Nutzers): vorn der Pfeil, hinten der Schläger (`arrow`); vor dem ersten Schlag macht ein Finger es vor (`teach`).
  Rekord sind die wenigsten Schläge (`low` in `Stats`), das Beste je Bahn liegt unter `kurzweil-golf-bahnen`.
- **Mau-Mau:** `decide` bekommt nur `view` (eigene Karten, Ablage, Kartenzahl der anderen), nie fremde Karten – so lassen (Test). Eigenheiten der Mitspieler in `CAST` (Regeln: Verhalten, Oberfläche: Gesicht und Sprüche); jeder soll schlagbar sein, gegen einen
  Gegner etwa halb und halb. Hausregeln liegen unter `kurzweil-maumau-regeln` und gelten je Partie (`S.rules`). Kartenbilder teilt es sich mit dem Solitär (CSS `:is(.so, .mm)`).
- **Stellwerk:** Gleispläne in `PLANS`; von jeder Einfahrt muss jedes Ziel erreichbar sein (Test). Lokführer bremsen vor Signal, Kuh und Vordermann, aber nicht für Züge aus der anderen Richtung einer Einmündung – sonst wären Signale überflüssig.
  `advise` ist der umsichtige Fahrdienstleiter für Vorspieler und Test: zügig soll er jede Schicht schaffen, gemächlich den Knotenbahnhof meist nicht.
  **Dienstwoche** (Stufe `woche`): sieben Schichten zu je `DAY` Sekunden in `WEEK`, Bahnhof und Besonderheit (`has`) je Tag, Geduld geht mit; zwischen den Tagen ist `S.rest` wahr, `morning` beginnt den nächsten.
  Den Gleisplan immer über `plan(S)` holen, nie über `S.level`. Ziel: flink fast immer, durchschnittlich etwa ein Drittel, gemächlich kaum (Test). Im Nebel darf auch `advise` das Ziel nicht kennen (`known`).
  Klang (Wunsch des Nutzers): tief und schwer wie ein beladener Zug über Schwellen, nie hell; jede Zugart eigen (`gueter`, `regio`, `eil`), mehrere zugleich.
- **Fahrgeräusche** (alles, was sich bewegt, soll man leise hören, Wunsch des Nutzers): Motor im Rennspiel, Gleiten der Schlange, Züge im Stellwerk, Rollen beim Minigolf: `Sfx.motor(v, name)` spielt die Aufnahme aus `LOOPS` (`soft` = wird mit dem Tempo auch leiser) als leise Schleife, die Tonhöhe folgt dem Tempo; `null` hält alle an, `null` mit Namen nur diese (Pause, Ende, Fensterwechsel). Neue Aufnahme → `loop` in `LOOPS` anpassen.
- **Schatzgräber:** Zufall kommt nur aus dem Erzeugen und aus `S.rng` (Tage `DAWN`, Kisten `CRATE`, Erdstöße, Fundstücke); `S.still` schaltet ihn für Musterlösung und
  Tests ab. Nach jedem Zug bewegt `tick` die Welt (Lunte, Geröll, Wasser, Lava, Erdstoß). Die kleine Welt ist die einfache Fassung ohne Gefahren, Rucksack und
  Fundstücke (`room(S)` = 0) und soll so bleiben. Größere Welten verwirft der Generator, wenn die Musterlösung (`solve`, kennt alle Felder) sie nicht schafft.
  Rechtzeitig umkehren allein soll nicht reichen (Wunsch des Nutzers): Der Rückweg kann einbrechen, aber nie direkt neben einem und höchstens an zwei Stellen.
  Was ein Feld kostet, immer über `step`/`work`/`hitsFor` fragen (Fundstücke ändern es). Offene Entscheidungen (`offer`, `trade`, `gate`) halten das Spiel an
  (`waiting`). Expedition (`layers`): `descend` baut die nächste Schicht, bei Unglück oder Aufgabe zählt die halbe Punktzahl (`score`).
  Nach jeder Änderung an Kraft, Preisen, Fundstücken oder Gefahren `node tools/schatz-messen.js 60` laufen lassen; Ziel für den umsichtigen Testspieler: klein 100 %,
  mittel etwa 70 bis 80, groß etwa 50, Abgrund etwa 30 bis 35 % Siege; mit `TIEF=99` (kehrt nie heim) endet die Expedition meist in Schicht 6 bis 8.
  Eingaben werden zu einem `plan`, den `loop` abarbeitet; Treffer, Warnungen und frisch gelockertes Geröll brechen ihn ab. Neue Felder der Partie auch in `fresh` und
  `sanitize` eintragen, mit Vorgabe für ältere Partien. `climb` am Spiel macht die nächste Stufe nach einem Sieg zum Hauptknopf (hier und beim vollen Bilderalbum).
- **Worträtsel:** Kreuzworträtsel und Wörtergitter teilen sich `woerter.js` (Listen je Sprache, nur A–Z, keine Umlaute, auch kein SS für ß) und `wortnetz.js`.
  Die Partie merkt sich ihre Sprache (`lang`); ein unberührtes Rätsel in der anderen Sprache ersetzt `openGame`, zu einem angefangenen zeigt `#other` einen Hinweis; gespeicherte Rätsel brauchen ihre Wörter weiter in der Liste – entfernte Wörter machen
  angefangene Partien ungültig. Unerwünschte Wörter deshalb nicht löschen, sondern in `WOERTER_ALT` eintragen. In der deutschen Liste nur Wörter,
  die im Deutschen wirklich üblich sind (Wunsch des Nutzers). Das Wörtergitter verwirft Netze ohne eindeutige Lösung (`arrangements`).
  Welches Wort wo steht, dort immer über `placed` fragen: Es kennt auch Wörter, die sich aus den kreuzenden ergeben; `S.place` sind nur die selbst eingesetzten.
  Rätsel leben von den Kreuzungen (Wunsch des Nutzers): `build` legt Wörter auch dicht nebeneinander und bessert das Netz viele Male nach; der
  Test prüft eine Mindestdichte. Das Kreuzworträtsel baut im Stil `misch` (4 bis 8 Buchstaben, wenige mit 3), das Wörtergitter im
  Stil `lang` (`STYLES`): meist 6 bis 8 Buchstaben, kürzere weniger, ab 9 nur als Ausnahme-Paar (`rare`). Dort darf keine Wortlänge nur einmal vorkommen, auch nicht ohne das vorgegebene Wort (Wunsch des Nutzers).
- **Lichtermeer** muss sich selbst erklären (Wunsch des Nutzers): `advice` nennt immer den nächsten Schritt, `shown` blendet Neues erst ein, wenn es
  gebraucht wird. Wer nur den Hinweisen folgt, gewinnt (Test) – bei neuen Käufen oder Erfindungen beide mitpflegen, Texte in `TIPS`.
  **Werkstatt** (Abschnitt 1) soll echte Entscheidungen haben (Wunsch des Nutzers): Städte (`TOWNS`), zwei Sorten (`kind`: Licht gegen Geld), Scheidewege (`or` in
  `IDEAS`) und Aufträge (`JOBS`). Beim Abstimmen `node tools/licht-messen.js 6 normal`: Je Stadt soll ein anderer Weg gewinnen, jede der sechs Erfindungen
  irgendwo richtig sein, keiner hoffnungslos; feste Sorte oder keine Aufträge sollen deutlich länger dauern, das Geschenk der Imkerin nie nötig sein.
  **Land** (Abschnitt 2): Karte in `S.map` (`survey`, nur in diesem Abschnitt), Leitungen `roads` als `[Ort, Ort, Zustand]` mit 0 = frei, 1 = heil, 2 = gerissen (Orte einer Leitung nur über `at` prüfen, nie mit `includes`), Bitten der Orte (`wish`), Stürme mit
  Vorwarnung (`guard` sichert). Es soll ähnlich viel zu tun sein wie bei den Aufträgen (gefällt dem Nutzer). Die Tafel neben der Karte behält ihren Vorschlag, bis er erledigt
  ist, und Bitte und Sturm haben feste Plätze – sonst tippt man daneben. Messen wie oben: Planlos soll mindestens ein Fünftel länger dauern, alle vier Wege ähnlich gut sein.
  **Himmel** (Abschnitt 3): `S.heaven` ist das laufende Sternbild (`FIGURES`: Punkte und Linien, manche mit losen Teilen; `shape` setzt in der langen Fassung auf lange Linien noch Sterne, immer über
  `pointsOf`/`linksOf` fragen). Es soll genug zu tun sein (Wunsch des Nutzers): Jeder helle Stern hat eine Aufgabe (`TASKS`, `task`), deren Wert vom Platz abhängt – Nest braucht helle Nachbarn, Linse dunkle,
  Wache schützt Nachbarn –, umteilen ist billig (`assign`, `nextSwap`). Dazu Wünsche (`HOPE`, `wish`) und je Bild etwas Neues (`DUSK` Schatten, `SHOWER` Schnuppen zu dritt, `ECLIPSE` Finsternis `front`).
  Boten wachsen begrenzt (`room`), am schnellsten halb voll: Ohne diese Grenze wäre „alles aufsparen und am Schluss zünden“ das Beste und man wartete nur. Preise nie über 90 % von `room`, sonst bleibt man stecken.
  Messen wie oben: Aufgaben nach Zufall oder immer dieselbe sollen spürbar länger dauern (Test), alles planlos etwa die Hälfte, alle vier Wege ähnlich gut. `cloud` und `share` in der Partie sind nur noch Altlasten.
  Zufall (Begebenheiten, Sternbilder zur Wahl, Schnuppen, Schatten) kommt nur aus `S.rng`. Begebenheiten dürfen keine Partie ruinieren (Test).
  Der Sternenatlas liegt unter `kurzweil-sternenatlas`; `S.atlas` ist der Stand beim Start der Partie. Neue Sternbilder brauchen Werte in
  `SIGNS` und Name, Vorteil und Zeichnung in `SKY`. Ein voller Atlas soll eine Partie nur um etwa 15 bis 30 % verkürzen.
  Angezeigte Raten gelten je echter Sekunde (`per`). `tick` rechnet beliebig lange Zeitsprünge (Hintergrund, Abwesenheit bis 30 min). Werte zum Abstimmen stehen oben in
  `licht-regeln.js`; der Test spielt beide Längen durch und prüft die Dauer (kurz 8–18, lang 25–48 Minuten).
- **Knöpfe der Leiste** (`api.tools`) baut der Rahmen nur neu, wenn sich etwas ändert – sonst ginge ein Klick während des Spiels verloren.
- **Klänge:** Kurze Klicks erzeugt `sfx.js` selbst (`SOUNDS`), Aufnahmen (`SAMPLES`) stehen in `toene.js`. Sie passen zum Material (Papier, Holz, Erde, Wachs), sind dumpf statt hell und umso
  leiser, je öfter man sie hört. Vor der ersten Eingabe bleibt `play` stumm. `karte` nur für echte Spielkarten,
  sonst `schieben`; im Schatzgräber `graben` für Erde, `hacke` für Schläge auf Stein, `bruch`, wenn er nachgibt (dumpf und kurz: Der erste, helle Ton
  gefiel dem Nutzer nicht). Melodien am Partieende warten auf laute Klänge davor (`LINGER`). Bedient wird alles über den Knopf in
  der Kopfzeile (`#audio`, `updateAudio` in `app.js`).
- **Musik:** `js/musik.js` ist der Ersatz, wenn nichts anderes da ist („Leises Trio“, Geschmack des Nutzers: leiser, beschwingter Kammerjazz im Hintergrund), absichtlich
  nicht in `index.html` und `CORE`: Musik wird erst mit der ersten Eingabe geladen (sie ist von Anfang an ein, Wunsch des Nutzers; Browser erlauben Ton erst dann), `pack.js` bettet sie in die Offline-Datei ein. Weitere Stücke
  liegen in `musik/` und stehen in `FILES` (`sfx.js`); die Webseite lädt sie einzeln, in Zufallsfolge (`draw`; gespeichert sind nur
  die abgewählten Stücke), `pack.js` macht daraus `kurzweil-musik.paket`. Am Rechner läuft sie
  im Hintergrund weiter (Wunsch des Nutzers), am Handy nicht; Töne schweigen dort immer. Ist ein
  Stück nicht erreichbar, springt der Ersatz ein. Aufbau der Dateien: CONTRIBUTING.md; das Format beibehalten, damit neue Pakete auch mit
  älteren Offline-Fassungen laufen.
- **Altes Radio** ist die Standardmusik (Wunsch des Nutzers): eine von zwei Listen im Player (`listOf`, `Sfx.list`). Beim Öffnen eines Spiels beginnt sein
  Lied (`THEMES`, `theme`), danach geht es zufällig weiter. Achtzehn Lieder mit Gesang in `radio/`, zu jedem Spiel eines, vom Nutzer mit Suno erzeugt (Bezahl-Abo), Texte von
  Claude. Sie laufen einmal durch (`once`), dann kommt das nächste. Eigene Lizenz (`radio/LIZENZ.md`, nicht MIT), der Vermerk „made with suno“ in den MP3s
  muss bleiben (Test). Offline ein eigenes Paket, damit `kurzweil-musik.paket` unverändert bleibt. Umwandeln: `tools/musik.py lied`.
  In neuen Texten und Titeln keine Künstler, fremden Liedzeilen oder fremden Spiele nennen.
- **Musikkino** (`#kino`, `js/kino.js`, Wunsch des Nutzers): Player, dazu spielt sich das Spiel zum Lied von selbst. Kein Film, sondern die echten Oberflächen
  mit eigener `api` (`show: true`: speichert und zählt nichts – so lassen, Test). `game` und `S` sind dabei leer. Was gezogen wird, entscheidet
  `vorspieler.js` (ohne Oberfläche, im Test durchgespielt, auch für `tools/schatz-messen.js`). Ändert sich eine Spieloberfläche, die Handgriffe (`DO`) mitprüfen.
  Die Leinwand hat feste Höhe und wird im Ganzen skaliert. Mit Absicht Fehler und Humor in den Untertiteln (`LINES`, beide Sprachen): Der Nutzer mag, dass dort niemand perfekt spielt; jeder Vorspieler hat seine Schwächen (`oops`, `slip`, `think`, Test).
- **Stücke tauschen:** Die zwölf Zusatzstücke sind nach Messwerten gewählt, der Nutzer hat sie noch nicht alle angehört. Zu jedem gibt es sechs
  fertige Varianten, die der Nutzer als Archiv aufbewahrt (`kurzweil-varianten-1.zip`, `-2.zip`, Dateien wie `08a-koto.js`). Eingebaut sind 01b, 02c,
  03a, 04b, 05a, 06b, 07f, 08f, 09f, 10b, 11f, 12d. Zum Tauschen die Datei ohne Nummer nach `musik/` legen (`koto.js`), Stil im README anpassen.
- **Herkunft der Klänge:** Die Aufnahmen stammen aus Stable Audio 3.0 (API, 8 Credits je Ton); der Hinweis „mit KI
  erzeugt“ im README ist nach deren Bedingungen nötig, wenn man nicht das Gegenteil behaupten will – stehen lassen.
  Derselbe Hinweis samt Lizenzen steht in den Einstellungen (Wunsch des Nutzers, Test).
- **Verweise** auf Archipel und Rechtsdrall stehen in `index.html` (`#links`) und im README.
- **Namen:** „Vier gewinnt“, „Minesweeper“, „Tetris“, „Memory“, „Mastermind“, „Minecraft“, „Universal Paperclips“ usw. nicht verwenden, auch nicht die typische Farbgebung der Originale.
- **Wischtests mit Playwright:** Touch-Bewegungen mit kleinen Pausen senden. Bei einer Bewegung ohne Zeitabstand verschluckt Chromium den
  nächsten Klick – auch auf fremden Seiten, kein Fehler von Kurzweil.
- **`addInitScript` nicht zusammen mit `file://` und localStorage** benutzen: Greift das Testskript vor dem Laden zu, sieht die Seite nach
  einem Neuladen manchmal einen leeren Speicher (Chromium, auch bei einer leeren Seite ohne unseren Code). Über http tritt das nicht auf.
- **Tipps im Solitär** dürfen nicht im Kreis laufen (Test) – neue Zugarten in `hint` nur, wenn sie die Partie voranbringen.

## Testen

- `node tools/test.js` – Regeln, Speicherprüfung, Dateilisten. `node tools/pack.js` – Offline-Fassung nach `dist/`.
- Oberfläche von Hand oder mit Playwright im Browser prüfen: `node tools/serve.js .`, dann http://localhost:8765. `S` (Partie) und `game`
  sind in der Konsole erreichbar. Immer auch Handybreite (390 px), dunkel und Englisch ansehen.
