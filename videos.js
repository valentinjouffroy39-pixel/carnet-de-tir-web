/* Vidéos de la chaîne YouTube « Docteur Bow » : quelques vidéos choisies et des recherches par thème dans la chaîne */
(function(){
  const CT = window.CT, h = CT.h;
  const CHAINE = 'https://www.youtube.com/@DocteurBow';

  // Vidéos vérifiées sur la chaîne Docteur Bow, rangées par rubrique
  const SECTIONS = [
    { id: 'technique', t: 'Technique', intro: 'Posture, bras d’arc, ancrage, décoche, visée et mental.',
      videos: [{ id: 'cfEaGvLwBHg', t: 'Le bras d’arc au tir à l’arc : comprendre et bien le verrouiller', tag: 'Bras d’arc' }],
      themes: [['🧍', 'Posture et placement', 'posture'], ['💪', 'Bras d’arc', 'bras d’arc'], ['👄', 'Ancrage', 'ancrage'],
        ['✋', 'Décoche et lâcher', 'décoche'], ['🎯', 'Visée', 'visée'], ['🌬️', 'Respiration et routine', 'routine'],
        ['🧠', 'Mental et concours', 'mental'], ['🐣', 'Débuter', 'débutant']] },
    { id: 'materiel', t: 'Matériel', intro: 'Choisir, monter, régler et tester son équipement.',
      videos: [{ id: 'PNGfIgqzKk8', short: true, t: 'Comment fonctionne un arc à poulies ?', tag: 'Arc à poulies · vidéo courte' }],
      themes: [['🛒', 'Quel arc choisir', 'quel arc'], ['⚙️', 'Arc à poulies', 'poulies'], ['🪵', 'Arc classique', 'arc classique'],
        ['🏹', 'Flèches', 'flèches'], ['🔭', 'Viseur', 'viseur'], ['⚖️', 'Stabilisation', 'stabilisation'],
        ['🔘', 'Décocheur', 'décocheur'], ['🪶', 'Repose-flèche et berger', 'repose'], ['🧵', 'Corde', 'corde'],
        ['🔧', 'Réglages', 'réglage'], ['🧪', 'Tests de matériel', 'test']] }
  ];
  const CHAINE_VIDEO = { id: 'fcXv-7LWMX8', t: 'DR. BOW ARCHERY ouvre ses portes : l’archerie près de Metz', tag: 'La chaîne' };

  const url = v => v.short ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id;
  const search = q => CHAINE + '/search?query=' + encodeURIComponent(q);

  // Ouvre YouTube : dans l'appli YouTube sur téléphone, dans un nouvel onglet sinon
  CT.openExternal = function(u){
    const C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform()){ location.href = u; return; }
    const w = window.open(u, '_blank', 'noopener');
    if (!w) location.href = u;
  };

  function render(){
    const root = CT.$('#view-videos'); if (!root) return;
    CT.clear(root);
    root.append(h('button', { type: 'button', class: 'back', style: { display: 'block' }, text: '‹ Manuel', onclick: () => { try { location.hash = 'manuel'; } catch (e) {} } }));
    root.append(h('h2', { text: 'Vidéos' }));
    root.append(CT.duck('Les vidéos de Docteur Bow, rangées en deux rubriques : technique et matériel. Touchez une vidéo ou un sujet : YouTube s’ouvre sur ses vidéos à ce sujet (connexion Internet nécessaire).', { cls: 'lead' }));

    const card = v => {
      const img = h('img', { src: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg', alt: '', loading: 'lazy', decoding: 'async' });
      img.onerror = () => img.parentNode && img.parentNode.classList.add('noimg');
      return h('button', { type: 'button', class: 'vcard', onclick: () => CT.openExternal(url(v)) },
        h('span', { class: 'vthumb' + (v.short ? ' short' : '') }, img, h('span', { class: 'vplay', 'aria-hidden': 'true', text: '▶' })),
        h('span', { class: 'vtxt' }, h('span', { class: 'vtag', text: v.tag }), h('span', { class: 'vt', text: v.t }), h('span', { class: 'muted small', text: 'Docteur Bow · YouTube' })));
    };
    // sommaire
    root.append(h('div', { class: 'chips vjump' }, SECTIONS.map(sec => h('button', { type: 'button', class: 'chip', text: sec.t,
      onclick: () => { const el = document.getElementById('vsec-' + sec.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }))));
    SECTIONS.forEach(sec => {
      root.append(h('h3', { class: 'hhead', id: 'vsec-' + sec.id, text: sec.t }), h('p', { class: 'muted small', style: { margin: '-6px 2px 10px' }, text: sec.intro }));
      root.append(h('div', { class: 'vlist' }, sec.videos.map(card)));
      root.append(h('div', { class: 'lbl muted', style: { margin: '14px 2px 8px' }, text: 'Toutes ses vidéos sur…' }));
      root.append(h('div', { class: 'vthemes' }, sec.themes.map(([ic, t, q]) => h('button', { type: 'button', class: 'vtheme', onclick: () => CT.openExternal(search(q)) },
        h('span', { class: 'vi', 'aria-hidden': 'true', text: ic }), h('span', { text: t })))));
    });
    root.append(h('h3', { class: 'hhead', text: 'La chaîne' }), h('div', { class: 'vlist' }, card(CHAINE_VIDEO)));
    root.append(h('button', { type: 'button', class: 'btn block', style: { marginTop: '14px' }, text: '▶ Toutes les vidéos de la chaîne', onclick: () => CT.openExternal(CHAINE + '/videos') }));
    root.append(h('p', { class: 'foot', text: 'Contenu de la chaîne YouTube « Docteur Bow », indépendante du club et de la FFTA. Pour la réglementation, référez-vous à la rubrique Règlements (FFTA et World Archery).' }));
  }

  CT.videosUI = { render };
})();
