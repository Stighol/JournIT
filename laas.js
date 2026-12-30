// Låsen. Skjuler dagboka til du har låst opp med Face ID eller kode.
//
// Dette er en enkel lås: den stopper folk som låner telefonen, men teksten
// i databasen er ikke kryptert. Koden lagres aldri, bare et avtrykk av den.

const Laas = (() => {
  const PAUSE = 60 * 1000;          // så lenge kan appen være borte før den låser seg
  const RUNDER = 300000;            // gjør det tregt å gjette koden ut fra avtrykket
  let laast = false;
  let skjultFra = 0;
  let naarApen = null;

  const tilfeldig = (n) => crypto.getRandomValues(new Uint8Array(n));
  const tilB64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
  const fraB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function avtrykk(kode, salt) {
    const nokkel = await crypto.subtle.importKey('raw', new TextEncoder().encode(kode), 'PBKDF2', false, ['deriveBits']);
    return tilB64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fraB64(salt), iterations: RUNDER }, nokkel, 256));
  }
  function lagre(endring) {
    data.laas = { ...data.laas, ...endring, id: 'laas' };
    return sikre(Db.lagre('info', data.laas));
  }

  /* ---------- Face ID ---------- */

  async function harAnsikt() {
    try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (_) { return false; }
  }
  async function leggTilAnsikt() {
    try {
      const n = await navigator.credentials.create({ publicKey: {
        challenge: tilfeldig(32),
        rp: { name: 'JournIT' },
        // Fast id, så en ny nøkkel erstatter den gamle i stedet for å bli en til.
        user: { id: new TextEncoder().encode('journit-laas'), name: 'JournIT', displayName: 'JournIT' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
        timeout: 60000
      } });
      if (await lagre({ ansikt: tilB64(n.rawId) })) beskjed('Face ID er klar');
    } catch (e) {
      console.warn(e);
      beskjed('Face ID ble ikke lagt til. Koden virker fortsatt.');
    }
    tegn();
  }
  async function medAnsikt() {
    try {
      const svar = await navigator.credentials.get({ publicKey: {
        challenge: tilfeldig(32),
        allowCredentials: [{ type: 'public-key', id: fraB64(data.laas.ansikt), transports: ['internal'] }],
        userVerification: 'required',
        timeout: 60000
      } });
      const flagg = new Uint8Array(svar.response.authenticatorData)[32];
      if (flagg & 4) return apne();          // 4 betyr at telefonen har kjent deg igjen
      feil('Telefonen bekreftet ikke at det er deg. Bruk koden.');
    } catch (e) {
      console.warn(e);
      feil('Face ID ga ikke svar. Prøv igjen, eller bruk koden.');
    }
  }

  /* ---------- Låseskjermen ---------- */

  function feil(tekst) {
    const f = document.getElementById('laasfeil');
    if (f) f.textContent = tekst;
  }
  async function medKode(felt) {
    const l = data.laas;
    const igjen = Math.ceil(((l.ventTil || 0) - Date.now()) / 1000);
    if (igjen > 0) return feil('For mange forsøk. Vent ' + igjen + ' sekunder.');
    const kode = felt.value;
    felt.value = '';
    if (!kode) return feil('Skriv koden din.');
    if (await avtrykk(kode, l.salt) === l.avtrykk) {
      if (l.bom) lagre({ bom: 0, ventTil: 0 });
      return apne();
    }
    const bom = (l.bom || 0) + 1;
    const vent = bom % 5 === 0;
    lagre({ bom, ventTil: vent ? Date.now() + 30000 : 0 });
    feil(vent ? 'For mange forsøk. Vent 30 sekunder.' : 'Feil kode. Prøv igjen.');
  }

  function tegnSkjerm() {
    let boks = document.getElementById('laas');
    if (!boks) { boks = lag('div', { id: 'laas' }); document.body.append(boks); }
    const felt = lag('input', { id: 'laaskode', class: 'felt', type: 'password', inputmode: 'numeric', autocomplete: 'off', placeholder: 'Kode', 'aria-label': 'Kode' });
    boks.replaceChildren(
      ikon('M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM8 11V8a4 4 0 0 1 8 0v3', 44, 1.6),
      lag('h1', {}, 'JournIT er låst'),
      data.laas.ansikt && lag('button', { id: 'laas-ansikt', class: 'hoved', onclick: medAnsikt }, 'Lås opp med Face ID'),
      lag('form', { class: 'datovalg', onsubmit: (e) => { e.preventDefault(); medKode(felt); } }, felt, lag('button', { class: 'bi', type: 'submit' }, 'Lås opp')),
      lag('p', { id: 'laasfeil', role: 'alert' })
    );
  }
  function dekk(paa) {
    document.body.classList.toggle('dekket', paa);
    document.getElementById('app').inert = paa;
  }
  function laasNaa() {
    if (laast) return;
    laast = true;
    const ark = document.getElementById('ark');
    if (ark.open) ark.close();
    document.getElementById('beskjed').replaceChildren();
    if (document.activeElement) document.activeElement.blur();
    tegnSkjerm();
    dekk(true);
  }
  function apne() {
    laast = false;
    dekk(false);
    document.getElementById('laas').replaceChildren();
    if (naarApen) { const fn = naarApen; naarApen = null; fn(); }
  }

  document.addEventListener('visibilitychange', () => {
    if (!data.laas || laast) return;
    if (document.visibilityState === 'hidden') {
      skjultFra = Date.now();
      dekk(true);                             // skjuler teksten når du bytter app
    } else if (Date.now() - skjultFra >= PAUSE) laasNaa();
    else dekk(false);
  });

  /* ---------- Innstillingene under "Mer" ---------- */

  function tegnKort() {
    const kort = lag('div', { class: 'kort' }, lag('b', {}, 'Lås'));
    if (!data.laas) {
      const kode = () => lag('input', { class: 'felt', type: 'password', inputmode: 'numeric', autocomplete: 'off' });
      const en = kode(), to = kode();
      en.id = 'kode1'; to.id = 'kode2';
      const melding = lag('p', { class: 'liten', role: 'alert' });
      kort.append(
        lag('p', { class: 'dempet' }, 'Velg en kode først. Etterpå kan du legge til Face ID, og da er koden reserve.'),
        lag('form', { class: 'arkinnhold', onsubmit: async (e) => {
          e.preventDefault();
          if (!/^\d{4,12}$/.test(en.value)) { melding.textContent = 'Koden må ha 4 til 12 siffer.'; return; }
          if (en.value !== to.value) { melding.textContent = 'Kodene er ikke like.'; return; }
          const salt = tilB64(tilfeldig(16));
          const ferdig = await lagre({ salt, avtrykk: await avtrykk(en.value, salt), ansikt: null, bom: 0, ventTil: 0 });
          if (!ferdig) data.laas = null; else beskjed('Låsen er på');
          tegn();
        } },
          lag('label', { class: 'over' }, 'Ny kode', en),
          lag('label', { class: 'over' }, 'Gjenta koden', to),
          melding,
          lag('button', { class: 'hoved', type: 'submit' }, 'Slå på lås')),
        lag('p', { class: 'liten' }, 'Glemmer du koden og Face ID ikke virker, må du slette appen og hente inn sikkerhetskopien. Ta en kopi før du slår på låsen.'));
      return kort;
    }
    kort.append(lag('p', { class: 'dempet' }, data.laas.ansikt
      ? 'Låsen er på, med Face ID og kode. Den slår inn når du åpner appen, og når den har vært borte i over ett minutt.'
      : 'Låsen er på, med kode.'));
    if (!data.laas.ansikt) {
      const knapp = lag('button', { id: 'ansikt-paa', class: 'hoved', onclick: leggTilAnsikt }, 'Legg til Face ID');
      knapp.hidden = true;
      harAnsikt().then((ja) => { knapp.hidden = !ja; });
      kort.append(knapp);
    }
    kort.append(
      lag('button', { id: 'laas-naa', class: 'bi', onclick: laasNaa }, 'Lås nå'),
      lag('button', { id: 'laas-av', class: 'bi', onclick: async () => {
        if (!confirm('Vil du slå av låsen?')) return;
        if (await sikre(Db.slett('info', 'laas'))) { data.laas = null; beskjed('Låsen er av'); }
        tegn();
      } }, 'Slå av lås'));
    return kort;
  }

  return {
    tegnKort,
    // Kjøres ved oppstart. Ingenting av dagboka tegnes før låsen er åpnet.
    start(vedApen) {
      if (!data.laas) return vedApen();
      naarApen = vedApen;
      laasNaa();
    }
  };
})();
