# Arhiva guvernanta.gov.ro

Copie independentă a datelor publice de pe guvernanta.gov.ro, platforma despre companiile de stat din România. Oricine o poate rula, copia și păstra, ca datele să nu se piardă.

Acesta nu este un site oficial al Guvernului României.

**Stadiu:** datele sunt în curs de recuperare. Folderul `site/` conține deocamdată doar o pagină provizorie.

## Rulează site-ul pe calculatorul tău

Ai nevoie doar de [Python 3](https://www.python.org/downloads/).

1. Apasă **Code → Download ZIP** pe pagina acestui repo și dezarhivează fișierul.
2. Deschide un terminal în folderul dezarhivat.
3. Rulează `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` (pe Windows, `py` în loc de `python3`).
4. Deschide http://localhost:8000 în browser.

## Salvează o copie

- **Pe calculator:** descarcă ZIP-ul, ca mai sus.
- **Cu tot istoricul:** apasă **Code**, copiază adresa HTTPS și rulează `git clone --mirror ADRESA`.
- **În contul tău de GitHub:** apasă **Fork**.

## Publică propria copie

`site/` este un site static. Îl poți încărca pe orice găzduire de fișiere statice, fără bază de date și fără server special.

## Verifică dacă o copie este completă

`python3 unelte/integritate.py verifica`

Comanda compară fiecare fișier din `site/` cu amprenta lui SHA-256 din `SHA256SUMS`. Arată fișierele lipsă, modificate sau adăugate față de lista din aceeași copie. Nu dovedește singură că lista este cea originală: pentru asta, compară `SHA256SUMS` cu cel din repo-ul inițial.

## De unde vin datele

`SURSE.csv` notează, pentru fiecare fișier de date sau document, adresa de unde a fost luat, data descărcării și modificările făcute.

## Dacă adaugi date

1. Folosește numai surse publice și trece fiecare fișier în `SURSE.csv`.
2. Ascunde CNP-urile, adresele de acasă, telefoanele, e-mailurile personale și semnăturile **înainte** de primul commit. Ce ajunge în istoricul Git rămâne accesibil și după ștergere.
3. Rulează `python3 unelte/integritate.py actualizeaza`.

## Licență

Codul este sub licența MIT (vezi `LICENSE`). Licența nu acoperă documentele și datele arhivate, care rămân sub regimul sursei lor.
