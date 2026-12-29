#!/usr/bin/env python3
"""Fügt app.html + die Listen CSS, DATA und APP (unten, Reihenfolge trägt Logik) zu EINER Datei zusammen.
dist/test.html  -> Testfassung (vollständiges Dokument, ohne PWA-Verweise) – gegen sie laufen alle Tests
dist/app.html   -> Artifact-Fassung (ohne <html>/<head>-Gerüst)
repo/index.html -> GitHub-Pages-Fassung mit Manifest + Icons (PWA), wird nach ritas_app/index.html kopiert
Mehr dazu: README-entwickler.md
"""
import datetime, pathlib, re, json
d = pathlib.Path(__file__).parent
stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")

# --- Datei-Listen: genau EINMAL definiert (Reihenfolge trägt Logik: spätere Dateien patchen frühere) ---
CSS = ["fonts.css", "app.css", "skins.css", "goennen.css", "maxbriefe.css", "feedback.css", "hp.css", "design.css",
       "rundgang.css", "nachtrag.css", "huhnfutter.css", "figuren.css", "jahrfarben.css", "tabzahl.css", "rueckblick.css", "teilen.css", "meintag.css", "kurse.css", "kursweg.css", "huhnlacht.css", "salon.css", "essen.css", "morgenwahl.css", "initiativ.css", "aufgabenuhr.css", "fitness.css", "fitkalender.css", "brevvan.css", "sterne.css", "update2.css", "zauber2.css", "zauber.css", "wimmelbild.css", "rezepte2.css", "nav.css", "talerbild.css", "rueckschau.css", "anpassung.css"]
DATA = ["data.js", "data-orte.js", "data-inhalte.js", "data-laden.js", "data-korrektur.js", "data-sprache.js", "data-lektorat.js",
        "data-ablenkung.js", "data-winter.js", "data-angebote.js", "data-eier.js", "data-eier2.js", "data-anrufe.js", "data-anrufe2.js",
        "data-brevvan.js", "data-brevvan2.js", "data-ereignisse2.js", "data-anrufe3.js", "data-anrufe4.js", "data-feinschliff.js", "data-hp.js", "data-essen.js", "data-essen2.js", "data-rezepte2.js", "data-ideen2.js", "data-ideen3.js", "data-zauber.js"]
APP = ["core.js", "feedback.js", "skins.js", "figuren.js", "huhnlacht.js", "avatar.js", "scene.js", "views.js", "ruheplan.js", "eigenes.js", "eier.js",
       "extras.js", "telefon.js", "brevvan.js", "buecher.js", "hp.js", "tv.js", "winter.js", "ereignisse.js", "wunsch.js", "wetter.js",
       "game.js", "goennen.js", "laden2.js", "salon.js", "laden3.js", "rezepte2.js", "kursweg-teile.js", "huhnfutter.js", "maxbriefe.js", "dank.js", "jahrfarben.js", "rede.js", "fitness.js", "fitkalender.js", "initiativ.js", "zauber2.js", "zauber.js", "wimmelbild.js", "zauber3.js", "talerbild.js", "mittelpreis.js", "main.js", "nav.js", "aufgabenuhr.js",
       "rundgang.js", "tabzahl.js", "rueckblick.js", "meintag.js", "teilen.js", "kurse.js", "kursweg.js", "essen.js", "morgenwahl.js", "sterne.js", "update2.js", "update4.js", "rueckschau.js", "anpassung.js"]
# data-angebote.js ist nur der Notfall-Stand: Gibt es angebote.json, ersetzt der Build D.angebote ohnehin vollständig.
if (d / "angebote.json").exists(): DATA.remove("data-angebote.js")
_fehlt = [f for f in ["app.html"] + CSS + DATA + APP if not (d / f).exists()]
if _fehlt:
    raise SystemExit("BUILD ABGEBROCHEN – Datei fehlt: " + ", ".join(_fehlt))

shell = (d / "app.html").read_text()
css = "".join((d / f).read_text() for f in CSS)  # Gestaltung C2, dann Rundgang mit Max
data = "\n".join((d / f).read_text() for f in DATA)
_tj = d / "tv.json"
if _tj.exists():
    import json as _json2
    data += "\n/* TV-Tipps aus tv.json */\nD.tv=" + _json2.dumps(_json2.loads(_tj.read_text()), ensure_ascii=False) + ";\n"
_aj = d / "angebote.json"
if _aj.exists():
    import json as _json
    _a = _json.loads(_aj.read_text())
    data += "\n/* Angebote aus angebote.json */\n(function(){var A=" + _json.dumps(_a, ensure_ascii=False) + ";D.angeboteStand=A.stand;if(A.kategorien)D.angeboteKat=A.kategorien;D.angebote=A.angebote.map(function(x){return Object.assign({},x,{id:'an-'+angebotId(x.name)})});})();\n"
app = "\n".join((d / f).read_text() for f in APP).replace("__BUILD__", stamp)
# --- Schriften verkleinern (QA-17): Kaushan Script fällt weg (von Satisfy verdrängt),
#     alle übrigen werden auf die Zeichen reduziert, die in der App vorkommen (+ Latin-1 mit äöüß/åäö/é, Typo-Zeichen, Pfeile).
#     Latin Ext-A (U+0100–017F) ist nicht mehr pauschal dabei: Was davon in den Texten steht, kommt über `text` mit.
def _fonts_klein(css_all, text):
    import base64, io
    try:
        from fontTools import subset as _ss
        from fontTools.ttLib import TTFont
    except Exception:
        print("WARNUNG: fontTools fehlt – Schriften werden NICHT verkleinert (pip install fonttools)")
        return css_all
    zeichen = {ord(c) for c in text if ord(c) >= 32}
    zeichen |= set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | set(range(0x2010, 0x2028)) | {0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2197, 0x2713, 0x2731, 0x2665, 0x266A, 0x266B}
    def neu(m):
        block = m.group(0)
        if "Kaushan" in block: return ""
        u = re.search(r"url\(data:font/woff;base64,([A-Za-z0-9+/=]+)\)", block)
        if not u: return block
        try:
            f = TTFont(io.BytesIO(base64.b64decode(u.group(1))))
            opt = _ss.Options(); opt.flavor = "woff"; opt.notdef_outline = True; opt.layout_features = list(opt.layout_features) + ["lnum", "tnum", "pnum", "zero"]  # Ziffern-Varianten behalten (klare „0“ in der Kasse)
            sub = _ss.Subsetter(opt); sub.populate(unicodes=zeichen); sub.subset(f)
            out = io.BytesIO(); f.flavor = "woff"; f.save(out)
            return block.replace(u.group(1), base64.b64encode(out.getvalue()).decode())
        except Exception as e:
            print("Schrift nicht verkleinert:", e); return block
    return re.sub(r"@font-face\s*\{.*?\}", neu, css_all, flags=re.S)
_fonts = (d / "fonts.css").read_text()
css = _fonts_klein(_fonts, shell + css[len(_fonts):] + data + app) + css[len(_fonts):]
# --- Typografie-Wache (UX-15): gerade Apostrophe in Texten melden (nur Hinweis, bricht nichts ab)
for _f in sorted(d.glob("*.js")):
    for _i, _z in enumerate(_f.read_text().splitlines(), 1):
        for _m in re.finditer(r"[A-Za-zÄÖÜäöüß]'s\b", _z):
            print(f"Hinweis Typografie: {_f.name}:{_i}: gerader Apostroph „{_z[max(0,_m.start()-12):_m.end()+6]}“ – besser ’")
# --- Akte Feuerkelch: Spoiler- und Regelprüfung (Register, Vorgriffswörter, dunkle Kapitel, Fragen-Takt)
def _hp_pruefen():
    import subprocess, shutil
    if not shutil.which("node"):
        print("WARNUNG: node fehlt – HP-Prüfung NICHT gelaufen"); return
    js = ("const vm=require('vm'),fs=require('fs');const ctx={console,S:{}};vm.createContext(ctx);"
          "for(const f of JSON.parse(process.argv[1])){if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});}"
          "const r=vm.runInContext('D.hpPruefen(D.hpFremdTexte())',ctx);console.log(JSON.stringify(r));")
    files = [str(d / f) for f in DATA]  # dieselbe Liste wie im Bundle (auch data-anrufe3.js)
    try:
        p = subprocess.run(["node", "-e", js, json.dumps(files)], capture_output=True, text=True, timeout=60)
        r = json.loads(p.stdout)
    except Exception as ex:
        print("WARNUNG: HP-Prüfung NICHT gelaufen:", ex, (p.stderr[-800:] if "p" in locals() else "")); return
    for w in r["warnungen"]: print("HP-Warnung (Altlast):", w)
    for f in r["fehler"]: print("HP-FEHLER:", f)
    print("HP-Prüfung:", "OK" if not r["fehler"] else f"{len(r['fehler'])} Fehler")
_hp_pruefen()
body = shell.replace("/*CSS*/", css).replace("/*DATA*/", data).replace("/*APP*/", app)

HEAD_COMMON = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>Ritas App</title>
<meta name="description" content="Ritas App: Liste, rausgehen, lesen, tanzen – und Hühnchen ist dabei.">
<meta name="theme-color" content="#F3EDE0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14171A" media="(prefers-color-scheme: dark)">

"""
PWA = """<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Ritas App">
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<meta property="og:title" content="Ritas App"><meta property="og:description" content="Schönes sammeln, rausgehen, lesen, tanzen.">
"""

def doc(extra):
    return f"<!doctype html>\n<html lang=\"de\">\n<head>\n{HEAD_COMMON}{extra}</head>\n{body}\n</html>\n"

(d / "dist").mkdir(exist_ok=True)
(d / "repo").mkdir(exist_ok=True)
inner = body.replace("<body>", "", 1).rsplit("</body>", 1)[0]
art = '<title>Ritas App</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + inner
(d / "dist" / "app.html").write_text(art)
(d / "dist" / "test.html").write_text(doc(""))
(d / "repo" / "index.html").write_text(doc(PWA))
# Sonntags-Daten auch neben index.html legen: Der Abruf der App findet sie dann (kein 404), und der Service Worker
# legt sie beim ersten Abruf in seinen Laufzeit-Cache (offline verfügbar).
import shutil as _sh
for _j in ["angebote.json", "tv.json"]:
    if (d / _j).exists(): _sh.copyfile(d / _j, d / "repo" / _j)
print("built", stamp, len(art.encode()) // 1024, "KB")
