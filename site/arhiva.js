/* Adăugat de arhiva independentă: ce documente sunt publicate și care au date personale mascate. */
(() => {
  const arhiva = fetch("documente.json", { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  arhiva.catch(() => {});

  const text = (parinte, eticheta, continut) => {
    const el = document.createElement(eticheta);
    el.textContent = continut;
    parinte.append(el);
    return el;
  };

  const nota = document.querySelector(".arhiva-nota");
  if (nota) {
    arhiva.then(({ total, publicate }) => {
      const numar = n => n.toLocaleString("ro-RO");
      const stare = publicate.length === total ? `Toate cele ${numar(total)} de documente sunt publicate.`
        : publicate.length ? `Documente publicate: ${numar(publicate.length)} din ${numar(total)}. Restul urmează după recuperare și verificare.`
          : `Cele ${numar(total)} de documente urmează după recuperare și verificare.`;
      text(nota, "span", stare).className = "arhiva-stare";
    }).catch(() => {});
  }

  const tabel = document.getElementById("documenteMascate");
  if (tabel) {
    const stare = document.getElementById("documenteMascateStare");
    arhiva.then(({ mascate }) => {
      stare.textContent = mascate.length ? `Documente mascate: ${mascate.length}` : "Niciun document mascat nu este publicat deocamdată.";
      tabel.hidden = !mascate.length;
      for (const d of mascate) {
        const rand = tabel.tBodies[0].insertRow();
        const legatura = text(rand.insertCell(), "a", d.cale.split("/").slice(1).join("/"));
        legatura.href = d.cale.split("/").map(encodeURIComponent).join("/");
        rand.insertCell().textContent = d.tip_date.join(", ");
        text(rand.insertCell(), "code", d.sha256_original);
        text(rand.insertCell(), "code", d.sha256_publicat);
      }
    }).catch(() => { stare.textContent = "Lista nu a putut fi încărcată."; });
  }

  // Fișierele peste 25 MiB nu încap pe unele găzduiri: le luăm din repo, dacă nu sunt lângă site.
  const DOCUMENTE_MARI = "https://raw.githubusercontent.com/magicmike27/guvernanta-arhiva/main/documente-mari/";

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
    arhiva.then(({ publicate, mascate }) => {
      if (aceasta !== cerere) return;
      if (!publicate.some(alDocumentului)) {
        dialog.classList.add("document-lipsa");
        arata("Documentul nu este încă în arhivă. Îl publicăm după ce îl recuperăm și îl verificăm.");
        return;
      }
      const d = mascate.find(x => alDocumentului(x.cale));
      if (d) arata(`Date personale mascate: ${d.tip_date.join(", ")}.`, true);
    }).catch(() => { if (aceasta === cerere) arata("Nu am putut verifica starea documentului în arhivă."); });
    const mare = await arhiva.then(({ mari }) => mari.find(alDocumentului)).catch(() => {});
    if (mare && !(await fetch(url, { method: "HEAD" }).catch(() => ({}))).ok) {
      url = DOCUMENTE_MARI + mare.split("/").map(encodeURIComponent).join("/");
    }
    if (aceasta === cerere) return deschide(url, titlu);
  };
})();
