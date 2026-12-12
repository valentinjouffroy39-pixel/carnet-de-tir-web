/* Vidéos de la chaîne YouTube « Docteur Bow » : quelques vidéos choisies et des recherches par thème dans la chaîne */
(function(){
  const CT = window.CT, h = CT.h;
  const CHAINE = 'https://www.youtube.com/@DocteurBow';

  // Vidéos vérifiées sur la chaîne Docteur Bow
  const VIDEOS = [
    { id: 'cfEaGvLwBHg', t: 'Le bras d’arc au tir à l’arc : comprendre et bien le verrouiller', tag: 'Technique' },
    { id: 'PNGfIgqzKk8', short: true, t: 'Comment fonctionne un arc à poulies ?', tag: 'Matériel · vidéo courte' },
    { id: 'fcXv-7LWMX8', t: 'DR. BOW ARCHERY ouvre ses portes : l’archerie près de Metz', tag: 'La chaîne' }
  ];
  // Recherches dans la chaîne : toujours à jour, même quand de nouvelles vidéos sortent
  const THEMES = [
    ['💪', 'Bras d’arc et posture', 'bras d’arc'],
    ['🎯', 'Visée et viseur', 'viseur'],
    ['✋', 'Décoche et lâcher', 'décoche'],
    ['🔧', 'Réglages de l’arc', 'réglage'],
    ['🏹', 'Flèches', 'flèches'],
    ['⚙️', 'Arc à poulies', 'poulies'],
    ['🪵', 'Arc classique', 'arc classique'],
    ['🧠', 'Mental et concours', 'mental'],
    ['🛒', 'Choisir son matériel', 'matériel'],
    ['🎤', 'Interviews', 'interview']
  ];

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
    root.append(CT.duck('Les vidéos de Docteur Bow, archer et youtubeur. Touchez une vidéo ou un thème : YouTube s’ouvre (connexion Internet nécessaire).', { cls: 'lead' }));

    root.append(h('h3', { class: 'hhead', text: 'À voir' }));
    const list = h('div', { class: 'vlist' });
    VIDEOS.forEach(v => {
      const img = h('img', { src: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg', alt: '', loading: 'lazy', decoding: 'async' });
      img.onerror = () => img.parentNode && img.parentNode.classList.add('noimg');
      list.append(h('button', { type: 'button', class: 'vcard', onclick: () => CT.openExternal(url(v)) },
        h('span', { class: 'vthumb' + (v.short ? ' short' : '') }, img, h('span', { class: 'vplay', 'aria-hidden': 'true', text: '▶' })),
        h('span', { class: 'vtxt' }, h('span', { class: 'vtag', text: v.tag }), h('span', { class: 'vt', text: v.t }), h('span', { class: 'muted small', text: 'Docteur Bow · YouTube' }))));
    });
    root.append(list);

    root.append(h('h3', { class: 'hhead', text: 'Par thème' }));
    const grid = h('div', { class: 'vthemes' });
    THEMES.forEach(([ic, t, q]) => grid.append(h('button', { type: 'button', class: 'vtheme', onclick: () => CT.openExternal(search(q)) },
      h('span', { class: 'vi', 'aria-hidden': 'true', text: ic }), h('span', { text: t }))));
    root.append(grid);
    root.append(h('button', { type: 'button', class: 'btn block', style: { marginTop: '14px' }, text: '▶ Toutes les vidéos de la chaîne', onclick: () => CT.openExternal(CHAINE + '/videos') }));
    root.append(h('p', { class: 'foot', text: 'Contenu de la chaîne YouTube « Docteur Bow », indépendante du club et de la FFTA. Pour la réglementation, référez-vous à la rubrique Règlements (FFTA et World Archery).' }));
  }

  CT.videosUI = { render };
})();
