/* Règlements FFTA et World Archery : résumé, avec liens vers les textes officiels */
(function(){
  const CT = window.CT, h = CT.h;

  const SRC = {
    waB3: { t: 'World Archery — Livre 3, Tir sur cible (version du 13 mars 2026)', u: 'https://extranet.worldarchery.sport/documents/index.php/?doc=7626&inline=1' },
    waB2: { t: 'World Archery — Livre 2, Épreuves (version du 15 août 2026)', u: 'https://extranet.worldarchery.sport/documents/index.php/?doc=7776&inline=1' },
    wa11: { t: 'World Archery — test de l’anneau à 11 points (Antalya 2025)', u: 'https://www.worldarchery.sport/news/202001/11-11-11-great-big-rule-change-test-world-cup-antalya' },
    ffRS: { t: 'FFTA — Règlements sportifs, version juillet 2026', u: 'https://www.ffta.fr/actualites/reglements-sportifs-version-juillet-2026-en-ligne' },
    ffExt: { t: 'FFTA — Règlements sportifs, extrait (édition décembre 2024)', u: 'https://www.ffta.fr/sites/default/files/2025-05/Extrait%20RF%20et%20MPF%20pour%20Site%20internet.pdf' },
    ffSalle: { t: 'FFTA — Le tir à 18 m', u: 'https://www.ffta.fr/pratiquer/disciplines-officielles-et-nouvelles-pratiques/le-tir-en-salle' },
    ffTAE: { t: 'FFTA — Le Tir à l’Arc Extérieur', u: 'https://www.ffta.fr/pratiquer/disciplines-officielles-et-nouvelles-pratiques/le-tir-larc-exterieur' },
    ffDist: { t: 'FFTA — Les distinctions nationales', u: 'https://www.ffta.fr/pratiquer/les-distinctions/les-distinctions-nationales' }
  };

  const FFTA = [
    { id: 'r-cat', t: 'Catégories d’âge', src: ['ffExt', 'ffTAE'],
      d: ['Les catégories sont : U11, U13, U15, U18, U21, Senior 1, Senior 2, Senior 3, plus une catégorie Scratch. Le surclassement est possible.',
        'En para-tir à l’arc : Open, Fédéral, Challenge, Critérium, W1, Sup1, Sup2, HV Libre, HV1 et HV2/3.',
        'Trois types d’arcs sont classés : arc classique, arc à poulies et arc nu.'] },
    { id: 'r-salle', t: 'Tir à 18 m (salle)', src: ['ffSalle', 'ffExt', 'waB2'],
      d: ['Distance officielle : 18 m. Qualification en 2 séries de 60 flèches au maximum (2 × 60 ou 3 × 60), soit 20 volées de 3 flèches par série de 60.',
        'Blasons officiels : 60 cm pour les U13 et U15, 40 cm pour les U18, U21 et adultes. Le trispot n’a que les zones 6 à 10, et on tire une flèche par spot.',
        'À l’arc à poulies, seul le 10 intérieur vaut 10 et le reste du jaune vaut 9 (règle World Archery).'],
      tip: 'L’onglet Chrono reproduit ce format : 3 flèches en 2 minutes, avec les lignes AB et CD.' },
    { id: 'r-tae', t: 'Tir à l’Arc Extérieur : distances officielles', src: ['ffTAE', 'ffDist'],
      table: [['Catégorie', 'Arc classique', 'Arc à poulies'],
        ['U11', '20 m · 80 cm', '—'], ['U13', '30 m · 80 cm', '—'], ['U15', '40 m · 80 cm', 'voir règlement'],
        ['U18', '60 m · 122 cm', '50 m · 80 cm (6 zones)'], ['U21', '70 m · 122 cm', '50 m · 80 cm (6 zones)'],
        ['Senior 1 et 2', '70 m · 122 cm', '50 m · 80 cm (6 zones)'], ['Senior 3', '60 m · 122 cm', '50 m · 80 cm (6 zones)']],
      d: ['Le blason de 122 cm a un 10 de 12,2 cm de diamètre. Le TAE national se tire aussi à 50 m sur blason de 122 cm.'] },
    { id: 'r-10p', t: 'Le 10+ dans les classements FFTA', src: ['ffExt'],
      d: ['Les résultats FFTA comptent les 10 et les 10+ (le petit cercle intérieur, appelé X en anglais). Ils servent à départager les égalités et les records : c’est ce que l’appli compte dans « dont 10+ ».'] },
    { id: 'r-2027', t: 'Saison 2027 : nouvelle version des règlements', src: ['ffRS'],
      d: ['La FFTA a publié une nouvelle version de ses règlements sportifs, datée de juillet 2026. Elle s’applique aux compétitions de la saison 2027.'],
      warn: 'Consultez toujours la version en vigueur et le mandat du concours : les organisateurs y précisent les blasons, les horaires et le rythme de tir.' }
  ];

  const WA = [
    { id: 'w-temps', t: 'Temps de tir', src: ['waB3'],
      d: ['Une volée compte 3 ou 6 flèches.',
        'Épreuves courantes : 40 secondes par flèche en qualification et en match individuel (réductible à 30 si l’invitation le précise), soit 2 minutes pour 3 flèches et 4 minutes pour 6.',
        'Épreuves du classement mondial : 30 secondes par flèche. Tir alterné et équipes : 20 secondes par flèche.'] },
    { id: 'w-signaux', t: 'Feux et signaux sonores', src: ['waB3'],
      d: ['Feu rouge et 2 signaux : on prend place sur la ligne. 10 secondes plus tard, feu vert et 1 signal : on tire.',
        'Feu jaune (orange en France) : il reste 30 secondes. Feu rouge et 2 signaux : fin du tir de la ligne. 3 signaux : on va marquer les points.',
        'Au moins 5 signaux : arrêt immédiat de tous les tirs.',
        'Il est interdit de lever le bras d’arc avant le signal de début.'] },
    { id: 'w-points', t: 'Compter les points', src: ['waB3'],
      d: ['Une flèche qui touche la ligne entre deux zones prend la valeur la plus haute.',
        'Une flèche qui rebondit est comptée d’après la marque laissée sur le blason. Une flèche qui pend est comptée là où sa pointe est entrée. Un arbitre doit intervenir.',
        'S’il y a trop de flèches dans la cible, seules les plus faibles (3, 4 ou 6 selon l’épreuve) sont comptées.',
        'À l’arc à poulies, seul le 10 intérieur vaut 10 ; le reste du jaune vaut 9.'] },
    { id: 'w-egal', t: 'Égalités et barrages', src: ['waB3'],
      d: ['Aux longues distances, on départage au nombre de X (10 intérieurs). Aux courtes distances, au nombre de 10, puis de 9.',
        'En match individuel, le barrage se tire à une flèche chacun ; si les deux manquent, chacun tire une flèche de plus.'] },
    { id: 'w-mat', t: 'Matériel autorisé selon l’arc', src: ['waB3'],
      by: {
        recurve: 'Un seul viseur, sans prisme, loupe ni niveau. Un indicateur d’allonge (clicker) non électrique. Aucun œilleton ni repère de visée sur la corde. Point d’appui du berger au plus à 4 cm en arrière du point de pivot.',
        poulies: 'Puissance maximale 60 lb. Viseur avec réglages et niveau, œilleton et décocheur autorisés (le décocheur ne doit pas être fixé à demeure). Point d’appui au plus à 6 cm en arrière du point de pivot.',
        barebow: 'Ni viseur ni stabilisateur, pas de clicker. L’arc, avec tous ses poids et accessoires, doit passer dans un anneau de 12,2 cm de diamètre. Décalage des doigts et ancrage décalé autorisés. Point d’appui au plus à 2 cm en arrière du point de pivot.'
      } },
    { id: 'w-viseur', t: 'Viseur et aides à la visée', src: ['waB3'],
      d: ['Le règlement du viseur dépend du type d’arc (articles 9.1.5, 9.2.6 et 9.3 du Livre 3).'],
      by: {
        recurve: 'Un seul viseur, avec un seul point de visée. Interdits : prisme, lentille ou loupe, niveau, et toute pièce électrique ou électronique. Réglages latéral et vertical autorisés, ainsi qu’une extension. Le point de visée ne doit pas entrer de plus de 2 cm dans la ligne de visée : une fibre optique plus longue doit être coudée après 2 cm, son autre bout hors de la vue. Une réglette des distances est permise si elle n’aide pas à viser. Sur la corde : un seul repère de lèvre ou de nez, aucun œilleton ni repère de visée, et la fin du pontage ne doit pas être dans le champ de vision à l’ancrage.',
        poulies: 'Réglages latéral et vertical autorisés, ainsi qu’un niveau, des lentilles grossissantes et des prismes. Les points en fibre optique sont permis, éclairés au besoin par un bâton lumineux chimique enfermé pour ne gêner personne. Sur la corde : œilleton, dispositif qui maintient l’œilleton aligné, repères de lèvre et de nez, boucle de décoche. Aucune pièce électrique ou électronique.',
        barebow: 'Aucun viseur. L’arc doit être nu (sauf le repose-flèche) : pas de saillie, de repère, de défaut ou de lamelle dans la fenêtre qui pourrait aider à viser, et tout marquage dans cette zone doit être masqué par un adhésif. Aucun repère sur la corde, ni de lèvre ni de nez. Décalage des doigts et ancrage décalé autorisés.'
      },
      warn: 'Les lunettes ne doivent pas avoir de verres à micro-trous ni de repère de visée.' },
    { id: 'w-electro', t: 'Téléphone, montre et appareils électroniques', src: ['waB3'],
      d: ['Tout appareil électrique ou électronique fixé sur le matériel est interdit, de même que les communications vocales, casques et réducteurs de bruit devant la ligne d’attente (article 9.4.2).',
        'Devant la ligne d’attente, un téléphone ou une montre sont permis seulement pour relever les impacts, photographier les flèches et les feuilles de marque, ou suivre des données physiologiques comme le rythme cardiaque, sans gêner la vue des autres (article 9.4.1).',
        'Un logiciel qui aide à régler le viseur est interdit partout sur le terrain, y compris derrière la ligne, jusqu’à l’espace du public (article 9.4.2).',
        'Jumelles et longues-vues servent seulement à repérer les flèches, pas à mesurer les distances ; le haut d’une longue-vue doit rester sous l’aisselle de l’archer en pleine allonge (article 9.5).'],
      warn: 'En compétition, n’utilisez pas les conseils de correction du viseur du Carnet de tir sur le terrain : un logiciel d’aide au réglage du viseur y est interdit. Relever vos impacts et suivre votre rythme cardiaque avec la montre restent permis.' },
    { id: 'w-fleches', t: 'Flèches', src: ['waB3'],
      d: ['Diamètre du tube : 9,3 mm au maximum. Pointe : 9,4 mm au maximum. Le « wrap » ne compte pas dans le diamètre mais ne doit pas dépasser 22 cm depuis la gorge de l’encoche.',
        'Le matériel de l’archer ne doit comporter aucun motif de camouflage.'] },
    { id: 'w-11', t: 'L’anneau à 11 points', src: ['wa11', 'waB2'],
      d: ['World Archery a testé en 2025, à l’étape d’Antalya de la Coupe du monde, un X qui vaut 11 points au lieu de 10.',
        'Dans le règlement général en vigueur, le X reste un 10 qui sert à départager. Vérifiez le règlement de chaque épreuve.'] }
  ];

  function srcNode(keys){
    return h('div', { class: 'src' }, h('b', { text: 'Source officielle' }),
      keys.map(k => h('a', { href: SRC[k].u, target: '_blank', rel: 'noopener', text: SRC[k].t })));
  }
  function itemNode(it, style){
    const det = h('details', { class: 'item', id: it.id });
    det.append(h('summary', null, h('span', { text: it.t })));
    const body = h('div', { class: 'body' });
    (it.d || []).forEach(p => body.append(h('p', { text: p })));
    if (it.table){
      const [head, ...rows] = it.table;
      body.append(h('div', { class: 'rtab-wrap' }, h('table', { class: 'rtab' },
        h('thead', null, h('tr', null, head.map(c => h('th', { text: c })))),
        h('tbody', null, rows.map(r => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', { text: c }))))))));
    }
    if (it.by){
      const by = h('div', { class: 'by' });
      ['poulies', 'recurve', 'barebow'].forEach(k => { if (it.by[k] && (style === 'all' || style === k)) by.append(h('div', { class: 'b ' + k }, h('span', { class: 'badge ' + k, text: CT.BOW_NAMES[k] }), h('p', { text: it.by[k] }))); });
      body.append(by);
    }
    if (it.tip) body.append(h('div', { class: 'tip' }, h('b', { text: 'Astuce' }), it.tip));
    if (it.warn) body.append(h('div', { class: 'warn' }, h('b', { text: 'Attention' }), it.warn));
    body.append(srcNode(it.src));
    det.append(body);
    return det;
  }

  function mount(){
    const root = CT.$('#view-manuel'); if (!root || root.querySelector('.mode-switch')) return;
    const lead = root.querySelector('.lead');
    const manPart = h('div', { class: 'man-part' });
    let n = lead ? lead.nextSibling : null;
    while (n){ const nx = n.nextSibling; manPart.append(n); n = nx; }
    const rules = h('div', { class: 'rules-part', hidden: true });
    const style = () => CT.pref.get('manualStyle', 'all');
    function fillRules(){
      CT.clear(rules);
      rules.append(h('p', { class: 'muted small', text: 'Résumé des points utiles à l’entraînement, avec un lien vers le texte officiel sous chaque fiche. En cas de doute, c’est le texte officiel et l’arbitre qui font foi.' }));
      rules.append(h('h3', { class: 'rhead', text: 'Fédération Française de Tir à l’Arc (FFTA)' }));
      FFTA.forEach(it => rules.append(itemNode(it, style())));
      rules.append(h('h3', { class: 'rhead', text: 'World Archery (règlement international)' }));
      WA.forEach(it => rules.append(itemNode(it, style())));
      rules.append(h('p', { class: 'foot', text: 'Textes consultés en décembre 2026. Les règlements évoluent chaque saison : vérifiez la version en vigueur avant une compétition.' }));
    }
    const sw = h('div', { class: 'seg mode-switch', role: 'tablist', 'aria-label': 'Contenu du manuel' });
    const b1 = h('button', { type: 'button', class: 'opt', role: 'tab', 'aria-selected': 'true', 'aria-pressed': 'true', text: 'Réglages et matériel' });
    const b2 = h('button', { type: 'button', class: 'opt', role: 'tab', 'aria-selected': 'false', 'aria-pressed': 'false', text: 'Règlements' });
    const set = r => {
      manPart.hidden = r; rules.hidden = !r;
      [[b1, !r], [b2, r]].forEach(([b, v]) => { b.setAttribute('aria-selected', String(v)); b.setAttribute('aria-pressed', String(v)); });
      if (r) fillRules();
      CT.pref.set('manualMode', r ? 'rules' : 'manual');
    };
    b1.onclick = () => set(false); b2.onclick = () => set(true);
    sw.append(b1, b2);
    root.append(sw, manPart, rules);
    if (CT.pref.get('manualMode', 'manual') === 'rules') set(true);
  }

  CT.rulesUI = { mount };
})();
