"""Adaugă în site/ documentele verificate și scrie listele cu amprente.

Folosire:
  python3 unelte/adauga_documente.py ORIGINALE INVENTAR.csv APROBATE.txt [COPII_MASCATE MASCATE.csv]

INVENTAR.csv: cale, bytes, sha256, url_sursa, data (scris la descărcare).
APROBATE.txt: câte o cale pe linie; aceste documente se copiază neschimbate.
MASCATE.csv: cale, tip_date (tipuri separate prin "; ", niciodată valori).
COPII_MASCATE: folderul cu copiile mascate, la aceleași căi ca originalele.

Fișierele peste 25 MiB ajung în documente-mari/, nu în site/, fiindcă unele
găzduiri statice (de exemplu Cloudflare Pages) le refuză. Site-ul le ia de acolo.

Orice problemă oprește totul înainte să se copieze ceva. Rezultatul este
DOCUMENTE.csv (toate documentele) și site/documente.json, citit de site.
"""
import csv
import json
import shutil
import sys
from pathlib import Path

from integritate import RADACINA, amprenta

PREFIX = "CUI_Documente_Companii_Stat/"
MAXIM = 100 * 1024 * 1024  # GitHub refuză fișierele mai mari
MAXIM_SITE = 25 * 1024 * 1024  # Cloudflare Pages refuză fișierele mai mari
TIPURI = {"CNP", "serie de buletin", "adresă de domiciliu", "posibilă adresă de domiciliu", "telefon personal", "e-mail personal",
          "date deja acoperite în original"}  # ascunse vizual de Guvern, dar rămase în fișier
CAMPURI = ["cale", "stare", "tip_date", "sha256_original", "sha256_publicat", "url_sursa", "data"]


def citeste_csv(cale):
    with open(cale, encoding="utf-8", newline="") as f:
        return {r["cale"]: r for r in csv.DictReader(f)}


def cai_din_registru(nod):
    if isinstance(nod, dict):
        nod = nod.values()
    if isinstance(nod, str):
        return {nod} if nod.startswith(PREFIX) and Path(nod).suffix else set()
    return set().union(*map(cai_din_registru, nod)) if hasattr(nod, "__iter__") else set()


def scrie_json(publicate, mari, mascate):
    registru = json.loads((RADACINA / "site/data/registry.json").read_text(encoding="utf-8"))
    total = cai_din_registru(registru)
    continut = {"total": len(total), "publicate": publicate, "mari": mari, "mascate": mascate}
    fisier = RADACINA / "site" / "documente.json"
    if fisier.exists():  # lista scrisă de adauga_surse_companii.py
        continut["companii"] = json.loads(fisier.read_text(encoding="utf-8")).get("companii", [])
    fisier.write_bytes(
        (json.dumps(continut, ensure_ascii=False, indent=1) + "\n").encode("utf-8"))


def main():
    if len(sys.argv) not in (4, 6):
        print(__doc__)
        return 2
    originale = Path(sys.argv[1])
    inventar = citeste_csv(sys.argv[2])
    linii = Path(sys.argv[3]).read_text(encoding="utf-8").splitlines()
    aprobate = {linie for linie in linii if linie.strip()}
    mascate = citeste_csv(sys.argv[5]) if len(sys.argv) == 6 else {}
    copii = Path(sys.argv[4]) if mascate else None

    probleme = [f"ȘI APROBAT, ȘI MASCAT {c}" for c in sorted(aprobate & set(mascate))]
    noi = {}
    for cale in sorted(aprobate | set(mascate)):
        original = originale / cale
        fisier = copii / cale if cale in mascate else original
        tipuri = mascate[cale]["tip_date"].split("; ") if cale in mascate else []
        if not cale.startswith(PREFIX) or ".." in Path(cale).parts:
            probleme.append(f"CALE GREȘITĂ  {cale}")
        elif cale not in inventar:
            probleme.append(f"FĂRĂ INVENTAR {cale}")
        elif not original.is_file() or not fisier.is_file():
            probleme.append(f"LIPSEȘTE      {cale}")
        elif fisier.stat().st_size > MAXIM:
            probleme.append(f"PREA MARE     {cale}")
        elif amprenta(original) != inventar[cale]["sha256"]:
            probleme.append(f"MODIFICAT     {cale}")
        elif cale in mascate and (not set(tipuri) <= TIPURI):
            probleme.append(f"TIP DE DATE NECUNOSCUT {cale}")
        elif cale in mascate and amprenta(fisier) == inventar[cale]["sha256"]:
            probleme.append(f"NEMASCAT      {cale}")
        else:
            rand = inventar[cale]
            noi[cale] = fisier, {
                "cale": cale,
                "stare": "date personale mascate" if tipuri else "identic cu originalul",
                "tip_date": "; ".join(tipuri),
                "sha256_original": rand["sha256"],
                "sha256_publicat": amprenta(fisier),
                # adresa ar duce direct la originalul cu date personale
                "url_sursa": "" if tipuri else rand["url_sursa"],
                "data": rand["data"],
            }
    if probleme:
        print("\n".join(probleme))
        print("Nu am copiat nimic.")
        return 1

    lista = RADACINA / "DOCUMENTE.csv"
    publicate = citeste_csv(lista) if lista.exists() else {}
    for cale, (fisier, rand) in noi.items():
        mare = fisier.stat().st_size > MAXIM_SITE
        destinatie = RADACINA / ("documente-mari" if mare else "site") / cale
        (RADACINA / ("site" if mare else "documente-mari") / cale).unlink(missing_ok=True)
        destinatie.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(fisier, destinatie)
        if amprenta(destinatie) != rand["sha256_publicat"]:
            print(f"COPIE GREȘITĂ {cale}")
            return 1
        publicate[cale] = rand
    ordonate = [publicate[c] for c in sorted(publicate)]
    with lista.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, CAMPURI, lineterminator="\n")
        w.writeheader()
        w.writerows(ordonate)
    json_mascate = [
        {"cale": r["cale"], "tip_date": r["tip_date"].split("; "),
         "sha256_original": r["sha256_original"], "sha256_publicat": r["sha256_publicat"]}
        for r in ordonate if r["tip_date"]
    ]
    mari = [r["cale"] for r in ordonate if (RADACINA / "documente-mari" / r["cale"]).is_file()]
    scrie_json([r["cale"] for r in ordonate], mari, json_mascate)
    print(f"{len(aprobate)} documente identice și {len(mascate)} mascate adăugate. "
          "Rulează acum integritate.py actualizeaza.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
