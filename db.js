// Databasen. Alt ligger i IndexedDB på telefonen, i en database som heter "journit".
//
//   dager    én rad per dag:   { dato, stjerner: [morgen, dag, kveld], humor, energi,
//                                vaer, temp, middag, beste, notat, tanker }
//   gjoremal én rad per gjøremål: { id, tekst, fra, opprinnelig, folg, gjort }
//   senere   felles liste:     { id, tekst, lagtTil }
//   info     småting:          { id: 'sistKopi', verdi: '2026-12-28' } og { id: 'laas', … }

const Db = (() => {
  const LAGRE = { dager: 'dato', gjoremal: 'id', senere: 'id', info: 'id' };
  let kobling = null;

  function apne() {
    return new Promise((ok, feil) => {
      const r = indexedDB.open('journit', 1);
      r.onupgradeneeded = () => {
        for (const [navn, nokkel] of Object.entries(LAGRE)) {
          r.result.createObjectStore(navn, { keyPath: nokkel });
        }
      };
      r.onsuccess = () => {
        kobling = r.result;
        kobling.onclose = () => { kobling = null; };
        kobling.onversionchange = () => { kobling.close(); kobling = null; };
        ok(kobling);
      };
      r.onerror = () => feil(r.error);
    });
  }

  // Kjører en jobb i én transaksjon: enten blir alt lagret, eller ingenting.
  async function kjor(navn, modus, jobb) {
    const forsok = async () => {
      const db = kobling || await apne();
      return new Promise((ok, feil) => {
        const t = db.transaction(navn, modus);
        const resultat = jobb(t);
        t.oncomplete = () => ok(resultat);
        t.onabort = () => feil(t.error);
        t.onerror = () => feil(t.error);
      });
    };
    try {
      return await forsok();
    } catch (e) {
      // iPhone kan miste koblingen når appen har ligget i bakgrunnen. Prøv én gang til.
      try { if (kobling) kobling.close(); } catch (_) { /* allerede lukket */ }
      kobling = null;
      return forsok();
    }
  }

  return {
    async hentAlt() {
      const svar = await kjor(Object.keys(LAGRE), 'readonly', (t) => {
        const r = {};
        for (const navn of Object.keys(LAGRE)) r[navn] = t.objectStore(navn).getAll();
        return r;
      });
      return Object.fromEntries(Object.entries(svar).map(([navn, r]) => [navn, r.result]));
    },
    lagre: (navn, rad) => kjor([navn], 'readwrite', (t) => { t.objectStore(navn).put(rad); }),
    slett: (navn, id) => kjor([navn], 'readwrite', (t) => { t.objectStore(navn).delete(id); }),
    erstattAlt: (data) => kjor(['dager', 'gjoremal', 'senere'], 'readwrite', (t) => {
      for (const navn of ['dager', 'gjoremal', 'senere']) {
        const lager = t.objectStore(navn);
        lager.clear();
        data[navn].forEach((rad) => lager.put(rad));
      }
    })
  };
})();
