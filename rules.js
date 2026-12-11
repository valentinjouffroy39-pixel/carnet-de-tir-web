/* Règlements FFTA et World Archery : résumé, avec liens vers les textes officiels */
(function(){
  const CT = window.CT, h = CT.h;

  const SRC = {
    waB3: { t: 'World Archery — Livre 3, Tir sur cible (version du 13 mars 2026)', u: 'https://extranet.worldarchery.sport/documents/index.php/?doc=7626&inline=1' },
    waB2: { t: 'World Archery — Livre 2, Épreuves (version du 15 août 2026)', u: 'https://extranet.worldarchery.sport/documents/index.php/?doc=7776&inline=1' },
    wa11: { t: 'World Archery — test de l’anneau à 11 points (Antalya 2025)', u: 'https://www.worldarchery.sport/news/202001/11-11-11-great-big-rule-change-test-world-cup-antalya' },
    ffRS: { t: 'FFTA — Règlements sportifs et arbitrage, saison 2027 (version novembre 2026)', u: 'https://www.ffta.fr/actualites/reglements-sportifs-version-juillet-2026-en-ligne' },
    ffExt: { t: 'FFTA — Règlements sportifs, extrait (édition décembre 2024)', u: 'https://www.ffta.fr/sites/default/files/2025-05/Extrait%20RF%20et%20MPF%20pour%20Site%20internet.pdf' },
    ffSalle: { t: 'FFTA — Le tir à 18 m', u: 'https://www.ffta.fr/pratiquer/disciplines-officielles-et-nouvelles-pratiques/le-tir-en-salle' },
    ffTAE: { t: 'FFTA — Le Tir à l’Arc Extérieur', u: 'https://www.ffta.fr/pratiquer/disciplines-officielles-et-nouvelles-pratiques/le-tir-larc-exterieur' },
    ffDist: { t: 'FFTA — Les distinctions nationales', u: 'https://www.ffta.fr/pratiquer/les-distinctions/les-distinctions-nationales' }
  };

  const FFTA = [
    { id: 'r-cat', t: 'Catégories d’âge', src: ['ffRS'], ref: 'Règlements généraux, art. C.3.1, p. 43, et catégories reconnues, p. 51',
      d: ['L’âge pris en compte est celui atteint dans l’année civile de la licence. La saison va du 1er septembre au 31 août.'],
      table: [['Catégorie', 'Âge'], ['U11', '10 ans et moins'], ['U13', '11 et 12 ans'], ['U15', '13 et 14 ans'], ['U18', '15, 16 et 17 ans'], ['U21', '18, 19 et 20 ans'], ['Senior 1', '21 à 39 ans'], ['Senior 2', '40 à 59 ans'], ['Senior 3', '60 ans et plus']],
      tip: 'Les U11 tirent avec des arcs classiques de faible puissance (20 lb au plus, marqués sur les branches), avec un centre de cible à 1,10 m au plus du sol.' },
    { id: 'r-salle', t: 'Tir à 18 m (salle)', src: ['ffRS'], ref: 'Tir à 18 m, art. II.A.7.1 à II.A.7.6, p. 238 à 240',
      d: ['Chaque épreuve se tire en 60 flèches, à 18 m ou à 25 m. Le concours combiné enchaîne 2 × 25 m puis 2 × 18 m.',
        'Arcs admis : classique, à poulies, nu, ainsi que droit, traditionnel et à poulies nu (ces trois derniers ne sont pas ouverts au championnat de France).'],
      table: [['Catégorie', '18 m', '25 m', 'Blason'],
        ['Classique U11', '60 cm (à 10 m)', '—', 'unique'], ['Classique U13', '60 cm', '80 cm', 'unique'], ['Classique U15', '60 cm', '80 cm', 'unique ou triple'],
        ['Classique U18 à S3', '40 cm', '60 cm', 'unique ou triple'], ['Poulies U15 à S3', '40 cm', '60 cm', 'triple'],
        ['Arc nu U13/U15', '60 cm', '80 cm', 'unique'], ['Arc nu U18/U21 et S1 à S3', '40 cm', '60 cm', 'unique']],
      tableCap: 'Les blasons triples peuvent être verticaux ou triangulaires ; au championnat de France, ils sont obligatoirement verticaux.',
      tip: 'Duels : en classique, au meilleur des 5 sets de 3 flèches ; à poulies, 5 volées de 3 flèches au score cumulé. L’onglet Chrono reproduit le rythme des volées.' },
    { id: 'r-tae', t: 'Tir à l’Arc Extérieur : distances', src: ['ffRS'], ref: 'Tir à l’Arc Extérieur, art. II.A.7.1, p. 123',
      d: ['Distances internationales : 72 flèches (2 × 36). Blason de 80 cm « 1-X » (complet) ou « 5-X » (réduit à 6 zones, à poulies).'],
      table: [['Catégorie', 'Arc classique', 'Arc à poulies'],
        ['U11', '20 m · 80 cm', '—'], ['U13', '30 m · 80 cm', '40 m · 80 cm'], ['U15', '40 m · 80 cm', '40 m · 80 cm'],
        ['U18', '60 m · 122 cm', '50 m · 80 cm (6 zones)'], ['U21, S1, S2', '70 m · 122 cm', '50 m · 80 cm (6 zones)'], ['Senior 3', '60 m · 122 cm', '50 m · 80 cm (6 zones)']],
      table2: [['Catégorie', 'Classique', 'Arc nu', 'Poulies'],
        ['U11', '15 m · 80 cm', '—', '—'], ['U13', '20 m · 80 cm', '30 m · 80 cm', '30 m · 80 cm'], ['U15', '30 m · 80 cm', '30 m · 80 cm', '30 m · 80 cm'],
        ['U18, U21', '50 m · 122 cm', '50 m · 122 cm', '50 m · 122 cm'], ['S1, S2, S3', '50 m · 122 cm', '50 m · 122 cm', '50 m · 122 cm']],
      table2Cap: 'Distances nationales. Les distances courtes des jeunes ne valent que jusqu’au niveau régional ; pour les U11 et U13 en classique, le centre du blason est à 1,10 m.' },
    { id: 'r-10p', t: 'Le 10+ et les égalités', src: ['ffRS'], ref: 'Règlements sportifs et arbitrage, saison 2027',
      d: ['Les résultats FFTA comptent les 10 et les 10+ (le petit cercle intérieur, appelé X en anglais). Ils servent à départager les égalités : c’est ce que l’appli compte dans « dont 10+ ».'] },
    { id: 'r-2027', t: 'Ce qui change pour la saison 2027', src: ['ffRS'], ref: 'Liste des changements, p. 2 et 3',
      d: ['La version de novembre 2026 des Règlements sportifs et arbitrage s’applique à toutes les compétitions de la saison 2027.'],
      steps: [
        'L’arc chasse devient l’arc traditionnel ; plusieurs points d’ancrage y sont désormais possibles.',
        'Tir à 18 m : les arcs nus tirent uniquement sur blason unique, comme au niveau international.',
        'Simplification de la règle sur les amortisseurs de branches (arc classique et arc à poulies).',
        'Clarification de l’usage de la main comme repose-flèche en arc droit et arc traditionnel.',
        'Les interprétations complètent désormais le règlement sans prévaloir sur lui.',
        'Équipes et doubles mixtes en campagne, nature et 3D : classement établi à partir des classements individuels.'
      ],
      warn: 'Lisez toujours le mandat du concours : l’organisateur y précise les blasons, les horaires et le rythme de tir.' },
    { id: 'r-viseur', t: 'Viseur : ce que dit le règlement FFTA', src: ['ffRS'], ref: 'Règlements généraux, art. G.3.1 à G.3.6, p. 86 à 97',
      by: {
        recurve: 'Un seul système de visée, sans prisme, verre grossissant, niveau ni pièce électrique ou électronique, avec un seul point de visée. Le point de visée (tunnel, tige ou fibre) ne doit pas dépasser 2 cm dans la ligne de vision ; une fibre optique doit se courber après 2 cm au plus, l’autre bout hors de la vue, et ne donner qu’un seul point lumineux. La fibre et le tunnel se mesurent séparément. Réglages latéral et vertical, rallonge et réglette des distances permis. Sur les parcours, aucune partie du viseur ne peut être modifiée.',
        poulies: 'Viseur réglable latéralement et verticalement, avec niveau, verres grossissants et prismes permis, ainsi qu’une extension. Points en fibre optique permis, éclairés au besoin par une source chimique encastrée. Viseurs « peep elimination » permis sauf sur les parcours. En campagne, 3D et nature, plusieurs points de visée sont permis, mais aucune modification en cours de parcours sur distances inconnues.',
        barebow: 'Aucun viseur, ni marque de visée, défaut ou pièce dans la zone de la fenêtre pouvant servir à viser. Même règle pour l’arc droit, l’arc traditionnel et l’arc à poulies nu.'
      } },
    { id: 'r-electro', t: 'Téléphone, montre et appareils électroniques', src: ['ffRS'], ref: 'Règlements généraux, art. G.4, p. 98 et 99',
      d: ['Interdits : tout appareil électronique ou électrique fixé sur le matériel, les communications vocales, casques et réducteurs de bruit devant la ligne d’attente ou sur les parcours, les télémètres et toute note ou mémoire servant à estimer les distances.',
        'Permis : les montres et capteurs qui suivent les données physiologiques (rythme cardiaque), s’ils ne gênent pas la vue des autres.',
        'Sauf dans les disciplines de parcours (campagne, nature, 3D), le téléphone est permis devant la ligne d’attente, avec un logiciel qui sert seulement à noter les impacts comme sur papier. Aucun logiciel d’aide au réglage du viseur n’est permis où que ce soit sur le terrain.'],
      warn: 'Sur un parcours (campagne, nature, 3D), pas de téléphone. En compétition sur cible, n’utilisez pas les conseils de correction du viseur du Carnet de tir sur le terrain.' }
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

  function srcNode(keys, ref){
    return h('div', { class: 'src' }, h('b', { text: 'Source officielle' }),
      keys.map(k => h('a', { href: SRC[k].u, target: '_blank', rel: 'noopener', text: SRC[k].t })),
      ref ? h('span', { class: 'muted', text: ref }) : null);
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
    if (it.tableCap) body.append(h('p', { class: 'muted small', text: it.tableCap }));
    if (it.table2){
      const [head2, ...rows2] = it.table2;
      body.append(h('div', { class: 'rtab-wrap' }, h('table', { class: 'rtab' },
        h('thead', null, h('tr', null, head2.map(c => h('th', { text: c })))),
        h('tbody', null, rows2.map(r => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', { text: c }))))))));
      if (it.table2Cap) body.append(h('p', { class: 'muted small', text: it.table2Cap }));
    }
    if (it.steps) body.append(h('ol', { class: 'steps' }, it.steps.map(t => h('li', { text: t }))));
    if (it.by){
      const by = h('div', { class: 'by' });
      ['poulies', 'recurve', 'barebow'].forEach(k => { if (it.by[k] && (style === 'all' || style === k)) by.append(h('div', { class: 'b ' + k }, h('span', { class: 'badge ' + k, text: CT.BOW_NAMES[k] }), h('p', { text: it.by[k] }))); });
      body.append(by);
    }
    if (it.tip) body.append(CT.duckTip(it.tip));
    if (it.warn) body.append(h('div', { class: 'warn' }, h('b', { text: 'Attention' }), it.warn));
    body.append(srcNode(it.src, it.ref));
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
      rules.append(h('h3', { class: 'rhead', text: 'FFTA — saison 2027' }));
      FFTA.forEach(it => rules.append(itemNode(it, style())));
      rules.append(h('h3', { class: 'rhead', text: 'World Archery (règlement international)' }));
      WA.forEach(it => rules.append(itemNode(it, style())));
      rules.append(h('p', { class: 'foot', text: 'FFTA : Règlements sportifs et arbitrage, version novembre 2026, applicable à la saison 2027. World Archery : Livre 3, version du 13 mars 2026. Les règlements évoluent chaque saison : vérifiez la version en vigueur avant une compétition.' }));
    }
    const arrows = h('div', { class: 'arrows-part', hidden: true });
    const sw = h('div', { class: 'seg mode-switch three', role: 'tablist', 'aria-label': 'Contenu du manuel' });
    const mk = t => h('button', { type: 'button', class: 'opt', role: 'tab', 'aria-selected': 'false', 'aria-pressed': 'false', text: t });
    const b1 = mk('Réglages'), b2 = mk('Flèches'), b3 = mk('Règlements');
    let filledArrows = false;
    const set = m => {
      if (!['manual', 'arrows', 'rules'].includes(m)) m = 'manual';
      manPart.hidden = m !== 'manual'; arrows.hidden = m !== 'arrows'; rules.hidden = m !== 'rules';
      [[b1, 'manual'], [b2, 'arrows'], [b3, 'rules']].forEach(([b, k]) => { b.setAttribute('aria-selected', String(k === m)); b.setAttribute('aria-pressed', String(k === m)); });
      if (m === 'rules') fillRules();
      if (m === 'arrows' && !filledArrows && CT.arrowsUI){ CT.arrowsUI.render(arrows); filledArrows = true; }
      CT.pref.set('manualMode', m);
    };
    b1.onclick = () => set('manual'); b2.onclick = () => set('arrows'); b3.onclick = () => set('rules');
    sw.append(b1, b2, b3);
    root.append(sw, manPart, arrows, rules);
    set(CT.pref.get('manualMode', 'manual'));
    CT.rulesUI.setMode = set;
  }

  CT.rulesUI = { mount };
})();
