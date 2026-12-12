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
      { id: 'taille', t: 'Taille de l’arc : poignée et branches', tags: ['taille', 'longueur', 'poignée', 'branches', 'pouces', '66', '68', '70'],
        d: ['La longueur d’un arc classique se lit en pouces, d’une pointe à l’autre en suivant la courbure, arc débandé. Elle vient de l’addition d’une poignée (23, 25 ou 27 pouces) et d’une paire de branches courtes, moyennes ou longues : chaque taille au-dessus ajoute 2 pouces.',
          'Le marquage des branches (longueur et puissance) est donné pour une poignée de 25 pouces. Sur une poignée de 23 pouces, l’arc fait 2 pouces de moins et environ 2 lb de plus ; sur 27 pouces, 2 pouces de plus et environ 2 lb de moins.'],
        table: [['Poignée', 'Branches courtes', 'Moyennes', 'Longues'],
          ['23 pouces', '64"', '66"', '68"'], ['25 pouces', '66"', '68"', '70"'], ['27 pouces', '68"', '70"', '72"']],
        table2: [['Votre allonge', 'Taille conseillée'],
          ['27 pouces ou moins', '66"'], ['28 pouces', '68"'], ['29 pouces ou plus', '70"']],
        table2Cap: 'Exemple d’un fabricant de branches (allonge AMO, poignée de 25 pouces). Les tableaux varient un peu d’une marque à l’autre.',
        by: {
          recurve: 'Choisissez d’abord la taille totale d’après votre allonge, puis la combinaison poignée + branches. Un arc trop court pour l’allonge pince les doigts, devient plus dur en fin de traction et pardonne moins ; un arc trop long est plus lent.',
          barebow: 'Même règle qu’en classique. Un arc un peu plus long garde un angle de corde plus doux quand on prend la corde plus bas (décalage des doigts).',
          poulies: 'On ne parle pas de poignée et de branches séparées : la taille est l’entraxe (distance d’un axe de came à l’autre), et l’allonge se règle sur les cames. Un entraxe long est en général plus stable à la visée.'
        }, tip: 'Les branches au standard ILF se montent sur toutes les poignées ILF : vous pouvez garder votre poignée et changer seulement de branches quand votre puissance ou votre allonge évolue.' },
      { id: 'matieres', t: 'Matières des branches', tags: ['bois', 'carbone', 'fibre de verre', 'mousse', 'foam', 'noyau', 'composite'],
        d: ['Une branche est un « sandwich » : un noyau au centre, recouvert de couches de fibres collées à la résine. La matière du noyau et des couches change la vitesse, la stabilité et le prix.'],
        list: [
          ['Plastique moulé chargé de fibres de verre', 'Arcs d’initiation et de club. Très robuste et bon marché, mais lourd et peu rapide.'],
          ['Bois lamellé + fibre de verre', 'Le classique du débutant. Tolérant et doux à tirer, mais plus sensible à la torsion, à la chaleur et à l’humidité. On en change souvent en montant en puissance.'],
          ['Noyau bois (érable, bambou) + carbone + fibre de verre', 'Milieu et haut de gamme : plus de vitesse que le bois seul, en gardant une sensation douce.'],
          ['Noyau mousse + carbone', 'Haut de gamme : branches légères, rapides et stables quand la température change. Plus chères et plus exigeantes avec un tir irrégulier.']
        ],
        by: {
          recurve: 'Pour débuter, des branches économiques en bois et fibre de verre, à faible puissance : vous les changerez en progressant. Investissez plutôt dans une bonne poignée.',
          barebow: 'Mêmes branches qu’en classique. Des branches stables (carbone) aident à garder une hauteur de vol régulière sans viseur pour compenser.',
          poulies: 'Branches en composite (fibre de verre et résine) conçues avec les cames par le fabricant : on ne choisit pas leur matière à part.'
        }, warn: 'Vérifiez dans la notice des branches la matière de corde autorisée : une corde en fibres très peu élastiques peut abîmer des branches qui ne sont pas prévues pour.' },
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
      { id: 'vis-puissance', t: 'Puissance : les vis de branches', st: ['recurve', 'barebow'], tags: ['vis de puissance', 'sabot', 'verrouillage', 'livres', 'peson'],
        d: ['Sur une poignée ILF, chaque branche s’appuie sur une vis de réglage de puissance, bloquée par une vis de verrouillage à l’arrière de la poignée. Visser augmente la puissance, dévisser la diminue.'],
        steps: [
          'Débandez l’arc (sauf si la notice de la poignée autorise le réglage arc bandé).',
          'Maintenez la vis de réglage avec la clé et desserrez la vis de verrouillage.',
          'Tournez la vis de réglage du haut et celle du bas exactement de la même quantité (par exemple un demi-tour chacune), pour ne pas changer le tiller. Notez le nombre de tours.',
          'Resserrez les vis de verrouillage en maintenant les vis de réglage.',
          'Rebandez, contrôlez la puissance au peson à votre allonge, puis vérifiez le tiller et l’alignement des branches.'
        ],
        warn: 'Ne dévissez jamais la vis de réglage au-delà du bord extérieur du sabot (le logement de la branche) : la branche pourrait être éjectée.',
        tip: 'Contrôlez toujours le résultat au peson et à l’équerre plutôt qu’en comptant seulement les tours de vis.' },
      { id: 'alignement', t: 'Alignement des branches et de la poignée', st: ['recurve', 'barebow', 'poulies'], fig: 'alignement', tags: ['alignement', 'cales Beiter', 'centrage', 'vrillage', 'torsion', 'axe'],
        d: ['Les deux branches doivent être alignées avec la corde, et la corde doit passer au milieu des branches et au milieu de la poignée, dans l’axe du stabilisateur central (si son pas de vis est droit). Un arc mal aligné pousse la flèche de travers et use les branches plus vite.',
          'Le système de réglage latéral change d’une marque à l’autre : suivez la notice de votre poignée et, au besoin, faites-vous aider par un entraîneur.'],
        steps: [
          'Matériel : la clé fournie avec la poignée, et des cales d’alignement (cales Beiter) ou des repères de ruban adhésif au milieu de chaque branche.',
          'Bandez l’arc, posez-le droit sur un support (sans l’appuyer sur une branche, qui pourrait se tordre) et placez une cale sur chaque branche, près de la poignée.',
          'Placez-vous derrière l’arc, un œil fermé, et alignez la corde avec le milieu de la branche du bas : regardez où elle passe sur la cale de la branche du haut.',
          'Corde à gauche du milieu : desserrez les vis de verrouillage latérales, vissez la vis de réglage de gauche et dévissez celle de droite de la même quantité, pour déplacer la branche vers la droite. Corde à droite : l’inverse. Resserrez les verrous.',
          'Faites de même pour l’autre branche, puis vérifiez que la corde passe aussi dans l’axe de la poignée et du stabilisateur central.',
          'Contrôlez les extrémités : avec des cales de pointe de branche, la corde doit rester au centre de la gorge des deux poupées. Si une pointe est décalée alors que la base est bien alignée, la branche est vrillée.',
          'Une fois l’arc aligné, refaites le centrage du berger et du viseur : ils dépendent de la position de la corde.'
        ],
        by: {
          recurve: 'Alignez la corde sur l’axe du stabilisateur central, puis vérifiez que la flèche se trouve dans le plan de la corde (réglage du berger).',
          barebow: 'Sans stabilisateur central, alignez la corde sur le vrai milieu de la poignée : marquez-le avec un ruban adhésif, sans vous fier aux vis ou aux trous d’origine, qui ne sont pas toujours parfaitement centrés.',
          poulies: 'La corde doit tomber au milieu des deux cames, qui doivent rester parallèles à la corde au repos. Le réglage passe par les entretoises des axes ou le réglage des câbles : arc sous presse, en atelier.'
        },
        tip: 'Tracez des repères effaçables sur les branches pour retrouver vos réglages. Si un réglage latéral arrive en butée sans que la corde soit centrée, la poignée ou une branche est peut-être faussée : faites-la contrôler.',
        warn: 'Une branche vrillée ne se règle pas : n’essayez pas de compenser par l’alignement, faites-la vérifier par votre archerie.' },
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
          'Réglage à l’arrêt — hauteur : réglez le repose-flèche pour que la pointe du berger touche le milieu du tube.',
          'Réglage à l’arrêt — position : arc droit, corde alignée sur les repères de centrage des branches ; vissez le berger pour que la pointe de la flèche dépasse juste à gauche de la corde, d’environ un demi-diamètre de tube (droitier vu de derrière ; à droite pour un gaucher).',
          'Réglage à l’arrêt — tension : ressort à mi-course. Le piston doit rentrer en douceur et ressortir franchement.',
          'Premier réglage en tir : test de la flèche nue à 15–20 m (onglet Flèches). Flèche nue à gauche du groupe (droitier) : assouplissez le ressort ; à droite : durcissez-le.',
          'Test en reculant : réglez le viseur pour 15 m et n’y touchez plus. Visez toujours le même point, en haut de la cible, et tirez une ou deux flèches à 5, 10, 15, 20, 25 et 30 m. Faites-le sans vent, en salle si possible.',
          'Lecture (droitier) : impacts alignés verticalement = bon réglage. Impacts qui partent vers la droite à mesure qu’on recule : durcissez le ressort. Vers la gauche : assouplissez-le. Impacts en courbe : corrigez la position du berger.',
          'Agissez par quart de tour, une seule chose à la fois, et refaites le test après chaque changement.',
          'Réglage fin : à votre distance de concours, comparez des groupes en durcissant puis en assouplissant d’un quart de tour, et gardez le réglage qui groupe le mieux. Recentrez ensuite le viseur.'
        ],
        by: {
          recurve: 'Indispensable. Une flèche nue qui part à gauche du groupe (droitier) indique une flèche trop rigide : diminuez la tension. À droite : trop souple, augmentez-la. Une trace en diagonale lors du test en reculant (tirs à distances croissantes) signale une tension à corriger, une courbe en « C » une position de berger à revoir.',
          barebow: 'Autorisé : même rôle et même réglage qu’en classique, avec une grande attention portée à la flèche nue puisqu’il n’y a ni viseur ni clicker pour compenser.',
          poulies: 'Pas de berger : la flèche repose sur le repose-flèche. On règle sa hauteur pour que la flèche passe à hauteur des trous « berger » de la poignée (point de départ), puis on affine au test papier.'
        }, tip: 'Notez chaque réglage (position, nombre de tours de ressort) dans les notes de la séance : vous pourrez revenir à un réglage qui groupait bien.',
        warn: 'Un ressort trop faible s’écrase en fin d’allonge et la flèche peut toucher la poignée. Le berger ne rattrape pas une flèche de mauvaise raideur : si la tension arrive en butée, changez de ressort ou revoyez le spine.' },
      { id: 'repose', t: 'Repose-flèche', st: ALL, tags: ['lame', 'capture', 'rétractable'],
        d: ['Il soutient la flèche avant le lâcher. Sa hauteur place l’axe de la flèche face au piston (classique, nu) ou aux trous « berger » (poulies).'],
        by: {
          recurve: 'Lame ou plateau fixé sous le berger. Vérifiez que l’empennage ne frotte pas à la sortie.',
          barebow: 'Même matériel qu’en classique. Gardez un repose-flèche simple et bien centré.',
          poulies: 'Lame, capture ou repose-flèche rétractable. Réglez la hauteur et le centrage, puis la synchronisation : le bras du repose-flèche doit arriver à la verticale quand les cames franchissent le pic d’effort.'
        } },
      { id: 'repose-mag', t: 'Repose-flèches magnétiques (CL10 et similaires)', st: ['recurve', 'barebow'], tags: ['CL10', 'Arc Système', 'monorest', 'Spigarelli', 'ZT', 'Micro 3', 'Shibuya', 'Ultima', 'Gillo', 'aimant', 'tige', 'épingle'],
        d: ['Une tige fine (épingle) soutient la flèche et s’efface au passage de l’empennage, puis un aimant la ramène en place. Deux familles : ceux qui se vissent par le second filetage 5/16" du berger, avec une platine (Arc Système CL10, Spigarelli ZT et Micro 3, Gillo…), et ceux qui se collent dans la fenêtre (Shibuya Ultima).',
          'Les mêmes principes valent pour tous : la tige porte la flèche juste sous le berger, à la bonne hauteur, avec un retour adapté au poids des flèches.'],
        steps: [
          'Montage : vissez la platine sous le berger, ou collez le repose-flèche sur une fenêtre propre et dégraissée. Serrez avec la clé fournie, sans rallonge.',
          'Position : le point de contact entre la flèche et la tige doit se trouver au niveau du berger, à l’aplomb du point de pivot de la poignée. Un contact un peu en arrière est toléré, jamais en avant.',
          'Hauteur : réglez la tige pour que le tube soit centré sur la pointe du berger, en tenant compte du diamètre de vos flèches.',
          'Longueur de tige : elle doit dépasser juste assez pour porter la flèche. Trop longue, elle accroche ou déchire l’empennage ; trop courte, elle retient le tube au lâcher.',
          'Retour (force de l’aimant) : plus ferme pour des flèches lourdes ou des pointes lourdes, plus sensible pour des flèches légères ou des plumes fragiles. Évitez les réglages extrêmes.',
          'Contrôle : tirez quelques flèches et regardez l’empennage et la tige. Une trace de frottement impose de revoir la hauteur, la longueur de tige ou l’orientation de la plume de coq.',
          'Une fois la hauteur trouvée, réglez le berger (position et tension) puis le point d’encochage.'
        ],
        list: [
          ['Arc Système CL10', 'Quatre réglages, dans cet ordre. 1) Montage par la vis 5/16" et la rondelle crantée ; le corps bascule pour la hauteur (réglage d’usine à mi-course). 2) Hauteur et inclinaison de l’épingle par la vis à l’arrière du corps, vis de basculement du bas au milieu de sa lumière. 3) Sensibilité, avant le réglage latéral : visser rend l’épingle plus sensible et la rapproche du berger ; dévisser la rend plus ferme. 4) Latéral : desserrez la vis d’environ un quart de tour, réglez la sortie de l’épingle à la main, resserrez doucement. Ne touchez jamais au palier en laiton (croix rouge) en dehors de l’entretien de saison. Versions spéciales pour poignées Win&Win et Hoyt Ion X (anciens modèles).'],
          ['Spigarelli ZT', 'Fixation par le second filetage 5/16" du berger. Hauteur du bras réglable selon le diamètre des tubes, force de l’aimant réglable.'],
          ['Spigarelli Micro 3', 'Réglages micrométriques sur deux axes. Trois diamètres de tige au choix, selon le poids des flèches.'],
          ['Shibuya Ultima', 'Se colle dans la fenêtre. Réglage vertical et horizontal du bras ; passe de droitier à gaucher en retournant le bras.'],
          ['Gillo universel', 'Fixation 5/16", réglage micrométrique, aimant réversible.']
        ],
        tip: 'Entretien de saison (CL10) : démontez, nettoyez le corps au pinceau, huilez les points indiqués par la notice avec une huile fine (machine à coudre), ébavurez le bout de l’épingle si vous la recoupez, puis refaites les réglages.',
        warn: 'Une sensibilité trop forte peut faire coller l’épingle dans la fenêtre. Suivez toujours la notice de votre modèle : les vis et les sens de réglage changent d’une marque à l’autre.' },
      { id: 'clicker', t: 'Clicker', st: ['recurve'], tags: ['allonge', 'déclencheur', 'lame'],
        d: ['Lamelle fixée sur la poignée qui s’appuie sur la flèche. Quand la pointe passe, la lame tombe et fait un « clic » : c’est à la fois un contrôle d’allonge et un signal de lâcher.', 'Placez-la pour que le clic arrive quand vous êtes à pleine allonge et en position, puis ajustez par petits pas.'],
        by: { recurve: 'Utilisé à tout niveau pour garder une allonge constante.', barebow: 'Interdit par le règlement (World Archery).', poulies: 'Sans objet : les cames fixent l’allonge.' } },
      { id: 'viseur', t: 'Viseur', st: ['recurve', 'poulies'], fig: 'viseur', tags: ['viseur', 'broche', 'lunette', 'œilleton', 'niveau'],
        d: ['Fixé sur la poignée, il porte la broche (ou la lunette). Règle de correction : déplacez le viseur dans le sens de l’erreur. Groupe à gauche : viseur à gauche. Groupe en bas : viseur vers le bas.',
          'Montez d’abord tous les accessoires que vous utiliserez (corde, stabilisation, repose-flèche, berger) : chacun change la position des impacts.'],
        steps: [
          'Montage : fixez le viseur avec l’extension réglée à mi-course. Plus la broche est loin de l’œil, plus le moindre écart se voit, mais plus il faut de course verticale pour les longues distances.',
          'Centrage de départ : arc tenu bien droit, alignez la broche dans le plan formé par la corde et les repères de centrage des branches.',
          'Premier repère : à courte distance (10 m, ou 18 m en salle), tirez des groupes de 3 à 6 flèches sur un même point et réglez d’abord la hauteur.',
          'Corrigez toujours sur le centre du groupe, dans le sens de l’erreur, par petits pas (quelques crans), puis retirez un groupe.',
          'Repères de distance : reculez par étapes (20, 30, 50, 70 m) et notez la position de la broche pour chacune sur la réglette ou dans vos notes. Entre deux distances, le repère se place entre les deux.',
          'Pendant les tests du berger, ne touchez plus au réglage gauche–droite du viseur.',
          'Revérifiez le réglage gauche–droite après chaque changement de corde, de flèches ou de berger.'
        ],
        by: {
          recurve: 'Broche simple. Le règlement interdit l’œilleton et tout repère de visée sur la corde. Gardez toujours la même image de corde (la corde floue passe au même endroit de la fenêtre ou de la broche) : si elle change, le groupe se décale à gauche ou à droite.',
          poulies: 'Avant les repères, mettez la lunette de niveau. 2e axe : arc calé bien vertical (étau et niveau), réglez la lunette pour que sa bulle soit au centre. 3e axe : inclinez l’arc vers l’avant puis vers l’arrière, la bulle doit rester au centre ; sinon, réglez le 3e axe. Puis placez l’œilleton pour voir la lunette centrée dans son trou, tête droite, à l’ancrage. Ensuite, mêmes étapes de repères que ci-dessus.',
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

    { id: 'evolution', title: 'Évolution de l’archer', intro: 'Du premier tir au concours : les étapes, les plumes, le passage des flèches et le matériel qui suit.', items: [
      { id: 'ev-etapes', t: 'Les étapes d’une progression', tags: ['progression', 'débutant', 'pass arc', 'concours', 'compétition'],
        d: ['Il n’y a pas d’âge ni de calendrier imposé : chacun avance à son rythme, avec l’entraîneur du club.'],
        steps: [
          'Initiation avec le matériel du club : arc d’initiation à faible puissance, apprentissage de la sécurité et du geste.',
          'Pass’Arc : évaluation et valorisation de l’apprentissage, décernée par le club (ou une structure extra-fédérale) lors d’une évaluation spécifique.',
          'Plumes de progression (surtout pour les U11 et U13, ouvertes aux débutants) : précision et régularité à 10 m.',
          'Flèches de progression : la distance augmente de flèche en flèche, de 10 m jusqu’aux distances de concours.',
          'Premiers concours, souvent en salle à 18 m, puis en extérieur : l’onglet Chrono vous prépare au rythme des volées.',
          'Badges et écussons fédéraux, obtenus en compétition officielle selon les scores réalisés.'
        ],
        tip: 'Enregistrez vos séances de passage dans l’onglet Séances : le score et le nuage de points montrent si vous êtes prêt à tenter la flèche suivante.' },
      { id: 'ev-plumes', t: 'Les plumes de progression', tags: ['plume', 'plumes', 'jeunes', 'U11', 'U13', 'poussins'],
        d: ['Sur blason de 80 cm, en 3 volées de 6 flèches (18 flèches), avec un arc classique. À part la plume blanche, le score doit être réussi plusieurs fois.'],
        table: [['Plume', 'Distance', 'Score', 'Nombre de fois'],
          ['Blanche', '10 m', '100 pts', '1'], ['Noire', '10 m', '110 pts', '2'], ['Bleue', '10 m', '120 pts', '3'], ['Rouge', '10 m', '130 pts', '4'], ['Jaune', '10 m', '140 pts', '5']],
        tableCap: 'Les moins de 10 ans peuvent valider les plumes blanche et noire à la distance de leur âge (7 m à 7 ans, par exemple). À partir de la plume bleue, tout se tire à 10 m. Un même score peut compter pour plusieurs plumes. Source : FFTA, Règlements sportifs et arbitrage, saison 2027, p. 83.' },
      { id: 'ev-fleches', t: 'Le passage des flèches', tags: ['passage de flèche', 'flèche blanche', 'noire', 'bleue', 'rouge', 'jaune', 'bronze', 'argent', 'or', '280'],
        d: ['Le passage se tire en 6 volées de 6 flèches (36 flèches, 360 points au maximum), sur les blasons officiels. Il est ouvert à tous, du débutant à l’archer confirmé.'],
        table: [['Flèche', 'Arc classique', 'Arc à poulies'],
          ['Blanche', '10 m · 80 cm · 280 pts', '10 m · 80 cm · 280 pts'],
          ['Noire', '15 m · 80 cm · 280 pts', '15 m · 80 cm · 280 pts'],
          ['Bleue', '20 m · 80 cm · 280 pts', '20 m · 80 cm · 280 pts'],
          ['Rouge', '25 m · 80 cm · 280 pts', '25 m · 80 cm · 280 pts'],
          ['Jaune', '30 m · 80 cm · 280 pts', '30 m · 80 cm · 280 pts'],
          ['Bronze', '40 m · 80 cm · 280 pts', '40 m · 80 cm · 310 pts'],
          ['Argent', '60 m · 122 cm · 280 pts', '50 m · 80 cm · 310 pts'],
          ['Or', '70 m · 122 cm · 280 pts', '50 m · 80 cm · 330 pts']],
        tableCap: 'Source : FFTA, Règlements sportifs et arbitrage, saison 2027 (version novembre 2026), Règlements généraux art. F.2, p. 84. 280 points en arc classique à toutes les distances ; à poulies, 280 points jusqu’à 30 m, puis 310 à 40 m et 330 à 50 m. Le règlement ne donne pas de barème pour l’arc nu.',
        by: {
          recurve: 'Visez d’abord la régularité : 280 sur 36 flèches, c’est une moyenne d’environ 7,8 points par flèche. Quand vous groupez dans le rouge à une distance, essayez la suivante.',
          poulies: 'Jusqu’à la flèche jaune, même barème que l’arc classique ; à partir de la bronze, les scores demandés sont plus élevés et les distances s’arrêtent à 50 m sur 80 cm.',
          barebow: 'Le règlement ne détaille que l’arc classique et l’arc à poulies : demandez à votre club quel barème il applique. Pensez à préparer vos repères de visée (pointe de flèche, décalage des doigts) pour chaque distance.'
        },
        tip: 'Entraînez-vous dans les conditions d’un concours, avec le temps de tir de la volée (onglet Chrono), avant de tenter le passage avec votre entraîneur.' },
      { id: 'ev-materiel', t: 'Faire évoluer son matériel', tags: ['évolution', 'puissance', 'branches', 'flèches', 'spine', 'achat'],
        d: ['Le matériel suit la technique, pas l’inverse. On change une chose à la fois, et on règle l’arc après chaque changement.'],
        steps: [
          'Puissance : montez par petits paliers, quand vous tenez l’ancrage sans trembler sur toute une séance. Avec des branches au standard ILF, on change seulement de branches.',
          'Flèches : à chaque changement de puissance ou d’allonge, vérifiez la raideur (spine) avec le guide des flèches. Des flèches trop souples ou trop rigides ne se règlent pas.',
          'Accessoires : viseur, stabilisation et berger de meilleure qualité viennent quand les groupes sont réguliers, pour gagner en précision fine.',
          'Après chaque changement, reprenez l’ordre de réglage (chapitre « Ordre de réglage ») et refaites vos repères de visée.'
        ],
        by: {
          recurve: 'Investissez d’abord dans une bonne poignée : elle vous suivra longtemps, alors que les branches changent avec la puissance.',
          barebow: 'Même logique qu’en classique. Gardez longtemps la même puissance et les mêmes flèches : vos repères de visée en dépendent.',
          poulies: 'La puissance se règle dans la plage des branches ; l’allonge se change par module de came. Faites contrôler le calage des cames après tout changement.'
        },
        warn: 'Monter trop vite en puissance est la première cause de douleurs d’épaule et de mauvaises habitudes techniques.' },
      { id: 'ev-distinctions', t: 'Badges et écussons de compétition', tags: ['badges', 'écussons', 'distinctions', 'coq', 'compétition'],
        d: ['Une fois en compétition officielle, la FFTA récompense les scores par des badges et des écussons : épreuve 1440 (badges « Coq »), tir extérieur aux distances internationales et nationales, tir à 18 m, ainsi que le tir en campagne, nature, 3D et Beursault.',
          'Ils sont décernés par les clubs et les comités régionaux sur présentation des scores réalisés en compétition inscrite au calendrier. Les scores exacts sont dans les Règlements généraux de la FFTA.'] }
    ] },

    { id: 'atelier', title: 'Fabriquer une corde', intro: 'Corde à boucle continue pour arc classique ou arc nu : la plus répandue en tir sur cible.', items: [
      { id: 'c-choix', t: 'Matière, nombre de brins et longueur', st: ['recurve', 'barebow'], tags: ['corde', 'brins', 'dacron', 'fast flight', '8125', 'flamande', 'boucle continue', 'AMO'],
        d: ['Deux façons de faire : la corde flamande (brins tressés, boucles intégrées) et la corde à boucle continue, faite d’un seul fil enroulé sur un gabarit. La boucle continue est plus simple, bien équilibrée et solide.',
          'Matière : le Dacron est élastique et convient aux arcs d’initiation et aux arcs en bois anciens ; les fibres modernes (type Fast Flight, 8125, 652…) s’allongent très peu et rendent la corde plus rapide, si la notice des branches les accepte.',
          'Nombre de brins : il dépend de la puissance et de la matière. Plus de brins = corde plus lente mais plus stable. Tableau indicatif :'],
        table: [['Puissance', 'Dacron', 'Fibre moderne'], ['20–25 lb', '8 brins', '12 brins'], ['25–35 lb', '10 brins', '14 brins'], ['35–45 lb', '12 brins', '16 brins'], ['45–55 lb', '14 brins', '18 brins']],
        table2: [['Taille de l’arc', 'Corde (environ)'], ['66"', '62,5"'], ['68"', '64,5"'], ['70"', '66,5"']],
        table2Cap: 'Longueur d’une corde : environ 3 à 3,5 pouces de moins que l’arc. Le fabricant des branches donne la valeur exacte ; sinon, mesurez une corde qui convient, en tension sur le gabarit.',
        tip: 'Pour une allonge de plus de 30 pouces, ajoutez 2 brins. Le nombre de brins et le diamètre du pontage doivent faire tenir l’encoche : la flèche reste suspendue à la corde et se décroche avec une petite tape.' },
      { id: 'c-fab', t: 'Fabrication pas à pas (boucle continue)', st: ['recurve', 'barebow'], fig: 'corde', tags: ['gabarit', 'métier', 'pontage', 'tranche-fil', 'boucles', 'serveur'],
        d: ['Matériel : un gabarit (métier) réglable, une bobine de fil de corde, du fil de pontage (tranche-fil) et un enrouleur, de la cire, des ciseaux et un mètre ruban.'],
        steps: [
          'Réglez le gabarit : montez-y l’ancienne corde (ou réglez-le à la longueur voulue) et ajustez la tension.',
          'Attachez le fil à un poteau et faites autant de tours complets que la moitié du nombre de brins (16 brins = 8 tours), avec une tension bien régulière. Nouez les deux bouts.',
          'Pontez les boucles : à chaque extrémité, pontez le faisceau sur la longueur de la boucle. La boucle du haut est un peu plus grande que celle du bas, pour passer sur la poupée de la branche.',
          'Tournez les poteaux pour fermer les boucles, puis pontez ensemble les deux faisceaux sur quelques centimètres à la sortie de chaque boucle : c’est la jonction.',
          'Mettez la corde en tension, cirez-la bien, puis donnez-lui quelques torsades.',
          'Pontage central : posez-le à l’endroit de la prise de corde, en le faisant dépasser d’environ 1 cm de chaque côté des doigts. Spires serrées et jointives, toujours dans le même sens.',
          'Arrêtez le pontage par un nœud caché : passez la fin du fil sous les dernières spires, puis tirez pour le bloquer et coupez net.',
          'Rodage : montez la corde sur l’arc et laissez-le bandé une nuit. Réglez ensuite la hauteur de corde avec les torsades, puis posez les points d’encochage.'
        ],
        warn: 'Contrôlez la corde à chaque séance : un brin coupé ou un pontage qui glisse impose de la remplacer. Ne tirez jamais à vide, même pour essayer une corde neuve.' },
      { id: 'c-poulies', t: 'Et pour l’arc à poulies ?', st: ['poulies'], tags: ['câbles', 'presse', 'corde poulies'],
        d: ['Corde et câbles d’un arc à poulies sont faits sur mesure, à des longueurs précises qui règlent le calage des cames. On les remplace en jeu complet, arc détendu dans une presse.'],
        by: { poulies: 'Commandez un jeu de corde et câbles aux mesures du fabricant et confiez le montage à un atelier équipé d’une presse. Un démontage sans presse est dangereux.' } }
    ] },

    { id: 'ordre', title: 'Ordre de réglage', intro: 'Un fil rouge pour ne pas tout toucher en même temps.', items: [
      { id: 'ordre-recurve', t: 'Classique : de la hauteur de corde au viseur', st: ['recurve'], tags: ['ordre', 'montage'],
        steps: ['Contrôle du matériel : vis, branches, corde.', 'Hauteur de corde.', 'Tiller.', 'Puissance (vis de branches).', 'Alignement des branches et de la poignée.', 'Point d’encochage et position du berger.', 'Hauteur du repose-flèche et tension du berger.', 'Clicker.', 'Viseur.', 'Stabilisation.', 'Test de la flèche nue pour affiner la raideur.'] },
      { id: 'ordre-poulies', t: 'Poulies : de l’allonge au test papier', st: ['poulies'], tags: ['ordre', 'montage'],
        steps: ['Allonge et modules.', 'Calage des cames (par un professionnel).', 'Boucle de décoche.', 'Hauteur et centrage du repose-flèche.', 'Œilleton et lunette.', 'Test papier.', 'Test de la flèche nue.'] },
      { id: 'ordre-nu', t: 'Arc nu : de la hauteur de corde à la flèche nue', st: ['barebow'], tags: ['ordre', 'montage'],
        steps: ['Contrôle du matériel.', 'Hauteur de corde.', 'Tiller (égal ou légèrement positif).', 'Puissance (vis de branches).', 'Alignement des branches et de la poignée.', 'Point d’encochage.', 'Position du berger et hauteur du repose-flèche.', 'Tension du berger.', 'Test de la flèche nue.'] }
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
    return norm([it.t, (it.tags || []).join(' '), (it.d || []).join(' '), Object.values(it.by || {}).join(' '), (it.steps || []).join(' '), (it.list || []).flat().join(' '), it.tip, it.warn].join(' '));
  }
  function badge(k){ return h('span', { class: 'badge ' + k, text: NAMES[k] }); }

  function render(){
    const root = CT.$('#view-manuel'); if (!root) return;
    const state = { style: CT.pref.get('manualStyle', 'all'), q: '' };
    if (!['all', ...ALL].includes(state.style)) state.style = 'all';
    CT.clear(root);
    root.append(h('h2', { text: 'Manuel de l’arc' }),
      CT.duck('Tous les réglages et accessoires pour l’arc à poulies, l’arc classique et l’arc nu, le choix des flèches et les règlements. Choisissez votre arc, je vous montre ce qui vous concerne.', { cls: 'lead' }),
      h('button', { type: 'button', class: 'btn soft block man-videos', text: '▶ Vidéos de Docteur Bow', onclick: () => { try { location.hash = 'videos'; } catch (e) {} } }));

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
    const table = (rows, cap) => {
      const [head, ...rest] = rows;
      const box = h('div', { class: 'rtab-wrap' }, h('table', { class: 'rtab' },
        h('thead', null, h('tr', null, head.map(c => h('th', { text: c })))),
        h('tbody', null, rest.map(r => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', { text: c })))))));
      body.append(box);
      if (cap) body.append(h('p', { class: 'muted small', text: cap }));
    };
    if (it.table) table(it.table, it.tableCap);
    if (it.table2) table(it.table2, it.table2Cap);
    if (it.list) body.append(h('dl', { class: 'mlist' }, it.list.flatMap(([a, b]) => [h('dt', { text: a }), h('dd', { text: b })])));
    if (it.fig) body.append(...CT.figNode(it.fig));
    if (it.steps && it.steps.length) body.append(h('ol', { class: 'steps' }, it.steps.map(s => h('li', { text: s }))));
    if (it.by){
      const keys = state.style === 'all' ? ALL : [state.style];
      const by = h('div', { class: 'by' });
      keys.forEach(k => { if (it.by[k]) by.append(h('div', { class: 'b ' + k }, badge(k), h('p', { text: it.by[k] }))); });
      if (by.childNodes.length) body.append(by);
    }
    if (it.tip) body.append(CT.duckTip(it.tip));
    if (it.warn) body.append(h('div', { class: 'warn' }, h('b', { text: 'Attention' }), it.warn));
    det.append(body);
    return det;
  }

  CT.manualUI = { render, chapters: CH };
})();
