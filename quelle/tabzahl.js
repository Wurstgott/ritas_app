/* ============================================================
   Rote Zahl an den Tabs (Max, 22.10. 14:06)
   - Zeigt, wie viel es auf einem anderen Tab Neues gibt: Funkeln im Bild (Zuhause),
     neuer Brief von Karin oder ein neues Aktenblatt (Ideen), Brief von Max oder neue Gönn-Karte (Heute, Platz „Neu für dich“).
   - Neues Fundstück (rueckblick.js) → Zuhause: dort trägt die Karte „Meine Sammlung“ und darin das Fach „Fundstücke“ ein „Neu“.
   - Jede Neuigkeit hat einen festen Schlüssel. Wer den Tab ansieht, hat alle seine Schlüssel gesehen → Zahl weg.
   - Der frühere Reiter „Rückblick“ (tagebuch) ist seit 27.12. weg; käme er wieder, bekäme er NIE eine Zahl.
   - Die Tabs werden bei jedem render() neu gebaut: ein MutationObserver hängt die Zahl danach wieder an.
   Zustand: S.tabGesehen = { schluessel: tag }
   ============================================================ */
const TZ_QUELLEN = {
  heute: () => {
    const k = [];
    try { for (const f of [mbGbFaellig(), mbBriefFaellig()]) if (f && !f.gelesen) k.push(`mb:${f.art}:${f.tag}`); } catch (e) { }
    try { if (S.goenn && gkNeu()) k.push(typeof gkNeuId === "function" ? gkNeuId() : "gk:" + S.goenn.ausgestellt); } catch (e) { }
    return k;
  },
  ideen: () => {
    const k = [];
    try { if (bvHeuteNeu()) k.push("bv:" + bvLetzterPosttag(heute())); } catch (e) { }
    try {
      if (hpSiegelWartet()) { const a = hpZustand(), s = hpStatus(a.band); k.push(`hp:${a.band}:${s.sammelBereit ? "s" : ""}${s.bereit.map(b => b.id).join(",")}`); }
    } catch (e) { }
    return k;
  },
  lichtung: () => {
    try { const st = bildSpielStand(); return spieleAktiv().filter(s => !st.erledigt[s.id]).map(s => `sp:${heute()}:${s.id}`); } catch (e) { return []; }
  }
  // tagebuch (Rückblick): bewusst keine Quelle
};
function tzGesehen() { if (!S.tabGesehen || typeof S.tabGesehen !== "object" || Array.isArray(S.tabGesehen)) S.tabGesehen = {}; return S.tabGesehen; }
function tzNeu(tab) { const q = TZ_QUELLEN[tab]; if (!q) return []; const g = tzGesehen(); return q().filter(k => !g[k]); }
function tzAnsehen(tab) {
  const neu = tzNeu(tab); if (!neu.length) return;
  const g = tzGesehen(), h = heute(); neu.forEach(k => g[k] = h);
  const alt = tagPlus(h, -90); for (const k in g) if (!(g[k] >= alt)) delete g[k]; // nicht endlos wachsen
  speichern();
}
/* Puls (Muss 1, 28.11.): nur wenn eine Zahl neu entsteht oder ein neuer Schlüssel dazukommt – einmal, 1,2 s.
   Neu gebaute Tabs (render) bekommen die Zahl still zurück. Gemerkt wird, welche Schlüssel schon gepulst haben
   (eigener Schlüssel, nicht in S: gehört nicht in die Sicherung). */
const TZ_PULS_KEY = "lichtung-v1-tzpuls";
let TZ_PULS = null;
function tzPulsStand() { if (!TZ_PULS) { try { TZ_PULS = JSON.parse(localStorage.getItem(TZ_PULS_KEY) || "{}") || {}; } catch (e) { TZ_PULS = {}; } } return TZ_PULS; }
function tzPulsNeu(tab, keys) {
  const P = tzPulsStand(), alt = Array.isArray(P[tab]) ? P[tab] : [], neu = keys.filter(k => !alt.includes(k));
  if (neu.length) { P[tab] = [...neu, ...alt].slice(0, 40); try { localStorage.setItem(TZ_PULS_KEY, JSON.stringify(P)); } catch (e) { } }
  return neu.length > 0;
}
/* Läuft ein Puls noch und baut render() die Laschen neu, läuft er an derselben Stelle weiter (nicht von vorn) */
const TZ_PULS_T = {};
function tzPulsSetzen(z, tab, start) {
  const t = performance.now(); if (start) TZ_PULS_T[tab] = t;
  const lief = t - (TZ_PULS_T[tab] || -1e9); if (lief >= 1200) return;
  z.style.animationDelay = lief > 0 ? `-${Math.round(lief)}ms` : "";
  z.classList.add("tz-neu"); clearTimeout(z._tzT); z._tzT = setTimeout(() => { z.classList.remove("tz-neu"); z.style.animationDelay = ""; }, 1250 - lief);
}
function tzPulsErlaubt() {
  try { if (REDUCED()) return false; } catch (e) { }
  try { if (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()) return false; } catch (e) { } // Update-Tag: Zahlen ohne Puls
  return true;
}
function tabZahlen() {
  const nav = document.getElementById("tabs"); if (!nav) return;
  if (!S.onboard || LADEFEHLER) { $$(".tab-zahl", nav).forEach(x => x.remove()); return; }
  // Update-Tag vor bzw. während des Rundgangs: keine Zahl (update2.js)
  try { if (typeof u2Still === "function" && u2Still()) { $$(".tab-zahl", nav).forEach(x => x.remove()); return; } } catch (e) { }
  if (TZ_QUELLEN[TAB]) tzAnsehen(TAB); // was gerade zu sehen ist, ist gesehen
  for (const b of $$("button[data-tab]", nav)) {
    const tab = b.dataset.tab, keys = tab === TAB || tab === "tagebuch" ? [] : tzNeu(tab), n = keys.length;
    let z = b.querySelector(":scope > .tab-zahl");
    const name = (b.querySelector(":scope > span:not(.tab-zahl)") || {}).textContent || tab;
    if (!n) { if (z) z.remove(); b.removeAttribute("aria-label"); continue; }
    if (!z) { z = document.createElement("span"); z.className = "tab-zahl"; z.setAttribute("aria-hidden", "true"); b.appendChild(z); }
    if (tzPulsNeu(tab, keys) && tzPulsErlaubt()) tzPulsSetzen(z, tab, true);
    else if (!z.classList.contains("tz-neu") && tzPulsErlaubt()) tzPulsSetzen(z, tab, false);
    const txt = n > 9 ? "9+" : String(n); if (z.textContent !== txt) z.textContent = txt;
    b.setAttribute("aria-label", `${name}, ${n === 1 ? "eine Neuigkeit" : n + " Neuigkeiten"}`);
  }
}
(function tzBeobachten() {
  let raf = 0;
  const plane = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { try { tabZahlen(); } catch (e) { } }); };
  const los = () => {
    const nav = document.getElementById("tabs"); if (!nav) return setTimeout(los, 200);
    new MutationObserver(plane).observe(nav, { childList: true }); // nur die Laschen selbst, nicht unsere Zahl
    plane();
    setInterval(() => { if (!document.hidden) plane(); }, 60e3); // abends kommen neue Spielereien ins Bild
    document.addEventListener("visibilitychange", () => { if (!document.hidden) plane(); });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else setTimeout(los, 0);
})();
