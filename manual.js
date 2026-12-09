/* Manuel de l'arc : réglages et accessoires, avec distinction arc à poulies / classique / arc nu */
(function(){
  const CT = window.CT, h = CT.h;
  const ALL = ['poulies', 'recurve', 'barebow'];
  const NAMES = { poulies: 'Poulies', recurve: 'Classique', barebow: 'Arc nu' };
  const LONG = { poulies: 'Arc à poulies', recurve: 'Arc classique', barebow: 'Arc nu' };
  CT.BOW_NAMES = NAMES;

  const ICON = {
    all: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="17" r="4"/><circle cx="25" cy="9" r="4"/><circle cx="25" cy="25" r="4"/></svg>',
    poulies: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 5C20 10 20 24 8 29"/><path d="M8 5V29"/><circle cx="8" cy="5" r="3"/><circle cx="8" cy="29" r="3"/><path d="M14 17H3"/><path d="M24 17H32"/></svg>',
    recurve: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3C10 6 16 8 16 14V20C16 26 10 28 7 31"/><path d="M7 3V31"/><path d="M16 17H3"/><circle cx="3" cy="17" r="1.6" fill="currentColor"/><path d="M16 12L24 10"/></svg>',
    barebow: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3C10 6 16 8 16 14V20C16 26 10 28 7 31"/><path d="M7 3V31"/><path d="M7 17H31"/><path d="M27 14l4 3-4 3"/></svg>'
  };

  /* ---------- Comparatif ---------- */
  const COMPARE = [
    ['Principe', 'Poulies et cames : l’effort baisse en fin d’allonge (la « démultiplication »).', 'Branches recourbées : l’effort augmente jusqu’à l’ancrage.', 'Arc classique sans aucun accessoire de visée.'],
    ['Visée', 'Viseur (broche ou lunette) et œilleton sur la corde.', 'Viseur à broche ; ni œilleton ni repère de visée sur la corde.', 'Pas de viseur : visée instinctive, pointe de flèche, décalage des doigts sur la corde.'],
    ['Lâcher', 'Décocheur accroché à la boucle de décoche.', 'Doigts, avec une palette.', 'Doigts, avec une palette.'],
    ['Stabilisation', 'Libre : stabilisateur long, barres latérales.', 'Stabilisateur long, barres en V, amortisseurs.', 'Aucun stabilisateur ni poids ajouté sur la poignée.'],
    ['Berger / repose-flèche', 'Repose-flèche (lame, capture…). Pas de berger.', 'Berger (piston) au-dessus d’un repose-flèche.', 'Berger autorisé, avec un repose-flèche.'],
    ['Clicker', 'Non.', 'Oui : contrôle d’allonge et déclencheur.', 'Non (interdit).'],
    ['Silencieux de corde', 'Autorisés.', 'Interdits.', 'Interdits.'],
    ['Réglages clés', 'Calage des cames, boucle de décoche, œilleton, repose-flèche, test papier.', 'Hauteur de corde, tiller, encochage, berger, clicker, viseur.', 'Hauteur de corde, tiller, encochage, berger, flèche nue.'],
    ['Comptage en salle (40 cm)', 'Seul le 10 intérieur vaut 10 ; le reste du 10 compte 9.', 'Le 10 entier vaut 10.', 'Le 10 entier vaut 10.']
  ];
  const BRIEF = {
    poulies: 'Les cames démultiplient l’effort : on tient la pleine allonge avec une fraction de la puissance, ce qui aide à viser longtemps. L’arc est très précis mais demande des réglages techniques (calage des cames, boucle de décoche, œilleton, repose-flèche) souvent faits avec une presse d’arc.',
    recurve: 'La discipline olympique. L’arc est dépouillé de poulies mais bien équipé : viseur, stabilisation longue, berger et clicker. On règle surtout la hauteur de corde, le tiller, l’encochage, le berger et le clicker.',
    barebow: 'Un arc classique réduit à l’essentiel : pas de viseur, pas de stabilisateur, pas de clicker. On vise avec le geste et des repères naturels. Le réglage du berger et la régularité de l’ancrage font l’essentiel de la précision.'
  };

  /* ---------- Contenu ---------- */
  const CH = [
    { id: 'bases', title: 'Bases et vocabulaire', intro: 'Les notions qui reviennent dans tous les autres chapitres.', items: [
      { id: 'allonge', t: 'Allonge', tags: ['longueur', 'ancrage', 'module'],
        d: ['Distance parcourue par la corde jusqu’à l’ancrage. Elle fixe la longueur de flèche, la taille de l’arc et, à poulies, le réglage des cames.'],
        by: {
          poulies: 'Fixée par les cames et leurs modules, pas par la distance que vous tirez. L’allonge ATA se calcule de la gorge de l’encoche au point de pivot de la poignée, plus 1¾ pouce (environ 4,5 cm). Pour la changer, on change de module : les cames « rotatives » se règlent sans presse, les autres modules demandent une presse d’arc.',
          recurve: 'C’est votre allonge réelle, celle de votre ancrage (corde sous le menton, main au visage). Elle ne se règle pas sur l’arc : on choisit la taille de l’arc et la longueur de flèche en fonction d’elle.',
          barebow: 'Comme en classique : elle dépend de l’ancrage. Une ancre toujours identique compte plus que quelques millimètres de plus ou de moins.'
        }, tip: 'Faites mesurer votre allonge par un entraîneur ou en magasin avec une flèche graduée.' },
      { id: 'puissance', t: 'Puissance (livrage, « poids » de l’arc)', tags: ['livres', 'lb', 'branches'],
        d: ['Effort à fournir à l’allonge, en livres (lb). Il est inscrit sur les branches, pour une allonge de référence.'],
        by: {
          poulies: 'Réglable dans une plage limitée avec les vis de branches. La démultiplication réduit l’effort tenu à l’ancrage : la puissance maximale se ressent surtout au début de l’allonge.',
          recurve: 'La puissance gravée correspond à l’allonge de référence du fabricant. Si votre allonge est plus longue ou plus courte, la puissance réelle change d’environ 2 lb par pouce. Les vis de branches permettent un réglage fin dans la plage prévue.',
          barebow: 'On tient longtemps l’ancrage sans l’aide d’un clicker : une puissance que vous maîtrisez sans trembler vaut mieux qu’un arc plus fort.'
        }, warn: 'Montez en puissance progressivement. Un arc trop fort abîme l’épaule et dégrade la technique.' },
      { id: 'anatomie', t: 'Anatomie : poignée, branches, corde', tags: ['poignée', 'pont', 'branches', 'démontable'],
        d: ['La poignée (ou « pont ») porte la fenêtre, le repose-flèche, le berger, le viseur et les logements de branches. Les branches stockent l’énergie. La corde la transmet à la flèche.'],
        by: {
          poulies: 'Branches rigides (souvent en deux parties) qui portent les cames. Les câbles et la corde s’enroulent sur les cames : le tout fonctionne comme un système équilibré.',
          recurve: 'Branches amovibles (arc démontable) fixées dans des logements par des vis de tiller. On peut les remplacer pour changer de puissance.',
          barebow: 'Même construction que le classique. La poignée doit rester sans poids ajoutés et sans accessoires interdits par le règlement.'
        } },
      { id: 'corde', t: 'Corde et pontage', tags: ['pontage', 'cirage', 'fil'],
        d: ['La corde est pontée (fil enroulé) au centre pour protéger les doigts et accueillir l’encoche. La matière et le nombre de brins dépendent du fabricant des branches : respectez ses consignes.', 'Cirez-la régulièrement. Remplacez-la dès qu’elle s’effiloche ou que le pontage se détache.'],
        by: {
          poulies: 'Corde et câbles sont des pièces calibrées : on les change en jeu, avec une presse, chez un professionnel.',
          recurve: 'Une corde neuve s’allonge pendant les premiers jours : contrôlez la hauteur de corde et le point d’encochage après la période de rodage.',
          barebow: 'Pontage bien lisse, centré et solide : la corde est la partie en contact permanent avec vos doigts.'
        }, warn: 'Les cordes en fibres très peu élastiques ne conviennent pas à tous les arcs : vérifiez la notice des branches.' }
    ] },

    { id: 'reglages', title: 'Réglages de base (classique et arc nu)', intro: 'Dans l’ordre où on les règle d’habitude.', items: [
      { id: 'hauteur', t: 'Hauteur de corde', st: ALL, fig: 'hauteur', tags: ['hauteur', 'torsades', 'avant-bras'],
        d: ['Distance entre la corde au repos et la poignée, mesurée comme l’indique le fabricant (en général depuis le point le plus profond de la gorge de la poignée). Chaque branche a une plage recommandée : commencez par le milieu.'],
        by: {
          recurve: 'Valeurs courantes (FFTA, arc de 66 pouces : 21 à 22,5 cm ; 68 pouces : 22 à 23,5 cm ; 70 pouces : 23 à 24,5 cm). On la règle en tordant la corde : plus de torsades raccourcissent la corde et augmentent la hauteur, moins de torsades la diminuent.',
          barebow: 'Mêmes valeurs et même méthode qu’en classique. Une hauteur stable aide à garder un tir régulier : contrôlez-la à chaque séance.',
          poulies: 'Donnée par le fabricant et fixe : elle ne change qu’avec la longueur de corde et de câbles. C’est un travail de professionnel avec une presse.'
        }, warn: 'Trop basse, la corde peut claquer l’avant-bras : restez dans la plage du fabricant et portez un protège-bras.' },
      { id: 'tiller', t: 'Tiller', st: ['recurve', 'barebow', 'poulies'], fig: 'tiller', tags: ['branches', 'vis de tiller', 'équilibre'],
        d: ['Différence entre la distance corde → logement de la branche haute et corde → logement de la branche basse, mesurées perpendiculairement à la corde. On la modifie avec les vis de branches.'],
        by: {
          recurve: 'Haut moins bas : environ 3 à 5 mm (document FFTA). Ne le mettez jamais négatif.',
          barebow: 'Tiller égal ou légèrement positif.',
          poulies: 'Branches équilibrées : haut = bas, à 0–1 mm près.'
        }, tip: 'Tournez les deux vis de la même quantité pour changer la puissance sans toucher au tiller ; tournez-les différemment pour changer le tiller.' },
      { id: 'encochage', t: 'Point d’encochage', st: ['recurve', 'barebow', 'poulies'], fig: 'encochage', tags: ['repère', 'équerre', 'encoche'],
        d: ['Repère (ou butée) sur la corde où l’encoche de la flèche vient se poser. Sa hauteur par rapport à l’équerre (la perpendiculaire à la corde passant par le berger) règle la trajectoire verticale de la flèche.'],
        by: {
          recurve: 'Point de départ courant : quelques millimètres au-dessus de l’équerre, puis affinage au test de la flèche nue (voir l’onglet Flèches). Deux repères encadrent l’encoche pour qu’elle ne bouge pas.',
          barebow: 'Point de départ courant : environ 4 mm au-dessus de l’équerre, puis affinage à la flèche nue.',
          poulies: 'La boucle de décoche remplace les points d’encochage. Sa hauteur se règle avec le test papier.'
        }, tip: 'Flèche nue haute : le point d’encochage est trop bas. Flèche nue basse : il est trop haut.' },
      { id: 'berger', t: 'Berger (piston)', st: ['recurve', 'barebow', 'poulies'], fig: ['paradoxe', 'berger'], tags: ['piston', 'ressort', 'centrage', 'tension'],
        d: ['Petit piston à ressort vissé dans la poignée, juste au-dessus du repose-flèche. Sa pointe appuie sur le côté de la flèche et amortit la première flexion latérale (le « paradoxe de l’archer ») pour que la flèche parte droite.',
          'Trois réglages : le centrage (la position latérale), la hauteur du repose-flèche et la tension du ressort.'],
        steps: [
          'Position : vissez le berger pour que la pointe de la flèche soit environ une demi à une largeur de flèche à gauche du plan de la corde (pour un droitier, vu de derrière ; à droite pour un gaucher).',
          'Hauteur : réglez le repose-flèche pour que le piston touche la flèche à mi-hauteur.',
          'Tension : départ à mi-course du ressort.',
          'Tirez quelques flèches, puis affinez avec le test de la flèche nue.'
        ],
        by: {
          recurve: 'Indispensable. Une flèche nue qui part à gauche du groupe (droitier) indique une flèche trop rigide : diminuez la tension. À droite : trop souple, augmentez-la. Une trace en diagonale lors du test en reculant (tirs à distances croissantes) signale une tension à corriger, une courbe en « C » une position de berger à revoir.',
          barebow: 'Autorisé : même rôle et même réglage qu’en classique, avec une grande attention portée à la flèche nue puisqu’il n’y a ni viseur ni clicker pour compenser.',
          poulies: 'Pas de berger : la flèche repose sur le repose-flèche. On règle sa hauteur pour que la flèche passe à hauteur des trous « berger » de la poignée (point de départ), puis on affine au test papier.'
        }, warn: 'Un ressort trop faible s’écrase en fin d’allonge et la flèche peut toucher la poignée. Le berger ne rattrape pas une flèche de mauvaise raideur.' },
      { id: 'repose', t: 'Repose-flèche', st: ALL, tags: ['lame', 'capture', 'rétractable'],
        d: ['Il soutient la flèche avant le lâcher. Sa hauteur place l’axe de la flèche face au piston (classique, nu) ou aux trous « berger » (poulies).'],
        by: {
          recurve: 'Lame ou plateau fixé sous le berger. Vérifiez que l’empennage ne frotte pas à la sortie.',
          barebow: 'Même matériel qu’en classique. Gardez un repose-flèche simple et bien centré.',
          poulies: 'Lame, capture ou repose-flèche rétractable. Réglez la hauteur et le centrage, puis la synchronisation : le bras du repose-flèche doit arriver à la verticale quand les cames franchissent le pic d’effort.'
        } },
      { id: 'clicker', t: 'Clicker', st: ['recurve'], tags: ['allonge', 'déclencheur', 'lame'],
        d: ['Lamelle fixée sur la poignée qui s’appuie sur la flèche. Quand la pointe passe, la lame tombe et fait un « clic » : c’est à la fois un contrôle d’allonge et un signal de lâcher.', 'Placez-la pour que le clic arrive quand vous êtes à pleine allonge et en position, puis ajustez par petits pas.'],
        by: { recurve: 'Utilisé à tout niveau pour garder une allonge constante.', barebow: 'Interdit par le règlement (World Archery).', poulies: 'Sans objet : les cames fixent l’allonge.' } },
      { id: 'viseur', t: 'Viseur', st: ['recurve', 'poulies'], fig: 'viseur', tags: ['viseur', 'broche', 'lunette', 'œilleton', 'niveau'],
        d: ['Fixé sur la poignée, il porte la broche (ou la lunette). Règle de correction : déplacez le viseur dans le sens de l’erreur. Groupe à gauche : viseur à gauche. Groupe en bas : viseur vers le bas.'],
        by: {
          recurve: 'Broche simple. Le règlement interdit l’œilleton et tout repère de visée sur la corde.',
          poulies: 'Broches ou lunette, souvent avec un niveau à bulle et un œilleton sur la corde : l’œil voit le trou de l’œilleton, la lunette puis la broche.',
          barebow: 'Interdit : la visée se fait sans viseur.'
        }, tip: 'Corrigez avec le centre de votre groupe, pas avec la flèche la plus excentrée : le nuage de points de l’appli vous donne ce décalage.' },
      { id: 'stabilisation', t: 'Stabilisation', st: ['recurve', 'poulies', 'barebow'], tags: ['stabilisateur', 'barres', 'barres en V', 'poids'],
        d: ['Barres vissées sur la poignée pour ajouter de l’inertie : l’arc bouge moins pendant et juste après le lâcher.'],
        by: {
          recurve: 'Valeurs courantes (Easton) : stabilisateur avant de 24 à 30 pouces (61–76 cm), extension de 3 à 6 pouces, barres latérales de 9 à 12 pouces sur une barre en V à 35–45°. Poids : environ 4 à 6 onces à l’avant et 3 à 6 onces par barre latérale. Essayez, mesurez sur vos groupes, ajustez.',
          poulies: 'Configuration libre (stabilisateur long, barre latérale, barre en V) : cherchez l’arc qui reste calme et bascule doucement vers l’avant au lâcher.',
          barebow: 'Aucun stabilisateur n’est autorisé et on n’ajoute pas de poids sur la poignée. Les amortisseurs sont tolérés si les poids sont retirés.'
        } },
      { id: 'silencieux', t: 'Silencieux de corde (pompons)', st: ['poulies', 'recurve', 'barebow'], tags: ['pompons', 'silencieux'],
        d: ['Petites touffes ou élastiques fixés sur la corde pour réduire le bruit et la vibration.'],
        by: { poulies: 'Autorisés.', recurve: 'Interdits.', barebow: 'Interdits.' } },
      { id: 'doigts', t: 'Palette, doigts et décocheur', st: ALL, tags: ['palette', 'décocheur', 'trois sous'],
        d: ['Le point de contact entre vous et la corde. Il détermine la régularité du lâcher.'],
        by: {
          recurve: 'Palette avec index au-dessus et deux doigts sous l’encoche.',
          barebow: 'Palette. Beaucoup de tireurs utilisent la prise « trois sous » (trois doigts sous la flèche), qui rapproche l’œil de la flèche pour viser.',
          poulies: 'Décocheur accroché à la boucle de décoche : à gâchette, ou à tension dorsale (le tir part quand la tension du dos augmente).'
        } },
      { id: 'confort', t: 'Protections et accessoires', st: ALL, tags: ['protège-bras', 'dragonne', 'carquois', 'plastron'],
        d: ['Protège-bras (contre la corde), dragonne (l’arc ne tombe pas quand on lâche la poignée), carquois, plastron (garde les vêtements loin de la corde) et bandeau pour tendre la corde.'],
        warn: 'Pour détendre ou tendre une corde de classique ou d’arc nu, utilisez toujours un bandeau : sans lui, les branches peuvent se vriller.' }
    ] },

    { id: 'poulies', title: 'Spécifique arc à poulies', intro: 'Ce qui n’existe qu’avec des cames et un décocheur.', items: [
      { id: 'cames', t: 'Cames et démultiplication', st: ['poulies'], fig: 'cames', tags: ['cames', 'démultiplication', 'mur'],
        d: ['Les cames enroulent la corde et les câbles. En fin d’allonge, elles « tombent » dans leur mur : l’effort tenu devient une fraction de la puissance maximale (la démultiplication, de l’ordre de 65 à 85 % selon les cames). On sent un mur ferme au bout de l’allonge.'] },
      { id: 'timing', t: 'Calage des cames', st: ['poulies'], tags: ['synchronisation', 'câbles', 'presse'],
        d: ['Les deux cames doivent arriver ensemble au mur. Si l’une arrive avant, l’arc devient imprécis.', 'Le calage se corrige en modifiant la longueur des câbles : c’est un travail de professionnel, avec une presse.'],
        warn: 'Ne dévissez jamais les vis de branches ni les câbles sans presse d’arc.' },
      { id: 'modules', t: 'Modules d’allonge', st: ['poulies'], tags: ['module', 'cames rotatives', 'ATA'],
        d: ['Les cames portent un module qui fixe l’allonge. Cames rotatives : on tourne le module sans presse. Autres modules : on utilise une presse d’arc.', 'Allonge ATA = distance entre la gorge de l’encoche et le point de pivot de la poignée + 1¾ pouce.'] },
      { id: 'dloop', t: 'Boucle de décoche', st: ['poulies'], tags: ['boucle', 'nœuds'],
        d: ['Boucle de corde fixée au-dessus et en dessous de l’encoche : le décocheur s’y accroche. Ses nœuds se placent de part et d’autre de la corde. Remplacez-la dès qu’elle s’effiloche.'] },
      { id: 'oeilleton', t: 'Œilleton', st: ['poulies'], fig: 'oeilleton', tags: ['viseur de corde', 'tube'],
        d: ['Petit trou ou tube placé dans la corde, à travers lequel vous visez. Point de départ : environ 5,5 à 7 pouces (14 à 18 cm) au-dessus du centre de la boucle de décoche.', 'À l’ancrage, vous devez voir le trou rond sans pencher la tête. Ajustez la hauteur, puis réglez la lunette.'] },
      { id: 'papier', t: 'Test papier', st: ['poulies'], fig: 'papier', tags: ['déchirure', 'repose-flèche', 'papier'],
        d: ['On tire à travers une feuille de papier tendue sur un cadre, à courte distance (environ 2 à 3 m). La forme de la déchirure indique les corrections.'],
        steps: [
          'Encoche haute : descendez le point d’encochage ou montez le repose-flèche. Encoche basse : l’inverse.',
          'Encoche à droite (droitier) : éloignez le repose-flèche de la poignée. Inversez pour un gaucher.',
          'Une correction à la fois, puis un nouveau tir.'
        ], tip: 'Le test papier se complète au test de la flèche nue (voir l’onglet Flèches).' },
      { id: 'secu-poulies', t: 'Sécurité à poulies', st: ['poulies'], tags: ['presse', 'tir à vide'],
        d: ['Ne tirez jamais à vide (sans flèche) : l’énergie revient dans l’arc.', 'Pour toute intervention sur corde, câbles ou branches, utilisez une presse. Pour les autres, faites appel à un professionnel.'],
        warn: 'Un arc à poulies tendu contient énormément d’énergie : n’intervenez jamais sur les pièces en tension sans presse.' }
    ] },

    { id: 'nu', title: 'Spécifique arc nu', intro: 'Pas de viseur ni de stabilisateur : la méthode de visée devient le cœur de la précision.', items: [
      { id: 'nu-regles', t: 'Ce qui est autorisé', st: ['barebow'], tags: ['règlement', 'World Archery', 'FFTA'],
        d: ['Pas de viseur, pas de stabilisateur, pas de clicker, pas de poids ajouté sur la poignée. Le berger et les amortisseurs (sans poids) sont autorisés, ainsi que le décalage des doigts sur la corde. Pas de silencieux de corde.'],
        tip: 'Vérifiez toujours le règlement en vigueur de la FFTA ou de World Archery avant une compétition.' },
      { id: 'nu-visee', t: 'Techniques de visée', st: ['barebow'], fig: 'stringwalk', tags: ['instinctive', 'pointe de flèche', 'décalage des doigts', 'ancrage décalé'],
        d: ['Instinctive : on vise en regardant la cible, le corps apprend la distance. Pointe de flèche : on place la pointe sur un repère de la cible selon la distance.'],
        steps: [
          'Décalage des doigts : on descend les doigts le long de la corde pour les cibles proches : l’encoche remonte et la flèche pointe plus bas. Les repères sont marqués sur la palette.',
          'Ancrage décalé : on garde les doigts à la même place et on déplace l’ancrage sur le visage.'
        ] },
      { id: 'nu-reglage', t: 'Particularités de réglage', st: ['barebow'], tags: ['tiller', 'encochage', 'flèche nue'],
        d: ['Tiller égal ou légèrement positif. Point d’encochage autour de 4 mm au-dessus de l’équerre pour commencer. Berger réglé finement. La raideur des flèches se choisit avec le test de la flèche nue (voir l’onglet Flèches).'] }
    ] },

    { id: 'ordre', title: 'Ordre de réglage', intro: 'Un fil rouge pour ne pas tout toucher en même temps.', items: [
      { id: 'ordre-recurve', t: 'Classique : de la hauteur de corde au viseur', st: ['recurve'], tags: ['ordre', 'montage'],
        steps: ['Contrôle du matériel : vis, branches, corde.', 'Hauteur de corde.', 'Tiller.', 'Point d’encochage et position du berger.', 'Hauteur du repose-flèche et tension du berger.', 'Clicker.', 'Viseur.', 'Stabilisation.', 'Test de la flèche nue pour affiner la raideur.'] },
      { id: 'ordre-poulies', t: 'Poulies : de l’allonge au test papier', st: ['poulies'], tags: ['ordre', 'montage'],
        steps: ['Allonge et modules.', 'Calage des cames (par un professionnel).', 'Boucle de décoche.', 'Hauteur et centrage du repose-flèche.', 'Œilleton et lunette.', 'Test papier.', 'Test de la flèche nue.'] },
      { id: 'ordre-nu', t: 'Arc nu : de la hauteur de corde à la flèche nue', st: ['barebow'], tags: ['ordre', 'montage'],
        steps: ['Contrôle du matériel.', 'Hauteur de corde.', 'Tiller (égal ou légèrement positif).', 'Point d’encochage.', 'Position du berger et hauteur du repose-flèche.', 'Tension du berger.', 'Test de la flèche nue.'] }
    ] },

    { id: 'securite', title: 'Entretien et sécurité', intro: 'À lire avant de tirer le premier jour.', items: [
      { id: 'entretien', t: 'Entretien', st: ALL, tags: ['cire', 'vis', 'fissures', 'carnet'],
        d: ['Cirez la corde. Contrôlez les vis et recherchez des fissures sur les branches. Rangez l’arc détendu et à l’abri de la chaleur.', 'Notez vos réglages (hauteur de corde, tiller, encochage, berger, viseur) : le champ « Notes de séance » de l’appli peut servir de carnet.'] },
      { id: 'securite', t: 'Règles de sécurité', st: ALL, tags: ['tir à vide', 'bandeau'],
        d: ['Ne tirez jamais à vide. N’armez jamais l’arc sans cible dégagée devant. Vérifiez la flèche avant chaque tir : une flèche fissurée peut éclater.'],
        warn: 'Pour les cordes de classique et d’arc nu, utilisez un bandeau. Pour les poulies, une presse : sinon les branches peuvent casser.' }
    ] }
  ];
  CT.MANUAL = { chapters: CH };

  /* ---------- Rendu ---------- */
  const norm = s => (s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  function itemText(it){
    return norm([it.t, (it.tags || []).join(' '), (it.d || []).join(' '), Object.values(it.by || {}).join(' '), (it.steps || []).join(' '), it.tip, it.warn].join(' '));
  }
  function badge(k){ return h('span', { class: 'badge ' + k, text: NAMES[k] }); }

  function render(){
    const root = CT.$('#view-manuel'); if (!root) return;
    const state = { style: CT.pref.get('manualStyle', 'all'), q: '' };
    if (!['all', ...ALL].includes(state.style)) state.style = 'all';
    CT.clear(root);
    root.append(h('h2', { text: 'Manuel de l’arc' }),
      h('p', { class: 'lead', text: 'Tous les réglages et accessoires, expliqués pour l’arc à poulies, l’arc classique et l’arc nu.' }));

    // sélecteur de type d'arc
    const row = h('div', { class: 'styles-row' });
    const btns = {};
    ['all', ...ALL].forEach(k => {
      const b = h('button', { type: 'button', class: 'stylebtn', 'data-k': k, 'aria-pressed': 'false', onclick: () => { state.style = k; CT.pref.set('manualStyle', k); apply(); } },
        CT.svgFromString(ICON[k]), h('span', { text: k === 'all' ? 'Tous' : NAMES[k] }));
      btns[k] = b; row.append(b);
    });
    // 4 boutons sur une ligne
    row.style.gridTemplateColumns = 'repeat(4,1fr)';
    root.append(row);

    // comparatif (lignes empilées : lisible sur téléphone, filtré par type d'arc)
    const cmpBody = h('div', { class: 'body' });
    const cmp = h('details', { class: 'item', open: true },
      h('summary', null, h('span', { text: 'Les trois arcs en un coup d’œil' })), cmpBody);
    root.append(cmp);
    function fillCompare(){
      CT.clear(cmpBody);
      const keys = state.style === 'all' ? ALL : [state.style];
      cmpBody.append(h('div', { class: 'by' }, keys.map(k => h('div', { class: 'b ' + k }, badge(k), h('b', { text: ' ' + LONG[k] }), h('p', { text: BRIEF[k] })))));
      COMPARE.forEach(r => cmpBody.append(h('div', { class: 'cmprow' }, h('h4', { text: r[0] }),
        h('div', { class: 'by', style: { margin: '4px 0 0' } }, keys.map(k => h('div', { class: 'b ' + k }, badge(k), h('p', { text: r[ALL.indexOf(k) + 1] })))))));
    }

    // recherche
    const inp = h('input', { type: 'search', class: 'input', placeholder: 'Chercher un réglage (berger, tiller, œilleton…)', 'aria-label': 'Chercher dans le manuel' });
    inp.addEventListener('input', () => { state.q = norm(inp.value.trim()); apply(); });
    root.append(h('div', { class: 'search' },
      CT.svgFromString('<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'), inp));

    // chapitres
    const list = h('div', { id: 'manualList' });
    root.append(list);
    root.append(h('p', { class: 'foot', text: 'Les valeurs données sont des points de départ courants. Suivez toujours la notice du fabricant et le règlement de votre discipline, et demandez conseil à un entraîneur ou à une archerie.' }));

    function apply(){
      Object.entries(btns).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === state.style)));
      fillCompare();
      CT.clear(list);
      let shown = 0;
      CH.forEach(ch => {
        const its = ch.items.filter(it => (state.style === 'all' || (it.st || ALL).includes(state.style)) && (!state.q || itemText(it).includes(state.q)));
        if (!its.length) return;
        const sec = h('section', null, h('h3', { style: { margin: '18px 0 2px' }, text: ch.title }), h('p', { class: 'lead', style: { marginTop: '0' }, text: ch.intro }));
        its.forEach(it => { sec.append(itemNode(it, state)); shown++; });
        list.append(sec);
      });
      if (!shown) list.append(h('p', { class: 'muted', text: 'Aucun résultat. Essayez un autre mot, ou choisissez « Tous ».' }));
    }
    apply();
  }

  function itemNode(it, state){
    const kinds = it.st || ALL;
    const tags = h('span', { class: 'tags' }, state.style === 'all' && kinds.length < 3 ? kinds.map(badge) : []);
    const det = h('details', { class: 'item', id: 'm-' + it.id },
      h('summary', null, h('span', { text: it.t }), tags));
    const body = h('div', { class: 'body' });
    (it.d || []).forEach(p => body.append(h('p', { text: p })));
    if (it.fig) body.append(...CT.figNode(it.fig));
    if (it.steps && it.steps.length) body.append(h('ol', { class: 'steps' }, it.steps.map(s => h('li', { text: s }))));
    if (it.by){
      const keys = state.style === 'all' ? ALL : [state.style];
      const by = h('div', { class: 'by' });
      keys.forEach(k => { if (it.by[k]) by.append(h('div', { class: 'b ' + k }, badge(k), h('p', { text: it.by[k] }))); });
      if (by.childNodes.length) body.append(by);
    }
    if (it.tip) body.append(h('div', { class: 'tip' }, h('b', { text: 'Astuce' }), it.tip));
    if (it.warn) body.append(h('div', { class: 'warn' }, h('b', { text: 'Attention' }), it.warn));
    det.append(body);
    return det;
  }

  CT.manualUI = { render };
})();
