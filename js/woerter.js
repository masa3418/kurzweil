'use strict';
// ---------------------------------------------------------------------------
// Wörter und Fragen für Kreuzworträtsel und Wörtergitter, je Sprache eine Liste. Alles selbst geschrieben.
// Eine Zeile je Wort: WORT|Frage. Nur A–Z, 3 bis 11 Buchstaben, ohne Umlaute und ß (sonst Streit um AE oder Ä), jedes Wort einmal.
// Neue Wörter einfach ergänzen – tools/test.js prüft die Form.
// ---------------------------------------------------------------------------
const WOERTER = (() => {
  const de = `
AAL|Schlangenförmiger Fisch
ABEND|Tageszeit vor der Nacht
ACHT|Zahl mit zwei Kreisen
ADLER|Großer Greifvogel
AFFE|Kletternder Verwandter des Menschen
AHORN|Baum auf der Flagge Kanadas
AKTE|Mappe voller Unterlagen
ALARM|Warnsignal
ALBUM|Buch für Fotos
ALGE|Pflanze im Wasser
ALPEN|Höchstes Gebirge in Europa
AMEISE|Fleißiges Insekt mit eigenem Staat
AMPEL|Regelt den Verkehr in drei Farben
AMSEL|Schwarzer Singvogel
ANANAS|Tropenfrucht mit Schopf
ANGEL|Damit fängt man Fische
ANKER|Hält das Schiff fest
APFEL|Er fällt nicht weit vom Stamm
APRIL|Monat mit launischem Wetter
ARENA|Kampfplatz im alten Rom
ARM|Er endet an der Hand
ARZT|Er behandelt Kranke
ASCHE|Rest des Feuers
ASIEN|Größter Erdteil
AST|Teil des Baumes
ATEM|Man hält ihn beim Tauchen an
ATLAS|Buch voller Landkarten
AUGE|Sinnesorgan zum Sehen
AUTO|Fahrzeug mit vier Rädern
AXT|Werkzeug zum Holzhacken
BACH|Kleiner Wasserlauf
BAD|Raum mit Wanne
BAGGER|Er hebt Gruben aus
BAHNHOF|Hier halten Züge
BALKON|Freisitz an der Wohnung
BALL|Rundes Sportgerät
BANANE|Krumme gelbe Frucht
BANK|Sitzplatz im Park
BART|Haare am Kinn
BAUER|Schwächste Figur beim Schach
BAUM|Er hat Stamm und Krone
BEIN|Körperteil zum Laufen
BERG|Hohe Erhebung
BERLIN|Hauptstadt an der Spree
BESEN|Damit wird gekehrt
BETT|Möbel zum Schlafen
BIBER|Nager, der Dämme baut
BIENE|Sie macht Honig
BIER|Getränk aus Hopfen und Malz
BILD|Es hängt im Rahmen
BIRNE|Obst und Leuchtmittel
BLATT|Es fällt im Herbst
BLITZ|Er kommt vor dem Donner
BLUME|Pflanze mit Blüte
BLUT|Rote Flüssigkeit in den Adern
BOHNE|Hülsenfrucht
BOOT|Kleines Wasserfahrzeug
BRIEF|Post im Umschlag
BRILLE|Sehhilfe mit zwei Gläsern
BROT|Es kommt vom Bäcker
BRUDER|Männlicher Verwandter
BUCH|Es besteht aus vielen Seiten
BUS|Er hält an der Haltestelle
BUTTER|Brotaufstrich aus Milch
CHOR|Viele Stimmen singen zusammen
CLOWN|Spaßmacher im Zirkus
COMPUTER|Elektronischer Rechner
DACH|Oberster Teil des Hauses
DACKEL|Hund mit kurzen Beinen
DAMM|Er schützt vor Hochwasser
DAUMEN|Dicker Finger
DECKE|Sie hält im Bett warm
DELFIN|Kluges Säugetier im Meer
DEZEMBER|Letzter Monat des Jahres
DIAMANT|Härtester Edelstein
DIEB|Er stiehlt
DOM|Große Kirche, etwa in Köln
DONNER|Er folgt auf den Blitz
DORF|Kleiner Ort
DOSE|Behälter aus Blech
DRACHE|Feuerspeiendes Fabelwesen
DREI|Aller guten Dinge
DUNKEL|Gegenteil von hell
DURST|Verlangen nach Trinken
ECKE|Ein Quadrat hat vier davon
EFEU|Immergrüne Kletterpflanze
EHE|Bund fürs Leben
EICHE|Knorriger Laubbaum, Sinnbild der Stärke
EIMER|Gefäß mit Henkel
EIS|Gefrorenes Wasser
EISEN|Metall, das rosten kann
ELEFANT|Graues Tier mit Rüssel
ELF|So viele spielen in einer Fußballmannschaft
ENGEL|Himmelsbote mit Flügeln
ENTE|Schwimmvogel, der quakt
ERBSE|Kleine grüne Kugel aus der Schote
ERDE|Unser Planet
ERNTE|Sie wird im Herbst eingebracht
ESEL|Graues Tier, das als störrisch gilt
ESSIG|Saures für den Salat
EULE|Nachtvogel mit großen Augen
EUROPA|Unser Erdteil
FADEN|Er kommt durchs Nadelöhr
FAHNE|Sie weht am Mast
FALKE|Schneller Greifvogel
FARBE|Rot oder Blau zum Beispiel
FEDER|Leichtes Kleid der Vögel
FEE|Sie erfüllt drei Wünsche
FELD|Acker des Bauern
FENSTER|Öffnung mit Glasscheibe
FERIEN|Schulfreie Zeit
FEUER|Es brennt im Kamin
FILM|Er läuft im Kino
FINGER|Davon hat jede Hand mehrere
FISCH|Tier mit Kiemen
FLASCHE|Gefäß mit engem Hals
FLIEGE|Lästiges Insekt und Halsschmuck
FLUGZEUG|Es startet und landet
FLUSS|Er mündet ins Meer
FORELLE|Speisefisch in klaren Bächen
FROSCH|Er quakt am Teich
FUCHS|Schlaues Tier mit rotem Fell
FUSS|Er steckt im Schuh
GABEL|Besteck mit Zinken
GANS|Schnatternder Vogel
GARTEN|Hier wachsen Blumen und Gemüse
GAST|Er wird eingeladen
GEIGE|Streichinstrument mit vier Saiten
GELB|Farbe der Zitrone
GELD|Es steckt im Portemonnaie
GIRAFFE|Tier mit sehr langem Hals
GLAS|Zerbrechliches Trinkgefäß
GLOCKE|Sie läutet im Kirchturm
GOLD|Edelmetall für den ersten Platz
GRAS|Es wächst auf der Wiese
GURKE|Grünes Gemüse für den Salat
HAFEN|Hier legen Schiffe an
HAGEL|Niederschlag aus Eiskörnern
HAHN|Er kräht am Morgen
HAI|Raubfisch mit vielen Zähnen
HAMMER|Damit schlägt man Nägel ein
HAMSTER|Kleiner Nager mit Backentaschen
HAND|Sie hat fünf Finger
HASE|Er hat lange Ohren
HAUS|Gebäude zum Wohnen
HECHT|Raubfisch im Teich
HEFT|Darin schreiben Schüler
HEMD|Kleidungsstück mit Knöpfen
HERBST|Jahreszeit der bunten Blätter
HERD|Darauf wird gekocht
HERZ|Es schlägt in der Brust
HEXE|Sie reitet auf dem Besen
HIMMEL|Dort ziehen die Wolken
HIRSCH|Waldtier mit Geweih
HOLZ|Material vom Baum
HONIG|Süßes aus dem Bienenstock
HOSE|Kleidungsstück mit zwei Beinen
HOTEL|Haus für Reisende
HUND|Bester Freund des Menschen
HUT|Kopfbedeckung mit Krempe
IGEL|Stacheliges Tier
INSEL|Land mitten im Wasser
IRLAND|Grüne Insel in Europa
ITALIEN|Land in Stiefelform
JACKE|Man zieht sie draußen über
JAHR|Es hat zwölf Monate
JANUAR|Erster Monat
JULI|Sommermonat vor dem August
JUNI|In diesem Monat beginnt der Sommer
KAFFEE|Schwarzes Getränk, das munter macht
KAISER|Herrscher über einem König
KAKTUS|Stachelige Wüstenpflanze
KALB|Junges der Kuh
KAMEL|Wüstentier mit Höckern
KAMIN|Offene Feuerstelle im Haus
KAMM|Er ordnet die Haare
KANNE|Gefäß für Tee
KARTE|Ass oder König zum Beispiel
KARTOFFEL|Knolle für Pommes frites
KATZE|Haustier, das schnurrt
KELLER|Unterstes Stockwerk
KERZE|Sie brennt mit einem Docht
KETTE|Schmuck für den Hals
KINO|Haus für Filme
KIRSCHE|Kleine rote Frucht mit Stein
KIWI|Grüne Frucht und flugunfähiger Vogel
KLAVIER|Instrument mit weißen und schwarzen Tasten
KLEE|Mit vier Blättern bringt er Glück
KNIE|Gelenk am Bein
KNOPF|Er schließt das Hemd
KOCH|Er arbeitet in der Küche
KOFFER|Gepäck für die Reise
KOMPASS|Er zeigt nach Norden
KOPF|Er sitzt auf dem Hals
KORB|Geflochtener Behälter
KRAN|Er hebt schwere Lasten
KREBS|Tier mit Scheren
KREIS|Runde Form
KREIDE|Damit schreibt man an die Tafel
KROKODIL|Reptil mit großem Maul
KRONE|Kopfschmuck des Königs
KUCHEN|Süßes Gebäck zum Geburtstag
KUGEL|Runder Körper
KUH|Sie gibt Milch
LAMM|Junges Schaf
LAMPE|Sie macht Licht
LATERNE|Sie leuchtet am Straßenrand
LAUB|Blätter am Boden
LEHRER|Er unterrichtet in der Schule
LEITER|Sie hat viele Sprossen
LEUCHTTURM|Er weist Schiffen den Weg
LICHT|Es geht mit dem Schalter an
LIED|Es wird gesungen
LINEAL|Damit zieht man gerade Striche
LOB|Anerkennende Worte
LONDON|Stadt an der Themse
LOTSE|Er leitet Schiffe in den Hafen
LUPE|Vergrößerungsglas
MAI|Wonnemonat
MANTEL|Lange Winterkleidung
MARKT|Hier gibt es frisches Gemüse
MASKE|Sie verdeckt das Gesicht
MAST|Er trägt das Segel
MAUER|Wand aus Steinen
MAUS|Beute der Katze
MEER|Große salzige Wasserfläche
MEHL|Grundzutat für Brot
MESSER|Es schneidet
MILCH|Weißes Getränk von der Kuh
MITTAG|Zwölf Uhr
MOND|Er umkreist die Erde
MOOS|Weicher grüner Waldboden
MOTOR|Er treibt das Auto an
MUSCHEL|Fund am Strand
MUSIK|Kunst der Klänge
MUT|Tapferkeit
NACHT|Dunkle Zeit
NADEL|Man sucht sie im Heuhaufen
NAGEL|Er wird mit dem Hammer eingeschlagen
NASE|Sie sitzt mitten im Gesicht
NASHORN|Dickhäuter mit Horn
NEBEL|Er nimmt die Sicht
NEST|Zuhause der Vogelkinder
NETZ|Die Spinne spinnt es
NEUN|Zahl der Kegel
NORDEN|Himmelsrichtung
NOTE|Zeichen in der Musik und Zensur
NUSS|Harte Schale, leckerer Kern
OBST|Sammelwort für Früchte
OFEN|Darin wird gebacken
OHR|Körperteil zum Hören
OMA|Mutter der Mutter
ONKEL|Bruder des Vaters
OPA|Vater des Vaters
OPER|Bühnenstück mit Gesang
ORANGE|Frucht und Farbe
ORGEL|Instrument in der Kirche
OSTERN|Fest mit bunten Eiern
OTTER|Verspieltes Tier am Fluss
PALME|Baum am Südseestrand
PAPAGEI|Bunter Vogel, der sprechen kann
PAPIER|Darauf wird geschrieben
PARIS|Stadt mit dem Eiffelturm
PARK|Grünanlage in der Stadt
PFEFFER|Scharfes Gewürz neben dem Salz
PFERD|Reittier
PFLAUME|Blaue Frucht im Spätsommer
PILZ|Er wächst im Wald und hat einen Hut
PINGUIN|Vogel im Frack
PINSEL|Werkzeug des Malers
PIRAT|Räuber auf See
PIZZA|Rundes Gericht aus Italien
PLANET|Mars oder Venus zum Beispiel
POLIZEI|Sie hilft unter der Nummer 110
POST|Sie bringt Briefe
PUPPE|Spielzeug mit Kleidern
QUALLE|Durchsichtiges Meerestier
QUELLE|Ursprung eines Flusses
RABE|Schwarzer, kluger Vogel
RAD|Ein Fahrrad hat zwei davon
RADIO|Es spielt Musik und Nachrichten
RAKETE|Sie fliegt ins All
RASEN|Kurz gemähtes Gras
REGAL|Möbel für Bücher
REGEN|Er fällt aus den Wolken
REGENBOGEN|Er erscheint bei Sonne und Regen
REH|Scheues Waldtier
REIS|Beilage aus Asien
REISE|Urlaubsfahrt
RHEIN|Fluss durch Köln
RING|Schmuck am Finger
RITTER|Kämpfer in Rüstung
ROBOTER|Maschine in Menschengestalt
ROCK|Kleidungsstück und Musikrichtung
ROM|Stadt auf sieben Hügeln
ROSE|Blume mit Dornen
ROT|Farbe der Liebe
RUDER|Es bewegt das Boot
SACK|Den trägt der Nikolaus
SAFT|Getränk aus Früchten
SALAT|Grüne Beilage
SALZ|Es steht neben dem Pfeffer
SAND|Baustoff für Burgen am Strand
SATTEL|Sitz des Reiters
SCHACH|Spiel der Könige
SCHAF|Es liefert Wolle
SCHAL|Er wärmt den Hals
SCHATTEN|Er folgt dir bei Sonne
SCHATZ|Er liegt in der Truhe
SCHERE|Damit schneidet man Papier
SCHIFF|Großes Wasserfahrzeug
SCHIRM|Er schützt vor Regen
SCHLANGE|Tier ohne Beine
SCHNECKE|Sie trägt ihr Haus herum
SCHNEE|Weiße Pracht im Winter
SCHRANK|Möbel für Kleidung
SCHUH|Man trägt ihn am Fuß
SCHULE|Hier lernen Kinder
SCHWAN|Weißer Vogel mit langem Hals
SCHWEIN|Es grunzt im Stall
SCHWESTER|Weibliche Verwandte
SEE|Gewässer im Binnenland
SEGEL|Der Wind bläht es
SEIFE|Sie macht die Hände sauber
SEIL|Dickes Tau
SENF|Er gehört zur Wurst
SESSEL|Bequemes Sitzmöbel
SIEBEN|Zahl der Zwerge im Märchen
SILBER|Edelmetall für den zweiten Platz
SOFA|Sitzmöbel für mehrere
SOMMER|Wärmste Jahreszeit
SONNE|Sie scheint am Tag
SPARGEL|Weißes Gemüse im Frühling
SPIEGEL|Darin sieht man sich selbst
SPINNE|Tier mit acht Beinen
SPORT|Bewegung für die Gesundheit
STADT|Großer Ort
STALL|Haus der Tiere
STEIN|Harter Brocken
STERN|Er funkelt am Nachthimmel
STIEFEL|Hoher Schuh
STORCH|Er bringt angeblich die Kinder
STRAND|Hier liegt man am Meer
STROM|Er kommt aus der Steckdose
STUHL|Möbel zum Sitzen
STURM|Sehr starker Wind
SUPPE|Man isst sie mit dem Löffel
TAFEL|Sie hängt im Klassenzimmer
TAG|Er hat vierundzwanzig Stunden
TANNE|Beliebter Baum an Weihnachten
TANTE|Schwester der Mutter
TANZ|Bewegung zur Musik
TASCHE|Beutel zum Tragen
TASSE|Gefäß für Kaffee
TAUBE|Vogel des Friedens
TEE|Aufguss aus Blättern
TEICH|Kleines stehendes Gewässer
TELEFON|Es klingelt
TELLER|Geschirr für das Essen
TEPPICH|Er liegt auf dem Boden
TIGER|Gestreifte Raubkatze
TISCH|Möbel zum Essen
TOMATE|Rotes Gemüse für die Pizza
TOPF|Gefäß zum Kochen
TOR|Ziel beim Fußball
TORTE|Kuchen mit viel Sahne
TRAUBE|Aus ihr wird Wein
TREPPE|Sie hat viele Stufen
TROMMEL|Schlaginstrument
TULPE|Frühlingsblume aus Holland
TUNNEL|Weg durch den Berg
TURM|Hohes, schmales Bauwerk
UFER|Rand des Flusses
UHR|Sie zeigt die Zeit
VASE|Gefäß für Blumen
VATER|Männlicher Elternteil
VIER|Zahl der Jahreszeiten
VOGEL|Tier mit Federn
VULKAN|Berg, der Lava speit
WAAGE|Sie zeigt das Gewicht
WAL|Größtes Tier der Welt
WALD|Hier stehen viele Bäume
WASSER|Es kommt aus dem Hahn
WEIN|Getränk aus Trauben
WELLE|Bewegung auf dem Wasser
WELT|Die ganze Erde
WESPE|Gelb-schwarzes Insekt mit Stachel
WIESE|Hier blühen wilde Blumen
WIND|Bewegte Luft
WINTER|Kälteste Jahreszeit
WOLF|Wildes Tier, das heult
WOLKE|Weißes Gebilde am Himmel
WOLLE|Material für Pullover
WURM|Er kriecht durch die Erde
WURZEL|Unterirdischer Teil der Pflanze
ZAHN|Er sitzt im Mund
ZANGE|Werkzeug zum Greifen
ZAUN|Er umgibt den Garten
ZEBRA|Gestreiftes Tier
ZEHE|Teil des Fußes
ZEIT|Sie vergeht
ZELT|Unterkunft beim Camping
ZIEGE|Sie meckert
ZIRKUS|Hier treten Clowns auf
ZITRONE|Saure gelbe Frucht
ZUCKER|Er macht den Tee süß
ZUG|Er fährt auf Schienen
ZWERG|Kleiner Mann mit Zipfelmütze
ZWIEBEL|Sie treibt Tränen in die Augen`;
  const en = `
ACORN|Nut that grows into an oak
ACTOR|Someone who plays a part on stage
AIR|What we breathe
ANCHOR|It holds a ship in place
ANGEL|Heavenly being with wings
ANT|Tiny insect that lives in a colony
APPLE|One a day keeps the doctor away
APRIL|Month that starts with fools
ARM|It ends at the hand
ARROW|It is shot from a bow
ASH|What a fire leaves behind
ATLAS|Book of maps
AUTUMN|Season of falling leaves
AXE|Tool for chopping wood
BADGER|Animal with a striped face
BAKER|Someone who makes bread
BALL|Round toy that bounces
BANANA|Curved yellow fruit
BANK|Place to keep money
BARN|Farm building
BASKET|Woven container
BAT|Flying mammal of the night
BEACH|Sandy place by the sea
BEAR|Large animal that loves honey
BEARD|Hair on the chin
BEE|Insect that makes honey
BELL|It rings
BENCH|Long seat in a park
BIRD|Animal with feathers
BLACK|Colour of coal
BLANKET|It keeps you warm in bed
BLUE|Colour of a clear sky
BOAT|Small vessel on the water
BONE|A dog loves to chew one
BOOK|It has a cover and many pages
BOOT|Tall shoe
BOTTLE|Container with a narrow neck
BOX|Cardboard container
BREAD|It is sliced for toast
BRIDGE|It crosses a river
BROOM|A witch rides on it
BROTHER|Male relative
BRUSH|A painter's tool
BUS|Large vehicle with many passengers
BUTTER|Yellow spread made from cream
BUTTON|It fastens a shirt
CACTUS|Prickly desert plant
CAKE|Sweet treat with birthday candles
CAMEL|Desert animal with humps
CANDLE|It burns with a wick
CAR|Vehicle with four wheels
CARPET|Floor covering
CARROT|Orange vegetable rabbits like
CASTLE|Home of a king
CAT|Pet that purrs
CAVE|Hollow in a rock
CHAIR|Seat for one
CHALK|It writes on a blackboard
CHEESE|Food that mice are said to love
CHERRY|Small red fruit with a stone
CHESS|Game with kings and pawns
CIRCLE|Perfectly round shape
CLOCK|It shows the time
CLOUD|White shape in the sky
CLOWN|Funny circus performer
COAT|Warm winter clothing
COFFEE|Dark drink that wakes you up
COIN|Piece of metal money
COMB|It tidies your hair
COMPASS|It points north
COOK|Someone who prepares meals
CORN|Yellow vegetable on a cob
COW|Farm animal that gives milk
CRAB|Sea animal that walks sideways
CRANE|It lifts heavy loads
CROWN|A queen wears it
CUP|You drink tea from it
DAISY|White flower with a yellow centre
DANCE|Move to the music
DEER|Shy forest animal
DESERT|Hot and dry place
DESK|Table for working
DIAMOND|Hardest gemstone
DICE|Cubes with dots
DINNER|Evening meal
DOCTOR|Someone who treats the sick
DOG|Man's best friend
DOLL|Toy with clothes
DOLPHIN|Clever sea mammal
DONKEY|Grey animal with long ears
DOOR|You knock on it
DRAGON|Fire-breathing beast
DREAM|It comes while you sleep
DRUM|Instrument you beat
DUCK|Bird that quacks
EAGLE|Large bird of prey
EAR|You hear with it
EARTH|Our planet
EAST|Where the sun rises
EGG|It comes from a hen
EIGHT|Number of legs on a spider
ELBOW|Joint in the arm
ELEPHANT|Grey animal with a trunk
ENGINE|It makes a car go
EYE|You see with it
FAIRY|Tiny winged being that grants wishes
FARM|Home of cows and pigs
FATHER|Male parent
FEATHER|A bird is covered with them
FENCE|It goes round a garden
FERRY|Boat that carries cars
FINGER|Part of the hand
FIRE|It burns
FISH|Animal with gills
FLAG|It flies on a pole
FLOWER|Rose or tulip
FLUTE|Woodwind instrument held sideways
FLY|Annoying insect
FOG|It makes it hard to see
FOOT|It goes in a shoe
FOREST|Place full of trees
FORK|Cutlery with prongs
FOX|Sly animal with a red coat
FRIDAY|Last school day of the week
FRIEND|Someone you like
FROG|Green animal that croaks
FROST|White ice on a cold morning
GARDEN|Flowers and vegetables grow here
GATE|Door in a fence
GHOST|It haunts old houses
GIANT|Very tall fairy-tale figure
GIRAFFE|Animal with a very long neck
GLASS|Windows are made of it
GLOVE|It keeps a hand warm
GOAT|Farm animal with horns and a beard
GOLD|Metal for the winner's medal
GOOSE|Large bird that honks
GRAPE|Wine is made from it
GRASS|It grows on a lawn
GREEN|Colour of leaves
GUITAR|Instrument with six strings
HAIL|Falling balls of ice
HAMMER|Tool for hitting nails
HAMSTER|Small pet with full cheeks
HAND|It has five fingers
HARBOUR|Ships are safe here
HARP|Large instrument with many strings
HAT|You wear it on your head
HEART|It beats in your chest
HEDGE|Wall of bushes
HEN|She lays eggs
HILL|Small mountain
HONEY|Sweet food made by bees
HORSE|Animal you can ride
HOTEL|Travellers sleep here
HOUSE|Building to live in
ICE|Frozen water
INK|A pen is filled with it
IRELAND|The Emerald Isle
IRON|It smooths your clothes
ISLAND|Land with water all around
ITALY|Country shaped like a boot
IVY|Evergreen climbing plant
JACKET|Short coat
JAM|Sweet fruit spread
JANUARY|First month
JELLYFISH|See-through animal that stings
JUDGE|This person decides in court
JUICE|Drink made from fruit
JUNE|Month before July
KANGAROO|Australian animal with a pouch
KETTLE|It boils water for tea
KEY|It opens a lock
KING|Most important piece in chess
KITCHEN|Room for cooking
KITE|It flies on a string
KNEE|Joint in the leg
KNIFE|It cuts
KNIGHT|Warrior in armour
LADDER|You climb its rungs
LAKE|Water with land all around
LAMB|Young sheep
LAMP|It gives light
LEAF|It falls from a tree
LEG|You walk on it
LEMON|Sour yellow fruit
LETTER|A to Z, or something in an envelope
LIBRARY|Place to borrow books
LIGHT|It travels faster than sound
LIGHTHOUSE|It guides ships at night
LION|King of the animals
LIZARD|Small reptile with a tail
LOCK|A key opens it
LONDON|City on the Thames
MAP|It shows you the way
MARCH|Third month
MASK|It hides your face
MEAL|Breakfast or lunch
MILK|White drink from a cow
MIRROR|You see yourself in it
MOLE|Animal that digs tunnels
MONEY|You pay with it
MONKEY|Animal that swings from trees
MOON|It goes round the earth
MOTHER|Female parent
MOUNTAIN|Everest, for example
MOUSE|It is chased by the cat
MOUTH|You eat with it
MUSHROOM|It has a cap and grows in the wood
MUSIC|Art made of sounds
NAIL|It is hit with a hammer
NEEDLE|It has an eye but cannot see
NEST|Home for young birds
NIGHT|Dark time
NINE|Lives of a cat
NORTH|Where a compass points
NOSE|You smell with it
NUT|A squirrel hides it
OAK|Tree that grows from an acorn
OCEAN|The Atlantic, for example
OCTOPUS|Sea animal with eight arms
OIL|It keeps an engine running
ONION|It makes you cry
ORANGE|Fruit and colour
ORCHARD|Garden full of fruit trees
OTTER|Playful river animal
OVEN|Bread is baked in it
OWL|Wise bird of the night
PAINT|It comes in many colours
PALM|Tree on a tropical beach
PAPER|You write on it
PARIS|City with the Eiffel Tower
PARK|Green space in a city
PARROT|Bird that can talk
PEA|Tiny green vegetable
PEACH|Fruit with fuzzy skin
PEAR|Fruit that is narrow at the top
PEN|You write with it
PENCIL|Its mark can be rubbed out
PENGUIN|Bird that swims but cannot fly
PEPPER|It stands next to the salt
PIANO|Instrument with black and white keys
PIG|Pink farm animal
PILOT|Someone who flies a plane
PIRATE|Robber at sea
PIZZA|Round dish from Italy
PLANET|Mars or Venus
PLATE|Dish for a meal
POCKET|Small bag in your trousers
POND|Small lake
POTATO|Chips are made from it
QUEEN|She wears a crown
QUILL|Old pen made from a feather
RABBIT|Animal with long ears
RADIO|It plays music and news
RAIN|It falls from clouds
RAINBOW|It appears in sun and rain
RAVEN|Large black bird
RED|Colour of a fire engine
RICE|White grain from Asia
RING|Jewellery for a finger
RIVER|It flows to the sea
ROAD|Cars drive on it
ROBOT|Machine that acts like a person
ROCKET|It flies into space
ROOF|Top of a house
ROOT|The part of a plant underground
ROPE|Thick string
ROSE|Flower with thorns
SADDLE|A rider sits on it
SAIL|The wind fills it
SALAD|Bowl of green leaves
SALT|It makes the sea taste as it does
SAND|Castles on the beach are made of it
SCARF|It keeps your neck warm
SCHOOL|Children learn here
SCISSORS|They cut paper
SEA|Large area of salt water
SEAL|Sea animal that claps
SEVEN|Days in a week
SHADOW|It follows you in the sun
SHARK|Fish with many teeth
SHEEP|It gives wool
SHELL|A snail carries one
SHIP|Large vessel at sea
SHIRT|It has a collar and buttons
SHOE|You wear it on your foot
SILVER|Metal for second place
SISTER|Female relative
SKY|Clouds float in it
SNAIL|It carries its house
SNAKE|Animal without legs
SNOW|White winter blanket
SOAP|It makes hands clean
SOCK|It goes between foot and shoe
SOFA|Comfortable seat for several
SOUP|You eat it with a spoon
SPIDER|It spins a web
SPOON|Cutlery for soup
SPRING|Season after winter
SQUIRREL|Animal with a bushy tail
STAR|It twinkles at night
STATION|Trains stop here
STONE|Small rock
STORM|Very bad weather
STREET|Road with houses
SUGAR|It makes tea sweet
SUMMER|Warmest season
SUN|It shines by day
SWAN|White bird with a long neck
TABLE|You eat at it
TAIL|A dog wags it
TEA|Drink made from leaves
TEACHER|This person gives lessons
TELEPHONE|It rings when someone calls
TENT|Home on a camping trip
THREE|A crowd, after two is company
THUNDER|It follows lightning
TIGER|Striped big cat
TOAST|Browned slice of bread
TOMATO|Red fruit in ketchup
TOOTH|It sits in your mouth
TOWER|Tall narrow building
TRAIN|It runs on rails
TREASURE|Pirates bury it
TREE|It has a trunk and branches
TULIP|Spring flower from Holland
TUNNEL|Way through a mountain
TURTLE|Slow animal with a shell
UMBRELLA|It keeps the rain off
UNCLE|Your father's brother
VASE|Pot for flowers
VILLAGE|Small place in the country
VIOLIN|Small string instrument played with a bow
VOLCANO|Mountain that spits lava
WALL|It holds up the roof
WASP|Striped insect with a sting
WATCH|Clock on your wrist
WATER|It comes from the tap
WAVE|A surfer rides on it
WEB|A spider's home
WELL|Deep hole with water
WEST|Where the sun sets
WHALE|Largest animal in the world
WHEEL|A bicycle has two of them
WHITE|Colour of snow
WIND|Moving air
WINDOW|Opening with a pane of glass
WINE|Drink made from grapes
WINTER|Coldest season
WITCH|She flies on a broom
WIZARD|Man with magic powers
WOLF|Wild animal that howls
WOOD|What trees are made of
WOOL|It comes from sheep
WORM|It wriggles through the soil
YEAR|It has twelve months
YELLOW|Colour of a lemon
ZEBRA|Animal in black and white stripes
ZERO|Number shaped like a ring
ZOO|Wild animals can be seen here`;
  // Als Map WORT → Frage
  const load = text => new Map(text.trim().split('\n').map(line => line.split('|')));
  return { de: load(de), en: load(en) };
})();
