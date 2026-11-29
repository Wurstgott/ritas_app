/* ============================================================
   Kurs-Weg (29.11., UX Ü70 + Gamification): Aus den Lektionen der Kurse ChatGPT und Claude wird ein sichtbarer Weg.
   - Kurs-Blatt oben: Weg-Illustration (10 Stationen, Hühnchen steht an der nächsten), „Als Nächstes“-Karte mit einem
     klaren Satz, „Zeig mir, wie“ (Lektion), bei der Store-Station der Store-Link (storeAnpassen) und „Erledigt“.
   - Die Lektionsliste darunter bleibt die bleibende Abhakliste (Häkchen + Datum), die nächste Station ist markiert.
   - Belohnung: 2 Taler je Station (kurse.js, einmal) · Serien-Stempel 3 und 5 Tage hintereinander (+3/+5, einmal) ·
     Abschluss je Kurs +10 Taler, Urkunde, Doktorhut für Hühnchen (kursweg-teile.js), Zettel von Max.
     Nichts verfällt: Serien zählen nur nach oben (beste Serie), es gibt keine Strafen.
   - Erinnerung „liebevoll nervig“: Kurs begonnen, ≥ 2 Tage kein Haken → Hühnchen auf Heute (Figuren-Platz), Stufen ab
     2/5/9 Tagen, höchstens eine Karte am Tag, nie am Einrichtungs-/Update-Tag oder an Tagen mit Max-Karte oder -Brief.
     „Später“ = 2 Tage Ruhe, „Lieber nicht mehr erinnern“ schaltet ab (im Kurs-Blatt wieder an).
   Zustand: S.kursweg = { tage:{JJJJ-MM-TT:1}, best, stempel:{3,5}, lohn:{kurs:tag}, erinnern:{aus, ruhe, zuletzt, stufe} }
   kurswegMigrieren() läuft aus kurseMigrieren() (also schon in migrieren(), VOR dieser Datei): nur var und Funktionen.
   ============================================================ */
function kurswegMigrieren() {
  var obj = function (v) { return v && typeof v === "object" && !Array.isArray(v); };
  var TAG = /^\d{4}-\d{2}-\d{2}$/;
  var a = obj(S.kursweg) ? S.kursweg : {}, e = obj(a.erinnern) ? a.erinnern : {};
  var tage = {}, stempel = {}, lohn = {};
  if (obj(a.tage)) for (var t in a.tage) if (TAG.test(t)) tage[t] = 1;
  // Übungstage aus dem Fortschritt nachtragen (wer schon Lektionen hat, bekommt seine Serie)
  var K = obj(S.kurse) ? S.kurse : {};
  ["chatgpt", "claude"].forEach(function (k) { var o = obj(K[k]) ? K[k] : {}; for (var id in o) if (TAG.test(o[id])) tage[o[id]] = 1; });
  if (obj(a.stempel)) for (var s in a.stempel) if (/^\d{1,2}$/.test(s) && TAG.test(a.stempel[s])) stempel[s] = a.stempel[s];
  if (obj(a.lohn)) for (var l in a.lohn) if (/^[a-z0-9_-]{1,20}$/.test(l) && TAG.test(a.lohn[l])) lohn[l] = a.lohn[l];
  S.kursweg = { tage: tage, best: Math.max(Number(a.best) || 0, kwLaengste(tage)), stempel: stempel, lohn: lohn,
    erinnern: { aus: e.aus === true, ruhe: TAG.test(e.ruhe || "") ? e.ruhe : "", zuletzt: TAG.test(e.zuletzt || "") ? e.zuletzt : "", stufe: [0, 1, 2, 3].indexOf(e.stufe) >= 0 ? e.stufe : 0 } };
  return S.kursweg;
}
function kwLaengste(tage) {
  var l = Object.keys(tage).sort(), best = 0, n = 0, vor = "";
  for (var i = 0; i < l.length; i++) { n = vor && tagPlus(vor, 1) === l[i] ? n + 1 : 1; vor = l[i]; if (n > best) best = n; }
  return best;
}
function kwS() { const W = S.kursweg; return W && W.tage && W.stempel && W.lohn && W.erinnern ? W : kurswegMigrieren(); }

/* ---------- Rechnen ---------- */
const KW_STEMPEL = [3, 5];          // Tage hintereinander → so viele Taler, je einmal
const KW_ABSCHLUSS = 10;            // Taler für einen ganzen Kurs, einmal
const KW_KURZ = {
  chatgpt: { was: "Lies kurz, was ChatGPT kann und wo es danebenliegt.", laden: "Hol dir die App ChatGPT aufs Handy.",
    konto: "Melde dich in der App an und schick den ersten Satz ab.", frage: "Stell ChatGPT eine Frage, die dich wirklich interessiert.",
    nachfragen: "Frag zu einer Antwort einfach nach, wie bei einer Freundin.", sprechen: "Stell eine Frage mit deiner Stimme statt mit den Fingern.",
    foto: "Fotografier eine Pflanze und frag, was das ist.", schreiben: "Lass dir einen Geburtstagsgruß schreiben, der nach dir klingt.",
    schwedisch: "Unterhalte dich ein bisschen auf Schwedisch." },
  claude: { laden: "Hol dir die App Claude aufs Handy.", konto: "Melde dich bei Claude an und schick den ersten Satz ab.",
    frage: "Frag Claude nach einem Ausflugstipp für Spandau.", brief: "Lass dir eine kurze E-Mail entwerfen.",
    kurz: "Lass dir einen langen Text in fünf Sätzen zusammenfassen.", foto: "Zeig Claude ein Foto und frag, was drauf ist.",
    schwedisch: "Lern fünf schwedische Café-Wörter und lass dich abfragen.", rezept: "Lass ein Rezept für acht auf zwei umrechnen.",
    sprechen: "Stell Claude eine Frage mit deiner Stimme." },
  sicher: "Lies die fünf Regeln, dann machst du ganz entspannt weiter."
};
const kwKurz = (k, id) => id === "sicher" ? KW_KURZ.sicher : (KW_KURZ[k] || {})[id] || (kuLektion(k, id) || {}).ziel || "";
const kwNaechste = k => { const K = kuKurs(k); return K ? K.lektionen.find(l => !kuFertig(k, l.id)) || null : null; };
const kwNr = (k, id) => kuKurs(k).lektionen.findIndex(l => l.id === id) + 1;
const kwTageZwischen = (a, b) => Math.round((tagDatum(b) - tagDatum(a)) / 864e5);
function kwSerie(bis) { const T = kwS().tage; let n = 0, t = bis || heute(); while (T[t]) { n++; t = tagPlus(t, -1); } return n; }
function kwZuletzt(k) { const o = kurseS()[k] || {}; return Object.keys(o).filter(id => id !== "sicher").map(id => o[id]).sort().pop() || ""; }
const kwBegonnen = k => !!kwZuletzt(k);

/* ---------- Belohnungen ---------- */
const KW_MAX = {
  chatgpt: "Du hast den ganzen ChatGPT-Kurs geschafft. Was hast du als Erstes gefragt? Das will ich hören.",
  claude: "Den Claude-Workshop hast du also auch durch. Dann frag ich ab jetzt dich, wenn ich was nicht weiß."
};
/* Stempel und Abschluss prüfen; gibt die Zeilen für die Rückmeldung zurück. still = Nachtrag beim Start (ohne Zettel) */
function kwLohnPruefen(k, still) {
  const W = kwS(), h = heute(), zeilen = [];
  const serie = kwSerie(h); if (serie > W.best) W.best = serie;
  for (const n of KW_STEMPEL) if (W.best >= n && !W.stempel[n]) { W.stempel[n] = h; S.taler = (Number(S.taler) || 0) + n; zeilen.push(`Stempel: ${n} Tage hintereinander geübt! +${n} Taler`); }
  for (const x of k ? [k] : Object.keys(KURSE)) {
    if (W.lohn[x] || kuZahl(x) < kuKurs(x).lektionen.length) continue;
    W.lohn[x] = h; S.taler = (Number(S.taler) || 0) + KW_ABSCHLUSS;
    const hut = KW_HUETE[x];
    if (hut && S.skins && S.skins.besitz && typeof SKIN_MAP !== "undefined" && SKIN_MAP[hut] && !S.skins.besitz[hut]) { S.skins.besitz[hut] = h; if (S.skins.geschenkt) S.skins.geschenkt[hut] = h; }
    if (!still && !(S.zettel && S.zettel.tag === h && !S.zettel.weg)) S.zettel = { tag: h, wer: "max", text: KW_MAX[x] };
    zeilen.push(`${kuKurs(x).titel}: alles geschafft! +${KW_ABSCHLUSS} Taler`, "Im Kleiderschrank liegt ein Doktorhut für Hühnchen.");
  }
  return zeilen;
}

/* ---------- Haken (ersetzt kuHaken aus kurse.js: gleiche Taler-Regel, dazu Serie, Stempel, Abschluss, „Als Nächstes“) ---------- */
let KW_HOPS = "";
kuHaken = function (k, id, el) {
  const K = kurseS(); if (!kuLektion(k, id) || kuFertig(k, id)) return;
  const h = heute(), gem = kuLektion(k, id) === KU_SICHER, schl = gem ? "alle:sicher" : k + ":" + id, erstes = !K.taler[schl];
  if (gem) Object.keys(KURSE).forEach(x => { K[x][id] = h; }); else K[k][id] = h; // die gemeinsame Seite gilt für beide Kurse
  if (erstes) { K.taler[schl] = h; S.taler = (Number(S.taler) || 0) + KU_TALER; }
  kwS().tage[h] = 1;
  const lohn = kwLohnPruefen(gem ? null : k);
  speichern(); haptik("erfolg");
  KW_HOPS = k;
  const sh = aktuellesSheet();
  if (sh && sh.dataset.id === "lektion") sheetInhalt(lektionInhalt(k, id));
  kuListenAuffrischen();
  try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
  const knopf = aktuellesSheet() && aktuellesSheet().querySelector(".ku-haken, .kw-erledigt-ok");
  if (knopf && !REDUCED()) { knopf.classList.add("ku-glanz"); setTimeout(() => knopf.classList.remove("ku-glanz"), 1200); }
  const satz = KU_HUHN[hash32(S.seed + schl) % KU_HUHN.length], n = kwNaechste(k);
  const kopf = lohn.length && /alles geschafft/.test(lohn.join(" ")) ? "" : `Geschafft!${erstes ? ` +${KU_TALER} Taler` : ""}\n`;
  toast(`${kopf}Hühnchen: „${satz}“${lohn.length ? "\n" + lohn.join("\n") : ""}${n ? `\nAls Nächstes: ${n.titel}` : ""}`, { erfolg: true, dauer: lohn.length ? 5200 : 4200 });
};

/* ---------- Weg-Illustration ---------- */
function kwPunkte(n) {
  const P = []; for (let i = 0; i < n; i++) P.push([24 + i * (292 / Math.max(1, n - 1)), Math.round(76 - 14 * Math.sin(i * 1.05 + .3))]);
  return P;
}
function kwPfad(P) { // weiche Kurve durch alle Punkte (Catmull-Rom → Bézier)
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function kwWegHTML(k) {
  const K = kuKurs(k), L = K.lektionen, P = kwPunkte(L.length), n = kwNaechste(k), ni = n ? L.indexOf(n) : L.length - 1, s = kuStand(k);
  const baum = (x, y, r) => `<g class="kw-baum" opacity=".5"><rect x="${x - 1.3}" y="${y + r * 1.5}" width="2.6" height="${r * .7}" fill="var(--tinte-2)"/><path d="M${x} ${y - r * .2}l${r * .8} ${r * 1.1}h${-r * 1.6}Z M${x} ${y + r * .4}l${r} ${r * 1.15}h${-r * 2}Z" fill="var(--moos)"/></g>`;
  const fertigBis = L.reduce((m, l, i) => kuFertig(k, l.id) ? i : m, -1);
  let svg = `<svg class="kw-weg-svg" viewBox="0 0 340 110" aria-hidden="true">${baum(58, 18, 10)}${baum(74, 26, 7)}${baum(186, 22, 11)}${baum(262, 16, 8)}${baum(22, 24, 7)}${baum(236, 90, 6)}
    <path d="${kwPfad(P)}" fill="none" stroke="var(--mulde)" stroke-width="12" stroke-linecap="round"/>
    <path d="${kwPfad(P)}" fill="none" stroke="var(--linie-fein)" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  if (fertigBis > 0) svg += `<path d="${kwPfad(P.slice(0, fertigBis + 1))}" fill="none" stroke="var(--moos)" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
  const zx = P[P.length - 1][0], zy = P[P.length - 1][1];
  svg += `<g class="kw-fahne"><line x1="${zx + 9}" y1="${zy - 2}" x2="${zx + 9}" y2="${zy - 30}" stroke="var(--tinte-2)" stroke-width="1.6"/><path d="M${zx + 9} ${zy - 30} l13 4.5 l-13 4.5Z" fill="var(--ziegel)"/></g>`;
  L.forEach((l, i) => { const [x, y] = P[i], ok = kuFertig(k, l.id), dran = n && l === n;
    svg += ok ? `<g class="kw-st kw-ok"><circle cx="${x}" cy="${y}" r="10.5" fill="var(--moos)"/><path d="M${x - 4.6} ${y + .2}l3.2 3.2 6-6.4" fill="none" stroke="var(--auf-moos)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`
      : `<g class="kw-st${dran ? " kw-dran" : ""}"><circle cx="${x}" cy="${y}" r="10.5" fill="var(--bogen)" stroke="${dran ? "var(--ziegel)" : "var(--linie-fein)"}" stroke-width="${dran ? 2.6 : 1.6}"/><text x="${x}" y="${y + 4.2}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tinte)">${i + 1}</text></g>`; });
  svg += `</svg>`;
  const [hx, hy] = P[ni];
  const hops = KW_HOPS === k && !REDUCED(); if (KW_HOPS === k) KW_HOPS = "";
  const huhn = S.huhn !== false ? `<span class="kw-huhn${hops ? " kw-hopp" : ""}" style="left:${(hx / 340 * 100).toFixed(2)}%;top:${((hy - 9) / 110 * 100).toFixed(2)}%">${huhnSVG({ gr: 46 })}</span>` : "";
  return `<div class="kw-weg" role="img" aria-label="${esc(`Dein Weg: ${s.n} von ${s.g} Schritten geschafft`)}">${svg}${huhn}</div>`;
}

/* ---------- Kurs-Blatt: Weg, „Als Nächstes“, Serie, Urkunde, Erinnerung ---------- */
function kwNaechstHTML(k) {
  const n = kwNaechste(k); if (!n) return "";
  const K = kuKurs(k), nr = kwNr(k, n.id), erst = kuZahl(k) === 0;
  return `<div class="kw-naechst">
    <p class="kw-kicker">${erst ? "Dein erster Schritt" : "Als Nächstes"} · Schritt ${nr} von ${K.lektionen.length}</p>
    <h3 class="kw-titel">${esc(n.titel)}</h3>
    <p class="kw-tun">${esc(kwKurz(k, n.id))}</p>
    <div class="stapel kw-knoepfe">
      ${n.store ? `<a class="knopf zweit voll ku-store kw-store" href="${KU_PLAY[k]}" target="_blank" rel="noopener">${esc(K.app)} im Play Store ↗</a>` : ""}
      <button class="knopf zweit voll kw-wie" data-act="kurs-lektion" data-k="${k}" data-l="${n.id}">Zeig mir, wie</button>
      <button class="knopf haupt voll kw-erledigt" data-act="kw-erledigt" data-k="${k}" data-l="${n.id}">${KU_HAKEN}<span>Erledigt</span></button>
    </div></div>`;
}
function kwSerieHTML() {
  const W = kwS(), jetzt = kwSerie(heute()) || kwSerie(tagPlus(heute(), -1)), best = W.best;
  if (!best) return "";
  const stempel = KW_STEMPEL.map(n => `<span class="kw-stempel${W.stempel[n] ? " kw-hat" : ""}" aria-label="${esc(`Stempel ${n} Tage hintereinander${W.stempel[n] ? ": geschafft" : ""}`)}">${W.stempel[n] ? KU_HAKEN : ""}<span>${n} Tage</span></span>`).join("");
  const offen = KW_STEMPEL.find(n => !W.stempel[n]);
  const text = jetzt >= 2 ? `${jetzt} Tage hintereinander geübt.` : best >= 2 ? `Deine beste Serie: ${best} Tage hintereinander.` : "Geübt hast du schon. Schaffst du zwei Tage hintereinander?";
  return `<div class="kw-serie"><p class="kw-serie-text">${esc(text)}${offen && jetzt >= 1 && jetzt < offen ? ` <span class="klein">Bei ${offen} gibt’s einen Stempel.</span>` : ""}</p><div class="kw-stempel-reihe">${stempel}</div></div>`;
}
function kwUrkundeHTML(k) {
  const W = kwS(); if (!W.lohn[k]) return "";
  const K = kuKurs(k), d = tagDatum(W.lohn[k]);
  return `<div class="kw-urkunde"><p class="kw-urk-kopf">Urkunde</p>
    <p class="kw-urk-text">${esc(S.name || "Rita")} hat den <b>${esc(K.titel)}</b> geschafft.</p>
    <p class="kw-urk-datum">am ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}</p>
    <span class="kw-urk-stempel" aria-hidden="true">${huhnSVG({ gr: 44, kopf: true })}</span>
    <div class="kw-urk-max">${maxSVG(36)}<p><span class="klein" style="font-weight:700">Max</span><br>${esc(KW_MAX[k])}</p></div>
    <button class="knopf zweit voll kw-schrank" data-act="kw-schrank">Doktorhut im Kleiderschrank ansehen</button></div>`;
}
function kwErinnernHTML() {
  const E = kwS().erinnern;
  return E.aus
    ? `<p class="klein kw-erinnern">Hühnchen erinnert dich nicht mehr an die Kurse. <button class="link-knopf kw-an" data-act="kw-an">Wieder erinnern</button></p>`
    : `<p class="klein kw-erinnern">Wenn’s mal stockt, sagt Hühnchen auf „Heute“ Bescheid. <button class="link-knopf kw-aus" data-act="kw-aus">Lieber nicht</button></p>`;
}
(function () {
  const alt = kursInhalt;
  kursInhalt = function (k) {
    let h = alt(k);
    try {
      const n = kwNaechste(k);
      // Kopf bleibt, dann Weg + „Als Nächstes“ (bzw. Urkunde) + Serie, dann die bleibende Abhakliste
      const i = h.indexOf(`<p class="ku-alles">`) >= 0 ? h.indexOf(`<p class="ku-alles">`) : h.indexOf(`<div class="liste ku-liste">`);
      const oben = kwWegHTML(k) + (n ? kwNaechstHTML(k) : kwUrkundeHTML(k)) + kwSerieHTML() + `<h3 class="kw-liste-kopf">Deine Abhakliste</h3>`;
      if (i >= 0) h = h.slice(0, i) + oben + h.slice(i);
      if (n) h = h.replace(new RegExp(`(<button class="liste-zeile ku-zeile)(" data-act="kurs-lektion" data-k="${k}" data-l="${n.id}"[^>]*>)([\\s\\S]*?<span class="titel">[^<]*</span>)`),
        `$1 kw-dran$2$3<br><span class="unter kw-dran-text">Als Nächstes</span>`);
      h += kwErinnernHTML();
    } catch (e) { console.warn(e); }
    return h;
  };
  const altL = lektionInhalt;
  lektionInhalt = function (k, id) {
    let h = altL(k, id);
    try { // „Weiter“ führt zur nächsten OFFENEN Station
      const n = kwNaechste(k);
      const knopf = n ? `<button class="knopf zweit voll ku-weiter" data-act="kurs-lektion" data-k="${k}" data-l="${n.id}">Als Nächstes: ${esc(n.titel)}</button>`
        : `<button class="knopf zweit voll ku-weiter" data-act="kw-zum-kurs" data-k="${k}">Zu deiner Urkunde</button>`;
      if (kuFertig(k, id)) h = /<button class="knopf zweit voll ku-weiter"[^>]*>[^<]*<\/button>/.test(h) ? h.replace(/<button class="knopf zweit voll ku-weiter"[^>]*>[^<]*<\/button>/, knopf) : h + knopf;
    } catch (e) { }
    return h;
  };
  const altU = kurseInhalt;
  kurseInhalt = function () { // Übersicht: bei begonnenen Kursen steht der nächste Schritt auf der Karte
    let h = altU();
    try { for (const k of Object.keys(KURSE)) { const n = kwBegonnen(k) && kwNaechste(k); if (n) h = h.replace(new RegExp(`(ku-${k}"[\\s\\S]*?<span class="ku-stand-text">[^<]*</span>)`), `$1</span><span class="ku-stand kw-karte-naechst"><span class="unter">Als Nächstes: ${esc(n.titel)}</span>`); } } catch (e) { }
    return h;
  };
})();

/* ---------- Erinnerung auf Heute ---------- */
const KW_SAETZE = {
  1: ["Dein Kurs wartet auf dich. Schritt {nr} ist ein kleiner. Wollen wir?",
      "Als Nächstes kommt „{titel}“. Hast du heute fünf Minuten für mich?",
      "{app} hat nach dir gefragt. Also, nicht wirklich. Aber ich. Machen wir weiter?",
      "Kleine Frage unter uns: Gibt’s heute ein neues Häkchen?"],
  2: ["Ich zähl ja nicht mit. Naja, ein bisschen. Machen wir noch ein bisschen weiter?",
      "Ich steh schon eine Weile bei Schritt {nr}. Holst du mich ab?",
      "Ich hab den Weg schon zweimal gefegt. Gehst du ein Stück mit?",
      "Nur ein Schritt. Ich halt auch den Schnabel dabei."],
  3: ["Ich hab mich mitten auf den Weg gesetzt und rühr mich nicht, bis du kommst. Kommst du?",
      "Ich hab {app} einen Brief geschrieben. Ohne Finger. Da gibt’s nämlich eine Diktierfunktion.",
      "Ich sitz bei Schritt {nr} und schau sehnsüchtig in die Ferne. Siehst du mich?",
      "Soll ich lauter gackern? Ich kann lauter gackern."]
};
const KW_LACHT = new Set(["3:1"]); // „Diktierfunktion“: Hühnchen lacht dabei
const kwStufe = tage => tage >= 9 ? 3 : tage >= 5 ? 2 : tage >= 2 ? 1 : 0;
/* Welcher Kurs, welche Stufe, welcher Satz – oder null */
function kwErinnerung() {
  if (!S.onboard) return null;
  const h = heute(), E = kwS().erinnern;
  if (h === S.start || E.aus || (E.ruhe && h < E.ruhe)) return null;
  let best = null;
  for (const k of Object.keys(KURSE)) {
    const z = kwZuletzt(k), n = kwNaechste(k); if (!z || !n || z > h) continue;
    const tage = kwTageZwischen(z, h); if (kwStufe(tage) < 1) continue;
    if (!best || z > best.z) best = { k, z, tage, n };
  }
  if (!best) return null;
  const stufe = kwStufe(best.tage), L = KW_SAETZE[stufe], K = kuKurs(best.k);
  const si = hash32(String(S.seed) + h + best.k) % L.length;
  const satz = L[si].replace(/\{nr\}/g, kwNr(best.k, best.n.id)).replace(/\{titel\}/g, best.n.titel).replace(/\{app\}/g, K.app);
  return { k: best.k, l: best.n.id, nr: kwNr(best.k, best.n.id), titel: best.n.titel, kurs: K.titel, stufe, satz, satzId: stufe + ":" + si, tage: best.tage };
}
/* Tage, an denen etwas Wichtigeres spricht: Update-Tag, Max-Karte, Brief oder Post von Max */
function kwHeuteBesetzt() {
  try { if (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()) return true; } catch (e) { }
  try { if (typeof u2Figur === "function" && u2Figur(false)) return true; } catch (e) { }
  try { // Brief von Max: am Tag, an dem er kommt (liegt er ungelesen länger, darf Hühnchen wieder)
    if (typeof mbBriefFaellig === "function") { const h = heute(); if ([typeof mbGbFaellig === "function" ? mbGbFaellig() : null, mbBriefFaellig()].some(x => x && !x.gelesen && (!x.tag || x.tag === h))) return true; }
  } catch (e) { }
  try { const p = typeof postHeute === "function" && postHeute(); if (p && (p.wer || "max") === "max") return true; } catch (e) { }
  return false;
}
let KW_FLATTERT = "";
function kwKarteHTML(r) {
  // Satz mit Lachen (Max, 29.11.): Hühnchen lacht dabei einmal (huhnLacht, huhnlacht.js); sonst flattert es auf Stufe 3 einmal
  const lacht = KW_LACHT.has(r.satzId);
  const flattern = !lacht && r.stufe === 3 && KW_FLATTERT !== heute() && !REDUCED(); if (r.stufe === 3) KW_FLATTERT = heute();
  return `<section class="abschnitt kw-platz"><div class="huhn-karte kw-karte kw-stufe-${r.stufe}" data-kw-stufe="${r.stufe}" data-k="${r.k}"${lacht ? ' data-kw-lacht="1"' : ""}>${S.huhn ? `<span class="kw-karte-huhn${flattern ? " kw-flattern" : ""}">${huhnSVG({ gr: 76, stimmung: "spricht" })}</span>` : ""}
    <div class="sprechblase kw-blase"><span class="wer">${S.huhn ? "Hühnchen" : esc(r.kurs)}</span><span class="kw-satz">${esc(r.satz)}</span>
      <span class="kw-blase-naechst">Als Nächstes: ${esc(r.titel)}</span>
      <span class="kw-blase-knoepfe"><button class="knopf klein haupt kw-weiter" data-act="kw-weiter" data-k="${r.k}" data-l="${r.l}">Weiter mit Schritt ${r.nr}</button><button class="knopf klein leise kw-spaeter" data-act="kw-spaeter">Später</button></span>
      <button class="link-knopf kw-aus" data-act="kw-aus">Lieber nicht mehr erinnern</button></div></div></section>`;
}
(function () {
  const alt = viewHeute;
  viewHeute = function () {
    let html = alt.apply(this, arguments);
    try {
      if (kwHeuteBesetzt() || html.indexOf("es-frage-platz") >= 0) return html;
      const r = kwErinnerung(); if (!r) return html;
      const karte = kwKarteHTML(r);
      const i = html.indexOf('data-act="huhn-tap"');
      if (i >= 0) { const a = html.lastIndexOf("<section", i), e = html.indexOf("</section>", i); if (a < 0 || e < i) return html; html = html.slice(0, a) + karte + html.slice(e + 10); }
      else if (S.huhn && html.indexOf('id="tf-h"') >= 0) return html; // Hühnchen stellt gerade die Morgenfrage: nach der Antwort
      else { // ohne Hühnchen oder der Figuren-Platz ist besetzt (Fundstück, Kauz): direkt vor „Eintragen“
        const j = html.indexOf('<section class="abschnitt" id="eintragen-heute"'); if (j < 0) return html; html = html.slice(0, j) + karte + html.slice(j); }
      const E = kwS().erinnern; if (E.zuletzt !== heute() || E.stufe !== r.stufe) { E.zuletzt = heute(); E.stufe = r.stufe; speichern(); }
      setTimeout(kwLachArm, 60);
    } catch (e) { console.warn(e); }
    return html;
  };
})();

/* Lachen einmal am Tag, sobald die Karte gut zu sehen ist (danach Endbild mit fröhlichen Augen) */
let KW_GELACHT = "";
function kwLachArm() {
  const k = document.querySelector('#main .kw-karte[data-kw-lacht="1"]'); if (!k || typeof huhnLacht !== "function") return;
  const svg = k.querySelector("svg.huhn"); if (!svg) return;
  if (KW_GELACHT === heute() || REDUCED()) { huhnLacht(svg, { still: true }); return; }
  if (typeof IntersectionObserver === "undefined") { KW_GELACHT = heute(); huhnLacht(svg); return; }
  const io = new IntersectionObserver(es => { const e = es[es.length - 1]; if (!e.isIntersecting || e.intersectionRatio < .6 || document.hidden) return;
    io.disconnect(); if (KW_GELACHT === heute()) return; KW_GELACHT = heute(); setTimeout(() => huhnLacht(svg), 250); }, { threshold: [0, .6, 1] });
  io.observe(k);
}

/* ---------- Aktionen ---------- */
function kwAktion(a, d, el) {
  switch (a) {
    case "kw-erledigt": kuHaken(d.k, d.l, el); return true;
    case "kw-weiter": { const n = kwNaechste(d.k); kursSheet(d.k); if (n) setTimeout(() => lektionSheet(d.k, n.id), 260); return true; }
    case "kw-spaeter": { const E = kwS().erinnern; E.ruhe = tagPlus(heute(), 2); speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); toast("Gut. Übermorgen frag ich wieder."); return true; }
    case "kw-aus": { kwS().erinnern.aus = true; speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); kuListenAuffrischen(); toast("Gut, ich halt den Schnabel. Im Kurs kannst du mich wieder einschalten."); return true; }
    case "kw-an": { const E = kwS().erinnern; E.aus = false; E.ruhe = ""; speichern(); haptik("auswahl"); kuListenAuffrischen(); toast("Abgemacht. Ich sag Bescheid, wenn’s stockt."); return true; }
    case "kw-zum-kurs": { while (SHEETS.length && aktuellesSheet() && aktuellesSheet().dataset.id === "lektion") sheetZu(); if (!aktuellesSheet() || aktuellesSheet().dataset.id !== "kurs") kursSheet(d.k); return true; }
    case "kw-schrank": if (typeof kleiderschrankSheet === "function") kleiderschrankSheet("huhn"); return true;
  }
  return false;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    try { if (kwAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; }
    return alt(a, d, el, ev);
  };
})();
/* Nachtrag für alte Stände: fertige Kurse bekommen Abschluss (Taler, Hut, Urkunde) und Serien-Stempel, ohne Zettel */
(function () {
  try { kwS(); const z = kwLohnPruefen(null, true); if (z.length) speichern(); } catch (e) { }
  // Der erste Aufbau von „Heute“ lief vor dieser Datei: nach dem Laden aller Dateien einmal neu, wenn Weg-Inhalte dazukommen
  setTimeout(() => { try { if (typeof TAB !== "undefined" && TAB === "heute" && !SHEETS.length && kwErinnerung() && !document.querySelector("#main .kw-karte")) render({ halteScroll: true, ohneAnim: true }); } catch (e) { } }, 0);
})();
