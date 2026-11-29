/* ============================================================
   Hühnchen lacht (29.11., wiederverwendbar): huhnLacht(el) – el = das svg.huhn oder ein Element, in dem es steckt.
   Einmal, 1,3 s: Augen werden fröhliche Bögen, Schnabel geht auf und zu, Körper hüpft zweimal leicht,
   kleine „ha ha“-Striche neben dem Kopf. Danach bleibt das Endbild: fröhliche Augen. Unter „ruhig“ sofort das Endbild.
   CSS: huhnlacht.css. Gibt true zurück, wenn gelacht wurde.
   ============================================================ */
function huhnLacht(el, opt = {}) {
  try {
    if (!el) return false;
    const svg = el.matches && el.matches("svg.huhn") ? el : el.querySelector && el.querySelector("svg.huhn");
    if (!svg || !svg.querySelector(".huhn-augen .froh")) return false;
    svg.classList.add("huhn-froh"); // Endbild
    if (opt.still || (typeof REDUCED === "function" && REDUCED())) return true; // opt.still: nur das Endbild
    if (!svg.querySelector(".huhn-ha")) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "huhn-ha"); g.setAttribute("aria-hidden", "true");
      g.innerHTML = `<path d="M86 22 l6 -5 M89 27 l8 -2" stroke="#9A6A1C" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M84 15 l3 -6 M93 31 l7 1" stroke="#9A6A1C" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      const kopf = svg.querySelector(".huhn-kopf"); (kopf || svg).appendChild(g);
    }
    const dauer = opt.dauer || 1300;
    svg.classList.remove("huhn-lacht"); void svg.getBoundingClientRect(); svg.classList.add("huhn-lacht");
    clearTimeout(svg._huhnLachT); svg._huhnLachT = setTimeout(() => svg.classList.remove("huhn-lacht"), dauer);
    return true;
  } catch (e) { return false; }
}
