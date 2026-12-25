'use strict';
// ---------------------------------------------------------------------------
// Wörter und Fragen für Kreuzworträtsel und Wörtergitter, je Sprache eine Liste. Alles selbst geschrieben.
// Eine Zeile je Wort: WORT|Frage. Nur A–Z, 3 bis 11 Buchstaben, ohne Umlaute und ß (sonst Streit um AE oder Ä), jedes Wort einmal.
// Neue Wörter einfach ergänzen – tools/test.js prüft die Form.
// ---------------------------------------------------------------------------
const WOERTER = (() => {
  const de = `
AAL|Schlangenförmiger Fisch
ABC|Die ersten drei Buchstaben
ABEND|Tageszeit vor der Nacht
ABENTEUER|Aufregendes Erlebnis
ABITUR|Schulabschluss am Gymnasium
ACHT|Zahl mit zwei Kreisen
ADLER|Großer Greifvogel
ADVENT|Vier Wochen vor Weihnachten
AFFE|Kletternder Verwandter des Menschen
AFRIKA|Erdteil mit der Sahara
AGENT|Beruf von James Bond
AHNE|Vorfahr
AHORN|Baum auf der Flagge Kanadas
AKKORD|Mehrere Töne zugleich
AKKU|Er muss ans Ladekabel
AKTE|Mappe voller Unterlagen
AKTIE|Anteil an einer Firma
ALARM|Warnsignal
ALBUM|Buch für Fotos
ALGE|Pflanze im Wasser
ALLEE|Straße mit Bäumen auf beiden Seiten
ALPEN|Höchstes Gebirge in Europa
ALTAR|Tisch in der Kirche
AMBOSS|Unterlage des Schmieds
AMEISE|Fleißiges Insekt mit eigenem Staat
AMERIKA|Kolumbus segelte dorthin
AMPEL|Regelt den Verkehr in drei Farben
AMSEL|Schwarzer Singvogel
AMT|Behörde
ANANAS|Tropenfrucht mit Schopf
ANGEL|Damit fängt man Fische
ANKER|Hält das Schiff fest
ANTENNE|Sie empfängt Radiowellen
ANTWORT|Sie folgt auf die Frage
ANZUG|Jacke und Hose aus einem Stoff
APFEL|Er fällt nicht weit vom Stamm
APOTHEKE|Hier gibt es Medikamente
APRIL|Monat mit launischem Wetter
AQUARIUM|Glasbecken für Fische
ARBEIT|Tätigkeit im Beruf
ARENA|Kampfplatz im alten Rom
ARM|Er endet an der Hand
ARZT|Er behandelt Kranke
ASCHE|Rest des Feuers
ASIEN|Größter Erdteil
AST|Teil des Baumes
ATEM|Man hält ihn beim Tauchen an
ATHEN|Stadt mit der Akropolis
ATLAS|Buch voller Landkarten
ATOM|Winziger Baustein der Materie
AUFZUG|Er erspart das Treppensteigen
AUGE|Sinnesorgan zum Sehen
AUGUST|Monat mit Sternschnuppen
AUSTER|Muschel, in der Perlen wachsen
AUTO|Fahrzeug mit vier Rädern
AXT|Werkzeug zum Holzhacken
BABY|Es liegt im Kinderwagen
BACH|Kleiner Wasserlauf
BAD|Raum mit Wanne
BAGGER|Er hebt Gruben aus
BAHNHOF|Hier halten Züge
BALKON|Freisitz an der Wohnung
BALL|Rundes Sportgerät
BALLETT|Tanz auf Zehenspitzen
BALLON|Er steigt mit Gas in die Luft
BAMBUS|Lieblingsspeise des Pandas
BANANE|Krumme gelbe Frucht
BAND|Gruppe von Musikern
BANK|Sitzplatz im Park
BART|Haare am Kinn
BASILIKUM|Kraut auf der Pizza
BASS|Tiefste Männerstimme
BATTERIE|Sie versorgt die Taschenlampe
BAUER|Schwächste Figur beim Schach
BAUM|Er hat Stamm und Krone
BAYERN|Bundesland mit München
BECHER|Trinkgefäß ohne Henkel
BEERE|Kleine Frucht am Strauch
BEIN|Körperteil zum Laufen
BERG|Hohe Erhebung
BERLIN|Hauptstadt an der Spree
BESEN|Damit wird gekehrt
BESTECK|Messer, Gabel und Löffel
BETT|Möbel zum Schlafen
BIBER|Nager, der Dämme baut
BIENE|Sie macht Honig
BIER|Getränk aus Hopfen und Malz
BIKINI|Zweiteilige Badekleidung
BILD|Es hängt im Rahmen
BINGO|Ruf beim Zahlenspiel
BIRNE|Obst und Leuchtmittel
BISON|Wildrind in Nordamerika
BLATT|Es fällt im Herbst
BLEI|Schweres, weiches Metall
BLEISTIFT|Er lässt sich ausradieren
BLITZ|Er kommt vor dem Donner
BLUME|Pflanze mit Blüte
BLUT|Rote Flüssigkeit in den Adern
BOGEN|Er schießt Pfeile ab
BOHNE|Hülsenfrucht
BOHRER|Werkzeug des Zahnarztes
BONBON|Süßes zum Lutschen
BOOT|Kleines Wasserfahrzeug
BOXER|Sportler mit dicken Handschuhen
BRAND|Einsatz für die Feuerwehr
BRAUT|Sie trägt ein weißes Kleid
BREMSE|Sie hält das Fahrrad an
BREZEL|Verschlungenes Laugengebäck
BRIEF|Post im Umschlag
BRILLE|Sehhilfe mit zwei Gläsern
BRISE|Leichter Wind am Meer
BROKKOLI|Gemüse, das wie kleine Bäume aussieht
BROT|Es kommt vom Bäcker
BRUDER|Männlicher Verwandter
BRUNNEN|Tiefer Schacht mit Wasser
BRUST|Hier schlägt das Herz
BUCH|Es besteht aus vielen Seiten
BUCHE|Baum mit glatter grauer Rinde
BUCHSTABE|Teil des Alphabets
BUCHT|Einbiegung der Küste
BURG|Wohnsitz der Ritter
BUS|Er hält an der Haltestelle
BUTTER|Brotaufstrich aus Milch
BUTTERBROT|Einfacher Pausensnack
CAMPING|Urlaub mit Zelt
CELLO|Es wird im Sitzen gestrichen
CHAMPIGNON|Beliebter weißer Speisepilz
CHEF|Er leitet die Firma
CHINA|Land mit einer sehr langen Mauer
CHOR|Viele Stimmen singen zusammen
CLOWN|Spaßmacher im Zirkus
COMIC|Geschichte in Bildern mit Sprechblasen
COMPUTER|Elektronischer Rechner
COUSIN|Sohn der Tante
DACH|Oberster Teil des Hauses
DACKEL|Hund mit kurzen Beinen
DAME|Brettspiel und Schachfigur
DAMM|Er schützt vor Hochwasser
DAMPF|Er kommt aus dem Kochtopf
DATTEL|Frucht der Wüstenpalme
DATUM|Tag, Monat und Jahr
DAUMEN|Dicker Finger
DECKE|Sie hält im Bett warm
DEICH|Schutzwall an der Nordsee
DELFIN|Kluges Säugetier im Meer
DETEKTIV|Beruf von Sherlock Holmes
DEZEMBER|Letzter Monat des Jahres
DIAMANT|Härtester Edelstein
DIEB|Er stiehlt
DIENSTAG|Zweiter Tag der Woche
DILL|Kraut zum Gurkensalat
DINOSAURIER|Ausgestorbene Riesenechse
DIPLOM|Urkunde für einen Abschluss
DIRIGENT|Er leitet das Orchester
DISTEL|Stachelige Pflanze am Wegrand
DOM|Große Kirche, etwa in Köln
DONNER|Er folgt auf den Blitz
DORF|Kleiner Ort
DORN|Spitzer Teil der Rose
DOSE|Behälter aus Blech
DRACHE|Feuerspeiendes Fabelwesen
DRAHT|Metall in Fadenform
DREHORGEL|Kasten mit Kurbel und Musik
DREI|Aller guten Dinge
DREIECK|Form mit drei Ecken
DSCHUNGEL|Heimat von Mogli
DUETT|Gesang zu zweit
DUFT|Angenehmer Geruch
DUNKEL|Gegenteil von hell
DURST|Verlangen nach Trinken
ECHO|Es ruft aus den Bergen zurück
ECKE|Ein Quadrat hat vier davon
EFEU|Immergrüne Kletterpflanze
EHE|Bund fürs Leben
EICHE|Knorriger Laubbaum, Sinnbild der Stärke
EICHEL|Frucht, die Schweine mögen
EIDECHSE|Sie wirft bei Gefahr den Schwanz ab
EIERUHR|Sie klingelt beim Kochen
EILE|Große Hast
EIMER|Gefäß mit Henkel
EINHORN|Fabeltier in Pferdegestalt
EINS|Beste Schulnote
EIS|Gefrorenes Wasser
EISBERG|Er versenkte die Titanic
EISEN|Metall, das rosten kann
ELCH|Großer Hirsch in Schweden
ELEFANT|Graues Tier mit Rüssel
ELF|So viele spielen in einer Fußballmannschaft
ELLBOGEN|Gelenk am Arm
ELSTER|Diebischer Vogel
ELTERN|Mutter und Vater
ENERGIE|Kraft zum Antrieb
ENGEL|Himmelsbote mit Flügeln
ENGLAND|Land mit Linksverkehr und Teezeit
ENKEL|Kind des Kindes
ENTE|Schwimmvogel, der quakt
ERBSE|Kleine grüne Kugel aus der Schote
ERDBEBEN|Dabei wackelt der Boden
ERDBEERE|Rote Frucht mit Punkten
ERDE|Unser Planet
ERDNUSS|Knabberei, die unter dem Boden wächst
ERFINDER|Daniel Düsentrieb ist einer
ERNTE|Sie wird im Herbst eingebracht
ESEL|Graues Tier, das als störrisch gilt
ESSEN|Mahlzeit und Stadt im Ruhrgebiet
ESSIG|Saures für den Salat
ETAGE|Stockwerk
EULE|Nachtvogel mit großen Augen
EURO|Währung vieler Länder
EUROPA|Unser Erdteil
FABEL|Geschichte mit sprechenden Tieren
FABRIK|Hier wird Ware hergestellt
FACKEL|Brennender Stab
FADEN|Er kommt durchs Nadelöhr
FAHNE|Sie weht am Mast
FAHRRAD|Es hat Pedale und eine Klingel
FALKE|Schneller Greifvogel
FALLE|Darin sitzt manchmal die Maus
FALLSCHIRM|Er bremst den Sprung aus dem Flugzeug
FAMILIE|Eltern und Kinder
FARBE|Rot oder Blau zum Beispiel
FARN|Pflanze ohne Blüten im Wald
FASAN|Hühnervogel mit langen Schwanzfedern
FASCHING|Zeit der Kostüme
FASS|Behälter für Wein oder Bier
FAUST|Geballte Hand
FEBRUAR|Kürzester Monat
FEDER|Leichtes Kleid der Vögel
FEE|Sie erfüllt drei Wünsche
FEIGE|Süße Frucht aus dem Süden
FEILE|Werkzeug zum Glätten
FELD|Acker des Bauern
FELL|Haarkleid der Tiere
FELS|Großes Gestein
FENSTER|Öffnung mit Glasscheibe
FERIEN|Schulfreie Zeit
FERSE|Hinterer Teil des Fußes
FEST|Feier
FEUER|Es brennt im Kamin
FICHTE|Häufiger Nadelbaum
FIEBER|Zu hohe Körpertemperatur
FILM|Er läuft im Kino
FINGER|Davon hat jede Hand mehrere
FINK|Kleiner Singvogel
FINNLAND|Land der tausend Seen
FISCH|Tier mit Kiemen
FLAMINGO|Rosa Vogel auf einem Bein
FLASCHE|Gefäß mit engem Hals
FLEDERMAUS|Sie schläft kopfüber
FLIEDER|Duftender Strauch im Mai
FLIEGE|Lästiges Insekt und Halsschmuck
FLOH|Kleiner Blutsauger, der weit springt
FLOSSE|Damit steuert der Fisch
FLUGZEUG|Es startet und landet
FLUSS|Er mündet ins Meer
FLUT|Gegenteil von Ebbe
FORELLE|Speisefisch in klaren Bächen
FOTO|Bild aus der Kamera
FRAGE|Sie endet mit einem besonderen Satzzeichen
FRANKREICH|Land des Baguettes
FREITAG|Letzter Schultag der Woche
FREUND|Jemand, den man gern hat
FRIEDEN|Gegenteil von Krieg
FRISEUR|Er schneidet Haare
FROSCH|Er quakt am Teich
FRUCHT|Apfel oder Birne
FUCHS|Schlaues Tier mit rotem Fell
FUNKE|Er springt vom Feuer
GABEL|Besteck mit Zinken
GALAXIE|Sternsystem wie die Milchstraße
GANS|Schnatternder Vogel
GARAGE|Hier steht das Auto
GARDEROBE|Hier hängen die Jacken
GARTEN|Hier wachsen Blumen und Gemüse
GAST|Er wird eingeladen
GEBIRGE|Alpen oder Anden
GEDICHT|Text in Versen
GEHEIMNIS|Man darf es nicht verraten
GEIER|Vogel, der Aas frisst
GEIGE|Streichinstrument mit vier Saiten
GELB|Farbe der Zitrone
GELD|Es steckt im Portemonnaie
GENERAL|Hoher Offizier
GESCHENK|Es liegt unter dem Weihnachtsbaum
GESICHT|Augen, Nase und Mund
GESPENST|Es spukt um Mitternacht
GEWEIH|Kopfschmuck des Hirsches
GEWITTER|Unwetter mit Blitz und Donner
GIFT|Gefährlicher Stoff
GIPFEL|Oberster Punkt des Berges
GIPS|Er hilft beim gebrochenen Bein
GIRAFFE|Tier mit sehr langem Hals
GITARRE|Instrument mit sechs Saiten
GITTER|Stäbe vor dem Fenster
GLAS|Zerbrechliches Trinkgefäß
GLATZE|Kopf ohne Haare
GLETSCHER|Ewiges Eis in den Bergen
GLOBUS|Erdkugel für den Schreibtisch
GLOCKE|Sie läutet im Kirchturm
GNOM|Kleiner Erdgeist
GOLD|Edelmetall für den ersten Platz
GONG|Er beendet die Boxrunde
GORILLA|Größter Menschenaffe
GRAF|Adeliger
GRAS|Es wächst auf der Wiese
GRAU|Mischung aus Schwarz und Weiß
GRENZE|Sie trennt zwei Länder
GRIECHE|Bewohner von Kreta
GRILLE|Sie zirpt im Sommer
GRUBE|Wer andern eine gräbt
GUMMI|Material des Autoreifens
GURKE|Grünes Gemüse für den Salat
GURT|Man legt ihn im Auto an
HAAR|Es wächst auf dem Kopf
HABICHT|Greifvogel im Wald
HAFEN|Hier legen Schiffe an
HAFER|Getreide für Pferde
HAGEL|Niederschlag aus Eiskörnern
HAHN|Er kräht am Morgen
HAI|Raubfisch mit vielen Zähnen
HALLE|Großer Raum zum Turnen
HALM|Trinkhilfe im Glas
HALS|Er verbindet Kopf und Körper
HAMMER|Damit schlägt man Nägel ein
HAMSTER|Kleiner Nager mit Backentaschen
HAND|Sie hat fünf Finger
HANDTUCH|Damit trocknet man sich ab
HANDY|Telefon für die Hosentasche
HARFE|Großes Zupfinstrument
HARZ|Klebriger Saft und deutsches Gebirge
HASE|Er hat lange Ohren
HAUS|Gebäude zum Wohnen
HAUT|Größtes Organ des Menschen
HECHT|Raubfisch im Teich
HEFE|Sie lässt den Teig aufgehen
HEFT|Darin schreiben Schüler
HEIDE|Lila blühende Landschaft
HEIZUNG|Sie macht die Wohnung warm
HELD|Mutiger Mann in der Sage
HELM|Er schützt den Kopf
HEMD|Kleidungsstück mit Knöpfen
HENNE|Sie legt Eier
HERBST|Jahreszeit der bunten Blätter
HERD|Darauf wird gekocht
HERING|Speisefisch und Zeltnagel
HERZ|Es schlägt in der Brust
HEU|Getrocknetes Gras
HEUSCHRECKE|Insekt mit kräftigen Sprungbeinen
HEXE|Sie reitet auf dem Besen
HIMBEERE|Rote Waldfrucht
HIMMEL|Dort ziehen die Wolken
HIRSCH|Waldtier mit Geweih
HIRSE|Getreide mit sehr kleinen Körnern
HIRTE|Er bewacht die Schafe
HITZE|Sehr hohe Temperatur
HOBEL|Werkzeug des Tischlers
HOCHZEIT|Zwei sagen Ja
HOCKER|Sitz ohne Lehne
HOLLAND|Land der Tulpen und Windmühlen
HOLZ|Material vom Baum
HONIG|Süßes aus dem Bienenstock
HORN|Blasinstrument und Waffe des Stiers
HOSE|Kleidungsstück mit zwei Beinen
HOTEL|Haus für Reisende
HUMMEL|Dicke, pelzige Verwandte der Biene
HUMMER|Edles Krustentier
HUND|Bester Freund des Menschen
HUNGER|Der Magen knurrt dabei
HUPE|Lautes Signal am Auto
HUT|Kopfbedeckung mit Krempe
IDEE|Einfall
IGEL|Stacheliges Tier
IMKER|Er versorgt die Bienen
INDIEN|Land mit dem Tadsch Mahal
INGWER|Scharfe Knolle für den Tee
INSEKT|Tier mit sechs Beinen
INSEL|Land mitten im Wasser
IRLAND|Grüne Insel in Europa
ISLAND|Insel mit Geysiren und Vulkanen
ITALIEN|Land in Stiefelform
JACKE|Man zieht sie draußen über
JAGUAR|Gefleckte Raubkatze in Südamerika
JAHR|Es hat zwölf Monate
JANUAR|Erster Monat
JAPAN|Land der aufgehenden Sonne
JEANS|Hose aus blauem Stoff
JOGHURT|Milchspeise im Becher
JOKER|Karte, die jede andere ersetzt
JUBEL|Laute Freude
JULI|Sommermonat vor dem August
JUNGE|Männliches Kind
JUNI|In diesem Monat beginnt der Sommer
JURY|Sie vergibt die Punkte
JUWEL|Kostbarer Edelstein
KABEL|Es führt Strom
KABINE|Raum auf dem Schiff
KAFFEE|Schwarzes Getränk, das munter macht
KAISER|Herrscher über einem König
KAKAO|Heißes Getränk aus Schokolade
KAKTUS|Stachelige Wüstenpflanze
KALB|Junges der Kuh
KALENDER|Er zeigt alle Tage des Jahres
KAMEL|Wüstentier mit Höckern
KAMERA|Damit macht man Fotos
KAMIN|Offene Feuerstelle im Haus
KAMM|Er ordnet die Haare
KANADA|Land mit einem Ahornblatt in der Flagge
KANAL|Künstliche Wasserstraße
KANINCHEN|Hoppelndes Haustier
KANNE|Gefäß für Tee
KANU|Schmales Paddelboot
KAPUZE|Kopfschutz an der Jacke
KARAMELL|Es entsteht aus geschmolzenem Zucker
KAROTTE|Oranges Gemüse
KARPFEN|Fisch an Silvester
KARTE|Ass oder König zum Beispiel
KARTOFFEL|Knolle für Pommes frites
KARUSSELL|Es dreht sich auf dem Jahrmarkt
KASSE|Hier bezahlt man
KASTANIE|Braune Kugel im Herbst zum Basteln
KATER|Männliche Katze
KATZE|Haustier, das schnurrt
KEGEL|Neun davon stehen auf der Bahn
KEKS|Kleines trockenes Gebäck
KELLER|Unterstes Stockwerk
KELLNER|Er bedient im Restaurant
KERZE|Sie brennt mit einem Docht
KETTE|Schmuck für den Hals
KIEFER|Nadelbaum und Teil des Schädels
KIES|Kleine Steine auf dem Weg
KIND|Es wird einmal erwachsen
KINN|Unterster Teil des Gesichts
KINO|Haus für Filme
KIRCHE|Gebäude mit Glockenturm
KIRSCHE|Kleine rote Frucht mit Stein
KISSEN|Der Kopf liegt nachts darauf
KISTE|Behälter aus Holz
KIWI|Grüne Frucht und flugunfähiger Vogel
KLAMMER|Sie hält Wäsche an der Leine
KLAPPE|Der Regisseur sagt sie an
KLASSE|Gruppe von Schülern
KLAVIER|Instrument mit weißen und schwarzen Tasten
KLEBER|Er hält Papier zusammen
KLEE|Mit vier Blättern bringt er Glück
KLEID|Es wird von Frauen und Mädchen getragen
KLINGEL|Sie ist neben der Haustür
KLIPPE|Steiler Felsen am Meer
KLOSTER|Hier leben Nonnen oder Mönche
KNIE|Gelenk am Bein
KNOBLAUCH|Er vertreibt Vampire
KNOCHEN|Teil des Skeletts
KNOPF|Er schließt das Hemd
KNOTEN|Er hält das Seil zusammen
KOALA|Er frisst Eukalyptus
KOCH|Er arbeitet in der Küche
KOFFER|Gepäck für die Reise
KOHL|Gemüse in runden Köpfen
KOHLE|Schwarzer Brennstoff
KOKOSNUSS|Große Frucht der Palme
KOMET|Himmelskörper mit Schweif
KOMPASS|Er zeigt nach Norden
KONTO|Man hat es bei der Bank
KONZERT|Musik vor Publikum
KOPF|Er sitzt auf dem Hals
KORALLE|Sie bildet Riffe
KORB|Geflochtener Behälter
KORN|Getreide
KRAGEN|Teil des Hemdes am Hals
KRAN|Er hebt schwere Lasten
KRANZ|Er schmückt die Tür im Advent
KREBS|Tier mit Scheren
KREIDE|Damit schreibt man an die Tafel
KREIS|Runde Form
KREUZ|Zeichen mit zwei Balken
KROKODIL|Reptil mit großem Maul
KROKUS|Früher Frühlingsblüher
KRONE|Kopfschmuck des Königs
KUCHEN|Süßes Gebäck zum Geburtstag
KUCKUCK|Vogel, der seinen Namen ruft
KUFE|Teil des Schlittens
KUGEL|Runder Körper
KUH|Sie gibt Milch
KURVE|Straßenbiegung
KUSS|Zärtlichkeit mit den Lippen
KUTSCHE|Wagen, den Pferde ziehen
LABOR|Arbeitsplatz des Chemikers
LACHS|Er wandert flussaufwärts
LAKRITZ|Schwarze Süßigkeit
LAMA|Tier in den Anden, das spuckt
LAMM|Junges Schaf
LAMPE|Sie macht Licht
LARVE|Vorstufe des Schmetterlings
LASSO|Wurfseil des Cowboys
LATERNE|Sie leuchtet am Straßenrand
LAUB|Blätter am Boden
LAVA|Glühendes Gestein
LAWINE|Gefährliche Schneemasse
LEBER|Organ, dem Alkohol schadet
LEDER|Material aus Tierhaut
LEHM|Erde zum Bauen
LEHRER|Er unterrichtet in der Schule
LEIM|Klebstoff für Holz
LEINE|Daran geht der Hund spazieren
LEITER|Sie hat viele Sprossen
LEOPARD|Gefleckte Raubkatze
LERCHE|Vogel des Morgens
LEUCHTTURM|Er weist Schiffen den Weg
LIBELLE|Schillerndes Insekt am Teich
LICHT|Es geht mit dem Schalter an
LIED|Es wird gesungen
LILA|Farbe zwischen Rot und Blau
LIMONADE|Süßes Sprudelgetränk
LINDE|Baum mit herzförmigen Blättern
LINEAL|Damit zieht man gerade Striche
LINSE|Hülsenfrucht und Teil der Kamera
LIPPE|Teil des Mundes
LOB|Anerkennende Worte
LOCH|Es ist im Käse
LOCKE|Gekringeltes Haar
LOKOMOTIVE|Sie zieht den Zug
LONDON|Stadt an der Themse
LOTSE|Er leitet Schiffe in den Hafen
LOTTO|Sechs Richtige machen reich
LUFT|Wir atmen sie
LUNGE|Organ zum Atmen
LUPE|Vergrößerungsglas
LUTSCHER|Süßes am Stiel
MAGEN|Er verdaut das Essen
MAGIER|Er zaubert
MAGNET|Er zieht Eisen an
MAI|Wonnemonat
MAIS|Gelbe Körner am Kolben
MALER|Er streicht Wände
MANDARINE|Kleine Verwandte der Orange
MANDEL|Zutat für Marzipan
MANTEL|Lange Winterkleidung
MARATHON|Lauf über 42 Kilometer
MARDER|Er beißt Autokabel durch
MARKT|Hier gibt es frisches Gemüse
MARMELADE|Süßer Brotaufstrich aus Früchten
MARMOR|Edler Stein für Statuen
MARS|Der rote Planet
MASCHINE|Technisches Gerät
MASKE|Sie verdeckt das Gesicht
MAST|Er trägt das Segel
MATHEMATIK|Schulfach mit Zahlen
MATROSE|Einfacher Seemann
MAUER|Wand aus Steinen
MAULWURF|Er gräbt Hügel in den Rasen
MAUS|Beute der Katze
MEDAILLE|Auszeichnung für Sportler
MEER|Große salzige Wasserfläche
MEHL|Grundzutat für Brot
MEISE|Kleiner Vogel am Futterhaus
MELONE|Große Frucht mit viel Wasser
MENSCH|Er geht aufrecht
MESSER|Es schneidet
METALL|Eisen oder Kupfer
METEOR|Leuchtspur am Himmel
METER|Längenmaß, etwa ein großer Schritt
MIKROFON|Der Sänger hält es in der Hand
MILCH|Weißes Getränk von der Kuh
MINUTE|Sechzig Sekunden
MINZE|Frisches Kraut für Tee
MITTAG|Zwölf Uhr
MITTWOCH|Mitte der Woche
MONAT|Zwölftel des Jahres
MOND|Er umkreist die Erde
MONTAG|Erster Arbeitstag der Woche
MOOS|Weicher grüner Waldboden
MOPS|Kleiner Hund mit platter Nase
MOSAIK|Bild aus kleinen Steinen
MOSKAU|Stadt mit dem Kreml
MOTOR|Er treibt das Auto an
MOTTE|Falter, der Pullover frisst
MUND|Damit spricht und isst man
MUSCHEL|Fund am Strand
MUSEUM|Hier werden Kunstwerke gezeigt
MUSIK|Kunst der Klänge
MUSKEL|Er wird beim Sport trainiert
MUT|Tapferkeit
MUTTER|Sie bekommt Blumen im Mai
NACHBAR|Er wohnt nebenan
NACHT|Dunkle Zeit
NACHTIGALL|Sie singt im Dunkeln besonders schön
NADEL|Man sucht sie im Heuhaufen
NAGEL|Er wird mit dem Hammer eingeschlagen
NAME|Er steht an der Tür
NARBE|Spur einer Wunde
NARZISSE|Gelbe Osterblume
NASE|Sie sitzt mitten im Gesicht
NASHORN|Dickhäuter mit Horn
NEBEL|Er nimmt die Sicht
NELKE|Blume und Gewürz
NEPTUN|Meeresgott mit Dreizack
NEST|Zuhause der Vogelkinder
NETZ|Die Spinne spinnt es
NEUN|Zahl der Kegel
NIL|Längster Fluss Afrikas
NILPFERD|Dickhäuter, der im Fluss lebt
NIXE|Wasserwesen mit Fischschwanz
NORDEN|Himmelsrichtung
NORWEGEN|Land der Fjorde
NOTE|Zeichen in der Musik und Zensur
NOVEMBER|Grauer Monat im Herbst
NUDEL|Teigware
NULL|Runde Ziffer ohne Wert
NUSS|Harte Schale, leckerer Kern
OASE|Grüner Fleck in der Wüste
OBOE|Holzblasinstrument
OBST|Sammelwort für Früchte
OCHSE|Zugtier vor dem Pflug
OFEN|Darin wird gebacken
OHR|Körperteil zum Hören
OKTOBER|Monat mit Halloween
OLIVE|Kleine Frucht, die viel Öl liefert
OLYMP|Berg der griechischen Götter
OMA|Mutter der Mutter
ONKEL|Bruder des Vaters
OPA|Vater des Vaters
OPAL|Schillernder Schmuckstein
OPER|Bühnenstück mit Gesang
ORANGE|Frucht und Farbe
ORCHESTER|Viele Musiker zusammen
ORCHIDEE|Edle Topfblume
ORDEN|Auszeichnung an der Brust
ORGEL|Instrument in der Kirche
ORKAN|Stärkster Sturm
OSTEN|Dort geht die Sonne auf
OSTERN|Fest mit bunten Eiern
OTTER|Verspieltes Tier am Fluss
OZEAN|Atlantik oder Pazifik
PADDEL|Es treibt das Kanu an
PAKET|Es wird vom Boten gebracht
PALAST|Prunkvolles Schloss
PALME|Baum am Südseestrand
PANDA|Schwarz-weißer Bär
PANTHER|Schwarze Raubkatze
PANZER|Schutz der Schildkröte
PAPAGEI|Bunter Vogel, der sprechen kann
PAPIER|Darauf wird geschrieben
PAPRIKA|Rotes, gelbes oder grünes Gemüse
PAPST|Er wohnt im Vatikan
PARIS|Stadt mit dem Eiffelturm
PARK|Grünanlage in der Stadt
PASS|Ausweis für die Reise
PAUSE|Erholung zwischen den Schulstunden
PEDAL|Darauf tritt der Radfahrer
PERLE|Schatz aus der Auster
PETERSILIE|Grünes Küchenkraut
PFANNE|Darin brät man Eier
PFARRER|Er predigt am Sonntag
PFAU|Vogel, der ein Rad schlägt
PFEFFER|Scharfes Gewürz neben dem Salz
PFEIFE|Der Schiedsrichter braucht sie
PFEIL|Geschoss von Robin Hood
PFERD|Reittier
PFIRSICH|Frucht mit samtiger Haut
PFLASTER|Es kommt auf die Wunde
PFLAUME|Blaue Frucht im Spätsommer
PFLUG|Er lockert den Acker
PHARAO|Herrscher im alten Land am Nil
PICKNICK|Mahlzeit auf der Decke im Freien
PILOT|Er sitzt im Cockpit
PILZ|Er wächst im Wald und hat einen Hut
PINGUIN|Vogel im Frack
PINSEL|Werkzeug des Malers
PINZETTE|Werkzeug zum Zupfen
PIRAT|Räuber auf See
PIZZA|Rundes Gericht aus Italien
PLANET|Mars oder Venus zum Beispiel
POKAL|Preis für den Sieger
POLEN|Land mit Warschau
POLIZEI|Sie hilft unter der Nummer 110
POLKA|Schneller Tanz
PONY|Kleines Pferd
POPCORN|Knabberei im Kino
PORTUGAL|Land mit Lissabon
PORZELLAN|Der Elefant sollte nicht in diesen Laden
POSAUNE|Blechblasinstrument mit Zug
POST|Sie bringt Briefe
PREIS|Er steht auf dem Etikett
PRINZ|Er küsst Dornröschen wach
PROFESSOR|Lehrer an der Universität
PUDDING|Süßspeise mit Vanille
PUDEL|Hund mit lockigem Fell
PULLOVER|Man zieht ihn über den Kopf
PULS|Man misst ihn am Handgelenk
PUMA|Raubkatze in Amerika
PUPPE|Spielzeug mit Kleidern
PUZZLE|Bild aus vielen Teilen
PYRAMIDE|Grab in alter Zeit in Gizeh
QUADRAT|Viereck mit gleich langen Seiten
QUALLE|Durchsichtiges Meerestier
QUARK|Weiße Milchspeise
QUARTETT|Kartenspiel mit vier zusammengehörigen Karten
QUELLE|Ursprung eines Flusses
QUIZ|Ratespiel
RABE|Schwarzer, kluger Vogel
RAD|Ein Fahrrad hat zwei davon
RADAR|Er blitzt zu schnelle Autos
RADIESCHEN|Kleine, scharfe rote Knolle
RADIO|Es spielt Musik und Nachrichten
RAHMEN|Er fasst das Bild ein
RAKETE|Sie fliegt ins All
RAMPE|Schräge Auffahrt
RAND|Äußerste Stelle
RASEN|Kurz gemähtes Gras
RASSEL|Spielzeug für Babys
RATHAUS|Arbeitsplatz des Stadtoberhaupts
RATTE|Nager in der Kanalisation
RAUCH|Er steigt aus dem Schornstein
RAUPE|Sie wird zum Schmetterling
RECHNUNG|Man bittet im Restaurant darum
REGAL|Möbel für Bücher
REGEN|Er fällt aus den Wolken
REGENBOGEN|Er erscheint bei Sonne und Regen
REGENWURM|Er lockert die Erde im Garten
REH|Scheues Waldtier
REIFEN|Er umgibt das Rad
REIS|Beilage aus Asien
REISE|Urlaubsfahrt
RENNEN|Schneller Wettkampf
RENTIER|Es zieht den Schlitten des Weihnachtsmanns
RESTAURANT|Hier isst man auswärts
REZEPT|Anleitung zum Kochen
RHEIN|Fluss durch Köln
RIESE|Sehr großer Märchenmann
RINDE|Haut des Baumes
RING|Schmuck am Finger
RITTER|Kämpfer in Rüstung
ROBBE|Meerestier mit Flossen und Schnurrbart
ROBOTER|Maschine in Menschengestalt
ROCK|Kleidungsstück und Musikrichtung
ROGGEN|Getreide für dunkles Brot
ROM|Stadt auf sieben Hügeln
ROSE|Blume mit Dornen
ROSINE|Getrocknete Traube
ROST|Er frisst Eisen
ROT|Farbe der Liebe
ROULADE|Gerolltes Fleischgericht
RUBIN|Roter Edelstein
RUCKSACK|Gepäck des Wanderers
RUDER|Es bewegt das Boot
RUINE|Verfallenes Bauwerk
RUTSCHE|Spielgerät zum Hinuntersausen
SACK|Den trägt der Nikolaus
SAFARI|Reise zu wilden Tieren
SAFT|Getränk aus Früchten
SAHNE|Geschlagen kommt sie auf die Torte
SALAMI|Wurst auf der Pizza
SALAT|Grüne Beilage
SALZ|Es steht neben dem Pfeffer
SAMSTAG|Erster Tag des Wochenendes
SAND|Baustoff für Burgen am Strand
SANDALE|Offener Sommerschuh
SARDINE|Kleiner Fisch in der Dose
SATELLIT|Er kreist um die Erde
SATTEL|Sitz des Reiters
SAUNA|Hier schwitzt man freiwillig
SAXOFON|Goldglänzendes Jazzinstrument
SCHACH|Spiel der Könige
SCHAF|Es liefert Wolle
SCHAL|Er wärmt den Hals
SCHATTEN|Er folgt dir bei Sonne
SCHATZ|Er liegt in der Truhe
SCHAUFEL|Werkzeug zum Graben
SCHAUKEL|Sie schwingt auf dem Spielplatz
SCHERE|Damit schneidet man Papier
SCHIFF|Großes Wasserfahrzeug
SCHIRM|Er schützt vor Regen
SCHLANGE|Tier ohne Beine
SCHLEIFE|Sie ziert das Geschenk
SCHLITTEN|Fahrzeug für den Winter
SCHLOSS|Der Schlüssel passt hinein
SCHMIED|Er arbeitet mit glühendem Eisen
SCHNABEL|Mund des Vogels
SCHNECKE|Sie trägt ihr Haus herum
SCHNEE|Weiße Pracht im Winter
SCHOKOLADE|Süßes in Tafeln
SCHORNSTEIN|Weg des Weihnachtsmanns ins Haus
SCHOTTLAND|Land der Dudelsäcke
SCHRANK|Möbel für Kleidung
SCHRAUBE|Man dreht sie ins Holz
SCHUH|Man trägt ihn am Fuß
SCHULE|Hier lernen Kinder
SCHULTER|Sie trägt den Rucksack
SCHWALBE|Sie baut Nester unter dem Dach
SCHWAMM|Er saugt Wasser auf
SCHWAN|Weißer Vogel mit langem Hals
SCHWEDEN|Land von Pippi Langstrumpf
SCHWEIN|Es grunzt im Stall
SCHWEIZ|Land der Uhren und Banken
SCHWERT|Waffe des Ritters
SCHWESTER|Weibliche Verwandte
SECHS|Höchste Zahl auf dem Würfel
SEE|Gewässer im Binnenland
SEEPFERD|Kleiner Fisch mit Ringelschwanz
SEGEL|Der Wind bläht es
SEIFE|Sie macht die Hände sauber
SEIL|Dickes Tau
SEKUNDE|Sechzigster Teil der Minute
SELLERIE|Knolle für die Suppe
SENF|Er gehört zur Wurst
SEPTEMBER|In diesem Monat beginnt der Herbst
SERVIETTE|Sie liegt neben dem Teller
SESAM|Er öffnet sich im Märchen
SESSEL|Bequemes Sitzmöbel
SIEB|Es trennt Nudeln und Wasser
SIEBEN|Zahl der Zwerge im Märchen
SIEGEL|Es verschließt alte Briefe
SILBER|Edelmetall für den zweiten Platz
SIRENE|Sie heult bei Alarm
SKELETT|Alle Knochen zusammen
SKI|Brett für den Schnee
SMARAGD|Tiefgrüner Edelstein
SOCKE|Sie verschwindet gern in der Waschmaschine
SOFA|Sitzmöbel für mehrere
SOHLE|Unterseite des Schuhs
SOHN|Männliches Kind der Eltern
SOMMER|Wärmste Jahreszeit
SONNE|Sie scheint am Tag
SONNTAG|Ruhetag
SPAGHETTI|Lange dünne Nudeln
SPANIEN|Land des Flamenco
SPARGEL|Weißes Gemüse im Frühling
SPATEN|Werkzeug für den Garten
SPATZ|Frecher kleiner Vogel
SPECHT|Er klopft an Bäume
SPIEGEL|Darin sieht man sich selbst
SPINAT|Lieblingsspeise von Popeye
SPINNE|Tier mit acht Beinen
SPION|Geheimer Kundschafter
SPORT|Bewegung für die Gesundheit
SPRITZE|Der Arzt gibt sie
STACHEL|Waffe der Biene
STADT|Großer Ort
STALL|Haus der Tiere
STAR|Singvogel und Berühmtheit
STAUB|Er liegt auf alten Möbeln
STAUBSAUGER|Lauter Helfer beim Putzen
STEAK|Gebratenes Stück Rindfleisch
STEIN|Harter Brocken
STEMPEL|Er druckt mit Farbe vom Kissen
STERN|Er funkelt am Nachthimmel
STIEFEL|Hoher Schuh
STIER|Er steht in der Arena dem Torero gegenüber
STIRN|Sie ist über den Augen
STORCH|Er bringt angeblich die Kinder
STRAND|Hier liegt man am Meer
STREICHHOLZ|Es entzündet die Kerze
STROH|Trockene Halme im Stall
STROM|Er kommt aus der Steckdose
STRUMPF|Er wärmt Fuß und Wade
STUHL|Möbel zum Sitzen
STUNDE|Sechzig Minuten
STURM|Sehr starker Wind
SUMPF|Nasses Gelände
SUPPE|Man isst sie mit dem Löffel
TABLETTE|Medizin zum Schlucken
TAFEL|Sie hängt im Klassenzimmer
TAG|Er hat vierundzwanzig Stunden
TAL|Es liegt zwischen den Bergen
TANGO|Tanz aus Argentinien
TANK|Er fasst das Benzin
TANNE|Beliebter Baum an Weihnachten
TANTE|Schwester der Mutter
TANZ|Bewegung zur Musik
TAPETE|Papier an der Wand
TARZAN|Er schwingt sich an Lianen
TASCHE|Beutel zum Tragen
TASSE|Gefäß für Kaffee
TASTATUR|Damit schreibt man am Computer
TASTE|Teil des Klaviers
TAUBE|Vogel des Friedens
TAUCHER|Er schwimmt mit Sauerstoffflasche
TAUFE|Dabei bekommt das Baby seinen Namen
TAXI|Auto mit Fahrer zum Mieten
TEE|Aufguss aus Blättern
TEICH|Kleines stehendes Gewässer
TELEFON|Es klingelt
TELLER|Geschirr für das Essen
TEMPEL|Heiligtum der alten Griechen
TENNIS|Sport mit Netz und gelbem Ball
TEPPICH|Er liegt auf dem Boden
THEATER|Hier spielen Schauspieler auf der Bühne
THERMOMETER|Es misst die Temperatur
THRON|Sitz des Königs
TIER|Hund, Katze oder Maus
TIGER|Gestreifte Raubkatze
TINTE|Sie ist im Füller
TISCH|Möbel zum Essen
TOAST|Geröstete Brotscheibe
TOCHTER|Weibliches Kind der Eltern
TOMATE|Rotes Gemüse für die Pizza
TON|Er macht die Musik
TONNE|Tausend Kilogramm
TOPF|Gefäß zum Kochen
TOR|Ziel beim Fußball
TORTE|Kuchen mit viel Sahne
TORTENGUSS|Glasur über dem Obstkuchen
TRAKTOR|Fahrzeug des Bauern
TRAUBE|Aus ihr wird Wein
TRAUM|Man erlebt ihn im Schlaf
TREIBHAUS|Hier reifen Tomaten hinter Glas
TREPPE|Sie hat viele Stufen
TRESOR|Panzerschrank
TROMMEL|Schlaginstrument
TROMPETE|Helles Blechblasinstrument
TROPFEN|Kleine Menge Wasser
TRUHE|Schatzkiste
TRUTHAHN|Großer Vogel, der kollert
TUBA|Größtes Blechblasinstrument
TUBE|Darin ist die Zahnpasta
TULPE|Frühlingsblume aus Holland
TUNNEL|Weg durch den Berg
TURM|Hohes, schmales Bauwerk
TURNEN|Sport an Reck und Barren
UFER|Rand des Flusses
UHR|Sie zeigt die Zeit
UHU|Große Eule und Klebstoff
UNFALL|Zusammenstoß im Verkehr
UNGARN|Land mit Budapest
UNIFORM|Einheitliche Kleidung
UNKRAUT|Es vergeht nicht
URLAUB|Freie Zeit vom Beruf
VAMPIR|Er trinkt Blut und meidet die Sonne
VANILLE|Beliebte gelbliche Eissorte
VASE|Gefäß für Blumen
VATER|Männlicher Elternteil
VEILCHEN|Kleine Blume und blaues Auge
VENEDIG|Stadt der Gondeln
VENUS|Göttin der Liebe
VERS|Zeile im Gedicht
VIER|Zahl der Jahreszeiten
VIOLINE|Anderes Wort für Geige
VITAMIN|Es ist gesund und hat einen Buchstaben
VOGEL|Tier mit Federn
VOLK|Bewohner eines Landes
VORHANG|Er hängt vor der Bühne
VULKAN|Berg, der Lava speit
WAAGE|Sie zeigt das Gewicht
WABE|Sechseckige Zelle im Bienenstock
WACHS|Material der Kerze
WAFFEL|Gebäck aus dem heißen Eisen
WAGEN|Er wird gezogen oder gefahren
WAL|Größtes Tier der Welt
WALD|Hier stehen viele Bäume
WALNUSS|Ihr Kern sieht aus wie ein Gehirn
WALROSS|Robbentier mit langen Hauern
WALZER|Tanz im Dreivierteltakt
WAND|Hier hängen die Bilder
WANGE|Seitlicher Teil des Gesichts
WAPPEN|Zeichen auf dem Schild des Ritters
WARZE|Die Hexe hat sie auf der Nase
WASSER|Es kommt aus dem Hahn
WATTE|Weich und weiß im Bad
WEBER|Handwerker am Stoff
WECKER|Er klingelt am Morgen
WEIDE|Futterplatz der Kühe
WEIHNACHTEN|Fest am Ende des Jahres
WEIN|Getränk aus Trauben
WEIZEN|Getreide für helles Mehl
WELLE|Bewegung auf dem Wasser
WELT|Die ganze Erde
WERFT|Hier werden Schiffe gebaut
WESPE|Gelb-schwarzes Insekt mit Stachel
WESTE|Jacke ohne Arme
WESTEN|Dort geht die Sonne unter
WETTER|Sonne, Wind und Regen
WIEGE|Schaukelbett für Babys
WIEN|Hauptstadt mit Riesenrad
WIESE|Hier blühen wilde Blumen
WIESEL|Flinkes kleines Raubtier
WIMPER|Haar am Auge
WIND|Bewegte Luft
WINDEL|Kleidung für das Baby
WINTER|Kälteste Jahreszeit
WIPPE|Spielgerät für zwei
WIRBEL|Teil des Rückgrats
WITZ|Man lacht darüber
WOCHE|Sieben Tage
WOLF|Wildes Tier, das heult
WOLKE|Weißes Gebilde am Himmel
WOLLE|Material für Pullover
WRACK|Gesunkenes Schiff
WUNDE|Verletzung
WUNSCH|Die Fee erfüllt ihn
WURM|Er kriecht durch die Erde
WURST|Beilage zum Sauerkraut
WURZEL|Unterirdischer Teil der Pflanze
ZAHN|Er sitzt im Mund
ZANGE|Werkzeug zum Greifen
ZAR|Früherer Herrscher in Russland
ZAUBERER|Er zieht Kaninchen aus dem Hut
ZAUN|Er umgibt den Garten
ZEBRA|Gestreiftes Tier
ZEHE|Teil des Fußes
ZEHN|Zahl aller Finger
ZEIT|Sie vergeht
ZEITUNG|Sie liegt morgens im Briefkasten
ZELT|Unterkunft beim Camping
ZETTEL|Kleines Stück Papier
ZIEGE|Sie meckert
ZIEGEL|Er liegt auf dem Dach
ZIEL|Ende der Rennstrecke
ZIMT|Braunes Gewürz zu Milchreis
ZINN|Metall für kleine Soldaten
ZIRKUS|Hier treten Clowns auf
ZITRONE|Saure gelbe Frucht
ZOLL|Kontrolle an der Grenze
ZOPF|Geflochtenes Haar
ZUCKER|Er macht den Tee süß
ZUG|Er fährt auf Schienen
ZUNGE|Damit schmeckt man
ZWEI|Kleinste gerade Zahl
ZWEIG|Kleiner Ast
ZWERG|Kleiner Mann mit Zipfelmütze
ZWIEBEL|Sie treibt Tränen in die Augen
ZWILLING|Kind, das nicht allein zur Welt kam
ZYLINDER|Hoher Hut`;
  const en = `
ACORN|Nut that grows into an oak
ACTOR|Someone who plays a part on stage
ADVENTURE|Exciting experience
AFRICA|Continent with the Sahara
AIR|What we breathe
AIRPORT|Planes take off and land here
ALARM|It wakes you in the morning
ALBUM|Book for photos
ALIEN|Visitor from another planet
ALLIGATOR|Reptile found in Florida
ALMOND|Nut used in marzipan
ALPHABET|A to Z
AMBULANCE|It takes people to hospital
ANCHOR|It holds a ship in place
ANGEL|Heavenly being with wings
ANIMAL|Dog, cat or mouse
ANKLE|Joint above the foot
ANSWER|It follows a question
ANT|Tiny insect that lives in a colony
ANTLER|Horn of a deer
APE|Gorilla or chimpanzee
APPLE|One a day keeps the doctor away
APRIL|Month that starts with fools
APRON|It keeps a cook's clothes clean
AQUARIUM|Glass tank for fish
ARENA|Gladiators fought here
ARM|It ends at the hand
ARMCHAIR|Comfortable seat
ARROW|It is shot from a bow
ARTIST|Someone who paints pictures
ASH|What a fire leaves behind
ASIA|Largest continent
ASTRONAUT|Traveller in space
ATHENS|City with the Acropolis
ATLAS|Book of maps
ATOM|Tiny building block of everything
ATTIC|Room under the roof
AUGUST|Summer month after July
AUNT|Your mother's sister
AUTUMN|Season of falling leaves
AVOCADO|Green fruit for guacamole
AXE|Tool for chopping wood
BABY|Very young child
BACON|It goes with eggs at breakfast
BADGER|Animal with a striped face
BAG|You carry shopping in it
BAGPIPES|Scottish instrument
BAKER|Someone who makes bread
BALCONY|Romeo looked up to Juliet on it
BALL|Round toy that bounces
BALLET|Dance on tiptoe
BALLOON|It floats when filled with gas
BAMBOO|Favourite food of the panda
BANANA|Curved yellow fruit
BANDAGE|It covers a wound
BANJO|Round string instrument of country music
BANK|Place to keep money
BARBECUE|Cooking outdoors over hot coals
BARN|Farm building
BARREL|Round wooden container
BASKET|Woven container
BAT|Flying mammal of the night
BATH|Tub for washing
BATTERY|It powers a torch
BEACH|Sandy place by the sea
BEAK|A bird's mouth
BEAN|Vegetable that Jack planted
BEAR|Large animal that loves honey
BEARD|Hair on the chin
BEAVER|Animal that builds dams
BED|You sleep in it
BEE|Insect that makes honey
BEETLE|Insect with hard wing cases
BELL|It rings
BELT|It holds up your trousers
BENCH|Long seat in a park
BERRY|Small juicy fruit
BICYCLE|It has two wheels and pedals
BIRD|Animal with feathers
BIRTHDAY|It comes once a year with presents
BISCUIT|Small treat for dunking in tea
BLACK|Colour of coal
BLANKET|It keeps you warm in bed
BLOOD|Red liquid in your body
BLOSSOM|Trees are covered with it in spring
BLUE|Colour of a clear sky
BOARD|Chess is played on it
BOAT|Small vessel on the water
BOMB|It goes off with a bang
BONE|A dog loves to chew one
BOOK|It has a cover and many pages
BOOT|Tall shoe
BOTTLE|Container with a narrow neck
BOW|Knot on a present
BOWL|Deep dish for soup
BOX|Cardboard container
BRAIN|You think with it
BRANCH|Part of a tree
BREAD|It is sliced for toast
BRICK|Houses are built with it
BRIDE|She wears a white dress
BRIDGE|It crosses a river
BROCCOLI|Vegetable that looks like tiny trees
BRONZE|Metal for third place
BROOM|A witch rides on it
BROTHER|Male relative
BRUSH|A painter's tool
BUBBLE|Soap makes it, and it pops
BUCKET|Container with a handle
BUFFALO|Large wild animal with horns
BULL|Male animal in a Spanish arena
BUS|Large vehicle with many passengers
BUTCHER|You buy meat from this person
BUTTER|Yellow spread made from cream
BUTTERFLY|Insect with colourful wings
BUTTON|It fastens a shirt
CABBAGE|Round green vegetable
CABIN|Small wooden house
CACTUS|Prickly desert plant
CAGE|A bird may be kept in it
CAKE|Sweet treat with birthday candles
CALENDAR|It shows all the days of the year
CALF|Young cow
CAMEL|Desert animal with humps
CAMERA|It takes pictures
CANADA|Country with a maple leaf on its flag
CANAL|Man-made waterway
CANDLE|It burns with a wick
CANOE|Narrow boat with a paddle
CAPTAIN|Person in charge of a ship
CAR|Vehicle with four wheels
CARD|Ace or king, for example
CARNIVAL|Time of masks and parades
CARPET|Floor covering
CARROT|Orange vegetable rabbits like
CASTLE|Home of a king
CAT|Pet that purrs
CATERPILLAR|It turns into something with wings
CAVE|Hollow in a rock
CELLAR|Room under the house
CELLO|Large instrument between the knees
CHAIN|Metal links in a row
CHAIR|Seat for one
CHALK|It writes on a blackboard
CHAMPION|Winner of the competition
CHEEK|Side of your face
CHEESE|Food that mice are said to love
CHEF|Head of a restaurant kitchen
CHERRY|Small red fruit with a stone
CHESS|Game with kings and pawns
CHESTNUT|It is roasted on an open fire
CHICKEN|Bird that crossed the road
CHILD|Young person
CHIMNEY|Santa comes down it
CHIN|Lowest part of the face
CHINA|Country with a very long wall
CHOCOLATE|Sweet made from cocoa
CHOIR|Group of singers
CHRISTMAS|Day with a decorated tree
CHURCH|Building with a steeple
CINEMA|Films are shown here
CIRCLE|Perfectly round shape
CIRCUS|Acrobats perform here
CITY|Very large town
CLAW|Sharp nail of an animal
CLIFF|Steep rock by the sea
CLOCK|It shows the time
CLOUD|White shape in the sky
CLOVER|Plant that is lucky with four leaves
CLOWN|Funny circus performer
COAT|Warm winter clothing
COCONUT|Large fruit of a palm
COFFEE|Dark drink that wakes you up
COIN|Piece of metal money
COLLAR|Part of a shirt around the neck
COMB|It tidies your hair
COMEDY|Funny film or play
COMET|It crosses the sky with a tail
COMIC|Story told in pictures
COMPASS|It points north
COMPUTER|Machine with a keyboard and screen
CONCERT|Live music for an audience
COOK|Someone who prepares meals
COPPER|Reddish metal
CORAL|Reefs are made of it
CORK|It closes a wine bottle
CORN|Yellow vegetable on a cob
COTTAGE|Small house in the country
COTTON|T-shirts are made of it
COUNTRY|France or Spain
COUSIN|Child of your uncle
COW|Farm animal that gives milk
COWBOY|Rider in the Wild West
CRAB|Sea animal that walks sideways
CRADLE|Rocking bed for a baby
CRANE|It lifts heavy loads
CRAYON|Wax stick for colouring
CREAM|It is whipped for cakes
CRICKET|Insect that chirps, and a sport
CROCODILE|Reptile with a huge mouth
CROSS|Shape made of two lines
CROW|Black bird that caws
CROWN|A queen wears it
CUCUMBER|Long green salad vegetable
CUP|You drink tea from it
CURTAIN|It hangs in front of a window
CUSHION|Soft thing on a sofa
DAFFODIL|Yellow spring flower
DAISY|White flower with a yellow centre
DANCE|Move to the music
DAUGHTER|Female child
DAY|Twenty-four hours
DECEMBER|Last month of the year
DEER|Shy forest animal
DENTIST|Someone who looks after your teeth
DESERT|Hot and dry place
DESK|Table for working
DETECTIVE|Job of Sherlock Holmes
DIAMOND|Hardest gemstone
DICE|Cubes with dots
DINNER|Evening meal
DINOSAUR|Huge animal that died out
DIVER|Swimmer with an air tank
DOCTOR|Someone who treats the sick
DOG|Man's best friend
DOLL|Toy with clothes
DOLPHIN|Clever sea mammal
DONKEY|Grey animal with long ears
DOOR|You knock on it
DOVE|Bird of peace
DRAGON|Fire-breathing beast
DRAWER|It slides out of a desk
DREAM|It comes while you sleep
DRESS|Clothing in one piece
DRILL|Tool for making holes
DRUM|Instrument you beat
DUCK|Bird that quacks
DUNGEON|Prison under a castle
DWARF|One of Snow White's seven friends
EAGLE|Large bird of prey
EAR|You hear with it
EARTH|Our planet
EAST|Where the sun rises
EASTER|Time of the egg hunt
ECHO|It repeats what you shout
ECLIPSE|The moon hides the sun
EEL|Fish that looks like a snake
EGG|It comes from a hen
EGYPT|Country of the pyramids
EIGHT|Number of legs on a spider
ELBOW|Joint in the arm
ELEPHANT|Grey animal with a trunk
ELEVEN|Players in a football team
ELF|Santa's little helper
EMERALD|Green gemstone
ENEMY|Opposite of friend
ENGINE|It makes a car go
ENGLAND|Country of King Arthur
ENVELOPE|A letter goes inside
EUROPE|Continent of France and Spain
EVENING|Time before night
EYE|You see with it
FACE|Eyes, nose and mouth
FACTORY|Goods are made here
FAIRY|Tiny winged being that grants wishes
FALCON|Fast bird of prey
FAMILY|Parents and children
FARM|Home of cows and pigs
FARMER|Person who grows crops
FATHER|Male parent
FEATHER|A bird is covered with them
FENCE|It goes round a garden
FERRY|Boat that carries cars
FEVER|Very high body temperature
FIELD|Open land on a farm
FIG|Sweet fruit with many seeds
FILM|It is shown at the cinema
FINGER|Part of the hand
FIRE|It burns
FIREFLY|Insect that glows at night
FIREWORK|It lights up the sky on New Year's Eve
FISH|Animal with gills
FIST|Closed hand
FIVE|Fingers on one hand
FLAG|It flies on a pole
FLAME|Burning part of a candle
FLAMINGO|Pink bird that stands on one leg
FLEA|Tiny jumper on a dog
FLOUR|Bread is made from it
FLOWER|Rose or tulip
FLUTE|Woodwind instrument held sideways
FLY|Annoying insect
FOG|It makes it hard to see
FOOT|It goes in a shoe
FOOTBALL|Sport with goals and a referee
FOREST|Place full of trees
FORK|Cutlery with prongs
FOSSIL|Remains of ancient life in rock
FOUNTAIN|Water shoots up from it
FOUR|Number of seasons
FOX|Sly animal with a red coat
FRAME|It goes round a picture
FRANCE|Country famous for baguettes
FRIDAY|Last school day of the week
FRIEND|Someone you like
FROG|Green animal that croaks
FROST|White ice on a cold morning
FRUIT|Apple, pear or plum
FUR|Coat of an animal
GALAXY|The Milky Way is one
GAME|Something you play
GARAGE|The car sleeps here
GARDEN|Flowers and vegetables grow here
GARLIC|Vampires hate it
GATE|Door in a fence
GEM|Precious stone
GERMANY|Country with the city of Berlin
GHOST|It haunts old houses
GHOUL|Scary creature in graveyards
GIANT|Very tall fairy-tale figure
GIFT|Present
GINGER|Hot root for tea and biscuits
GIRAFFE|Animal with a very long neck
GLACIER|River of ice
GLASS|Windows are made of it
GLOBE|Round model of our planet
GLOVE|It keeps a hand warm
GLUE|It sticks things together
GNOME|Little statue in the garden
GOAL|It counts in football
GOAT|Farm animal with horns and a beard
GOBLET|Fancy old drinking cup
GOLD|Metal for the winner's medal
GOLDFISH|Small orange pet in a bowl
GONDOLA|Boat in Venice
GOOSE|Large bird that honks
GORILLA|Largest of the apes
GRAPE|Wine is made from it
GRAPEFRUIT|Bitter pink breakfast fruit
GRASS|It grows on a lawn
GRAVY|Brown sauce for roast dinners
GREECE|Country with the Acropolis
GREEN|Colour of leaves
GUITAR|Instrument with six strings
HAIL|Falling balls of ice
HAIR|A brush tidies it
HAMMER|Tool for hitting nails
HAMMOCK|Hanging bed between two trees
HAMSTER|Small pet with full cheeks
HAND|It has five fingers
HARBOUR|Ships are safe here
HARE|It lost the race to the tortoise
HARP|Large instrument with many strings
HARVEST|Farmers bring it in at the end of summer
HAT|You wear it on your head
HAWK|Bird of prey with sharp eyes
HAY|Dried grass for animals
HAZELNUT|Nut in many chocolate spreads
HEAD|It wears the hat
HEART|It beats in your chest
HEDGE|Wall of bushes
HEDGEHOG|Small animal covered in spines
HEEL|Back of the foot
HELICOPTER|It flies with spinning blades
HELMET|It protects a rider's head
HEN|She lays eggs
HERO|Brave person in a story
HERON|Grey bird that stands still in water
HERRING|Silver fish from the North Sea
HILL|Small mountain
HIPPO|Large animal that lives in African rivers
HOLIDAY|Time away from school or work
HOLLY|Prickly Christmas plant
HONEY|Sweet food made by bees
HOOK|It catches a fish
HORN|A unicorn has just one
HORSE|Animal you can ride
HOSPITAL|Sick people are treated here
HOTEL|Travellers sleep here
HOUR|Sixty minutes
HOUSE|Building to live in
HUNGER|Your stomach rumbles from it
HURRICANE|Violent tropical storm
HYENA|Animal that seems to laugh
ICE|Frozen water
ICEBERG|It sank the Titanic
ICELAND|Country with geysers and volcanoes
ICICLE|It hangs from a roof in winter
IGLOO|House made of snow
INDIA|Country with the Taj Mahal
INK|A pen is filled with it
INSECT|Animal with six legs
IRELAND|The Emerald Isle
IRON|It smooths your clothes
ISLAND|Land with water all around
ITALY|Country shaped like a boot
IVY|Evergreen climbing plant
JACKET|Short coat
JAGUAR|Spotted big cat in South America
JAM|Sweet fruit spread
JANUARY|First month
JAPAN|Land of the rising sun
JAR|Glass container for jam
JAZZ|Music from New Orleans
JEANS|Blue trousers
JELLYFISH|See-through animal that stings
JEWEL|Precious stone in a crown
JOKE|It makes people laugh
JOURNEY|Long trip
JUDGE|This person decides in court
JUGGLER|Performer who keeps balls in the air
JUICE|Drink made from fruit
JULY|Month named after Caesar
JUNE|Month before July
JUNGLE|Home of Tarzan
JUPITER|Largest planet
KANGAROO|Australian animal with a pouch
KETTLE|It boils water for tea
KEY|It opens a lock
KEYBOARD|You type on it
KING|Most important piece in chess
KITCHEN|Room for cooking
KITE|It flies on a string
KITTEN|Young cat
KIWI|Green fruit, and a bird that cannot fly
KNEE|Joint in the leg
KNIFE|It cuts
KNIGHT|Warrior in armour
KNOT|It ties a rope
KOALA|Animal that eats eucalyptus
LABEL|It shows the price or size
LACE|It ties your shoe
LADDER|You climb its rungs
LAKE|Water with land all around
LAMB|Young sheep
LAMP|It gives light
LANTERN|Light you can carry
LAVA|Hot liquid rock
LAWN|Neatly cut grass
LEAF|It falls from a tree
LEATHER|Shoes are made of it
LEG|You walk on it
LEMON|Sour yellow fruit
LEMONADE|Sour and sweet summer drink
LEOPARD|Big cat with spots
LETTER|A to Z, or something in an envelope
LETTUCE|Green leaves for a salad
LIBRARY|Place to borrow books
LIGHT|It travels faster than sound
LIGHTHOUSE|It guides ships at night
LION|King of the animals
LIP|Edge of the mouth
LIZARD|Small reptile with a tail
LLAMA|Woolly animal that spits
LOBSTER|Sea animal with big claws
LOCK|A key opens it
LONDON|City on the Thames
LUGGAGE|Bags and suitcases
LUNCH|Midday meal
LUNG|You breathe with it
MAGIC|What Harry Potter studies
MAGNET|It attracts iron
MAGPIE|Black and white bird that likes shiny things
MANGO|Sweet tropical fruit
MAP|It shows you the way
MAPLE|Tree that gives sweet syrup
MARATHON|Race of about 42 kilometres
MARBLE|Stone for statues, and a small glass ball
MARCH|Third month
MARKET|Stalls sell fruit and vegetables here
MARS|The red planet
MASK|It hides your face
MATCH|It lights a candle
MAY|Month between April and June
MEADOW|Field full of wild flowers
MEAL|Breakfast or lunch
MEDAL|Prize for an athlete
MEDICINE|It helps you get well
MELON|Large juicy fruit
MERMAID|Half woman, half fish
METAL|Iron or gold
MICROPHONE|A singer holds it
MIDNIGHT|Cinderella must be home by then
MILK|White drink from a cow
MINT|Fresh herb for tea
MINUTE|Sixty seconds
MIRROR|You see yourself in it
MOLE|Animal that digs tunnels
MONDAY|Start of the working week
MONEY|You pay with it
MONKEY|Animal that swings from trees
MONSTER|It hides under the bed
MONTH|One twelfth of a year
MOON|It goes round the earth
MOOSE|Largest kind of deer
MORNING|First part of the day
MOSQUITO|It bites and buzzes on summer nights
MOTH|It flies around lamps at night
MOTHER|Female parent
MOTORWAY|Wide road for fast traffic
MOUNTAIN|Everest, for example
MOUSE|It is chased by the cat
MOUTH|You eat with it
MUD|Wet soil
MUMMY|Wrapped body from ancient times
MUSCLE|Exercise makes it stronger
MUSEUM|Old things are on show here
MUSHROOM|It has a cap and grows in the wood
MUSIC|Art made of sounds
MUSTARD|Yellow and hot, for a sausage
NAIL|It is hit with a hammer
NAME|It is written on your passport
NECK|A giraffe has a long one
NECKLACE|Jewellery for the throat
NEEDLE|It has an eye but cannot see
NEIGHBOUR|Person next door
NEPTUNE|Roman god of the sea
NEST|Home for young birds
NET|Fishermen throw it into the water
NETTLE|Plant that stings
NEWSPAPER|It brings the headlines
NIGHT|Dark time
NILE|Longest river in Africa
NINE|Lives of a cat
NORTH|Where a compass points
NORWAY|Country of the fjords
NOSE|You smell with it
NOVEL|Long story in a book
NOVEMBER|Grey autumn month
NUMBER|One, two or three
NURSE|She or he cares for patients
NUT|A squirrel hides it
OAK|Tree that grows from an acorn
OAR|It moves a rowing boat
OASIS|Green spot in the desert
OCEAN|The Atlantic, for example
OCTOBER|Month of Halloween
OCTOPUS|Sea animal with eight arms
OIL|It keeps an engine running
OLIVE|Small fruit from Greece or Italy
OMELETTE|Dish of beaten eggs
ONION|It makes you cry
OPERA|Story sung on stage
ORANGE|Fruit and colour
ORCHARD|Garden full of fruit trees
ORCHESTRA|Many musicians with a conductor
ORCHID|Elegant exotic flower
OSTRICH|Largest bird in the world
OTTER|Playful river animal
OUTLAW|Robin Hood was one
OVEN|Bread is baked in it
OWL|Wise bird of the night
OYSTER|Pearls grow in it
PADDLE|It moves a canoe
PAINT|It comes in many colours
PALACE|Home of a queen
PALM|Tree on a tropical beach
PANCAKE|Flat treat tossed in a pan
PANDA|Black and white bear
PANTHER|Black big cat
PAPER|You write on it
PARACHUTE|It slows your fall from a plane
PARCEL|It arrives by post
PARIS|City with the Eiffel Tower
PARK|Green space in a city
PARROT|Bird that can talk
PARSLEY|Green herb
PASSPORT|You need it at the border
PATH|Way for walkers
PAW|A dog's foot
PEA|Tiny green vegetable
PEACE|Opposite of war
PEACH|Fruit with fuzzy skin
PEACOCK|Proud bird with a colourful fan
PEANUT|Snack that elephants like
PEAR|Fruit that is narrow at the top
PEARL|White jewel from the sea
PEBBLE|Smooth little stone
PEDAL|A cyclist pushes it
PELICAN|Bird with a huge bill
PEN|You write with it
PENCIL|Its mark can be rubbed out
PENGUIN|Bird that swims but cannot fly
PEOPLE|More than one person
PEPPER|It stands next to the salt
PHARAOH|Ruler buried in a pyramid
PHOTO|Picture from a camera
PIANO|Instrument with black and white keys
PICNIC|Meal on a blanket outdoors
PICTURE|It hangs on the wall
PIE|Apple is a popular filling
PIG|Pink farm animal
PIGEON|Grey bird in city squares
PILLOW|Your head rests on it
PILOT|Someone who flies a plane
PINEAPPLE|Tropical fruit with a spiky top
PIRATE|Robber at sea
PIZZA|Round dish from Italy
PLANET|Mars or Venus
PLATE|Dish for a meal
PLUM|Purple fruit with a stone
POCKET|Small bag in your trousers
POCKETKNIFE|Folding tool for campers
POEM|Text that often rhymes
POISON|Snow White's apple contained it
POLAND|Country with the city of Warsaw
POLICE|They catch thieves
POND|Small lake
PONY|Small horse
POPCORN|Snack at the cinema
PORRIDGE|The three bears had it for breakfast
PORTUGAL|Country with the city of Lisbon
POTATO|Chips are made from it
PRESENT|Wrapped surprise
PRINCE|Son of a king
PRINCESS|She could feel a pea under her mattress
PRISON|Place with cells and guards
PUDDING|Sweet end to a meal
PUDDLE|Children love to jump in it after rain
PUMPKIN|Halloween lantern
PUPPET|Figure moved by strings
PUPPY|Young dog
PURPLE|Mix of red and blue
PUZZLE|Picture in many pieces
PYRAMID|Ancient tomb in Giza
QUEEN|She wears a crown
QUESTION|It wants an answer
QUILL|Old pen made from a feather
QUILT|Warm cover sewn from pieces
QUIZ|Game of questions
RABBIT|Animal with long ears
RACKET|You need it to play tennis
RADIO|It plays music and news
RADISH|Small, hot, red vegetable
RAFT|Simple boat of logs
RAIN|It falls from clouds
RAINBOW|It appears in sun and rain
RASPBERRY|Soft red fruit
RAT|Large relative of the mouse
RATTLE|Noisy toy for a baby
RAVEN|Large black bird
RECIPE|Instructions for cooking
RED|Colour of a fire engine
REINDEER|Rudolph is one
RESTAURANT|You eat out here
RHINO|Heavy animal with a horn on its nose
RIBBON|It decorates a present
RICE|White grain from Asia
RIDDLE|Tricky little question
RING|Jewellery for a finger
RIVER|It flows to the sea
ROAD|Cars drive on it
ROBOT|Machine that acts like a person
ROCKET|It flies into space
ROOF|Top of a house
ROOSTER|It crows at dawn
ROOT|The part of a plant underground
ROPE|Thick string
ROSE|Flower with thorns
RUBY|Red gemstone
RUDDER|It steers a ship
RUG|Small carpet
RULER|It draws straight lines
RUST|It eats iron
SADDLE|A rider sits on it
SAIL|The wind fills it
SAILOR|Popeye's job
SALAD|Bowl of green leaves
SALT|It makes the sea taste as it does
SAND|Castles on the beach are made of it
SANDAL|Open summer shoe
SANDWICH|Two slices with something in between
SATELLITE|It circles the earth
SATURDAY|First day of the weekend
SATURN|Planet with rings
SAUSAGE|Meat in a skin
SAW|It cuts wood
SAXOPHONE|Shiny jazz instrument
SCALES|They tell you your weight
SCARECROW|Straw man in a field
SCARF|It keeps your neck warm
SCHOOL|Children learn here
SCISSORS|They cut paper
SCORPION|It has a sting in its tail
SCOTLAND|Land of kilts and lochs
SCREW|You turn it into wood
SEA|Large area of salt water
SEAGULL|Bird that steals chips at the seaside
SEAL|Sea animal that claps
SEASON|Spring or winter
SECRET|You must not tell it
SEED|A plant grows from it
SEESAW|It goes up and down with two children
SEVEN|Days in a week
SHADOW|It follows you in the sun
SHAMPOO|It washes your hair
SHARK|Fish with many teeth
SHEEP|It gives wool
SHELF|Books stand on it
SHELL|A snail carries one
SHEPHERD|Person who looks after a flock
SHIELD|It protects a knight
SHIP|Large vessel at sea
SHIRT|It has a collar and buttons
SHOE|You wear it on your foot
SHOULDER|A parrot sits on the pirate's
SHOVEL|Tool for digging
SHOWER|Quick wash standing up
SILK|Fine cloth made by worms
SILVER|Metal for second place
SISTER|Female relative
SIX|Highest number on a dice
SKELETON|All the bones together
SKIRT|A kilt is one
SKULL|Bone on a pirate flag
SKY|Clouds float in it
SLEDGE|It slides down a snowy hill
SLEEVE|Part of a shirt for the arm
SLIPPER|Soft shoe for the house
SLOTH|Very slow animal in the trees
SMOKE|It rises from a chimney
SNAIL|It carries its house
SNAKE|Animal without legs
SNOW|White winter blanket
SNOWMAN|He has a carrot for a nose
SOAP|It makes hands clean
SOCCER|What Americans call football
SOCK|It goes between foot and shoe
SOFA|Comfortable seat for several
SOLDIER|Member of an army
SON|Male child
SOUP|You eat it with a spoon
SPAIN|Country of flamenco
SPARROW|Small brown bird
SPIDER|It spins a web
SPINACH|Popeye's favourite food
SPONGE|It soaks up water
SPOON|Cutlery for soup
SPRING|Season after winter
SPY|Job of James Bond
SQUARE|Shape with four equal sides
SQUID|Sea animal that squirts ink
SQUIRREL|Animal with a bushy tail
STABLE|Horses live here
STAGE|Actors stand on it
STAIRS|They lead to the next floor
STAMP|It goes on a letter
STAR|It twinkles at night
STATION|Trains stop here
STATUE|Figure made of stone
STEAK|Grilled piece of beef
STEAM|It comes out of a kettle
STONE|Small rock
STORK|It is said to bring babies
STORM|Very bad weather
STRAW|You drink through it
STRAWBERRY|Red fruit with tiny seeds outside
STREET|Road with houses
SUBMARINE|Ship that dives
SUGAR|It makes tea sweet
SUITCASE|You pack it for a journey
SUMMER|Warmest season
SUN|It shines by day
SUNDAY|Day of rest
SUNFLOWER|Tall yellow plant that turns to the light
SUNGLASSES|They protect your eyes in summer
SWALLOW|Bird that flies south for winter
SWAMP|Wet land where alligators live
SWAN|White bird with a long neck
SWEDEN|Country of Pippi Longstocking
SWING|It hangs in the playground
SWORD|Weapon of a knight
SYRUP|It is poured on pancakes
TABLE|You eat at it
TADPOLE|It will be a frog one day
TAIL|A dog wags it
TANGO|Dance from Argentina
TAXI|Car with a driver for hire
TEA|Drink made from leaves
TEACHER|This person gives lessons
TEDDY|Bear for a child's bed
TELEPHONE|It rings when someone calls
TELESCOPE|It brings the stars closer
TEMPLE|Holy building of the ancient Greeks
TEN|All your fingers
TENNIS|Sport with a net and a yellow ball
TENT|Home on a camping trip
THEATRE|Plays are performed here
THERMOMETER|It measures temperature
THIEF|Someone who steals
THORN|Sharp part of a rose
THREAD|It goes through the eye of a needle
THREE|A crowd, after two is company
THRONE|Seat of a king
THUMB|Shortest and thickest finger
THUNDER|It follows lightning
TICKET|You need it to get on a train
TIDE|It makes the sea rise and fall
TIE|It is worn with a suit
TIGER|Striped big cat
TIME|It flies when you are having fun
TOAD|Warty relative of the frog
TOAST|Browned slice of bread
TOMATO|Red fruit in ketchup
TONGUE|You taste with it
TOOTH|It sits in your mouth
TORCH|It helps you see in the dark
TORTOISE|Slow winner of a famous race
TOWEL|You dry yourself with it
TOWER|Tall narrow building
TOWN|Bigger than a village
TOY|Doll, ball or teddy
TRACTOR|Vehicle for a farmer
TRAIN|It runs on rails
TREASURE|Pirates bury it
TREE|It has a trunk and branches
TRIANGLE|Shape with three sides
TROLL|He lives under a bridge in fairy tales
TROPHY|Cup for the winner
TROUSERS|Clothing with two legs
TRUMPET|Bright brass instrument
TUBA|Largest brass instrument
TUESDAY|Second day of the working week
TULIP|Spring flower from Holland
TUNNEL|Way through a mountain
TURKEY|Thanksgiving bird
TURTLE|Slow animal with a shell
TWIN|Brother or sister born on the same day
UMBRELLA|It keeps the rain off
UNCLE|Your father's brother
UNICORN|Mythical horse
UNIFORM|Clothing for a whole team or army
UNIVERSE|All the stars and everything else
VALLEY|Low land between hills
VAMPIRE|Count Dracula, for example
VANILLA|Popular pale ice cream flavour
VASE|Pot for flowers
VEGETABLE|Carrot or pea
VENICE|City of canals and masks
VENUS|Goddess of love
VEST|Clothing without sleeves
VILLAGE|Small place in the country
VINEGAR|Sour liquid on chips
VIOLIN|Small string instrument played with a bow
VOICE|You sing with it
VOLCANO|Mountain that spits lava
VULTURE|Bird that eats dead animals
WAFFLE|Belgian treat with a grid pattern
WAGON|Cart pulled by horses
WAITER|He brings your food
WALES|Country with a dragon on its flag
WALL|It holds up the roof
WALNUT|Nut that looks like a little brain
WALRUS|Sea animal with long tusks
WALTZ|Dance in three-four time
WARDROBE|Clothes hang in it
WASP|Striped insect with a sting
WATCH|Clock on your wrist
WATER|It comes from the tap
WAVE|A surfer rides on it
WEATHER|Sun, rain or snow
WEB|A spider's home
WEDDING|Two people say yes
WEEK|Seven days
WELL|Deep hole with water
WEST|Where the sun sets
WHALE|Largest animal in the world
WHEEL|A bicycle has two of them
WHISTLE|A referee blows it
WHITE|Colour of snow
WIG|False hair
WILLOW|Tree with hanging branches
WIND|Moving air
WINDOW|Opening with a pane of glass
WINE|Drink made from grapes
WING|A bird has two of them
WINTER|Coldest season
WITCH|She flies on a broom
WIZARD|Man with magic powers
WOLF|Wild animal that howls
WOOD|What trees are made of
WOOL|It comes from sheep
WORM|It wriggles through the soil
WRIST|A watch is worn on it
YACHT|Expensive boat
YEAR|It has twelve months
YELLOW|Colour of a lemon
YOGURT|Creamy food made from milk
ZEBRA|Animal in black and white stripes
ZERO|Number shaped like a ring
ZIP|It closes your jacket
ZOO|Wild animals can be seen here`;
  // Als Map WORT → Frage
  const load = text => new Map(text.trim().split('\n').map(line => line.split('|')));
  return { de: load(de), en: load(en) };
})();
