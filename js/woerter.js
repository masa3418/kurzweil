'use strict';
// ---------------------------------------------------------------------------
// Wörter und Fragen für Kreuzworträtsel und Wörtergitter, je Sprache eine Liste. Alles selbst geschrieben.
// Eine Zeile je Wort: WORT|Frage. Nur A–Z, 3 bis 13 Buchstaben, ohne Umlaute und ß (sonst Streit um AE oder Ä), jedes Wort einmal.
// Neue Wörter einfach ergänzen – tools/test.js prüft die Form.
// ---------------------------------------------------------------------------
// Ausgemusterte Wörter: kommen in neuen Rätseln nicht mehr vor, bleiben aber in der Liste, damit angefangene Rätsel gültig bleiben
const WOERTER_ALT = { de: ['ITEM', 'PORT', 'SPASS'], en: [] };
const WOERTER = (() => {
  const de = `
AAL|Schlangenförmiger Fisch
ABC|Die ersten drei Buchstaben
ABEND|Tageszeit vor der Nacht
ABENDESSEN|Mahlzeit am Ende des Tages
ABENDROT|Der Himmel leuchtet, wenn die Sonne untergeht
ABENTEUER|Aufregendes Erlebnis
ABFALL|Er kommt in die Tonne
ABITUR|Schulabschluss am Gymnasium
ABSATZ|Teil des Schuhs unter der Ferse
ABSEITS|Verbotene Position beim Fußball
ABT|Leiter eines Klosters
ABZUG|Man drückt ihn an der Pistole
ACH|Kurzer Seufzer
ACHSEL|Hier kitzelt es besonders
ACHT|Zahl mit zwei Kreisen
ACHTERBAHN|Sie rast mit Loopings über den Rummelplatz
ADLER|Großer Greifvogel
ADRESSE|Sie steht auf dem Briefumschlag
ADVENT|Vier Wochen vor Weihnachten
AFFE|Kletternder Verwandter des Menschen
AFRIKA|Erdteil mit der Sahara
AGENT|Beruf von James Bond
AGENTUR|Sie vermittelt Models oder Schauspieler
AHA|Ausruf, wenn man etwas versteht
AHNE|Vorfahr
AHORN|Baum auf der Flagge Kanadas
AKKORD|Mehrere Töne zugleich
AKKU|Er muss ans Ladekabel
AKROBAT|Turnkünstler im Zirkus
AKT|Abschnitt eines Theaterstücks
AKTE|Mappe voller Unterlagen
AKTIE|Anteil an einer Firma
ALARM|Warnsignal
ALBTRAUM|Aus ihm schreckt man nachts hoch
ALBUM|Buch für Fotos
ALCHEMIE|Kunst, aus Blei Gold zu machen
ALGE|Pflanze im Wasser
ALIBI|Beweis, dass man woanders war
ALLEE|Straße mit Bäumen auf beiden Seiten
ALLIGATOR|Panzerechse in den Sümpfen Floridas
ALPEN|Höchstes Gebirge in Europa
ALT|Gegenteil von jung
ALTAR|Tisch in der Kirche
ALTER|Zahl der Lebensjahre
AMATEUR|Gegenteil des Profis
AMBOSS|Unterlage des Schmieds
AMEISE|Fleißiges Insekt mit eigenem Staat
AMEISENHAUFEN|Wohnort eines krabbelnden Volkes im Wald
AMEN|Letztes Wort im Gebet
AMERIKA|Kolumbus segelte dorthin
AMOR|Liebesgott mit Pfeil und Bogen
AMPEL|Regelt den Verkehr in drei Farben
AMPULLE|Kleines Glasgefäß beim Arzt
AMSEL|Schwarzer Singvogel
AMT|Behörde
ANANAS|Tropenfrucht mit Schopf
ANFANG|Gegenteil von Ende
ANGEL|Damit fängt man Fische
ANHALTER|Er steht mit gestrecktem Daumen an der Straße
ANKER|Hält das Schiff fest
ANKERPLATZ|Hier liegt das Schiff vor der Küste
ANLAUF|Den nimmt man vor dem Weitsprung
ANNA|Mädchenname, vorwärts wie rückwärts gleich
ANTENNE|Sie empfängt Radiowellen
ANTIK|Aus dem Altertum
ANTILOPE|Schnelles Tier mit Hörnern in Afrika
ANTWORT|Sie folgt auf die Frage
ANZUG|Jacke und Hose aus einem Stoff
APFEL|Er fällt nicht weit vom Stamm
APFELBAUM|Unter ihm soll Newton gesessen haben
APFELKUCHEN|Gebäck mit Boskop und Streuseln
APFELSINE|Anderes Wort für Orange
APOTHEKE|Hier gibt es Medikamente
APPETIT|Lust auf gutes Essen
APPLAUS|Lohn des Künstlers
APRIL|Monat mit launischem Wetter
AQUARIUM|Glasbecken für Fische
ARBEIT|Tätigkeit im Beruf
ARCHITEKT|Er entwirft Häuser
ARENA|Kampfplatz im alten Rom
ARIE|Sologesang in der Oper
ARM|Er endet an der Hand
ARMBAND|Schmuck am Handgelenk
ARMBANDUHR|Zeitmesser am Handgelenk
ARMEE|Truppen eines Landes
ART|Biologische Einheit wie Löwe oder Tiger
ARTIST|Er tritt im Zirkus auf
ARZNEI|Medizin
ARZT|Er behandelt Kranke
ASCHE|Rest des Feuers
ASIEN|Größter Erdteil
ASPHALT|Belag der Straße
ASPIRIN|Tablette gegen Kopfweh
ASS|Höchste Karte im Blatt
AST|Teil des Baumes
ASTRONAUT|Reisender im Weltall
ATEM|Man hält ihn beim Tauchen an
ATHEN|Stadt mit der Akropolis
ATLAS|Buch voller Landkarten
ATOM|Winziger Baustein der Materie
ATTRAPPE|Täuschend echte Nachbildung
AUA|Das ruft, wer sich stößt
AUBERGINE|Lila Gemüse
AUE|Feuchte Wiese am Fluss
AUFGABE|Der Lehrer stellt sie
AUFSATZ|Text im Deutschunterricht
AUFZUG|Er erspart das Treppensteigen
AUGE|Sinnesorgan zum Sehen
AUGENBRAUE|Härchen über dem Lid
AUGUST|Monat mit Sternschnuppen
AUSFLUG|Kurze Reise am Wochenende
AUSGANG|Tür nach draußen
AUSPUFF|Hier kommen die Abgase aus dem Auto
AUSTER|Muschel, in der Perlen wachsen
AUSTRALIEN|Heimat der Kängurus
AUSWEIS|Die Polizei will ihn sehen
AUTO|Fahrzeug mit vier Rädern
AUTOBAHN|Straße ohne Ampeln und Kreuzungen
AUTOR|Er schreibt Bücher
AVOCADO|Grüne Frucht mit großem Kern
AXT|Werkzeug zum Holzhacken
BABY|Es liegt im Kinderwagen
BACH|Kleiner Wasserlauf
BACKOFEN|Darin geht der Kuchen auf
BAD|Raum mit Wanne
BADEWANNE|Darin schwimmt die Quietscheente
BAGGER|Er hebt Gruben aus
BAHNHOF|Hier halten Züge
BALKON|Freisitz an der Wohnung
BALL|Rundes Sportgerät
BALLETT|Tanz auf Zehenspitzen
BALLON|Er steigt mit Gas in die Luft
BAMBUS|Lieblingsspeise des Pandas
BANANE|Krumme gelbe Frucht
BANANENSCHALE|Darauf rutscht man im Trickfilm aus
BAND|Gruppe von Musikern
BANDIT|Räuber im Wilden Westen
BANK|Sitzplatz im Park
BAR|Theke für Cocktails
BARBIER|Er kürzt den Bart
BAROCK|Stil zur Zeit von Bach
BART|Haare am Kinn
BASILIKUM|Kraut auf der Pizza
BASS|Tiefste Männerstimme
BATTERIE|Sie versorgt die Taschenlampe
BATZEN|Großer Klumpen
BAU|Wohnung von Fuchs und Dachs
BAUER|Schwächste Figur beim Schach
BAUERNHOF|Hier leben Kühe, Schweine und Hühner
BAUKLOTZ|Holzwürfel für kleine Türme
BAUM|Er hat Stamm und Krone
BAUMHAUS|Versteck der Kinder zwischen den Zweigen
BAUSTELLE|Arbeitsplatz von Kran und Bagger
BAYERN|Bundesland mit München
BECHER|Trinkgefäß ohne Henkel
BEERE|Kleine Frucht am Strauch
BEET|Hier wachsen Blumen im Garten
BEIFALL|Das Publikum klatscht ihn
BEIN|Körperteil zum Laufen
BENZIN|Treibstoff
BERG|Hohe Erhebung
BERLIN|Hauptstadt an der Spree
BERUF|Lehrer oder Bäcker
BESEN|Damit wird gekehrt
BESTECK|Messer, Gabel und Löffel
BESUCH|Er klingelt am Sonntag zum Kaffee
BETRAG|Summe auf der Rechnung
BETT|Möbel zum Schlafen
BETTLER|Er sitzt mit einem Hut am Straßenrand
BEUTEL|Das Känguru trägt darin sein Junges
BIBER|Nager, der Dämme baut
BIBLIOTHEK|Hier leiht man Bücher aus
BIENE|Sie macht Honig
BIENENKORB|Behausung für fleißige Honigsammler
BIER|Getränk aus Hopfen und Malz
BIKINI|Zweiteilige Badekleidung
BILANZ|Abschluss des Geschäftsjahres
BILD|Es hängt im Rahmen
BILDSCHIRM|Darauf schaut man beim Arbeiten am Computer
BILLARD|Spiel mit Kugeln und Queue
BINGO|Ruf beim Zahlenspiel
BIOLOGIE|Schulfach über Tiere und Pflanzen
BIRNE|Obst und Leuchtmittel
BISON|Wildrind in Nordamerika
BLATT|Es fällt im Herbst
BLAUWAL|Schwerstes Tier der Erde
BLEI|Schweres, weiches Metall
BLEISTIFT|Er lässt sich ausradieren
BLINKER|Er zeigt an, dass das Auto abbiegt
BLITZ|Er kommt vor dem Donner
BLOCKADE|Sperre aller Wege
BLUME|Pflanze mit Blüte
BLUMENKOHL|Weißes Gemüse mit Röschen
BLUMENTOPF|Gefäß für Pflanzen auf der Fensterbank
BLUT|Rote Flüssigkeit in den Adern
BOB|Schlitten für den Eiskanal
BODEN|Darauf steht man
BOGEN|Er schießt Pfeile ab
BOHNE|Hülsenfrucht
BOHRER|Werkzeug des Zahnarztes
BONBON|Süßes zum Lutschen
BOOT|Kleines Wasserfahrzeug
BOTE|Er überbringt Nachrichten
BOTSCHAFT|Vertretung im Ausland
BOULEVARD|Prächtige breite Straße
BOUTIQUE|Kleiner Laden für Mode
BOXER|Sportler mit dicken Handschuhen
BRAND|Einsatz für die Feuerwehr
BRANDUNG|Wellen brechen sich am Ufer
BRATEN|Fleischgericht am Sonntag
BRATPFANNE|Darin brutzelt das Spiegelei
BRATWURST|Sie kommt vom Grill ins Brötchen
BRAUER|Er macht Bier
BRAUT|Sie trägt ein weißes Kleid
BREI|Babynahrung vom Löffel
BREMSE|Sie hält das Fahrrad an
BRENNER|Pass zwischen Österreich und Italien
BREZEL|Verschlungenes Laugengebäck
BRIEF|Post im Umschlag
BRIEFKASTEN|Der Postbote wirft etwas hinein
BRIEFMARKE|Sammelobjekt mit gezacktem Rand
BRIEFTASCHE|Behälter für Geldscheine und Ausweis
BRILLE|Sehhilfe mit zwei Gläsern
BRISE|Leichter Wind am Meer
BROKKOLI|Gemüse, das wie kleine Bäume aussieht
BROMBEERE|Schwarze Frucht an stacheligen Ranken
BRONZE|Medaille für den dritten Platz
BROSCHE|Schmuck zum Anstecken
BROT|Es kommt vom Bäcker
BRUDER|Männlicher Verwandter
BRUNNEN|Tiefer Schacht mit Wasser
BRUST|Hier schlägt das Herz
BUB|Junge in Bayern
BUCH|Es besteht aus vielen Seiten
BUCHE|Baum mit glatter grauer Rinde
BUCHSTABE|Teil des Alphabets
BUCHT|Einbiegung der Küste
BUCHUNG|Reservierung einer Reise
BUDDHA|Er lehrte den Weg zur Erleuchtung
BUG|Vorderteil des Schiffs
BUNDESLIGA|Hier spielen Bayern und Dortmund
BUNKER|Schutzraum unter der Erde
BURG|Wohnsitz der Ritter
BUS|Er hält an der Haltestelle
BUSCHWINDROSE|Weißer Frühblüher im Wald
BUSSARD|Greifvogel über dem Feld
BUTTER|Brotaufstrich aus Milch
BUTTERBROT|Einfacher Pausensnack
CAMPING|Urlaub mit Zelt
CELLO|Es wird im Sitzen gestrichen
CENT|Der hundertste Teil vom Euro
CHAMPIGNON|Beliebter weißer Speisepilz
CHEF|Er leitet die Firma
CHEMIE|Schulfach mit Reagenzgläsern
CHILE|Langes, schmales Land in Südamerika
CHINA|Land mit einer sehr langen Mauer
CHOR|Viele Stimmen singen zusammen
CHRONIK|Geschichte einer Stadt, Jahr für Jahr
CLOU|Der Höhepunkt der Sache
CLOWN|Spaßmacher im Zirkus
COCKPIT|Arbeitsplatz im Flugzeug
COCKTAIL|Gemixtes Getränk mit Schirmchen
COMIC|Geschichte in Bildern mit Sprechblasen
COMPUTER|Elektronischer Rechner
COUCH|Sofa
COUSIN|Sohn der Tante
CROISSANT|Hörnchen aus Frankreich
DACH|Oberster Teil des Hauses
DACHBODEN|Raum ganz oben im Haus
DACHRINNE|Sie leitet den Regen vom Haus ab
DACHS|Tier mit schwarz-weißem Gesicht
DACHSTUHL|Balken unter den Ziegeln
DACKEL|Hund mit kurzen Beinen
DAME|Brettspiel und Schachfigur
DAMM|Er schützt vor Hochwasser
DAMPF|Er kommt aus dem Kochtopf
DAMPFER|Schiff mit Schornstein
DANK|Er gebührt dem Helfer
DATTEL|Frucht der Wüstenpalme
DATUM|Tag, Monat und Jahr
DAUMEN|Dicker Finger
DECKE|Sie hält im Bett warm
DEGEN|Waffe der Musketiere
DEICH|Schutzwall an der Nordsee
DELFIN|Kluges Säugetier im Meer
DELLE|Kleiner Schaden im Blech
DETEKTIV|Beruf von Sherlock Holmes
DEZEMBER|Letzter Monat des Jahres
DIALOG|Gespräch zu zweit
DIAMANT|Härtester Edelstein
DIEB|Er stiehlt
DIENSTAG|Zweiter Tag der Woche
DILL|Kraut zum Gurkensalat
DINOSAURIER|Ausgestorbene Riesenechse
DIPLOM|Urkunde für einen Abschluss
DIPLOMAT|Er vertritt sein Land im Ausland
DIRIGENT|Er leitet das Orchester
DISTANZ|Entfernung
DISTEL|Stachelige Pflanze am Wegrand
DOLMETSCHER|Er übersetzt Gesprochenes sofort
DOM|Große Kirche, etwa in Köln
DOMINO|Spiel mit Steinen und Punkten
DONNER|Er folgt auf den Blitz
DONNERSTAG|Vierter Tag der Woche
DOPPEL|Tennis mit vier Spielern
DORF|Kleiner Ort
DORN|Spitzer Teil der Rose
DOSE|Behälter aus Blech
DOSENPFAND|Geld zurück für leeres Blech
DOSIS|Richtige Menge der Medizin
DRACHE|Feuerspeiendes Fabelwesen
DRAHT|Metall in Fadenform
DREHORGEL|Kasten mit Kurbel und Musik
DREI|Aller guten Dinge
DREIECK|Form mit drei Ecken
DREIRAD|Fahrzeug für kleine Kinder
DRILLING|Geschwister im Dreierpack
DROMEDAR|Wüstentier mit einem Höcker
DROSSEL|Singvogel im Garten
DSCHUNGEL|Heimat von Mogli
DUELL|Zweikampf
DUETT|Gesang zu zweit
DUFT|Angenehmer Geruch
DUNKEL|Gegenteil von hell
DUO|Zwei Musiker
DURST|Verlangen nach Trinken
DUSCHE|Wasser von oben im Bad
EBBE|Gegenteil der Flut
ECHO|Es ruft aus den Bergen zurück
ECKE|Ein Quadrat hat vier davon
EDEL|Vornehm und wertvoll
EDELSTEIN|Rubin oder Smaragd
EFEU|Immergrüne Kletterpflanze
EGAL|Ganz gleichgültig
EHE|Bund fürs Leben
EHRE|Hohes Ansehen
EICHE|Knorriger Laubbaum, Sinnbild der Stärke
EICHEL|Frucht, die Schweine mögen
EICHHORN|Rotes Tier mit buschigem Schwanz
EID|Schwur vor Gericht
EIDECHSE|Sie wirft bei Gefahr den Schwanz ab
EIERUHR|Sie klingelt beim Kochen
EIGELB|Dotter
EILE|Große Hast
EIMER|Gefäß mit Henkel
EINFALL|Plötzlicher Gedanke
EINGANG|Hier betritt man das Haus
EINHORN|Fabeltier in Pferdegestalt
EINKAUF|Man trägt ihn in Tüten nach Hause
EINLADUNG|Sie kommt vor der Geburtstagsfeier
EINMALEINS|Das übt man in der Grundschule: drei mal vier
EINS|Beste Schulnote
EINSIEDLER|Er lebt allein im Wald
EIS|Gefrorenes Wasser
EISBERG|Er versenkte die Titanic
EISEN|Metall, das rosten kann
EISENBAHN|Verkehrsmittel auf Schienen
EISKAFFEE|Kaltes Getränk mit Vanillekugel
EISZAPFEN|Er hängt im Winter vom Dach
EITELKEIT|Schwäche vor dem Spiegel
ELAN|Schwung und Begeisterung
ELBE|Fluss durch Dresden und Hamburg
ELCH|Großer Hirsch in Schweden
ELEFANT|Graues Tier mit Rüssel
ELEKTRON|Winziges Teilchen mit negativer Ladung
ELF|So viele spielen in einer Fußballmannschaft
ELFENBEIN|Material der Stoßzähne
ELLBOGEN|Gelenk am Arm
ELLE|Altes Längenmaß und Knochen im Unterarm
ELSTER|Diebischer Vogel
ELTERN|Mutter und Vater
EMPFANG|Hier bekommt man im Hotel den Schlüssel
EMU|Laufvogel in Australien
ENDE|Schluss
ENERGIE|Kraft zum Antrieb
ENG|Gegenteil von weit
ENGEL|Himmelsbote mit Flügeln
ENGLAND|Land mit Linksverkehr und Teezeit
ENKEL|Kind des Kindes
ENTDECKER|Kolumbus war einer
ENTE|Schwimmvogel, der quakt
ENTWURF|Erste Skizze
ERBE|Es bleibt nach dem Tod für die Kinder
ERBSE|Kleine grüne Kugel aus der Schote
ERDBEBEN|Dabei wackelt der Boden
ERDBEERE|Rote Frucht mit Punkten
ERDE|Unser Planet
ERDKUNDE|Schulfach mit Landkarten
ERDNUSS|Knabberei, die unter dem Boden wächst
ERFINDER|Daniel Düsentrieb ist einer
ERKER|Vorbau am Haus mit Fenster
ERNTE|Sie wird im Herbst eingebracht
ERZ|Metallhaltiges Gestein
ESEL|Graues Tier, das als störrisch gilt
ESPE|Ihr Laub zittert sprichwörtlich
ESPRESSO|Kleiner, starker Kaffee
ESSEN|Mahlzeit und Stadt im Ruhrgebiet
ESSIG|Saures für den Salat
ETAGE|Stockwerk
ETUI|Hülle für die Brille
EULE|Nachtvogel mit großen Augen
EURO|Währung vieler Länder
EUROPA|Unser Erdteil
EUTER|Daran wird die Kuh gemolken
EWIG|Ohne Ende
EXAMEN|Wichtige Prüfung an der Universität
EXPERTE|Er kennt sich bestens aus
FABEL|Geschichte mit sprechenden Tieren
FABRIK|Hier wird Ware hergestellt
FACHWERK|Balken in der Wand alter Häuser
FACKEL|Brennender Stab
FADEN|Er kommt durchs Nadelöhr
FAHNE|Sie weht am Mast
FAHRER|Er sitzt am Lenkrad
FAHRKARTE|Der Schaffner will sie sehen
FAHRRAD|Es hat Pedale und eine Klingel
FAHRSTUHL|Er bringt uns in den zehnten Stock
FALKE|Schneller Greifvogel
FALLE|Darin sitzt manchmal die Maus
FALLSCHIRM|Er bremst den Sprung aus dem Flugzeug
FAMILIE|Eltern und Kinder
FANFARE|Kurzes Trompetensignal
FARBE|Rot oder Blau zum Beispiel
FARN|Pflanze ohne Blüten im Wald
FASAN|Hühnervogel mit langen Schwanzfedern
FASCHING|Zeit der Kostüme
FASS|Behälter für Wein oder Bier
FASSADE|Vorderseite des Hauses
FASTNACHT|Närrische Zeit vor Aschermittwoch
FAUST|Geballte Hand
FEBRUAR|Kürzester Monat
FEDER|Leichtes Kleid der Vögel
FEDERBALL|Spiel mit leichten Schlägern im Garten
FEE|Sie erfüllt drei Wünsche
FEHLER|Er wird rot angestrichen
FEIERABEND|Schönste Zeit nach der Arbeit
FEIGE|Süße Frucht aus dem Süden
FEILE|Werkzeug zum Glätten
FEIND|Gegenteil von Freund
FELD|Acker des Bauern
FELL|Haarkleid der Tiere
FELS|Großes Gestein
FELSEN|Die Loreley sitzt darauf
FENSTER|Öffnung mit Glasscheibe
FERIEN|Schulfreie Zeit
FERNGLAS|Damit beobachtet man Vögel
FERNSEHER|Er flimmert im Wohnzimmer
FERNSEHTURM|Hohes Bauwerk am Alexanderplatz
FERSE|Hinterer Teil des Fußes
FEST|Feier
FESTIVAL|Viele Bands an einem Wochenende
FESTUNG|Stark geschützte Burg
FETT|Butter besteht fast nur daraus
FEUER|Es brennt im Kamin
FEUERWEHR|Sie kommt mit Blaulicht und Schlauch
FEUERWERK|Buntes Spektakel an Silvester
FICHTE|Häufiger Nadelbaum
FIEBER|Zu hohe Körpertemperatur
FILM|Er läuft im Kino
FILZSTIFT|Bunter Schreiber mit Kappe
FINGER|Davon hat jede Hand mehrere
FINGERHUT|Schutz beim Nähen und giftige Blume
FINGERNAGEL|Man feilt oder lackiert ihn
FINK|Kleiner Singvogel
FINNLAND|Land der tausend Seen
FINTE|Täuschung beim Fechten
FIRMA|Unternehmen
FISCH|Tier mit Kiemen
FISCHER|Er wirft das Netz aus
FLAMINGO|Rosa Vogel auf einem Bein
FLASCHE|Gefäß mit engem Hals
FLEDERMAUS|Sie schläft kopfüber
FLICKEN|Stoffstück über dem Loch
FLIEDER|Duftender Strauch im Mai
FLIEGE|Lästiges Insekt und Halsschmuck
FLIESE|Wandbelag im Bad
FLOH|Kleiner Blutsauger, der weit springt
FLOHMARKT|Hier verkauft man alten Trödel
FLORETT|Leichte Waffe beim Fechten
FLORIST|Er bindet Blumen
FLOSSE|Damit steuert der Fisch
FLUGHAFEN|Hier starten Maschinen in den Urlaub
FLUGZEUG|Es startet und landet
FLUSS|Er mündet ins Meer
FLUT|Gegenteil von Ebbe
FORELLE|Speisefisch in klaren Bächen
FORM|Backgerät für Kuchen
FORSCHER|Er arbeitet im Labor
FOTO|Bild aus der Kamera
FRAGE|Sie endet mit einem besonderen Satzzeichen
FRANKREICH|Land des Baguettes
FREITAG|Letzter Schultag der Woche
FREIZEIT|Stunden ohne Arbeit
FREUND|Jemand, den man gern hat
FRIEDEN|Gegenteil von Krieg
FRIKADELLE|Gebratene Kugel aus Hackfleisch
FRISEUR|Er schneidet Haare
FRISUR|Ergebnis von Kamm und Schere
FRITTEN|Kartoffelstäbchen aus dem heißen Öl
FROSCH|Er quakt am Teich
FROST|Temperaturen unter null
FRUCHT|Apfel oder Birne
FUCHS|Schlaues Tier mit rotem Fell
FUND|Etwas Entdecktes
FUNDAMENT|Darauf steht das ganze Haus
FUNKE|Er springt vom Feuer
GABEL|Besteck mit Zinken
GALAXIE|Sternsystem wie die Milchstraße
GALERIE|Hier hängen Bilder zum Verkauf
GALGEN|Letzte Station des Räubers
GALOPP|Schnellste Gangart des Pferdes
GANOVE|Gauner
GANS|Schnatternder Vogel
GARAGE|Hier steht das Auto
GARDEROBE|Hier hängen die Jacken
GARDINE|Stoff vor dem Fenster
GARNELE|Kleines Meerestier zum Essen
GARTEN|Hier wachsen Blumen und Gemüse
GARTENZAUN|Grenze zum Nachbarn
GARTENZWERG|Er steht mit roter Mütze im Beet
GAS|Weder fest noch flüssig
GAST|Er wird eingeladen
GASTHOF|Hier isst und übernachtet der Wanderer
GAZELLE|Schlanke, schnelle Bewohnerin der Savanne
GEBIRGE|Alpen oder Anden
GEBISS|Oma legt es nachts ins Glas
GEBURTSTAG|Man feiert ihn einmal im Jahr mit Kerzen
GEDICHT|Text in Versen
GEFAHR|Davor warnt das Schild
GEFRIERTRUHE|Hier bleibt das Eis hart
GEHEIMNIS|Man darf es nicht verraten
GEHEIMSCHRIFT|Nur Eingeweihte können sie lesen
GEIER|Vogel, der Aas frisst
GEIGE|Streichinstrument mit vier Saiten
GEIST|Er spukt um Mitternacht
GELB|Farbe der Zitrone
GELD|Es steckt im Portemonnaie
GELENK|Knie oder Schulter
GENERAL|Hoher Offizier
GEPARD|Schnellstes Landtier
GERICHT|Speise oder Ort des Urteils
GESANG|Er ertönt im Chor
GESCHENK|Es liegt unter dem Weihnachtsbaum
GESICHT|Augen, Nase und Mund
GESPENST|Es spukt um Mitternacht
GETRIEBE|Der Autofahrer schaltet damit
GEWEHR|Waffe des Försters
GEWEIH|Kopfschmuck des Hirsches
GEWINN|Der Traum des Lottospielers
GEWINNER|Er steht ganz oben auf dem Treppchen
GEWITTER|Unwetter mit Blitz und Donner
GEWITZT|Schlau
GIER|Unmäßiges Verlangen
GIFT|Gefährlicher Stoff
GIPFEL|Oberster Punkt des Berges
GIPS|Er hilft beim gebrochenen Bein
GIRAFFE|Tier mit sehr langem Hals
GITARRE|Instrument mit sechs Saiten
GITTER|Stäbe vor dem Fenster
GLADIOLE|Hohe Gartenblume mit vielen Blüten
GLAS|Zerbrechliches Trinkgefäß
GLATTEIS|Es macht Straßen im Winter gefährlich
GLATZE|Kopf ohne Haare
GLETSCHER|Ewiges Eis in den Bergen
GLOBUS|Erdkugel für den Schreibtisch
GLOCKE|Sie läutet im Kirchturm
GNOM|Kleiner Erdgeist
GNU|Afrikanische Antilope, zieht in großen Herden
GOLD|Edelmetall für den ersten Platz
GONDEL|Boot in Venedig
GONG|Er beendet die Boxrunde
GORILLA|Größter Menschenaffe
GRAD|Einheit der Temperatur
GRAF|Adeliger
GRANIT|Sehr hartes Gestein
GRAS|Es wächst auf der Wiese
GRASHALM|Man kann darauf pfeifen
GRAU|Mischung aus Schwarz und Weiß
GRENZE|Sie trennt zwei Länder
GRIECHE|Bewohner von Kreta
GRIECHENLAND|Heimat von Zeus und Akropolis
GRILLE|Sie zirpt im Sommer
GRIPPE|Krankheit im Winter
GRIPS|Verstand
GROTTE|Kleine Höhle
GRUBE|Wer andern eine gräbt
GULASCH|Fleischgericht aus Ungarn
GUMMI|Material des Autoreifens
GURKE|Grünes Gemüse für den Salat
GURT|Man legt ihn im Auto an
GUT|Schulnote zwei
HAAR|Es wächst auf dem Kopf
HAARSCHNITT|Ergebnis beim Friseur
HABICHT|Greifvogel im Wald
HAFEN|Hier legen Schiffe an
HAFER|Getreide für Pferde
HAFTUNG|Garderobe: dafür wird keine übernommen
HAGEL|Niederschlag aus Eiskörnern
HAHN|Er kräht am Morgen
HAI|Raubfisch mit vielen Zähnen
HALLE|Großer Raum zum Turnen
HALM|Trinkhilfe im Glas
HALS|Er verbindet Kopf und Körper
HALSBAND|Der Hund trägt es
HALSTUCH|Stoff gegen Wind am Kragen
HALUNKE|Schuft
HAMMER|Damit schlägt man Nägel ein
HAMSTER|Kleiner Nager mit Backentaschen
HAND|Sie hat fünf Finger
HANDSCHUH|Er hält die Finger warm
HANDTASCHE|Darin sind Schlüssel und Lippenstift
HANDTUCH|Damit trocknet man sich ab
HANDWERKER|Maurer oder Tischler
HANDY|Telefon für die Hosentasche
HANTEL|Gewicht für den Kraftsportler
HARFE|Großes Zupfinstrument
HARPUNE|Waffe der Walfänger
HARZ|Klebriger Saft und deutsches Gebirge
HASE|Er hat lange Ohren
HASELNUSS|Zutat im Schokoaufstrich
HAUS|Gebäude zum Wohnen
HAUSAUFGABE|Schüler machen sie am Nachmittag
HAUSMEISTER|Er repariert vieles in der Schule
HAUSNUMMER|Sie steht neben der Tür
HAUSTIER|Hund, Katze oder Wellensittich
HAUT|Größtes Organ des Menschen
HECHT|Raubfisch im Teich
HECKE|Lebender Zaun
HEFE|Sie lässt den Teig aufgehen
HEFT|Darin schreiben Schüler
HEIDE|Lila blühende Landschaft
HEIDELBEERE|Blaue Frucht aus dem Wald
HEIM|Zuhause
HEIMAT|Ort, an dem man aufgewachsen ist
HEIMWEH|Kummer im Ferienlager
HEIZUNG|Sie macht die Wohnung warm
HELD|Mutiger Mann in der Sage
HELM|Er schützt den Kopf
HEMD|Kleidungsstück mit Knöpfen
HENKEL|Griff an der Tasse
HENNE|Sie legt Eier
HERBERGE|Unterkunft für junge Wanderer
HERBST|Jahreszeit der bunten Blätter
HERD|Darauf wird gekocht
HERING|Speisefisch und Zeltnagel
HERMELIN|Pelz am Mantel des Königs
HERZ|Es schlägt in der Brust
HERZKLOPFEN|Das spüren Verliebte
HERZOG|Adliger über dem Grafen
HESSE|Einwohner von Wiesbaden
HEU|Getrocknetes Gras
HEUSCHRECKE|Insekt mit kräftigen Sprungbeinen
HEXE|Sie reitet auf dem Besen
HIMBEERE|Rote Waldfrucht
HIMBEEREIS|Rote Kugel in der Waffel
HIMMEL|Dort ziehen die Wolken
HIRN|Denkorgan
HIRSCH|Waldtier mit Geweih
HIRSE|Getreide mit sehr kleinen Körnern
HIRTE|Er bewacht die Schafe
HITZE|Sehr hohe Temperatur
HOBEL|Werkzeug des Tischlers
HOCHHAUS|Gebäude mit vielen Stockwerken
HOCHZEIT|Zwei sagen Ja
HOCKER|Sitz ohne Lehne
HOF|Platz hinter dem Haus
HOLLAND|Land der Tulpen und Windmühlen
HOLZ|Material vom Baum
HOLZKOHLE|Brennstoff für den Grill
HONIG|Süßes aus dem Bienenstock
HORIZONT|Dort treffen sich Himmel und Meer
HORN|Blasinstrument und Waffe des Stiers
HOROSKOP|Vorhersage aus den Sternen
HOSE|Kleidungsstück mit zwei Beinen
HOTEL|Haus für Reisende
HUBSCHRAUBER|Er kann in der Luft stehen
HUFEISEN|Glücksbringer vom Pferd
HUHN|Es legt Eier
HUMMEL|Dicke, pelzige Verwandte der Biene
HUMMER|Edles Krustentier
HUND|Bester Freund des Menschen
HUNDELEINE|Sie verbindet Herrchen und Vierbeiner
HUNGER|Der Magen knurrt dabei
HUPE|Lautes Signal am Auto
HUSTEN|Dagegen hilft Saft aus der Apotheke
HUT|Kopfbedeckung mit Krempe
HYMNE|Lied eines Landes
IDEE|Einfall
IDOL|Verehrtes Vorbild
IGEL|Stacheliges Tier
IGLU|Haus aus Schnee
IGNORANT|Er will von nichts etwas wissen
ILTIS|Verwandter des Marders, der stinkt
IMBISS|Kleine Mahlzeit an der Bude
IMKER|Er versorgt die Bienen
INDER|Einwohner von Delhi
INDIEN|Land mit dem Tadsch Mahal
INGWER|Scharfe Knolle für den Tee
INHALT|Er steckt in der Verpackung
INNEN|Nicht außen
INSEKT|Tier mit sechs Beinen
INSEL|Land mitten im Wasser
INTERNET|Weltweites Netz der Rechner
IRAN|Land mit der Hauptstadt Teheran
IRE|Einwohner von Dublin
IRLAND|Grüne Insel in Europa
ISLAND|Insel mit Geysiren und Vulkanen
ITALIEN|Land in Stiefelform
ITEM|Ding im Computerspiel
JACKE|Man zieht sie draußen über
JAGD|Der Förster geht darauf
JAGUAR|Gefleckte Raubkatze in Südamerika
JAHR|Es hat zwölf Monate
JAHRHUNDERT|Zehn Jahrzehnte
JAHRMARKT|Fest mit Karussell und Zuckerwatte
JANUAR|Erster Monat
JAPAN|Land der aufgehenden Sonne
JEANS|Hose aus blauem Stoff
JOD|Element, das man Speisesalz zusetzt
JODLER|Sänger in den Bergen
JOGHURT|Milchspeise im Becher
JOKER|Karte, die jede andere ersetzt
JONGLEUR|Er wirft viele Bälle gleichzeitig
JUBEL|Laute Freude
JUBILAR|Er wird zum Ehrentag gefeiert
JULI|Sommermonat vor dem August
JUNGE|Männliches Kind
JUNGFRAU|Sternzeichen im September
JUNI|In diesem Monat beginnt der Sommer
JURA|Studium der Rechte
JURY|Sie vergibt die Punkte
JUWEL|Kostbarer Edelstein
KABARETT|Bühne für Spott über Politiker
KABEL|Es führt Strom
KABINE|Raum auf dem Schiff
KADETT|Schüler bei der Marine
KAFF|Langweiliges kleines Dorf
KAFFEE|Schwarzes Getränk, das munter macht
KAISER|Herrscher über einem König
KAJAK|Boot mit Doppelpaddel
KAKAO|Heißes Getränk aus Schokolade
KAKTUS|Stachelige Wüstenpflanze
KALB|Junges der Kuh
KALENDER|Er zeigt alle Tage des Jahres
KALK|Er setzt sich im Wasserkocher ab
KALT|Gegenteil von warm
KAMEL|Wüstentier mit Höckern
KAMERA|Damit macht man Fotos
KAMIN|Offene Feuerstelle im Haus
KAMM|Er ordnet die Haare
KANADA|Land mit einem Ahornblatt in der Flagge
KANAL|Künstliche Wasserstraße
KANARIENVOGEL|Gelber Sänger im Käfig
KANINCHEN|Hoppelndes Haustier
KANNE|Gefäß für Tee
KANONE|Schweres Geschütz des Piraten
KANTINE|Hier essen die Kollegen zu Mittag
KANU|Schmales Paddelboot
KAPELLE|Kleine Kirche
KAPITEL|Abschnitt im Buch
KAPUZE|Kopfschutz an der Jacke
KARAMELL|Es entsteht aus geschmolzenem Zucker
KARAWANE|Kamele in langer Reihe
KARNEVAL|Fünfte Jahreszeit in Köln
KAROTTE|Oranges Gemüse
KARPFEN|Fisch an Silvester
KARTE|Ass oder König zum Beispiel
KARTENHAUS|Es fällt beim kleinsten Hauch zusammen
KARTOFFEL|Knolle für Pommes frites
KARTON|Umzugskiste
KARUSSELL|Es dreht sich auf dem Jahrmarkt
KASERNE|Hier wohnen Soldaten
KASPER|Er haut im Puppentheater das Krokodil
KASSE|Hier bezahlt man
KASSETTE|Darauf hörte man früher Musik
KASTANIE|Braune Kugel im Herbst zum Basteln
KATALOG|Darin blättert man vor dem Bestellen
KATER|Männliche Katze
KATHODE|Gegenstück zur Anode
KATZE|Haustier, das schnurrt
KAUGUMMI|Man soll ihn nicht herunterschlucken
KEGEL|Neun davon stehen auf der Bahn
KEKS|Kleines trockenes Gebäck
KELLER|Unterstes Stockwerk
KELLNER|Er bedient im Restaurant
KERN|Er steckt in der Kirsche
KERZE|Sie brennt mit einem Docht
KETCHUP|Rote Soße
KETTE|Schmuck für den Hals
KIEFER|Nadelbaum und Teil des Schädels
KIES|Kleine Steine auf dem Weg
KIND|Es wird einmal erwachsen
KINDERWAGEN|Gefährt für ein Baby
KINN|Unterster Teil des Gesichts
KINO|Haus für Filme
KIOSK|Bude für Zeitungen und Süßes
KIRCHE|Gebäude mit Glockenturm
KIRSCHE|Kleine rote Frucht mit Stein
KISSEN|Der Kopf liegt nachts darauf
KISTE|Behälter aus Holz
KITTEL|Kleidung des Laboranten
KIWI|Grüne Frucht und flugunfähiger Vogel
KLAMMER|Sie hält Wäsche an der Leine
KLAPPE|Der Regisseur sagt sie an
KLASSE|Gruppe von Schülern
KLASSENZIMMER|Raum mit Tafel und Pulten
KLAVIER|Instrument mit weißen und schwarzen Tasten
KLEBER|Er hält Papier zusammen
KLECKS|Fehler beim Malen mit Tinte
KLEE|Mit vier Blättern bringt er Glück
KLEID|Es wird von Frauen und Mädchen getragen
KLEMPNER|Er repariert das Rohr
KLETTE|Sie bleibt am Pullover hängen
KLINGEL|Sie ist neben der Haustür
KLINIK|Hier wird operiert
KLINKE|Griff an der Tür
KLIPPE|Steiler Felsen am Meer
KLOSTER|Hier leben Nonnen oder Mönche
KNACKER|Wurst, die beim Biss ein Geräusch macht
KNETMASSE|Bunter Stoff zum Formen
KNICKS|Höfliche Beugung des Mädchens
KNIE|Gelenk am Bein
KNIRPS|Kleiner Kerl und zusammenklappbarer Schirm
KNOBLAUCH|Er vertreibt Vampire
KNOCHEN|Teil des Skeletts
KNOPF|Er schließt das Hemd
KNOSPE|Daraus wird eine Blüte
KNOTEN|Er hält das Seil zusammen
KOALA|Er frisst Eukalyptus
KOBOLD|Kleiner frecher Hausgeist
KOBRA|Giftschlange mit Brille
KOCH|Er arbeitet in der Küche
KOCHTOPF|Er steht auf dem Herd
KOFFEIN|Es macht den Kaffee zum Wachmacher
KOFFER|Gepäck für die Reise
KOHL|Gemüse in runden Köpfen
KOHLE|Schwarzer Brennstoff
KOKON|Hülle der Raupe
KOKOSNUSS|Große Frucht der Palme
KOLIBRI|Winziger Vogel, der in der Luft steht
KOLLEGE|Er sitzt am Nachbartisch im Büro
KOLONIE|Siedlung in einem fremden Land
KOMA|Tiefe Bewusstlosigkeit
KOMET|Himmelskörper mit Schweif
KOMMODE|Möbel mit Schubladen
KOMPASS|Er zeigt nach Norden
KOMPLIZE|Helfer des Diebs
KOMPOST|Hier werden Gartenabfälle zu Erde
KOMPOTT|Eingekochtes Obst
KONDITOR|Er macht Torten
KONFETTI|Bunte Schnipsel zur Party
KONGRESS|Großes Treffen von Fachleuten
KONSUL|Amt im alten Rom
KONTO|Man hat es bei der Bank
KONZERT|Musik vor Publikum
KOPF|Er sitzt auf dem Hals
KOPFKISSEN|Darauf liegt man beim Schlafen
KOPFSALAT|Gemüse, das ein Herz aus Blättern hat
KORALLE|Sie bildet Riffe
KORB|Geflochtener Behälter
KORKENZIEHER|Werkzeug für die Weinflasche
KORMORAN|Schwarzer Wasservogel, der Fische fängt
KORN|Getreide
KORSETT|Es schnürte die Taille ein
KOTELETT|Fleisch mit Knochen vom Grill
KRABBE|Sie läuft seitwärts
KRAGEN|Teil des Hemdes am Hals
KRAN|Er hebt schwere Lasten
KRANKENHAUS|Hier arbeiten Ärzte und Pfleger
KRANZ|Er schmückt die Tür im Advent
KRATER|Öffnung des Vulkans
KRAWATTE|Der Mann trägt sie zum Anzug
KREBS|Tier mit Scheren
KREIDE|Damit schreibt man an die Tafel
KREIS|Runde Form
KREUZ|Zeichen mit zwei Balken
KREUZFAHRT|Urlaub auf einem großen Schiff
KROKETTE|Kartoffelröllchen
KROKODIL|Reptil mit großem Maul
KROKUS|Früher Frühlingsblüher
KRONE|Kopfschmuck des Königs
KUCHEN|Süßes Gebäck zum Geburtstag
KUCKUCK|Vogel, der seinen Namen ruft
KUFE|Teil des Schlittens
KUGEL|Runder Körper
KUH|Sie gibt Milch
KUPFER|Rotes Metall für Kabel
KUR|Erholung auf Rezept
KURBELWELLE|Teil des Motors
KURIER|Er bringt eilige Sendungen
KURS|Unterricht an der Volkshochschule
KURVE|Straßenbiegung
KUSS|Zärtlichkeit mit den Lippen
KUTSCHE|Wagen, den Pferde ziehen
LABOR|Arbeitsplatz des Chemikers
LABYRINTH|Irrgarten des Minotaurus
LACHS|Er wandert flussaufwärts
LADEN|Kleines Geschäft
LADUNG|Der Lastwagen transportiert sie
LAGE|Position eines Hauses
LAGUNE|Venedig liegt darin
LAKRITZ|Schwarze Süßigkeit
LAMA|Tier in den Anden, das spuckt
LAMM|Junges Schaf
LAMPE|Sie macht Licht
LAND|Gegenteil von Stadt
LANDKARTE|Sie zeigt Straßen, Flüsse und Berge
LANDUNG|Ende des Fluges
LANDWIRT|Anderes Wort für Bauer
LANZE|Waffe des Ritters
LARVE|Vorstufe des Schmetterlings
LASSO|Wurfseil des Cowboys
LASTER|Großes Auto oder schlechte Angewohnheit
LATERNE|Sie leuchtet am Straßenrand
LAUB|Blätter am Boden
LAUNE|Sie kann gut oder schlecht sein
LAUS|Lästiges Tier in den Haaren
LAVA|Glühendes Gestein
LAVENDEL|Lila Duftpflanze aus der Provence
LAWINE|Gefährliche Schneemasse
LEBER|Organ, dem Alkohol schadet
LEBKUCHEN|Süßes aus Nürnberg zu Weihnachten
LEDER|Material aus Tierhaut
LEGENDE|Alte Geschichte und Zeichenerklärung
LEHM|Erde zum Bauen
LEHRER|Er unterrichtet in der Schule
LEHRLING|Azubi
LEID|Großer Kummer
LEIM|Klebstoff für Holz
LEINE|Daran geht der Hund spazieren
LEINWAND|Der Maler braucht sie und das Kino
LEITER|Sie hat viele Sprossen
LENZ|Dichterisches Wort für Frühling
LEOPARD|Gefleckte Raubkatze
LERCHE|Vogel des Morgens
LESEBRILLE|Hilfe für ältere Augen bei der Zeitung
LESER|Er hat ein Buch in der Hand
LESEZEICHEN|Es steckt zwischen zwei Buchseiten
LESUNG|Der Autor stellt sein Buch vor
LEUCHTTURM|Er weist Schiffen den Weg
LEXIKON|Nachschlagewerk
LIBELLE|Schillerndes Insekt am Teich
LICHT|Es geht mit dem Schalter an
LICHTUNG|Freie Stelle im Wald
LIEBESBRIEF|Romantische Post
LIED|Es wird gesungen
LIEFERANT|Er bringt die Pizza
LILA|Farbe zwischen Rot und Blau
LIMONADE|Süßes Sprudelgetränk
LINDE|Baum mit herzförmigen Blättern
LINEAL|Damit zieht man gerade Striche
LINKS|Gegenteil von rechts
LINSE|Hülsenfrucht und Teil der Kamera
LIPPE|Teil des Mundes
LIPPENSTIFT|Rote Farbe für den Mund
LIST|Kluger Trick
LISTE|Untereinander Geschriebenes
LITER|Maß für Flüssigkeit
LOB|Anerkennende Worte
LOCH|Es ist im Käse
LOCKE|Gekringeltes Haar
LOGE|Teurer Platz im Theater
LOKAL|Gaststätte
LOKOMOTIVE|Sie zieht den Zug
LONDON|Stadt an der Themse
LORBEER|Blatt für Soße und Siegerkranz
LOS|Damit hofft man auf den Gewinn
LOTION|Creme für die Haut
LOTSE|Er leitet Schiffe in den Hafen
LOTTO|Sechs Richtige machen reich
LUCHS|Raubkatze mit Pinselohren
LUFT|Wir atmen sie
LUFTBALLON|Er platzt bei einem Stich mit der Nadel
LUFTMATRATZE|Aufblasbares Bett für den See
LUNGE|Organ zum Atmen
LUPE|Vergrößerungsglas
LUTSCHER|Süßes am Stiel
MACHETE|Großes Messer für den Dschungel
MADONNA|Bild der Mutter Jesu
MAGAZIN|Zeitschrift
MAGEN|Er verdaut das Essen
MAGIER|Er zaubert
MAGNET|Er zieht Eisen an
MAI|Wonnemonat
MAIS|Gelbe Körner am Kolben
MAKRELE|Fisch, oft geräuchert
MAL|Es steht zwischen zwei Faktoren
MALER|Er streicht Wände
MAMMUT|Ausgestorbener Elefant mit Fell
MANDARINE|Kleine Verwandte der Orange
MANDEL|Zutat für Marzipan
MANDOLINE|Zupfinstrument mit rundem Bauch
MANEGE|Rund im Zirkus
MANIEREN|Gutes Benehmen am Tisch
MANN|Gegenstück zur Frau
MANTEL|Lange Winterkleidung
MARATHON|Lauf über 42 Kilometer
MARDER|Er beißt Autokabel durch
MARINE|Soldaten auf See
MARIONETTE|Puppe an Fäden
MARKISE|Sonnenschutz über der Terrasse
MARKT|Hier gibt es frisches Gemüse
MARMELADE|Süßer Brotaufstrich aus Früchten
MARMOR|Edler Stein für Statuen
MARS|Der rote Planet
MARZIPAN|Süßes aus Mandeln, etwa aus Lübeck
MASCHINE|Technisches Gerät
MASKE|Sie verdeckt das Gesicht
MASSAGE|Wohltat für den verspannten Rücken
MAST|Er trägt das Segel
MATERIAL|Holz oder Stein für den Bau
MATHEMATIK|Schulfach mit Zahlen
MATRATZE|Sie liegt auf dem Lattenrost
MATROSE|Einfacher Seemann
MATTE|Unterlage beim Turnen
MAUER|Wand aus Steinen
MAULESEL|Kind von Pferdehengst und Langohr
MAULWURF|Er gräbt Hügel in den Rasen
MAUS|Beute der Katze
MAUSEFALLE|Kleines Gerät mit Käse als Köder
MEDAILLE|Auszeichnung für Sportler
MEDIZIN|Der Arzt hat sie studiert
MEER|Große salzige Wasserfläche
MEERSCHWEIN|Kleines Nagetier, das quiekt
MEHL|Grundzutat für Brot
MEISE|Kleiner Vogel am Futterhaus
MEISTER|Er bildet Lehrlinge aus
MELONE|Große Frucht mit viel Wasser
MEMOIREN|Lebenserinnerungen
MENSCH|Er geht aufrecht
MERKUR|Planet ganz nah an der Sonne
MESSE|Gottesdienst
MESSER|Es schneidet
METALL|Eisen oder Kupfer
METEOR|Leuchtspur am Himmel
METER|Längenmaß, etwa ein großer Schritt
MIETE|Monatliche Zahlung für die Wohnung
MIETER|Er zahlt jeden Monat für die Wohnung
MIKROFON|Der Sänger hält es in der Hand
MIKROSKOP|Es macht winzige Dinge sichtbar
MILCH|Weißes Getränk von der Kuh
MILLION|Eine Eins mit sechs Nullen
MINERALWASSER|Es sprudelt aus der Flasche
MINISTER|Mitglied der Regierung
MINUTE|Sechzig Sekunden
MINZE|Frisches Kraut für Tee
MISCHUNG|Durcheinander von Zutaten
MIST|Er liegt auf dem Bauernhof auf einem Haufen
MISTEL|Unter ihrem Zweig küsst man sich
MITTAG|Zwölf Uhr
MITTEL|Zwischen klein und groß
MITTERNACHT|Stunde der Gespenster
MITTWOCH|Mitte der Woche
MODE|Sie wechselt jede Saison
MODELL|Verkleinertes Flugzeug zum Basteln
MOLKEREI|Hier entsteht Butter und Käse
MOMENT|Kurzer Augenblick
MONAT|Zwölftel des Jahres
MOND|Er umkreist die Erde
MONOKEL|Brille für ein Auge
MONSTER|Es wohnt unter dem Bett
MONSUN|Regenzeit in Indien
MONTAG|Erster Arbeitstag der Woche
MOOR|Sumpfige Landschaft
MOOS|Weicher grüner Waldboden
MOPS|Kleiner Hund mit platter Nase
MORGENROT|Farbe des Himmels bei Sonnenaufgang
MOSAIK|Bild aus kleinen Steinen
MOSCHEE|Gebetshaus der Muslime
MOSKAU|Stadt mit dem Kreml
MOSKITO|Stechmücke in den Tropen
MOTIV|Der Kommissar sucht es beim Täter
MOTOR|Er treibt das Auto an
MOTORRAD|Zweirad mit viel PS
MOTTE|Falter, der Pullover frisst
MUMIE|Eingewickelter Pharao
MUND|Damit spricht und isst man
MUSCHEL|Fund am Strand
MUSE|Sie küsst den Dichter
MUSEUM|Hier werden Kunstwerke gezeigt
MUSIK|Kunst der Klänge
MUSKEL|Er wird beim Sport trainiert
MUT|Tapferkeit
MUTTER|Sie bekommt Blumen im Mai
MUTTERTAG|Fest im Mai mit Blumen für Mama
NABEL|Mitte des Bauchs
NACHBAR|Er wohnt nebenan
NACHBARIN|Sie wohnt nebenan
NACHRICHT|Neuigkeit in der Zeitung
NACHT|Dunkle Zeit
NACHTIGALL|Sie singt im Dunkeln besonders schön
NACHTISCH|Pudding oder Eis zum Schluss
NACKEN|Hinterer Teil des Halses
NADEL|Man sucht sie im Heuhaufen
NADELBAUM|Fichte oder Kiefer
NAGEL|Er wird mit dem Hammer eingeschlagen
NAME|Er steht an der Tür
NARBE|Spur einer Wunde
NARR|Spaßmacher am Hof
NARZISSE|Gelbe Osterblume
NASE|Sie sitzt mitten im Gesicht
NASHORN|Dickhäuter mit Horn
NASS|Gegenteil von trocken
NEBEL|Er nimmt die Sicht
NEFFE|Sohn des Bruders
NEID|Er macht sprichwörtlich gelb
NEKTAR|Getränk der Bienen und Götter
NELKE|Blume und Gewürz
NEPTUN|Meeresgott mit Dreizack
NEST|Zuhause der Vogelkinder
NETZ|Die Spinne spinnt es
NEUGIER|Sie treibt den Forscher an
NEULING|Er fängt gerade erst an
NEUN|Zahl der Kegel
NIEDERLANDE|Land der Tulpen und Windmühlen
NIETE|Los ohne Gewinn
NIKOLAUS|Er füllt am sechsten Dezember die Stiefel
NIL|Längster Fluss Afrikas
NILPFERD|Dickhäuter, der im Fluss lebt
NIXE|Wasserwesen mit Fischschwanz
NOMADE|Er zieht mit seinem Zelt umher
NORD|Richtung der Kompassnadel
NORDEN|Himmelsrichtung
NORWEGEN|Land der Fjorde
NOT|Sie macht erfinderisch
NOTE|Zeichen in der Musik und Zensur
NOTIZ|Schnell auf einen Zettel Geschriebenes
NOVEMBER|Grauer Monat im Herbst
NUDEL|Teigware
NUGAT|Süßes aus Haselnüssen und Kakao
NULL|Runde Ziffer ohne Wert
NUMMER|Man wählt sie am Telefon
NUSS|Harte Schale, leckerer Kern
NUSSKNACKER|Ballett und hölzerner Soldat
OASE|Grüner Fleck in der Wüste
OBELISK|Hoher spitzer Stein aus Ägypten
OBOE|Holzblasinstrument
OBST|Sammelwort für Früchte
OCHSE|Zugtier vor dem Pflug
OFEN|Darin wird gebacken
OFFIZIER|Vorgesetzter der Soldaten
OHR|Körperteil zum Hören
OHRRING|Schmuck am Läppchen
OHRWURM|Melodie, die im Kopf bleibt
OKTOBER|Monat mit Halloween
OLEANDER|Giftiger Strauch vom Mittelmeer
OLIVE|Kleine Frucht, die viel Öl liefert
OLIVENBAUM|Er wächst knorrig am Mittelmeer
OLYMP|Berg der griechischen Götter
OMA|Mutter der Mutter
OMELETT|Eierspeise aus der Pfanne
ONKEL|Bruder des Vaters
OPA|Vater des Vaters
OPAL|Schillernder Schmuckstein
OPER|Bühnenstück mit Gesang
OPTIKER|Er verkauft Brillen
ORAKEL|In Delphi sagte es die Zukunft voraus
ORANGE|Frucht und Farbe
ORCHESTER|Viele Musiker zusammen
ORCHIDEE|Edle Topfblume
ORDEN|Auszeichnung an der Brust
ORDNER|Darin heftet man Papiere ab
ORGEL|Instrument in der Kirche
ORIGINAL|Keine Kopie
ORKAN|Stärkster Sturm
ORT|Stelle auf der Landkarte
OSLO|Hauptstadt von Norwegen
OST|Dort geht die Sonne auf
OSTEN|Dort geht die Sonne auf
OSTEREI|Buntes Versteckobjekt im Frühling
OSTERHASE|Er versteckt Schokolade im Garten
OSTERN|Fest mit bunten Eiern
OTTER|Verspieltes Tier am Fluss
OZEAN|Atlantik oder Pazifik
PAAR|Zwei, die zusammengehören
PADDEL|Es treibt das Kanu an
PAKET|Es wird vom Boten gebracht
PALAST|Prunkvolles Schloss
PALETTE|Der Maler mischt darauf Farben
PALME|Baum am Südseestrand
PANDA|Schwarz-weißer Bär
PANNE|Sie stoppt das Auto
PANORAMA|Weite Aussicht vom Gipfel
PANTHEON|Tempel in Rom mit Loch in der Kuppel
PANTHER|Schwarze Raubkatze
PANTOFFEL|Bequemer Schuh für zu Hause
PANZER|Schutz der Schildkröte
PAPAGEI|Bunter Vogel, der sprechen kann
PAPIER|Darauf wird geschrieben
PAPIERKORB|Müllbehälter am Schreibtisch
PAPRIKA|Rotes, gelbes oder grünes Gemüse
PAPST|Er wohnt im Vatikan
PARADE|Umzug mit Musik
PARADIES|Adam und Eva lebten dort
PARIS|Stadt mit dem Eiffelturm
PARK|Grünanlage in der Stadt
PARKPLATZ|In der Innenstadt sucht man ihn lange
PARTNER|Man tanzt mit ihm
PASS|Ausweis für die Reise
PASSAGIER|Reisender an Bord
PASTE|Zahncreme ist eine solche Masse
PASTETE|Gefülltes Gebäck
PATE|Er hält das Kind bei der Taufe
PATIENT|Er wartet auf den Arzt
PAUSE|Erholung zwischen den Schulstunden
PECH|Gegenteil von Glück
PEDAL|Darauf tritt der Radfahrer
PELIKAN|Vogel mit großem Schnabelsack
PELZ|Der Bär trägt ihn
PENDEL|Es schwingt in der Standuhr
PENSION|Kleines Hotel und Ruhegeld
PERLE|Schatz aus der Auster
PERSON|Mensch
PEST|Schwarzer Tod
PETERSILIE|Grünes Küchenkraut
PFANDHAUS|Hier bekommt man Geld für die goldene Uhr
PFANNE|Darin brät man Eier
PFANNKUCHEN|Flacher Teig, süß oder herzhaft gefüllt
PFARRER|Er predigt am Sonntag
PFAU|Vogel, der ein Rad schlägt
PFEFFER|Scharfes Gewürz neben dem Salz
PFEIFE|Der Schiedsrichter braucht sie
PFEIL|Geschoss von Robin Hood
PFERD|Reittier
PFERDESTALL|Hier duftet es nach Heu und Rössern
PFINGSTROSE|Üppige Blume, die im Mai blüht
PFIRSICH|Frucht mit samtiger Haut
PFLASTER|Es kommt auf die Wunde
PFLAUME|Blaue Frucht im Spätsommer
PFLUG|Er lockert den Acker
PFOSTEN|Knapp am Tor vorbei
PHARAO|Herrscher im alten Land am Nil
PHYSIK|Schulfach von Newton und Einstein
PICKNICK|Mahlzeit auf der Decke im Freien
PILGER|Er wandert nach Santiago
PILOT|Er sitzt im Cockpit
PILS|Helles Bier
PILZ|Er wächst im Wald und hat einen Hut
PINGUIN|Vogel im Frack
PINSEL|Werkzeug des Malers
PINZETTE|Werkzeug zum Zupfen
PIRAT|Räuber auf See
PISTAZIE|Grüne Nuss in der Schale
PISTOLE|Waffe des Kommissars
PIZZA|Rundes Gericht aus Italien
PLAKAT|Es hängt an der Litfaßsäule
PLANET|Mars oder Venus zum Beispiel
PLANETARIUM|Hier sieht man Sterne auch bei Tag
PLASTIK|Material der Tüte
PLATIN|Metall, wertvoller als Silber
POKAL|Preis für den Sieger
POKER|Kartenspiel mit Bluff
POL|Nördlichster oder südlichster Punkt
POLEN|Land mit Warschau
POLIZEI|Sie hilft unter der Nummer 110
POLIZIST|Er regelt den Verkehr
POLKA|Schneller Tanz
POMMES|Beilage zum Schnitzel
PONY|Kleines Pferd
POPCORN|Knabberei im Kino
PORT|Süßer Wein aus Portugal
PORTAL|Großer Eingang der Kirche
PORTUGAL|Land mit Lissabon
PORZELLAN|Der Elefant sollte nicht in diesen Laden
POSAUNE|Blechblasinstrument mit Zug
POST|Sie bringt Briefe
POSTKARTE|Gruß aus dem Urlaub
PRALINE|Süßes aus der Schachtel
PRANKE|Tatze des Löwen
PREIS|Er steht auf dem Etikett
PRINZ|Er küsst Dornröschen wach
PRINZESSIN|Sie konnte wegen einer Erbse nicht schlafen
PROFESSOR|Lehrer an der Universität
PROFIL|Muster im Reifen
PROGRAMM|Es läuft auf dem Rechner
PROPHET|Er kündigt die Zukunft an
PROVIANT|Essen für die Wanderung
PROZESS|Verhandlung vor dem Richter
PUDDING|Süßspeise mit Vanille
PUDEL|Hund mit lockigem Fell
PULLOVER|Man zieht ihn über den Kopf
PULS|Man misst ihn am Handgelenk
PUMA|Raubkatze in Amerika
PUPPE|Spielzeug mit Kleidern
PUPPENHAUS|Winzige Wohnung im Kinderzimmer
PUZZLE|Bild aus vielen Teilen
PYRAMIDE|Grab in alter Zeit in Gizeh
QUADRAT|Viereck mit gleich langen Seiten
QUALLE|Durchsichtiges Meerestier
QUARK|Weiße Milchspeise
QUARTETT|Kartenspiel mit vier zusammengehörigen Karten
QUELLE|Ursprung eines Flusses
QUITTUNG|Beleg für die Bezahlung
QUIZ|Ratespiel
RABE|Schwarzer, kluger Vogel
RAD|Ein Fahrrad hat zwei davon
RADAR|Er blitzt zu schnelle Autos
RADIERER|Er löscht den Strich
RADIESCHEN|Kleine, scharfe rote Knolle
RADIO|Es spielt Musik und Nachrichten
RAHMEN|Er fasst das Bild ein
RAKETE|Sie fliegt ins All
RAMPE|Schräge Auffahrt
RAND|Äußerste Stelle
RANZEN|Tasche für Schulbücher
RAPUNZEL|Märchenfigur mit langem Zopf
RASEN|Kurz gemähtes Gras
RASIERER|Er entfernt den Bart
RASPEL|Grobes Werkzeug für Holz
RASSEL|Spielzeug für Babys
RAST|Pause beim Wandern
RAT|Guter ist teuer
RATHAUS|Arbeitsplatz des Stadtoberhaupts
RATTE|Nager in der Kanalisation
RAUCH|Er steigt aus dem Schornstein
RAUM|Zimmer
RAUPE|Sie wird zum Schmetterling
RAVIOLI|Gefüllte Teigtaschen aus Italien
REBE|Pflanze des Winzers
RECHNUNG|Man bittet im Restaurant darum
REDE|Ansprache vor Publikum
REFLEX|Schnelle Reaktion ohne Nachdenken
REFRAIN|Teil des Liedes, der wiederkommt
REGAL|Möbel für Bücher
REGATTA|Wettfahrt der Boote
REGEN|Er fällt aus den Wolken
REGENBOGEN|Er erscheint bei Sonne und Regen
REGENJACKE|Kleidung für nasses Wetter
REGENSCHIRM|Er wird bei nassem Wetter aufgespannt
REGENWURM|Er lockert die Erde im Garten
REGION|Landstrich
REGISSEUR|Er sagt den Schauspielern, was sie tun sollen
REH|Scheues Waldtier
REIF|Bereit zur Ernte
REIFEN|Er umgibt das Rad
REIHE|Man stellt sich in ihr an
REIM|Haus und Maus bilden ihn
REIS|Beilage aus Asien
REISE|Urlaubsfahrt
REISEPASS|Dokument für ferne Länder
REKORD|Beste Leistung der Welt
RENNEN|Schneller Wettkampf
RENNFAHRER|Er sitzt mit Helm im Cockpit
RENTIER|Es zieht den Schlitten des Weihnachtsmanns
REPORTER|Er berichtet für die Zeitung
REST|Was übrig bleibt
RESTAURANT|Hier isst man auswärts
REVOLVER|Waffe des Cowboys
REZEPT|Anleitung zum Kochen
RHEIN|Fluss durch Köln
RHYTHMUS|Das Schlagzeug gibt ihn vor
RIESE|Sehr großer Märchenmann
RIND|Es muht
RINDE|Haut des Baumes
RING|Schmuck am Finger
RINGELBLUME|Orange blühende Heilpflanze
RITTER|Kämpfer in Rüstung
RITTERBURG|Sie hat Zugbrücke und Zinnen
RIVALE|Gegner in der Liebe
ROBBE|Meerestier mit Flossen und Schnurrbart
ROBOTER|Maschine in Menschengestalt
ROCK|Kleidungsstück und Musikrichtung
ROGGEN|Getreide für dunkles Brot
ROLLSCHUH|Vier kleine Räder unter dem Fuß
ROLLTREPPE|Stufen, die von selbst fahren
ROM|Stadt auf sieben Hügeln
ROMAN|Langes erzählendes Buch
ROSE|Blume mit Dornen
ROSETTE|Rundes Fenster in der Kathedrale
ROSINE|Getrocknete Traube
ROST|Er frisst Eisen
ROT|Farbe der Liebe
ROTKEHLCHEN|Singvogel mit farbiger Brust
ROULADE|Gerolltes Fleischgericht
ROULETTE|Glücksspiel mit Kugel und Zahlen
RUBIN|Roter Edelstein
RUCKSACK|Gepäck des Wanderers
RUCOLA|Salat mit leichter Schärfe
RUDER|Es bewegt das Boot
RUDERER|Er sitzt rückwärts im Boot
RUHE|Gegenteil von Lärm
RUHM|Er macht berühmte Leute stolz
RUINE|Verfallenes Bauwerk
RUM|Getränk der Piraten
RUND|Wie ein Ball
RUTSCHE|Spielgerät zum Hinuntersausen
SAAL|Großer Raum zum Tanzen
SAAT|Der Bauer bringt sie im Frühjahr aus
SACK|Den trägt der Nikolaus
SAFARI|Reise zu wilden Tieren
SAFT|Getränk aus Früchten
SAGE|Alte Geschichte von Helden
SAHARA|Größte heiße Wüste
SAHNE|Geschlagen kommt sie auf die Torte
SALAMI|Wurst auf der Pizza
SALAT|Grüne Beilage
SALBEI|Kraut für den Tee bei Halsweh
SALTO|Überschlag in der Luft
SALZ|Es steht neben dem Pfeffer
SAMSTAG|Erster Tag des Wochenendes
SAMT|Weicher Stoff
SAMURAI|Krieger im alten Japan
SAND|Baustoff für Burgen am Strand
SANDALE|Offener Sommerschuh
SANDBURG|Bauwerk der Kinder am Strand
SANDKASTEN|Hier backen Kinder Kuchen aus Matsch
SANDUHR|In ihr rieselt die Zeit
SARDINE|Kleiner Fisch in der Dose
SATELLIT|Er kreist um die Erde
SATTEL|Sitz des Reiters
SATZ|Er endet mit einem Punkt
SAU|Weibliches Schwein
SAUERKRAUT|Beilage aus gegorenem Kohl
SAUNA|Hier schwitzt man freiwillig
SAXOFON|Goldglänzendes Jazzinstrument
SCHACH|Spiel der Könige
SCHACHT|Hier fährt der Bergmann ein
SCHAF|Es liefert Wolle
SCHAL|Er wärmt den Hals
SCHALTER|Er macht das Licht an
SCHALTJAHR|Es hat einen Tag mehr
SCHATTEN|Er folgt dir bei Sonne
SCHATZ|Er liegt in der Truhe
SCHATZINSEL|Ziel der Piraten mit Karte
SCHATZKISTE|Truhe voller Gold
SCHAUFEL|Werkzeug zum Graben
SCHAUKEL|Sie schwingt auf dem Spielplatz
SCHAUM|Er schwimmt auf dem Bier
SCHAUSPIELER|Er lernt Rollen auswendig
SCHEIBE|Fensterglas
SCHELM|Lustiger Spitzbube
SCHERBE|Sie bringt sprichwörtlich Glück
SCHERE|Damit schneidet man Papier
SCHERIFF|Mann mit Stern im Wilden Westen
SCHERZ|Kleiner Spaß
SCHICHT|Teil der Torte oder der Arbeit
SCHIFF|Großes Wasserfahrzeug
SCHILD|Schutz des Ritters
SCHILF|Es wächst am Ufer
SCHINKEN|Fleisch auf dem Brot
SCHIRM|Er schützt vor Regen
SCHLAF|Acht Stunden davon sind gesund
SCHLAGZEUG|Trommeln und Becken
SCHLAMM|Hier wälzt sich das Schwein
SCHLANGE|Tier ohne Beine
SCHLAUCH|Der Gärtner gießt damit
SCHLEIFE|Sie ziert das Geschenk
SCHLEUSE|Sie hebt das Schiff im Kanal
SCHLITTEN|Fahrzeug für den Winter
SCHLITTSCHUH|Kufe unter dem Stiefel
SCHLOSS|Der Schlüssel passt hinein
SCHLUCHT|Tiefes enges Tal
SCHLUCK|Kleine Menge zum Trinken
SCHMETTERLING|Er war einmal eine Raupe
SCHMIED|Er arbeitet mit glühendem Eisen
SCHMUCK|Ringe und Ketten
SCHNABEL|Mund des Vogels
SCHNECKE|Sie trägt ihr Haus herum
SCHNECKENHAUS|Heim, das man immer dabeihat
SCHNEE|Weiße Pracht im Winter
SCHNEEBALL|Wurfgeschoss im Winter
SCHNEEFLOCKE|Keine gleicht der anderen
SCHNEEMANN|Er hat eine Möhre als Nase
SCHNITZEL|Wiener Gericht
SCHNUPFEN|Dabei läuft die Nase
SCHNUR|Der Drachen hängt daran
SCHNURRBART|Haare unter der Nase
SCHOKOLADE|Süßes in Tafeln
SCHORNSTEIN|Weg des Weihnachtsmanns ins Haus
SCHOTTE|Mann mit Rock und Dudelsack
SCHOTTLAND|Land der Dudelsäcke
SCHRANK|Möbel für Kleidung
SCHRAUBE|Man dreht sie ins Holz
SCHREIBTISCH|Arbeitsplatz mit Schubladen
SCHRITT|Einen nach dem anderen beim Gehen
SCHUH|Man trägt ihn am Fuß
SCHULE|Hier lernen Kinder
SCHULHOF|Hier toben die Kinder in der Pause
SCHULRANZEN|Er drückt auf die Schultern der Kleinen
SCHULTER|Sie trägt den Rucksack
SCHUPPE|Der Fisch hat viele davon
SCHUSTER|Er bleibt bei seinem Leisten
SCHUTZENGEL|Er passt auf uns auf
SCHWALBE|Sie baut Nester unter dem Dach
SCHWAMM|Er saugt Wasser auf
SCHWAN|Weißer Vogel mit langem Hals
SCHWANZ|Der Hund wedelt damit
SCHWARM|Viele Fische zusammen
SCHWARZWALD|Gebirge mit Kuckucksuhren
SCHWEDEN|Land von Pippi Langstrumpf
SCHWEIN|Es grunzt im Stall
SCHWEIZ|Land der Uhren und Banken
SCHWERT|Waffe des Ritters
SCHWESTER|Weibliche Verwandte
SCHWIMMBAD|Becken mit Sprungturm
SECHS|Höchste Zahl auf dem Würfel
SEE|Gewässer im Binnenland
SEEHUND|Er sonnt sich auf der Sandbank
SEELE|Die Augen sind ihr Spiegel, sagt man
SEEMANN|Er fährt übers Meer
SEEPFERD|Kleiner Fisch mit Ringelschwanz
SEESTERN|Fünfarmiges Tier am Meeresgrund
SEGEL|Der Wind bläht es
SEGELBOOT|Es braucht Wind
SEHNE|Sie verbindet Muskel und Knochen
SEIDE|Edler Stoff von einer Raupe
SEIFE|Sie macht die Hände sauber
SEIFENBLASE|Schillernde Kugel, die schnell platzt
SEIL|Dickes Tau
SEILBAHN|Gondel auf den Berg
SEILER|Handwerker, der dicke Taue macht
SEITE|Teil eines Buchs
SEKRETARIAT|Büro in der Schule
SEKUNDE|Sechzigster Teil der Minute
SELLERIE|Knolle für die Suppe
SENF|Er gehört zur Wurst
SENSE|Werkzeug des Schnitters
SEPTEMBER|In diesem Monat beginnt der Herbst
SERIE|Fernsehgeschichte in vielen Folgen
SERUM|Mittel gegen Schlangengift
SERVIETTE|Sie liegt neben dem Teller
SESAM|Er öffnet sich im Märchen
SESSEL|Bequemes Sitzmöbel
SIEB|Es trennt Nudeln und Wasser
SIEBEN|Zahl der Zwerge im Märchen
SIEG|Ziel jeder Mannschaft
SIEGEL|Es verschließt alte Briefe
SIGNAL|Zeichen für den Zug
SILBER|Edelmetall für den zweiten Platz
SILO|Speicher für Getreide
SINN|Sehen und Hören gehören dazu
SIRENE|Sie heult bei Alarm
SIRUP|Dicker, süßer Saft
SITZ|Platz im Zug
SKAT|Kartenspiel für drei
SKELETT|Alle Knochen zusammen
SKI|Brett für den Schnee
SKIZZE|Schnelle Zeichnung
SKORPION|Tier mit Giftstachel und Sternzeichen
SMARAGD|Tiefgrüner Edelstein
SOCKE|Sie verschwindet gern in der Waschmaschine
SOFA|Sitzmöbel für mehrere
SOHLE|Unterseite des Schuhs
SOHN|Männliches Kind der Eltern
SOLDAT|Er trägt Uniform und Helm
SOLO|Auftritt ganz allein
SOMMER|Wärmste Jahreszeit
SOMMERFERIEN|Sechs Wochen ohne Schule
SONNE|Sie scheint am Tag
SONNENBLUME|Sie dreht ihren gelben Kopf zum Licht
SONNENBRAND|Rote Haut nach dem Strandtag
SONNENBRILLE|Dunkle Gläser für helle Tage
SONNENSCHEIN|Schönes Wetter
SONNTAG|Ruhetag
SPACHTEL|Der Maler glättet damit die Wand
SPAGHETTI|Lange dünne Nudeln
SPANIEN|Land des Flamenco
SPARGEL|Weißes Gemüse im Frühling
SPARSCHWEIN|Es wird für die Münzen geschlachtet
SPARTA|Gegner Athens in der Antike
SPASS|Er macht gute Laune
SPATEN|Werkzeug für den Garten
SPATZ|Frecher kleiner Vogel
SPECHT|Er klopft an Bäume
SPEER|Man wirft ihn in der Leichtathletik
SPEICHER|Hier bleiben die Daten
SPEISE|Gericht auf der Karte
SPERLING|Anderer Name für den Spatz
SPHINX|Löwin mit Menschenkopf bei den Pyramiden
SPIEGEL|Darin sieht man sich selbst
SPIEGELEI|Gebratenes mit gelbem Auge
SPIEL|Mensch ärgere dich nicht
SPIELER|Er steht auf dem Platz
SPIELPLATZ|Ort mit Rutsche und Schaukel
SPINAT|Lieblingsspeise von Popeye
SPINNE|Tier mit acht Beinen
SPINNENNETZ|Kunstwerk mit acht Beinen gewebt
SPION|Geheimer Kundschafter
SPIRALE|Form des Schneckenhauses
SPLITTER|Er steckt schmerzhaft im Finger
SPORT|Bewegung für die Gesundheit
SPRACHE|Deutsch oder Englisch
SPRITZE|Der Arzt gibt sie
SPRUNG|Weit oder hoch in der Leichtathletik
STAB|Der Zauberer schwingt ihn
STACHEL|Waffe der Biene
STADION|Hier jubeln die Fans
STADT|Großer Ort
STAFFEL|Vier Läufer mit einem Stab
STAHL|Hartes Metall aus Eisen
STALL|Haus der Tiere
STANGE|Der Hochspringer überquert sie
STAPEL|Viele Bücher übereinander
STAR|Singvogel mit schillerndem Gefieder
STATION|Hier hält die Bahn
STATUE|Figur aus Marmor
STAU|Er nervt auf der Autobahn
STAUB|Er liegt auf alten Möbeln
STAUBSAUGER|Lauter Helfer beim Putzen
STEAK|Gebratenes Stück Rindfleisch
STECKDOSE|Hier kommt der Strom aus der Wand
STEIN|Harter Brocken
STEINBOCK|Kletterer in den Alpen und Sternzeichen
STEINPILZ|Beliebter Fund im Wald mit brauner Kappe
STEMPEL|Er druckt mit Farbe vom Kissen
STERN|Er funkelt am Nachthimmel
STERNBILD|Großer Wagen oder Orion
STERNSCHNUPPE|Man wünscht sich etwas, wenn man sie sieht
STIEFEL|Hoher Schuh
STIEFMUTTER|Sie ist im Märchen meistens böse
STIER|Er steht in der Arena dem Torero gegenüber
STIL|Eigene Art, sich zu kleiden
STIMME|Sie ist beim Heiser sein weg
STIRN|Sie ist über den Augen
STOFF|Der Schneider näht daraus ein Kleid
STOPPUHR|Sie misst die Zeit des Läufers
STORCH|Er bringt angeblich die Kinder
STRAHL|Er kommt von der Sonne
STRAND|Hier liegt man am Meer
STRANDKORB|Sitzmöbel an der Ostsee
STRAUCH|Busch
STREICHHOLZ|Es entzündet die Kerze
STREIFEN|Das Zebra hat viele davon
STROH|Trockene Halme im Stall
STROM|Er kommt aus der Steckdose
STROPHE|Teil des Gedichts
STRUDEL|Gebäck mit Äpfeln aus Wien
STRUMPF|Er wärmt Fuß und Wade
STUDENT|Er lernt an der Universität
STUHL|Möbel zum Sitzen
STUNDE|Sechzig Minuten
STURM|Sehr starker Wind
SUMPF|Nasses Gelände
SUPERMARKT|Hier schiebt man den Einkaufswagen
SUPPE|Man isst sie mit dem Löffel
SZENE|Teil eines Theaterstücks
TABLETT|Der Kellner trägt darauf die Gläser
TABLETTE|Medizin zum Schlucken
TAFEL|Sie hängt im Klassenzimmer
TAG|Er hat vierundzwanzig Stunden
TAL|Es liegt zwischen den Bergen
TALENT|Angeborene Begabung
TANGO|Tanz aus Argentinien
TANK|Er fasst das Benzin
TANNE|Beliebter Baum an Weihnachten
TANNENBAUM|Lied und Schmuckstück im Dezember
TANNENZAPFEN|Futter für das Eichhörnchen
TANTE|Schwester der Mutter
TANZ|Bewegung zur Musik
TAPETE|Papier an der Wand
TARANTEL|Große haarige Spinne
TARNUNG|Sie macht das Tier unsichtbar
TARZAN|Er schwingt sich an Lianen
TASCHE|Beutel zum Tragen
TASCHENLAMPE|Licht für die Nachtwanderung
TASCHENTUCH|Hilfe bei Schnupfen
TASCHENUHR|Zeitmesser an der Kette
TASSE|Gefäß für Kaffee
TASTATUR|Damit schreibt man am Computer
TASTE|Teil des Klaviers
TAT|Der Krimi klärt sie auf
TATORT|Krimi am Sonntagabend
TAU|Dickes Seil auf dem Schiff
TAUBE|Vogel des Friedens
TAUCHER|Er schwimmt mit Sauerstoffflasche
TAUFE|Dabei bekommt das Baby seinen Namen
TAXI|Auto mit Fahrer zum Mieten
TEE|Aufguss aus Blättern
TEEBEUTEL|Er hängt im heißen Wasser
TEEKANNE|Gefäß für das Getränk der Briten
TEICH|Kleines stehendes Gewässer
TEIG|Er wird im Ofen zu Brot
TEIL|Stück vom Ganzen
TELEFON|Es klingelt
TELESKOP|Damit schaut man zu den Sternen
TELLER|Geschirr für das Essen
TEMPEL|Heiligtum der alten Griechen
TEMPO|Geschwindigkeit
TENNIS|Sport mit Netz und gelbem Ball
TENOR|Hohe Männerstimme
TEPPICH|Er liegt auf dem Boden
TERRASSE|Hier frühstückt man im Sommer
TEST|Kurze Prüfung
TEUER|Gegenteil von billig
TEUFEL|Er hat Hörner und einen Pferdefuß
THEATER|Hier spielen Schauspieler auf der Bühne
THEATERKARTE|Man braucht sie für das Stück am Abend
THEMA|Darum geht es im Aufsatz
THERMOMETER|Es misst die Temperatur
THRON|Sitz des Königs
TIER|Hund, Katze oder Maus
TIGER|Gestreifte Raubkatze
TINTE|Sie ist im Füller
TINTENFISCH|Weichtier mit vielen Armen, das schwarz spritzt
TISCH|Möbel zum Essen
TISCHTENNIS|Sport mit kleiner Kelle und Zelluloidball
TITEL|Er steht auf dem Buch
TOAST|Geröstete Brotscheibe
TOCHTER|Weibliches Kind der Eltern
TOD|Ende des Lebens
TOMATE|Rotes Gemüse für die Pizza
TON|Er macht die Musik
TONNE|Tausend Kilogramm
TOPF|Gefäß zum Kochen
TOR|Ziel beim Fußball
TORTE|Kuchen mit viel Sahne
TORTENGUSS|Glasur über dem Obstkuchen
TOTAL|Ganz und gar
TOTENKOPF|Bild auf der Piratenflagge
TRABANT|Auto aus der DDR
TRAINER|Er sitzt auf der Bank und wechselt aus
TRAKTOR|Fahrzeug des Bauern
TRAMPOLIN|Sprunggerät im Garten
TRAUBE|Aus ihr wird Wein
TRAUER|Gefühl auf der Beerdigung
TRAUM|Man erlebt ihn im Schlaf
TREFFER|Er landet im Netz
TREIBHAUS|Hier reifen Tomaten hinter Glas
TREPPE|Sie hat viele Stufen
TREPPENHAUS|Hier läuft man zu Fuß in den dritten Stock
TRESEN|Hier steht der Wirt
TRESOR|Panzerschrank
TREUE|Man schwört sie sich bei der Hochzeit
TRICHTER|Er hilft beim Umfüllen
TRIKOT|Hemd des Fußballers
TRITT|Stoß mit dem Fuß
TRIUMPH|Großer Sieg
TROLL|Hässliches Wesen aus Norwegen
TROMMEL|Schlaginstrument
TROMPETE|Helles Blechblasinstrument
TROPFEN|Kleine Menge Wasser
TROPFSTEIN|Er wächst langsam in der Höhle
TROST|Den braucht, wer weint
TROTTEL|Dummkopf
TRUHE|Schatzkiste
TRUTHAHN|Großer Vogel, der kollert
TUBA|Größtes Blechblasinstrument
TUBE|Darin ist die Zahnpasta
TUCH|Stück Stoff
TULPE|Frühlingsblume aus Holland
TUNNEL|Weg durch den Berg
TURM|Hohes, schmales Bauwerk
TURNEN|Sport an Reck und Barren
TURNER|Er schwingt am Reck
TURNIER|Wettkampf der Ritter
TURNSCHUH|Er gehört zum Sportunterricht
UFER|Rand des Flusses
UHR|Sie zeigt die Zeit
UHRMACHER|Er repariert winzige Räder und Zeiger
UHU|Große Eule und Klebstoff
ULME|Laubbaum
UMARMUNG|Zärtliche Begrüßung
UMWEG|Nicht die kürzeste Strecke
UNFALL|Zusammenstoß im Verkehr
UNFUG|Alberner Blödsinn
UNGARN|Land mit Budapest
UNI|Hier wird studiert
UNIFORM|Einheitliche Kleidung
UNIVERSUM|Alle Galaxien zusammen
UNKRAUT|Es vergeht nicht
UNRUHE|Nervosität
UNTEN|Nicht oben
URAL|Gebirge zwischen Europa und Asien
URKUNDE|Papier für den Sieger
URLAUB|Freie Zeit vom Beruf
URNE|Bei der Wahl wirft man den Zettel hinein
URWALD|Hier schwingen Affen an Lianen
VAMPIR|Er trinkt Blut und meidet die Sonne
VANILLE|Beliebte gelbliche Eissorte
VASE|Gefäß für Blumen
VATER|Männlicher Elternteil
VEILCHEN|Kleine Blume und blaues Auge
VENEDIG|Stadt der Gondeln
VENTIL|Es sitzt am Fahrradschlauch
VENUS|Göttin der Liebe
VERBAND|Er kommt um die Wunde
VERKEHR|In der Stadt staut er sich
VERLIES|Kerker der Burg
VERLUST|Gegenteil von Gewinn
VERRAT|Judas beging ihn
VERS|Zeile im Gedicht
VERSTECK|Hier findet dich keiner
VERTRAG|Man unterschreibt ihn
VIER|Zahl der Jahreszeiten
VIOLETT|Farbe des Veilchens
VIOLINE|Anderes Wort für Geige
VITAMIN|Es ist gesund und hat einen Buchstaben
VITRINE|Schrank aus Glas
VOGEL|Tier mit Federn
VOGELNEST|Darin liegen Eier
VOGELSCHEUCHE|Sie steht mit Strohhut im Feld
VOKAL|A, E, I, O oder U
VOLK|Bewohner eines Landes
VOLL|Gegenteil von leer
VOLLMOND|Er scheint, wenn der Werwolf heult
VORHANG|Er hängt vor der Bühne
VORNAME|Anna oder Peter
VORRAT|Das Eichhörnchen legt ihn an
VULKAN|Berg, der Lava speit
WAAGE|Sie zeigt das Gewicht
WABE|Sechseckige Zelle im Bienenstock
WACHS|Material der Kerze
WACHTEL|Kleiner Hühnervogel mit gesprenkelten Eiern
WADE|Muskel am Unterschenkel
WAFFE|Pistole oder Schwert
WAFFEL|Gebäck aus dem heißen Eisen
WAGEN|Er wird gezogen oder gefahren
WAHL|Der Bürger gibt seine Stimme ab
WAL|Größtes Tier der Welt
WALD|Hier stehen viele Bäume
WALLACH|Kastrierter Hengst
WALNUSS|Ihr Kern sieht aus wie ein Gehirn
WALROSS|Robbentier mit langen Hauern
WALZER|Tanz im Dreivierteltakt
WAND|Hier hängen die Bilder
WANDERER|Er trägt Rucksack und feste Schuhe
WANGE|Seitlicher Teil des Gesichts
WANNE|Man badet darin
WAPPEN|Zeichen auf dem Schild des Ritters
WARE|Sie liegt im Regal des Ladens
WARM|Angenehm temperiert
WARNUNG|Achtung, bissiger Hund
WARZE|Die Hexe hat sie auf der Nase
WASCHBECKEN|Hier putzt man sich die Zähne
WASSER|Es kommt aus dem Hahn
WASSERFALL|Der Fluss stürzt in die Tiefe
WASSERHAHN|Man dreht ihn auf und zu
WASSERMELONE|Große grüne Frucht mit rotem Fleisch
WASSERPISTOLE|Spielzeug, das nass macht
WATTE|Weich und weiß im Bad
WATTENMEER|Hier kann man bei Ebbe spazieren gehen
WEBER|Handwerker am Stoff
WECKER|Er klingelt am Morgen
WEG|Der Wanderer folgt ihm
WEIDE|Futterplatz der Kühe
WEIHNACHTEN|Fest am Ende des Jahres
WEIN|Getränk aus Trauben
WEINTRAUBE|Obst vom Rebstock
WEISE|Klug und erfahren
WEIT|Gegenteil von nah
WEIZEN|Getreide für helles Mehl
WELLE|Bewegung auf dem Wasser
WELT|Die ganze Erde
WELTKUGEL|Globus
WELTMEISTER|Titel der besten Mannschaft
WERBUNG|Sie unterbricht den Film
WERFT|Hier werden Schiffe gebaut
WERKSTATT|Hier wird das Auto repariert
WERKZEUG|Hammer und Zange
WERWOLF|Er verwandelt sich bei Vollmond
WESPE|Gelb-schwarzes Insekt mit Stachel
WESTE|Jacke ohne Arme
WESTEN|Dort geht die Sonne unter
WETTER|Sonne, Wind und Regen
WETTERHAHN|Er dreht sich auf dem Kirchturm
WIEGE|Schaukelbett für Babys
WIEN|Hauptstadt mit Riesenrad
WIESE|Hier blühen wilde Blumen
WIESEL|Flinkes kleines Raubtier
WILDNIS|Natur ohne Menschen
WIMPER|Haar am Auge
WIND|Bewegte Luft
WINDEL|Kleidung für das Baby
WINKEL|Er hat höchstens dreihundertsechzig Grad
WINTER|Kälteste Jahreszeit
WINTERSCHLAF|Der Igel hält ihn bis zum Frühling
WINZER|Er macht aus Trauben Wein
WIPPE|Spielgerät für zwei
WIRBEL|Teil des Rückgrats
WIRBELSTURM|Hurrikan
WIRT|Ihm gehört die Kneipe
WISENT|Europäischer Verwandter des Bisons
WITZ|Man lacht darüber
WOCHE|Sieben Tage
WOHNUNG|Zimmer, Küche, Bad
WOLF|Wildes Tier, das heult
WOLKE|Weißes Gebilde am Himmel
WOLKENKRATZER|Sehr hohes Gebäude in New York
WOLLE|Material für Pullover
WORT|Es besteht aus Buchstaben
WRACK|Gesunkenes Schiff
WUNDE|Verletzung
WUNDER|Etwas Unerklärliches
WUNDERKERZE|Sie sprüht Funken
WUNSCH|Die Fee erfüllt ihn
WUNSCHZETTEL|Kinder schreiben ihn vor Weihnachten
WURM|Er kriecht durch die Erde
WURST|Beilage zum Sauerkraut
WURZEL|Unterirdischer Teil der Pflanze
WUT|Heftiger Zorn
YOGA|Übungen aus Indien
ZAHL|Sieben oder zwölf
ZAHN|Er sitzt im Mund
ZAHNARZT|Er bohrt
ZAHNPASTA|Sie kommt aus der Tube auf die Bürste
ZANGE|Werkzeug zum Greifen
ZAR|Früherer Herrscher in Russland
ZAUBER|Magie
ZAUBERER|Er zieht Kaninchen aus dem Hut
ZAUN|Er umgibt den Garten
ZEBRA|Gestreiftes Tier
ZEH|Er sitzt am Fuß
ZEHE|Teil des Fußes
ZEHN|Zahl aller Finger
ZEICHNER|Er arbeitet mit dem Bleistift
ZEIT|Sie vergeht
ZEITMASCHINE|Mit ihr könnte man zu den Dinosauriern reisen
ZEITUNG|Sie liegt morgens im Briefkasten
ZELT|Unterkunft beim Camping
ZENTRUM|Mitte der Stadt
ZETTEL|Kleines Stück Papier
ZEUGE|Er hat die Tat gesehen
ZEUGNIS|Es gibt darin Noten
ZIEGE|Sie meckert
ZIEGEL|Er liegt auf dem Dach
ZIEGENBOCK|Tier mit Bart und Hörnern
ZIEL|Ende der Rennstrecke
ZIFFERBLATT|Es trägt die Zahlen der Uhr
ZIGARRE|Dicke Rauchware aus Kuba
ZIKADE|Sie zirpt am Mittelmeer
ZIMMERMANN|Handwerker, der Dachstühle baut
ZIMT|Braunes Gewürz zu Milchreis
ZINN|Metall für kleine Soldaten
ZIRKUS|Hier treten Clowns auf
ZITHER|Zupfinstrument aus den Alpen
ZITRONE|Saure gelbe Frucht
ZOLL|Kontrolle an der Grenze
ZOO|Tiere hinter Gittern
ZOPF|Geflochtenes Haar
ZUCKER|Er macht den Tee süß
ZUCKERWATTE|Klebriges Rosa am Stiel vom Jahrmarkt
ZUFALL|Glück ohne Plan
ZUG|Er fährt auf Schienen
ZUKUNFT|Sie kommt nach der Gegenwart
ZUNGE|Damit schmeckt man
ZWEI|Kleinste gerade Zahl
ZWEIG|Kleiner Ast
ZWERG|Kleiner Mann mit Zipfelmütze
ZWIEBACK|Trockenes Gebäck bei Bauchweh
ZWIEBEL|Sie treibt Tränen in die Augen
ZWILLING|Kind, das nicht allein zur Welt kam
ZYLINDER|Hoher Hut
`;
  const en = `
ABSENT|Not in class today
ACCENT|It tells where a speaker comes from
ACE|Highest card in the deck
ACHE|Dull pain
ACID|Sour chemical
ACORN|Nut that grows into an oak
ACRE|Measure of farmland
ACROBAT|He or she does somersaults in the circus
ACT|Part of a play
ACTOR|Someone who plays a part on stage
ADDRESS|You write it on an envelope
ADMIRAL|High officer in the navy
ADVENTURE|Exciting experience
AFRICA|Continent with the Sahara
AGE|Number of years you have lived
AGO|Long, long … in a faraway land
AID|Help
AIM|What an archer does first
AIR|What we breathe
AIRLINE|Company that flies you on holiday
AIRPORT|Planes take off and land here
ALARM|It wakes you in the morning
ALBUM|Book for photos
ALE|Pub drink
ALIEN|Visitor from another planet
ALLEY|Narrow lane between buildings
ALLIGATOR|Reptile found in Florida
ALMOND|Nut used in marzipan
ALONE|With nobody else
ALPHABET|A to Z
AMATEUR|Not a professional
AMBULANCE|It takes people to hospital
ANCHOR|It holds a ship in place
ANGEL|Heavenly being with wings
ANIMAL|Dog, cat or mouse
ANKLE|Joint above the foot
ANNIVERSARY|Couples celebrate it every year
ANSWER|It follows a question
ANT|Tiny insect that lives in a colony
ANTIQUE|Old and valuable
ANTLER|Horn of a deer
APARTMENT|Flat in America
APE|Gorilla or chimpanzee
APPLE|One a day keeps the doctor away
APRICOT|Small orange fruit
APRIL|Month that starts with fools
APRON|It keeps a cook's clothes clean
AQUARIUM|Glass tank for fish
ARC|Part of a circle
ARCHITECT|He or she designs buildings
AREA|Length times width
ARENA|Gladiators fought here
ARK|Noah's boat
ARM|It ends at the hand
ARMCHAIR|Comfortable seat
ARROW|It is shot from a bow
ART|Paintings and sculptures
ARTICHOKE|Green vegetable that looks like a flower bud
ARTIST|Someone who paints pictures
ASH|What a fire leaves behind
ASIA|Largest continent
ASPIRIN|Tablet for a headache
ASTRONAUT|Traveller in space
ATHENS|City with the Acropolis
ATHLETE|He or she runs or jumps in a stadium
ATLAS|Book of maps
ATOM|Tiny building block of everything
ATTIC|Room under the roof
AUGUST|Summer month after July
AUNT|Your mother's sister
AUSTRALIA|Home of the kangaroo
AUTHOR|He or she writes novels
AUTUMN|Season of falling leaves
AVALANCHE|Snow rushing down the slope
AVOCADO|Green fruit for guacamole
AXE|Tool for chopping wood
BABY|Very young child
BACKPACK|Hikers carry it on their shoulders
BACON|It goes with eggs at breakfast
BADGER|Animal with a striped face
BADMINTON|Game with a shuttlecock
BAG|You carry shopping in it
BAGPIPE|Scottish instrument
BAGPIPES|Scottish instrument
BAKER|Someone who makes bread
BAKERY|You buy rolls there
BALCONY|Romeo looked up to Juliet on it
BALL|Round toy that bounces
BALLERINA|She dances on her toes
BALLET|Dance on tiptoe
BALLOON|It floats when filled with gas
BAMBOO|Favourite food of the panda
BANANA|Curved yellow fruit
BANDAGE|It covers a wound
BANDIT|Robber in the Wild West
BANJO|Round string instrument of country music
BANK|Place to keep money
BANKER|He looks after your money
BANNER|Long cloth with a slogan
BAR|Place that serves cocktails
BARBECUE|Cooking outdoors over hot coals
BARN|Farm building
BARREL|Round wooden container
BASEMENT|Rooms below the ground
BASKET|Woven container
BASKETBALL|Sport with hoops and tall players
BAT|Flying mammal of the night
BATH|Tub for washing
BATHROOM|Place for a shower
BATTERY|It powers a torch
BATTLE|Fight between armies
BAY|Curved part of the coast
BEACH|Sandy place by the sea
BEACON|Light that warns ships
BEAK|A bird's mouth
BEAN|Vegetable that Jack planted
BEAR|Large animal that loves honey
BEARD|Hair on the chin
BEAVER|Animal that builds dams
BED|You sleep in it
BEDROOM|You sleep in this part of the house
BEE|Insect that makes honey
BEEHIVE|Busy home with a queen
BEER|Drink made from hops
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
BLACKBERRY|Dark fruit from a thorny bush
BLACKBOARD|Teachers write on it with chalk
BLANKET|It keeps you warm in bed
BLOOD|Red liquid in your body
BLOSSOM|Trees are covered with it in spring
BLUE|Colour of a clear sky
BLUEBERRY|Small fruit in muffins
BOARD|Chess is played on it
BOAT|Small vessel on the water
BOMB|It goes off with a bang
BONE|A dog loves to chew one
BONNET|Hat tied under the chin
BOOK|It has a cover and many pages
BOOKSHELF|Novels stand on it
BOOKWORM|Person who reads all the time
BOOT|Tall shoe
BORDER|Line between two countries
BOTTLE|Container with a narrow neck
BOTTLENECK|Narrow place where traffic slows down
BOUQUET|Bunch of flowers
BOW|Knot on a present
BOWL|Deep dish for soup
BOX|Cardboard container
BRACELET|Jewellery for the wrist
BRAIN|You think with it
BRANCH|Part of a tree
BREAD|It is sliced for toast
BREAKFAST|First meal of the day
BREEZE|Light wind
BRICK|Houses are built with it
BRIDE|She wears a white dress
BRIDGE|It crosses a river
BROCCOLI|Vegetable that looks like tiny trees
BRONZE|Metal for third place
BROOM|A witch rides on it
BROOMSTICK|A witch flies on it
BROTHER|Male relative
BRUSH|A painter's tool
BUBBLE|Soap makes it, and it pops
BUBBLEGUM|Pink sweet for blowing balloons
BUCKET|Container with a handle
BUFFALO|Large wild animal with horns
BULL|Male animal in a Spanish arena
BULLET|It is fired from a gun
BUS|Large vehicle with many passengers
BUTCHER|You buy meat from this person
BUTLER|He opens the door in a rich house
BUTTER|Yellow spread made from cream
BUTTERCUP|Small yellow flower in the meadow
BUTTERFLY|Insect with colourful wings
BUTTON|It fastens a shirt
CABBAGE|Round green vegetable
CABIN|Small wooden house
CABINET|Group of ministers
CACTUS|Prickly desert plant
CAGE|A bird may be kept in it
CAKE|Sweet treat with birthday candles
CALCULATOR|Small machine for sums
CALENDAR|It shows all the days of the year
CALF|Young cow
CAMEL|Desert animal with humps
CAMERA|It takes pictures
CAMP|Place full of tents
CAMPFIRE|You toast marshmallows over it
CAN|Tin for food
CANADA|Country with a maple leaf on its flag
CANAL|Man-made waterway
CANARY|Small yellow bird
CANDLE|It burns with a wick
CANDLESTICK|Holder for a light, used in a murder game
CANOE|Narrow boat with a paddle
CANYON|Grand one in Arizona
CAPE|Superman wears it
CAPTAIN|Person in charge of a ship
CAR|Vehicle with four wheels
CARAVAN|Home on wheels for holidays
CARD|Ace or king, for example
CARDBOARD|Boxes are made of it
CARE|What nurses give
CARNIVAL|Time of masks and parades
CARPENTER|He or she works with wood
CARPET|Floor covering
CARROT|Orange vegetable rabbits like
CART|A horse pulls it
CARTOON|Mickey Mouse is in it
CASE|A detective solves it
CASTLE|Home of a king
CAT|Pet that purrs
CATALOGUE|Book of things to order
CATERPILLAR|It turns into something with wings
CATHEDRAL|Very large church
CAULIFLOWER|White vegetable
CAVE|Hollow in a rock
CEILING|Michelangelo painted a famous one
CELLAR|Room under the house
CELLO|Large instrument between the knees
CEMENT|Builders mix it with water
CENT|A hundredth of a dollar
CHAIN|Metal links in a row
CHAIR|Seat for one
CHALK|It writes on a blackboard
CHAMELEON|Lizard that changes colour
CHAMPION|Winner of the competition
CHAPTER|Part of a book
CHEEK|Side of your face
CHEESE|Food that mice are said to love
CHEESECAKE|Creamy dessert from New York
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
CHOPSTICKS|You eat noodles with them
CHRISTMAS|Day with a decorated tree
CHURCH|Building with a steeple
CINEMA|Films are shown here
CINNAMON|Brown spice in apple pie
CIRCLE|Perfectly round shape
CIRCUS|Acrobats perform here
CITY|Very large town
CLASSROOM|Pupils learn in it
CLAW|Sharp nail of an animal
CLIFF|Steep rock by the sea
CLIMBER|He or she needs ropes and mountains
CLOCK|It shows the time
CLOCKWORK|Springs and cogs that make a toy move
CLOUD|White shape in the sky
CLOVER|Plant that is lucky with four leaves
CLOWN|Funny circus performer
CLUE|Hint for a detective
COAT|Warm winter clothing
COBWEB|Dusty threads in the corner
COCKROACH|Unwelcome insect in the kitchen
COCKTAIL|Mixed drink with a little umbrella
COCONUT|Large fruit of a palm
COD|Fish for fish and chips
COFFEE|Dark drink that wakes you up
COIN|Piece of metal money
COLD|Opposite of hot
COLLAR|Part of a shirt around the neck
COMB|It tidies your hair
COMEDY|Funny film or play
COMET|It crosses the sky with a tail
COMIC|Story told in pictures
COMPASS|It points north
COMPUTER|Machine with a keyboard and screen
CONCERT|Live music for an audience
COOK|Someone who prepares meals
COOKIE|American biscuit
COPPER|Reddish metal
CORAL|Reefs are made of it
CORE|Middle of an apple
CORK|It closes a wine bottle
CORN|Yellow vegetable on a cob
CORNER|Boxers sit in it
COSTUME|You wear it at a fancy dress party
COTTAGE|Small house in the country
COTTON|T-shirts are made of it
COUNTRY|France or Spain
COURAGE|What the Cowardly Lion wanted
COURTYARD|Open space inside a castle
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
CROSSWORD|Puzzle with clues
CROW|Black bird that caws
CROWN|A queen wears it
CRUMB|Tiny piece of bread
CRYSTAL|Clear stone for a fortune teller
CUBE|Shape of a dice
CUCUMBER|Long green salad vegetable
CUP|You drink tea from it
CUPBOARD|Plates are kept in it
CUPCAKE|Small treat with icing
CURTAIN|It hangs in front of a window
CUSHION|Soft thing on a sofa
CUSTOMER|He or she is always right
DAD|Father
DAFFODIL|Yellow spring flower
DAGGER|Short knife for stabbing
DAISY|White flower with a yellow centre
DANCE|Move to the music
DANCER|He or she moves to music
DANDELION|Its seeds fly away when you blow
DANGER|What a red sign warns of
DARK|Like the night
DATE|Day, month and year
DAUGHTER|Female child
DAWN|First light of the day
DAY|Twenty-four hours
DEAL|Agreement in business
DECEMBER|Last month of the year
DEER|Shy forest animal
DEN|Home of a lion
DENTIST|Someone who looks after your teeth
DESERT|Hot and dry place
DESK|Table for working
DESSERT|Sweet end of the meal
DETECTIVE|Job of Sherlock Holmes
DIAMOND|Hardest gemstone
DIARY|You write your secrets in it
DICE|Cubes with dots
DIET|You eat less on it
DINNER|Evening meal
DINOSAUR|Huge animal that died out
DISH|Meal or plate
DISHWASHER|Machine that cleans plates
DIVER|Swimmer with an air tank
DOCTOR|Someone who treats the sick
DOG|Man's best friend
DOLL|Toy with clothes
DOLPHIN|Clever sea mammal
DONKEY|Grey animal with long ears
DOOR|You knock on it
DOORBELL|Visitors press it
DOORMAT|You wipe your shoes on it
DOT|It sits on top of an i
DOVE|Bird of peace
DRAGON|Fire-breathing beast
DRAGONFLY|Insect with four clear wings near a pond
DRAMA|Serious play
DRAWBRIDGE|It lets you into the castle
DRAWER|It slides out of a desk
DREAM|It comes while you sleep
DRESS|Clothing in one piece
DRILL|Tool for making holes
DRIVER|Person behind the wheel
DRUM|Instrument you beat
DUCK|Bird that quacks
DUNGEON|Prison under a castle
DUST|It settles on shelves
DWARF|One of Snow White's seven friends
EAGLE|Large bird of prey
EAR|You hear with it
EARRING|Jewellery you wear in pairs
EARTH|Our planet
EARTHQUAKE|The ground shakes
EARTHWORM|Gardeners like this wriggling helper
EAST|Where the sun rises
EASTER|Time of the egg hunt
EASY|Not difficult
ECHO|It repeats what you shout
ECLIPSE|The moon hides the sun
EDGE|Outer part of a table
EEL|Fish that looks like a snake
EGG|It comes from a hen
EGYPT|Country of the pyramids
EIGHT|Number of legs on a spider
ELBOW|Joint in the arm
ELEPHANT|Grey animal with a trunk
ELEVATOR|American word for a lift
ELEVEN|Players in a football team
ELF|Santa's little helper
EMERALD|Green gemstone
EMPEROR|Napoleon was one
END|The last part
ENEMY|Opposite of friend
ENGINE|It makes a car go
ENGLAND|Country of King Arthur
ENVELOPE|A letter goes inside
ENVY|Green feeling
ERA|Long period of history
ESCALATOR|Moving stairs
ESCAPE|What a prisoner dreams of
EUROPE|Continent of France and Spain
EVEN|Like two, four and six
EVENING|Time before night
EXIT|The way out
EXPLORER|Columbus was one
EYE|You see with it
EYEBROW|Line of hair on the face
FACE|Eyes, nose and mouth
FACTORY|Goods are made here
FAIR|Place with rides and candyfloss
FAIRY|Tiny winged being that grants wishes
FAIRYTALE|Story that begins with once upon a time
FALCON|Fast bird of prey
FAMILY|Parents and children
FAN|It cools you in summer
FARM|Home of cows and pigs
FARMER|Person who grows crops
FAT|Butter is mostly this
FATHER|Male parent
FEAR|Feeling in the dark
FEATHER|A bird is covered with them
FEE|Money for a service
FENCE|It goes round a garden
FERRY|Boat that carries cars
FESTIVAL|Many bands in a muddy field
FEVER|Very high body temperature
FIDDLE|Folk name for a violin
FIELD|Open land on a farm
FIG|Sweet fruit with many seeds
FIGHTER|Boxer
FILM|It is shown at the cinema
FINGER|Part of the hand
FINGERNAIL|You can paint it red
FIRE|It burns
FIREFLY|Insect that glows at night
FIREMAN|He slides down a pole
FIREPLACE|Santa comes out of it
FIREWORK|It lights up the sky on New Year's Eve
FIREWORKS|They light up the sky on New Year's Eve
FISH|Animal with gills
FISHERMAN|He throws a net into the sea
FIST|Closed hand
FIVE|Fingers on one hand
FLAG|It flies on a pole
FLAME|Burning part of a candle
FLAMINGO|Pink bird that stands on one leg
FLEA|Tiny jumper on a dog
FLOUR|Bread is made from it
FLOWER|Rose or tulip
FLU|Winter illness
FLUTE|Woodwind instrument held sideways
FLY|Annoying insect
FOG|It makes it hard to see
FOOT|It goes in a shoe
FOOTBALL|Sport with goals and a referee
FOOTPRINT|You leave it in the sand
FOREST|Place full of trees
FORK|Cutlery with prongs
FOSSIL|Remains of ancient life in rock
FOUNTAIN|Water shoots up from it
FOUR|Number of seasons
FOX|Sly animal with a red coat
FRAME|It goes round a picture
FRANCE|Country famous for baguettes
FRECKLES|Little brown spots on the face
FREEZER|Ice cream is kept in it
FRIDAY|Last school day of the week
FRIDGE|It keeps milk cool
FRIEND|Someone you like
FROG|Green animal that croaks
FROST|White ice on a cold morning
FRUIT|Apple, pear or plum
FUNNEL|It helps you pour into a bottle
FUR|Coat of an animal
GALAXY|The Milky Way is one
GALLERY|Paintings hang there
GAME|Something you play
GAP|Space to mind on the platform
GARAGE|The car sleeps here
GARDEN|Flowers and vegetables grow here
GARDENER|He or she plants flowers
GARLIC|Vampires hate it
GAS|Neither solid nor liquid
GATE|Door in a fence
GEM|Precious stone
GERMANY|Country with the city of Berlin
GHOST|It haunts old houses
GHOUL|Scary creature in graveyards
GIANT|Very tall fairy-tale figure
GIFT|Present
GINGER|Hot root for tea and biscuits
GINGERBREAD|Hansel and Gretel ate a house made of it
GIRAFFE|Animal with a very long neck
GLACIER|River of ice
GLADIATOR|Fighter in ancient Rome
GLASS|Windows are made of it
GLOBE|Round model of our planet
GLOVE|It keeps a hand warm
GLUE|It sticks things together
GNOME|Little statue in the garden
GOAL|It counts in football
GOAT|Farm animal with horns and a beard
GOBLET|Fancy old drinking cup
GOBLIN|Ugly little creature in fairy stories
GOLD|Metal for the winner's medal
GOLDFISH|Small orange pet in a bowl
GONDOLA|Boat in Venice
GOOSE|Large bird that honks
GOOSEBERRY|Green, sour, hairy fruit
GORILLA|Largest of the apes
GRANDFATHER|Old relative, or a tall clock
GRANDMOTHER|The wolf dressed up as her
GRAPE|Wine is made from it
GRAPEFRUIT|Bitter pink breakfast fruit
GRAPES|Bunch of fruit for wine
GRASS|It grows on a lawn
GRASSHOPPER|Green insect that jumps
GRAVITY|It made Newton's apple fall
GRAVY|Brown sauce for roast dinners
GREECE|Country with the Acropolis
GREEN|Colour of leaves
GREENHOUSE|Tomatoes grow in it
GROCERY|Shop for food
GUARDIAN|Someone who protects
GUITAR|Instrument with six strings
GUM|You chew it
GYMNAST|She turns somersaults on the beam
HAIL|Falling balls of ice
HAIR|A brush tidies it
HAIRBRUSH|You use it on your locks
HALL|Room behind the front door
HAM|Meat on a pizza with pineapple
HAMBURGER|Meat in a bun
HAMMER|Tool for hitting nails
HAMMOCK|Hanging bed between two trees
HAMSTER|Small pet with full cheeks
HAND|It has five fingers
HANDBAG|She keeps her keys and phone in it
HANDLE|Part of a cup
HANDSHAKE|Polite greeting
HANDWRITING|A doctor's is often hard to read
HARBOUR|Ships are safe here
HARE|It lost the race to the tortoise
HARP|Large instrument with many strings
HARVEST|Farmers bring it in at the end of summer
HAT|You wear it on your head
HAWK|Bird of prey with sharp eyes
HAY|Dried grass for animals
HAYSTACK|Bad place to look for a needle
HAZELNUT|Nut in many chocolate spreads
HEAD|It wears the hat
HEADACHE|Aspirin helps against this pain
HEADPHONES|You listen to music alone with them
HEART|It beats in your chest
HEAT|What an oven gives
HEAVEN|Home of angels
HEDGE|Wall of bushes
HEDGEHOG|Small animal covered in spines
HEEL|Back of the foot
HEIRLOOM|Old object passed down in a family
HELICOPTER|It flies with spinning blades
HELMET|It protects a rider's head
HEN|She lays eggs
HERB|Basil or parsley
HERMIT|He lives alone
HERO|Brave person in a story
HERON|Grey bird that stands still in water
HERRING|Silver fish from the North Sea
HIGHWAY|Wide American road
HILL|Small mountain
HIPPO|Large animal that lives in African rivers
HIVE|Home of bees
HOLE|A golfer aims for it
HOLIDAY|Time away from school or work
HOLLOW|Empty inside
HOLLY|Prickly Christmas plant
HOME|Where the heart is
HOMEWORK|The dog ate it, says the pupil
HONEY|Sweet food made by bees
HONEYCOMB|Bees build it from wax
HONEYMOON|Trip after the wedding
HOOD|It keeps your head dry
HOOK|It catches a fish
HORIZON|Line where sky and sea meet
HORN|A unicorn has just one
HORSE|Animal you can ride
HORSESHOE|It brings luck
HOSPITAL|Sick people are treated here
HOT|Like the sun
HOTEL|Travellers sleep here
HOUR|Sixty minutes
HOURGLASS|Sand runs through it
HOUSE|Building to live in
HUNDRED|Ten times ten
HUNGER|Your stomach rumbles from it
HUNTER|He killed Bambi's mother
HURRICANE|Violent tropical storm
HUSBAND|Married man
HUT|Small wooden house
HYENA|Animal that seems to laugh
ICE|Frozen water
ICEBERG|It sank the Titanic
ICELAND|Country with geysers and volcanoes
ICICLE|It hangs from a roof in winter
IDEA|Sudden thought
IGLOO|House made of snow
INDIA|Country with the Taj Mahal
INK|A pen is filled with it
INSECT|Animal with six legs
IRELAND|The Emerald Isle
IRON|It smooths your clothes
ISLAND|Land with water all around
ISLE|Small piece of land in the sea
ITALY|Country shaped like a boot
IVY|Evergreen climbing plant
JACKET|Short coat
JAGUAR|Spotted big cat in South America
JAM|Sweet fruit spread
JANUARY|First month
JAPAN|Land of the rising sun
JAR|Glass container for jam
JAW|Bone that holds the teeth
JAZZ|Music from New Orleans
JEANS|Blue trousers
JELLYFISH|See-through animal that stings
JET|Fast plane
JEWEL|Precious stone in a crown
JIGSAW|Picture in many pieces
JOB|You earn money with it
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
KINGDOM|A crown rules it
KISS|It woke Sleeping Beauty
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
LADYBIRD|Red insect with black spots
LAKE|Water with land all around
LAMB|Young sheep
LAMP|It gives light
LANDLORD|You pay him the rent
LANDSCAPE|Painting of hills and fields
LANE|Narrow road
LANTERN|Light you can carry
LAP|Once around the track
LAUNDRY|Clothes to be washed
LAVA|Hot liquid rock
LAVENDER|Purple plant from Provence
LAW|Parliament makes it
LAWN|Neatly cut grass
LAWYER|He or she speaks for you in court
LEAF|It falls from a tree
LEATHER|Shoes are made of it
LEG|You walk on it
LEGEND|Old story like King Arthur's
LEMON|Sour yellow fruit
LEMONADE|Sour and sweet summer drink
LEOPARD|Big cat with spots
LESSON|Forty-five minutes at school
LETTER|A to Z, or something in an envelope
LETTUCE|Green leaves for a salad
LIBRARIAN|He or she looks after books
LIBRARY|Place to borrow books
LIE|It made Pinocchio's nose grow
LIFEBOAT|It saves people at sea
LIGHT|It travels faster than sound
LIGHTHOUSE|It guides ships at night
LIGHTNING|Flash in the sky
LIME|Green citrus fruit
LINE|People wait in it
LION|King of the animals
LIP|Edge of the mouth
LIPSTICK|Red colour for the mouth
LIQUID|Water is one
LIST|Santa checks it twice
LIZARD|Small reptile with a tail
LLAMA|Woolly animal that spits
LOBSTER|Sea animal with big claws
LOCK|A key opens it
LOG|Piece of wood for the fire
LOLLIPOP|Sweet on a stick
LONDON|City on the Thames
LOTTERY|You can win millions in it
LUGGAGE|Bags and suitcases
LUNCH|Midday meal
LUNG|You breathe with it
MACARONI|Pasta that goes with cheese
MACHINE|It works without getting tired
MAGIC|What Harry Potter studies
MAGICIAN|He pulls a rabbit from his hat
MAGNET|It attracts iron
MAGPIE|Black and white bird that likes shiny things
MAILBOX|Letters land in it in America
MAMMAL|Whale, dog or human
MANGO|Sweet tropical fruit
MAP|It shows you the way
MAPLE|Tree that gives sweet syrup
MARATHON|Race of about 42 kilometres
MARBLE|Stone for statues, and a small glass ball
MARCH|Third month
MARKET|Stalls sell fruit and vegetables here
MARMALADE|Orange spread loved by Paddington
MARS|The red planet
MARSHMALLOW|Soft sweet you toast over a fire
MASK|It hides your face
MASTER|A dog obeys him
MAT|It lies in front of the door
MATCH|It lights a candle
MATTRESS|Soft part of the bed
MAY|Month between April and June
MEADOW|Field full of wild flowers
MEAL|Breakfast or lunch
MEAT|A butcher sells it
MEDAL|Prize for an athlete
MEDICINE|It helps you get well
MELON|Large juicy fruit
MEMORY|Elephants have a good one
MENU|List in a restaurant
MERMAID|Half woman, half fish
MESSAGE|Text on your phone
METAL|Iron or gold
METEOR|Shooting star
MICE|Three blind animals in a rhyme
MICROPHONE|A singer holds it
MICROSCOPE|It makes tiny things visible
MICROWAVE|It heats food in seconds
MIDNIGHT|Cinderella must be home by then
MILE|Longer than a kilometre
MILK|White drink from a cow
MILKSHAKE|Cold drink with ice cream
MILLION|One followed by six zeros
MINT|Fresh herb for tea
MINUTE|Sixty seconds
MIRROR|You see yourself in it
MITTEN|Glove without fingers
MOLE|Animal that digs tunnels
MONDAY|Start of the working week
MONEY|You pay with it
MONKEY|Animal that swings from trees
MONSTER|It hides under the bed
MONTH|One twelfth of a year
MOON|It goes round the earth
MOONLIGHT|It shines on lovers at night
MOOSE|Largest kind of deer
MORNING|First part of the day
MOSQUITO|It bites and buzzes on summer nights
MOTH|It flies around lamps at night
MOTHER|Female parent
MOTORBIKE|Two wheels and a loud engine
MOTORWAY|Wide road for fast traffic
MOUNTAIN|Everest, for example
MOUSE|It is chased by the cat
MOUSETRAP|Small device with cheese in it
MOUSTACHE|Hair under the nose
MOUTH|You eat with it
MUD|Wet soil
MUFFIN|Small round cake
MUG|Big cup with a handle
MUMMY|Wrapped body from ancient times
MUSCLE|Exercise makes it stronger
MUSEUM|Old things are on show here
MUSHROOM|It has a cap and grows in the wood
MUSIC|Art made of sounds
MUSTARD|Hot yellow sauce for a sausage
NAIL|It is hit with a hammer
NAME|It is written on your passport
NAP|Short sleep
NAPKIN|You wipe your mouth with it
NECK|A giraffe has a long one
NECKLACE|Jewellery for the throat
NEEDLE|It has an eye but cannot see
NEIGHBOUR|Person next door
NEPHEW|Your brother's son
NEPTUNE|Roman god of the sea
NEST|Home for young birds
NET|Fishermen throw it into the water
NETTLE|Plant that stings
NEWSPAPER|It brings the headlines
NIGHT|Dark time
NIGHTINGALE|Bird that sings after dark
NIGHTMARE|Bad dream
NILE|Longest river in Africa
NINE|Lives of a cat
NOODLE|It swims in Asian soup
NOON|Twelve o'clock in the day
NORTH|Where a compass points
NORWAY|Country of the fjords
NOSE|You smell with it
NOTE|Short message
NOTEBOOK|You write your thoughts in it
NOVEL|Long story in a book
NOVEMBER|Grey autumn month
NUMBER|One, two or three
NURSE|She or he cares for patients
NUT|A squirrel hides it
NUTCRACKER|Ballet at Christmas
NUTMEG|Spice you grate on potatoes
OAK|Tree that grows from an acorn
OAR|It moves a rowing boat
OASIS|Green spot in the desert
OCEAN|The Atlantic, for example
OCTOBER|Month of Halloween
OCTOPUS|Sea animal with eight arms
OFFICE|Place with desks and computers
OIL|It keeps an engine running
OLIVE|Small fruit from Greece or Italy
OMELETTE|Dish of beaten eggs
ONE|First number
ONION|It makes you cry
OPERA|Story sung on stage
ORANGE|Fruit and colour
ORCHARD|Garden full of fruit trees
ORCHESTRA|Many musicians with a conductor
ORCHID|Elegant exotic flower
ORE|Rock containing metal
OSTRICH|Largest bird in the world
OTTER|Playful river animal
OUTLAW|Robin Hood was one
OVEN|Bread is baked in it
OWL|Wise bird of the night
OXYGEN|Gas we need to breathe
OYSTER|Pearls grow in it
PACKET|Crisps come in it
PADDLE|It moves a canoe
PADLOCK|Lovers leave it on a bridge
PAIN|What an injury causes
PAINT|It comes in many colours
PAINTER|Picasso was one
PALACE|Home of a queen
PALM|Tree on a tropical beach
PAN|You fry eggs in it
PANCAKE|Flat treat tossed in a pan
PANDA|Black and white bear
PANTHER|Black big cat
PAPER|You write on it
PARACHUTE|It slows your fall from a plane
PARAGRAPH|Block of text
PARCEL|It arrives by post
PARENT|Mother or father
PARIS|City with the Eiffel Tower
PARK|Green space in a city
PARROT|Bird that can talk
PARSLEY|Green herb
PASSENGER|He or she sits on the train
PASSPORT|You need it at the border
PASTRY|Dough for tarts
PATH|Way for walkers
PATIENT|Person in a hospital bed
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
PEPPERMINT|Fresh taste in tea
PERFUME|It smells nice and comes in a small bottle
PET|Animal in the house
PHARAOH|Ruler buried in a pyramid
PHARMACY|It sells medicine
PHOTO|Picture from a camera
PHOTOGRAPH|A camera takes it
PIANO|Instrument with black and white keys
PICNIC|Meal on a blanket outdoors
PICTURE|It hangs on the wall
PIE|Apple is a popular filling
PIG|Pink farm animal
PIGEON|Grey bird in city squares
PILLOW|Your head rests on it
PILOT|Someone who flies a plane
PIN|Small pointed object
PINE|Tree with needles
PINEAPPLE|Tropical fruit with a spiky top
PIPE|A plumber repairs it
PIRATE|Robber at sea
PIZZA|Round dish from Italy
PLANE|It flies from airport to airport
PLANET|Mars or Venus
PLASTIC|Material for bags and bottles
PLATE|Dish for a meal
PLAYGROUND|Place with swings and a slide
PLUM|Purple fruit with a stone
PLUMBER|He repairs pipes
POCKET|Small bag in your trousers
POCKETKNIFE|Folding tool for campers
POEM|Text that often rhymes
POET|He or she writes verses
POISON|Snow White's apple contained it
POLAND|Country with the city of Warsaw
POLICE|They catch thieves
POLICEMAN|He directs the traffic
POND|Small lake
PONY|Small horse
POOL|You swim in it
POPCORN|Snack at the cinema
PORRIDGE|The three bears had it for breakfast
PORT|Ships arrive here
PORTUGAL|Country with the city of Lisbon
POSTCARD|Greeting from a holiday
POT|You cook soup in it
POTATO|Chips are made from it
PRESENT|Wrapped surprise
PRESIDENT|He or she lives in the White House
PRINCE|Son of a king
PRINCESS|She could feel a pea under her mattress
PRISON|Place with cells and guards
PRIZE|The winner gets it
PUDDING|Sweet end to a meal
PUDDLE|Children love to jump in it after rain
PUMPKIN|Halloween lantern
PUPPET|Figure moved by strings
PUPPY|Young dog
PURPLE|Mix of red and blue
PUZZLE|Picture in many pieces
PYRAMID|Ancient tomb in Giza
QUARTET|Four musicians
QUEEN|She wears a crown
QUESTION|It wants an answer
QUILL|Old pen made from a feather
QUILT|Warm cover sewn from pieces
QUIZ|Game of questions
RABBIT|Animal with long ears
RACCOON|Animal with a black mask
RACE|Competition for runners
RACKET|You need it to play tennis
RADIO|It plays music and news
RADISH|Small, hot, red vegetable
RAFT|Simple boat of logs
RAIL|A train runs on it
RAIN|It falls from clouds
RAINBOW|It appears in sun and rain
RAINCOAT|You wear it in wet weather
RASPBERRY|Soft red fruit
RAT|Large relative of the mouse
RATTLE|Noisy toy for a baby
RATTLESNAKE|It warns you with its tail
RAVEN|Large black bird
RECIPE|Instructions for cooking
RECTANGLE|Shape with four right angles
RED|Colour of a fire engine
REFEREE|He shows the red card
REINDEER|Rudolph is one
REPORTER|He or she writes for a newspaper
REPTILE|Snake or crocodile
RESTAURANT|You eat out here
RHINO|Heavy animal with a horn on its nose
RIBBON|It decorates a present
RICE|White grain from Asia
RIDDLE|Tricky little question
RING|Jewellery for a finger
RIVER|It flows to the sea
ROAD|Cars drive on it
ROBE|A judge wears it
ROBOT|Machine that acts like a person
ROCKET|It flies into space
ROLLERCOASTER|Fast ride with loops
ROOF|Top of a house
ROOM|Kitchen or bathroom
ROOSTER|It crows at dawn
ROOT|The part of a plant underground
ROPE|Thick string
ROSE|Flower with thorns
ROSEMARY|Herb for roast lamb
RUBBER|Material for tyres
RUBY|Red gemstone
RUDDER|It steers a ship
RUG|Small carpet
RULER|It draws straight lines
RUM|Pirate's drink
RUN|Move fast on foot
RUST|It eats iron
SADDLE|A rider sits on it
SAIL|The wind fills it
SAILBOAT|It needs wind to move
SAILOR|Popeye's job
SALAD|Bowl of green leaves
SALE|Shops lower their prices for it
SALMON|Pink fish that swims upstream
SALT|It makes the sea taste as it does
SAND|Castles on the beach are made of it
SANDAL|Open summer shoe
SANDCASTLE|Children build it on the beach
SANDPAPER|It makes wood smooth
SANDWICH|Two slices with something in between
SAPPHIRE|Blue precious stone
SATELLITE|It circles the earth
SATURDAY|First day of the weekend
SATURN|Planet with rings
SAUCEPAN|You heat milk in it
SAUSAGE|Meat in a skin
SAW|It cuts wood
SAXOPHONE|Shiny jazz instrument
SCALES|They tell you your weight
SCAR|Mark left by a wound
SCARECROW|Straw man in a field
SCARF|It keeps your neck warm
SCHOOL|Children learn here
SCHOOLBAG|Pupils carry books in it
SCIENTIST|Einstein was one
SCISSORS|They cut paper
SCOOTER|Two small wheels and a handlebar
SCORPION|It has a sting in its tail
SCOTLAND|Land of kilts and lochs
SCREEN|Part of a computer you look at
SCREW|You turn it into wood
SCREWDRIVER|Tool, and a drink with orange juice
SCULPTURE|Rodin's Thinker is one
SEA|Large area of salt water
SEAGULL|Bird that steals chips at the seaside
SEAHORSE|Fish that swims upright
SEAL|Sea animal that claps
SEASHELL|You hear the ocean in it
SEASON|Spring or winter
SEAT|Place on a train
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
SHELTER|Safe place in a storm
SHEPHERD|Person who looks after a flock
SHERIFF|He wears a star
SHIELD|It protects a knight
SHIP|Large vessel at sea
SHIPWRECK|Divers look for treasure in it
SHIRT|It has a collar and buttons
SHOE|You wear it on your foot
SHOELACE|You tie it in a bow
SHOP|You buy things there
SHOULDER|A parrot sits on the pirate's
SHOVEL|Tool for digging
SHOWER|Quick wash standing up
SIGN|It tells drivers what to do
SILENCE|No sound at all
SILK|Fine cloth made by worms
SILVER|Metal for second place
SINGER|He or she performs with a microphone
SISTER|Female relative
SIX|Highest number on a dice
SKATEBOARD|Teenagers do tricks on its four wheels
SKELETON|All the bones together
SKI|You need two of them in the snow
SKIRT|A kilt is one
SKULL|Bone on a pirate flag
SKY|Clouds float in it
SKYSCRAPER|Very tall building
SLED|Santa's reindeer pull a big one
SLEDGE|It slides down a snowy hill
SLEEVE|Part of a shirt for the arm
SLIPPER|Soft shoe for the house
SLOTH|Very slow animal in the trees
SMILE|You do it for a photo
SMOKE|It rises from a chimney
SNAIL|It carries its house
SNAKE|Animal without legs
SNOW|White winter blanket
SNOWBALL|You throw it in winter
SNOWFLAKE|No two are the same
SNOWMAN|He has a carrot for a nose
SOAP|It makes hands clean
SOCCER|What Americans call football
SOCK|It goes between foot and shoe
SOFA|Comfortable seat for several
SOIL|Plants grow in it
SOLDIER|Member of an army
SON|Male child
SONG|You sing it
SOUP|You eat it with a spoon
SPAGHETTI|Long thin pasta
SPAIN|Country of flamenco
SPARROW|Small brown bird
SPIDER|It spins a web
SPINACH|Popeye's favourite food
SPONGE|It soaks up water
SPOON|Cutlery for soup
SPOTLIGHT|The star on stage stands in it
SPRING|Season after winter
SPY|Job of James Bond
SQUARE|Shape with four equal sides
SQUID|Sea animal that squirts ink
SQUIRREL|Animal with a bushy tail
STABLE|Horses live here
STADIUM|Football fans cheer there
STAGE|Actors stand on it
STAIRS|They lead to the next floor
STAMP|It goes on a letter
STAR|It twinkles at night
STARFISH|Five-armed creature of the sea
STATION|Trains stop here
STATUE|Figure made of stone
STEAK|Grilled piece of beef
STEAM|It comes out of a kettle
STOMACH|It rumbles when you are hungry
STONE|Small rock
STORK|It is said to bring babies
STORM|Very bad weather
STRANGER|Person you do not know
STRAW|You drink through it
STRAWBERRY|Red fruit with tiny seeds outside
STREET|Road with houses
STUDENT|He or she goes to university
SUBMARINE|Ship that dives
SUGAR|It makes tea sweet
SUITCASE|You pack it for a journey
SUMMER|Warmest season
SUN|It shines by day
SUNDAY|Day of rest
SUNFLOWER|Tall yellow plant that turns to the light
SUNGLASSES|They protect your eyes in summer
SUNRISE|Start of the day
SUNSET|Red sky in the evening
SUPERMARKET|You push a trolley in it
SURGEON|Doctor who operates
SWALLOW|Bird that flies south for winter
SWAMP|Wet land where alligators live
SWAN|White bird with a long neck
SWEATER|Warm knitted top
SWEDEN|Country of Pippi Longstocking
SWEETHEART|Darling
SWING|It hangs in the playground
SWORD|Weapon of a knight
SYMBOL|Heart or star, for example
SYRUP|It is poured on pancakes
TABLE|You eat at it
TABLET|Flat computer or pill
TADPOLE|It will be a frog one day
TAIL|A dog wags it
TAILOR|He makes suits
TANGO|Dance from Argentina
TANK|Fish swim in it at home
TAPE|Sticky strip
TAXI|Car with a driver for hire
TEA|Drink made from leaves
TEACHER|This person gives lessons
TEAM|Eleven players in football
TEAPOT|It is short and stout in a song
TEAR|It runs down your cheek
TEASPOON|You stir with it
TEDDY|Bear for a child's bed
TELEPHONE|It rings when someone calls
TELESCOPE|It brings the stars closer
TELEVISION|Screen in the living room
TEMPLE|Holy building of the ancient Greeks
TEN|All your fingers
TENNIS|Sport with a net and a yellow ball
TENT|Home on a camping trip
TEST|Exam at school
THEATRE|Plays are performed here
THERMOMETER|It measures temperature
THIEF|Someone who steals
THIMBLE|It protects a finger when sewing
THORN|Sharp part of a rose
THREAD|It goes through the eye of a needle
THREE|A crowd, after two is company
THRONE|Seat of a king
THUMB|Shortest and thickest finger
THUNDER|It follows lightning
THUNDERSTORM|Loud and wet weather with flashes
TICKET|You need it to get on a train
TIDE|It makes the sea rise and fall
TIE|It is worn with a suit
TIGER|Striped big cat
TIMBER|Shout when a tree falls
TIME|It flies when you are having fun
TIN|Metal for cans
TOAD|Warty relative of the frog
TOAST|Browned slice of bread
TOASTER|Bread jumps out of it
TOE|You have ten of them
TOILET|Smallest room in the house
TOMATO|Red fruit in ketchup
TONGUE|You taste with it
TOOL|Hammer or saw
TOOTH|It sits in your mouth
TOOTHBRUSH|You use it twice a day
TOOTHPASTE|It comes out of a tube in the bathroom
TORCH|It helps you see in the dark
TORNADO|It carried Dorothy to Oz
TORTOISE|Slow winner of a famous race
TOWEL|You dry yourself with it
TOWER|Tall narrow building
TOWN|Bigger than a village
TOY|Doll, ball or teddy
TRACTOR|Vehicle for a farmer
TRAFFIC|It is heavy at rush hour
TRAIN|It runs on rails
TREASURE|Pirates bury it
TREE|It has a trunk and branches
TREETOP|Birds sing up there
TRIANGLE|Shape with three sides
TROLL|He lives under a bridge in fairy tales
TROLLEY|You push it in a supermarket
TROMBONE|Brass instrument with a slide
TROPHY|Cup for the winner
TROUSERS|Clothing with two legs
TRUMPET|Bright brass instrument
TUBA|Largest brass instrument
TUESDAY|Second day of the working week
TULIP|Spring flower from Holland
TUNA|Fish in a sandwich
TUNNEL|Way through a mountain
TURKEY|Thanksgiving bird
TURTLE|Slow animal with a shell
TWILIGHT|Time between day and night
TWIN|Brother or sister born on the same day
UMBRELLA|It keeps the rain off
UNCLE|Your father's brother
UNICORN|Mythical horse
UNIFORM|Clothing for a whole team or army
UNIVERSE|All the stars and everything else
URN|Vase for ashes
VALLEY|Low land between hills
VAMPIRE|Count Dracula, for example
VAN|Small delivery truck
VANILLA|Popular pale ice cream flavour
VASE|Pot for flowers
VEGETABLE|Carrot or pea
VELVET|Soft cloth
VENICE|City of canals and masks
VENUS|Goddess of love
VEST|Clothing without sleeves
VILLAGE|Small place in the country
VINEGAR|Sour liquid on chips
VIOLIN|Small string instrument played with a bow
VISITOR|Guest
VITAMIN|Oranges have a lot of the C type
VOICE|You sing with it
VOLCANO|Mountain that spits lava
VOTE|You cast it in an election
VULTURE|Bird that eats dead animals
WAFFLE|Belgian treat with a grid pattern
WAGON|Cart pulled by horses
WAITER|He brings your food
WALES|Country with a dragon on its flag
WALL|It holds up the roof
WALLET|Banknotes are kept in it
WALLPAPER|It covers the living room
WALNUT|Nut that looks like a little brain
WALRUS|Sea animal with long tusks
WALTZ|Dance in three-four time
WARDROBE|Clothes hang in it
WARRIOR|Achilles was a famous one
WASP|Striped insect with a sting
WATCH|Clock on your wrist
WATER|It comes from the tap
WATERFALL|Niagara is one
WATERMELON|Big green fruit, red inside
WAVE|A surfer rides on it
WAX|Candles are made of it
WEATHER|Sun, rain or snow
WEB|A spider's home
WEDDING|Two people say yes
WEEK|Seven days
WELL|Deep hole with water
WEST|Where the sun sets
WHALE|Largest animal in the world
WHEEL|A bicycle has two of them
WHEELBARROW|Gardeners push it
WHEELCHAIR|It helps people who cannot walk
WHIRLPOOL|It spins and pulls ships down
WHISKER|Hair on a cat's face
WHISPER|Very quiet speech
WHISTLE|A referee blows it
WHITE|Colour of snow
WIG|False hair
WILLOW|Tree with hanging branches
WIND|Moving air
WINDMILL|Don Quixote fought against it
WINDOW|Opening with a pane of glass
WINE|Drink made from grapes
WING|A bird has two of them
WINNER|He or she comes first
WINTER|Coldest season
WITCH|She flies on a broom
WITCHCRAFT|Magic with a cauldron
WITNESS|He or she saw the crime
WIZARD|Man with magic powers
WOLF|Wild animal that howls
WOOD|What trees are made of
WOODPECKER|Bird that drums on trees
WOOL|It comes from sheep
WORKSHOP|Elves build toys in it
WORM|It wriggles through the soil
WRIST|A watch is worn on it
WRITER|He or she fills pages with words
XYLOPHONE|You hit its wooden bars
YACHT|Expensive boat
YARN|You knit with it
YEAR|It has twelve months
YELLOW|Colour of a lemon
YESTERDAY|The day before today
YOGHURT|Sour milk product with fruit
YOGURT|Creamy food made from milk
YOLK|Yellow part of an egg
ZEBRA|Animal in black and white stripes
ZERO|Number shaped like a ring
ZIP|It closes your jacket
ZIPPER|It closes a jacket in America
ZOO|Wild animals can be seen here
`;
  // Als Map WORT → Frage
  const load = text => new Map(text.trim().split('\n').map(line => line.split('|')));
  return { de: load(de), en: load(en) };
})();
