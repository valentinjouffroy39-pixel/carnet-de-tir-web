/* Page d'accueil générale : Pioupiou accueille l'archer et l'oriente vers chaque partie de l'appli */
(function(){
  const CT = window.CT, h = CT.h;

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    seances: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    chrono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5"/><path d="M9.5 3h5"/><path d="M12 3v3"/>',
    reglages: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    fleches: '<path d="M3 21 20 4"/><path d="M14 4h6v6"/><path d="M3 21l1.5-5.5M3 21l5.5-1.5"/>',
    regles: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
    concours: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><circle cx="12" cy="8" r="1.6" fill="currentColor"/>',
    arcs: '<path d="M7 3c6 3 6 15 0 18"/><path d="M7 3v18"/><path d="M4 12h16"/><path d="M17 9l3 3-3 3"/>',
    videos: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
    defis: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
    messages: '<path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>'
  };
  const icon = k => CT.svgFromString('<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + '</svg>');
  const go = hash => { try { location.hash = hash; } catch (e) {} };

  function tile(k, title, sub, onclick, cls){
    return h('button', { type: 'button', class: 'htile' + (cls ? ' ' + cls : ''), onclick },
      h('span', { class: 'hi' }, icon(k)), h('span', { class: 'ht', text: title }), h('span', { class: 'hs', text: sub }));
  }

  /* Conseil du jour : une astuce du Manuel, différente chaque jour */
  function tipOfDay(){
    const ch = (CT.manualUI && CT.manualUI.chapters) || [];
    const all = [];
    ch.forEach(c => (c.items || []).forEach(it => { if (it.tip) all.push(it); }));
    if (!all.length) return null;
    const it = all[Math.floor(Date.now() / 864e5) % all.length];
    const open = h('button', { type: 'button', class: 'btn small ghost', text: 'Lire la fiche « ' + it.t + ' »', onclick: () => {
      go('reglages');
      setTimeout(() => {
        const d = document.getElementById('m-' + it.id);
        if (d){ d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      }, 80);
    } });
    return CT.duck([it.tip, open], { title: 'Le conseil du jour de Pioupiou', mood: 'think', small: true, cls: 'home-tip' });
  }

  function render(){
    const root = CT.$('#view-accueil'); if (!root) return;
    CT.clear(root);
    const list = CT.store.list();
    const withShots = list.filter(s => CT.sessionShots(s).length);
    const avg = s => { const sh = CT.sessionShots(s); return sh.reduce((a, x) => a + x.s, 0) / sh.length; };
    const lastAvg = withShots[0] ? avg(withShots[0]) : null, prevAvg = withShots[1] ? avg(withShots[1]) : null;

    root.append(CT.duckHello(list, lastAvg, prevAvg));

    if (list.length){
      const s = list[0], sh = CT.sessionShots(s), tot = sh.reduce((a, x) => a + x.s, 0);
      root.append(h('button', { type: 'button', class: 'card hlast', onclick: () => { go('seances'); CT.sessionsUI.goDetail(s.id); } },
        h('div', null, h('div', { class: 'lbl muted', text: 'Dernière séance' }), h('div', { class: 't', text: s.name }), h('div', { class: 'muted small', text: CT.fmtDate(s.date) })),
        h('div', { class: 'sc' }, h('div', { class: 'num big', text: sh.length ? String(tot) : '–' }), h('div', { class: 'muted small', text: sh.length ? 'moy. ' + CT.num(tot / sh.length, 1) : 'à compléter' }))));
    }

    const grid = h('div', { class: 'hgrid' },
      tile('plus', 'Nouvelle séance', 'Photo du blason, points comptés', () => { go('seances'); CT.sessionsUI.goList(); setTimeout(() => CT.sessionsUI.newSession(), 50); }, 'main'),
      tile('arcs', 'Mes arcs', (() => { const n = (CT.arcsList ? CT.arcsList() : []).length; return n ? n + (n > 1 ? ' arcs · réglages' : ' arc · réglages') : 'Noter les réglages de mes arcs'; })(), () => go('arcs')),
      tile('seances', 'Mes séances', list.length ? list.length + (list.length > 1 ? ' séances' : ' séance') : 'Historique et progrès', () => { go('seances'); CT.sessionsUI.goList(); }),
      tile('concours', 'Concours', 'Entre téléphones, en direct', () => go('concours')),
      tile('defis', 'Défis', (() => { const b = CT.defisUI ? CT.defisUI.badgeCount() : null; return b ? 'Jeux, records · ' + b[0] + '/' + b[1] + ' badges' : 'Jeux et records'; })(), () => go('defis')),
      tile('chrono', 'Chrono', 'Feux et sifflets de concours', () => go('chrono')),
      tile('reglages', 'Réglages', 'Arc à poulies, classique, nu', () => go('reglages')),
      tile('fleches', 'Flèches', 'Choisir et monter', () => go('fleches')),
      tile('regles', 'Règlements', 'FFTA 2027 et World Archery', () => go('reglements')),
      tile('videos', 'Vidéos', 'Les tutos de Docteur Bow', () => go('videos')));
    if (document.getElementById('view-messages')) grid.append(tile('messages', 'Messages', 'Le salon du club', () => go('messages')));
    root.append(h('h3', { class: 'hhead', text: 'Où va-t-on ?' }), grid);

    const tip = tipOfDay(); if (tip) root.append(tip);
    root.append(h('p', { class: 'foot', text: 'Archers de Lacuzon · 1re Compagnie de Morez' }));
  }

  // Mise à jour quand les séances arrivent (synchronisation) si l'accueil est affiché
  CT.store.subscribe(() => { const v = CT.$('#view-accueil'); if (v && !v.hidden) render(); });

  // Mise à jour quand les séances arrivent (synchronisation) si l'accueil est affiché
  CT.store.subscribe(() => { const v = CT.$('#view-accueil'); if (v && !v.hidden) render(); });

  CT.homeUI = { render };
})();
