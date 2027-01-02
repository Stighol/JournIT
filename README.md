# JournIT

En enkel journal for telefonen. Stjerner, sinnsstemning, vær, notater, gjøremål og tanker, dag for dag.

Alt du skriver blir liggende i nettleserens database på telefonen. Bare selve appen ligger på GitHub, aldri dagboka.

## Legge den ut på GitHub

1. Lag et nytt offentlig repository som heter `JournIT`.
2. Velg **Add file → Upload files** og dra inn alle filene i denne mappa. De skal ligge øverst, ikke i en undermappe.
3. Trykk **Commit changes**.
4. Gå til **Settings → Pages**. Velg **Deploy from a branch**, **main** og **/ (root)**, og trykk **Save**.
5. Vent et par minutter. Adressen blir `https://<brukernavn>.github.io/JournIT/`.

## Legge den på iPhone

1. Åpne adressen i Safari.
2. Trykk del-knappen og **Legg til på Hjem-skjerm**.
3. Åpne JournIT fra ikonet før du begynner å skrive. Appen på Hjem-skjermen og Safari har hver sin dagbok.

## Ta vare på dagboka

Sletter du ikonet fra Hjem-skjermen, forsvinner dagboka også. Ta en kopi under **Mer → Lagre kopi til fil**.
Kopien er ikke låst med passord. Ikke legg den i dette repositoryet, for det er åpent for alle.

## Filene

| Fil | Hva den gjør |
| --- | --- |
| `index.html` | Rammen rundt appen |
| `style.css` | Farger og utseende. Det mørke og det lyse temaet ligger øverst |
| `tema.js` | Bytter mellom lyst og mørkt tema |
| `app.js` | Skjermene og alt som skjer når du trykker. Sinnsstemninger og vær ligger øverst |
| `db.js` | Databasen på telefonen |
| `laas.js` | Låsen med Face ID og kode |
| `sw.js` | Gjør at appen virker uten nett |
| `manifest.webmanifest` | Navn og ikon på Hjem-skjermen |

Endrer du en fil på GitHub, kommer endringen inn neste gang du åpner appen med nett. Det kan ta noen minutter.

## Prøve den på PC-en

Kjør `python -m http.server` i mappa og åpne <http://localhost:8000>.
