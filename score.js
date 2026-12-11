/* Calcul des points, statistiques de groupement et nuage de points (SVG) */
(function(){
  const CT = window.CT;
  const { s: S } = CT;

  /* ---------- Blasons ---------- */
  CT.PRESETS = [
    { id: '40',  label: 'Blason 40 cm — salle (10 zones)',       diamCm: 40,  zones: 10 },
    { id: '60',  label: 'Blason 60 cm (10 zones)',               diamCm: 60,  zones: 10 },
    { id: '80',  label: 'Blason 80 cm (10 zones)',               diamCm: 80,  zones: 10 },
    { id: '122', label: 'Blason 122 cm (10 zones)',              diamCm: 122, zones: 10 },
    { id: '80r', label: 'Blason 80 cm réduit (zones 10 à 5)',    diamCm: 48,  zones: 6 },
    { id: 'tri',     label: 'Trispot vertical 40 cm (3 spots, 10 à 6)',            diamCm: 20, zones: 5, spots: 3, layout: 'vert' },
    { id: 'vegas',   label: 'Trispot triangulaire « Vegas » 40 cm (3 spots, 10 à 6)', diamCm: 20, zones: 5, spots: 3, layout: 'tri' },
    { id: 'tri60',   label: 'Trispot vertical 60 cm (3 spots, 10 à 6)',            diamCm: 30, zones: 5, spots: 3, layout: 'vert' },
    { id: 'vegas60', label: 'Trispot triangulaire 60 cm (3 spots, 10 à 6)',        diamCm: 30, zones: 5, spots: 3, layout: 'tri' },
    { id: 'cus', label: 'Personnalisé',                          diamCm: 40,  zones: 10 }
  ];
  CT.presetById = id => CT.PRESETS.find(p => p.id === id) || CT.PRESETS[0];
  CT.defaultFace = () => ({ preset: '40', zones: 10, diamCm: 40, compound: false, arrowMm: 5.5, spots: 1 });
  CT.faceSpots = f => (f && f.spots === 3) ? 3 : 1;
  CT.faceLabel = function(f){
    const p = CT.presetById(f.preset);
    const base = f.preset === 'cus' ? 'Blason perso ' + CT.num(f.diamCm, f.diamCm % 1 ? 1 : 0) + ' cm' : p.label.replace(/ \(.*\)$/, '').replace(' — salle', '');
    return base;
  };

  /* ---------- Étalonnage affine à partir des 4 points (haut, droite, bas, gauche) ---------- */
  /* Rôle de chaque repère d'après sa position sur la photo (haut, droite, bas, gauche),
     quel que soit l'ordre dans lequel l'archer les a touchés. Renvoie [iHaut, iDroite, iBas, iGauche]. */
  const PERMS = (() => { const out = [], a = [0, 1, 2, 3];
    const rec = (k) => { if (k === 4) { out.push(a.slice()); return; } for (let i = k; i < 4; i++){ [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    rec(0); return out; })();
  const DIRV = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  CT.calibOrder = function(c){
    if (!c || c.length !== 4) return [0, 1, 2, 3];
    const mx = (c[0].x + c[1].x + c[2].x + c[3].x) / 4, my = (c[0].y + c[1].y + c[2].y + c[3].y) / 4;
    const dir = c.map(q => { const dx = q.x - mx, dy = q.y - my, n = Math.hypot(dx, dy) || 1; return [dx / n, dy / n]; });
    let best = [0, 1, 2, 3], bs = -Infinity;
    PERMS.forEach(pm => {
      let sc = 0; for (let r = 0; r < 4; r++) sc += dir[pm[r]][0] * DIRV[r][0] + dir[pm[r]][1] * DIRV[r][1];
      if (sc > bs + 1e-9){ bs = sc; best = pm.slice(); }
    });
    return best;
  };
  CT.affine = function(c){
    if (!c || c.length !== 4) return null;
    const o = CT.calibOrder(c);
    const T = c[o[0]], R = c[o[1]], B = c[o[2]], L = c[o[3]];
    const A = {
      cx: (T.x + R.x + B.x + L.x) / 4, cy: (T.y + R.y + B.y + L.y) / 4,
      ax: (R.x - L.x) / 2, ay: (R.y - L.y) / 2,
      bx: (B.x - T.x) / 2, by: (B.y - T.y) / 2
    };
    A.det = A.ax * A.by - A.bx * A.ay;
    const scale = Math.hypot(A.ax, A.ay) * Math.hypot(A.bx, A.by);
    if (!isFinite(A.det) || Math.abs(A.det) < 1e-3 * Math.max(scale, 1)) return null;
    return A;
  };
  /* Calage d'une photo : 4 repères sur un spot + centres des autres spots (trispot, Vegas) */
  CT.photoAffine = function(photo){
    const A = CT.affine(photo && photo.calib); if (!A) return null;
    A.centers = [{ cx: A.cx, cy: A.cy }].concat(((photo.spotC) || []).map(q => ({ cx: q.x, cy: q.y })));
    return A;
  };
  CT.toUV = (A, x, y) => {
    const dx = x - A.cx, dy = y - A.cy;
    return { u: (dx * A.by - A.bx * dy) / A.det, v: (A.ax * dy - A.ay * dx) / A.det };
  };
  CT.fromUV = (A, u, v) => ({ x: A.cx + u * A.ax + v * A.bx, y: A.cy + u * A.ay + v * A.by });

  /* ---------- Valeur d'une flèche ---------- */
  // r = distance normalisée au centre (1 = bord extérieur de la dernière zone).
  // La flèche touche la ligne : on retire le rayon du tube (la flèche marque la valeur la plus haute).
  CT.scoreFromRadius = function(r, face, arrowN){
    const n = face.zones, w = 1 / n;
    const rEff = Math.max(0, r - (arrowN || 0));
    if (rEff > 1 + 1e-9) return { val: 0, isX: false, isXX: false, miss: true };
    const k = Math.max(0, Math.ceil(rEff / w - 1e-9) - 1);
    const isX = rEff <= w / 2 + 1e-9;                       // 10+ : petit cercle intérieur du 10
    const isXX = rEff <= w / 4 + 1e-9;                      // 10++ : la croix au centre
    let val = 10 - k;
    if (face.compound && val === 10 && !isX) val = 9;      // salle à poulies : seul le 10 intérieur compte 10
    return { val, isX, isXX, miss: false };
  };
  CT.arrowNorm = face => face.arrowMm / (10 * face.diamCm);

  // Détaille un point d'une photo (calibré) → {u,v,s,x,m}
  CT.evalPoint = function(p, A, face){
    if (p.miss && p.x == null) return { s: 0, x: 0, m: 1 };
    if (!A) return null;
    // Plusieurs spots : la flèche compte dans le spot le plus proche
    let u, v, k = 0;
    (A.centers || [{ cx: A.cx, cy: A.cy }]).forEach((c, i) => {
      const r = CT.toUV(Object.assign({}, A, c), p.x, p.y);
      if (u == null || Math.hypot(r.u, r.v) < Math.hypot(u, v)){ u = r.u; v = r.v; k = i; }
    });
    const sc = CT.scoreFromRadius(Math.hypot(u, v), face, CT.arrowNorm(face));
    let s = sc.val, x = sc.isXX ? 2 : sc.isX ? 1 : 0, m = sc.miss ? 1 : 0;
    if (p.ov != null){
      if (p.ov === 'XX'){ s = 10; x = 2; m = 0; }
      else if (p.ov === 'X'){ s = 10; x = 1; m = 0; }
      else { s = +p.ov; x = 0; m = s === 0 ? 1 : 0; }
    }
    const out = { u: +u.toFixed(4), v: +v.toFixed(4), s, x, m };
    if (A.centers && A.centers.length > 1) out.k = k;
    return out;
  };
  CT.recomputePhoto = function(photo, face){
    const A = CT.photoAffine(photo);
    const shots = [];
    (photo.points || []).forEach(p => { const e = CT.evalPoint(p, A, face); if (e) shots.push(e); });
    photo.shots = shots;
    return shots;
  };
  CT.recomputeSession = function(sess){ (sess.photos || []).forEach(ph => CT.recomputePhoto(ph, sess.face)); };

  CT.sessionShots = function(sess){
    const out = [];
    (sess.photos || []).forEach((ph, i) => (ph.shots || []).forEach(sh => out.push(Object.assign({ p: i }, sh))));
    (sess.manual || []).forEach((v, i) => v.a.forEach(a => out.push({ s: a.s, x: a.x || 0, m: a.s === 0 ? 1 : 0, man: i + 1 })));
    return out;
  };
  CT.shotLabel = sh => sh.x === 2 ? '10++' : sh.x ? '10+' : (sh.s === 0 ? 'M' : String(sh.s));

  /* ---------- Statistiques ---------- */
  CT.stats = function(face, shots){
    const R = face.diamCm / 2;
    const n = shots.length;
    const total = shots.reduce((a, s) => a + s.s, 0);
    const out = {
      n, total, R, avg: n ? total / n : null,
      X: shots.filter(s => s.x).length,
      XX: shots.filter(s => s.x === 2).length,
      tens: shots.filter(s => s.s === 10).length,
      miss: shots.filter(s => s.s === 0).length
    };
    const P = shots.filter(s => s.u != null);
    out.np = P.length;
    if (!P.length) return out;
    const mu = { u: P.reduce((a, s) => a + s.u, 0) / P.length, v: P.reduce((a, s) => a + s.v, 0) / P.length };
    out.mu = mu;
    out.dxCm = mu.u * R;            // + = à droite
    out.dyCm = -mu.v * R;           // + = en haut
    out.meanRadCm = P.reduce((a, s) => a + Math.hypot(s.u - mu.u, s.v - mu.v), 0) / P.length * R;
    if (P.length >= 2){
      let sxx = 0, syy = 0, sxy = 0;
      P.forEach(s => { const du = s.u - mu.u, dv = s.v - mu.v; sxx += du * du; syy += dv * dv; sxy += du * dv; });
      const k = P.length - 1; sxx /= k; syy /= k; sxy /= k;
      out.sdxCm = Math.sqrt(sxx) * R; out.sdyCm = Math.sqrt(syy) * R;
      let es = 0;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) es = Math.max(es, Math.hypot(P[i].u - P[j].u, P[i].v - P[j].v));
      out.spreadCm = es * R;
      if (P.length >= 5){
        const tr = (sxx + syy) / 2, df = Math.sqrt(Math.pow((sxx - syy) / 2, 2) + sxy * sxy);
        const l1 = tr + df, l2 = Math.max(tr - df, 0), kk = 2.4477;     // 95 % : sqrt(chi2(0.95, 2))
        out.ellipse = { cx: mu.u, cy: mu.v, rx: kk * Math.sqrt(l1), ry: kk * Math.sqrt(l2), ang: 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI };
      }
    }
    return out;
  };

  /* ---------- Rendu du nuage de points ---------- */
  const RING = { gold: '#ffdd0e', red: '#e51a22', blue: '#00b1eb', black: '#1c1c20', white: '#f4f4f1' };
  const ringColor = v => v >= 9 ? RING.gold : v >= 7 ? RING.red : v >= 5 ? RING.blue : v >= 3 ? RING.black : RING.white;
  CT.PHOTO_COLORS = ['#ff3dbb', '#22c55e', '#a855f7', '#14b8a6', '#fb923c', '#ffffff'];

  CT.scatter = function(face, shots, opts){
    opts = opts || {};
    const n = face.zones, w = 1 / n, mini = !!opts.mini;
    const st = CT.stats(face, shots);
    let cx = 0, cy = 0, half = mini ? 1.06 : 1.12;
    if (opts.zoom && st.mu && !mini){
      const P = shots.filter(s => s.u != null);
      const maxd = Math.max(...P.map(p => Math.hypot(p.u - st.mu.u, p.v - st.mu.v)));
      const hz = Math.max(0.22, maxd * 1.4 + 0.05);
      if (hz < 0.95){ cx = st.mu.u; cy = st.mu.v; half = hz; }
    }
    const size = half * 2;
    const svg = S('svg', { viewBox: [cx - half, cy - half, size, size].join(' '), class: 'plot', role: 'img',
      'aria-label': mini ? 'Aperçu du nuage de points' : 'Nuage de points de la séance' });
    // anneaux
    for (let k = n - 1; k >= 0; k--){
      const val = 10 - k, col = ringColor(val);
      svg.append(S('circle', { cx: 0, cy: 0, r: (k + 1) * w, fill: col,
        stroke: (val <= 4 && val >= 3) ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.42)', 'stroke-width': size * 0.0035 }));
    }
    // 10 intérieur (X)
    svg.append(S('circle', { cx: 0, cy: 0, r: w / 2, fill: 'none', stroke: 'rgba(0,0,0,.5)', 'stroke-width': size * 0.0035, 'stroke-dasharray': (size * 0.01) + ' ' + (size * 0.008) }));
    // 10++ (croix)
    svg.append(S('circle', { cx: 0, cy: 0, r: w / 4, fill: 'none', stroke: 'rgba(0,0,0,.45)', 'stroke-width': size * 0.0025 }));
    // axes
    const ax = size * 0.0028;
    svg.append(S('path', { d: `M${-1.2} 0H1.2M0 ${-1.2}V1.2`, stroke: 'rgba(0,0,0,.28)', 'stroke-width': ax, fill: 'none' }));
    // chiffres des anneaux
    if (!mini && w * 340 / size >= 14){
      const fs = size * 0.045;
      for (let k = 1; k < n; k++){
        const val = 10 - k, y = -(k + 0.5) * w;
        if (y < cy - half || y > cy + half) continue;
        svg.append(S('text', { x: 0, y: y + fs * 0.35, 'text-anchor': 'middle', 'font-size': fs, 'font-family': 'Barlow Condensed,sans-serif', 'font-weight': 700,
          fill: val <= 4 && val >= 3 ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.6)', text: val }));
      }
    }
    // ellipse 95 %
    if (opts.ellipse && st.ellipse && !mini){
      const e = st.ellipse, tr = `rotate(${e.ang} ${e.cx} ${e.cy})`;
      [['#000', size * 0.011, .8], ['#fff', size * 0.005, 1]].forEach(([c, wd, op]) =>
        svg.append(S('ellipse', { cx: e.cx, cy: e.cy, rx: e.rx, ry: e.ry, transform: tr, fill: 'none', stroke: c, 'stroke-width': wd, 'stroke-opacity': op, 'stroke-dasharray': (size * 0.02) + ' ' + (size * 0.014) })));
    }
    // flèches
    const dr = size * (mini ? 0.05 : 0.03);
    shots.filter(s => s.u != null).forEach(s => {
      const fill = opts.byPhoto ? CT.PHOTO_COLORS[s.p % CT.PHOTO_COLORS.length] : '#ffffff';
      svg.append(S('circle', { cx: s.u, cy: s.v, r: dr, fill, stroke: '#101418', 'stroke-width': dr * 0.42 }));
      if (!mini) svg.append(S('circle', { cx: s.u, cy: s.v, r: dr * 0.22, fill: '#101418' }));
    });
    // centre du groupe
    if (st.mu && !mini && st.np >= 2){
      const c = size * 0.045, m = st.mu;
      const d = `M${m.u - c} ${m.v}H${m.u + c}M${m.u} ${m.v - c}V${m.v + c}`;
      svg.append(S('path', { d, stroke: '#000', 'stroke-width': size * 0.016, 'stroke-linecap': 'round' }));
      svg.append(S('path', { d, stroke: '#ffe14d', 'stroke-width': size * 0.008, 'stroke-linecap': 'round' }));
    }
    // échelle
    if (!mini){
      const R = face.diamCm / 2, nice = [1, 2, 5, 10, 20, 50];
      let len = nice[0];
      nice.forEach(c => { if (c / R <= size * 0.3) len = c; });
      const L = len / R, x0 = cx - half + size * 0.04, y0 = cy + half - size * 0.05;
      const d = `M${x0} ${y0}H${x0 + L}M${x0} ${y0 - size * 0.012}V${y0 + size * 0.012}M${x0 + L} ${y0 - size * 0.012}V${y0 + size * 0.012}`;
      svg.append(S('rect', { x: x0 - size * 0.015, y: y0 - size * 0.042, width: L + size * 0.1, height: size * 0.07, rx: size * 0.01, fill: 'rgba(255,255,255,.78)' }));
      svg.append(S('path', { d, stroke: '#111', 'stroke-width': size * 0.006, fill: 'none' }));
      svg.append(S('text', { x: x0 + L + size * 0.012, y: y0 + size * 0.014, 'font-size': size * 0.04, 'font-family': 'Barlow,sans-serif', 'font-weight': 600, fill: '#111', text: len + ' cm' }));
    }
    return svg;
  };

  CT.sparkline = function(vals, w, h){
    w = w || 150; h = h || 56;
    const svg = S('svg', { viewBox: `0 0 ${w} ${h}`, class: 'spark', role: 'img', 'aria-label': 'Évolution de la moyenne par flèche' });
    if (vals.length < 2){
      svg.append(S('line', { x1: 6, x2: w - 6, y1: h / 2, y2: h / 2, stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
      return svg;
    }
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const span = Math.max(hi - lo, 1), pad = 7;
    const X = i => pad + i * (w - 2 * pad) / (vals.length - 1);
    const Y = v => h - pad - (v - lo) / span * (h - 2 * pad);
    svg.append(S('polyline', { points: vals.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    const last = vals.length - 1;
    svg.append(S('circle', { cx: X(last), cy: Y(vals[last]), r: 4.5, fill: 'var(--accent)', stroke: 'var(--surface)', 'stroke-width': 2 }));
    return svg;
  };

  /* ---------- Lecture du groupe en français ---------- */
  CT.readGroup = function(st){
    if (!st.mu || st.np < 3) return null;
    const side = (v, neg, pos) => Math.abs(v) < 0.25 ? null : (v < 0 ? neg : pos);
    const h = side(st.dxCm, 'à gauche', 'à droite'), v = side(st.dyCm, 'en bas', 'en haut');
    const parts = [];
    if (h) parts.push(CT.num(Math.abs(st.dxCm), 1) + ' cm ' + h);
    if (v) parts.push(CT.num(Math.abs(st.dyCm), 1) + ' cm ' + v);
    if (!parts.length) return 'Votre groupe est centré sur le 10 : rien à corriger.';
    return 'Votre groupe est décalé de ' + parts.join(' et ') + ' par rapport au centre. Avec un viseur, on le déplace dans le sens du groupe (groupe à gauche : viseur à gauche). Sans viseur, corrigez votre point de visée ou le réglage du berger.';
  };

  /* ---------- Export CSV ---------- */
  CT.csvForSessions = function(list){
    const esc = v => { v = v == null ? '' : String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const rows = [['seance', 'date', 'photo', 'fleche', 'points', 'niveau', 'spot', 'x_cm', 'y_cm']];
    list.forEach(se => {
      const R = se.face.diamCm / 2;
      (se.photos || []).forEach((ph, pi) => (ph.shots || []).forEach((sh, i) => rows.push([
        se.name, se.date, ph.label || ('Photo ' + (pi + 1)), i + 1, sh.s, sh.x === 2 ? '10++' : sh.x ? '10+' : '', sh.k != null ? sh.k + 1 : '',
        sh.u != null ? (sh.u * R).toFixed(2).replace('.', ',') : '', sh.v != null ? (-sh.v * R).toFixed(2).replace('.', ',') : ''
      ])));
      (se.manual || []).forEach((v, vi) => v.a.forEach((a, i) => rows.push([se.name, se.date, 'Volée ' + (vi + 1) + ' (saisie à la main)', i + 1, a.s,
        a.x === 2 ? '10++' : a.x ? '10+' : '', '', '', ''])));
    });
    return rows.map(r => r.map(esc).join(';')).join('\n');
  };
})();
