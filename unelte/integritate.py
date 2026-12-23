"""Scrie sau verifică amprentele SHA-256 ale fișierelor din site/ și documente-mari/.

Folosire: python3 unelte/integritate.py verifica | actualizeaza
"""
import hashlib
import sys
from pathlib import Path

RADACINA = Path(__file__).resolve().parent.parent
LISTA = RADACINA / "SHA256SUMS"


def amprenta(cale):
    h = hashlib.sha256()
    with cale.open("rb") as f:
        while bucata := f.read(1 << 20):
            h.update(bucata)
    return h.hexdigest()


def calculeaza():
    return {
        p.relative_to(RADACINA).as_posix(): amprenta(p)
        for dosar in ("documente-mari", "site")
        for p in sorted((RADACINA / dosar).rglob("*"))
        if p.is_file() and p.name != ".DS_Store" and not p.name.startswith("._")  # fișiere create de macOS
    }


def main():
    comanda = sys.argv[1] if len(sys.argv) == 2 else ""
    if comanda == "actualizeaza":
        acum = calculeaza()
        LISTA.write_bytes("".join(f"{h}  {n}\n" for n, h in acum.items()).encode("utf-8"))
        print(f"{len(acum)} fișiere trecute în SHA256SUMS.")
        return 0
    if comanda != "verifica":
        print(__doc__)
        return 2
    acum = calculeaza()
    salvat = {}
    for linie in LISTA.read_text(encoding="utf-8").splitlines():
        h, nume = linie.split("  ", 1)
        salvat[nume] = h
    probleme = [f"LIPSEȘTE   {n}" for n in salvat if n not in acum]
    probleme += [f"MODIFICAT  {n}" for n in salvat if n in acum and acum[n] != salvat[n]]
    probleme += [f"ÎN PLUS    {n}" for n in acum if n not in salvat]
    print("\n".join(probleme) or f"Copie completă: {len(salvat)} fișiere verificate.")
    return 1 if probleme else 0


if __name__ == "__main__":
    sys.exit(main())
