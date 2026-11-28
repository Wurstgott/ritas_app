/* ============================================================
   Sternbilder lernen (Max, 28.11.2026) – kleines Lern-Spiel zum Planetarium
   Teile: Himmel (Antippen zeichnet die Linien) · „Finde …“ (3 Stufen) · Wegweiser (geführte Mini-Lektionen) ·
          Heute Abend am Himmel (aus der Sternzeit gerechnet) · Sternenheft (2 Taler je gefundenem Sternbild, einmalig) ·
          „Hab ich echt am Himmel gesehen!“ = Eintrag „Licht, Himmel oder Abendrot angeschaut“ (einmal je Sternbild).
   Übers Jahr stimmig: Der Himmel wird für Spandau (52,5° N, 13,2° O) zur Abendzeit gerechnet, an der es wirklich dunkel ist
   (Sonne 10° unter dem Horizont, auf halbe Stunden aufgerundet, frühestens 16 Uhr, spätestens 23 Uhr; Sommerzeit nach EU-Regel):
   Ende November etwa 17:30, im Juni 23 Uhr. Gezeigt und gefragt wird nur, was dann wirklich über dem Horizont steht.
   Die Jahreszeiten-Knöpfe rechnen den 15. Januar, April, Juli bzw. Oktober, frühestens 20 Uhr (typischer Abendhimmel); das Suchspiel fragt dann nur, was zur Jahreszeit gehört
   (saison in ST_GRAMM), damit z. B. unter „Winter“ nicht das Herbstviereck kommt, das im Januar noch tief im Westen hängt.
   Sternörter: J2000, aus den Wikipedia-Sternlisten (List of stars in Orion, Ursa Major …), geprüft 28.11.2026.
   Präzession (~0,4° seit 2000) ist für Bild und Sichtbarkeit unerheblich.
   Schwedische Namen: Sternkarten des Onsala-Rymdobservatoriums (Chalmers, „Himlen 1 februari/maj/augusti/november“),
   Chalmers „Stjärnbilderna och stjärnkartor“ (Karlavagnen, Cassiopeia, Polstjärnan, Plejaderna, Andromedagalaxen),
   CHETEC StarCards sv (Hundstjärnan, Orionbältet); Friggerocken (Orions Gürtel) und Sjustjärnan (Plejaden): en.wikipedia, Orion bzw. Pleiades.
   Unbelegte Namen stehen nicht da.
   Sagen und Namensherkunft: en.wikipedia.org (Sternbild- und Sternartikel), nur was dort steht.
   Mondphase: Meeus, Astronomical Algorithms, Kap. 48 (vereinfachte Phasenwinkel-Formel), gegen den Mondkalender 2026 geprüft.
   Zustand: S.sterne = { kennen:{id:Tag}, gefunden:{id:Tag}, taler:{id:Tag}, echt:{id:{tag,e}}, wege:{id:Tag}, stufe:1..3,
            echt_weg:{id:{tag,e}} (Vermerk, dessen Eintrag gelöscht bzw. zurückgenommen wurde; kommt beim Wiederherstellen zurück),
            namen_aus:true (Schalter „Namen zeigen“ im Himmel aus) }
            Default in frisch() (core.js), Reparatur in sterneMigrieren() (Hook in migrieren()). Unbekannte IDs bleiben stehen.
   Animation: Linien zeichnen sich einmal (≤ 1,2 s), Name und Geschichte blenden danach ein; nichts funkelt, nichts läuft weiter.
   Bei REDUCED() sofort das Endbild.
   ============================================================ */

/* ---------- Ort und Zeit ---------- */
const ST_ORT = { lat: 52.5, lon: 13.2 };
const ST_RAD = Math.PI / 180;
const stSin = d => Math.sin(d * ST_RAD), stCos = d => Math.cos(d * ST_RAD);
const stNorm = d => ((d % 360) + 360) % 360;

/* Sommerzeit (EU): letzter Sonntag im März 01:00 UTC bis letzter Sonntag im Oktober 01:00 UTC */
function stLetzterSonntag(j, m) { const d = new Date(Date.UTC(j, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; }
function stVersatz(utcMs) {
  const j = new Date(utcMs).getUTCFullYear();
  const a = stLetzterSonntag(j, 2).getTime() + 36e5, b = stLetzterSonntag(j, 9).getTime() + 36e5;
  return utcMs >= a && utcMs < b ? 2 : 1;
}
/* Berliner Ortszeit (Tag „JJJJ-MM-TT“, Stunde dezimal) → UTC-Millisekunden */
function stUtc(tag, std) {
  const [j, m, d] = tag.split("-").map(Number);
  const roh = Date.UTC(j, m - 1, d) + std * 36e5;
  return roh - stVersatz(roh - 36e5) * 36e5;
}
const stJD = ms => ms / 864e5 + 2440587.5;
/* Ortssternzeit in Grad */
function stLst(ms) { const n = stJD(ms) - 2451545; return stNorm(280.46061837 + 360.98564736629 * n + ST_ORT.lon); }
/* Höhe und Azimut (Grad, Azimut von Nord über Ost) */
function stHorizont(raH, de, lst) {
  const H = lst - raH * 15, la = ST_ORT.lat;
  const alt = Math.asin(stSin(la) * stSin(de) + stCos(la) * stCos(de) * stCos(H)) / ST_RAD;
  const az = stNorm(Math.atan2(-stCos(de) * stSin(H), stSin(de) * stCos(la) - stCos(de) * stCos(H) * stSin(la)) / ST_RAD);
  return { alt, az };
}
/* Sonne (niedrige Genauigkeit, ±0,01°) */
function stSonne(ms) {
  const n = stJD(ms) - 2451545, L = 280.46 + 0.9856474 * n, g = 357.528 + 0.9856003 * n;
  const lam = L + 1.915 * stSin(g) + 0.02 * stSin(2 * g), eps = 23.439 - 4e-7 * n;
  const ra = stNorm(Math.atan2(stCos(eps) * stSin(lam), stCos(lam)) / ST_RAD) / 15, de = Math.asin(stSin(eps) * stSin(lam)) / ST_RAD;
  return stHorizont(ra, de, stLst(ms));
}
/* Wann ist es an diesem Abend dunkel genug? Sonne ≤ −10°, auf halbe Stunden aufgerundet, frühestens 16:00, spätestens 23:00
   (28.11.: 17:00 noch −8,9°, 17:30 gut −13° → 17:30 Uhr; 15.1.: 18 Uhr; 15.4.: 21:30 Uhr; Juni/Juli: 23 Uhr) */
function stAbendZeit(tag) {
  for (let s = 16; s <= 23; s += .5) if (stSonne(stUtc(tag, s)).alt <= -10) return s;
  return 23;
}
const stUhr = s => `${Math.floor(s)}${s % 1 ? ":30" : ""} Uhr`;
/* Mondphase (Meeus Kap. 48): beleuchteter Anteil 0..1 und ob er zunimmt */
function stMond(ms) {
  const T = (stJD(ms) - 2451545) / 36525;
  const D = stNorm(297.8501921 + 445267.1114034 * T), M = stNorm(357.5291092 + 35999.0502909 * T), Mm = stNorm(134.9633964 + 477198.8675055 * T);
  const i = stNorm(180 - D - 6.289 * stSin(Mm) + 2.1 * stSin(M) - 1.274 * stSin(2 * D - Mm) - .658 * stSin(2 * D) - .214 * stSin(2 * Mm) - .11 * stSin(D));
  return { k: (1 + stCos(i)) / 2, zu: D < 180 };
}

/* ---------- Sterne (J2000: Rektaszension h m s | Deklination ° ′ ″, Helligkeit, Name) ---------- */
const ST_ROH = {
  /* Großer Bär / Großer Wagen */
  dubhe: "11 03 43.84|+61 45 04.0|1.79|Dubhe", merak: "11 01 50.39|+56 22 56.4|2.37|Merak", phecda: "11 53 49.74|+53 41 41.0|2.44|Phecda",
  megrez: "12 15 25.45|+57 01 57.4|3.31|Megrez", alioth: "12 54 01.63|+55 57 35.4|1.77|Alioth", mizar: "13 23 55.54|+54 55 31.3|2.23|Mizar",
  alkaid: "13 47 32.55|+49 18 47.9|1.86|Alkaid", alcor: "13 25 13.54|+54 59 16.7|3.99|Alkor",
  /* Kleiner Bär */
  polaris: "02 31 47.08|+89 15 50.9|1.97|Polarstern", kochab: "14 50 42.40|+74 09 19.7|2.07|Kochab", pherkad: "15 20 43.75|+71 50 02.3|3.04|Pherkad",
  yildun: "17 32 12.90|+86 35 10.8|4.35|", epsumi: "16 45 58.16|+82 02 14.1|4.21|", zetumi: "15 44 03.46|+77 47 40.2|4.29|", etaumi: "16 17 30.50|+75 45 16.9|4.95|",
  /* Kassiopeia */
  caph: "00 09 10.09|+59 09 00.8|2.28|Caph", schedar: "00 40 30.39|+56 32 14.7|2.24|Schedar", gamcas: "00 56 42.50|+60 43 00.3|2.47|",
  ruchbah: "01 25 48.60|+60 14 07.5|2.68|Ruchbah", segin: "01 54 23.68|+63 40 12.5|3.35|Segin",
  /* Orion */
  betei: "05 55 10.29|+07 24 25.3|0.42|Beteigeuze", rigel: "05 14 32.27|-08 12 05.9|0.18|Rigel", bellatrix: "05 25 07.87|+06 20 59.0|1.64|Bellatrix",
  mintaka: "05 32 00.40|-00 17 56.7|2.20|Mintaka", alnilam: "05 36 12.81|-01 12 06.9|1.69|Alnilam", alnitak: "05 40 45.52|-01 56 33.3|1.88|Alnitak",
  saiph: "05 47 45.39|-09 40 10.6|2.07|Saiph", meissa: "05 35 08.28|+09 56 03.0|3.47|",
  /* Stier, Hyaden, Plejaden */
  aldebaran: "04 35 55.20|+16 30 35.1|0.87|Aldebaran", elnath: "05 26 17.50|+28 36 28.3|1.65|Elnath", zettau: "05 37 38.68|+21 08 33.3|2.97|",
  gamtau: "04 19 47.53|+15 37 39.7|3.65|", del1tau: "04 22 56.03|+17 32 33.3|3.77|", epstau: "04 28 36.93|+19 10 49.9|3.53|", the2tau: "04 28 39.67|+15 52 15.4|3.40|",
  lamtau: "04 00 40.82|+12 29 25.4|3.41|",
  alcyone: "03 47 29.06|+24 06 18.9|2.85|Plejaden", atlas: "03 49 09.73|+24 03 12.7|3.62|", electra: "03 44 52.52|+24 06 48.4|3.72|",
  maia: "03 45 49.59|+24 22 04.3|3.87|", merope: "03 46 19.56|+23 56 54.5|4.14|", taygeta: "03 45 12.48|+24 28 02.6|4.30|", pleione: "03 49 11.20|+24 08 12.6|5.05|",
  /* Zwillinge */
  castor: "07 34 36.00|+31 53 19.1|1.90|Kastor", pollux: "07 45 19.36|+28 01 34.7|1.16|Pollux", alhena: "06 37 42.70|+16 23 57.9|1.93|Alhena",
  wasat: "07 20 07.39|+21 58 56.4|3.50|", mebsuta: "06 43 55.93|+25 07 52.2|3.06|", mekbuda: "07 04 06.54|+20 34 13.1|4.01|", propus: "06 14 52.70|+22 30 24.6|3.31|",
  tejat: "06 22 57.59|+22 30 49.9|2.87|", taugem: "07 11 08.39|+30 14 43.0|4.41|", iotgem: "07 25 43.68|+27 47 53.8|3.78|", upsgem: "07 35 55.37|+26 53 45.6|4.06|",
  lamgem: "07 18 05.61|+16 32 25.7|3.58|",
  /* Fuhrmann */
  capella: "05 16 41.30|+45 59 56.5|0.08|Kapella", menkalinan: "05 59 31.77|+44 56 50.8|1.90|Menkalinan", thetaur: "05 59 43.24|+37 12 46.0|2.62|",
  iotaur: "04 56 59.62|+33 09 58.1|2.69|", epsaur: "05 01 58.13|+43 49 23.9|3.03|", etaaur: "05 06 30.87|+41 14 04.7|3.18|", zetaur: "05 02 28.68|+41 04 33.2|3.69|",
  /* Großer und Kleiner Hund */
  sirius: "06 45 09.25|-16 42 47.3|-1.46|Sirius", mirzam: "06 22 41.99|-17 57 21.3|1.98|Mirzam", muliphein: "07 03 45.49|-15 37 59.7|4.12|",
  wezen: "07 08 23.49|-26 23 35.5|1.83|Wezen", adhara: "06 58 37.55|-28 58 19.5|1.50|Adhara", aludra: "07 24 05.71|-29 18 11.2|2.45|Aludra",
  iotcma: "06 56 08.23|-17 03 15.3|4.36|", omi2cma: "07 03 01.47|-23 49 59.9|3.02|",
  procyon: "07 39 18.54|+05 13 39.0|0.34|Prokyon", gomeisa: "07 27 09.07|+08 17 21.9|2.89|",
  /* Perseus */
  mirfak: "03 24 19.35|+49 51 40.5|1.79|Mirfak", algol: "03 08 10.13|+40 57 20.3|2.09|Algol", gamper: "03 04 47.79|+53 30 23.2|2.91|",
  delper: "03 42 55.48|+47 47 15.6|3.01|", epsper: "03 57 51.22|+40 00 37.0|2.90|", zetper: "03 54 07.92|+31 53 01.2|2.84|", etaper: "02 50 41.79|+55 53 43.9|3.77|",
  kapper: "03 09 29.63|+44 51 28.4|3.79|", nuper: "03 45 11.64|+42 34 42.8|3.77|",
  /* Andromeda, Pegasus */
  alpheratz: "00 08 23.17|+29 05 27.0|2.07|Alpheratz", mirach: "01 09 43.80|+35 37 15.0|2.07|Mirach", almach: "02 03 53.92|+42 19 47.5|2.10|Alamak",
  deland: "00 39 19.60|+30 51 40.4|3.27|", muand: "00 56 45.10|+38 29 57.3|3.86|", nuand: "00 49 48.83|+41 04 44.2|4.53|",
  m31: "00 42 44.3|+41 16 09|3.44|Andromedanebel",
  markab: "23 04 45.62|+15 12 19.3|2.49|Markab", scheat: "23 03 46.33|+28 04 56.8|2.44|Scheat", algenib: "00 13 14.15|+15 11 01.0|2.83|Algenib",
  enif: "21 44 11.14|+09 52 30.0|2.38|Enif", homam: "22 41 27.67|+10 49 53.0|3.41|", biham: "22 10 11.82|+06 11 52.0|3.52|", matar: "22 43 00.13|+30 13 16.7|2.93|",
  mupeg: "22 50 00.10|+24 36 06.1|3.51|", lampeg: "22 46 31.84|+23 33 56.4|3.97|",
  /* Löwe */
  regulus: "10 08 22.46|+11 58 01.9|1.36|Regulus", denebola: "11 49 03.88|+14 34 20.4|2.14|Denebola", algieba: "10 19 58.16|+19 50 30.7|2.37|Algieba",
  zosma: "11 14 06.41|+20 31 26.5|2.56|Zosma", chertan: "11 14 14.44|+15 25 47.1|3.33|", etaleo: "10 07 19.95|+16 45 45.6|3.48|",
  adhafera: "10 16 41.40|+23 25 02.4|3.43|", rasalas: "09 52 45.96|+26 00 25.5|3.88|", epsleo: "09 45 51.10|+23 46 27.4|2.97|",
  /* Jungfrau */
  spica: "13 25 11.60|-11 09 40.5|0.98|Spica", zavijava: "11 50 41.29|+01 45 55.4|3.59|", porrima: "12 41 40.00|-01 26 58.3|2.74|Porrima",
  delvir: "12 55 36.48|+03 23 51.4|3.39|", vindemiatrix: "13 02 10.76|+10 57 32.8|2.85|Vindemiatrix", zetvir: "13 34 41.75|-00 35 45.4|3.38|", etavir: "12 19 54.39|-00 40 00.3|3.89|",
  /* Bärenhüter */
  arcturus: "14 15 40.35|+19 11 14.2|-0.05|Arktur", nekkar: "15 01 56.79|+40 23 26.3|3.49|", seginus: "14 32 04.76|+38 18 28.4|3.04|",
  delboo: "15 15 30.10|+33 18 54.4|3.46|", izar: "14 44 59.22|+27 04 27.2|2.37|Izar", muphrid: "13 54 41.12|+18 23 54.9|2.68|", rhoboo: "14 31 49.86|+30 22 16.1|3.57|",
  zetboo: "14 41 08.92|+13 43 42.0|3.78|",
  /* Schwan, Leier, Adler */
  deneb: "20 41 25.91|+45 16 49.2|1.25|Deneb", albireo: "19 30 43.29|+27 57 34.9|3.05|Albireo", sadr: "20 22 13.70|+40 15 24.1|2.23|Sadr",
  delcyg: "19 44 58.44|+45 07 50.5|2.86|", aljanah: "20 46 12.43|+33 58 10.0|2.48|", etacyg: "19 56 18.40|+35 05 00.6|3.89|", zetcyg: "21 12 56.18|+30 13 37.5|3.21|",
  iotcyg: "19 29 42.34|+51 43 46.1|3.76|", kapcyg: "19 17 06.11|+53 22 05.4|3.80|",
  vega: "18 36 56.19|+38 46 58.8|0.03|Wega", sheliak: "18 50 04.79|+33 21 45.6|3.52|Sheliak", sulafat: "18 58 56.62|+32 41 22.4|3.25|Sulafat",
  del2lyr: "18 54 30.29|+36 53 55.0|4.22|", zet1lyr: "18 44 46.34|+37 36 18.2|4.34|", eps1lyr: "18 44 20.34|+39 40 11.9|4.67|",
  altair: "19 50 46.68|+08 52 02.6|0.76|Atair", alshain: "19 55 18.77|+06 24 28.6|3.71|", tarazed: "19 46 15.57|+10 36 47.8|2.72|Tarazed",
  delaql: "19 25 29.75|+03 06 52.5|3.36|", zetaql: "19 05 24.61|+13 51 49.4|2.99|", thetaql: "20 11 18.26|-00 49 17.3|3.24|", lamaql: "19 06 14.95|-04 52 56.4|3.43|",
  etaaql: "19 52 28.36|+01 00 20.4|3.87|", epsaql: "18 59 37.39|+15 04 06.5|4.02|"
};
const ST_STERNE = (function () {
  const o = {};
  const grad = (t, h) => { const neg = t.trim().startsWith("-"), [a, b, c] = t.replace(/^[+-]/, "").trim().split(/\s+/).map(Number); return (neg ? -1 : 1) * (a + b / 60 + (c || 0) / 3600) * (h ? 1 : 1); };
  for (const id in ST_ROH) { const [ra, de, mag, name] = ST_ROH[id].split("|"); o[id] = { id, ra: grad(ra, true), de: grad(de), mag: Number(mag), name: name || "" }; }
  return o;
})();

/* ---------- Sternbilder ----------
   linien: Ketten von Stern-IDs (so, wie man sie üblicherweise zeichnet) · fest: Hauptsterne für die Sichtbarkeit
   stufe: ab welcher „Finde“-Stufe es gefragt wird · zp: zirkumpolar (von Berlin aus immer über dem Horizont)
   wann: Monate, Richtung, Uhrzeit abends – gegen stSicht() geprüft (test/sterne.py) */
const ST_BILDER = [
  { id: "wagen", de: "Großer Wagen", zusatz: "im Großen Bären", la: "Ursa Major", sv: "Karlavagnen", svZu: "Stora björnen heißt der ganze Bär",
    linien: [["alkaid", "mizar", "alioth", "megrez", "phecda", "merak", "dubhe", "megrez"]], extra: ["alcor"], stufe: 1, zp: true,
    hell: ["Dubhe", "Alioth", "Alkaid", "Mizar mit dem Reiterlein Alkor"],
    wann: "Das ganze Jahr. Im Frühling steht er abends fast über dir, im Sommer im Nordwesten, im Spätherbst und Frühwinter tief im Norden.",
    sage: "Zeus verliebte sich in die Nymphe Kallisto, und die eifersüchtige Hera verwandelte sie zur Strafe in eine Bärin. Zeus holte sie an den Himmel, und dort zieht sie seither ihre Runden. Schon Homer schrieb, sie sei das einzige Sternbild, das nie ins Meer hinabtaucht. Der schwedische Name heißt vermutlich „Wagen der Kerle“ – Karl wäre dann nicht der König, sondern einfach der Mann.",
    tipp: "Sieben helle Sterne: ein Kasten mit einer gebogenen Deichsel. Er ist größer, als man denkt." },
  { id: "kbaer", de: "Kleiner Bär", zusatz: "mit dem Polarstern", la: "Ursa Minor", sv: "Lilla björnen", svZu: "der Polarstern heißt Polstjärnan",
    linien: [["polaris", "yildun", "epsumi", "zetumi", "kochab", "pherkad", "etaumi", "zetumi"]], stufe: 2, zp: true,
    hell: ["Polarstern", "Kochab", "Pherkad"],
    wann: "Das ganze Jahr hoch im Norden. Der Polarstern bewegt sich praktisch nicht.",
    sage: "Der Polarstern steht fast genau über dem Nordpol der Erde. Darum dreht sich der ganze Himmel um ihn, und er selbst bleibt stehen wie ein Nagel. Er ist gar nicht besonders hell, nur besonders zuverlässig. Seeleute haben ihm jahrhundertelang vertraut.",
    tipp: "Erst den Polarstern suchen: Er steht allein, mittelhell, genau im Norden. Der Kleine Wagen hängt an ihm wie ein Drachenschwanz." },
  { id: "kassiopeia", de: "Kassiopeia", zusatz: "das Himmels-W", la: "Cassiopeia", sv: "Cassiopeia", 
    linien: [["caph", "schedar", "gamcas", "ruchbah", "segin"]], stufe: 1, zp: true,
    hell: ["Schedar", "Caph", "Ruchbah"],
    wann: "Das ganze Jahr, immer dem Großen Wagen gegenüber. Im November und Dezember abends fast senkrecht über dir, im Frühsommer tief im Norden.",
    sage: "Königin Kassiopeia prahlte, ihre Tochter Andromeda sei schöner als die Meeresnymphen. Das ärgerte den Meeresgott Poseidon gewaltig. Zur Strafe sitzt sie nun auf ihrem Thron am Himmel und kreist um den Polarstern, die halbe Zeit muss sie sich festhalten, um nicht herunterzufallen.",
    tipp: "Fünf Sterne im Zickzack: ein großes W oder M, mitten in der Milchstraße." },
  { id: "orion", de: "Orion", zusatz: "der Himmelsjäger", la: "Orion", sv: "Orion", svZu: "die drei Gürtelsterne heißen Orionbältet, früher auch Friggerocken, Friggs Spinnrocken",
    linien: [["meissa", "betei", "alnitak", "saiph"], ["meissa", "bellatrix", "mintaka", "rigel"], ["mintaka", "alnilam", "alnitak"]], stufe: 1,
    hell: ["Rigel", "Beteigeuze", "Bellatrix", "die drei Gürtelsterne Alnitak, Alnilam und Mintaka"],
    wann: "Von Januar bis März abends: im Januar im Südosten, im Februar im Süden, im März schon im Südwesten. Im Dezember steigt er gegen 21 Uhr im Südosten hoch.",
    sage: "Orion war ein riesiger Jäger und ein großer Angeber: Er wollte alle Tiere der Erde erlegen. Da schickte die Erdgöttin Gaia einen Skorpion. Seitdem gehen sich die beiden am Himmel aus dem Weg: Wenn der Skorpion aufgeht, verschwindet Orion. Im Winter hat er den Himmel für sich.",
    tipp: "Such die drei Gürtelsterne in einer Reihe. Drumherum vier helle Sterne wie ein Rahmen." },
  { id: "stier", de: "Stier", zusatz: "mit Aldebaran und den Plejaden", la: "Taurus", sv: "Oxen", svZu: "das Siebengestirn heißt Plejaderna oder Sjustjärnan",
    linien: [["gamtau", "del1tau", "epstau", "elnath"], ["lamtau", "gamtau", "the2tau", "aldebaran", "zettau"]],
    extra: ["alcyone", "atlas", "electra", "maia", "merope", "taygeta", "pleione"], stufe: 2,
    hell: ["Aldebaran, das rötliche Auge", "Elnath an der Hornspitze", "die Plejaden, das Siebengestirn"],
    wann: "Von Dezember bis März abends: erst im Osten und Südosten, im Februar hoch im Süden, Ende März im Westen.",
    sage: "Zeus verwandelte sich in einen prächtigen weißen Stier, um die Königstochter Europa zu entführen. Aldebaran heißt auf Arabisch „der Folgende“, weil er den Plejaden hinterherzieht. Die Plejaden waren die Töchter des Atlas. Als Orion ihnen nachstellte, machte Zeus sie zu Sternen – und Orion jagt sie bis heute über den Himmel.",
    tipp: "Ein liegendes V aus Sternen mit dem rötlichen Aldebaran. Rechts darüber das kleine, neblige Häufchen: die Plejaden." },
  { id: "zwillinge", de: "Zwillinge", zusatz: "Kastor und Pollux", la: "Gemini", sv: "Tvillingarna",
    linien: [["castor", "taugem", "mebsuta", "tejat", "propus"], ["pollux", "upsgem", "wasat", "mekbuda", "alhena"], ["castor", "taugem", "iotgem", "upsgem", "pollux"], ["wasat", "lamgem"]], stufe: 2,
    hell: ["Pollux", "Kastor", "Alhena"],
    wann: "Von Januar bis April abends: erst im Osten, im März hoch im Süden, im April im Südwesten.",
    sage: "Kastor und Pollux waren unzertrennliche Brüder, und Zeus setzte sie gemeinsam an den Himmel. Sie galten als Beschützer der Seeleute. Kleiner Witz am Rande: Pollux hat den Buchstaben Beta und ist trotzdem heller als Alpha-Kastor. Selbst bei Zwillingen ist einer immer ein bisschen eitler.",
    tipp: "Zwei helle Sterne nebeneinander, fast gleich hell. Von ihnen laufen zwei Sternketten Richtung Orion." },
  { id: "fuhrmann", de: "Fuhrmann", zusatz: "mit Kapella", la: "Auriga", sv: "Kusken",
    linien: [["capella", "menkalinan", "thetaur", "elnath", "iotaur", "capella"], ["epsaur", "zetaur", "etaaur"]], stufe: 2,
    hell: ["Kapella", "Menkalinan", "Elnath (gehört eigentlich zum Stier)"],
    wann: "Von November bis April abends, im Februar fast senkrecht über dir.",
    sage: "Der Fuhrmann soll Erichthonios sein, der Erfinder des Wagens mit vier Pferden. Auf dem Arm trägt er eine Ziege: Kapella steht für die Ziege Amaltheia, die den kleinen Zeus mit ihrer Milch großgezogen hat. Die zwei schwachen Sterne gleich daneben sind ihre Zicklein.",
    tipp: "Ein großes Fünfeck mit der sehr hellen, gelblichen Kapella an einer Ecke." },
  { id: "ghund", de: "Großer Hund", zusatz: "mit Sirius", la: "Canis Major", sv: "Stora hunden", svZu: "Sirius heißt Hundstjärnan",
    linien: [["mirzam", "sirius", "iotcma", "muliphein"], ["sirius", "omi2cma", "wezen", "adhara"], ["wezen", "aludra"]], stufe: 2, tief: true,
    hell: ["Sirius, der hellste Stern am Nachthimmel", "Adhara", "Wezen"],
    wann: "Von Februar bis Anfang April abends tief im Süden, knapp über den Dächern. Im Januar etwas später am Abend.",
    sage: "Der Große Hund gilt als einer der Jagdhunde des Orion und läuft seinem Herrn hinterher. Sirius heißt auf Griechisch „der Glühende“. Weil er im Hochsommer zusammen mit der Sonne aufging, sprachen die Griechen von den Hundstagen – daher kommt das Wort.",
    tipp: "Der hellste Punkt am ganzen Winterhimmel, tief im Süden. Oft blinkt er bunt, weil er so tief steht." },
  { id: "perseus", de: "Perseus", zusatz: "der Held", la: "Perseus", sv: "Perseus",
    linien: [["etaper", "gamper", "mirfak", "delper", "nuper", "epsper", "zetper"], ["mirfak", "kapper", "algol"]], stufe: 3,
    hell: ["Mirfak", "Algol, der Zwinkerstern"],
    wann: "Von Oktober bis März abends: im Herbst im Nordosten, im Januar fast senkrecht über dir.",
    sage: "Perseus ist der Held, der Andromeda vor dem Meeresungeheuer rettete. Sein Stern Algol heißt auf Arabisch „Kopf des Dämons“, und er hat einen Trick: Alle knapp 2 Tage und 21 Stunden wird er für ein paar Stunden deutlich schwächer, weil sich ein lichtschwächerer Begleitstern vor ihn schiebt. Im August kommen aus seiner Richtung die Sternschnuppen, die Perseiden.",
    tipp: "Zwischen Kassiopeia und Kapella: ein Bogen aus Sternen mit Mirfak in der Mitte." },
  { id: "pegasus", de: "Pegasus und Andromeda", zusatz: "mit dem Herbstviereck", la: "Pegasus, Andromeda", sv: "Pegasus, Andromeda", svZu: "der Nebel heißt Andromedagalaxen",
    linien: [["markab", "scheat", "alpheratz", "algenib", "markab"], ["markab", "homam", "biham", "enif"], ["scheat", "mupeg", "lampeg"], ["scheat", "matar"],
      ["alpheratz", "deland", "mirach", "almach"], ["mirach", "muand", "nuand"]], extra: ["m31"], stufe: 1,
    hell: ["Alpheratz", "Mirach", "Alamak", "Enif, die Nase des Pferdes"],
    wann: "Von August bis Januar abends: erst im Osten, im November hoch im Süden, im Januar im Westen.",
    sage: "Pegasus ist das geflügelte Pferd, auf dem der Held Bellerophon ritt. Als er damit bis zum Olymp fliegen wollte, warf es ihn ab. Zeus hatte ein bisschen nachgeholfen. Andromeda hängt an seiner Ecke. Neben ihr schimmert der Andromedanebel: 2,5 Millionen Lichtjahre weit weg und trotzdem mit bloßem Auge zu sehen, wenn es richtig dunkel ist.",
    tipp: "Ein riesiges Viereck aus vier Sternen, fast leer in der Mitte. An der linken oberen Ecke hängt eine Sternkette: Andromeda." },
  { id: "loewe", de: "Löwe", zusatz: "mit Regulus", la: "Leo", sv: "Lejonet",
    linien: [["regulus", "etaleo", "algieba", "adhafera", "rasalas", "epsleo"], ["algieba", "zosma", "denebola", "chertan", "regulus"], ["zosma", "chertan"]], stufe: 1,
    hell: ["Regulus, der kleine König", "Denebola, der Schwanz", "Algieba"],
    wann: "Von Ende Februar bis Mai abends, im April hoch im Süden.",
    sage: "Der Löwe ist der Löwe von Nemea, den keine Waffe verletzen konnte. Herakles musste mit bloßen Händen ran, das war seine erste von zwölf Aufgaben. Regulus heißt „kleiner König“, Denebola „Schwanz des Löwen“. Die Mähne sieht aus wie ein Fragezeichen, das sich im Spiegel betrachtet.",
    tipp: "Ein rückwärts gedrehtes Fragezeichen mit Regulus unten als Punkt, dahinter ein Dreieck als Hinterteil." },
  { id: "jungfrau", de: "Jungfrau", zusatz: "mit Spica", la: "Virgo", sv: "Jungfrun",
    linien: [["zavijava", "etavir", "porrima", "spica"], ["porrima", "delvir", "vindemiatrix"], ["delvir", "zetvir", "spica"]], stufe: 3,
    hell: ["Spica, die Ähre", "Porrima", "Vindemiatrix"],
    wann: "Von Mitte April bis Juni abends, nicht sehr hoch im Süden.",
    sage: "Die Jungfrau hält eine Kornähre in der Hand, und genau das heißt Spica auf Lateinisch. Die Griechen sahen in ihr die Erntegöttin Demeter oder ihre Tochter Persephone. Ein Sternbild für alle, die gern ernten, ohne vorher Unkraut zu jäten.",
    tipp: "Ein einzelner heller, bläulich-weißer Stern tief im Süden: Spica. Die übrigen Sterne sind blass." },
  { id: "baerenhueter", de: "Bärenhüter", zusatz: "mit Arktur", la: "Bootes", sv: "Björnvaktaren",
    linien: [["arcturus", "izar", "delboo", "nekkar", "seginus", "rhoboo", "arcturus"], ["arcturus", "muphrid"], ["arcturus", "zetboo"]], stufe: 2,
    hell: ["Arktur, der hellste Stern des nördlichen Himmels", "Izar"],
    wann: "Von April bis Oktober abends, im Juni hoch im Süden, danach im Westen.",
    sage: "Arktur heißt auf Griechisch „Bärenhüter“, weil er dem Großen Bären um den Pol hinterherzieht. Der Sage nach ist der Bärenhüter Arkas, der Sohn der Bärin Kallisto. Zeus setzte beide an den Himmel, und so passt der Sohn bis heute auf die Mutter auf.",
    tipp: "Ein großer Drachen oder eine Eistüte, unten der sehr helle, orange Arktur." },
  { id: "schwan", de: "Schwan", zusatz: "das Kreuz des Nordens", la: "Cygnus", sv: "Svanen",
    linien: [["deneb", "sadr", "etacyg", "albireo"], ["delcyg", "sadr", "aljanah", "zetcyg"], ["delcyg", "iotcyg", "kapcyg"]], stufe: 1,
    hell: ["Deneb, der Schwanz", "Sadr", "Albireo, der Schnabel"],
    wann: "Von Juni bis Dezember abends: erst im Osten, im September und Oktober fast über dir, im Winter im Westen.",
    sage: "Zeus verwandelte sich in einen Schwan, um die schöne Leda zu umwerben – ihre Kinder sind die Zwillinge Kastor und Pollux. Der Schwan fliegt mit langem Hals die Milchstraße entlang. Sein Schnabelstern Albireo ist im Fernrohr ein Doppelstern, ein goldener und ein blauer.",
    tipp: "Ein großes Kreuz mitten in der Milchstraße, oben der helle Deneb." },
  { id: "leier", de: "Leier", zusatz: "mit Wega", la: "Lyra", sv: "Lyran",
    linien: [["vega", "zet1lyr", "sheliak", "sulafat", "del2lyr", "zet1lyr"], ["vega", "eps1lyr"]], stufe: 2,
    hell: ["Wega"],
    wann: "Von Juni bis November abends, im August und September sehr hoch im Süden.",
    sage: "Die Leier gehörte dem Sänger Orpheus, der so schön spielte, dass sogar Bäume und Steine zuhörten. Wega war vor rund 14.000 Jahren unser Polarstern und wird es in rund 12.000 Jahren wieder sein. Und sie war 1850 der erste Stern nach der Sonne, von dem es ein Foto gibt.",
    tipp: "Ein sehr heller, bläulich-weißer Stern und daneben ein winziges Parallelogramm." },
  { id: "adler", de: "Adler", zusatz: "mit Atair", la: "Aquila", sv: "Örnen",
    linien: [["tarazed", "altair", "alshain"], ["altair", "etaaql", "thetaql"], ["altair", "delaql", "lamaql"], ["delaql", "zetaql", "epsaql"]], stufe: 2,
    hell: ["Atair", "Tarazed"],
    wann: "Von Juli bis Oktober abends im Süden.",
    sage: "Der Adler trug die Blitze des Zeus und war sein treuer Bote. Atair sitzt in der Mitte einer kurzen Reihe aus drei Sternen. So hält der Vogel seine Flügel ausgebreitet.",
    tipp: "Ein heller Stern mit je einem schwächeren Nachbarn links und rechts, wie ein Mini-Orion-Gürtel." }
];
/* Grammatik und Jahreszeit je Sternbild: [Nominativ, Akkusativ, Dativ (je mit Artikel), Pronomen im Akkusativ, Mehrzahl?],
   saison = die Jahreszeiten-Knöpfe, zu denen es im Suchspiel gefragt wird (zirkumpolare immer). */
const ST_GRAMM = {
  wagen: ["der Große Wagen", "den Großen Wagen", "dem Großen Wagen", "ihn"], kbaer: ["der Kleine Bär", "den Kleinen Bären", "dem Kleinen Bären", "ihn"],
  kassiopeia: ["Kassiopeia", "Kassiopeia", "Kassiopeia", "sie"], orion: ["Orion", "Orion", "Orion", "ihn", 0, ["winter"]],
  stier: ["der Stier", "den Stier", "dem Stier", "ihn", 0, ["winter"]], zwillinge: ["die Zwillinge", "die Zwillinge", "den Zwillingen", "sie", 1, ["winter", "fruehling"]],
  fuhrmann: ["der Fuhrmann", "den Fuhrmann", "dem Fuhrmann", "ihn", 0, ["winter"]], ghund: ["der Große Hund", "den Großen Hund", "dem Großen Hund", "ihn", 0, ["winter"]],
  perseus: ["Perseus", "Perseus", "Perseus", "ihn", 0, ["herbst", "winter"]], pegasus: ["Pegasus und Andromeda", "Pegasus und Andromeda", "Pegasus und Andromeda", "sie", 1, ["herbst"]],
  loewe: ["der Löwe", "den Löwen", "dem Löwen", "ihn", 0, ["fruehling"]], jungfrau: ["die Jungfrau", "die Jungfrau", "der Jungfrau", "sie", 0, ["fruehling"]],
  baerenhueter: ["der Bärenhüter", "den Bärenhüter", "dem Bärenhüter", "ihn", 0, ["fruehling", "sommer"]], schwan: ["der Schwan", "den Schwan", "dem Schwan", "ihn", 0, ["sommer", "herbst"]],
  leier: ["die Leier", "die Leier", "der Leier", "sie", 0, ["sommer", "herbst"]], adler: ["der Adler", "den Adler", "dem Adler", "ihn", 0, ["sommer", "herbst"]]
};
ST_BILDER.forEach(b => { const g = ST_GRAMM[b.id] || [b.de, b.de, b.de, "es"]; b.nom = g[0]; b.akk = g[1]; b.dat = g[2]; b.ihn = g[3]; b.pl = !!g[4]; b.saison = g[5] || null; });
const stGross = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const stIst = b => b.pl ? "sind" : "ist";
const stBild = id => ST_BILDER.find(b => b.id === id) || null;
const stSterneVon = b => [...new Set(b.linien.flat().concat(b.extra || []))];

/* ---------- Sichtbarkeit ---------- */
/* Für ein Sternbild zu einem Zeitpunkt: Höhe und Richtung der Mitte. Sichtbar = Mitte ≥ 20° und 80 % der Linien-Sterne über 8°;
   zirkumpolare dürfen tief im Norden stehen (Mitte ≥ 12°), der Große Hund steht von Berlin aus nie höher (Mitte ≥ 9°, Sterne über 2°). */
function stSicht(b, lst) {
  const ids = [...new Set(b.linien.flat())];
  const p = ids.map(id => { const s = ST_STERNE[id]; return stHorizont(s.ra, s.de, lst); });
  let x = 0, y = 0, z = 0; p.forEach(q => { x += stCos(q.alt) * stCos(q.az); y += stCos(q.alt) * stSin(q.az); z += stSin(q.alt); });
  const alt = Math.atan2(z, Math.hypot(x, y)) / ST_RAD, az = stNorm(Math.atan2(y, x) / ST_RAD);
  const tief = b.tief, minAlt = tief ? 9 : b.zp ? 12 : 20;
  const ueber = p.filter(q => q.alt > (tief ? 2 : 8)).length / p.length;
  return { alt, az, sichtbar: alt >= minAlt && ueber >= .8, ganz: ueber };
}
const ST_RICHT = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
const stRichtung = az => ST_RICHT[Math.round(stNorm(az) / 45) % 8];
function stWo(si) {
  if (si.alt >= 70) return "fast senkrecht über dir";
  return `${si.alt >= 45 ? "hoch" : si.alt >= 28 ? "halbhoch" : "tief"} im ${stRichtung(si.az)}`;
}
/* Der Abend, um den es geht: Tag, Uhrzeit, Sternzeit */
function stAbend(tag, ab) { const s = Math.max(ab || 0, stAbendZeit(tag)), ms = stUtc(tag, s); return { tag, std: s, ms, lst: stLst(ms) }; }
const ST_SAISON = { heute: "Heute Abend", winter: "Winter", fruehling: "Frühling", sommer: "Sommer", herbst: "Herbst" };
function stSaisonTag(s) {
  const j = Number(heute().slice(0, 4)), m = { winter: 1, fruehling: 4, sommer: 7, herbst: 10 }[s];
  if (!m) return heute();
  const t = `${j}-${String(m).padStart(2, "0")}-15`; return t;
}

/* ---------- Zustand ---------- */
/* Läuft schon in migrieren() (main.js start), also VOR dem Rest dieser Datei: darf keine const von hier benutzen. */
function sterneMigrieren() {
  const obj = v => v && typeof v === "object" && !Array.isArray(v), TAG = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-z0-9_-]{1,30}$/;
  const alt = obj(S.sterne) ? S.sterne : {}, neu = {};
  for (const k of ["kennen", "gefunden", "taler", "wege"]) {
    const o = obj(alt[k]) ? alt[k] : {}, r = {};
    for (const id of Object.keys(o)) if (ID.test(id) && typeof o[id] === "string" && TAG.test(o[id])) r[id] = o[id];
    neu[k] = r;
  }
  { const o = obj(alt.echt) ? alt.echt : {}, r = {};
    for (const id of Object.keys(o)) { const v = o[id]; if (ID.test(id) && obj(v) && TAG.test(v.tag || "")) r[id] = { tag: v.tag, e: typeof v.e === "string" ? v.e : "" }; }
    neu.echt = r; }
  // Wer gefunden hat, hat seine Taler schon bekommen (auch wenn der Vermerk fehlt): nie doppelt
  for (const id of Object.keys(neu.gefunden)) if (!neu.taler[id]) neu.taler[id] = neu.gefunden[id];
  const st = Number(alt.stufe); neu.stufe = st === 2 || st === 3 ? st : 1;
  for (const k of Object.keys(alt)) if (!(k in neu) && /^[a-z0-9_]{1,20}$/.test(k)) neu[k] = alt[k]; // künftige Felder nicht wegwerfen
  S.sterne = neu;
  return neu;
}
function sterneS() { const T = S.sterne; return T && typeof T === "object" && T.kennen && T.gefunden && T.taler && T.echt && T.wege ? T : sterneMigrieren(); }
const ST_TALER = 2;

/* ---------- Projektion: stereografisch, dann SVG ----------
   Horizont-Ansicht: Blickrichtung az0, Mitte 40° hoch, Osten links beim Blick nach Süden – wie am echten Himmel.
   Karte: Norden oben, Osten links (so, wie man das Sternbild im Süden sieht). */
const ST_B = 360, ST_H = 300;
const ST_BLICK = { sued: 180, west: 270, nord: 0, ost: 90 };
const ST_BLICK_NAME = { sued: "Süden", west: "Westen", nord: "Norden", ost: "Osten" };
function stProjektor(l0, p0, R, cx, cy, spiegel) {
  return (l, p) => {
    const d = l - l0, cc = stSin(p0) * stSin(p) + stCos(p0) * stCos(p) * stCos(d);
    if (cc < -.2) return null;
    const k = 2 / (1 + cc);
    return { x: cx + (spiegel ? -1 : 1) * R * k * stCos(p) * stSin(d), y: cy - R * k * (stCos(p0) * stSin(p) - stSin(p0) * stCos(p) * stCos(d)) };
  };
}
/* Ansicht bauen: liefert pos(id) → {x,y} oder null */
function stAnsicht(v) {
  /* v.art "himmel": Blick in eine Himmelsrichtung, v.ids optional zum Einpassen; sonst Karte */
  if (v.art === "himmel") {
    // v.az0 / v.alt0 / v.R: frei gewählter Ausschnitt (stAnsichtFuer), sonst die vier Himmelsrichtungen
    const az00 = v.az0 ?? ST_BLICK[v.blick] ?? 180;
    let pr = stProjektor(az00, v.alt0 ?? 40, v.R ?? 166, ST_B / 2, 163, false);
    v = { ...v, az0: az00 };
    if (v.ids) { // auf bestimmte Sterne einpassen (Wegweiser): Mitte der Sterne, Maßstab so groß wie möglich, höchstens doppelt
      const P = v.ids.map(id => { const s = ST_STERNE[id]; return stHorizont(s.ra, s.de, v.lst); });
      let x = 0, y = 0; P.forEach(q => { x += stCos(q.az); y += stSin(q.az); });
      const az0 = stNorm(Math.atan2(y, x) / ST_RAD), alt0 = Math.max(18, P.reduce((a, q) => a + q.alt, 0) / P.length);
      const roh = stProjektor(az0, alt0, 1, 0, 0, false), Q = P.map(q => roh(q.az, q.alt)).filter(Boolean);
      const x0 = Math.min(...Q.map(p => p.x)), x1 = Math.max(...Q.map(p => p.x)), y0 = Math.min(...Q.map(p => p.y)), y1 = Math.max(...Q.map(p => p.y));
      const R = Math.min(330, (ST_B - 80) / Math.max(x1 - x0, 1e-3), (ST_H - 90) / Math.max(y1 - y0, 1e-3));
      pr = stProjektor(az0, alt0, R, ST_B / 2 - R * (x0 + x1) / 2, ST_H / 2 - 12 - R * (y0 + y1) / 2, false);
      v = { ...v, az0 };
    }
    const cache = {};
    const pos = id => { if (id in cache) return cache[id]; const s = ST_STERNE[id]; const h = stHorizont(s.ra, s.de, v.lst); const q = pr(h.az, h.alt); return (cache[id] = q && { ...q, alt: h.alt }); };
    return { ...v, pos, pr };
  }
  // Karte: auf die gewünschten Sterne einpassen
  const ids = v.ids, roh = stProjektor(v.ra0 * 15, v.de0, 1, 0, 0, true);
  const P = ids.map(id => roh(ST_STERNE[id].ra * 15, ST_STERNE[id].de)).filter(Boolean);
  const x0 = Math.min(...P.map(p => p.x)), x1 = Math.max(...P.map(p => p.x)), y0 = Math.min(...P.map(p => p.y)), y1 = Math.max(...P.map(p => p.y));
  const H = v.h || 260, rand = v.rand || 34, R = Math.min((ST_B - 2 * rand) / Math.max(x1 - x0, 1e-3), (H - 2 * rand) / Math.max(y1 - y0, 1e-3));
  const cx = ST_B / 2 - R * (x0 + x1) / 2, cy = H / 2 - R * (y0 + y1) / 2;
  const pr = stProjektor(v.ra0 * 15, v.de0, R, cx, cy, true);
  const pos = id => { const s = ST_STERNE[id]; const q = pr(s.ra * 15, s.de); return q && { ...q, alt: 90 }; };
  return { ...v, h: H, pos, pr };
}
/* Mitte einer Sternliste (für Karten) */
function stMitte(ids) {
  let x = 0, y = 0, z = 0;
  ids.forEach(id => { const s = ST_STERNE[id]; x += stCos(s.de) * stCos(s.ra * 15); y += stCos(s.de) * stSin(s.ra * 15); z += stSin(s.de); });
  return { ra0: stNorm(Math.atan2(y, x) / ST_RAD) / 15, de0: Math.atan2(z, Math.hypot(x, y)) / ST_RAD };
}
function stKarte(ids, extra = {}) { return stAnsicht({ art: "karte", ids, ...stMitte(ids), ...extra }); }

let ST_UID = 0;
const stR = mag => Math.max(.9, Math.min(4.6, 3.3 - .62 * mag));
const stF = n => Math.round(n * 10) / 10;
/* Bäume am Horizont (Spandauer Forst): schlichte Kiefern und Laubbäume als Silhouette */
function stWald(hor) {
  let h = "";
  const baum = (x, y, g, art) => art ? `<path d="M${stF(x)} ${stF(y)}l${stF(-5 * g)} 0 ${stF(5 * g)} ${stF(-16 * g)} ${stF(5 * g)} ${stF(16 * g)}Z"/><path d="M${stF(x)} ${stF(y - 7 * g)}l${stF(-4 * g)} 0 ${stF(4 * g)} ${stF(-13 * g)} ${stF(4 * g)} ${stF(13 * g)}Z"/>`
    : `<circle cx="${stF(x)}" cy="${stF(y - 9 * g)}" r="${stF(8 * g)}"/><circle cx="${stF(x + 6 * g)}" cy="${stF(y - 5 * g)}" r="${stF(6 * g)}"/><rect x="${stF(x - 1)}" y="${stF(y - 4 * g)}" width="2" height="${stF(5 * g)}"/>`;
  [.04, .11, .17, .3, .38, .62, .7, .81, .9, .97].forEach((f, i) => {
    const p = hor[Math.round(f * (hor.length - 1))]; if (!p) return;
    h += baum(p.x, p.y + 2, .7 + ((i * 37) % 5) / 10, i % 3 !== 1);
  });
  return `<g class="st-wald">${h}</g>`;
}
/* Das Bild: Grund, (Horizont), Sterne, Linien, Beschriftung, Lektions-Zeichen.
   o.linien: [ids] fest gezeichnet · o.neu: [ids] zeichnen sich jetzt (einmal) · o.namen: id → Sternnamen · o.titel: Sternbild-Namen anschreiben
   o.marken: Lektions-Zeichen [{art:"pfeil"|"ring"|"zug"|"kette", …, neu}] · o.ring: Such-Hilfe {x,y,r} */
function stSvg(A, o = {}) {
  const H = A.h || ST_H, ruhig = REDUCED(), uid = "st" + (++ST_UID);
  const alle = o.sterne || Object.keys(ST_STERNE);
  const sicht = id => { const q = A.pos(id); return q && q.alt > -1 && q.x > -20 && q.x < ST_B + 20 && q.y > -20 && q.y < H + 20 ? q : null; };
  let grund = `<rect class="st-grund" x="0" y="0" width="${ST_B}" height="${H}"/>`, boden = "", kompass = "", clip = "";
  if (A.art === "himmel") {
    const az0 = A.az0 ?? ST_BLICK[A.blick] ?? 180, hor = [];
    for (let d = -110; d <= 110; d += 4) { const q = A.pr(az0 + d, 0); if (q) hor.push(q); }
    const zug = hor.map((p, i) => `${i ? "L" : "M"}${stF(p.x)} ${stF(p.y)}`).join("");
    boden = `<path class="st-boden" d="${zug}L${ST_B + 60} ${H + 40}L-60 ${H + 40}Z"/>${stWald(hor.filter(p => p.x > 0 && p.x < ST_B))}`;
    clip = `<clipPath id="${uid}-h"><path d="${zug}L${ST_B + 60} -60L-60 -60Z"/></clipPath>`;
    for (const [n, a] of [["N", 0], ["NO", 45], ["O", 90], ["SO", 135], ["S", 180], ["SW", 225], ["W", 270], ["NW", 315]]) {
      const q = A.pr(a, 0); if (!q || q.x < 14 || q.x > ST_B - 14) continue;
      kompass += `<text class="st-kompass${n.length === 1 ? " st-haupt" : ""}" x="${stF(q.x)}" y="${stF(Math.min(H - 6, q.y + 17))}">${n}</text>`;
    }
    // Höhenlinie 45° (fein), damit „halbhoch“ und „hoch“ greifbar werden
    const ring = []; for (let d = -120; d <= 120; d += 6) { const q = A.pr(az0 + d, 45); if (q) ring.push(q); }
    grund += `<path class="st-netz" d="${ring.map((p, i) => `${i ? "L" : "M"}${stF(p.x)} ${stF(p.y)}`).join("")}"/>`;
  }
  // Staffel: je Kette .12 s später, höchstens .5 s – mit .7 s Zeichnen also ≤ 1,2 s insgesamt
  const vz = n => Math.min(n * .12, .5).toFixed(2);
  const linie = (b, neu, idx0) => b.linien.map((k, i) => {
    const pts = k.map(id => sicht(id)); if (pts.some(p => !p)) {
      // teilweise unter dem Horizont: nur sichtbare Stücke
      let segs = ""; for (let j = 1; j < k.length; j++) if (pts[j - 1] && pts[j]) segs += `<path pathLength="1" style="--st-v:${vz(idx0 + i)}s" d="M${stF(pts[j - 1].x)} ${stF(pts[j - 1].y)}L${stF(pts[j].x)} ${stF(pts[j].y)}"/>`;
      return segs;
    }
    return `<path pathLength="1" style="--st-v:${vz(idx0 + i)}s" d="${pts.map((p, j) => `${j ? "L" : "M"}${stF(p.x)} ${stF(p.y)}`).join("")}"/>`;
  }).join("");
  let lin = "";
  for (const id of o.linien || []) { const b = stBild(id); if (b) lin += `<g class="st-linien st-fest" data-b="${id}">${linie(b, false, 0)}</g>`; }
  for (const id of o.neu || []) { const b = stBild(id); if (b) lin += `<g class="st-linien${ruhig ? " st-fest" : " st-zeichnet"}" data-b="${id}">${linie(b, true, 0)}</g>`; }
  // Lektions-Zeichen
  let mk = "";
  for (const m of o.marken || []) {
    const cls = m.neu && !ruhig ? " st-zeichnet" : " st-fest";
    if (m.art === "ring") { m.ids.forEach(id => { const q = sicht(id); if (q) mk += `<circle class="st-ring${m.neu && !ruhig ? " st-erscheint" : ""}" cx="${stF(q.x)}" cy="${stF(q.y)}" r="${m.r || 11}"/>`; }); continue; }
    const pts = m.ids.map(sicht).filter(Boolean).map(p => ({ ...p })); if (pts.length < 2) continue;
    if (m.art === "pfeil") { const a = pts[pts.length - 2], e = pts[pts.length - 1], l = Math.hypot(e.x - a.x, e.y - a.y); if (l > 30) { e.x -= (e.x - a.x) / l * 14; e.y -= (e.y - a.y) / l * 14; } }
    let d = pts.map((p, j) => `${j ? "L" : "M"}${stF(p.x)} ${stF(p.y)}`).join("");
    if (m.art === "bogen" && pts.length >= 3) { // weiche Kurve durch die Punkte (Catmull-Rom → Bézier)
      d = `M${stF(pts[0].x)} ${stF(pts[0].y)}`;
      for (let j = 0; j < pts.length - 1; j++) { const a = pts[j - 1] || pts[j], b = pts[j], c = pts[j + 1], e = pts[j + 2] || c;
        d += `C${stF(b.x + (c.x - a.x) / 6)} ${stF(b.y + (c.y - a.y) / 6)} ${stF(c.x - (e.x - b.x) / 6)} ${stF(c.y - (e.y - b.y) / 6)} ${stF(c.x)} ${stF(c.y)}`; }
    }
    const kl = m.art === "zug" ? "st-zug" : "st-pfeil";
    mk += `<g class="${kl}${cls}"><path pathLength="1" style="--st-v:0s" d="${d}"${m.art === "zug" ? "" : ` marker-end="url(#${uid}-p)"`}/></g>`;
  }
  // Sterne (hellere zuletzt, damit sie oben liegen)
  let st = "";
  const reihe = alle.filter(id => id !== "m31").map(id => ST_STERNE[id]).sort((a, b) => b.mag - a.mag);
  for (const s of reihe) { const q = sicht(s.id); if (!q) continue; st += `<circle class="st-s" cx="${stF(q.x)}" cy="${stF(q.y)}" r="${stF(stR(s.mag) * (A.art === "karte" ? 1.3 : 1))}"/>`; }
  { const q = alle.includes("m31") && sicht("m31"); if (q) st += `<ellipse class="st-nebel" cx="${stF(q.x)}" cy="${stF(q.y)}" rx="4.6" ry="1.8" transform="rotate(-38 ${stF(q.x)} ${stF(q.y)})"/>`; }
  // Beschriftung: erst die Sternbild-Namen, dann Sternnamen – je an der ersten freien Stelle (rechts, links, oben, unten), sonst weg
  let tx = "";
  const gross = Number(S.size) >= 3, zb = gross ? 10.4 : 9.2, zs = gross ? 7.6 : 6.6; // geschätzte Breite je Zeichen (Sternbild, Stern)
  const boxen = [], frei = (x0, y0, w, h) => x0 >= 2 && x0 + w <= ST_B - 2 && y0 >= 2 && y0 + h <= H - 2 && !boxen.some(b => x0 < b[0] + b[2] && b[0] < x0 + w && y0 < b[1] + b[3] && b[1] < y0 + h);
  for (const id of o.titel || []) { const b = stBild(id); if (!b) continue;
    const pts = [...new Set(b.linien.flat())].map(sicht).filter(Boolean); if (!pts.length) continue;
    const w = b.de.length * zb, x = Math.max(w / 2 + 4, Math.min(ST_B - w / 2 - 4, pts.reduce((a, p) => a + p.x, 0) / pts.length));
    let y = Math.min(...pts.map(p => p.y)) - 12; if (y < 18) y = Math.max(...pts.map(p => p.y)) + 24;
    boxen.push([x - w / 2, y - 15, w, 19]);
    tx += `<text class="st-bname${ruhig ? "" : " st-erscheint"}" x="${stF(x)}" y="${stF(y)}" text-anchor="middle">${esc(b.de)}</text>`; }
  // leise Namen (Himmel, Schalter „Namen zeigen“): klein und grau, nur wo Platz ist, nie angeschnitten, nie über einem Stern
  if ((o.leise || []).length) for (const id of alle) { if (id === "m31") continue; const s = ST_STERNE[id], q = s.mag < 4.2 && sicht(id); if (q) boxen.push([q.x - 3.5, q.y - 3.5, 7, 7]); }
  for (const id of o.leise || []) { const b = stBild(id); if (!b || (o.titel || []).includes(id)) continue;
    const pts = [...new Set(b.linien.flat())].map(sicht).filter(q => q && q.x > 0 && q.x < ST_B && q.y > 0 && q.y < H); if (pts.length < 2) continue;
    const w = b.de.length * zb * .84, h = 15, mx = pts.reduce((a, p) => a + p.x, 0) / pts.length, my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const x0 = Math.max(4, Math.min(ST_B - w - 4, mx - w / 2));
    const lage = [my - 7, my + 6, my - 20, Math.min(...pts.map(p => p.y)) - 18, Math.max(...pts.map(p => p.y)) + 6].find(y0 => frei(x0, y0, w, h)); if (lage == null) continue;
    boxen.push([x0, lage, w, h]);
    tx += `<text class="st-bname st-leise" x="${stF(x0 + w / 2)}" y="${stF(lage + 12)}" text-anchor="middle">${esc(b.de)}</text>`; }
  // Sterne selbst als kleine Hindernisse, damit kein Name über einem Stern liegt
  const sternBox = [];
  for (const id of o.namen || []) { const b = stBild(id); if (b) stSterneVon(b).forEach(sid => { const q = sicht(sid); if (q) sternBox.push([q.x - 3, q.y - 3, 6, 6]); }); }
  boxen.push(...sternBox);
  for (const id of o.namen || []) { const b = stBild(id); if (!b) continue;
    for (const sid of stSterneVon(b)) { const s = ST_STERNE[sid], q = sicht(sid); if (!q || !s.name || s.mag > (o.alleNamen ? 3.6 : 2.6) && sid !== "polaris" && sid !== "m31" && sid !== "alcyone") continue;
      const w = s.name.length * zs + 2, h = gross ? 14 : 12;
      const lagen = [[q.x + 6, q.y - 6, "start"], [q.x - 6 - w, q.y - 6, "end"], [q.x - w / 2, q.y - 19, "middle"], [q.x - w / 2, q.y + 7, "middle"]];
      const l = lagen.find(([x0, y0]) => frei(x0, y0, w, h)); if (!l) continue;
      boxen.push([l[0], l[1], w, h]);
      const tx0 = l[2] === "start" ? l[0] : l[2] === "end" ? l[0] + w : l[0] + w / 2;
      tx += `<text class="st-sname" x="${stF(tx0)}" y="${stF(l[1] + (gross ? 11 : 9.5))}" text-anchor="${l[2]}">${esc(s.name)}</text>`; } }
  if (o.ring) mk += `<circle class="st-such" cx="${stF(o.ring.x)}" cy="${stF(o.ring.y)}" r="${stF(o.ring.r)}"/>`;
  const defs = `<defs>${clip}<marker id="${uid}-p" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="st-spitze" d="M0 1L9 5L0 9Z"/></marker></defs>`;
  const himmel = `<g${clip ? ` clip-path="url(#${uid}-h)"` : ""}>${lin}${mk}${st}${tx}</g>`;
  return `<svg class="st-svg st-${A.art}" viewBox="0 0 ${ST_B} ${H}" role="img" aria-label="${esc(o.label || "Sternhimmel")}"${o.act ? ` ${o.act} data-fb="still"` : ""}>${defs}${grund}${himmel}${boden}${kompass}</svg>`;
}

/* Treffer: welches Sternbild liegt dem Fingerpunkt am nächsten (Sterne und Linien, Abstand in Bild-Einheiten) */
function stTreffer(A, ids, x, y) {
  const H = A.h || ST_H, ab = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l)) : 0; return Math.hypot(px - a.x - t * dx, py - a.y - t * dy); };
  let best = null, bd = 1e9;
  for (const id of ids) { const b = stBild(id); if (!b) continue;
    for (const k of b.linien) for (let j = 0; j < k.length; j++) {
      const p = A.pos(k[j]); if (!p || p.alt < 0 || p.y > H) continue;
      let d = Math.hypot(x - p.x, y - p.y); const q = j ? A.pos(k[j - 1]) : null;
      if (q && q.alt >= 0) d = Math.min(d, ab(x, y, q, p) + 3);
      if (d < bd) { bd = d; best = id; }
    } }
  return bd <= 30 ? { id: best, d: bd } : { id: null, d: bd, naechst: best };
}
/* Fingerpunkt → Bild-Koordinaten */
function stPunkt(svg, ev) {
  if (!svg || !ev || ev.clientX == null) return null;
  const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  return { x: (ev.clientX - r.left) / r.width * vb.width, y: (ev.clientY - r.top) / r.height * vb.height };
}

/* ---------- Was ist heute (bzw. in der gewählten Jahreszeit) zu sehen? ---------- */
function stLage(saison = "heute") {
  // „Heute Abend“: sobald es dunkel ist. Die Jahreszeiten-Knöpfe zeigen den typischen Abendhimmel: frühestens 20 Uhr
  // (sonst stünde unter „Winter“ um 18 Uhr noch kein Orion am Himmel)
  const tag = saison === "heute" ? heute() : stSaisonTag(saison), A = stAbend(tag, saison === "heute" ? 0 : 20);
  const sicht = {}; ST_BILDER.forEach(b => { sicht[b.id] = stSicht(b, A.lst); });
  return { ...A, saison, sicht, ids: ST_BILDER.filter(b => sicht[b.id].sichtbar).map(b => b.id) };
}
/* In welcher Blickrichtung steht ein Sternbild am besten im Bild? */
function stBlickFuer(si) { if (si.alt >= 72) return "sued"; const a = stNorm(si.az); return a >= 315 || a < 45 ? "nord" : a < 135 ? "ost" : a < 225 ? "sued" : "west"; }
/* Liegt ein Sternbild in einer Ansicht wirklich im Bild? (≥ 3 Linien-Sterne im Rahmen) */
function stImBild(A, id) {
  const b = stBild(id); let n = 0;
  for (const sid of new Set(b.linien.flat())) { const q = A.pos(sid); if (q && q.alt > 2 && q.x > 8 && q.x < ST_B - 8 && q.y > 8 && q.y < (A.h || ST_H) - 8) n++; }
  return n >= 3;
}
/* Steht ein Sternbild in einer Ansicht GANZ im Bild? Alle Linien-Sterne über dem Horizont (über den Bäumen), mit Rand,
   oben Platz für den Namen (der Name steht über dem obersten Stern, also nie angeschnitten). */
function stGanz(A, id) {
  const b = stBild(id), H = A.h || ST_H, minAlt = b.tief ? 2 : 5;
  for (const sid of new Set(b.linien.flat())) { const q = A.pos(sid); if (!q || q.alt < minAlt || q.x < 14 || q.x > ST_B - 14 || q.y < 34 || q.y > H - 14) return false; }
  return b.de.length * 10.4 + 8 <= ST_B;
}
/* Ausschnitt, in dem ein Sternbild ganz zu sehen ist. raten = Suchspiel: nur die acht Himmelsrichtungen (das Ziel steht
   also nicht verräterisch in der Mitte); sonst genau auf die Mitte des Sternbilds. Maßstab erst normal, dann etwas weiter. */
function stAnsichtFuer(L, id, raten) {
  const b = stBild(id), P = [...new Set(b.linien.flat())].map(sid => stHorizont(ST_STERNE[sid].ra, ST_STERNE[sid].de, L.lst));
  let x = 0, y = 0, z = 0; P.forEach(q => { x += stCos(q.alt) * stCos(q.az); y += stCos(q.alt) * stSin(q.az); z += stSin(q.alt); });
  const az = stNorm(Math.atan2(y, x) / ST_RAD), alt = Math.atan2(z, Math.hypot(x, y)) / ST_RAD;
  const dAz = a => Math.abs(((a - az + 540) % 360) - 180);
  const azs = raten ? [0, 45, 90, 135, 180, 225, 270, 315].sort((a, c) => dAz(a) - dAz(c)).slice(0, 3) : [az];
  const alts = [40, 52, 64, 28].sort((a, c) => Math.abs(a - (alt - 6)) - Math.abs(c - (alt - 6)));
  for (const R of [166, 146, 128, 112]) for (const az0 of azs) for (const alt0 of alts) {
    const v = { az0: Math.round(az0 * 10) / 10, alt0, R }, A = stAnsicht({ art: "himmel", ...v, lst: L.lst });
    if (stGanz(A, id)) return { A, v };
  }
  // Notlösung: genau einpassen (wie die Wegweiser)
  const v = { ids: [...new Set(b.linien.flat())] };
  return { A: stAnsicht({ art: "himmel", ...v, lst: L.lst }), v };
}
/* gespeicherten Ausschnitt (v) wieder aufbauen */
const stAusschnitt = (v, L) => stAnsicht({ art: "himmel", ...(v || { blick: "sued" }), lst: L.lst });
const stBlickText = (az0, alt0) => `${ST_RICHT[Math.round(stNorm(az0) / 45) % 8]}${alt0 >= 58 ? ", weit nach oben" : ""}`;

/* Für „Heute Abend“: 2–3 Sternbilder, eins Richtung Norden, sonst die höchsten Richtung Süden; Wintersechseck & Co. zuerst */
function stHeuteAuswahl(L) {
  const s = L.sicht, frei = L.ids.slice();
  const sued = frei.filter(id => !stBild(id).zp && s[id].az > 80 && s[id].az < 280).sort((a, b) => s[b].alt - s[a].alt);
  const rest = frei.filter(id => !stBild(id).zp && !sued.includes(id)).sort((a, b) => s[b].alt - s[a].alt);
  const nord = ["wagen", "kassiopeia", "kbaer"].filter(id => frei.includes(id)).sort((a, b) => s[b].alt - s[a].alt);
  // Orion hat Vorrang, wenn er da ist – er ist der beste Einstieg
  const vorn = sued.includes("orion") ? ["orion", ...sued.filter(x => x !== "orion")] : sued;
  const wahl = vorn.concat(rest).slice(0, 2);
  if (nord.length) wahl.push(nord.find(id => id === "wagen" && s.wagen.alt >= 18) || nord[0]);
  return wahl.slice(0, 3);
}
function stMondText(ms) {
  const m = stMond(ms), p = Math.round(m.k * 100);
  if (m.k < .1) return "Neumond-Zeit: Der Mond stört heute nicht. Gut für schwache Sterne wie die Plejaden.";
  if (m.k > .9) return `Fast Vollmond (${p} %): Der Himmel ist hell. Nimm dir heute die hellen Sterne vor.`;
  return m.zu ? `Der Mond nimmt zu (${p} % beleuchtet). Helle Sterne siehst du trotzdem gut.` : `Der Mond nimmt ab (${p} % beleuchtet) und kommt erst nach Sonnenuntergang hoch. Früh am Abend ist es dunkler.`;
}
/* kleines Mond-Symbol: beleuchteter Teil als Fläche (zunehmend rechts hell) */
function stMondBild(ms, gr = 34) {
  const m = stMond(ms), r = 14, c = 16, k = m.k, w = Math.abs(1 - 2 * k) * r, rechts = m.zu;
  const sweepAussen = rechts ? 1 : 0, sweepInnen = k > .5 ? (rechts ? 1 : 0) : (rechts ? 0 : 1);
  const hell = k < .02 ? "" : k > .98 ? `<circle class="st-mond-hell" cx="${c}" cy="${c}" r="${r}"/>` : `<path class="st-mond-hell" d="M${c} ${c - r}A${r} ${r} 0 0 ${sweepAussen} ${c} ${c + r}A${stF(w)} ${r} 0 0 ${sweepInnen} ${c} ${c - r}Z"/>`;
  return `<svg class="st-mond" viewBox="0 0 32 32" width="${gr}" height="${gr}" aria-hidden="true"><circle class="st-mond-dunkel" cx="${c}" cy="${c}" r="${r}"/>${hell}</svg>`;
}

/* ---------- Bilder: Hühnchen mit Fernrohr, kleine Sternbild-Glyphen ---------- */
const ST_FERNROHR = `<svg class="st-fernrohr" viewBox="0 0 80 100" aria-hidden="true">
  <path class="st-fr-bein" d="M40 42 25 99M40 42v57M40 42l16 56" stroke-width="3.4" stroke-linecap="round" fill="none"/>
  <g transform="rotate(-35 40 40)"><rect class="st-fr-rohr" x="15" y="34" width="50" height="12" rx="3"/><rect class="st-fr-ring" x="58" y="31.5" width="12" height="17" rx="3"/>
  <rect class="st-fr-ring" x="9" y="36.5" width="7" height="7" rx="1.6"/><rect class="st-fr-band" x="34" y="34" width="4.5" height="12"/></g>
  <circle class="st-fr-knopf" cx="40" cy="41" r="3.6"/></svg>`;
function stHuhnBild() {
  const huhn = S.huhn && typeof huhnSVG === "function" ? `<span class="st-huhn-figur">${huhnSVG({ gr: 72 })}</span>` : "";
  const sterne = [[22, 58, 1.1], [64, 20, 1.5], [98, 46, .9], [128, 14, 1.2], [168, 34, 1.6], [196, 12, .9], [214, 62, 1], [344, 60, 1.3], [352, 12, .9], [150, 70, .8], [190, 88, .8]];
  const w = [[236, 18], [256, 40], [279, 26], [301, 44], [324, 22]];
  return `<div class="st-kopf-bild" aria-hidden="true"><svg class="st-kopf-himmel" viewBox="0 0 360 128" preserveAspectRatio="xMidYMid slice">
    <rect class="st-grund" width="360" height="128"/>
    <g class="st-s">${sterne.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
    <path class="st-mini-linie" d="${w.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")}"/>
    <g class="st-s">${w.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${[2.4, 2.6, 2.3, 2.1, 1.8][i]}"/>`).join("")}</g>
    <path class="st-boden" d="M0 112Q90 102 180 110T360 106V128H0Z"/></svg>
    <span class="st-kopf-mond">${stMondBild(stUtc(heute(), 21), 30)}</span>${huhn}${ST_FERNROHR}</div>`;
}
/* kleine Glyphe fürs Sternenheft: Linien in einer Mini-Karte */
function stGlyphe(id, gr = 64) {
  const b = stBild(id), ids = [...new Set(b.linien.flat())], A = stKarte(ids, { h: ST_B, rand: 40 });
  const sc = 100 / ST_B; let d = "", c = "";
  for (const k of b.linien) { const p = k.map(A.pos); if (p.some(x => !x)) continue; d += p.map((q, j) => `${j ? "L" : "M"}${stF(q.x * sc)} ${stF(q.y * sc)}`).join(""); }
  for (const sid of ids) { const q = A.pos(sid); if (q) c += `<circle cx="${stF(q.x * sc)}" cy="${stF(q.y * sc)}" r="${stF(Math.max(2, stR(ST_STERNE[sid].mag) * 1.1))}"/>`; }
  return `<svg class="st-glyphe" viewBox="0 0 100 100" width="${gr}" height="${gr}" aria-hidden="true"><path class="st-g-linie" d="${d}"/><g class="st-g-stern">${c}</g></svg>`;
}

/* ---------- Hühnchen sagt ---------- */
const ST_HUHN_JA = [
  "Gefunden! Ich hätte ja zuerst nach dem Mond gesucht.",
  "Richtig. Ich hab durchs Fernrohr geguckt und genickt.",
  "Sauber! Die alten Griechen wären stolz. Ich bin’s auch.",
  "Na bitte. Und das ganz ohne Planetarium.",
  "Treffer! Ich trag’s ins Heft ein. Mit dem Schnabel.",
  "Genau der. Ich hab’s von Anfang an gewusst. Fast.",
  "Du kennst dich ja aus da oben. Ich bleib lieber auf dem Sockel."
];
const ST_HUHN_NEIN = ["Knapp daneben.", "Fast!", "Nicht ganz, aber schöne Gegend.", "Hm, da war ich auch zuerst."];
const ST_HUHN_WEG = [
  "Siehste, so einfach findet man sich zurecht.",
  "Das merk ich mir. Ich hab ein Gedächtnis wie ein Elefant. Ein kleiner.",
  "Jetzt brauchst du kein Navi mehr. Nur noch einen klaren Himmel.",
  "Ich hab mitgezählt. Stimmt alles."
];

/* ---------- Wegweiser: geführte Mini-Lektionen ----------
   ansicht: "nord" = heutiger Himmel Richtung Norden, sonst Karte über die genannten Sterne. monate: wann die Lektion am Himmel passt. */
const ST_WEGE = [
  { id: "polarstern", titel: "Vom Wagen zum Polarstern", kurz: "Der wichtigste Trick überhaupt", ansicht: "nord", monate: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    schritte: [
      { text: "Such zuerst den Großen Wagen: sieben helle Sterne, ein Kasten mit gebogener Deichsel. So steht er heute Abend.", linien: ["wagen"] },
      { text: "Die beiden hinteren Kastensterne heißen Merak und Dubhe. Das ist die Hinterachse.", marken: [{ art: "ring", ids: ["merak", "dubhe"] }, { art: "zug", ids: ["merak", "dubhe"] }] },
      { text: "Verlängere die Hinterachse über Dubhe hinaus, ungefähr fünfmal so weit.", marken: [{ art: "pfeil", ids: ["dubhe", "polaris"] }] },
      { text: "Da steht er: der Polarstern, nicht besonders hell, aber er zeigt immer nach Norden. Er ist die Deichselspitze des Kleinen Wagens.", marken: [{ art: "ring", ids: ["polaris"], r: 13 }], linien: ["kbaer"] }
    ], bilder: ["wagen", "kbaer"] },
  { id: "kassiopeia", titel: "Kassiopeia, das W gegenüber", kurz: "Wenn der Wagen tief steht", ansicht: "nord", monate: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    schritte: [
      { text: "Fang beim Polarstern an. Er steht genau im Norden, gut halbhoch.", marken: [{ art: "ring", ids: ["polaris"], r: 13 }] },
      { text: "Der Große Wagen und Kassiopeia sitzen sich gegenüber wie zwei Kinder auf einer Wippe. Der Polarstern ist die Mitte.", linien: ["wagen"] },
      { text: "Geh vom Wagen durch den Polarstern hindurch und ungefähr genauso weit weiter.", marken: [{ art: "pfeil", ids: ["megrez", "polaris", "gamcas"] }] },
      { text: "Dort steht ein großes W aus fünf Sternen: Kassiopeia. Manchmal steht es auf dem Kopf und ist dann ein M.", linien: ["kassiopeia"] }
    ], bilder: ["kassiopeia"] },
  { id: "orion", titel: "Orions Gürtel zeigt den Weg", kurz: "Zu Sirius, Aldebaran und den Plejaden", ansicht: ["sirius", "alcyone", "betei", "rigel", "aldebaran"], monate: [12, 1, 2, 3],
    schritte: [
      { text: "Im Süden steht Orion: vier helle Sterne wie ein großer Rahmen, in der Mitte drei Sterne in einer Reihe.", linien: ["orion"] },
      { text: "Die drei sind sein Gürtel: Alnitak, Alnilam und Mintaka.", marken: [{ art: "ring", ids: ["alnitak", "alnilam", "mintaka"], r: 8 }] },
      { text: "Verlängere den Gürtel nach links unten. Du landest beim hellsten Stern am Himmel: Sirius im Großen Hund.", marken: [{ art: "pfeil", ids: ["mintaka", "alnitak", "sirius"] }], linien: ["ghund"] },
      { text: "Und nach rechts oben: erst der rötliche Aldebaran im Stier, dann ein kleines, nebliges Sternhäufchen, die Plejaden.", marken: [{ art: "pfeil", ids: ["alnitak", "mintaka", "aldebaran", "alcyone"] }], linien: ["stier"] }
    ], bilder: ["orion", "ghund", "stier"] },
  { id: "sechseck", titel: "Das Wintersechseck", kurz: "Sechs helle Sterne rund um Orion", ansicht: ["sirius", "procyon", "pollux", "capella", "aldebaran", "rigel"], monate: [1, 2, 3],
    schritte: [
      { text: "Beginn unten rechts bei Rigel, Orions hellem Fuß.", linien: ["orion"], marken: [{ art: "ring", ids: ["rigel"] }] },
      { text: "Weiter nach links unten zu Sirius und hinauf zu Prokyon im Kleinen Hund.", marken: [{ art: "zug", ids: ["rigel", "sirius", "procyon"] }, { art: "ring", ids: ["sirius", "procyon"] }] },
      { text: "Dann hoch zu Pollux in den Zwillingen und weiter zur hellen Kapella im Fuhrmann, fast über dir.", marken: [{ art: "zug", ids: ["procyon", "pollux", "capella"] }, { art: "ring", ids: ["pollux", "capella"] }] },
      { text: "Über Aldebaran im Stier zurück zu Rigel. Fertig ist das Sechseck, und Beteigeuze leuchtet fast in der Mitte.", marken: [{ art: "zug", ids: ["capella", "aldebaran", "rigel"] }, { art: "ring", ids: ["aldebaran", "betei"] }] }
    ], bilder: ["orion", "ghund", "zwillinge", "fuhrmann", "stier"] },
  { id: "arktur", titel: "Im Bogen zu Arktur und Spica", kurz: "Der Frühlingstrick mit der Deichsel", ansicht: ["dubhe", "alkaid", "arcturus", "spica"], monate: [4, 5, 6],
    schritte: [
      { text: "Im Frühling steht der Große Wagen abends hoch über dir.", linien: ["wagen"] },
      { text: "Folge dem Bogen seiner Deichsel und lass ihn einfach weiterlaufen.", marken: [{ art: "bogen", ids: ["alioth", "mizar", "alkaid", "arcturus"] }] },
      { text: "Du kommst zu einem sehr hellen, orangen Stern: Arktur im Bärenhüter.", marken: [{ art: "ring", ids: ["arcturus"], r: 13 }], linien: ["baerenhueter"] },
      { text: "Noch einmal so weit im gleichen Schwung, dann bist du bei Spica in der Jungfrau. Auf Englisch reimt sich das: „Arc to Arcturus, speed on to Spica.“", marken: [{ art: "bogen", ids: ["alkaid", "arcturus", "spica"] }, { art: "ring", ids: ["spica"] }], linien: ["jungfrau"] }
    ], bilder: ["baerenhueter", "jungfrau"] },
  { id: "dreieck", titel: "Das Sommerdreieck", kurz: "Drei helle Sterne, drei Sternbilder", ansicht: ["vega", "deneb", "altair", "albireo"], monate: [6, 7, 8, 9, 10],
    schritte: [
      { text: "Schau im Sommer abends fast nach oben: Der hellste Stern dort ist Wega in der Leier.", marken: [{ art: "ring", ids: ["vega"], r: 13 }], linien: ["leier"] },
      { text: "Links von ihr steht Deneb, der Schwanz des Schwans.", marken: [{ art: "ring", ids: ["deneb"], r: 12 }], linien: ["schwan"] },
      { text: "Weiter unten Atair, mit je einem schwächeren Nachbarn daneben: der Adler.", marken: [{ art: "ring", ids: ["altair"], r: 12 }], linien: ["adler"] },
      { text: "Verbinde die drei: Das ist das Sommerdreieck. Durch seine Mitte zieht die Milchstraße.", marken: [{ art: "zug", ids: ["vega", "deneb", "altair", "vega"] }] }
    ], bilder: ["leier", "schwan", "adler"] },
  { id: "andromeda", titel: "Vom Herbstviereck zum Andromedanebel", kurz: "Das fernste, was man ohne Fernglas sieht", ansicht: ["markab", "algenib", "scheat", "almach", "m31"], monate: [9, 10, 11, 12, 1],
    schritte: [
      { text: "Hoch im Süden steht ein riesiges, fast leeres Viereck aus vier Sternen: das Herbstviereck des Pegasus.", marken: [{ art: "zug", ids: ["markab", "scheat", "alpheratz", "algenib", "markab"] }] },
      { text: "Von seiner linken oberen Ecke, Alpheratz, läuft eine Sternkette nach links: Andromeda.", marken: [{ art: "ring", ids: ["alpheratz"] }, { art: "zug", ids: ["alpheratz", "deland", "mirach", "almach"] }] },
      { text: "Geh vom zweiten Kettenstern Mirach zwei kleine Schritte nach oben.", marken: [{ art: "pfeil", ids: ["mirach", "muand", "nuand"] }] },
      { text: "Gleich daneben: ein zartes Nebelfleckchen. Das ist eine ganze Galaxie, 2,5 Millionen Lichtjahre weit weg. In Spandau brauchst du dafür einen dunklen Abend ohne Mond.", marken: [{ art: "ring", ids: ["m31"], r: 10 }], linien: ["pegasus"] }
    ], bilder: ["pegasus"] }
];
const stWeg = id => ST_WEGE.find(w => w.id === id) || null;

/* ---------- Ansichten ---------- */
/* ST.fokus: im Himmel ein Ausschnitt genau um dieses Sternbild (wenn es in der gewählten Richtung nicht ganz im Bild stünde) */
let ST = { saison: "heute", blick: "sued", wahl: "", fokus: "", finde: null, weg: null };
const stHeft = () => { const T = sterneS(); return { gef: ST_BILDER.filter(b => T.gefunden[b.id]).length, alle: ST_BILDER.length }; };
const ST_MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/* Gilt der Vermerk „am echten Himmel gesehen“? Nur solange sein Eintrag noch steht (alte Vermerke ohne Eintrag gelten weiter). */
function stEchtVon(id) {
  const T = sterneS(), e = T.echt[id]; if (!e) return null;
  return !e.e || (S.eintraege || []).some(x => x.id === e.e) ? e : null;
}
const stEchtZahl = () => ST_BILDER.filter(b => stEchtVon(b.id)).length;
/* Fußzeile: Abendzeit dieses Monats, dazu das andere Ende des Jahres */
function stAbendFuss(L) {
  const m = Number(L.tag.slice(5, 7)), j = L.tag.slice(0, 4), sommer = m >= 4 && m <= 8;
  const anders = sommer ? `im Winter schon gegen ${stUhr(stAbendZeit(`${j}-12-15`))}` : `im Hochsommer erst gegen ${stUhr(stAbendZeit(`${j}-06-21`))}`;
  return `Abends heißt hier: wenn es richtig dunkel ist. Jetzt im ${ST_MONATE[m - 1]} ab etwa ${stUhr(L.std)}, ${anders}.`;
}

function sterneInhalt() {
  const T = sterneS(), L = stLage("heute"), wahl = stHeuteAuswahl(L), h = stHeft(), spaet = L.std >= 21, echt = stEchtZahl();
  const zeile = id => { const b = stBild(id), si = L.sicht[id];
    return `<button class="liste-zeile st-heute-zeile" data-act="st-zeig" data-b="${id}" data-blick="${stBlickFuer(si)}" aria-label="${esc(`${b.de}: ${stWo(si)}`)}">${stGlyphe(id, 46)}<span class="text"><span class="titel">${esc(b.de)}</span><br><span class="unter">${esc(stWo(si))}</span></span>${ic("pfeil", "pfeil")}</button>`; };
  return `${stHuhnBild()}
    <p class="st-intro">${S.huhn ? "Hühnchen hält das Fernrohr, du suchst. " : ""}Sternbilder erkennen, sich am Himmel zurechtfinden und ein bisschen Sagen hören. Alles aus Spandau gerechnet.</p>
    <section class="bogen st-heute">
      <div class="st-heute-kopf"><div><p class="c-kicker">Heute Abend am Himmel</p><h3>Ab etwa ${stUhr(L.std)}</h3></div>${stMondBild(L.ms, 38)}</div>
      <div class="liste st-heute-liste">${wahl.map(zeile).join("")}</div>
      <p class="st-tipp">${ic("info")}<span>Augen 10 Minuten an die Dunkelheit gewöhnen, das Handy dabei möglichst wenig anschauen.${spaet ? ` Richtig dunkel ist es heute erst gegen ${stUhr(L.std)}.` : ""}</span></p>
      <p class="st-mondtext klein">${esc(stMondText(L.ms))}</p>
    </section>
    <div class="st-kacheln">
      <button class="kachel st-kachel" data-act="st-himmel">${stIcon("himmel")}<span class="titel">Himmel</span><span class="unter">Antippen, was du siehst</span></button>
      <button class="kachel st-kachel" data-act="st-finde">${stIcon("finde")}<span class="titel">Finde …</span><span class="unter">Das kleine Suchspiel</span></button>
      <button class="kachel st-kachel" data-act="st-wege">${stIcon("weg")}<span class="titel">Wegweiser</span><span class="unter">Tricks zum Zurechtfinden</span></button>
      <button class="kachel st-kachel" data-act="st-heft">${stIcon("heft")}<span class="titel">Sternenheft</span><span class="unter">${h.gef} von ${h.alle} gefunden</span></button>
    </div>
    <p class="klein st-fuss">${esc(stAbendFuss(L))}${echt ? ` Am echten Himmel gesehen: ${echt}.` : ""}</p>${typeof iniVerweisHTML === "function" && typeof iniListe === "function" && iniListe().some(y => y.id === "ini-planetarium") ? iniVerweisHTML("Lust auf eine Planetarium-Show?", "ini-planetarium") : ""}`;
}
function stIcon(art) {
  const p = {
    himmel: `<circle class="st-i-grund" cx="24" cy="24" r="20"/><path class="st-i-linie" d="M13 30 20 17 30 22 36 12"/><g class="st-i-stern"><circle cx="13" cy="30" r="2.6"/><circle cx="20" cy="17" r="2.2"/><circle cx="30" cy="22" r="2.4"/><circle cx="36" cy="12" r="1.8"/><circle cx="33" cy="34" r="1.4"/></g>`,
    finde: `<circle class="st-i-grund" cx="24" cy="24" r="20"/><g class="st-i-stern"><circle cx="15" cy="16" r="1.8"/><circle cx="34" cy="14" r="1.5"/><circle cx="22" cy="21" r="2.4"/></g><circle class="st-i-lupe" cx="22" cy="21" r="8" stroke-width="3.2" fill="none"/><path class="st-i-lupe" d="M28 27l8 8" stroke-width="4.4" stroke-linecap="round"/>`,
    weg: `<circle class="st-i-grund" cx="24" cy="24" r="20"/><g class="st-i-stern"><circle cx="12" cy="33" r="2.2"/><circle cx="19" cy="27" r="2.2"/></g><path class="st-i-pfeil" d="M19 27 33 15" stroke-width="2.4" stroke-dasharray="3 3" fill="none"/><path class="st-i-spitze" d="M35 13l-7 1.6 4.4 4.4Z"/><circle class="st-i-polar" cx="36" cy="12" r="3"/>`,
    heft: `<rect class="st-i-heft" x="10" y="8" width="28" height="33" rx="3"/><path class="st-i-heft2" d="M10 8h5v33h-5z"/><path class="st-i-stern1" d="M27 15l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6Z"/><path class="st-i-zeile" d="M19 32h14M19 36h10" stroke-width="1.8"/>`
  }[art];
  return `<svg class="icon st-icon" viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
}
function sterneSheet() { sheet({ titel: "Stern\u00adbilder lernen", id: "sterne", inhalt: sterneInhalt() }); } // weiches Trennzeichen: passt bei Schrift 3 in den Kopf

/* Auswahl-Leisten */
function stSaisonChips(act) {
  return `<div class="chips st-chips" role="group" aria-label="Wann">${Object.entries(ST_SAISON).map(([k, n]) => `<button class="chip" data-act="${act}" data-saison="${k}" aria-pressed="${ST.saison === k}">${esc(n)}</button>`).join("")}</div>`;
}
function stBlickChips(act) {
  return `<div class="st-blicke" role="group" aria-label="Blickrichtung">${["nord", "ost", "sued", "west"].map(k => `<button class="chip st-blick" data-act="${act}" data-blick="${k}" aria-pressed="${ST.blick === k}">${ST_BLICK_NAME[k]}</button>`).join("")}</div>`;
}
const stZeitText = L => L.saison === "heute" ? `Heute, ${stUhr(L.std)}` : `${ST_SAISON[L.saison]} (15. ${["", "Januar", "", "", "April", "", "", "Juli", "", "", "Oktober"][Number(L.tag.slice(5, 7))]}), ${stUhr(L.std)}`;

/* ---------- Himmel ---------- */
function stHimmelAnsicht(L) {
  if (ST.fokus && L.ids.includes(ST.fokus)) return stAnsichtFuer(L, ST.fokus).A;
  return stAnsicht({ art: "himmel", blick: ST.blick, lst: L.lst });
}
/* Sternbild wählen (Chip, Tipp ins Bild, „Heute am Himmel zeigen“): steht es im aktuellen Ausschnitt nicht ganz da,
   wird der Ausschnitt um das Sternbild gelegt – dann ist es vollständig zu sehen und der Name nicht angeschnitten. */
function stWaehle(id, L) {
  L = L || stLage(ST.saison); ST.wahl = id || "";
  if (!id || !L.ids.includes(id)) { ST.fokus = ""; return; }
  if (!stGanz(stHimmelAnsicht(L), id)) { ST.fokus = id; ST.blick = stBlickFuer(L.sicht[id]); }
}
const stNamenAn = () => !sterneS().namen_aus;
function stHimmelInhalt() {
  const L = stLage(ST.saison), A = stHimmelAnsicht(L);
  const da = L.ids.filter(id => stImBild(A, id)), w = ST.wahl && da.includes(ST.wahl) ? ST.wahl : "";
  const svg = stSvg(A, { neu: w ? [w] : [], namen: w ? [w] : [], titel: w ? [w] : [], leise: stNamenAn() ? da : [], act: `data-act="st-tipp"`, label: `Sternhimmel Richtung ${stBlickText(A.az0, A.alt0 ?? 40)}` });
  let info = "";
  if (w) { const b = stBild(w);
    info = `<div class="st-info${REDUCED() ? "" : " st-spaeter"}" aria-live="polite"><h3>${esc(b.de)} <span class="st-zusatz">${esc(b.zusatz || "")}</span></h3>
      ${stNamenZeile(b)}
      <p class="st-wo">${ic("karte")}<span>${esc(stWo(L.sicht[w]))}</span></p>
      <p class="st-sage">${esc(b.sage)}</p>
      <button class="knopf zweit voll" data-act="st-bild" data-b="${w}">Mehr über ${esc(b.akk)}</button></div>`;
  } else info = `<p class="st-hinweis">${da.length ? "Tipp auf ein Sternbild, dann zeichnen sich seine Linien." : "In dieser Richtung steht gerade kein Sternbild aus dem Heft. Schau mal in eine andere."}</p>`;
  const chips = da.length ? `<p class="klein st-liste-kopf">Hier im Bild:</p><div class="chips st-chips">${da.map(id => `<button class="chip" data-act="st-wahl" data-b="${id}" aria-pressed="${id === w}">${esc(stBild(id).de)}</button>`).join("")}</div>` : "";
  const blickTxt = ST.fokus && ST.fokus === w ? stBlickText(A.az0, A.alt0 ?? 40) : ST_BLICK_NAME[ST.blick];
  return `${stSaisonChips("st-saison")}<p class="klein st-zeit">${esc(stZeitText(L))} · Blick nach ${esc(blickTxt)}</p>
    ${stBlickChips("st-blick")}
    <div class="st-rahmen st-abend">${svg}</div>
    <div class="st-namen-schalter">${schalter(stNamenAn(), "Namen zeigen", `data-act="st-namen"`)}</div>${info}${chips}`;
}
/* Lateinisch und Schwedisch; ist der schwedische Name gleich, steht nur der Hinweis */
function stNamenZeile(b) {
  const gleich = b.sv === b.la;
  return `<p class="st-namen"><span class="st-sprache">Lateinisch</span> <span lang="la">${esc(b.la)}</span><br><span class="st-sprache">Schwedisch</span> ${gleich ? "genauso" : `<span lang="sv">${esc(b.sv)}</span>`}${b.svZu ? `<span class="st-sv-zu">, ${esc(b.svZu)}</span>` : ""}</p>`;
}
function stHimmelSheet(blick, id) {
  if (blick) ST.blick = blick; ST.fokus = "";
  stWaehle(id || "");
  if (id) stKennen(id);
  sheet({ titel: "Himmel", id: "st-himmel", inhalt: stHimmelInhalt() });
}
function stKennen(id) { const T = sterneS(); if (!T.kennen[id]) { T.kennen[id] = heute(); speichern(); } }
function stNeu(html) { sheetInhalt(html); }
/* Rückmeldung in den sichtbaren Bereich holen (Finde: Hinweis bzw. „Richtig“ steht unter dem Himmel) */
function stZeige(sel, block) {
  try {
    const sh = aktuellesSheet(), el = sh && sh.querySelector(sel); if (!el) return;
    const sc = sh.querySelector(".sheet-inhalt"), r = el.getBoundingClientRect(), c = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    const oben = Math.max(c.top, 0), unten = Math.min(c.bottom, innerHeight);
    if (!block && r.top >= oben && r.bottom <= unten) return;
    el.scrollIntoView({ block: block || "nearest", behavior: REDUCED() ? "auto" : "smooth" });
  } catch (e) { }
}

/* Finde: Rückmeldung nach Fehltipp (Blindtest final S6). Nur scrollen, wenn ihr Anfang gar nicht zu sehen ist – dann
   so wenig wie nötig und nie so weit, dass der Himmel oben aus dem Bild rutscht. Sonst steht das Fenster still. */
function stHilfeZeigen() {
  try {
    const sh = aktuellesSheet(), el = sh && sh.querySelector(".st-hilfe"), sc = sh && sh.querySelector(".sheet-inhalt"), himmel = sh && sh.querySelector(".st-rahmen");
    if (!el || !sc) return;
    const c = sc.getBoundingClientRect(), unten = Math.min(c.bottom, innerHeight), r = el.getBoundingClientRect();
    const zeile = parseFloat(getComputedStyle(el).lineHeight) || 24, soll = r.bottom + 8;
    if (r.top + Math.min(r.height, zeile * 2) <= unten) return; // Anfang zu sehen: still stehen
    const luft = himmel ? Math.max(0, himmel.getBoundingClientRect().top - Math.max(c.top, 0) - 8) : soll - unten;
    const dy = Math.min(soll - unten, luft); if (dy > 0) sc.scrollBy({ top: dy, behavior: REDUCED() ? "auto" : "smooth" });
  } catch (e) { }
}

/* ---------- Finde-Spiel ---------- */
/* Wer kommt in Frage: heute sichtbar (bzw. zur gewählten Jahreszeit), bis zur Stufe; bei einer Jahreszeit nur, was zu ihr gehört */
function stFindeKandidaten(L, stufe) {
  return L.ids.filter(id => { const b = stBild(id); return b.stufe <= stufe && (L.saison === "heute" || b.zp || !b.saison || b.saison.includes(L.saison)); });
}
function stFindeNeu(behalte, wunsch) {
  const T = sterneS(), L = stLage(ST.saison), k = stFindeKandidaten(L, T.stufe);
  const alt = ST.finde && ST.finde.ziel;
  let pool = k.filter(id => id !== alt); if (!pool.length) pool = k;
  const neu = pool.filter(id => !T.gefunden[id]), aus = neu.length ? neu : pool;
  const frei = stFindeKandidaten(L, 3);
  const ziel = wunsch && frei.includes(wunsch) ? wunsch : behalte && alt && k.includes(alt) ? alt : aus.length ? aus[hash32(S.seed + ":st:" + Date.now()) % aus.length] : "";
  const v = ziel ? stAnsichtFuer(L, ziel, true).v : null;
  ST.finde = { ziel, falsch: 0, fertig: false, v, blick: v ? "" : "sued", text: "", lohn: 0 };
}
/* Ausschnitt des Suchspiels (alte Stände bzw. Tests mit nur blick: die vier Richtungen) */
function stFindeAnsicht(F, L) { return F && F.v ? stAusschnitt(F.v, L) : stAnsicht({ art: "himmel", blick: (F && F.blick) || "sued", lst: L.lst }); }
/* nur die Höhe (die Richtung steht schon im „Blick nach …“) */
function stHoehe(si) { return si.alt >= 70 ? "fast senkrecht über dir" : si.alt >= 45 ? "weit oben" : si.alt >= 28 ? "auf halber Höhe" : "tief über dem Horizont"; }
function stFrageText(b) { return b.id === "pegasus" ? "Wo ist das Herbstviereck?" : `Wo ${stIst(b)} ${b.nom}?`; }
function stFindeInhalt() {
  const T = sterneS(), F = ST.finde, L = stLage(ST.saison);
  const stufen = `<div class="chips st-chips" role="group" aria-label="Schwierigkeit">${[[1, "Leicht"], [2, "Mittel"], [3, "Knifflig"]].map(([n, t]) => `<button class="chip" data-act="st-stufe" data-n="${n}" aria-pressed="${T.stufe === n}">${t}</button>`).join("")}</div>`;
  const frei = stFindeKandidaten(L, 3);
  const auswahl = frei.length ? `<div class="st-f-wahl"><p class="klein st-liste-kopf">Lieber selbst aussuchen:</p><div class="chips st-chips" role="group" aria-label="Sternbild zum Suchen">${frei.map(id => `<button class="chip" data-act="st-f-wahl" data-b="${id}" aria-pressed="${!!F && F.ziel === id}">${esc(stBild(id).de)}</button>`).join("")}</div></div>` : "";
  if (!F || !F.ziel) return `${stSaisonChips("st-f-saison")}${stufen}<p class="st-hinweis">Gerade ist auf dieser Stufe nichts zu finden. Probier eine andere Jahreszeit oder Stufe.</p>${auswahl}`;
  const b = stBild(F.ziel), A = stFindeAnsicht(F, L), blickTxt = F.v ? stBlickText(A.az0, A.alt0 ?? 40) : ST_BLICK_NAME[F.blick] || "Süden";
  let ring = null;
  if (!F.fertig && F.falsch >= 2) { const pts = [...new Set(b.linien.flat())].map(A.pos).filter(q => q && q.alt > 0); if (pts.length) { const x = pts.reduce((a, p) => a + p.x, 0) / pts.length, y = pts.reduce((a, p) => a + p.y, 0) / pts.length; ring = { x, y, r: Math.min(90, 18 + Math.max(...pts.map(p => Math.hypot(p.x - x, p.y - y)))) }; } }
  const svg = stSvg(A, { neu: F.fertig ? [F.ziel] : [], titel: F.fertig ? [F.ziel] : [], namen: F.fertig ? [F.ziel] : [], ring, act: F.fertig ? "" : `data-act="st-f-tipp"`, label: `Sternhimmel Richtung ${blickTxt}, ohne Linien` });
  const huhnKopf = S.huhn && typeof huhnSVG === "function" ? `<span class="st-richtig-huhn" aria-hidden="true">${huhnSVG({ gr: 46, kopf: true })}</span>` : "";
  const frage = F.fertig ? `<div class="st-richtig${REDUCED() ? "" : " st-spaeter"}" aria-live="polite"><div class="st-richtig-kopf">${huhnKopf}<div><p class="st-gross">${esc(F.text)}</p>${F.huhn ? `<p class="st-huhn-sagt">Hühnchen: „${esc(F.huhn)}“</p>` : ""}</div></div>${F.lohn ? `<p class="st-lohn">+${F.lohn} Taler · neu im Sternenheft</p>` : ""}
      <div class="stapel"><button class="knopf haupt voll" data-act="st-f-weiter">Nächstes Sternbild</button><button class="knopf zweit voll" data-act="st-bild" data-b="${F.ziel}">Mehr über ${esc(b.akk)}</button></div></div>`
    : `<div class="st-frage" aria-live="polite"><p class="st-gross">${esc(stFrageText(b))}</p><p class="klein">Blick nach ${esc(T.stufe < 3 ? blickTxt.replace(", weit nach oben", "") : blickTxt)}${T.stufe < 3 ? `, ${esc(stHoehe(L.sicht[F.ziel]))}` : ""}. Tipp drauf.</p>
      ${F.text ? `<p class="st-hilfe">${esc(F.text)}</p>` : ""}
      <div class="st-f-knoepfe">${F.falsch >= 3 ? `<button class="knopf leise" data-act="st-f-zeig">Zeig’s mir</button>` : ""}<button class="knopf leise" data-act="st-f-skip">Überspringen</button></div></div>`;
  return `${stSaisonChips("st-f-saison")}${stufen}<div class="st-rahmen st-abend">${svg}</div>${frage}${auswahl}`;
}
function stFindeSheet() { stFindeNeu(); sheet({ titel: "Finde …", id: "st-finde", inhalt: stFindeInhalt() }); }
function stFindeTipp(el, ev) {
  const F = ST.finde; if (!F || F.fertig) return;
  const L = stLage(ST.saison), A = stFindeAnsicht(F, L), p = stPunkt(el.closest("svg"), ev); if (!p) return;
  const da = L.ids.filter(id => stImBild(A, id)), t = stTreffer(A, da, p.x, p.y);
  if (t.id === F.ziel) stFindeRichtig(); else {
    F.falsch++; haptik("auswahl");
    const b = stBild(F.ziel), anderes = t.id && stBild(t.id);
    F.text = `${ST_HUHN_NEIN[F.falsch % ST_HUHN_NEIN.length]} ${anderes ? `Das ${stIst(anderes)} ${anderes.nom}. ` : ""}${b.tipp}${F.falsch >= 2 ? " Im Kreis musst du suchen." : ""}`;
    stNeu(stFindeInhalt()); stHilfeZeigen();
  }
}
function stFindeRichtig(geholfen) {
  const F = ST.finde, T = sterneS(), id = F.ziel, b = stBild(id), h = heute();
  F.fertig = true; F.lohn = 0;
  stKennen(id);
  if (!geholfen) {
    if (!T.gefunden[id]) T.gefunden[id] = h;
    if (!T.taler[id]) { T.taler[id] = h; S.taler = (Number(S.taler) || 0) + ST_TALER; F.lohn = ST_TALER; }
    haptik("erfolg");
  } else haptik("auswahl");
  F.text = geholfen ? `Hier ${stIst(b)} ${b.nom}. Beim nächsten Mal findest du ${b.ihn} selbst.` : `Richtig, das ${stIst(b)} ${b.nom}!`;
  F.huhn = !geholfen && S.huhn ? ST_HUHN_JA[hash32(S.seed + id + (T.gefunden[id] || "")) % ST_HUHN_JA.length] : "";
  // die Zeile „Richtig …“ in den sichtbaren Bereich – so knapp, dass vom Himmel mit den neuen Linien möglichst viel stehen bleibt
  speichern(); stNeu(stFindeInhalt()); stListenAuffrischen(); stZeige(".st-richtig .st-gross");
  if (F.lohn && typeof talerAnzeigen === "function") try { talerAnzeigen(); } catch (e) { }
}

/* ---------- Wegweiser ---------- */
function stWegeInhalt() {
  const T = sterneS(), m = Number(heute().slice(5, 7));
  const zeile = w => `<button class="liste-zeile st-weg-zeile${T.wege[w.id] ? " st-ok" : ""}" data-act="st-weg" data-w="${w.id}">${stIcon("weg")}<span class="text"><span class="titel">${esc(w.titel)}</span><br><span class="unter">${esc(w.kurz)}${T.wege[w.id] ? " · geschafft" : ""}</span></span>${ic("pfeil", "pfeil")}</button>`;
  const jetzt = ST_WEGE.filter(w => w.monate.includes(m)), spaeter = ST_WEGE.filter(w => !w.monate.includes(m));
  return `<p style="margin-top:0">Kleine Tricks in vier Schritten. Danach findest du dich auch draußen zurecht.</p>
    <h3>Passt jetzt</h3><div class="liste">${jetzt.map(zeile).join("")}</div>
    ${spaeter.length ? `<h3 style="margin-top:18px">Für später im Jahr</h3><div class="liste">${spaeter.map(zeile).join("")}</div>` : ""}`;
}
function stWegeSheet() { sheet({ titel: "Wegweiser", id: "st-wege", inhalt: stWegeInhalt() }); }
function stWegAnsicht(w) {
  if (w.ansicht === "nord") { const L = stLage("heute"), ids = [...new Set(w.schritte.flatMap(x => (x.linien || []).flatMap(id => stBild(id).linien.flat()).concat((x.marken || []).flatMap(m => m.ids))))];
    return stAnsicht({ art: "himmel", blick: "nord", lst: L.lst, ids }); }
  return stKarte(w.ansicht, { h: 280, rand: 30 });
}
function stWegInhalt() {
  const W = ST.weg, w = stWeg(W.id), n = W.schritt, A = stWegAnsicht(w), T = sterneS();
  const fest = [], neu = [], marken = [];
  w.schritte.slice(0, n + 1).forEach((s, i) => { (s.linien || []).forEach(id => (i === n ? neu : fest).push(id)); (s.marken || []).forEach(m => marken.push({ ...m, neu: i === n })); });
  const ids = w.ansicht === "nord" ? undefined : Object.keys(ST_STERNE);
  const svg = stSvg(A, { linien: fest, neu, marken, namen: [...new Set(fest.concat(neu))], sterne: ids, label: w.titel });
  const letzt = n === w.schritte.length - 1;
  return `<p class="c-kicker">Schritt ${n + 1} von ${w.schritte.length}</p><div class="st-rahmen">${svg}</div>
    <p class="st-weg-text" aria-live="polite">${esc(w.schritte[n].text)}</p>
    <div class="st-punkte" aria-hidden="true">${w.schritte.map((s, i) => `<i class="${i <= n ? "an" : ""}"></i>`).join("")}</div>
    <div class="st-weg-knoepfe">${n ? `<button class="knopf zweit" data-act="st-w-zurueck">Zurück</button>` : `<span></span>`}
    ${letzt ? `<button class="knopf haupt" data-act="st-w-fertig">${T.wege[w.id] ? "Nochmal geschafft" : "Geschafft!"}</button>` : `<button class="knopf haupt" data-act="st-w-weiter">Weiter</button>`}</div>
    ${w.ansicht === "nord" ? `<p class="klein st-fuss">So steht der Himmel heute gegen ${stUhr(stLage("heute").std)}, Blick nach Norden.</p>` : `<p class="klein st-fuss">Sternkarte: Norden oben, Osten links – so, wie du es im Süden siehst.</p>`}`;
}
function stWegSheet(id) { const w = stWeg(id); if (!w) return; ST.weg = { id, schritt: 0 }; sheet({ titel: w.titel, id: "st-weg", inhalt: stWegInhalt(), onclose: () => setTimeout(stListenAuffrischen, 30) }); }
function stWegFertig() {
  const T = sterneS(), id = ST.weg.id, erst = !T.wege[id];
  T.wege[id] = T.wege[id] || heute(); speichern(); haptik("erfolg");
  sheetZu(); setTimeout(stListenAuffrischen, 30);
  toast(`${erst ? "Wegweiser geschafft!" : "Gut aufgefrischt."}${S.huhn ? `\nHühnchen: „${ST_HUHN_WEG[hash32(S.seed + id) % ST_HUHN_WEG.length]}“` : ""}`, { erfolg: true });
}

/* ---------- Sternenheft ---------- */
function stHeftInhalt() {
  const T = sterneS(), h = stHeft();
  const karte = b => { const g = T.gefunden[b.id], k = T.kennen[b.id], e = stEchtVon(b.id);
    return `<button class="st-heft-karte${g ? " st-gef" : k ? " st-kennt" : ""}" data-act="st-bild" data-b="${b.id}" aria-label="${esc(`${b.de}${g ? ", gefunden" : k ? ", angeschaut" : ""}${e ? ", am echten Himmel gesehen" : ""}`)}">
      ${stGlyphe(b.id, 58)}<span class="st-heft-name">${esc(b.de)}</span><span class="st-heft-sv" lang="sv">${esc(b.sv)}</span>
      ${g ? `<span class="st-stempel" aria-hidden="true">${ic("stern")}</span>` : ""}${e ? `<span class="st-echt" aria-hidden="true">${ic("haken")}</span>` : ""}</button>`; };
  return `<p style="margin-top:0">${h.gef ? `${h.gef} von ${h.alle} Sternbildern gefunden.` : "Noch leer. Im Suchspiel „Finde …“ kommt für jedes gefundene Sternbild ein Stern ins Heft."} Für jedes gefundene gibt es einmal ${ST_TALER} Taler.</p>
    <div class="st-heft">${ST_BILDER.map(karte).join("")}</div>
    <p class="klein st-fuss">${ic("stern")} gefunden · ${ic("haken")} am echten Himmel gesehen. Manche Sternbilder kommen erst im Frühling oder Sommer, das Heft füllt sich übers Jahr.</p>`;
}
function stHeftSheet() { sheet({ titel: "Sternenheft", id: "st-heft", inhalt: stHeftInhalt() }); }
function stListenAuffrischen() {
  const ersetze = (id, f) => { const sh = document.querySelector(`#ebene .sheet[data-id="${id}"]:not(.zu)`); if (!sh) return; const sc = sh.querySelector(".sheet-inhalt"), y = sc.scrollTop; sc.innerHTML = f(); sc.scrollTop = y; };
  try { ersetze("sterne", sterneInhalt); ersetze("st-heft", stHeftInhalt); ersetze("st-wege", stWegeInhalt); if (typeof figurenMalen === "function") figurenMalen(); armHaptics(); } catch (e) { }
}

/* ---------- Ein Sternbild im Detail ---------- */
function stBildInhalt(id, zeichnen) {
  const b = stBild(id), T = sterneS(), L = stLage("heute"), si = L.sicht[id];
  const A = stKarte([...new Set(b.linien.flat())], { h: 250, rand: 36 });
  const svg = stSvg(A, { neu: zeichnen ? [id] : [], linien: zeichnen ? [] : [id], namen: [id], alleNamen: true, label: `Sternkarte ${b.de}` });
  const e = stEchtVon(id);
  return `<div class="st-rahmen st-karte-rahmen">${svg}</div>
    <div class="st-info${zeichnen && !REDUCED() ? " st-spaeter" : ""}">
    ${stNamenZeile(b)}
    <h3>Helle Sterne</h3><p>${esc(b.hell.join(", "))}</p>
    <h3>Wann und wo</h3><p>${esc(b.wann)}</p>
    <p class="st-jetzt">${ic("uhr")}<span>${si.sichtbar ? `Heute gegen ${stUhr(L.std)}: ${esc(stWo(si))}.` : stSpaeter(b, L)}</span></p>
    <h3>Die Geschichte</h3><p class="st-sage">${esc(b.sage)}</p>
    <h3>So erkennst du es</h3><p>${esc(b.tipp)}</p>
    <div class="stapel st-bild-knoepfe">${si.sichtbar ? `<button class="knopf zweit voll" data-act="st-zeig" data-b="${id}" data-blick="${stBlickFuer(si)}">Heute am Himmel zeigen</button>` : ""}
      ${e ? `<button class="knopf haupt voll st-echt-knopf" aria-pressed="true" data-act="st-echt-info" data-b="${id}">${ic("haken")}<span>Am echten Himmel gesehen am ${esc(kuDatumSt(e.tag))}</span></button>`
        : `<button class="knopf haupt voll st-echt-knopf" aria-pressed="false" data-act="st-echt" data-b="${id}">${ic("haken")}<span>Hab ich echt am Himmel gesehen!</span></button>`}</div>
    ${e ? "" : `<p class="klein st-fuss">Zählt wie „Licht, Himmel oder Abendrot angeschaut“ – einmal je Sternbild.</p>`}</div>`;
}
/* Nicht zur Abendzeit zu sehen: vielleicht später in der Nacht (bis 0 Uhr)? */
function stSpaeter(b, L) {
  for (let std = L.std + .5; std <= 24; std += .5) { const si = stSicht(b, stLst(stUtc(L.tag, std))); if (si.sichtbar) return `Heute erst später, gegen ${std >= 24 ? "Mitternacht" : stUhr(std)}: ${stWo(si)}.`; }
  return "Heute Abend nicht zu sehen. Seine Zeit kommt noch.";
}
const kuDatumSt = t => { const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.`; };
function stBildSheet(id) { const b = stBild(id); if (!b) return; stKennen(id); sheet({ titel: b.de, id: "st-bild", inhalt: stBildInhalt(id, true), onclose: () => setTimeout(stListenAuffrischen, 30) }); }
function stEcht(id) {
  const T = sterneS(), b = stBild(id); if (!b || stEchtVon(id)) return;
  const was = `${stGross(b.akk)} am echten Himmel gesehen`;
  const r = eintragSpeichern({ t: "licht", tag: heute(), notiz: was });
  if (!r) { toast("Steht schon drin."); return; }
  T.echt[id] = { tag: heute(), e: r.e.id }; if (T.echt_weg) delete T.echt_weg[id]; stKennen(id); speichern();
  nachEintrag(r, `${was}.`);
}
/* Wird der Eintrag zurückgenommen (Rückgängig im Toast) oder später gelöscht („Heute eingetragen“ › Löschen), geht der Vermerk
   mit – er wandert nach echt_weg und kommt bei „Rückgängig“ des Löschens (eintragWiederher) zurück. Nichts geht verloren. */
(function () {
  if (typeof eintragLoeschen !== "function") return;
  const loe = eintragLoeschen;
  eintragLoeschen = function (id, still) {
    try { const T = S.sterne; if (T && T.echt) for (const k of Object.keys(T.echt)) if (T.echt[k] && T.echt[k].e && T.echt[k].e === id) { T.echt_weg = T.echt_weg || {}; T.echt_weg[k] = T.echt[k]; delete T.echt[k]; } } catch (e) { }
    const r = loe(id, still); setTimeout(stListenAuffrischen, 30); return r;
  };
  if (typeof eintragWiederher !== "function") return;
  const wie = eintragWiederher;
  eintragWiederher = function (id) {
    const r = wie(id);
    try { const T = S.sterne, W = T && T.echt_weg; let n = 0;
      if (W) for (const k of Object.keys(W)) if (W[k] && W[k].e === id) { if (!T.echt[k]) T.echt[k] = W[k]; delete W[k]; n++; }
      if (n) { speichern(); setTimeout(stListenAuffrischen, 30); } } catch (e) { }
    return r;
  };
})();

/* ---------- Aktionen (in main.js aktion() eingehängt, wie kurse.js) ---------- */
function sterneAktion(a, d, el, ev) {
  switch (a) {
    case "sterne-auf": sterneSheet(); return true;
    case "st-himmel": ST.saison = "heute"; stHimmelSheet(ST.blick, ""); return true;
    case "st-zeig": ST.saison = "heute"; stHimmelSheet(d.blick || "sued", d.b); return true;
    case "st-saison": ST.saison = ST_SAISON[d.saison] ? d.saison : "heute"; ST.wahl = ""; ST.fokus = ""; stNeu(stHimmelInhalt()); return true;
    case "st-blick": ST.blick = ST_BLICK[d.blick] != null ? d.blick : "sued"; ST.wahl = ""; ST.fokus = ""; stNeu(stHimmelInhalt()); return true;
    case "st-wahl": stWaehle(d.b); stKennen(d.b); stNeu(stHimmelInhalt()); stZeige(".st-rahmen"); return true;
    case "st-namen": { const T = sterneS(); if (T.namen_aus) delete T.namen_aus; else T.namen_aus = true; speichern(); haptik("auswahl"); stNeu(stHimmelInhalt()); return true; }
    case "st-tipp": {
      const L = stLage(ST.saison), A = stHimmelAnsicht(L), p = stPunkt(el.closest("svg"), ev);
      if (!p) return true;
      const t = stTreffer(A, L.ids.filter(id => stImBild(A, id)), p.x, p.y);
      if (t.id) { stWaehle(t.id, L); stKennen(t.id); haptik("auswahl"); stNeu(stHimmelInhalt()); }
      return true; }
    case "st-finde": ST.saison = "heute"; stFindeSheet(); return true;
    case "st-f-saison": ST.saison = ST_SAISON[d.saison] ? d.saison : "heute"; stFindeNeu(); stNeu(stFindeInhalt()); return true;
    case "st-stufe": { const T = sterneS(); T.stufe = [1, 2, 3].includes(Number(d.n)) ? Number(d.n) : 1; speichern(); stFindeNeu(true); stNeu(stFindeInhalt()); return true; }
    case "st-f-tipp": case "st-f-weiter": case "st-f-skip": case "st-f-zeig":
      // ein doppelt ankommender Tipp (Geister-Klick) darf weder zweimal raten noch die nächste Frage gleich mitbeantworten
      if (ev && ev.isTrusted) { if (performance.now() - (ST.tippT || 0) < 450) return true; ST.tippT = performance.now(); }
      if (a === "st-f-tipp") { stFindeTipp(el, ev); return true; }
      if (a === "st-f-zeig") { stFindeRichtig(true); return true; }
      stFindeNeu(); stNeu(stFindeInhalt()); stZeige(".st-rahmen"); return true;
    case "st-f-wahl": stFindeNeu(false, d.b); stNeu(stFindeInhalt()); stZeige(".st-rahmen"); return true;
    case "st-wege": stWegeSheet(); return true;
    case "st-weg": stWegSheet(d.w); return true;
    case "st-w-weiter": if (ST.weg) { ST.weg.schritt = Math.min(ST.weg.schritt + 1, stWeg(ST.weg.id).schritte.length - 1); stNeu(stWegInhalt()); } return true;
    case "st-w-zurueck": if (ST.weg) { ST.weg.schritt = Math.max(0, ST.weg.schritt - 1); stNeu(stWegInhalt()); } return true;
    case "st-w-fertig": if (ST.weg) stWegFertig(); return true;
    case "st-heft": stHeftSheet(); return true;
    case "st-bild": stBildSheet(d.b); return true;
    case "st-echt": stEcht(d.b); return true;
    case "st-echt-info": toast("Schon eingetragen. Schön, dass du draußen warst!"); return true;
  }
  return false;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    try { if (sterneAktion(a, d || {}, el, ev)) return; } catch (e) { console.warn(e); return; }
    return alt(a, d, el, ev);
  };
})();
/* Schaufenster-Symbol „Fernrohr“ (mehrfarbig, 48er Raster wie ICF) */
if (typeof ICF !== "undefined" && typeof _icfKlassen === "function" && !ICF.fernrohr) ICF.fernrohr = _icfKlassen(`<circle class="b" cx="24" cy="24" r="21"/><g class="w"><circle cx="11" cy="13" r="1.3"/><circle cx="20" cy="8" r="1"/><circle cx="37" cy="11" r="1.5"/><circle cx="40" cy="21" r=".9"/></g><path class="-y" stroke-width="1.2" d="M11 13 20 8 37 11"/><path class="-H" stroke-width="2.6" d="M23 29 15 43M25 29v14M27 29l8 13"/><g transform="rotate(-30 24 28)"><rect class="r" x="9" y="24" width="30" height="8" rx="2"/><rect class="R" x="34" y="22.5" width="7" height="11" rx="2"/><rect class="c" x="20" y="24" width="3" height="8"/></g><circle class="k" cx="24.5" cy="28.5" r="2.2"/>`);
/* Planetarium-Idee (Team C, data-ideen2.js SD750) und „Planetarium zu zweit“: Zeile „Sternbilder lernen“ anhängen */
(function () {
  const zeileSt = `<div class="liste st-link">${zeileBtn("fernrohr", "Sternbilder lernen", "Vorher schon mal üben: erkennen, finden, Geschichten", `data-act="sterne-auf"`, "k-geist")}</div>`;
  const anhaengen = () => { try { const sh = aktuellesSheet(); if (!sh || sh.querySelector(".st-link") || sh.dataset.id) return; const sc = sh.querySelector(".sheet-inhalt"); if (sc) { sc.insertAdjacentHTML("beforeend", zeileSt); armHaptics(); } } catch (e) { } };
  if (typeof ideeSheet === "function") { const alt = ideeSheet; ideeSheet = function (id, ...r) { const x = alt(id, ...r); if (id === "SD750") anhaengen(); return x; }; }
  if (typeof iniIdeeInhalt === "function") { const alt = iniIdeeInhalt; iniIdeeInhalt = function (id, ...r) { const x = alt(id, ...r); return id === "ini-planetarium" && typeof x === "string" ? x + zeileSt : x; }; }
})();
