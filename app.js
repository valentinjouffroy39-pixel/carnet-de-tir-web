/* Démarrage : navigation par onglets (#seances, #manuel, #fleches, #chrono), thème, lancement du stockage */
(function(){
  const CT = window.CT;
  const TABS = ['seances', 'manuel', 'fleches', 'chrono'];
  let current = null;

  function show(name){
    if (!TABS.includes(name)) name = 'seances';
    TABS.forEach(t => {
      const sec = document.getElementById('view-' + t); if (sec) sec.hidden = t !== name;
    });
    CT.$$('.tabbar a').forEach(a => {
      if (a.dataset.tab === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (current !== name){ window.scrollTo(0, 0); current = name; }
    if (name === 'seances') CT.sessionsUI.render();
  }
  function route(){ show((location.hash || '').replace('#', '')); }

  CT.$$('.tabbar a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const name = a.dataset.tab;
    if (current === name && name === 'seances') CT.sessionsUI.goList();
    try { if (location.hash !== '#' + name) location.hash = name; } catch (x) {}
    show(name);
  }));
  window.addEventListener('hashchange', route);

  // Thème clair / sombre (préférence mémorisée, sinon celui de l'appareil)
  const root = document.documentElement;
  const saved = CT.pref.get('theme', null);
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  CT.$('#themeBtn').addEventListener('click', () => {
    const dark = root.getAttribute('data-theme') ? root.getAttribute('data-theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next); CT.pref.set('theme', next);
  });

  CT.store.init();
  if (CT.watch) CT.watch.startAuto();
  CT.sessionsUI.render(true);
  CT.manualUI.render();
  CT.rulesUI.mount();
  CT.arrowsUI.render();
  CT.timerUI.render();
  route();
})();
