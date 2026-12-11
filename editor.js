/* Éditeur de photo : calage de la cible (4 repères) puis pointage des flèches, avec loupe */
(function(){
  const CT = window.CT, h = CT.h, S = CT.store;
  const g = id => document.getElementById(id);
  const el = {
    root: g('editor'), stage: g('edStage'), cv: g('edCanvas'), loupe: g('edLoupe'), hint: g('edHint'), title: g('edTitle'),
    chips: g('edChips'), sel: g('edSel'), cal: g('edModeCal'), arr: g('edModeArr'), undo: g('edUndo'), miss: g('edMiss'),
    recal: g('edRecal'), close: g('edClose'), grid: g('edGrid'), zin: g('edZin'), zout: g('edZout'), fit: g('edFit')
  };
  const ctx = el.cv.getContext('2d'), lctx = el.loupe.getContext('2d');
  const DIRS = ['en haut', 'à droite', 'en bas', 'à gauche'], LET = ['H', 'D', 'B', 'G'];
  const K = () => Math.min(window.devicePixelRatio || 1, 2.5);
  let st = null;
  const ptrs = new Map();
  let gest = null, pending = false;

  const sess = () => S.get(st.sessId);
  const ph = () => { const s = sess(); return s && s.photos.find(p => p.id === st.photoId); };

  /* ---------- Ouverture / fermeture ---------- */
  async function open(sessId, photoId, o){
    o = o || {};
    const s = S.get(sessId); if (!s) return;
    const p = s.photos.find(x => x.id === photoId); if (!p) return;
    let src = o.source || null;
    if (!src){
      const url = await CT.img.url(p);
      if (!url){ CT.toast('Photo introuvable sur cet appareil'); return; }
      src = new Image();
      try { src.src = url; await src.decode(); } catch (e) { CT.toast('Impossible de lire cette photo'); return; }
    }
    S.editingId = sessId;
    st = { sessId, photoId, img: src, w: p.imgW || src.naturalWidth || src.width, h: p.imgH || src.naturalHeight || src.height,
      V: { s: 1, tx: 0, ty: 0 }, mode: 'cal', sel: null, showRings: true, undo: [], onClose: o.onClose, fitMode: 'full', W: 0, H: 0 };
    document.body.style.overflow = 'hidden';
    el.root.hidden = false;
    resize();
    // Calage automatique à la première ouverture de la photo
    let auto = false;
    if (!p.calib.length && CT.autoCalib){
      const r = CT.autoCalib(src, st.w, st.h, s.face);
      if (r){ p.calib = r.calib; p.spotC = r.spotC; CT.recomputePhoto(p, s.face); pending = true; persistSoon(); auto = true; }
    }
    const A = CT.affine(p.calib);
    st.mode = A && calDone(p) ? 'arr' : 'cal';
    if (A) fitTarget(); else fitFull();
    el.grid.setAttribute('aria-pressed', 'true');
    updateUI(); redraw();
    if (auto) CT.toast('Cible calée automatiquement : vérifiez que les anneaux tombent juste (sinon « Recaler »), puis touchez vos flèches');
    else if (!p.calib.length && CT.autoCalib) CT.toast('Cible non reconnue automatiquement : placez les repères à la main');
  }
  function close(){
    if (!st) return;
    doPersist();
    const cb = st.onClose;
    S.editingId = null; st = null; gest = null; ptrs.clear();
    el.root.hidden = true; el.loupe.hidden = true;
    document.body.style.overflow = '';
    if (cb) cb();
  }
  function doPersist(){
    if (!pending || !st) return;
    pending = false;
    const s = sess(); if (s) S.persist(s);
  }
  const persistSoon = CT.debounce(doPersist, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden && st) doPersist(); });

  /* ---------- Vue ---------- */
  function resize(){
    if (!st) return;
    const r = el.stage.getBoundingClientRect();
    st.W = r.width; st.H = r.height;
    const k = K();
    el.cv.width = Math.max(1, Math.round(r.width * k)); el.cv.height = Math.max(1, Math.round(r.height * k));
  }
  function minMax(){ const f = Math.min(st.W / st.w, st.H / st.h); return [f * 0.6, Math.max(f * 14, 3)]; }
  function setView(s, tx, ty){
    const [lo, hi] = minMax();
    st.V.s = Math.min(hi, Math.max(lo, s)); st.V.tx = tx; st.V.ty = ty;
  }
  function fitBox(x0, y0, x1, y1, pad){
    const bw = (x1 - x0) * (1 + pad), bh = (y1 - y0) * (1 + pad);
    const s = Math.min(st.W / bw, st.H / bh), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    setView(s, st.W / 2 - cx * s, st.H / 2 - cy * s);
  }
  function fitFull(){ fitBox(0, 0, st.w, st.h, 0.04); st.fitMode = 'full'; }
  function fitTarget(){
    const c0 = ph().calib;
    if (c0.length < 4) return fitFull();
    const A = CT.affine(c0), r = A ? Math.max(Math.hypot(A.ax, A.ay), Math.hypot(A.bx, A.by)) : 0;
    const c = c0.concat((ph().spotC || []).flatMap(q => [{ x: q.x - r, y: q.y - r }, { x: q.x + r, y: q.y + r }]));
    const xs = c.map(q => q.x), ys = c.map(q => q.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 * 1.18;
    fitBox(cx - half, cy - half, cx + half, cy + half, 0);
    st.fitMode = 'target';
  }
  function zoomAt(f, px, py){
    const V = st.V, ix = (px - V.tx) / V.s, iy = (py - V.ty) / V.s;
    setView(V.s * f, 0, 0);
    V.tx = px - ix * V.s; V.ty = py - iy * V.s;
    redraw();
  }
  const toImg = p => ({ x: (p.x - st.V.tx) / st.V.s, y: (p.y - st.V.ty) / st.V.s });
  const toScr = (x, y, V) => ({ x: x * V.s + V.tx, y: y * V.s + V.ty });

  /* ---------- Dessin ---------- */
  function markerColor(sh){
    if (sh.m) return '#ff9bd0';
    return sh.s >= 9 ? '#ffd23f' : sh.s >= 7 ? '#ff5448' : sh.s >= 5 ? '#4aa3ff' : '#ffffff';
  }
  function ringsPath(c, A, V, r){
    c.beginPath();
    for (let i = 0; i <= 90; i++){
      const t = i / 90 * Math.PI * 2, q = CT.fromUV(A, r * Math.cos(t), r * Math.sin(t)), p = toScr(q.x, q.y, V);
      i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
    }
    c.closePath();
  }
  function draw(c, V, W, H, k, loupe){
    const p = ph(), s = sess(); if (!p || !s) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0a0f16'; c.fillRect(0, 0, W * k, H * k);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.setTransform(k * V.s, 0, 0, k * V.s, k * V.tx, k * V.ty);
    c.drawImage(st.img, 0, 0, st.w, st.h);
    c.setTransform(k, 0, 0, k, 0, 0);
    const A = CT.photoAffine(p), n = s.face.zones;
    if (A && st.showRings){
      c.lineJoin = 'round';
      A.centers.forEach(cc => {
        const Ai = Object.assign({}, A, cc);
        for (let i = 1; i <= n; i++){
          ringsPath(c, Ai, V, i / n);
          c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = i === n ? 4.2 : 3; c.stroke();
          c.strokeStyle = i === n ? 'rgba(255,214,64,.98)' : 'rgba(255,255,255,.82)'; c.lineWidth = i === n ? 2 : 1.1; c.stroke();
        }
        ringsPath(c, Ai, V, 0.5 / n);
        c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.1; c.stroke(); c.setLineDash([]);
      });
    }
    if (loupe){
      const cx = W / 2, cy = H / 2;
      c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 3.2; cross(c, cx, cy, 7, 26);
      c.strokeStyle = '#fff'; c.lineWidth = 1.4; cross(c, cx, cy, 7, 26);
      return;
    }
    // repères de calage
    const small = st.mode === 'arr';
    const role = p.calib.length === 4 ? CT.calibOrder(p.calib) : null;
    p.calib.forEach((q, i) => {
      const o = toScr(q.x, q.y, V);
      c.beginPath(); c.arc(o.x, o.y, small ? 7 : 11, 0, 7);
      c.fillStyle = small ? 'rgba(255,214,64,.55)' : 'rgba(255,214,64,.9)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#000'; c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke();
      if (!small){
        c.fillStyle = '#000'; c.font = '700 11px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(LET[role ? role.indexOf(i) : i], o.x, o.y + 0.5);
      }
    });
    // centres des autres spots (trispot, Vegas)
    (p.spotC || []).forEach((q, i) => {
      const o = toScr(q.x, q.y, V);
      c.beginPath(); c.arc(o.x, o.y, small ? 7 : 11, 0, 7);
      c.fillStyle = small ? 'rgba(0,177,235,.5)' : 'rgba(0,177,235,.9)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#000'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke();
      if (!small){ c.fillStyle = '#000'; c.font = '700 11px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 2), o.x, o.y + 0.5); }
    });
    // flèches
    p.points.forEach((q, i) => {
      if (q.x == null) return;
      const e = CT.evalPoint(q, A, s.face), o = toScr(q.x, q.y, V), sel = st.sel === i;
      const col = e ? markerColor(e) : '#ffffff';
      if (sel){
        c.beginPath(); c.arc(o.x, o.y, 17, 0, 7); c.setLineDash([5, 4]);
        c.strokeStyle = '#000'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]);
      }
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 4.4; cross(c, o.x, o.y, 4, 12);
      c.strokeStyle = col; c.lineWidth = 2.2; cross(c, o.x, o.y, 4, 12);
      c.beginPath(); c.arc(o.x, o.y, 1.7, 0, 7); c.fillStyle = col; c.fill();
      if (e){
        const t = (e.m ? 'M' : CT.shotLabel(e)) + (q.ov != null ? '✎' : '');
        c.font = '700 12px Barlow, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        const tw = c.measureText(t).width + 10, bx = o.x + 11, by = o.y - 25;
        c.fillStyle = 'rgba(8,12,18,.82)'; roundRect(c, bx, by, tw, 18, 9); c.fill();
        c.fillStyle = '#fff'; c.fillText(t, bx + 5, by + 9.5);
      }
    });
  }
  function cross(c, x, y, r0, r1){
    c.beginPath();
    c.moveTo(x - r1, y); c.lineTo(x - r0, y); c.moveTo(x + r0, y); c.lineTo(x + r1, y);
    c.moveTo(x, y - r1); c.lineTo(x, y - r0); c.moveTo(x, y + r0); c.lineTo(x, y + r1);
    c.stroke();
  }
  function roundRect(c, x, y, w, hh, r){
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r);
    c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  let raf = 0;
  function redraw(){
    if (!st || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; if (st) draw(ctx, st.V, st.W, st.H, K(), false); });
  }
  function drawLoupe(ip, scrX){
    const sz = 120, k = K();
    if (el.loupe.width !== sz * k){ el.loupe.width = sz * k; el.loupe.height = sz * k; }
    const LS = st.V.s * 3;
    draw(lctx, { s: LS, tx: sz / 2 - ip.x * LS, ty: sz / 2 - ip.y * LS }, sz, sz, k, true);
    el.loupe.hidden = false;
    const right = scrX < st.W / 2;
    el.loupe.style.left = right ? 'auto' : '8px'; el.loupe.style.right = right ? '8px' : 'auto';
  }

  /* ---------- Données ---------- */
  function snapshot(){ const p = ph(); return JSON.stringify({ c: p.calib, p: p.points, k: p.spotC || [] }); }
  const needSpots = () => CT.faceSpots(sess().face) - 1;
  function calDone(p){ p = p || ph(); return p.calib.length === 4 && !!CT.affine(p.calib) && (p.spotC || []).length >= CT.faceSpots(sess() ? sess().face : null) - 1; }
  function pushUndo(){ st.undo.push(snapshot()); if (st.undo.length > 60) st.undo.shift(); }
  function commit(){
    const p = ph(); CT.recomputePhoto(p, sess().face);
    pending = true; persistSoon(); updateUI(); redraw();
  }
  function undo(){
    if (!st.undo.length) return;
    const o = JSON.parse(st.undo.pop()), p = ph();
    p.calib = o.c; p.points = o.p; p.spotC = o.k || []; st.sel = null;
    if (!calDone(p)) st.mode = 'cal';
    commit();
  }

  /* ---------- Interface ---------- */
  function pointLabel(q, A){
    const e = CT.evalPoint(q, A, sess().face);
    if (!e) return '?';
    return e.m ? 'M' : CT.shotLabel(e);
  }
  function updateUI(){
    const p = ph(), s = sess(); if (!p) return;
    const A = CT.photoAffine(p), calOk = calDone(p) && A;
    const sh = p.shots || [], tot = sh.reduce((a, x) => a + x.s, 0);
    el.title.textContent = (p.label || 'Photo') + ' · ' + sh.length + ' fl. · ' + tot + ' pts';
    el.cal.setAttribute('aria-selected', st.mode === 'cal'); el.arr.setAttribute('aria-selected', st.mode === 'arr');
    el.arr.style.opacity = calOk ? 1 : .5;
    if (st.mode === 'cal'){
      const nS = needSpots(), tot = 4 + nS, done = p.calib.length + (p.calib.length === 4 ? (p.spotC || []).length : 0);
      el.hint.textContent = p.calib.length < 4
        ? 'Repère ' + (p.calib.length + 1) + '/' + tot + ' : bord extérieur ' + (nS ? 'd’un spot' : 'de la cible') + ' (haut, droite, bas, gauche, dans l’ordre voulu)'
        : done < tot ? 'Repère ' + (done + 1) + '/' + tot + ' : centre ' + (done === 4 ? 'd’un autre spot' : 'du dernier spot')
        : 'Glissez les repères pour affiner, puis étape 2';
    } else el.hint.textContent = 'Touchez chaque flèche · pincez pour zoomer';
    CT.clear(el.chips);
    p.points.forEach((q, i) => {
      const lab = pointLabel(q, A) + (q.ov != null ? ' ✎' : '');
      el.chips.append(h('button', { type: 'button', class: 'chip val', 'aria-pressed': st.sel === i ? 'true' : 'false', 'aria-label': 'Flèche ' + (i + 1) + ' : ' + lab, text: lab,
        onclick: () => { st.sel = st.sel === i ? null : i; if (st.sel != null) centerOn(i); updateUI(); redraw(); } }));
    });
    if (!p.points.length) el.chips.append(h('span', { class: 'muted small', text: 'Aucune flèche pour l’instant.' }));
    el.undo.disabled = !st.undo.length;
    el.miss.disabled = st.mode !== 'arr' || !calOk;
    el.recal.hidden = !p.calib.length;
    // flèche sélectionnée
    CT.clear(el.sel);
    if (st.sel != null && p.points[st.sel]){
      const q = p.points[st.sel], lab = pointLabel(q, A);
      el.sel.hidden = false;
      el.sel.append(h('span', { text: 'Flèche ' + (st.sel + 1) + ' : ' + lab + (q.ov != null ? ' (corrigée)' : q.x == null ? ' (manquée)' : '') }),
        h('span', { class: 'btns' },
          q.x != null ? h('button', { type: 'button', class: 'btn ghost small', text: 'Corriger', onclick: () => overrideSheet(st.sel) }) : null,
          h('button', { type: 'button', class: 'btn danger small', text: 'Supprimer', onclick: () => removePoint(st.sel) })));
    } else el.sel.hidden = true;
  }
  function centerOn(i){
    const q = ph().points[i]; if (!q || q.x == null) return;
    const o = toScr(q.x, q.y, st.V);
    if (o.x < 30 || o.x > st.W - 30 || o.y < 30 || o.y > st.H - 30) setView(st.V.s, st.W / 2 - q.x * st.V.s, st.H / 2 - q.y * st.V.s);
  }
  function removePoint(i){
    pushUndo(); ph().points.splice(i, 1); st.sel = null; commit();
  }
  function overrideSheet(i){
    const s = sess(), q = ph().points[i], n = s.face.zones;
    const vals = ['XX', 'X']; for (let v = 10; v >= 11 - n; v--) vals.push(v); vals.push(0);
    const set = ov => { pushUndo(); if (ov == null) delete q.ov; else q.ov = ov; commit(); };
    const grid = h('div', { class: 'vals' });
    let sheet;
    const add = (label, ov) => grid.append(h('button', { type: 'button', class: 'btn soft', text: label, onclick: () => { set(ov); sheet.close(true); } }));
    vals.forEach(v => add(v === 0 ? 'M' : v === 'XX' ? '10++' : v === 'X' ? '10+' : String(v), v));
    grid.append(h('button', { type: 'button', class: 'btn ghost', style: { gridColumn: 'span 4', fontFamily: 'inherit', fontSize: '1rem' }, text: 'Revenir au calcul automatique', onclick: () => { set(null); sheet.close(true); } }));
    sheet = CT.sheet({ title: 'Corriger la flèche ' + (i + 1), body: h('div', null, h('p', { class: 'muted small', text: 'Utile si le tube touche une ligne et que vous jugez autrement que le calcul.' }), grid), buttons: [{ label: 'Fermer', kind: 'ghost' }] });
  }

  /* ---------- Gestes ---------- */
  const xy = e => { const r = el.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function hitTest(p){
    const ph0 = ph(), V = st.V; let best = null, bd = 1e9;
    ph0.points.forEach((q, i) => {
      if (q.x == null) return;
      const o = toScr(q.x, q.y, V), d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < 19 && d < bd){ bd = d; best = { kind: 'pt', i }; }
    });
    if (best) return best;
    ph0.calib.forEach((q, i) => {
      const o = toScr(q.x, q.y, V), d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < (st.mode === 'cal' ? 26 : 16) && d < bd){ bd = d; best = { kind: 'cal', i }; }
    });
    if (st.mode === 'cal') (ph0.spotC || []).forEach((q, i) => {   // au centre d'un spot : en étape 2, on pointe une flèche
      const o = toScr(q.x, q.y, V), d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < 26 && d < bd){ bd = d; best = { kind: 'spot', i }; }
    });
    return best;
  }
  const hitObj = hit => hit.kind === 'pt' ? ph().points[hit.i] : hit.kind === 'spot' ? ph().spotC[hit.i] : ph().calib[hit.i];
  el.cv.addEventListener('pointerdown', e => {
    if (!st) return;
    try { el.cv.setPointerCapture(e.pointerId); } catch (x) {}
    const p = xy(e); ptrs.set(e.pointerId, p);
    if (ptrs.size === 2){
      const [a, b] = [...ptrs.values()];
      gest = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, c0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, V0: { ...st.V } };
      el.loupe.hidden = true; return;
    }
    if (ptrs.size > 2) return;
    const hit = hitTest(p);
    if (hit){
      const q = hitObj(hit), ip = toImg(p);
      pushUndo();
      gest = { type: 'drag', hit, off: { x: q.x - ip.x, y: q.y - ip.y }, moved: false, sx: p.x, sy: p.y };
      if (hit.kind === 'pt'){ st.sel = hit.i; updateUI(); }
      drawLoupe({ x: q.x, y: q.y }, p.x); redraw();
    } else gest = { type: 'tap', sx: p.x, sy: p.y, V0: { ...st.V }, moved: false };
  });
  el.cv.addEventListener('pointermove', e => {
    if (!st || !ptrs.has(e.pointerId)) return;
    const p = xy(e); ptrs.set(e.pointerId, p);
    if (!gest) return;
    if (gest.type === 'pinch' && ptrs.size >= 2){
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const V0 = gest.V0, ix = (gest.c0.x - V0.tx) / V0.s, iy = (gest.c0.y - V0.ty) / V0.s;
      setView(V0.s * d / gest.d0, 0, 0);
      st.V.tx = c.x - ix * st.V.s; st.V.ty = c.y - iy * st.V.s;
      redraw(); return;
    }
    if (gest.type === 'drag'){
      if (Math.hypot(p.x - gest.sx, p.y - gest.sy) > 3) gest.moved = true;
      const ip = toImg(p), q = hitObj(gest.hit);
      q.x = Math.min(st.w, Math.max(0, ip.x + gest.off.x)); q.y = Math.min(st.h, Math.max(0, ip.y + gest.off.y));
      if (gest.hit.kind === 'pt' && q.miss) delete q.miss;
      CT.recomputePhoto(ph(), sess().face);
      drawLoupe({ x: q.x, y: q.y }, p.x); redraw(); return;
    }
    if (gest.type === 'tap'){
      if (!gest.moved && Math.hypot(p.x - gest.sx, p.y - gest.sy) > 8) gest.moved = true;
      if (gest.moved){ st.V.tx = gest.V0.tx + (p.x - gest.sx); st.V.ty = gest.V0.ty + (p.y - gest.sy); redraw(); }
    }
  });
  function endPointer(e, cancelled){
    if (!st) return;
    const p = ptrs.get(e.pointerId) || xy(e);
    ptrs.delete(e.pointerId);
    if (!gest) return;
    const gg = gest;
    if (gg.type === 'pinch'){ if (ptrs.size < 2){ gest = null; } return; }
    gest = null; el.loupe.hidden = true;
    if (gg.type === 'drag'){
      if (!gg.moved){ st.undo.pop(); updateUI(); redraw(); return; }      // simple appui : rien n'a changé
      commit(); return;
    }
    if (gg.type === 'tap' && !gg.moved && !cancelled) handleTap(p);
  }
  el.cv.addEventListener('pointerup', e => endPointer(e, false));
  el.cv.addEventListener('pointercancel', e => endPointer(e, true));
  el.cv.addEventListener('wheel', e => {
    if (!st) return; e.preventDefault();
    const p = xy(e); zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
  }, { passive: false });

  function handleTap(p){
    const ip = toImg(p), pt = ph();
    if (ip.x < 0 || ip.y < 0 || ip.x > st.w || ip.y > st.h) return;
    const ready = () => { st.mode = 'arr'; fitTarget(); CT.toast((needSpots() ? 'Trispot calé' : 'Cible calée') + ' — touchez maintenant chaque flèche'); };
    if (pt.calib.length < 4){
      pushUndo(); pt.calib.push({ x: ip.x, y: ip.y });
      if (pt.calib.length === 4){
        if (!CT.affine(pt.calib)){ CT.toast('Les 4 repères sont alignés : recalez la cible'); }
        else if (needSpots()){ fitFull(); CT.toast('Spot calé — touchez le centre des deux autres spots'); }
        else ready();
      }
      commit(); return;
    }
    if (!calDone(pt) && CT.affine(pt.calib)){
      pushUndo(); (pt.spotC = pt.spotC || []).push({ x: ip.x, y: ip.y });
      if (calDone(pt)) ready();
      commit(); return;
    }
    if (st.mode === 'arr'){
      pushUndo(); pt.points.push({ x: ip.x, y: ip.y }); st.sel = pt.points.length - 1; commit(); return;
    }
    if (st.sel != null){ st.sel = null; updateUI(); redraw(); }
  }

  /* ---------- Boutons ---------- */
  el.close.onclick = close;
  el.undo.onclick = undo;
  el.grid.onclick = () => { st.showRings = !st.showRings; el.grid.setAttribute('aria-pressed', st.showRings); redraw(); };
  el.zin.onclick = () => zoomAt(1.5, st.W / 2, st.H / 2);
  el.zout.onclick = () => zoomAt(1 / 1.5, st.W / 2, st.H / 2);
  el.fit.onclick = () => { if (st.fitMode === 'full' && calDone()) fitTarget(); else fitFull(); redraw(); };
  el.cal.onclick = () => { st.mode = 'cal'; updateUI(); redraw(); };
  el.arr.onclick = () => {
    const p = ph();
    if (!calDone(p)){ CT.toast(p.calib.length < 4 || !CT.affine(p.calib) ? 'Placez d’abord les 4 repères de la cible' : 'Touchez d’abord le centre des autres spots'); return; }
    st.mode = 'arr'; if (st.fitMode === 'full') fitTarget(); updateUI(); redraw();
  };
  el.miss.onclick = () => { pushUndo(); ph().points.push({ miss: 1 }); st.sel = ph().points.length - 1; commit(); };
  el.recal.onclick = async () => {
    if (!(await CT.confirm('Recaler la cible ?', 'Les repères seront effacés. Vos flèches restent en place et seront recomptées après le nouveau calage.', 'Recaler'))) return;
    pushUndo(); ph().calib = []; ph().spotC = []; st.mode = 'cal'; st.sel = null; fitFull(); commit();
  };
  window.addEventListener('resize', () => { if (st){ resize(); redraw(); } });
  if (window.ResizeObserver) new ResizeObserver(() => { if (st){ resize(); redraw(); } }).observe(el.stage);

  CT.editor = { open, close, isOpen: () => !!st, debug: () => st && ({ V: { ...st.V }, W: st.W, H: st.H, w: st.w, h: st.h, mode: st.mode }) };
})();
