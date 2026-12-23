/* Cartonul de mentenanță se dezlipește ca un sticker, apoi apare site-ul. */
(() => {
  const radacina = document.documentElement;
  if (!radacina.classList.contains("cu-intro")) return;
  const $ = s => document.querySelector(s);
  const intro = $(".intro"), carton = $(".intro-carton"), fata = $(".intro-fata");
  const colt = $(".intro-colt"), foaie = $("#introFoaie"), umbra = $("#introUmbra"), lumina = $("#introLumina");
  const RAZA = 28;
  let w = 0, h = 0, contur = [], cadru = 0, pornit = false, ridicat = 0, dinTastatura = false;

  /* Direcția în care se trage colțul din dreapta sus: întâi 45°, apoi spre colțul opus. */
  const directie = t => {
    const start = Math.PI * 0.75, final = Math.PI - Math.atan2(h, w) * 0.8;
    const a = start + (final - start) * t;
    return [Math.cos(a), Math.sin(a)];
  };

  function masoara() {
    w = fata.offsetWidth; h = fata.offsetHeight; contur = [];
    const arc = (cx, cy, de) => {
      for (let i = 0; i <= 10; i++) {
        const a = de + (Math.PI / 2) * (i / 10);
        contur.push([cx + RAZA * Math.cos(a), cy + RAZA * Math.sin(a)]);
      }
    };
    arc(w - RAZA, RAZA, -Math.PI / 2); arc(w - RAZA, h - RAZA, 0);
    arc(RAZA, h - RAZA, Math.PI / 2); arc(RAZA, RAZA, Math.PI);
  }

  /* Partea conturului aflată de o parte a liniei de îndoire. */
  function taie(distanta) {
    const rezultat = [];
    contur.forEach((p, i) => {
      const q = contur[(i + 1) % contur.length], a = distanta(p), b = distanta(q);
      if (a >= 0) rezultat.push(p);
      if (a >= 0 !== b >= 0) {
        const k = a / (a - b);
        rezultat.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
      }
    });
    return rezultat;
  }

  function deseneaza(indoire, t = 0) {
    const [ux, uy] = directie(t);
    const pana = p => (p[0] - w) * ux + p[1] * uy - indoire;
    const ramas = taie(pana);
    fata.style.clipPath = ramas.length > 2 ? `polygon(${ramas.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})` : "polygon(0 0,0 0,0 0)";
    const rasfrant = taie(p => -pana(p)).map(p => { const d = pana(p); return [p[0] - 2 * d * ux, p[1] - 2 * d * uy]; });
    const d = rasfrant.length > 2 ? `M${rasfrant.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z` : "";
    foaie.setAttribute("d", d); umbra.setAttribute("d", d);
    /* Lumina urmează îndoirea, ca foaia să pară rulată. */
    const latime = Math.min(indoire, 190), x = w + ux * indoire, y = uy * indoire;
    for (const [k, v] of Object.entries({ x1: x, y1: y, x2: x + ux * latime, y2: y + uy * latime })) lumina.setAttribute(k, v.toFixed(1));
  }

  const repaus = () => Math.min(w, h) * 0.17 + 14;
  const capat = () => { const [ux, uy] = directie(1); return Math.max(...contur.map(p => (p[0] - w) * ux + p[1] * uy)) + 2; };

  function anima(durata, pas, gata) {
    cancelAnimationFrame(cadru);
    let start;
    const ruleaza = acum => {
      start ??= acum;
      const t = Math.min(1, (acum - start) / durata);
      pas(t);
      if (t < 1) cadru = requestAnimationFrame(ruleaza); else gata?.();
    };
    cadru = requestAnimationFrame(ruleaza);
  }
  const lin = t => 1 - (1 - t) ** 3;
  const inOut = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

  function ridica(tinta, durata) {
    if (pornit) return;
    const de = ridicat;
    anima(durata, t => { ridicat = de + (tinta - de) * lin(t); deseneaza(repaus() * ridicat); });
  }

  /* Cadranul navy vine spre privitor: crește până acoperă ecranul și ajunge atunci la opacitate 0. */
  function creste() {
    const spate = $(".intro-spate"), r = spate.getBoundingClientRect();
    const x = innerWidth / 2 - (r.left + r.width / 2), y = innerHeight / 2 - (r.top + r.height / 2);
    const scara = Math.max(innerWidth / r.width, innerHeight / r.height);
    $(".intro-fundal").animate({ opacity: [1, 0] }, { duration: 1100, easing: "ease-in-out", fill: "forwards" });
    return spate.animate(
      { transform: ["none", `translate(${x}px,${y}px) scale(${scara})`], opacity: [1, 0] },
      { duration: 1500, easing: "cubic-bezier(.45,0,.4,1)", fill: "forwards" });
  }

  function intra(iesire) {
    try { sessionStorage.setItem("introVazut", "1"); } catch {}
    /* Pagina se așază sub carton înainte de animație, ca să nu tresară la final. */
    radacina.classList.add("intro-pleaca");
    for (const el of document.querySelectorAll("[data-sub-intro]")) el.inert = false;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      iesire().finished.finally(() => {
        radacina.classList.remove("cu-intro", "intro-pleaca");
        intro.remove();
        document.removeEventListener("keydown", tasta);
        if (dinTastatura) $("#pageTitle")?.focus({ preventScroll: true });
      });
    }));
  }

  function dezlipeste() {
    if (pornit) return;
    pornit = true;
    intro.classList.add("porneste");
    const de = repaus() * ridicat, la = capat();
    anima(1450, t => {
      const e = 0.55 * inOut(t) + 0.45 * t * t;
      deseneaza(de + (la - de) * e, e);
    }, () => {
      fata.style.visibility = "hidden";
      colt.style.willChange = "transform,opacity";
      /* Foaia s-a desprins de tot: continuă în aceeași direcție și cade. */
      anima(520, t => {
        colt.style.transform = `translate(${-t * w * 0.4}px,${(t * 0.25 + t * t * 0.55) * h}px)`;
        colt.style.opacity = 1 - t * t;
      }, () => { colt.remove(); setTimeout(() => intra(creste), 900); });
    });
  }

  function direct() {
    if (pornit) return;
    pornit = true; cancelAnimationFrame(cadru);
    intra(() => intro.animate({ opacity: [1, 0] }, { duration: 500, easing: "ease", fill: "forwards" }));
  }
  function tasta(e) { if (e.key === "Escape") { dinTastatura = true; direct(); } }

  for (const el of document.body.children) {
    if (el !== intro && !["SCRIPT", "DIALOG"].includes(el.tagName)) { el.dataset.subIntro = ""; el.inert = true; }
  }
  carton.addEventListener("click", e => { dinTastatura = e.detail === 0; dezlipeste(); });
  carton.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") ridica(1.35, 350); });
  carton.addEventListener("pointerleave", () => ridica(1, 450));
  $(".intro-direct").addEventListener("click", e => { e.preventDefault(); dinTastatura = e.detail === 0; direct(); });
  document.addEventListener("keydown", tasta);
  addEventListener("resize", () => { if (!pornit) { masoara(); deseneaza(repaus() * ridicat); } });
  masoara(); deseneaza(0);
  ridica(1, 1100);
  document.fonts?.ready.then(() => { if (!pornit) masoara(); });
})();
