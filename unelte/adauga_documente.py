"""Copiază în site/ documentele aprobate, octet cu octet, și le trece amprenta.

Folosire: python3 unelte/adauga_documente.py ORIGINALE INVENTAR.csv APROBATE.txt

INVENTAR.csv este scris la descărcare și are coloanele cale, bytes, sha256,
url_sursa, data. APROBATE.txt are câte o cale pe linie. Un document care nu mai
are amprenta de la descărcare oprește totul, înainte să se copieze ceva.
Rezultatul este DOCUMENTE.csv, cu amprenta și sursa fiecărui document publicat.
"""
import csv
import shutil
import sys
from pathlib import Path

from integritate import RADACINA, amprenta

PREFIX = "CUI_Documente_Companii_Stat/"
MAXIM = 100 * 1024 * 1024  # GitHub refuză fișierele mai mari
CAMPURI = ["cale", "bytes", "sha256", "url_sursa", "data"]


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        return 2
    originale = Path(sys.argv[1])
    with open(sys.argv[2], encoding="utf-8", newline="") as f:
        inventar = {r["cale"]: r for r in csv.DictReader(f)}
    linii = Path(sys.argv[3]).read_text(encoding="utf-8").splitlines()
    aprobate = sorted({linie for linie in linii if linie.strip()})

    probleme = []
    for cale in aprobate:
        sursa = originale / cale
        if not cale.startswith(PREFIX) or ".." in Path(cale).parts:
            probleme.append(f"CALE GREȘITĂ  {cale}")
        elif cale not in inventar:
            probleme.append(f"FĂRĂ INVENTAR {cale}")
        elif not sursa.is_file():
            probleme.append(f"LIPSEȘTE      {cale}")
        elif sursa.stat().st_size > MAXIM:
            probleme.append(f"PREA MARE     {cale}")
        elif amprenta(sursa) != inventar[cale]["sha256"]:
            probleme.append(f"MODIFICAT     {cale}")
    if probleme:
        print("\n".join(probleme))
        print("Nu am copiat nimic.")
        return 1

    lista = RADACINA / "DOCUMENTE.csv"
    publicate = {}
    if lista.exists():
        with lista.open(encoding="utf-8", newline="") as f:
            publicate = {r["cale"]: r for r in csv.DictReader(f)}
    for cale in aprobate:
        destinatie = RADACINA / "site" / cale
        destinatie.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(originale / cale, destinatie)
        if amprenta(destinatie) != inventar[cale]["sha256"]:
            print(f"COPIE GREȘITĂ {cale}")
            return 1
        publicate[cale] = {c: inventar[cale][c] for c in CAMPURI}
    with lista.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, CAMPURI, lineterminator="\n")
        w.writeheader()
        w.writerows(publicate[c] for c in sorted(publicate))
    print(f"{len(aprobate)} documente copiate neschimbate. Rulează acum integritate.py actualizeaza.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
