"""Adaugă documente luate de pe site-urile oficiale ale companiilor.

Folosire:
  python3 unelte/adauga_surse_companii.py ORIGINALE INVENTAR.csv APROBATE.txt COPII_MASCATE MASCATE.csv

Nu sunt fișierele de pe guvernanta.gov.ro și pot fi alte versiuni, așa că stau
separat, în documente-companii/, și nu se numără la documentele platformei.

INVENTAR.csv: cale, sha256, url_sursa, pagina_sursa, data, document_platforma, potrivire.
O cale poate apărea pe mai multe rânduri, câte unul pentru fiecare document de pe platformă.
Rândurile cu „de verificat” la potrivire sunt sărite: nu e sigur al cui e documentul.
APROBATE.txt și MASCATE.csv: ca la adauga_documente.py, dar cu căi CUI/fișier.

Orice problemă oprește totul înainte să se copieze ceva. Rezultatul este
DOCUMENTE-COMPANII.csv și lista „companii” din site/documente.json.
"""
import csv
import json
import shutil
import sys
from pathlib import Path

from adauga_documente import MAXIM, MAXIM_SITE, TIPURI, citeste_csv
from integritate import RADACINA, amprenta

PREFIX = "documente-companii/"
CAMPURI = ["cale", "document_platforma", "stare", "tip_date", "sha256_original",
           "sha256_publicat", "url_sursa", "pagina_sursa", "data"]


def main():
    if len(sys.argv) != 6:
        print(__doc__)
        return 2
    originale, copii = Path(sys.argv[1]), Path(sys.argv[4])
    aprobate = {x for x in Path(sys.argv[3]).read_text(encoding="utf-8").splitlines() if x.strip()}
    mascate = citeste_csv(sys.argv[5])
    lista = RADACINA / "DOCUMENTE-COMPANII.csv"
    randuri = {}
    if lista.exists():
        with lista.open(encoding="utf-8", newline="") as f:
            randuri = {(r["cale"], r["document_platforma"]): r for r in csv.DictReader(f)}

    probleme, fisiere = [f"ȘI APROBAT, ȘI MASCAT {c}" for c in sorted(aprobate & set(mascate))], {}
    with open(sys.argv[2], encoding="utf-8", newline="") as f:
        inventar = [r for r in csv.DictReader(f)
                    if r["cale"] in aprobate | set(mascate) and "de verificat" not in r["potrivire"]]
    for r in inventar:
        cale, mascat = r["cale"], r["cale"] in mascate
        fisier = (copii if mascat else originale) / cale
        tipuri = mascate[cale]["tip_date"].split("; ") if mascat else []
        if ".." in Path(cale).parts or Path(cale).is_absolute():
            probleme.append(f"CALE GREȘITĂ  {cale}")
        elif not fisier.is_file():
            probleme.append(f"LIPSEȘTE      {cale}")
        elif fisier.stat().st_size > MAXIM:
            probleme.append(f"PREA MARE     {cale}")
        elif not set(tipuri) <= TIPURI:
            probleme.append(f"TIP DE DATE NECUNOSCUT {cale}")
        elif (amprenta(fisier) == r["sha256"]) == mascat:
            probleme.append(f"{'NEMASCAT ' if mascat else 'MODIFICAT'}     {cale}")
        else:
            fisiere[cale] = fisier
            randuri[PREFIX + cale, r["document_platforma"]] = {
                "cale": PREFIX + cale,
                "document_platforma": r["document_platforma"],
                "stare": "date personale mascate" if mascat else "identic cu originalul",
                "tip_date": "; ".join(tipuri),
                "sha256_original": r["sha256"],
                "sha256_publicat": amprenta(fisier),
                # adresele ar duce direct la originalul cu date personale
                "url_sursa": "" if mascat else r["url_sursa"],
                "pagina_sursa": "" if mascat else r["pagina_sursa"],
                "data": r["data"][:10],
            }
    if probleme:
        print("\n".join(probleme))
        print("Nu am copiat nimic.")
        return 1

    for cale, fisier in fisiere.items():
        mare = fisier.stat().st_size > MAXIM_SITE
        destinatie = RADACINA / ("documente-mari" if mare else "site") / PREFIX / cale
        destinatie.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(fisier, destinatie)
    ordonate = [randuri[k] for k in sorted(randuri)]
    with lista.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, CAMPURI, lineterminator="\n")
        w.writeheader()
        w.writerows(ordonate)

    documente = {}
    for r in ordonate:
        d = documente.setdefault(r["cale"], {
            "cale": r["cale"], "pentru": [], "tip_date": r["tip_date"].split("; ") if r["tip_date"] else [],
            "sha256_original": r["sha256_original"], "sha256_publicat": r["sha256_publicat"],
            "url_sursa": r["url_sursa"], "mare": (RADACINA / "documente-mari" / r["cale"]).is_file()})
        d["pentru"].append(r["document_platforma"])
    cale_json = RADACINA / "site" / "documente.json"
    continut = json.loads(cale_json.read_text(encoding="utf-8"))
    continut["companii"] = list(documente.values())
    cale_json.write_bytes((json.dumps(continut, ensure_ascii=False, indent=1) + "\n").encode("utf-8"))
    print(f"{len(fisiere)} documente adăugate, {len(documente)} în total. Rulează acum integritate.py actualizeaza.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
