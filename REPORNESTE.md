# Repornește site-ul

Dacă site-ul dispare, oricine are o copie a acestui repo îl poate reporni. Nu are nevoie de bază de date sau de server propriu.

## Păstrează o copie, acum

- **Fork:** apasă **Fork** sus, pe pagina repo-ului. Copia ajunge în contul tău de GitHub.
- **Pe calculator:** apasă **Code → Download ZIP**. Copia aceasta nu depinde de GitHub, deci e cea mai utilă.

Copia nu se actualizează singură. În fork, apasă din când în când **Sync fork**.

## Publică din nou, fără terminal

1. Fă-ți un fork, ca mai sus.
2. Intră în contul tău [Cloudflare](https://dash.cloudflare.com) (planul gratuit ajunge) și alege **Create application → From Git repository**.
3. Alege fork-ul și apasă **Deploy**. Configurarea e deja în `wrangler.jsonc`.
4. Deschide adresa primită și verifică un document.

## Publică din nou, dintr-un ZIP

Ai nevoie de [Node.js](https://nodejs.org) și de [Python 3](https://www.python.org/downloads/).

1. Dezarhivează și deschide un terminal în dosar.
2. Verifică întâi copia: `python3 unelte/integritate.py verifica`
3. Conectează-te la contul tău Cloudflare: `npx wrangler login`
4. Publică: `npx wrangler deploy`

Pe altă găzduire de fișiere statice, încarcă dosarul `site/`. Dacă găzduirea acceptă fișiere mai mari de 25 MiB, copiază și conținutul `documente-mari/` peste `site/`; altfel, documentele mari se încarcă de pe GitHub.

## Înainte să publici

- Publici în numele tău și răspunzi pentru copia ta. Arhiva conține nume și documente ale unor persoane reale.
- Nu scoate măștile de pe datele personale și păstrează nota că site-ul nu aparține Guvernului.
- Dacă schimbi ceva, spune ce ai schimbat. Amprentele din `SHA256SUMS` arată dacă o copie e identică.
