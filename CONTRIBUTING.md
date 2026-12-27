# Mitmachen bei Kurzweil

*[English version below](#contributing-in-english)*

Schön, dass du helfen möchtest! Kurzweil ist ein kleines Hobbyprojekt – jede Rückmeldung zählt, auch ohne eine Zeile Code.
Bitte beachte den [Verhaltenskodex](CODE_OF_CONDUCT.md).

**Ohne Programmieren:** Fehler und Ideen (auch für neue Spiele) unter
[Issues → New issue](https://github.com/masa3418/kurzweil/issues/new/choose). Sicherheitslücken bitte wie in
[SECURITY.md](SECURITY.md) beschrieben melden.

## Loslegen

Repository klonen, `index.html` öffnen – fertig. Bequemer für die Entwicklung ist ein lokaler Server:

```bash
node tools/serve.js .
```

Danach http://localhost:8765 öffnen. Vor einem Pull Request die Tests laufen lassen:

```bash
node tools/test.js
```

## Grundsätze

- **Keine Abhängigkeiten, kein Build-Schritt.** Reines HTML, CSS und JavaScript mit klassischen `<script>`-Tags, damit alles per
  Doppelklick auf `index.html` läuft.
- **Keine Bilddateien, keine losen Audiodateien.** Grafik entsteht im Code, ebenso kurze Klicks. Aufnahmen stehen als Base64-Text in
  `js/toene.js` (sparsam, zusammen höchstens etwa 600 kB), Musik in `js/musik.js`, `musik/` und `radio/`. Herkunft und Rechte im README angeben.
- **Zweisprachig:** jeden sichtbaren Text als `tt('deutsch', 'english')` bzw. mit `data-en="…"` in `index.html`.
- **Regeln und Oberfläche getrennt:** Regeln in `js/<spiel>-regeln.js`, ohne Zugriff auf die Seite und mit Tests in `tools/test.js`.
- **Eigenständig:** Spielideen sind frei, aber keine Namen, Grafiken oder Klänge anderer Programme übernehmen.
- **Gespeichertes nie ungeprüft verwenden:** neue Felder einer Partie in `sanitize` des Spiels aufnehmen.
- Deutsch in Kommentaren und Commit-Nachrichten; 2 Leerzeichen Einrückung, Semikolons, einfache Anführungszeichen.

## Ein neues Spiel hinzufügen

1. `js/<spiel>-regeln.js` mit den Regeln anlegen und in `tools/test.js` prüfen.
2. `js/<spiel>.js` mit der Oberfläche anlegen. Was das Spielobjekt können muss, steht am Anfang von `js/app.js`.
3. Das Objekt in `GAMES` (`js/app.js`) eintragen, dazu eine Farbe `--<spiel>` für hell und dunkel in `index.html`.
4. Beide Skripte in `index.html` und in `CORE` (`sw.js`) eintragen – ein Test prüft das.
5. Für das Musikkino: einen Spieler in `js/vorspieler.js`, dazu Handgriffe (`DO`) und Untertitel (`LINES`) in `js/kino.js`. Ein Test spielt ihn durch.
6. README und CHANGELOG ergänzen.

Übersicht, Speichern, Uhr, Statistik, Stufenwahl und Ergebnisfenster kommen vom Rahmen.

## Ein Musikstück hinzufügen

Musik soll im Hintergrund bleiben: gleichmäßig, ohne Gesang, 90 bis 240 Sekunden lang und nahtlos wiederholbar.

1. Mit `tools/musik.py` erzeugen, zur Schleife schneiden und **anhören** – vor allem den Übergang.
2. `python3 tools/musik.py einbauen …` legt `musik/<id>.js` an. Die Datei trägt sich mit `id` (= Dateiname), deutschem und englischem Namen,
   Schleifengrenzen und Ton in `KURZWEIL_MUSIK` ein, genau wie `js/musik.js`.
3. Die Datei mit beiden Namen in `FILES` (`js/sfx.js`) anhängen – ein Test prüft das. Mehr ist nicht nötig: Die Webseite lädt sie bei Bedarf, `tools/pack.js`
   nimmt sie ins Musikpaket auf.

**Altes Radio** (`radio/`) ist die zweite Liste: Lieder mit Gesang, die einmal bis zum Ende laufen. `python3 tools/musik.py lied DATEI.mp3 ID "Name" "Name"`
wandelt eine fertige Aufnahme um und erhält ihre Begleitdaten. Die Lieder haben eine [eigene Lizenz](radio/LIZENZ.md).

## Releases

`VERSION` in `js/data.js` erhöhen, in `CHANGELOG.md` einen Abschnitt `## X.Y.Z` ergänzen, committen und das Tag `vX.Y.Z` pushen.
GitHub baut daraus die Offline-Fassung und legt den Release an.

Mit deinem Beitrag erklärst du dich einverstanden, dass er unter der [MIT-Lizenz](LICENSE) veröffentlicht wird.

---

## Contributing in English

Thanks for wanting to help! Report bugs and ideas under
[Issues → New issue](https://github.com/masa3418/kurzweil/issues/new/choose); English is welcome.

To work on the code, clone the repository and open `index.html`, or run `node tools/serve.js .`. Before a pull request, run
`node tools/test.js`. No dependencies, no build step, no image files; recordings only as Base64 text in `js/toene.js`; every visible text in German and English
(`tt('deutsch', 'english')`). Rules live in `js/<game>-regeln.js` without touching the page, the interface in `js/<game>.js`;
the top of `js/app.js` describes what a new game has to provide. By contributing you agree to the [MIT license](LICENSE).
