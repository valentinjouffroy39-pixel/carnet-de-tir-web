/* Guide : choisir et monter ses flèches, avec trois outils (FOC, poids, flèche nue) */
(function(){
  const CT = window.CT, h = CT.h;
  const ALL = ['poulies', 'recurve', 'barebow'];
  const parse = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; };

  /* ---------- Schéma : anatomie ---------- */
  const ANATOMY = `<svg viewBox="0 0 380 150" role="img" aria-label="Schéma d'une flèche : encoche, empennage, tube, insert, pointe, longueur L et point d'équilibre B">
  <g stroke="var(--ink)" stroke-width="1.4" fill="none">
    <rect x="44" y="58" width="272" height="7" rx="1.5" fill="var(--surface2)"/>
    <rect x="292" y="58" width="24" height="7" fill="var(--muted)" opacity=".55"/>
    <polygon points="316,57 352,61.5 316,66" fill="var(--ink)"/>
    <path d="M44 58 L26 54 L26 69 L44 65 Z" fill="var(--gold)"/>
    <polygon points="62,58 78,58 98,38 82,38" fill="var(--accent)" opacity=".9"/>
    <polygon points="62,65 78,65 98,85 82,85" fill="var(--accent)" opacity=".9"/>
    <polygon points="82,58 98,58 118,43 102,43" fill="var(--accent)" opacity=".55"/>
  </g>
  <g font-family="Barlow,sans-serif" font-size="12" fill="var(--ink)" font-weight="600" text-anchor="middle">
    <text x="26" y="42">Encoche</text><text x="90" y="30">Empennage</text><text x="190" y="46">Tube (fût)</text>
    <text x="304" y="46">Insert</text><text x="352" y="46">Pointe</text>
  </g>
  <g stroke="var(--muted)" stroke-width="1">
    <path d="M44 100V92M316 100V92" /><path d="M44 96H316" /><path d="M44 96l6-3v6zM316 96l-6-3v6z" fill="var(--muted)"/>
    <path d="M214 120V70" stroke-dasharray="3 3"/>
  </g>
  <polygon points="214,70 209,79 219,79" fill="var(--blue)"/>
  <g font-family="Barlow,sans-serif" font-size="12" fill="var(--ink)" text-anchor="middle">
    <text x="120" y="114">Longueur L</text>
    <text x="214" y="136" fill="var(--blue)" font-weight="600">Point d'équilibre B</text>
  </g></svg>`;

  /* ---------- Éléments d'interface ---------- */
  const field = (label, input, hint) => h('div', { class: 'field' }, h('label', { text: label }), input, hint ? h('span', { class: 'hint', text: hint }) : null);
  const numInput = ph => h('input', { type: 'text', inputmode: 'decimal', placeholder: ph, autocomplete: 'off' });
  const tool = (title, ...kids) => h('div', { class: 'tool' }, h('h4', { text: title }), ...kids);

  function focTool(){
    const L = numInput('ex. 70'), B = numInput('ex. 42');
    const res = h('div', { class: 'res', 'aria-live': 'polite' });
    const band = h('i'), mark = h('b'), gauge = h('div', { class: 'gauge', 'aria-hidden': 'true' }, band, mark);
    band.style.left = (9 / 20 * 100) + '%'; band.style.width = (6 / 20 * 100) + '%';
    const upd = () => {
      const l = parse(L.value), b = parse(B.value);
      CT.clear(res);
      if (!(l > 0) || !(b > 0) || b >= l){ gauge.hidden = true; res.textContent = 'Entrez les deux mesures en cm (B doit être inférieur à L).'; return; }
      const foc = (b - l / 2) / l * 100;
      gauge.hidden = false; mark.style.left = Math.min(100, Math.max(0, foc / 20 * 100)) + '%';
      const msg = foc < 7 ? 'Équilibre très arrière : la flèche se stabilise mal. Alourdissez la pointe ou allégez l’arrière.'
        : foc < 9 ? 'Plutôt arrière : à surveiller, surtout aux grandes distances.'
        : foc <= 15 ? 'Dans la plage courante en tir à la cible.'
        : 'Très avant-lourde : elle risque de plonger aux grandes distances.';
      res.append(h('span', { class: 'num', text: CT.num(foc, 1) + ' %' }), h('div', { text: msg }));
    };
    [L, B].forEach(i => i.addEventListener('input', upd)); upd();
    return tool('Calculer l’équilibre avant (FOC)',
      h('p', { class: 'muted small', text: 'Posez la flèche à plat sur un tranchant (règle, doigt) : le point d’équilibre est l’endroit où elle ne penche pas. Mesurez-le depuis la gorge de l’encoche.' }),
      h('div', { class: 'row2' }, field('Longueur L (cm)', L), field('Équilibre B (cm)', B)),
      gauge, h('div', { class: 'muted small', text: 'Zone verte : plage courante 9–15 %. Les sources donnent des fourchettes de 7 à 16 %.' }), res);
  }

  function weightTool(){
    const W = numInput('ex. 380'), P = numInput('ex. 38');
    const res = h('div', { class: 'res', 'aria-live': 'polite' });
    const upd = () => {
      const w = parse(W.value), p = parse(P.value);
      CT.clear(res);
      if (!(w > 0) || !(p > 0)){ res.textContent = 'Entrez le poids de la flèche montée (en grains) et la puissance de l’arc à votre allonge (en lb).'; return; }
      const g = w / p;
      const msg = g < 5 ? 'Sous 5 grains par livre : trop léger, la plupart des fabricants d’arcs le déconseillent. Alourdissez la flèche.'
        : g < 6.5 ? 'Flèche légère : rapide, mais moins indulgente pour l’arc.'
        : g <= 8 ? 'Flèche de poids moyen : un bon compromis.' : 'Flèche lourde : plus lente, plus silencieuse et plus douce pour l’arc.';
      res.append(h('span', { class: 'num', text: CT.num(g, 1) + ' gr/lb' }), h('div', { class: 'muted small', text: '≈ ' + CT.num(w / 15.4324, 1) + ' g au total' }), h('div', { text: msg }));
    };
    [W, P].forEach(i => i.addEventListener('input', upd)); upd();
    return tool('Poids de flèche par livre de puissance',
      h('div', { class: 'row2' }, field('Flèche montée (grains)', W), field('Puissance (lb)', P)), res);
  }

  function bareTool(){
    const S = { hand: 'D', h: null, v: null };
    const res = h('div', { class: 'res', 'aria-live': 'polite' });
    const box = h('div');
    const group = (label, key, opts) => h('div', { class: 'field' }, h('label', { text: label }),
      h('div', { class: 'diag' }, opts.map(([val, txt]) => h('button', { type: 'button', class: 'opt', 'data-v': val, 'aria-pressed': String(S[key] === val), text: txt,
        onclick: () => { S[key] = val; draw(); } }))));
    function advise(){
      const out = [];
      // droitier : flèche nue à gauche = trop rigide ; gaucher : sens inversé
      if (S.h === 'L' || S.h === 'R'){
        if (S.h === 'L' ? S.hand === 'D' : S.hand === 'G')
          out.push('Flèche trop rigide. Diminuez la tension du berger. Si le ressort est déjà au minimum, alourdissez la pointe, allongez la flèche ou prenez un tube plus souple.');
        else out.push('Flèche trop souple. Augmentez la tension du berger. Si le ressort est déjà au maximum, allégez la pointe, raccourcissez la flèche ou prenez un tube plus rigide.');
      }
      if (S.v === 'H') out.push('Flèche nue haute : le point d’encochage est trop bas. Montez-le d’un millimètre.');
      if (S.v === 'B') out.push('Flèche nue basse : le point d’encochage est trop haut. Descendez-le d’un millimètre.');
      if (!out.length) out.push('La flèche nue vole avec le groupe empenné : ce réglage est bon. Notez-le dans vos notes de séance.');
      else out.push('Ne changez qu’un paramètre à la fois, puis refaites le test.');
      return out;
    }
    function draw(){
      CT.clear(box);
      box.append(
        group('Vous tirez…', 'hand', [['D', 'Droitier'], ['G', 'Gaucher']]),
        group('Où arrive la flèche nue par rapport au groupe empenné ? (horizontal)', 'h', [['L', 'À gauche'], ['C', 'Au même niveau'], ['R', 'À droite']]),
        group('Vertical', 'v', [['H', 'Plus haut'], ['C', 'Au même niveau'], ['B', 'Plus bas']]));
      CT.clear(res);
      if (S.h && S.v) advise().forEach(t => res.append(h('p', { text: t })));
      else res.textContent = 'Choisissez la position horizontale et verticale de la flèche nue.';
    }
    draw();
    return tool('Lire le test de la flèche nue', h('p', { class: 'muted small', text: 'Vue de derrière, depuis la ligne de tir. L’outil suppose un arc avec berger (classique ou nu).' }), box, res);
  }

  /* ---------- Contenu ---------- */
  const QUICK = {
    poulies: ['Tube carbone (ou aluminium-carbone) fin : il tient mieux le vent et va plus vite.', 'Raideur : tableau du fabricant avec la puissance de pointe, la longueur et le poids de pointe. Easton ajoute 3 lb par tranche de 25 grains de pointe au-delà de 100.', 'Longueur : l’allonge est fixée par les cames. Gardez au moins 1 pouce (2,5 cm) de dégagement devant le repose-flèche.', 'Empennage bas profil (ailettes) et encoche adaptée à la boucle de décoche.', 'Confirmez avec le test papier et le test de la flèche nue.'],
    recurve: ['Carbone ou aluminium : l’aluminium est plus lourd et se redresse ; le carbone est plus léger et plus rapide.', 'Longueur : votre allonge plus une marge de dégagement d’au moins 1 pouce (2,5 cm). Vérifiez avec le clicker.', 'Raideur : tableau du fabricant avec la puissance réelle à votre allonge, en comptant le poids de la pointe.', 'Plumes ou ailettes, selon votre budget et la météo.', 'Affinez avec le berger grâce au test de la flèche nue.'],
    barebow: ['Tendance courante : flèches plus lourdes, pointe plus lourde et FOC dans la partie haute de la plage, avec un empennage plus grand pour stabiliser sans viseur.', 'Raideur : choisissez au milieu de la plage du tableau, puis affinez avec le berger.', 'Longueur : allonge plus au moins 1 pouce (2,5 cm). Pas de clicker pour la contrôler : soyez régulier à l’ancrage.', 'Le test de la flèche nue est votre outil principal : prenez le temps de le faire.']
  };

  const SECTIONS = [
    { n: 1, title: 'Choisir ses flèches', items: [
      { id: 'a-anat', t: 'Anatomie d’une flèche', open: true, node: () => h('figure', null, CT.svgFromString(ANATOMY), h('figcaption', { text: 'La longueur L se mesure de la gorge de l’encoche à l’extrémité du tube. B est le point où la flèche s’équilibre.' })),
        d: ['Une flèche se compose d’un tube (le fût), d’une pointe vissée dans un insert collé dans le tube, d’une encoche qui s’appuie sur la corde et d’un empennage qui la stabilise en vol.'] },
      { id: 'a-mat', t: 'Le tube : aluminium, carbone, aluminium-carbone', tags: ['alu', 'carbone', 'matière'],
        d: ['Aluminium : rigide, se redresse après un choc, plus lourd. Bien pour débuter.', 'Carbone : plus léger et plus fin, donc plus rapide et moins sensible au vent. Il ne se redresse pas : un choc latéral peut le fissurer.', 'Aluminium-carbone : un noyau d’aluminium gainé de carbone, entre les deux.'] },
      { id: 'a-long', t: 'Longueur', tags: ['allonge', 'dégagement'],
        d: ['La longueur se mesure selon le fabricant : de la gorge de l’encoche à l’extrémité du tube (méthode Easton) ou jusqu’à l’extrémité de l’insert (d’autres marques). Vérifiez la méthode avant de comparer les tableaux.', 'Gardez toujours au moins 1 pouce (2,5 cm) de dégagement : à pleine allonge, la flèche doit dépasser nettement le repose-flèche.'],
        by: { poulies: 'L’allonge est fixée par les cames : prenez-la comme base, puis ajoutez le dégagement.', recurve: 'Votre allonge réelle compte : faites-la mesurer.', barebow: 'Même règle, sans clicker pour vérifier : soyez attentif à la régularité de l’ancrage.' },
        warn: 'Une flèche trop courte peut tomber du repose-flèche ou passer sur la main : ne la raccourcissez pas « pour voir ».' },
      { id: 'a-spine', t: 'Raideur (spine)', fig: ['spine', 'paradoxe'], tags: ['spine', 'tableau', 'raideur', 'puissance'],
        d: ['Le spine mesure la raideur du tube : un chiffre plus petit signifie un tube plus rigide (un 400 est plus rigide qu’un 600).',
          'Plus rigide quand : la flèche est plus courte, la pointe plus légère ou la puissance plus faible.', 'Plus souple quand : la flèche est plus longue, la pointe plus lourde ou la puissance plus forte.',
          'Pour choisir : utilisez le sélecteur du fabricant et un kit d’essai plutôt que de deviner. Easton compte 3 lb de plus par tranche de 25 grains de pointe au-delà de 100.'],
        tip: 'Sélecteur de tubes : utilisez celui de votre fabricant, ou demandez conseil à votre archerie ou à votre club.', warn: 'Le berger ne rattrape pas un tube de mauvais spine (FFTA).' },
      { id: 'a-poids', t: 'Diamètre et poids', tags: ['grains', 'livre', 'diamètre'],
        d: ['Un tube fin offre moins de prise au vent. Un tube plus gros se voit mieux dans la cible et touche plus facilement la ligne supérieure.', 'Respectez le poids minimal de flèche du fabricant de l’arc : une flèche trop légère renvoie l’énergie dans l’arc. Beaucoup de fabricants exigent au moins 5 grains par livre ; certains arcs de type classique ou traditionnel demandent plus.'],
        node: weightTool },
      { id: 'a-pointe', t: 'Pointe et insert', tags: ['insert', 'pointe', 'grains'],
        d: ['La pointe se visse ou se colle dans un insert. L’insert se choisit selon le diamètre intérieur du tube. Plus la pointe est lourde, plus l’avant pèse (FOC plus haut) et plus le tube se comporte comme un tube souple.'] },
      { id: 'a-encoche', t: 'Encoche', tags: ['encoche', 'corde'],
        d: ['Elle doit tenir sur la corde et tomber avec un léger tapotement. Trop serrée, elle ralentit ; trop lâche, elle tombe au moment de l’armement.', 'Choisissez la taille de l’encoche selon le diamètre de la corde.'] },
      { id: 'a-emp', t: 'Empennage', fig: 'empennage', tags: ['plumes', 'ailettes', 'plume de coq'],
        d: ['Plumes : légères, elles se stabilisent vite, mais craignent l’humidité. Ailettes en plastique : durables et étanches.', 'Une plume (ou ailette) « de coq » de couleur différente sert d’index : elle se place perpendiculaire à la corde, à l’opposé de la poignée, sauf indication contraire de votre repose-flèche.', 'Posez l’empennage environ ¾ de pouce (2 cm) devant le fond de l’encoche. Un empennage plus grand stabilise plus vite mais freine plus.'] },
      { id: 'a-foc', t: 'Équilibre avant (FOC)', tags: ['foc', 'équilibre'],
        d: ['Le FOC est le pourcentage de la longueur dont le point d’équilibre est décalé vers l’avant. Formule : FOC = ((B − L/2) ÷ L) × 100.', 'Trop haut, la flèche plonge aux grandes distances. Les plages varient selon les sources : Easton cite 10–15 %, d’autres 7–11 % ou 11–16 % en tir à la cible.'],
        node: focTool }
    ] },
    { n: 2, title: 'Monter ses flèches', items: [
      { id: 'm-outils', t: 'Outils et consommables', tags: ['outils', 'colle', 'balance'],
        d: ['Coupe-tube ou disque diamant, balance de précision, pied à coulisse, empenneuse, testeur de rotation, colle (thermofusible pour les inserts aluminium, époxy ou cyanoacrylate pour le carbone), alcool, masque anti-poussière, tire-flèche.'] },
      { id: 'm-pas', t: 'Montage pas à pas', open: true, tags: ['colle', 'insert', 'empennage', 'pointe'],
        steps: ['Mesurez et marquez la longueur. Coupez le carbone avec un disque diamant, avec un masque.', 'Équarrissez les extrémités (coupe bien perpendiculaire) et nettoyez à l’alcool, en suivant la notice de la colle.', 'Dépolissez légèrement la zone où l’insert se colle.', 'Collez l’insert en le faisant tourner, puis essuyez l’excès de colle.', 'Posez l’encoche en alignant sa fente avec la plume de coq (index).', 'Collez l’empennage environ ¾ de pouce (2 cm) devant l’encoche.', 'Vissez la pointe. Si elle est collée, chauffez uniquement la pointe ou l’insert.', 'Faites un test de rotation : la flèche tourne sur sa pointe sans osciller. Pesez-la et numérotez-la.'],
        warn: 'Ne chauffez jamais directement un tube carbone. La poussière de carbone est irritante : portez un masque et ventilez.' },
      { id: 'm-controles', t: 'Contrôles finaux', tags: ['poids', 'rectitude'],
        d: ['Vérifiez que toutes les flèches ont le même poids et la même longueur, tournent droit et n’ont ni fissure ni éclat. Retirez toute flèche douteuse du jeu.'] }
    ] },
    { n: 3, title: 'Régler avec la flèche nue', items: [
      { id: 'n-test', t: 'Le test de la flèche nue', open: true, fig: 'nue', tags: ['flèche nue', 'berger'],
        steps: ['Préparez au moins 3 flèches nues (sans empennage) et 3 flèches empennées, de même longueur et de même pointe.', 'Tirez-les à environ 15–20 m en alternant, sans corriger votre visée.', 'Observez où se regroupent les flèches nues par rapport au groupe empenné.', 'Corrigez un seul paramètre à la fois (tension du berger, point d’encochage, pointe), puis recommencez.'],
        node: bareTool, warn: 'Si la flèche nue est très éloignée du groupe, le spine est probablement mal choisi : changez de tube avant de multiplier les réglages.' }
    ] },
    { n: 4, title: 'Entretenir ses flèches', items: [
      { id: 'e-entretien', t: 'Contrôle et rangement', tags: ['fissure', 'entretien'],
        d: ['Avant chaque séance, regardez les tubes, les encoches et l’empennage. Une encoche fendue, un tube plié ou une pointe qui bouge se remplacent aussitôt.', 'Pliez doucement un tube carbone en l’écoutant : un craquement signale une fissure. Retirez-le du jeu.', 'Rangez les flèches droites, à l’abri de la chaleur.'],
        warn: 'Ne tirez jamais une flèche carbone fissurée : elle peut éclater au départ et blesser.' }
    ] }
  ];

  /* ---------- Rendu ---------- */
  function itemNode(it, style){
    const det = h('details', { class: 'item', id: it.id });
    if (it.open) det.setAttribute('open', '');
    det.append(h('summary', null, h('span', { text: it.t })));
    const body = h('div', { class: 'body' });
    (it.d || []).forEach(p => body.append(h('p', { text: p })));
    if (it.fig) body.append(...CT.figNode(it.fig));
    if (it.steps) body.append(h('ol', { class: 'steps' }, it.steps.map(s => h('li', { text: s }))));
    if (it.by){
      const by = h('div', { class: 'by' });
      ALL.forEach(k => { if (it.by[k] && (style === 'all' || k === style)) by.append(h('div', { class: 'b ' + k }, h('span', { class: 'badge ' + k, text: CT.BOW_NAMES[k] }), h('p', { text: it.by[k] }))); });
      if (by.childNodes.length) body.append(by);
    }
    if (it.node) body.append(it.node());
    if (it.tip) body.append(h('div', { class: 'tip' }, h('b', { text: 'Astuce' }), it.tip));
    if (it.warn) body.append(h('div', { class: 'warn' }, h('b', { text: 'Attention' }), it.warn));
    det.append(body);
    return det;
  }

  function render(){
    const root = CT.$('#view-fleches'); if (!root) return;
    let style = CT.pref.get('arrowStyle', 'recurve'); if (!ALL.includes(style)) style = 'recurve';
    CT.clear(root);
    root.append(h('h2', { text: 'Choisir et monter ses flèches' }),
      h('p', { class: 'lead', text: 'Les bonnes pièces, dans le bon ordre : tube, pointe, encoche, empennage, puis montage et réglage.' }));

    const quick = h('div', { class: 'card' });
    const chips = h('div', { class: 'chips' });
    const qbody = h('div');
    const body = h('div');
    function paint(){
      CT.clear(chips); CT.clear(qbody); CT.clear(body);
      ALL.forEach(k => chips.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === style), text: CT.BOW_NAMES[k],
        onclick: () => { style = k; CT.pref.set('arrowStyle', k); paint(); } })));
      qbody.append(h('ul', { style: { margin: '6px 0 0', paddingLeft: '20px' } }, QUICK[style].map(t => h('li', { text: t, style: { margin: '4px 0' } }))));
      SECTIONS.forEach(sec => {
        body.append(h('div', { class: 'sect-h' }, h('span', { class: 'n', text: String(sec.n) }), h('h3', { text: sec.title })));
        sec.items.forEach(it => body.append(itemNode(it, style)));
      });
    }
    quick.append(h('h3', { text: 'Choix rapide pour votre arc' }), chips, qbody);
    root.append(quick, body);
    root.append(h('p', { class: 'foot', text: 'Les valeurs données sont des points de départ courants. Les tableaux des fabricants et un essai avec un kit de flèches restent la référence.' }));
    paint();
  }

  CT.arrowsUI = { render };
})();
