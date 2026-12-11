/* Schémas explicatifs (SVG dessinés dans l'appli, couleurs du thème) */
(function(){
  const CT = window.CT, h = CT.h;
  const F = 'font-family="Barlow,sans-serif"';
  const txt = (x, y, s, o) => `<text x="${x}" y="${y}" ${F} font-size="${(o && o.fs) || 12}" fill="${(o && o.c) || 'var(--ink)'}" text-anchor="${(o && o.a) || 'middle'}" font-weight="${(o && o.w) || 600}">${s}</text>`;
  const arrowDefs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
  const dimH = (x1, x2, y, id) => `<path d="M${x1} ${y}H${x2}" stroke="var(--ink)" stroke-width="1.4" marker-start="url(#${id})" marker-end="url(#${id})"/>`;
  const dimV = (x, y1, y2, id) => `<path d="M${x} ${y1}V${y2}" stroke="var(--ink)" stroke-width="1.4" marker-start="url(#${id})" marker-end="url(#${id})"/>`;

  // Arc classique de profil (cible à gauche, archer à droite)
  const BOW = `
    <path d="M118 62C116 40 140 22 176 16C182 15 184 10 180 6" stroke="var(--ink)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M118 198C116 220 140 238 176 244C182 245 184 250 180 254" stroke="var(--ink)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M110 56H127V108C127 116 141 120 141 132C141 146 129 150 127 158V204H110Z" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.6"/>
    <path d="M179 13V247" stroke="var(--accent)" stroke-width="1.8"/>
    ${txt(100, 32, 'Branche', { a: 'end' })}${txt(104, 132, 'Poignée', { a: 'end' })}${txt(188, 236, 'Corde', { a: 'start', c: 'var(--accent)' })}
    ${txt(14, 252, '← Cible', { a: 'start', c: 'var(--muted)', w: 500, fs: 11 })}${txt(346, 252, 'Archer →', { a: 'end', c: 'var(--muted)', w: 500, fs: 11 })}`;

  const FIGS = {
    hauteur: { cap: 'La hauteur de corde se mesure de la gorge de la poignée (point de pivot) jusqu’à la corde, perpendiculairement à celle-ci.',
      svg: `<svg viewBox="0 0 360 260" role="img" aria-label="Arc de profil : hauteur de corde mesurée entre la gorge de la poignée et la corde">${arrowDefs('mk-hc')}${BOW}
        <circle cx="137" cy="126" r="3.5" fill="var(--blue)"/>
        ${dimH(140, 177, 126, 'mk-hc')}
        ${txt(188, 120, 'Hauteur de corde', { a: 'start', w: 700 })}${txt(188, 136, 'classique : ≈ 21 à 24 cm', { a: 'start', c: 'var(--muted)', w: 500, fs: 11 })}
        ${txt(146, 116, 'pivot', { a: 'start', c: 'var(--blue)', fs: 11 })}</svg>` },

    tiller: { cap: 'On mesure la distance corde – logement de branche en haut et en bas. Tiller = haut − bas.',
      svg: `<svg viewBox="0 0 360 260" role="img" aria-label="Arc de profil : tiller, différence entre les distances haute et basse">${arrowDefs('mk-ti')}${BOW}
        <circle cx="127" cy="58" r="3.5" fill="var(--blue)"/><circle cx="127" cy="202" r="3.5" fill="var(--blue)"/>
        ${dimH(130, 177, 66, 'mk-ti')}${dimH(130, 177, 194, 'mk-ti')}
        ${txt(188, 70, 'Distance haute', { a: 'start' })}${txt(188, 198, 'Distance basse', { a: 'start' })}
        ${txt(188, 126, 'Tiller = haute − basse', { a: 'start', w: 700 })}${txt(188, 142, 'classique : + 3 à 5 mm', { a: 'start', c: 'var(--muted)', w: 500, fs: 11 })}
        ${txt(188, 156, 'poulies : 0 (égal)', { a: 'start', c: 'var(--muted)', w: 500, fs: 11 })}</svg>` },

    encochage: { cap: 'L’équerre part du repose-flèche à angle droit avec la corde. Le point d’encochage se place quelques millimètres au-dessus.',
      svg: `<svg viewBox="0 0 360 200" role="img" aria-label="Point d’encochage au-dessus de l’équerre">${arrowDefs('mk-en')}
        <rect x="18" y="22" width="40" height="162" rx="6" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.4"/>
        <path d="M58 122H92" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        <path d="M280 8V192" stroke="var(--accent)" stroke-width="1.8"/>
        <path d="M58 119H318" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="5 4"/>
        <path d="M44 119.6L276 107" stroke="var(--muted)" stroke-width="5" stroke-linecap="round"/>
        <polygon points="30,120.5 46,116 47,124" fill="var(--ink)"/>
        <rect x="271" y="101" width="11" height="12" rx="2" fill="var(--gold)" stroke="var(--ink)"/>
        <rect x="276" y="94" width="8" height="5" rx="1.5" fill="var(--accent)"/><rect x="276" y="114" width="8" height="5" rx="1.5" fill="var(--accent)"/>
        ${dimV(306, 108, 118, 'mk-en')}
        ${txt(314, 117, '≈ 4 mm', { a: 'start', fs: 11 })}
        ${txt(75, 162, 'Repose-flèche', { fs: 11 })}${txt(180, 138, 'Équerre', { c: 'var(--muted)', fs: 11 })}
        <path d="M250 62L274 94" stroke="var(--muted)"/>${txt(250, 56, 'Repères d’encochage', { a: 'end', fs: 11 })}${txt(288, 24, 'Corde', { a: 'start', c: 'var(--accent)', fs: 11 })}
        ${txt(150, 100, 'Flèche', { fs: 11, c: 'var(--muted)' })}</svg>` },

    berger: { cap: 'Vue de dessus, archer droitier : le berger pousse la flèche, dont la pointe se trouve juste à gauche du plan de la corde.',
      svg: `<svg viewBox="0 0 360 260" role="img" aria-label="Vue de dessus : berger et position de la pointe de flèche">
        <path d="M180 14V252" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="6 5"/>
        <rect x="190" y="118" width="54" height="48" rx="9" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.4"/>
        <rect x="175" y="136" width="15" height="11" rx="2" fill="var(--blue)"/>
        <path d="M180 236L168 36" stroke="var(--muted)" stroke-width="5" stroke-linecap="round"/>
        <polygon points="167,20 162.5,38 172.5,37.5" fill="var(--ink)"/>
        <path d="M179.4 230 L170.6 227 Q172.4 213 178 205 Z" fill="var(--accent)" opacity=".85"/><path d="M179.4 230 L188.4 225 Q185.4 212 178 205 Z" fill="var(--accent)" opacity=".55"/>
        <rect x="176" y="236" width="9" height="12" rx="2" fill="var(--gold)" stroke="var(--ink)"/>
        ${txt(186, 28, 'Plan de la corde', { a: 'start', c: 'var(--muted)', fs: 11 })}
        ${txt(160, 26, 'Pointe un peu à gauche', { a: 'end', fs: 11 })}
        ${txt(252, 146, 'Poignée', { a: 'start' })}
        ${txt(160, 146, 'Berger', { a: 'end', c: 'var(--blue)', w: 700 })}
        ${txt(160, 246, 'Encoche', { a: 'end', fs: 11 })}
        ${txt(346, 250, '↑ Cible', { a: 'end', c: 'var(--muted)', w: 500, fs: 11 })}</svg>` },

    paradoxe: { cap: 'Le paradoxe de l’archer : au lâcher, la flèche ondule pour contourner la poignée. Le ressort du berger amortit ce mouvement.',
      svg: `<svg viewBox="0 0 360 140" role="img" aria-label="Vue de dessus : la flèche ondule autour de la poignée">
        <rect x="176" y="80" width="44" height="34" rx="8" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.4"/>
        <rect x="191" y="71" width="12" height="9" rx="2" fill="var(--blue)"/>
        <path d="M30 70C80 50 130 92 190 70S280 50 330 70" stroke="var(--muted)" stroke-width="5" fill="none" stroke-linecap="round"/>
        <polygon points="344,70 328,64 329,76" fill="var(--ink)"/>
        <path d="M30 70L60 70" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
        ${txt(198, 132, 'Poignée', { fs: 11 })}${txt(240, 104, 'Berger', { a: 'start', c: 'var(--blue)', w: 700, fs: 11 })}
        ${txt(180, 26, 'La flèche fléchit d’un côté puis de l’autre', { fs: 11 })}
        ${txt(346, 100, 'Cible →', { a: 'end', c: 'var(--muted)', w: 500, fs: 11 })}${txt(14, 100, 'Archer', { a: 'start', c: 'var(--muted)', w: 500, fs: 11 })}</svg>` },

    cames: { cap: 'Effort ressenti pendant l’allonge. L’arc classique devient de plus en plus dur ; l’arc à poulies passe un pic puis retombe : c’est la démultiplication.',
      svg: `<svg viewBox="0 0 360 230" role="img" aria-label="Courbes d’effort selon l’allonge pour l’arc classique et l’arc à poulies">${arrowDefs('mk-ca')}
        <path d="M50 180H336M50 180V16" stroke="var(--ink)" stroke-width="1.4" marker-end="url(#mk-ca)"/>
        <path d="M50 180C120 152 220 104 296 56" stroke="var(--accent)" stroke-width="3" fill="none"/>
        <path d="M50 180C74 100 104 64 150 62H204C232 64 248 146 266 150H296L298 34" stroke="var(--blue)" stroke-width="3" fill="none" stroke-linejoin="round"/>
        ${dimV(316, 64, 148, 'mk-ca')}
        <path d="M204 62H316M296 150H316" stroke="var(--muted)" stroke-dasharray="3 3"/>
        ${txt(176, 54, 'Pic d’effort', { fs: 11, c: 'var(--blue)' })}
        ${txt(290, 30, 'Mur', { a: 'end', fs: 11, c: 'var(--blue)' })}
        ${txt(312, 112, 'Démulti-', { a: 'end', fs: 11 })}${txt(312, 125, 'plication', { a: 'end', fs: 11 })}
        ${txt(336, 198, 'Allonge →', { a: 'end', c: 'var(--muted)', w: 500, fs: 11 })}
        <text x="30" y="100" ${F} font-size="11" fill="var(--muted)" text-anchor="middle" transform="rotate(-90 30 100)">Effort</text>
        <path d="M60 214h22" stroke="var(--accent)" stroke-width="3"/>${txt(88, 218, 'Arc classique', { a: 'start', fs: 11 })}
        <path d="M190 214h22" stroke="var(--blue)" stroke-width="3"/>${txt(218, 218, 'Arc à poulies', { a: 'start', fs: 11 })}</svg>` },

    papier: { cap: 'Déchirures vues depuis la ligne de tir (droitier). La trace de l’empennage montre où était l’encoche par rapport à la pointe.',
      svg: (() => {
        const P = [['Bonne', 'déchirure', 0, 0], ['Encoche', 'haute', 0, -1], ['Encoche', 'basse', 0, 1], ['Encoche', 'à gauche', -1, 0], ['Encoche', 'à droite', 1, 0]];
        let s = '<svg viewBox="0 0 360 112" role="img" aria-label="Cinq formes de déchirure au test papier">';
        P.forEach(([a, b, dx, dy], i) => {
          const cx = 36 + i * 72, cy = 40, ex = cx + dx * 17, ey = cy + dy * 17;
          s += `<rect x="${cx - 31}" y="8" width="62" height="64" rx="4" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>`;
          if (dx || dy) s += `<path d="M${cx} ${cy}L${ex} ${ey}" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>`;
          [-90, 30, 150].forEach(an => { const r = an * Math.PI / 180; s += `<path d="M${ex} ${ey}l${(Math.cos(r) * 9).toFixed(1)} ${(Math.sin(r) * 9).toFixed(1)}" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>`; });
          s += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--ink)"/>`;
          s += txt(cx, 90, a, { fs: 11, w: i ? 600 : 700, c: i ? 'var(--ink)' : 'var(--ok)' }) + txt(cx, 104, b, { fs: 11, w: i ? 600 : 700, c: i ? 'var(--ink)' : 'var(--ok)' });
        });
        return s + '</svg>';
      })() },

    oeilleton: { cap: 'À l’ancrage, l’œil voit le trou de l’œilleton, la lunette centrée dedans, puis la broche sur le centre de la cible.',
      svg: (() => {
        const view = (cx, ox, oy) => `
          <circle cx="${cx}" cy="78" r="62" fill="var(--ink)" opacity=".88"/><circle cx="${cx}" cy="78" r="44" fill="var(--surface)"/>
          <circle cx="${cx + ox}" cy="${78 + oy}" r="22" fill="#00b1eb" opacity=".25"/><circle cx="${cx + ox}" cy="${78 + oy}" r="15" fill="#e51a22" opacity=".45"/><circle cx="${cx + ox}" cy="${78 + oy}" r="8" fill="#ffdd0e"/>
          <circle cx="${cx + ox}" cy="${78 + oy}" r="25" fill="none" stroke="var(--ink)" stroke-width="3"/>
          <circle cx="${cx + ox}" cy="${78 + oy}" r="2.6" fill="var(--accent)"/>`;
        return `<svg viewBox="0 0 360 180" role="img" aria-label="Alignement de l’œilleton et de la lunette">${view(90, 0, 0)}${view(270, 14, 10)}
          ${txt(90, 162, 'Bien aligné', { w: 700, c: 'var(--ok)' })}${txt(90, 176, 'cercles concentriques', { fs: 11, c: 'var(--muted)', w: 500 })}
          ${txt(270, 162, 'Mal aligné', { w: 700, c: 'var(--accent)' })}${txt(270, 176, 'revoir l’ancrage ou la hauteur', { fs: 11, c: 'var(--muted)', w: 500 })}</svg>`;
      })() },

    viseur: { cap: 'Règle d’or : on déplace le viseur dans le sens de l’erreur. Groupe en bas à gauche → viseur vers le bas et vers la gauche.',
      svg: (() => {
        const rings = [['#f4f4f1', 72], ['#1c1c20', 58], ['#00b1eb', 44], ['#e51a22', 30], ['#ffdd0e', 16]].map(([c, r]) => `<circle cx="90" cy="86" r="${r}" fill="${c}" stroke="rgba(0,0,0,.35)"/>`).join('');
        const dots = [[62, 112], [70, 104], [56, 102], [66, 118], [74, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff" stroke="#000" stroke-width="1.6"/>`).join('');
        return `<svg viewBox="0 0 360 190" role="img" aria-label="Correction du viseur selon la position du groupe">${arrowDefs('mk-vi')}${rings}${dots}
          <circle cx="66" cy="110" r="17" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 3"/>
          <rect x="226" y="20" width="96" height="132" rx="8" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.4"/>
          <path d="M226 64H322M226 108H322M258 20V152M290 20V152" stroke="var(--line)"/>
          <circle cx="274" cy="86" r="9" fill="none" stroke="var(--ink)" stroke-width="2.4"/><circle cx="274" cy="86" r="2.5" fill="var(--accent)"/>
          <path d="M262 86H238" stroke="var(--ink)" stroke-width="2" marker-end="url(#mk-vi)"/><path d="M274 98V126" stroke="var(--ink)" stroke-width="2" marker-end="url(#mk-vi)"/>
          ${txt(90, 176, 'Groupe en bas à gauche', { fs: 11 })}${txt(274, 176, 'Broche : bas et gauche', { fs: 11 })}</svg>`;
      })() },

    alignement: { cap: 'Arc vu de derrière, un œil fermé : la corde doit passer au milieu des cales des deux branches et dans l’axe de la poignée. À droite, la branche du haut est décalée : on la ramène avec le réglage latéral.',
      svg: (() => {
        const bow = (cx, off, ok) => {
          const top = cx + off, limbAtCale = cx + off * (7 / 56);   // milieu de la branche haute au niveau de la cale
          return `<rect x="${cx - 9}" y="70" width="18" height="70" rx="5" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.4"/>
            <path d="M${cx - 6} 70L${top - 4} 14H${top + 4}L${cx + 6} 70Z" fill="var(--muted)" opacity=".55"/>
            <path d="M${cx - 6} 140L${cx - 4} 196H${cx + 4}L${cx + 6} 140Z" fill="var(--muted)" opacity=".55"/>
            <rect x="${limbAtCale - 13}" y="60" width="26" height="7" rx="2" fill="#fff" stroke="var(--ink)"/><path d="M${limbAtCale} 58V69" stroke="var(--ink)" stroke-width="2"/>
            <rect x="${cx - 13}" y="143" width="26" height="7" rx="2" fill="#fff" stroke="var(--ink)"/><path d="M${cx} 141V152" stroke="var(--ink)" stroke-width="2"/>
            <path d="M${cx} 196L${top} 14" stroke="var(--accent)" stroke-width="1.8"/>
            ${txt(cx, 222, ok ? 'Bien aligné' : 'Branche haute décalée', { fs: 11, w: 700, c: ok ? 'var(--ok)' : 'var(--accent)' })}`;
        };
        return `<svg viewBox="0 0 360 232" role="img" aria-label="Alignement de la corde sur les cales des branches">${bow(95, 0, true)}${bow(265, 14, false)}
          ${txt(130, 64, 'Cale', { a: 'start', fs: 11 })}${txt(122, 110, 'Poignée', { a: 'start', fs: 11, c: 'var(--muted)', w: 500 })}
          ${txt(80, 30, 'Corde', { a: 'end', fs: 11, c: 'var(--accent)' })}</svg>`;
      })() },

    corde: { cap: 'Corde à boucle continue : boucles pontées aux deux bouts, pontage central à l’endroit de la prise de corde, et repères d’encochage posés en dernier.',
      svg: `<svg viewBox="0 0 360 170" role="img" aria-label="Schéma d’une corde à boucle continue">
        <path d="M44 70H316" stroke="var(--accent)" stroke-width="2.2"/>
        <path d="M44 70c-14 0-26-7-26-16s12-16 26-16" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <path d="M44 38v32" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <path d="M44 70H82" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <path d="M316 70c11 0 20-5 20-12s-9-12-20-12" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <path d="M316 46v24" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <path d="M286 70H316" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
        <rect x="150" y="65" width="74" height="10" rx="3" fill="var(--ink)"/>
        <rect x="171" y="60" width="5" height="20" rx="1.5" fill="var(--gold)" stroke="var(--ink)"/>
        <rect x="183" y="60" width="5" height="20" rx="1.5" fill="var(--gold)" stroke="var(--ink)"/>
        ${txt(30, 22, 'Boucle haute', { a: 'start', fs: 11, w: 700 })}${txt(30, 104, 'Pontage de boucle', { a: 'start', fs: 11 })}${txt(30, 118, 'et jonction', { a: 'start', fs: 11, c: 'var(--muted)', w: 500 })}
        ${txt(330, 30, 'Boucle basse', { a: 'end', fs: 11, w: 700 })}
        ${txt(187, 104, 'Pontage central', { fs: 11, w: 700 })}${txt(187, 118, 'prise de corde + 1 cm de chaque côté', { fs: 10.5, c: 'var(--muted)', w: 500 })}
        <path d="M180 58V44" stroke="var(--muted)"/>${txt(180, 38, 'Points d’encochage', { fs: 11 })}
        ${txt(110, 62, 'Faisceau de brins', { fs: 10.5, c: 'var(--accent)', w: 500 })}
        ${txt(180, 158, 'Corde ≈ 3 à 3,5 pouces plus courte que l’arc', { fs: 11, c: 'var(--muted)', w: 500 })}</svg>` },

    stringwalk: { cap: 'Décalage des doigts (arc nu) : la main reste au même ancrage, mais en prenant la corde plus bas, l’encoche remonte et la flèche pointe plus bas, pour les cibles proches.',
      svg: (() => {
        const panel = (x, nockY, tilt, t1, t2) => {
          const fingers = [96, 110, 124].map(y => `<ellipse cx="${x + 9}" cy="${y}" rx="11" ry="6" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.3"/>`).join('');
          return `<path d="M${x} 14V176" stroke="var(--accent)" stroke-width="1.8"/>
            <path d="M${x - 3} ${nockY}L${x - 130} ${nockY + tilt}" stroke="var(--muted)" stroke-width="5" stroke-linecap="round"/>
            <rect x="${x - 6}" y="${nockY - 6}" width="10" height="12" rx="2" fill="var(--gold)" stroke="var(--ink)"/>${fingers}
            ${txt(x - 60, 196, t1, { fs: 11, w: 700 })}${txt(x - 60, 210, t2, { fs: 11, c: 'var(--muted)', w: 500 })}`;
        };
        return `<svg viewBox="0 0 360 218" role="img" aria-label="Décalage des doigts sur la corde">${arrowDefs('mk-sw')}
          ${panel(160, 84, 0, 'Cible lointaine', 'doigts contre l’encoche')}
          ${panel(330, 48, 30, 'Cible proche', 'doigts plus bas sur la corde')}</svg>`;
      })() },

    spine: { cap: 'Mesure du spine : le tube posé sur deux appuis espacés de 71 cm (28 pouces) porte un poids de 880 g au milieu. Sa flexion en millièmes de pouce donne le chiffre : spine 500 = 0,500 pouce.',
      svg: `<svg viewBox="0 0 360 170" role="img" aria-label="Mesure du spine par flexion du tube">${arrowDefs('mk-sp')}
        <path d="M30 52H330" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>
        <path d="M30 52Q180 100 330 52" stroke="var(--muted)" stroke-width="5" fill="none" stroke-linecap="round"/>
        <polygon points="60,58 48,82 72,82" fill="var(--surface2)" stroke="var(--ink)"/><polygon points="300,58 288,82 312,82" fill="var(--surface2)" stroke="var(--ink)"/>
        <path d="M180 76V96" stroke="var(--ink)" stroke-width="1.5"/><rect x="160" y="96" width="40" height="26" rx="4" fill="var(--ink)"/>
        ${txt(180, 113, '880 g', { c: 'var(--surface)', fs: 11, w: 700 })}
        ${dimV(210, 52, 75, 'mk-sp')}${txt(218, 68, 'flexion', { a: 'start', fs: 11 })}
        ${dimH(60, 300, 146, 'mk-sp')}${txt(180, 140, '71 cm (28 pouces)', { fs: 11 })}
        ${txt(180, 166, 'Petit chiffre = tube rigide · grand chiffre = tube souple', { fs: 11, c: 'var(--muted)', w: 500 })}</svg>` },

    nue: { cap: 'Lecture du test de la flèche nue pour un droitier, vue depuis la ligne de tir (inversez gauche et droite pour un gaucher).',
      svg: (() => {
        const rings = [['#f4f4f1', 92], ['#1c1c20', 74], ['#00b1eb', 56], ['#e51a22', 38], ['#ffdd0e', 20]].map(([c, r]) => `<circle cx="106" cy="108" r="${r}" fill="${c}" stroke="rgba(0,0,0,.35)"/>`).join('');
        const grp = [[102, 104], [110, 106], [104, 113], [111, 113]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff" stroke="#000" stroke-width="1.6"/>`).join('');
        const bare = (x, y, n) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="var(--accent)" stroke-width="2.4"/><text x="${x}" y="${y + 4}" ${F} font-size="11" font-weight="700" text-anchor="middle" fill="#000">${n}</text>`;
        const leg = (y, n, a, b) => `<circle cx="222" cy="${y - 4}" r="8" fill="none" stroke="var(--accent)" stroke-width="2"/>${txt(222, y, n, { fs: 10, w: 700 })}${txt(236, y - 4, a, { a: 'start', fs: 11, w: 700 })}${txt(236, y + 10, b, { a: 'start', fs: 11, c: 'var(--muted)', w: 500 })}`;
        return `<svg viewBox="0 0 360 216" role="img" aria-label="Positions de la flèche nue et leurs corrections">${rings}${grp}
          ${bare(52, 108, 1)}${bare(160, 108, 2)}${bare(106, 54, 3)}${bare(106, 162, 4)}
          ${leg(30, 1, 'À gauche', 'trop rigide')}${leg(72, 2, 'À droite', 'trop souple')}${leg(114, 3, 'En haut', 'encochage trop bas')}${leg(156, 4, 'En bas', 'encochage trop haut')}
          <circle cx="222" cy="194" r="3.6" fill="#fff" stroke="#000" stroke-width="1.6"/>${txt(236, 198, 'groupe empenné', { a: 'start', fs: 11, c: 'var(--muted)', w: 500 })}</svg>`;
      })() },

    empennage: { cap: 'À gauche, vue de l’arrière (droitier) : la plume de coq pointe à l’opposé de la poignée. À droite : l’empennage commence environ 2 cm devant l’encoche.',
      svg: (() => {
        const vane = (cx, cy, an, col, op) => { const r = an * Math.PI / 180, x = cx + Math.cos(r) * 42, y = cy + Math.sin(r) * 42; return `<path d="M${cx + Math.cos(r) * 8} ${cy + Math.sin(r) * 8}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${op}"/>`; };
        return `<svg viewBox="0 0 360 176" role="img" aria-label="Orientation et position de l’empennage">${arrowDefs('mk-em')}
          <path d="M90 14V150" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 4"/>
          <rect x="140" y="36" width="22" height="92" rx="6" fill="var(--surface2)" stroke="var(--ink)" stroke-width="1.3"/>
          ${vane(90, 82, 180, 'var(--gold)', 1)}${vane(90, 82, -60, 'var(--muted)', 1)}${vane(90, 82, 60, 'var(--muted)', 1)}
          <circle cx="90" cy="82" r="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
          ${txt(44, 70, 'Coq', { fs: 11, w: 700 })}${txt(151, 146, 'Poignée', { fs: 11 })}${txt(98, 20, 'Corde', { a: 'start', fs: 11, c: 'var(--accent)' })}
          <path d="M214 98H350" stroke="var(--muted)" stroke-width="5" stroke-linecap="round"/>
          <rect x="204" y="92" width="12" height="12" rx="2" fill="var(--gold)" stroke="var(--ink)"/>
          <path d="M246 95 L248 70 C262 67 282 81 298 95 Z" fill="var(--accent)" opacity=".85"/>
          ${dimH(210, 246, 124, 'mk-em')}${txt(228, 142, '≈ 2 cm', { fs: 11 })}
          ${txt(282, 60, 'Empennage', { fs: 11 })}${txt(200, 84, 'Encoche', { fs: 11, a: 'start' })}</svg>`;
      })() }
  };

  CT.FIGS = FIGS;
  CT.figNode = function(keys){
    return [].concat(keys).filter(k => FIGS[k]).map(k => h('figure', { class: 'fig' }, CT.svgFromString(FIGS[k].svg), h('figcaption', { text: FIGS[k].cap })));
  };
})();
