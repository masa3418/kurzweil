#!/usr/bin/env python3
"""Musikstücke für Kurzweil erzeugen und als nahtlose Schleife in musik/ ablegen – nur für die Entwicklung, nicht Teil des Spiels.
Braucht python3 mit numpy, ffmpeg und Zugang zur Stability-API (8 Credits je Anlauf; der Schlüssel kommt aus der Umgebung, nie in Dateien).

  python3 tools/musik.py erzeugen ORDNER NAME SEKUNDEN "Beschreibung (englisch)"   → ORDNER/NAME.wav
  python3 tools/musik.py schleife ORDNER NAME [--min 90] [--max 240]                → ORDNER/NAME.npy und NAME-probe.mp3 zum Anhören
  python3 tools/musik.py einbauen ORDNER NAME ID "Name deutsch" "Name englisch"     → musik/ID.js (danach mit beiden Namen in FILES in js/sfx.js eintragen)
  python3 tools/musik.py lied DATEI.mp3 ID "Name deutsch" "Name englisch"          → radio/ID.js: fertiges Lied mit Gesang, läuft einmal durch

ORDNER außerhalb des Repositorys wählen. „schleife“ sucht zwei Stellen, die sich am ähnlichsten sind, richtet sie auf die Probe genau aus und
blendet kurz über; bei Stücken mit Takt entstehen so ganze Takte. Die Probe spielt nach dem Ende noch 25 Sekunden weiter (Übergang hörbar)
und ist lauter als später im Spiel.
"""
import base64, json, os, subprocess, sys, time
import numpy as np

R = 44100
API = 'https://api.stability.ai/v2beta/audio/'
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def curl(*args):
    return subprocess.run(['curl', '-s', '-m', '90', *args], capture_output=True).stdout


def erzeugen(folder, name, seconds, prompt):
    os.makedirs(folder, exist_ok=True)
    out = os.path.join(folder, name + '.wav')
    answer = json.loads(curl('-H', 'accept: application/json', '--form-string', 'prompt=' + prompt, '--form-string', 'duration=' + str(seconds),
                             '--form-string', 'output_format=wav', API + 'stable-audio/text-to-audio'))
    if 'errors' in answer or 'id' not in answer:
        sys.exit('Fehler: ' + json.dumps(answer)[:500])
    for _ in range(90):
        time.sleep(2)
        code = curl('-H', 'accept: audio/*', '-o', out, '-w', '%{http_code}', API + 'results/' + answer['id']).decode()
        if code == '200':
            print(out)
            return
        if code != '202':
            sys.exit('HTTP ' + code)
    sys.exit('Zeit abgelaufen, id ' + answer['id'])


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').astype(float)


def mp3(x, rate, bits, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-ar', str(rate), '-codec:a', 'libmp3lame',
                    '-b:a', bits, path], input=np.clip(x, -1, 1).astype('<f4').tobytes(), check=True)


def schleife(folder, name, shortest, longest):
    x = load(os.path.join(folder, name + '.wav'))
    N, H = 4096, 1024
    level = np.array([20 * np.log10(np.sqrt((x[i:i + 2 * R] ** 2).mean()) + 1e-9) for i in range(0, len(x) - 2 * R, 2 * R)])
    end = int(max(np.where(level > np.median(level) - 7)[0]) * 2 * R / H)        # Ausklang am Ende nicht mitnehmen
    S = np.log1p(20 * np.abs(np.array([np.fft.rfft(x[i:i + N] * np.hanning(N))[:500] for i in range(0, len(x) - N, H)]))).astype('f4')
    S -= S.mean(0)
    W, first, last = int(5 * R / H), int(4 * R / H), min(len(S), end)            # 5 s Vergleich, die ersten 4 s auslassen
    E, best = np.concatenate([[0], np.cumsum((S * S).sum(1))]), []
    for lag in range(int(shortest * R / H), int(longest * R / H)):
        k = last - lag
        if k < W + first:
            break
        d = np.concatenate([[0], np.cumsum((S[:k] * S[lag:lag + k]).sum(1))])
        a = np.arange(first, k - W)
        if not len(a):
            break
        v = (d[a + W] - d[a]) / np.sqrt((E[a + W] - E[a]) * (E[a + lag + W] - E[a + lag]))
        best.append((float(v.max()), int(a[v.argmax()]), lag))
    if not best:
        sys.exit('Zu kurz: Aufnahme muss deutlich länger sein als --min')
    top = max(b[0] for b in best)
    match, a, lag = max((b for b in best if b[0] > top - .07), key=lambda b: b[0] + .001 * b[2] * H / R)
    i, n, w = a * H, lag * H, int(1.5 * R)
    n += max(range(-1100, 1101), key=lambda d: np.dot(x[i:i + w], x[i + n + d:i + n + d + w]) / (np.linalg.norm(x[i + n + d:i + n + d + w]) + 1e-9))
    quiet = [(x[i + k:i + k + 882] ** 2).mean() + (x[i + n + k:i + n + k + 882] ** 2).mean() for k in range(0, int(.7 * R), 220)]
    i += int(np.argmin(quiet)) * 220                                             # Naht an die leiseste Stelle in der Nähe
    f, t = int(.12 * R), np.linspace(0, np.pi / 2, int(.12 * R))
    loop = x[i:i + n].copy()
    loop[:f] = x[i:i + f] * np.sin(t) + x[i + n:i + n + f] * np.cos(t)
    loop *= 10 ** (-23 / 20) / np.sqrt((loop ** 2).mean())                       # alle Stücke gleich laut
    peak = float(np.abs(loop).max())
    if peak > .8:
        loop = np.tanh(loop / .8) * .8
    np.save(os.path.join(folder, name + '.npy'), loop.astype('f4'))
    probe = np.concatenate([loop, loop[:25 * R]])
    probe[-3 * R:] *= np.linspace(1, 0, 3 * R)
    mp3(probe * min(1.8, .9 / np.abs(probe).max()), R, '96k', os.path.join(folder, name + '-probe.mp3'))
    freq, power = np.fft.rfftfreq(len(loop), 1 / R), np.abs(np.fft.rfft(loop)) ** 2
    onset = np.maximum(0, np.diff(S, axis=0)).sum(1)
    hits = ((onset[1:-1] > onset[:-2]) & (onset[1:-1] > onset[2:]) & (onset[1:-1] > onset.mean() + 2 * onset.std())).sum()
    print(json.dumps({'name': name, 'laenge_s': round(n / R, 1), 'naht_aehnlichkeit': round(match, 2), 'einsaetze_je_min': round(hits / (len(x) / R) * 60),
                      'schwankung_db': round(float(level[1:-2].std()), 1), 'spitze': round(peak, 2),
                      'anteil_handylautsprecher': round(float(power[(freq > 250) & (freq < 4000)].sum() / power.sum()), 2)}, ensure_ascii=False))


def einbauen(folder, name, ident, german, english):
    if not ident.replace('-', '').isalnum() or ident != ident.lower():
        sys.exit('ID: nur Kleinbuchstaben, Ziffern und Bindestriche')
    loop, pad = np.load(os.path.join(folder, name + '.npy')), int(.2 * R)
    path = os.path.join(folder, name + '-spiel.mp3')
    mp3(np.concatenate([loop[-pad:], loop, loop[:pad]]), 22050, '32k', path)     # .2 s Überstand auf beiden Seiten
    data = base64.b64encode(open(path, 'rb').read()).decode()
    os.makedirs(os.path.join(ROOT, 'musik'), exist_ok=True)
    text = lambda s: json.dumps(s, ensure_ascii=False)
    with open(os.path.join(ROOT, 'musik', ident + '.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write("'use strict';\n// Zusatzmusik für Kurzweil. Mit KI erzeugt (Stable Audio 3.0 von Stability AI), danach zugeschnitten. Erstellt mit tools/musik.py.\n"
                "(globalThis.KURZWEIL_MUSIK = globalThis.KURZWEIL_MUSIK || []).push({\n"
                f"  id: {text(ident)}, name: {{ de: {text(german)}, en: {text(english)} }}, start: 0.2, end: {.2 + len(loop) / R:.4f},\n  data: '{data}',\n}});\n")
    print(f'musik/{ident}.js', round(len(data) / 1024), 'kB – jetzt in FILES (js/sfx.js) eintragen')



def lied(source, ident, german, english):
    """Lied für die Liste „Altes Radio“: Mono, so laut wie die übrige Musik; die Begleitdaten (woher es stammt) bleiben erhalten."""
    x = load(source)
    gain = -23.4 - 10 * np.log10((x ** 2).mean())
    out = os.path.join(os.path.dirname(os.path.abspath(source)), ident + '-spiel.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', source, '-map', '0:a', '-map_metadata', '0', '-af', f'volume={gain:.2f}dB', '-ac', '1', '-ar', '32000',
                    '-codec:a', 'libmp3lame', '-b:a', '64k', '-id3v2_version', '3', out], check=True)
    data, text = base64.b64encode(open(out, 'rb').read()).decode(), lambda s: json.dumps(s, ensure_ascii=False)
    os.makedirs(os.path.join(ROOT, 'radio'), exist_ok=True)
    with open(os.path.join(ROOT, 'radio', ident + '.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write("'use strict';\n// Lied für „Altes Radio“. Musik und Gesang mit KI erzeugt (Suno), Text von Claude. Fällt nicht unter die MIT-Lizenz, siehe radio/LIZENZ.md.\n"
                "(globalThis.KURZWEIL_MUSIK = globalThis.KURZWEIL_MUSIK || []).push({\n"
                f"  id: {text(ident)}, list: 'radio', once: true, name: {{ de: {text(german)}, en: {text(english)} }}, start: 0, end: {len(load(out)) / R:.3f},\n  data: '{data}',\n}});\n")
    print(f'radio/{ident}.js', round(len(data) / 1024), f'kB, {gain:.1f} dB')

if __name__ == '__main__':
    args = sys.argv[1:]
    opt = lambda key, dflt: float(args[args.index(key) + 1]) if key in args else dflt
    if len(args) == 5 and args[0] == 'erzeugen':
        erzeugen(*args[1:])
    elif len(args) >= 3 and args[0] == 'schleife':
        schleife(args[1], args[2], opt('--min', 90), opt('--max', 240))
    elif len(args) == 6 and args[0] == 'einbauen':
        einbauen(*args[1:])
    elif len(args) == 5 and args[0] == 'lied':
        lied(*args[1:])
    else:
        sys.exit(__doc__)
