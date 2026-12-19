/* Démarrage : navigation par onglets (#accueil, #seances, #chrono, #manuel ; #fleches et #reglements ouvrent le Manuel), thème, stockage */
(function(){
  const CT = window.CT;
  const TABS = ['accueil', 'defis', 'videos', 'arcs', 'concours', 'seances', 'chrono', 'manuel'];
  const ALIAS = { fleches: ['manuel', 'arrows'], reglements: ['manuel', 'rules'], reglages: ['manuel', 'manual'] };
  let current = null;

  function show(name){
    const al = ALIAS[name];
    if (al){ name = al[0]; if (CT.rulesUI.setMode) CT.rulesUI.setMode(al[1]); }
    if (!TABS.includes(name)) name = 'accueil'; // page d'accueil générale
    TABS.forEach(t => {
      const sec = document.getElementById('view-' + t); if (sec) sec.hidden = t !== name;
    });
    const tabName = name === 'defis' || name === 'arcs' || name === 'concours' ? 'accueil' : name === 'videos' ? 'manuel' : name;   // les Défis s'ouvrent depuis l'accueil
    CT.$$('.tabbar a').forEach(a => {
      if (a.dataset.tab === tabName) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (current !== name){ window.scrollTo(0, 0); current = name; }
    if (name === 'seances') CT.sessionsUI.render();
    if (name === 'accueil') CT.homeUI.render();
    if (name === 'defis') CT.defisUI.render();
    if (name === 'videos') CT.videosUI.render();
    if (name === 'arcs') CT.arcsUI.render();
    if (name === 'concours') CT.concoursUI.render();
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

  // Hauteur de l'en-tête (pour coller la barre Réglages / Flèches / Règlements juste dessous)
  const topEl = CT.$('.top');
  const setTopH = () => root.style.setProperty('--top-h', topEl.offsetHeight + 'px');
  setTopH(); window.addEventListener('resize', setTopH);
  if (window.ResizeObserver) new ResizeObserver(setTopH).observe(topEl);

  CT.store.init();
  if (CT.watch) CT.watch.startAuto();
  CT.sessionsUI.render(true);
  CT.manualUI.render();
  CT.rulesUI.mount();
  CT.timerUI.render();
  route();
})();
