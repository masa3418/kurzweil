// Verpackt die Spiele für einen Release – zum Spielen und Entwickeln ist das NICHT nötig.
//   node tools/pack.js
// erzeugt im Ordner dist/ (nicht im Repository):
//   kurzweil-offline.html  alles in einer einzigen Datei (Skripte, Symbol und Standardmusik eingebettet)
//   kurzweil-musik.paket   weitere Musikstücke zum Danebenlegen (aus musik/). Endung absichtlich nicht .js: Browser warnen sonst beim Herunterladen, und
//                          unter Windows würde ein Doppelklick sie ausführen. Der Browser lädt sie trotzdem als Skript.
//   NOTES.md               Text des Releases: Hinweis zum Offline-Spielen + Abschnitt der Version aus CHANGELOG.md
// Die Versionsnummer steht in js/data.js (VERSION). Läuft das Skript auf GitHub für ein Tag vX.Y.Z, muss das Tag dazu passen.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');

const version = (read('js/data.js').match(/const VERSION = '([^']+)'/) || [])[1];
if (!version) throw new Error('VERSION in js/data.js nicht gefunden');
const tag = process.env.GITHUB_REF_NAME || '';
if (/^v\d/.test(tag) && tag !== 'v' + version) {
  console.error(`Tag ${tag} passt nicht zur Versionsnummer ${version} in js/data.js`);
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// 1) Einzeldatei. Den Verweis auf manifest.webmanifest gibt es nur online; sw.js meldet app.js über file:// nicht an.
const manifest = '<link rel="manifest" href="manifest.webmanifest">\n';
if (!read('index.html').includes(manifest)) throw new Error('Verweis auf manifest.webmanifest nicht gefunden');
// Musikpaket aus allen zusätzlichen Stücken in musik/ – gibt es (noch) keine, entfällt es
const extra = fs.existsSync(path.join(root, 'musik')) ? fs.readdirSync(path.join(root, 'musik')).filter(f => f.endsWith('.js')).sort() : [];
const PACK = extra.length ? 'kurzweil-musik.paket' : '';
if (PACK) fs.writeFileSync(path.join(dist, PACK), extra.map(f => read('musik/' + f)).join('\n'));
function offlineMusic(code) {
  const swap = (find, put) => { if (!find.test(code)) throw new Error('js/sfx.js: ' + find + ' nicht gefunden'); code = code.replace(find, put); };
  swap(/const FILES = \{\s*('js\/musik\.js': \[[^\]]*\]),[^}]*\};/, 'const FILES = { $1 };');
  swap(/const PACK = '';/, `const PACK = '${PACK}';`);
  return code;
}
let count = 0;
let single = read('index.html').replace(manifest, '').replace(/<script src="(js\/[\w.-]+)"><\/script>/g, (m, src) => {
  count++;
  // Die Standardmusik lädt die Seite sonst erst bei Bedarf nach – hier ist sie eingebettet, weitere Stücke stecken im Musikpaket
  const code = src === 'js/sfx.js' ? read('js/musik.js') + '\n' + offlineMusic(read(src)) : read(src);
  return '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
single = single.replaceAll('"favicon.svg"', () => `"data:image/svg+xml;base64,${Buffer.from(read('favicon.svg')).toString('base64')}"`);
if (!count || /<script[^>]+src=/.test(single) || single.includes('"favicon.svg"')) throw new Error('Nicht alles konnte eingebettet werden');
fs.writeFileSync(path.join(dist, 'kurzweil-offline.html'), single);

// 2) Text des Releases
const log = read('CHANGELOG.md'), start = log.indexOf(`## ${version}\n`);
if (start < 0) throw new Error(`Abschnitt "## ${version}" fehlt in CHANGELOG.md`);
const next = log.indexOf('\n## ', start + 3);
const raw = log.slice(log.indexOf('\n', start) + 1, next < 0 ? undefined : next).trim();
// GitHub zeigt im Release-Text jeden Zeilenumbruch an – umgebrochene Absätze und Aufzählungspunkte deshalb zusammenfügen
const section = raw.split('\n').reduce((out, line) => {
  const prev = out[out.length - 1];
  if (prev !== undefined && prev.trim() && line.trim() && !/^\s*([-*+] |\d+\. |#|\||```)/.test(line)) out[out.length - 1] = prev + ' ' + line.trim();
  else out.push(line);
  return out;
}, []).join('\n');
fs.writeFileSync(path.join(dist, 'NOTES.md'), `**Offline spielen:** \`kurzweil-offline.html\` herunterladen und doppelklicken – alle Spiele stecken in dieser einen Datei, ohne Installation und ohne Internet. Leise Hintergrundmusik ist dabei (Lautsprecher oben rechts).${PACK ? ` Weitere Stücke stecken in \`${PACK}\`: herunterladen und in denselben Ordner legen.` : ''}

**Play offline:** download \`kurzweil-offline.html\` and double-click it – all games are in this one file, no installation, no internet. Quiet background music is included (speaker button at the top right).${PACK ? ` For more pieces, download \`${PACK}\` and put it into the same folder.` : ''}

${section}
`);
console.log(`Kurzweil ${version}: dist/kurzweil-offline.html (${Math.round(single.length / 1024)} kB, ${count} Skripte eingebettet), ${PACK ? `dist/${PACK} (${extra.length} Stücke, ${Math.round(fs.statSync(path.join(dist, PACK)).size / 1024)} kB), ` : ''}dist/NOTES.md`);
