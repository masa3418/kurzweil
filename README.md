# Kurzweil

Kleine Spiele für zwischendurch auf einer einzigen Seite: **Minenfeld**, **Solitär**, **Sudoku**, **Verdoppeln**, **Schiffe versenken**,
**Schlange**, **Farbcode**, **Paare finden**, **Schatzgräber**, **Kreuzworträtsel**, **Wörtergitter** und **Lichtermeer**.

Läuft komplett im Browser, ohne Installation, ohne Werbung und ohne externe Bibliotheken – online oder als einzelne Datei
auch ganz ohne Internet. Die Grafik wird im Programm
gezeichnet.

*English:* a small collection of classic pastimes – minefield, solitaire, sudoku, a number-merging
puzzle, sinking ships against the computer, snake, a colour code, pairs, a treasure-digging game,
two word puzzles and an incremental game – on a single page. No installation,
no ads, no external libraries. The games are available in English: use the language button at the top right of the overview.

![Die Übersicht mit den zwölf Spielen](docs/uebersicht.png)

## Spielen

- **Online:** https://masa3418.github.io/kurzweil/
- **Offline:** Unter [Releases](https://github.com/masa3418/kurzweil/releases/latest) die Datei `kurzweil-offline.html`
  herunterladen und doppelklicken. Ruhige Hintergrundmusik ist dabei (unter **Einstellungen** einschalten).
  Ein weiteres Stück gibt es mit `kurzweil-musik.paket`: einfach in denselben Ordner legen.
- **Aus dem Quelltext:** Repository herunterladen und `index.html` doppelklicken.

## Die Spiele

| Spiel | Stufen | Besonderheiten |
|---|---|---|
| **Minenfeld** | Leicht 9×9 mit 10 Minen, Mittel 16×16 mit 40, Schwer 30×16 mit 99 | Der erste Klick öffnet immer eine Fläche. Auf dem Handy setzt langes Drücken ein Fähnchen, das breite Feld dreht sich ins Hochformat |
| **Solitär** (Klondike) | 1 oder 3 Karten ziehen | Karten antippen oder ziehen, unbegrenzt zurücknehmen, Tipps, dieselben Karten noch einmal spielen, fertige Partien von selbst ablegen |
| **Sudoku** | Leicht, Mittel, Schwer | Jedes Rätsel ist neu, eindeutig und ohne Raten lösbar. Notizen, die sich selbst aufräumen; Tipps mit Begründung |
| **Verdoppeln** | 4×4 bis 2048, 3×3 bis 256, 5×5 bis 4096 | Gleiche Zahlen zusammenschieben, per Wischen oder Pfeiltasten. Nach dem Ziel geht es weiter, es zählt der Punkterekord |
| **Schiffe versenken** | Leicht, Mittel, Schwer | Flotte aufstellen und die des Computers aufspüren. Er weiß nur, was seine Schüsse verraten, und ist auch auf „Schwer“ schlagbar |
| **Schlange** | Gemütlich, Flott, Rasant | Fressen, wachsen, nirgends anstoßen. Pausiert von selbst, wenn du das Fenster wechselst |
| **Farbcode** | 4 Plätze und 6 Farben ohne oder mit doppelten, 5 Plätze und 8 Farben | Die geheime Farbfolge knacken. Jede Farbe trägt ein eigenes Zeichen; Tipps schlagen eine Folge vor, die zu allen Antworten passt |
| **Paare finden** | 8, 12 oder 18 Paare, zu zweit | Aufdecken, merken, wiederfinden, mit 18 gezeichneten Motiven |
| **Schatzgräber** | Kleine, mittlere, große Welt | Durch eine Würfelwelt graben, Erz einsammeln, die Spitzhacke verbessern und drei Truhen finden, bevor die Kraft ausgeht. Jede Welt ist neu und lösbar |
| **Kreuzworträtsel** | Klein, Mittel, Groß | Jedes Mal ein neues Rätsel aus rund 1.000 deutschen oder 900 englischen Wörtern mit eigenen Fragen; auf dem Handy mit eigener Tastatur |
| **Wörtergitter** | Klein, Mittel, Groß | Alle Wörter sind bekannt, nur ihre Plätze nicht. Jedes Rätsel hat genau eine Lösung |
| **Lichtermeer** | Kurz (etwa 15 min), Lang (etwa 40 min) | Aufbauspiel in drei Abschnitten: von der handgezogenen Kerze über das erleuchtete Land bis zum Sternenhimmel |

Für alle gilt: Die Partie wird laufend gespeichert, die Uhr läuft nur, solange du spielst, und je Stufe gibt es eine Statistik mit
Bestzeit oder Punkterekord (unter **Spielregeln**). Hell und dunkel, Töne und auf Wunsch Musik (unter **Einstellungen**), Deutsch und Englisch, bedienbar mit Maus, Finger und Tastatur.

## Mehr Spiele

- [Archipel](https://masa3418.github.io/archipel/) – rundenbasierte Strategie: Inseln erkunden, Städte erobern, Flotten bauen
- [Rechtsdrall](https://masa3418.github.io/rechtsdrall/) – Geschicklichkeit: Die Kugel zieht immer nach rechts, bring sie trotzdem ins Ziel

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Seite, Stile, Symbole |
| `js/data.js` | Version, Sprache, Speicher, Zufall, Statistik |
| `js/sfx.js` | Klänge und Musik (Web Audio) |
| `js/toene.js`, `js/musik.js` | Aufnahmen und Hintergrundmusik als Text eingebettet; die Musik lädt erst beim Einschalten und ist für die Offline-Fassung ein eigenes Paket |
| `js/ersatzmusik.js` | Langes, ruhiges Ersatzstück, wenn die Musik nicht erreichbar ist; in der Offline-Datei eingebettet |
| `js/*-regeln.js` | Spielregeln je Spiel, ohne Oberfläche |
| `js/minen.js`, `js/solitaer.js`, `js/sudoku.js`, `js/doppelt.js`, `js/schiffe.js`, `js/schlange.js`, `js/farbcode.js`, `js/paare.js`, `js/schatz.js`, `js/kreuzwort.js`, `js/gitter.js`, `js/licht.js` | Oberfläche je Spiel |
| `js/woerter.js`, `js/wortnetz.js` | Wortlisten mit Fragen und der Generator für beide Worträtsel |
| `js/app.js` | Rahmen: Übersicht, Leiste, Spielzeit, Speichern, Dialoge, Einstellungen |
| `manifest.webmanifest`, `sw.js` | Installierbare App für die Online-Fassung |
| `tools/serve.js` | Lokaler Webserver nur für die Entwicklung (`node tools/serve.js .`) |
| `tools/test.js` | Automatische Regeltests (`node tools/test.js`) |
| `tools/pack.js` | Verpackt die Offline-Fassung für einen Release (läuft automatisch auf GitHub) |

Wie ein weiteres Spiel dazukommt, steht in [CONTRIBUTING.md](CONTRIBUTING.md#ein-neues-spiel-hinzufügen).

## Klänge und Musik

Kartenklänge, Explosion, Treffer, Platschen, Graben, Truhe, Biss, die Melodien am Partieende und die Hintergrundmusik sind **mit KI erzeugt** (Stable Audio 3.0 von
[Stability AI](https://stability.ai/)) und danach zugeschnitten. Alle übrigen Töne entstehen im Programm.
*The card, explosion, hit, splash, digging, chest and bite sounds, the closing jingles and the background music were generated with AI (Stable Audio 3.0).*

## Datenschutz

- **Keine Cookies, kein Tracking, keine Analyse-Dienste, keine Inhalte von anderen Servern.** Einzig die Verweise auf Archipel und Rechtsdrall
  (als „online ↗“ gekennzeichnet) und auf den Quelltext öffnen auf Klick eine andere Seite.
- Partien, Statistik und Einstellungen liegen nur in deinem Browser (localStorage). Unter **Einstellungen → Alles löschen**
  entfernst du sie wieder.
- Die Online-Fassung liegt auf GitHub Pages. GitHub verarbeitet dabei technisch notwendige Daten wie die IP-Adresse, siehe
  [Datenschutzerklärung von GitHub](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement).

## Lizenz

[MIT](LICENSE)
