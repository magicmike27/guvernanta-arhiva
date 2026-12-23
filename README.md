# Arhiva guvernanta.gov.ro

Copie independentă a datelor publice de pe guvernanta.gov.ro, platforma despre companiile de stat din România. Oricine o poate rula, copia și păstra, ca datele să nu se piardă.

Acesta nu este un site oficial al Guvernului României.

**Stadiu:** site-ul și baza de date sunt recuperate din [Wayback Machine](https://web.archive.org/web/20261002083210/https://guvernanta.gov.ro/). Datele despre companii și persoane sunt cele din captura din 2 octombrie 2026 și pot fi depășite. Lipsesc deocamdată logourile companiilor și documentele: CV-uri, contracte de mandat și rapoarte de remunerare. Până când le adăugăm, site-ul spune la fiecare că nu este încă în arhivă.

Față de original, am scos stema și marcajul Guvernului, Google Analytics și Google Fonts, și am adăugat nota de arhivă independentă, cartonul „Gata mentenanța” de la intrare și banda cu semnătura. Baza de date nu a fost modificată.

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

## Documente identice și documente cu date personale mascate

- **Documentele fără date private** se publică identice cu originalul, octet cu octet.
- **Documentele cu CNP, serie de buletin, adresă de domiciliu sau telefon personal** se publică în copii în care doar aceste date sunt acoperite vizibil. Site-ul afișează la ele mențiunea „Date personale mascate”. Restul conținutului nu se schimbă.

La publicarea documentelor, `DOCUMENTE.csv` va avea pentru fiecare starea, data descărcării, amprenta SHA-256 a originalului și amprenta fișierului publicat. La documentele identice, cele două amprente sunt egale. La cele mascate, lista arată tipul de date acoperite, fără valori și fără adresa originalului. Aceeași listă se vede pe pagina `mascate.html` a site-ului.

Baza de date este în `site/data/registry.json`, iar topul financiar în `site/top_companii.json`.

## Dacă adaugi date

1. Folosește numai surse publice și trece fiecare fișier în `SURSE.csv`.
2. Nu modifica documentele, cu o singură excepție: maschează vizibil CNP-ul, seria de buletin, adresa de domiciliu și telefonul personal **înainte** de primul commit. Ce ajunge în istoricul Git rămâne accesibil și după ștergere.
3. Folosește `unelte/adauga_documente.py`, care verifică amprentele și scrie listele.
4. Rulează `python3 unelte/integritate.py actualizeaza`.

## Licență

Instrucțiunile și uneltele din acest repo sunt sub licența MIT (vezi `LICENSE`). Fontul Inter și PDF.js au licențele lor, în `site/vendor/`. Licența MIT nu acoperă codul original al site-ului, documentele și datele arhivate, care rămân sub regimul sursei lor.
