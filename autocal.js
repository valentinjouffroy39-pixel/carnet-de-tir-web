/* Calage automatique : repère les anneaux jaune, rouge et bleu du blason sur la photo
   et en déduit les 4 repères (et le centre des autres spots pour un trispot). */
(function(){
  const CT = window.CT;

  // Teinte (degrés), saturation et luminosité (0-255) d'un pixel
  function hsv(r, g, b){
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let hh = 0;
    if (d){
      if (mx === r) hh = ((g - b) / d) % 6; else if (mx === g) hh = (b - r) / d + 2; else hh = (r - g) / d + 4;
      hh *= 60; if (hh < 0) hh += 360;
    }
    return [hh, mx ? d / mx * 255 : 0, mx];
  }

  // Moments d'un polygone étoilé (centre + points du bord) → ellipse { cx, cy, a, b, e1, e2 }
  function ellipseFromPolygon(c, pts){
    let A = 0, Sx = 0, Sy = 0, Sxx = 0, Syy = 0, Sxy = 0;
    for (let i = 0; i < pts.length; i++){
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const x0 = c[0], y0 = c[1], x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1];
      const a = ((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2;
      A += a; Sx += a * (x0 + x1 + x2) / 3; Sy += a * (y0 + y1 + y2) / 3;
      Sxx += a / 6 * (x0 * x0 + x1 * x1 + x2 * x2 + x0 * x1 + x1 * x2 + x2 * x0);
      Syy += a / 6 * (y0 * y0 + y1 * y1 + y2 * y2 + y0 * y1 + y1 * y2 + y2 * y0);
      Sxy += a / 12 * (2 * x0 * y0 + 2 * x1 * y1 + 2 * x2 * y2 + x0 * y1 + x1 * y0 + x0 * y2 + x2 * y0 + x1 * y2 + x2 * y1);
    }
    if (Math.abs(A) < 1) return null;
    const cx = Sx / A, cy = Sy / A;
    const vxx = Sxx / A - cx * cx, vyy = Syy / A - cy * cy, vxy = Sxy / A - cx * cy;
    const tr = vxx + vyy, det = vxx * vyy - vxy * vxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const l1 = tr / 2 + disc, l2 = tr / 2 - disc;
    if (l2 <= 0) return null;
    let e1 = Math.abs(vxy) > 1e-9 ? [l1 - vyy, vxy] : (vxx >= vyy ? [1, 0] : [0, 1]);
    const n = Math.hypot(e1[0], e1[1]); e1 = [e1[0] / n, e1[1] / n];
    return { cx, cy, a: 2 * Math.sqrt(l1), b: 2 * Math.sqrt(l2), e1, e2: [-e1[1], e1[0]] };
  }
  // rayon normalisé d'un point dans une ellipse (1 = sur le bord)
  const rho = (E, x, y) => { const dx = x - E.cx, dy = y - E.cy; return Math.hypot((dx * E.e1[0] + dy * E.e1[1]) / E.a, (dx * E.e2[0] + dy * E.e2[1]) / E.b); };

  CT.autoCalib = function(img, imgW, imgH, face){
    try {
      const MAX = 640, k = Math.min(1, MAX / Math.max(imgW, imgH));
      const W = Math.max(1, Math.round(imgW * k)), H = Math.max(1, Math.round(imgH * k));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx2 = cv.getContext('2d', { willReadFrequently: true });
      cx2.drawImage(img, 0, 0, W, H);
      const px = cx2.getImageData(0, 0, W, H).data;
      // 1 = jaune, 2 = rouge, 3 = bleu
      const cls = new Uint8Array(W * H);
      for (let i = 0, j = 0; i < cls.length; i++, j += 4){
        const [hh, s, v] = hsv(px[j], px[j + 1], px[j + 2]);
        if (hh >= 44 && hh <= 72 && s > 140 && v > 150) cls[i] = 1;
        else if ((hh <= 16 || hh >= 340) && s > 100 && v > 150) cls[i] = 2;
        else if (hh >= 176 && hh <= 224 && s > 70 && v > 150) cls[i] = 3;
      }
      // composantes jaunes
      const lab = new Int32Array(W * H), comps = [];
      const stack = [];
      for (let i = 0; i < cls.length; i++){
        if (cls[i] !== 1 || lab[i]) continue;
        const id = comps.length + 1; let n = 0, sx = 0, sy = 0;
        stack.push(i); lab[i] = id;
        while (stack.length){
          const q = stack.pop(), x = q % W, y = (q / W) | 0; n++; sx += x; sy += y;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
            const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            const r = yy * W + xx; if (cls[r] === 1 && !lab[r]){ lab[r] = id; stack.push(r); }
          }
        }
        if (n >= W * H * 0.0003) comps.push({ n, cx: sx / n, cy: sy / n });
      }
      comps.sort((a, b) => b.n - a.n);
      const at = (x, y) => { x = Math.round(x); y = Math.round(y); return (x < 0 || y < 0 || x >= W || y >= H) ? 0 : cls[y * W + x]; };
      // un vrai centre de blason est entouré de rouge puis de bleu
      const cands = [];
      comps.slice(0, 8).forEach(c => {
        const r0 = Math.sqrt(c.n / Math.PI); let sc = 0;
        for (let t = 0; t < 24; t++){
          const a = t / 24 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          if (at(c.cx + ca * r0 * 1.5, c.cy + sa * r0 * 1.5) === 2) sc++;
          if (at(c.cx + ca * r0 * 2.25, c.cy + sa * r0 * 2.25) === 3) sc++;
        }
        if (sc >= 24) cands.push(Object.assign({ r0, sc }, c));
      });
      if (!cands.length) return null;
      // bord extérieur du bleu, par balayage radial
      function outer(c){
        let E = null;
        const pts = [], gap = Math.max(4, c.r0 * 0.12), lim = c.r0 * 4.2;
        for (let t = 0; t < 120; t++){
          const a = t / 120 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          let last = 0, miss = 0;
          for (let r = 1; r < lim; r += 0.7){
            if (at(c.cx + ca * r, c.cy + sa * r)){ last = r; miss = 0; } else if (++miss > gap / 0.7 && last > c.r0 * 0.8) break;
          }
          pts.push([c.cx + ca * last, c.cy + sa * last]);
        }
        E = ellipseFromPolygon([c.cx, c.cy], pts);
        if (!E) return null;
        // on écarte les rayons faussés (flèche, ombre, trou) puis on recalcule
        const keep = pts.filter(p => { const r = rho(E, p[0], p[1]); return r > 0.93 && r < 1.07; });
        if (keep.length < 60) return null;
        const E2 = ellipseFromPolygon([E.cx, E.cy], keep);
        return E2 && E2.b / E2.a > 0.35 ? E2 : null;
      }
      const spots = face && face.spots === 3 ? 3 : 1;
      cands.sort((a, b) => b.sc - a.sc || b.n - a.n);
      let chosen;
      if (spots === 3){
        const ref = cands[0];
        chosen = [ref].concat(cands.slice(1).filter(c => c.r0 > ref.r0 * 0.75 && c.r0 < ref.r0 * 1.33).slice(0, 2));
        if (chosen.length < 3) return null;
      } else chosen = [cands[0]];
      const E = outer(chosen[0]); if (!E) return null;
      // rayon relatif du bord extérieur du bleu (zone 5 ou 6) par rapport à la dernière zone comptée
      const zones = (face && face.zones) || 10, rb = Math.min(1, 6 / zones);
      const A = E.a / rb, B = E.b / rb;
      // diamètres conjugués : l'axe « droite » reste horizontal sur la photo
      const phi = Math.atan2(-A * E.e1[1], B * E.e2[1]);
      const P = t => [E.cx + A * Math.cos(t) * E.e1[0] + B * Math.sin(t) * E.e2[0], E.cy + A * Math.cos(t) * E.e1[1] + B * Math.sin(t) * E.e2[1]];
      const pts = [P(phi), P(phi + Math.PI / 2), P(phi + Math.PI), P(phi + 3 * Math.PI / 2)];
      const calib = pts.map(p => ({ x: p[0] / k, y: p[1] / k }));
      const spotC = chosen.slice(1).map(c => { const Ei = outer(c); return Ei ? { x: Ei.cx / k, y: Ei.cy / k } : { x: c.cx / k, y: c.cy / k }; });
      if (!CT.affine(calib)) return null;
      return { calib, spotC };
    } catch (e) { return null; }
  };
})();
