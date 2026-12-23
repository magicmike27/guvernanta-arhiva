/* Adăugat de arhiva independentă: ce documente sunt publicate și care au date personale mascate. */
(() => {
  const arhiva = fetch("documente.json", { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  arhiva.catch(() => {});

  // Fișierele peste 25 MiB nu încap pe unele găzduiri: le luăm din repo, dacă nu sunt lângă site.
  const DOCUMENTE_MARI = "https://raw.githubusercontent.com/magicmike27/guvernanta-arhiva/main/documente-mari/";

  const text = (parinte, eticheta, continut) => {
    const el = document.createElement(eticheta);
    el.textContent = continut;
    parinte.append(el);
    return el;
  };

  const nota = document.querySelector(".arhiva-nota");

  // De câte zile e închis site-ul oficial. Când revine, pune în `revenit` data revenirii („AAAA-LL-ZZ”) și numărătoarea se oprește.
  const MENTENANTA = { inceput: "2026-12-23", revenit: null };
  const aziInRomania = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const zile = Math.max(0, Math.round((Date.parse(MENTENANTA.revenit || aziInRomania()) - Date.parse(MENTENANTA.inceput)) / 864e5));
  const durata = zile === 1 ? "1 zi" : `${zile.toLocaleString("ro-RO")} ${zile === 0 || (zile % 100 > 0 && zile % 100 < 20) ? "" : "de "}zile`;
  const contor = MENTENANTA.revenit ? ["Site-ul oficial a fost jos pentru „mentenanță” ", durata, ""]
    : zile ? ["Site-ul oficial e jos pentru „mentenanță” de ", durata, ""]
      : ["Site-ul oficial e jos pentru „mentenanță” de ", "azi", ", 23 decembrie 2026"];
  const puneContor = (parinte, inainteDe) => {
    const el = document.createElement("span");
    el.className = "arhiva-contor";
    el.append(contor[0]);
    text(el, "strong", contor[1]);
    el.append(contor[2]);
    parinte.insertBefore(el, inainteDe);
  };
  if (nota) puneContor(nota, nota.firstChild);
  const directPeSite = document.querySelector(".intro-direct");
  if (directPeSite) puneContor(directPeSite.parentNode, directPeSite);
  if (nota) {
    arhiva.then(({ total, publicate, companii = [] }) => {
      const numar = n => n.toLocaleString("ro-RO");
      const stare = publicate.length === total ? `Toate cele ${numar(total)} de documente sunt publicate.`
        : publicate.length ? `Documente publicate: ${numar(publicate.length)} din ${numar(total)}. ${total - publicate.length === 1 ? "Unul nu este publicat" : `Celelalte ${numar(total - publicate.length)} nu sunt publicate`}: au date de lămurit sau nu au fost găsite.`
          : `Cele ${numar(total)} de documente urmează după recuperare și verificare.`;
      const inPlus = companii.length ? ` În repo sunt și ${numar(companii.length)} de documente luate de pe site-urile companiilor.` : "";
      text(nota, "span", stare + inPlus).className = "arhiva-stare";
    }).catch(() => {});
  }

  const tabel = document.getElementById("documenteMascate");
  if (tabel) {
    const stare = document.getElementById("documenteMascateStare");
    arhiva.then(({ mascate: platforma, companii = [] }) => {
      const mascate = [...platforma, ...companii.filter(d => d.tip_date.length)];
      stare.textContent = mascate.length ? `Documente mascate: ${mascate.length}` : "Niciun document mascat nu este publicat deocamdată.";
      tabel.hidden = !mascate.length;
      for (const d of mascate) {
        const rand = tabel.tBodies[0].insertRow();
        const celula = rand.insertCell();
        const legatura = text(celula, "a", d.cale.split("/").slice(1).join("/"));
        legatura.href = (d.mare ? DOCUMENTE_MARI : "") + d.cale.split("/").map(encodeURIComponent).join("/");
        if (d.pentru) text(celula, "small", " (de pe site-ul companiei)");
        rand.insertCell().textContent = d.tip_date.join(", ");
        text(rand.insertCell(), "code", d.sha256_original);
        text(rand.insertCell(), "code", d.sha256_publicat);
      }
    }).catch(() => { stare.textContent = "Lista nu a putut fi încărcată."; });
  }

  // Butoanele documentelor care nu sunt publicate spun asta înainte de click.
  arhiva.then(({ publicate, companii = [] }) => {
    const publice = new Set(publicate);
    const deLaCompanii = new Set(companii.flatMap(d => d.pentru));
    const caleDocument = url => {
      const cale = decodeURIComponent(new URL(url, location.href).pathname);
      return cale.slice(Math.max(0, cale.indexOf("CUI_Documente_Companii_Stat/")));
    };
    const marcheaza = () => {
      for (const buton of document.querySelectorAll("[data-document-url]:not([data-arhiva])")) {
        const cale = caleDocument(buton.dataset.documentUrl);
        const stare = publice.has(cale) ? "publicat" : deLaCompanii.has(cale) ? "de la companie" : "nepublicat";
        buton.dataset.arhiva = stare;
        if (stare === "publicat") continue;
        const actiune = buton.querySelector("em");
        if (actiune) actiune.textContent = stare;
        else text(buton, "span", ` · ${stare}`).className = "arhiva-semn";
      }
    };
    marcheaza();
    new MutationObserver(marcheaza).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});

  if (typeof openDocument !== "function") return;
  const deschide = openDocument;
  let cerere = 0;
  openDocument = async (url, titlu) => {
    const aceasta = ++cerere;
    const dialog = document.getElementById("documentDialog");
    dialog.classList.remove("document-lipsa");
    document.getElementById("documentNota")?.remove();
    const cale = decodeURIComponent(new URL(url, location.href).pathname);
    const alDocumentului = x => cale.endsWith(`/${x}`);
    const arata = (continut, cuLista) => {
      const p = document.createElement("p");
      p.id = "documentNota";
      p.className = "document-nota";
      p.append(continut);
      if (cuLista) { p.append(" "); text(p, "a", "Vezi lista și amprentele").href = "mascate.html"; }
      document.getElementById("documentDialogTitle").after(p);
    };
    arhiva.then(({ publicate, mascate, companii = [] }) => {
      if (aceasta !== cerere) return;
      const alCompaniei = companii.find(x => alDocumentului(x.cale));
      if (alCompaniei) {
        arata("Luat de pe site-ul companiei, nu de pe guvernanta.gov.ro. Poate fi altă versiune."
          + (alCompaniei.tip_date.length ? ` Date personale mascate: ${alCompaniei.tip_date.join(", ")}.` : ""), alCompaniei.tip_date.length > 0);
        return;
      }
      if (!publicate.some(alDocumentului)) {
        dialog.classList.add("document-lipsa");
        arata("Documentul nu este în arhivă: are date de lămurit sau nu a fost găsit.");
        const gasite = companii.filter(x => x.pentru.some(alDocumentului));
        if (gasite.length) {
          const p = document.getElementById("documentNota");
          text(p, "strong", " Pe site-ul companiei am găsit documente care ar putea corespunde, poate în altă versiune:");
          const lista = document.createElement("ul");
          for (const x of gasite) {
            const nume = x.cale.split("/").pop().replace(/-[0-9a-f]{8}\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
            const buton = text(text(lista, "li", ""), "button", /^[0-9a-f]{16,}$/i.test(nume) ? titlu || "Document" : nume);
            buton.type = "button";
            buton.addEventListener("click", () => openDocument(x.cale.split("/").map(encodeURIComponent).join("/"), buton.textContent));
          }
          p.append(lista);
        }
        return;
      }
      const d = mascate.find(x => alDocumentului(x.cale));
      if (d) arata(`Date personale mascate: ${d.tip_date.join(", ")}.`, true);
    }).catch(() => { if (aceasta === cerere) arata("Nu am putut verifica starea documentului în arhivă."); });
    const mare = await arhiva.then(({ mari, companii = [] }) =>
      [...mari, ...companii.filter(x => x.mare).map(x => x.cale)].find(alDocumentului)).catch(() => {});
    if (mare && !(await fetch(url, { method: "HEAD" }).catch(() => ({}))).ok) {
      url = DOCUMENTE_MARI + mare.split("/").map(encodeURIComponent).join("/");
    }
    if (aceasta === cerere) return deschide(url, titlu);
  };
})();
