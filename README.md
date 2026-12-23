# Arhiva guvernanta.gov.ro

Copie independentă a datelor publice de pe guvernanta.gov.ro, platforma despre companiile de stat din România. Oricine o poate rula, copia și păstra, ca datele să nu se piardă.

Acesta nu este un site oficial al Guvernului României.

Corecturi și cereri privind datele personale: [gata-mentenanta@proton.me](mailto:gata-mentenanta@proton.me)

**Stadiu:** site-ul și baza de date sunt recuperate din [Wayback Machine](https://web.archive.org/web/20261002083210/https://guvernanta.gov.ro/). Datele despre companii și persoane sunt cele din captura din 2 octombrie 2026 și pot fi depășite. Documentele (CV-uri, contracte de mandat, rapoarte de remunerare) sunt în arhivă, cu excepția unuia din 1.316, pe care nu l-am mai găsit. La el, site-ul arată „nepublicat”. Logourile nu mai erau disponibile pe guvernanta.gov.ro: 17 sunt originalele din Wayback Machine, iar 77 sunt luate de pe site-urile oficiale ale companiilor și pot diferi de cele folosite de Guvern. Unde lipsește un logo, site-ul arată inițialele companiei.

Față de original, am scos stema și marcajul Guvernului, Google Analytics și Google Fonts, și am adăugat nota de arhivă independentă, cartonul „Gata mentenanța” de la intrare și banda cu semnătura. Baza de date nu a fost modificată.

Numărătoarea zilelor de „mentenanță” începe pe 23 decembrie 2026, ziua în care [presa a scris](https://www.cotidianul.ro/de-ce-a-devenit-inaccesibila-platforma-care-dezvaluia-salariile-sefilor-din-companiile-de-stat-guvernul-niculescu-invoca-probleme-de-legalitate/) că platforma a devenit inaccesibilă. Dacă site-ul oficial revine, pune data în `MENTENANTA.revenit`, în `site/arhiva.js`, și numărătoarea se oprește.

## Rulează site-ul pe calculatorul tău

Ai nevoie doar de [Python 3](https://www.python.org/downloads/).

1. Apasă **Code → Download ZIP** pe pagina acestui repo și dezarhivează fișierul. Arhiva are câțiva GB. Dacă descărcarea se întrerupe, folosește `git clone --depth 1 ADRESA`.
2. Deschide un terminal în folderul dezarhivat.
3. Rulează `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` (pe Windows, `py` în loc de `python3`).
4. Deschide http://localhost:8000 în browser.

## Salvează o copie

- **Pe calculator:** descarcă ZIP-ul, ca mai sus.
- **Fără internet:** documentele peste 25 MiB sunt în `documente-mari/`, fiindcă unele găzduiri nu le acceptă, iar site-ul le încarcă de pe GitHub. Ca să meargă și fără internet, verifică întâi copia, apoi copiază conținutul `documente-mari/` peste `site/`.
- **Cu tot istoricul:** apasă **Code**, copiază adresa HTTPS și rulează `git clone --mirror ADRESA`.
- **În contul tău de GitHub:** apasă **Fork**.

## Publică propria copie

`site/` este un site static. Îl poți încărca pe orice găzduire de fișiere statice, fără bază de date și fără server special. Pașii, inclusiv varianta fără terminal, sunt în [REPORNESTE.md](REPORNESTE.md).

## Verifică dacă o copie este completă

`python3 unelte/integritate.py verifica`

Comanda compară fiecare fișier din `site/` și `documente-mari/` cu amprenta lui SHA-256 din `SHA256SUMS`. Arată fișierele lipsă, modificate sau adăugate față de lista din aceeași copie. Nu dovedește singură că lista este cea originală: pentru asta, compară `SHA256SUMS` cu cel din repo-ul inițial.

## De unde vin datele

`SURSE.csv` notează, pentru fiecare fișier de date al site-ului (documentele sunt în `DOCUMENTE.csv` și `DOCUMENTE-COMPANII.csv`), adresa de unde a fost luat, data descărcării și modificările făcute.

`LOGOURI.csv` arată, pentru fiecare logo, pagina de unde a fost luat și modificările făcute (de exemplu, conversia în PNG). `sha256_imagine` este amprenta imaginii înainte de publicare, iar `sha256_publicat` este amprenta fișierului din repo. La logourile luate de pe site-urile companiilor ele diferă, pentru că la salvare fișierul a primit o etichetă de proveniență (C2PA), care nu schimbă imaginea.

## Documente identice și documente cu date personale mascate

- **Documentele fără date private** se publică identice cu originalul, octet cu octet.
- **Documentele cu CNP, serie de buletin, adresă de domiciliu, telefon personal sau e-mail personal** se publică în copii în care doar aceste date sunt acoperite vizibil. La fel tratăm adresa unui cabinet sau a unei firme care poate fi și locuință. Site-ul afișează la ele mențiunea „Date personale mascate”. Restul conținutului nu se schimbă.
- **Documentele cu date deja acoperite în original:** Guvernul sau compania acoperise vizual unele date, dar ele se puteau citi din fișier. În copie am scos doar datele ascunse; pagina arată la fel ca originalul.

`DOCUMENTE.csv` are pentru fiecare starea, data descărcării, amprenta SHA-256 a originalului și amprenta fișierului publicat. La documentele identice, cele două amprente sunt egale. La cele mascate, lista arată tipul de date acoperite, fără valori și fără adresa originalului. Aceeași listă se vede pe pagina `mascate.html` a site-ului.

## Documente luate de pe site-urile companiilor

Înainte să recuperăm documentele de pe platformă, am căutat documente pe site-ul oficial al companiei. Cele găsite sunt în `documente-companii/`, separat de cele de pe platformă, și **pot fi alte versiuni sau din alți ani**. Site-ul le arată doar când documentul de pe platformă lipsește, cu această mențiune, și nu le numără printre documentele platformei. `DOCUMENTE-COMPANII.csv` are pentru fiecare documentul de pe platformă căruia ar putea să-i corespundă, sursa și amprentele. Pentru ele se aplică aceleași reguli de mascare, iar scriptul este `unelte/adauga_surse_companii.py`.

Baza de date este în `site/data/registry.json`, iar topul financiar în `site/top_companii.json`.

## Dacă adaugi date

1. Folosește numai surse publice și trece fiecare fișier în `SURSE.csv`.
2. Nu modifica documentele, cu o excepție: maschează vizibil CNP-ul, seria de buletin, adresa de domiciliu, telefonul personal și e-mailul personal (nu pe cel de serviciu) și scoate datele rămase sub o acoperire **înainte** de primul commit. Ce ajunge în istoricul Git rămâne accesibil și după ștergere.
3. Folosește `unelte/adauga_documente.py`, care verifică amprentele și scrie listele.
4. Rulează `python3 unelte/integritate.py actualizeaza`.

## Licență

Instrucțiunile și uneltele din acest repo sunt sub licența MIT (vezi `LICENSE`). Fontul Inter și PDF.js au licențele lor, în `site/vendor/`. Licența MIT nu acoperă codul original al site-ului, documentele, logourile și datele arhivate, care rămân sub regimul sursei lor.
