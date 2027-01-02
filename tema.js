// Lyst eller mørkt tema. Kjøres før siden tegnes, så appen ikke blinker i feil farge.
// Fargene ligger øverst i style.css. Valget huskes på telefonen.

const Tema = (() => {
  const NOKKEL = 'journit-tema';
  const TOPPFARGE = { mork: '#17212b', lys: '#d5e0df' };
  let valgt = 'mork';
  try { if (localStorage.getItem(NOKKEL) === 'lys') valgt = 'lys'; } catch (_) { /* bruker mørkt */ }

  function bruk() {
    document.documentElement.dataset.tema = valgt;
    document.querySelector('meta[name=theme-color]').content = TOPPFARGE[valgt];
  }
  bruk();
  return {
    erLyst: () => valgt === 'lys',
    bytt() {
      valgt = valgt === 'lys' ? 'mork' : 'lys';
      try { localStorage.setItem(NOKKEL, valgt); } catch (_) { /* huskes bare til appen lukkes */ }
      bruk();
    }
  };
})();
