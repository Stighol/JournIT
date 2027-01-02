// JournIT. Selve appen: tegner skjermene og tar imot trykk.
// Lagringen ligger i db.js, farger og utseende i style.css.

/* ---------- Valgene du kan endre på ---------- */

const HUMOR = [
  ['gronn', ['God', 'Glad', 'Optimistisk', 'Takknemlig', 'Stolt']],
  ['blaa', ['Håpefull', 'Rolig', 'Nøytral', 'Tankefull']],
  ['gul', ['Apatisk', 'Dyster', 'Stressa']],
  ['rod', ['Irritert', 'Urolig', 'Tung']]
];
const ENERGI = ['Lavt', 'Synkende', 'Medium', 'Stigende', 'Høyt'];
const SKY = 'M7 14h10a3.7 3.7 0 0 0 .4-7.3A5.6 5.6 0 0 0 6.5 8 3 3 0 0 0 7 14z';
const VAER = {
  Sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  Delvis: 'M8 19h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 13a3 3 0 0 0 0 6zM6.2 11A4 4 0 1 1 13 7.2M9 1.5V3M2.5 8H4M4.4 3.4l1.1 1.1M13.6 3.4l-1.1 1.1',
  Overskya: 'M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11.2 3.5 3.5 0 0 0 7 18z',
  Regn: SKY + 'M8 17l-1 3M12 17l-1 3M16 17l-1 3',
  Sludd: SKY + 'M8 17l-1 3M16 17l-1 3M12 17.5v.01M11.5 20.5v.01',
  Snø: SKY + 'M8 17.5v.01M12 17.5v.01M16 17.5v.01M10 20.5v.01M14 20.5v.01',
  Torden: SKY + 'M13 15.5l-2.5 3h3l-2.5 3',
  Tåke: 'M4 7h16M6 11h12M4 15h16M8 19h8',
  Vind: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2'
};
const IKON = {
  kalender: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
  penn: 'M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19zM14.5 6.5l3 3',
  merke: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z',
  sok: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5',
  mer: 'M4 7h16M4 12h16M4 17h16',
  venstre: 'M15 5l-7 7 7 7',
  hoyre: 'M9 5l7 7-7 7',
  pluss: 'M12 5v14M5 12h14',
  flagg: 'M6 21V4M6 5h11l-2.5 4L17 13H6',
  prikker: 'M5 12h.01M12 12h.01M19 12h.01',
  stjerne: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z'
};

/* ---------- Datoer. En dato lagres som tekst: "2026-12-28" ---------- */

const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const UKEDAG = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const stor = (s) => s[0].toUpperCase() + s.slice(1);
const tilTekst = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const tilDato = (t) => { const [a, m, d] = t.split('-').map(Number); return new Date(a, m - 1, d); };
const pluss = (t, n) => { const d = tilDato(t); d.setDate(d.getDate() + n); return tilTekst(d); };
const idag = () => tilTekst(new Date());
const pen = (t) => {
  const d = tilDato(t);
  const aar = d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear();
  return d.getDate() + '. ' + MND[d.getMonth()] + aar;
};

/* ---------- Data i minnet. Alt som endres lagres med en gang ---------- */

const data = { dager: {}, gjoremal: [], senere: [], sistKopi: null, laas: null };
const vis = { skjerm: 'kalender', del: 'dagen', dato: idag(), maaned: idag().slice(0, 7), sok: '', sistIdag: idag() };

const nyId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const hentDag = (dato) => data.dager[dato] || { dato, stjerner: [0, 0, 0], humor: [], energi: '', vaer: '', temp: '', middag: '', beste: '', notat: '', tanker: '', merket: false };

function sikre(lofte) {
  return lofte.then(() => true, (e) => {
    console.error(e);
    beskjed('Klarte ikke å lagre. Lukk appen og prøv igjen.');
    return false;
  });
}
function endreDag(endring) {
  const dag = { ...hentDag(vis.dato), ...endring };
  data.dager[dag.dato] = dag;
  sikre(Db.lagre('dager', dag));
}
// navn er 'gjoremal' eller 'senere'
function lagreRad(navn, rad) {
  const i = data[navn].findIndex((x) => x.id === rad.id);
  if (i < 0) data[navn].push(rad); else data[navn][i] = rad;
  sikre(Db.lagre(navn, rad));
}
function slettRad(navn, id) {
  data[navn] = data[navn].filter((x) => x.id !== id);
  sikre(Db.slett(navn, id));
}

// Hvilke gjøremål hører til denne dagen?
function gjoremalFor(dato) {
  return data.gjoremal.filter((g) => {
    if (g.gjort) return g.gjort === dato;           // gjort: blir på dagen det ble gjort
    if (!g.folg) return g.fra === dato;             // skal ikke følge med: blir på sin dag
    return dato >= idag() && g.fra <= dato;         // følger med til det er gjort
  }).sort((a, b) => a.opprinnelig.localeCompare(b.opprinnelig) || a.id.localeCompare(b.id));
}
function snitt(dato) {
  const s = hentDag(dato).stjerner.filter(Boolean);
  return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : 0;
}

/* ---------- Hjelpere for å lage elementer ---------- */

// lag('button', { class: 'hoved', onclick: fn }, 'Tekst')
// Tekst settes alltid inn som ren tekst, aldri som HTML.
function lag(navn, valg = {}, ...barn) {
  const el = document.createElement(navn);
  for (const [k, v] of Object.entries(valg)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...barn.flat().filter((b) => b != null && b !== false));
  return el;
}
function ikon(d, storrelse = 23, tykkelse = 1.8) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const alle = { width: storrelse, height: storrelse, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': tykkelse, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
  for (const [k, v] of Object.entries(alle)) svg.setAttribute(k, v);
  const sti = document.createElementNS(ns, 'path');
  sti.setAttribute('d', d);
  svg.append(sti);
  return svg;
}
const knappPil = (retning, tekst, fn) => lag('button', { id: 'pil-' + retning, class: 'ikonknapp pil', 'aria-label': tekst, onclick: fn }, ikon(IKON[retning], 20, 2));

let klokke;
function beskjed(tekst, angre) {
  clearTimeout(klokke);
  const boks = document.getElementById('beskjed');
  const lukk = () => boks.replaceChildren();
  boks.replaceChildren(lag('span', {}, tekst));
  if (angre) boks.append(lag('button', { onclick: () => { lukk(); angre(); tegn(); } }, 'Angre'));
  klokke = setTimeout(lukk, 6000);
}

/* ---------- Tegning ---------- */

function gaa(endring) {
  Object.assign(vis, endring);
  tegn();
  document.getElementById('side').scrollTop = 0;
}
const apneDag = (dato, del) => gaa({ skjerm: 'dag', dato, del: del || vis.del });

function tegn() {
  const side = document.getElementById('side');
  const rull = side.scrollTop;
  const fokus = document.activeElement && document.activeElement.id;
  const skjermer = { kalender: tegnKalender, dag: tegnDag, senere: tegnSenere, sok: tegnSok, mer: tegnMer };
  const [topp, ...resten] = skjermer[vis.skjerm]();    // det første elementet står stille øverst
  document.getElementById('topp').replaceChildren(topp);
  side.replaceChildren(...resten);
  side.querySelectorAll('textarea').forEach(tilpass);
  side.scrollTop = rull;

  const paaIdag = vis.skjerm === 'dag' && vis.dato === idag();
  const punkt = (tekst, d, paa, fn) => lag('button', { id: 'meny-' + tekst, 'aria-current': paa ? 'page' : null, onclick: fn }, ikon(d), tekst);
  document.getElementById('meny').replaceChildren(
    punkt('Kalender', IKON.kalender, vis.skjerm === 'kalender', () => gaa({ skjerm: 'kalender', maaned: (vis.skjerm === 'dag' ? vis.dato : idag()).slice(0, 7) })),
    // Står du allerede på i dag, bytter knappen mellom Dagen og Skriv.
    punkt('I dag', IKON.penn, paaIdag, () => apneDag(idag(), paaIdag ? (vis.del === 'dagen' ? 'skriv' : 'dagen') : vis.del)),
    punkt('Til senere', IKON.merke, vis.skjerm === 'senere', () => gaa({ skjerm: 'senere' })),
    punkt('Søk', IKON.sok, vis.skjerm === 'sok', () => gaa({ skjerm: 'sok' })),
    punkt('Mer', IKON.mer, vis.skjerm === 'mer', () => gaa({ skjerm: 'mer' }))
  );
  const igjen = fokus && document.getElementById(fokus);
  if (igjen) igjen.focus({ preventScroll: true });
}

// Lar tekstfeltet vokse med teksten.
function tilpass(felt) {
  felt.style.height = 'auto';
  felt.style.height = felt.scrollHeight + 'px';
}

function tegnKalender() {
  const [aar, mnd] = vis.maaned.split('-').map(Number);
  const tomme = (new Date(aar, mnd - 1, 1).getDay() + 6) % 7;   // uka starter på mandag
  const antall = new Date(aar, mnd, 0).getDate();
  const bytt = (n) => () => { vis.maaned = tilTekst(new Date(aar, mnd - 1 + n, 1)).slice(0, 7); tegn(); };

  const dager = Array.from({ length: antall }, (_, i) => {
    const dato = vis.maaned + '-' + String(i + 1).padStart(2, '0');
    const niva = snitt(dato);
    const dag = hentDag(dato);
    const klasser = ['dag', niva && 'n' + niva, dato === idag() && 'idag', dato > idag() && 'fremtid', (dag.notat.trim() || dag.tanker.trim()) && 'skrevet'].filter(Boolean).join(' ');
    return lag('button', { class: klasser, 'aria-label': pen(dato) + (niva ? ', ' + niva + ' av 6 stjerner' : ', ingen stjerner') + (dag.merket ? ', merket' : ''), onclick: () => apneDag(dato) }, lag('span', {}, String(i + 1)), lag('i'), dag.merket && lag('b', {}, ikon(IKON.flagg, 12, 2.6)));
  });
  const igjen = gjoremalFor(idag()).filter((g) => !g.gjort).length;

  return [
    lag('div', { class: 'rad' },
      knappPil('venstre', 'Forrige måned', bytt(-1)),
      lag('div', { class: 'midt' }, lag('h1', {}, stor(MND[mnd - 1]) + ' ' + aar)),
      knappPil('hoyre', 'Neste måned', bytt(1))),
    lag('div', { class: 'maaned' },
      ['ma', 'ti', 'on', 'to', 'fr', 'lø', 'sø'].map((u) => lag('span', { class: 'liten' }, u)),
      Array.from({ length: tomme }, () => lag('span')),
      dager),
    lag('div', { class: 'rad liten' }, '1 stjerne', lag('div', { class: 'skala' }, [1, 2, 3, 4, 5, 6].map((n) => lag('i', { class: 'n' + n }))), '6 stjerner'),
    lag('p', { class: 'liten' }, 'Prikk betyr at du har skrevet noe. Flagg betyr at du har merket dagen.'),
    lag('button', { class: 'idagkort rad', onclick: () => apneDag(idag()) },
      lag('span', {}, lag('b', {}, 'I dag, ' + pen(idag())), lag('span', { class: 'dempet' }, igjen ? igjen + ' gjøremål igjen' : 'Ingen gjøremål som venter')),
      ikon(IKON.hoyre, 20, 2))
  ];
}

function tegnDag() {
  const avstand = { [pluss(idag(), -1)]: ' · i går', [idag()]: ' · i dag', [pluss(idag(), 1)]: ' · i morgen' }[vis.dato] || '';
  const del = (navn, tekst) => lag('button', { id: 'del-' + navn, 'aria-pressed': String(vis.del === navn), onclick: () => gaa({ del: navn }) }, tekst);
  return [
    lag('div', { class: 'rad' },
      knappPil('venstre', 'Forrige dag', () => gaa({ dato: pluss(vis.dato, -1) })),
      lag('div', { class: 'midt' }, lag('h1', {}, pen(vis.dato)), lag('span', { class: 'liten' }, stor(UKEDAG[tilDato(vis.dato).getDay()]) + avstand)),
      knappPil('hoyre', 'Neste dag', () => gaa({ dato: pluss(vis.dato, 1) }))),
    lag('button', { id: 'merk', class: 'merk rad', role: 'checkbox', 'aria-checked': String(!!hentDag(vis.dato).merket), onclick: () => { endreDag({ merket: !hentDag(vis.dato).merket }); tegn(); } },
      ikon(IKON.flagg, 20, 2), lag('span', {}, hentDag(vis.dato).merket ? 'Dagen er merket' : 'Merk dagen'), lag('i', {}, ikon('M5 12.5l4.5 4.5L19 7.5', 16, 3))),
    lag('div', { class: 'deler' }, del('dagen', 'Dagen'), del('skriv', 'Skriv')),
    ...(vis.del === 'dagen' ? tegnDagen() : tegnSkriv())
  ];
}

function tegnDagen() {
  const dag = hentDag(vis.dato);
  const sett = (endring) => () => { endreDag(endring); tegn(); };
  // Trykker du på det som allerede er valgt, blir valget tatt bort.
  const valg = (felt, navn, ...innhold) => lag('button', { id: felt + '-' + navn, 'aria-pressed': String(dag[felt] === navn), onclick: sett({ [felt]: dag[felt] === navn ? '' : navn }) }, ...innhold);
  const linje = (felt, tekst, hint) => lag('label', { class: 'over' }, tekst, lag('input', { class: 'felt', type: 'text', value: dag[felt], placeholder: hint, oninput: (e) => endreDag({ [felt]: e.target.value }) }));

  return [
    lag('div', { class: 'kort stjernekort' }, ['Morgen', 'Dag', 'Kveld'].map((navn, i) =>
      lag('div', { class: 'rad stjernerad' }, lag('span', { class: 'etikett' }, navn), lag('div', {}, [1, 2, 3, 4, 5, 6].map((n) => {
        const nye = dag.stjerner.map((x, j) => (j === i ? (x === n ? 0 : n) : x));
        return lag('button', { id: 'stjerne-' + i + '-' + n, class: n <= dag.stjerner[i] ? 'paa' : null, 'aria-pressed': String(dag.stjerner[i] === n), 'aria-label': navn + ': ' + n + ' av 6', onclick: sett({ stjerner: nye }) }, ikon(IKON.stjerne, 27, 1.6));
      }))))),
    lag('div', { class: 'kort' },
      lag('div', { class: 'rad' }, lag('span', { class: 'etikett' }, 'Sinnsstemning'), lag('span', { class: 'liten' }, 'velg gjerne flere')),
      lag('div', { class: 'humor' }, HUMOR.flatMap(([farge, navn]) => navn.map((h) => {
        const paa = dag.humor.includes(h);
        return lag('button', { id: 'humor-' + h, class: farge, 'aria-pressed': String(paa), onclick: sett({ humor: paa ? dag.humor.filter((x) => x !== h) : [...dag.humor, h] }) }, h);
      })))),
    lag('div', { class: 'kort' }, lag('span', { class: 'etikett' }, 'Energinivå'), lag('div', { class: 'fem' }, ENERGI.map((e) => valg('energi', e, e)))),
    lag('div', { class: 'kort' }, lag('span', { class: 'etikett' }, 'Vær og temperatur'),
      lag('div', { class: 'fem vaer' },
        Object.entries(VAER).map(([navn, d]) => valg('vaer', navn, ikon(d, 26, 1.7), navn)),
        // Vanlig tastatur med vilje: talltastaturet på iPhone mangler minustegn.
        lag('label', { class: 'grader' }, lag('input', { type: 'text', maxlength: 5, value: dag.temp, placeholder: '–', oninput: (e) => endreDag({ temp: e.target.value }) }), 'Grader'))),
    lag('div', { class: 'kort' }, linje('middag', 'Middag', 'Hva spiste du?'), linje('beste', 'Beste øyeblikk', 'Stort eller lite'))
  ];
}

function overskrift(tekst, farge) {
  const h = lag('h2', {}, tekst);
  h.style.background = 'var(--' + farge + ')';
  return h;
}
const prikkeknapp = (tekst, fn) => lag('button', { class: 'ikonknapp', 'aria-label': 'Valg for ' + tekst, onclick: fn }, ikon(IKON.prikker, 24, 4));

function nyLinje(id, hint, leggTil) {
  const felt = lag('input', { id, type: 'text', placeholder: hint, 'aria-label': hint, enterkeyhint: 'done', autocomplete: 'off' });
  return lag('form', { class: 'ny', onsubmit: (e) => {
    e.preventDefault();
    const tekst = felt.value.trim();
    if (tekst) { leggTil(tekst); tegn(); }
  } }, felt, lag('button', { class: 'ikonknapp', type: 'submit', 'aria-label': 'Legg til' }, ikon(IKON.pluss, 24, 2.2)));
}

function tegnSkriv() {
  const dag = hentDag(vis.dato);
  const tekstfelt = (felt, tittel, hint) => lag('section', { class: 'bolk' }, overskrift(tittel, felt === 'notat' ? 'notater' : 'tanker'),
    lag('textarea', { 'aria-label': tittel, placeholder: hint, value: dag[felt], oninput: (e) => { endreDag({ [felt]: e.target.value }); tilpass(e.target); } }));

  return [
    tekstfelt('notat', 'Notater', 'Skriv fritt …'),
    lag('section', { class: 'bolk' }, overskrift('Gjøremål', 'gjoremal'),
      gjoremalFor(vis.dato).map((g) => {
        const info = [g.opprinnelig !== vis.dato && 'fra ' + pen(g.opprinnelig), !g.folg && !g.gjort && 'følger ikke med videre'].filter(Boolean).join(' · ');
        return lag('div', { class: 'linje' + (g.gjort ? ' gjort' : '') },
          lag('label', {},
            lag('input', { id: 'gjort-' + g.id, type: 'checkbox', checked: !!g.gjort, onchange: () => { lagreRad('gjoremal', { ...g, gjort: g.gjort ? null : vis.dato }); tegn(); } }),
            lag('span', {}, lag('span', { class: 'tekst' }, g.tekst), info && lag('span', { class: 'liten' }, info))),
          prikkeknapp(g.tekst, () => apneArk('gjoremal', g.id)));
      }),
      nyLinje('nytt-gjoremal', 'Nytt gjøremål', (tekst) => lagreRad('gjoremal', {
        id: nyId(), tekst, fra: vis.dato, opprinnelig: vis.dato, folg: vis.dato >= idag(), gjort: null
      }))),
    tekstfelt('tanker', 'Tanker', 'Hva surrer i hodet?'),
    senereListe(true)
  ];
}

function senereListe(medOverskrift) {
  return lag('section', { class: 'bolk' }, medOverskrift && overskrift('Til senere', 'senere'),
    data.senere.map((s) => lag('div', { class: 'linje' },
      lag('span', {}, s.tekst, lag('span', { class: 'liten' }, 'lagt til ' + pen(s.lagtTil))),
      prikkeknapp(s.tekst, () => apneArk('senere', s.id)))),
    nyLinje('ny-senere', 'Noe du vil huske til senere', (tekst) => lagreRad('senere', { id: nyId(), tekst, lagtTil: idag() })));
}
function tegnSenere() {
  return [lag('h1', {}, 'Til senere'), lag('p', { class: 'dempet' }, 'Én felles liste, den samme uansett dag.'), senereListe(false)];
}

function tegnSok() {
  const liste = lag('div', { class: 'treffliste' });
  liste.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  const finn = () => {
    const ord = vis.sok.trim().toLowerCase();
    if (!ord) {
      // Tomt søkefelt: vis dagene du har merket, nyeste først.
      const merkede = Object.values(data.dager).filter((d) => d.merket).sort((a, b) => b.dato.localeCompare(a.dato));
      return liste.replaceChildren(
        lag('h2', {}, 'Merkede dager'),
        ...(merkede.length
          ? merkede.map((d) => {
              const tekst = d.beste.trim() || d.notat.trim() || d.tanker.trim();
              return lag('button', { class: 'treff', onclick: () => apneDag(d.dato, d.beste.trim() ? 'dagen' : 'skriv') }, lag('span', { class: 'liten' }, pen(d.dato)), tekst ? tekst.slice(0, 180) + (tekst.length > 180 ? ' …' : '') : 'Ingen tekst denne dagen');
            })
          : [lag('p', { class: 'dempet' }, 'Du har ikke merket noen dager ennå. Åpne en dag og trykk «Merk dagen».')]));
    }
    const alle = [];
    for (const d of Object.values(data.dager)) {
      for (const [felt, navn, del] of [['notat', 'Notater', 'skriv'], ['tanker', 'Tanker', 'skriv'], ['beste', 'Beste øyeblikk', 'dagen'], ['middag', 'Middag', 'dagen']]) {
        alle.push({ dato: d.dato, tekst: d[felt], hvor: pen(d.dato) + ' · ' + navn, apne: () => apneDag(d.dato, del) });
      }
    }
    for (const g of data.gjoremal) {
      const dato = g.gjort || (g.folg && g.fra < idag() ? idag() : g.fra);
      alle.push({ dato, tekst: g.tekst, hvor: pen(dato) + ' · Gjøremål' + (g.gjort ? ', gjort' : ''), apne: () => apneDag(dato, 'skriv') });
    }
    for (const s of data.senere) alle.push({ dato: s.lagtTil, tekst: s.tekst, hvor: 'Til senere', apne: () => gaa({ skjerm: 'senere' }) });

    const treff = alle.filter((t) => t.tekst.toLowerCase().includes(ord)).sort((a, b) => b.dato.localeCompare(a.dato));
    liste.replaceChildren(...(treff.length
      ? treff.slice(0, 100).map((t) => {
          const i = Math.max(0, t.tekst.toLowerCase().indexOf(ord) - 60);
          const utdrag = (i ? '… ' : '') + t.tekst.slice(i, i + 180) + (t.tekst.length > i + 180 ? ' …' : '');
          return lag('button', { class: 'treff', onclick: t.apne }, lag('span', { class: 'liten' }, t.hvor), utdrag);
        })
      : [lag('p', { class: 'dempet' }, 'Ingen treff. Prøv et annet ord.')]));
  };
  finn();
  return [
    lag('h1', {}, 'Søk'),
    lag('input', { id: 'sokefelt', class: 'felt', type: 'search', 'aria-label': 'Søk i dagboka', placeholder: 'Søk i alt du har skrevet', value: vis.sok, oninput: (e) => { vis.sok = e.target.value; finn(); } }),
    liste
  ];
}

function tegnMer() {
  const velger = lag('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) hentKopi(f); } });
  return [
    lag('h1', {}, 'Mer'),
    lag('div', { class: 'kort' },
      lag('button', { id: 'tema', class: 'bryter rad', role: 'switch', 'aria-checked': String(Tema.erLyst()), onclick: () => { Tema.bytt(); tegn(); } },
        lag('span', {}, lag('b', {}, 'Lyst tema'), lag('small', {}, Tema.erLyst() ? 'Skru av for mørkt tema' : 'Mørkt tema er på nå')), lag('i'))),
    Laas.tegnKort(),
    lag('div', { class: 'kort' },
      lag('b', {}, 'Sikkerhetskopi'),
      lag('p', { class: 'dempet' }, 'Dagboka ligger bare på denne telefonen. Sletter du appen eller mister telefonen, er kopien det eneste du har. Legg den gjerne i iCloud.'),
      lag('p', { class: 'dempet' }, data.sistKopi ? 'Siste kopi: ' + pen(data.sistKopi) : 'Du har ikke tatt noen kopi ennå.'),
      lag('button', { id: 'lagre-kopi', class: 'hoved', onclick: lagreKopi }, 'Lagre kopi til fil'),
      lag('button', { id: 'hent-kopi', class: 'bi', onclick: () => velger.click() }, 'Hent inn fra fil'),
      velger,
      lag('p', { class: 'liten' }, 'Filen er ikke låst. Alle som får tak i den, kan lese dagboka.'))
  ];
}

/* ---------- Arket bak "…" ---------- */

function apneArk(navn, id) {
  const ark = document.getElementById('ark');
  const erGjoremal = navn === 'gjoremal';
  const finn = () => data[navn].find((x) => x.id === id);
  const lukk = () => ark.close();

  function flytt(dato) {
    const rad = finn();
    if (!dato) return beskjedIArk('Velg en dato først.');
    if (dato < idag()) return beskjedIArk('Velg i dag eller en dag framover.');
    if (erGjoremal) {
      lagreRad('gjoremal', { ...rad, fra: dato });
      beskjed('Flyttet til ' + pen(dato), () => lagreRad('gjoremal', rad));
    } else {
      const nytt = { id: nyId(), tekst: rad.tekst, fra: dato, opprinnelig: dato, folg: true, gjort: null };
      slettRad('senere', id);
      lagreRad('gjoremal', nytt);
      beskjed('Gjøremål ' + pen(dato), () => { slettRad('gjoremal', nytt.id); lagreRad('senere', rad); });
    }
    lukk();
  }
  function beskjedIArk(tekst) { ark.querySelector('#arkfeil').textContent = tekst; }

  function tegnArk() {
    const rad = finn();
    const hurtig = erGjoremal ? [['I morgen', 1], ['Om 2 dager', 2], ['Om en uke', 7]] : [['I dag', 0], ['I morgen', 1], ['Om en uke', 7]];
    const datofelt = lag('input', { class: 'felt', type: 'date', min: idag(), 'aria-label': 'Annen dato' });
    ark.replaceChildren(lag('div', { class: 'arkinnhold' },
      lag('label', { class: 'over' }, 'Rediger teksten', lag('input', { class: 'felt', type: 'text', value: rad.tekst, oninput: (e) => { const tekst = e.target.value.trim(); if (tekst) lagreRad(navn, { ...finn(), tekst }); } })),
      erGjoremal && !rad.gjort && lag('button', { id: 'folg', class: 'bryter rad', role: 'switch', 'aria-checked': String(rad.folg), onclick: () => {
        const r = finn();
        lagreRad('gjoremal', r.folg ? { ...r, folg: false, fra: vis.dato } : { ...r, folg: true });
        tegnArk();
        ark.querySelector('#folg').focus();
      } }, lag('span', {}, lag('b', {}, 'Følg med videre'), lag('small', {}, rad.folg ? 'Blir med til neste dag til det er gjort' : 'Blir liggende på ' + pen(rad.fra))), lag('i')),
      !rad.gjort && lag('span', { class: 'dempet' }, erGjoremal ? 'Flytt til dato' : 'Gjør til gjøremål'),
      !rad.gjort && lag('div', { class: 'tre' }, hurtig.map(([tekst, n]) => lag('button', { class: 'bi', onclick: () => flytt(pluss(idag(), n)) }, tekst))),
      // Egen knapp med vilje: iPhone fyller inn dagens dato straks feltet åpnes.
      !rad.gjort && lag('div', { class: 'datovalg' }, datofelt, lag('button', { class: 'bi', onclick: () => flytt(datofelt.value) }, 'Flytt')),
      lag('span', { id: 'arkfeil', role: 'alert', class: 'liten' }),
      lag('div', { class: 'to' },
        lag('button', { class: 'fare', onclick: () => { const r = finn(); slettRad(navn, id); beskjed('Slettet', () => lagreRad(navn, r)); lukk(); } }, 'Slett'),
        lag('button', { class: 'hoved', autofocus: true, onclick: lukk }, 'Ferdig'))));
  }
  tegnArk();
  ark.onclose = tegn;
  ark.onclick = (e) => { if (e.target === ark && e.clientY < ark.getBoundingClientRect().top) lukk(); };
  ark.showModal();
}

/* ---------- Sikkerhetskopi ---------- */

async function lagreKopi() {
  const innhold = { app: 'JournIT', versjon: 1, laget: new Date().toISOString(), dager: Object.values(data.dager), gjoremal: data.gjoremal, senere: data.senere };
  const fil = new File([JSON.stringify(innhold, null, 2)], 'journit-' + idag() + '.json', { type: 'application/json' });
  const mobil = matchMedia('(pointer: coarse)').matches;
  if (mobil && navigator.canShare && navigator.canShare({ files: [fil] })) {
    try {
      await navigator.share({ files: [fil] });
    } catch (e) {
      if (e.name !== 'AbortError') { console.error(e); beskjed('Klarte ikke å lage kopien. Prøv igjen.'); }
      return;                                      // avbrutt: ikke regn det som en kopi
    }
  } else {
    const adresse = URL.createObjectURL(fil);
    lag('a', { href: adresse, download: fil.name }).click();
    setTimeout(() => URL.revokeObjectURL(adresse), 60000);
  }
  data.sistKopi = idag();
  sikre(Db.lagre('info', { id: 'sistKopi', verdi: data.sistKopi }));
  beskjed('Kopien er laget');
  tegn();
}

// Sjekker at filen er en ekte JournIT-kopi før noe blir erstattet.
function lesKopi(tekst) {
  const k = JSON.parse(tekst);
  if (!k || k.app !== 'JournIT' || k.versjon !== 1) throw new Error('ukjent fil');
  const erDato = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && tilTekst(tilDato(d)) === d;
  const krev = (ok) => { if (!ok) throw new Error('ødelagt rad'); };
  const s = (v) => (typeof v === 'string' ? v : '');
  for (const navn of ['dager', 'gjoremal', 'senere']) krev(Array.isArray(k[navn]));
  return {
    dager: k.dager.map((d) => {
      krev(d && erDato(d.dato));
      return {
        dato: d.dato,
        stjerner: [0, 1, 2].map((i) => { const n = d.stjerner && d.stjerner[i]; return Number.isInteger(n) && n >= 0 && n <= 6 ? n : 0; }),
        humor: Array.isArray(d.humor) ? d.humor.filter((h) => typeof h === 'string') : [],
        energi: s(d.energi), vaer: s(d.vaer), temp: s(d.temp), middag: s(d.middag), beste: s(d.beste), notat: s(d.notat), tanker: s(d.tanker), merket: d.merket === true
      };
    }),
    gjoremal: k.gjoremal.map((g) => {
      krev(g && s(g.id) && s(g.tekst) && erDato(g.fra));
      return { id: g.id, tekst: g.tekst, fra: g.fra, opprinnelig: erDato(g.opprinnelig) ? g.opprinnelig : g.fra, folg: !!g.folg, gjort: erDato(g.gjort) ? g.gjort : null };
    }),
    senere: k.senere.map((r) => { krev(r && s(r.id) && s(r.tekst)); return { id: r.id, tekst: r.tekst, lagtTil: erDato(r.lagtTil) ? r.lagtTil : idag() }; })
  };
}

async function hentKopi(fil) {
  let kopi;
  try {
    kopi = lesKopi(await fil.text());
  } catch (e) {
    console.error(e);
    return beskjed('Dette er ikke en gyldig JournIT-kopi. Ingenting er endret.');
  }
  if (!confirm('Kopien har ' + kopi.dager.length + ' dager. Alt som ligger i appen nå, blir erstattet. Vil du fortsette?')) return;
  if (!await sikre(Db.erstattAlt(kopi))) return;
  brukData(kopi);
  tegn();
  beskjed('Kopien er hentet inn');
}

/* ---------- Oppstart ---------- */

function brukData(alt) {
  data.dager = Object.fromEntries(alt.dager.map((d) => [d.dato, d]));
  data.gjoremal = alt.gjoremal;
  data.senere = alt.senere.sort((a, b) => a.id.localeCompare(b.id));
}

// Har appen ligget åpen over midnatt, skal den hoppe til den nye dagen.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || vis.sistIdag === idag()) return;
  if (vis.dato === vis.sistIdag) vis.dato = idag();
  vis.sistIdag = idag();
  vis.maaned = idag().slice(0, 7);
  if (!document.getElementById('ark').open) tegn();
});

(async () => {
  try {
    const alt = await Db.hentAlt();
    brukData(alt);
    const kopi = alt.info.find((i) => i.id === 'sistKopi');
    data.sistKopi = kopi ? kopi.verdi : null;
    data.laas = alt.info.find((i) => i.id === 'laas') || null;
    Laas.start(tegn);
  } catch (e) {
    console.error(e);
    document.getElementById('side').replaceChildren(lag('h1', {}, 'Får ikke åpnet dagboka'), lag('p', {}, 'Lukk appen helt og åpne den igjen. Bruker du privat nettleservindu, må du åpne den i et vanlig vindu.'));
    return;
  }
  // Ber telefonen om å ikke rydde bort dagboka når det er lite plass.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(console.error);
})();
