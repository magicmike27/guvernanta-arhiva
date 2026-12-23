/* Adăugat de arhiva independentă: arată ce documente au date personale mascate. */
(() => {
  const lista = fetch("documente-mascate.json", { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  lista.catch(() => {});

  const text = (parinte, eticheta, continut) => {
    const el = document.createElement(eticheta);
    el.textContent = continut;
    parinte.append(el);
    return el;
  };

  const tabel = document.getElementById("documenteMascate");
  if (tabel) {
    const stare = document.getElementById("documenteMascateStare");
    lista.then(documente => {
      stare.textContent = documente.length ? `Documente mascate: ${documente.length}` : "Niciun document mascat nu este publicat deocamdată.";
      tabel.hidden = !documente.length;
      for (const d of documente) {
        const rand = tabel.tBodies[0].insertRow();
        const legatura = text(rand.insertCell(), "a", d.cale.split("/").slice(1).join("/"));
        legatura.href = d.cale.split("/").map(encodeURIComponent).join("/");
        rand.insertCell().textContent = d.tip_date.join(", ");
        text(rand.insertCell(), "code", d.sha256_original);
        text(rand.insertCell(), "code", d.sha256_publicat);
      }
    }).catch(() => { stare.textContent = "Lista nu a putut fi încărcată."; });
  }

  if (typeof openDocument !== "function") return;
  const deschide = openDocument;
  let cerere = 0;
  openDocument = (url, titlu) => {
    const aceasta = ++cerere;
    document.getElementById("documentMascatNota")?.remove();
    const cale = decodeURIComponent(new URL(url, location.href).pathname);
    const arata = continut => {
      if (aceasta !== cerere) return;
      const nota = document.createElement("p");
      nota.id = "documentMascatNota";
      nota.className = "document-mascat-nota";
      nota.append(continut, " ");
      const legatura = text(nota, "a", "Vezi lista și amprentele");
      legatura.href = "mascate.html";
      document.getElementById("documentDialogTitle").after(nota);
    };
    lista.then(documente => {
      const d = documente.find(x => cale.endsWith(`/${x.cale}`));
      if (d) arata(`Date personale mascate: ${d.tip_date.join(", ")}.`);
    }).catch(() => arata("Nu am putut verifica dacă documentul are date personale mascate."));
    return deschide(url, titlu);
  };
})();
