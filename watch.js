/* Données de la montre : temps de visée et rythme cardiaque par flèche */
(function(){
  const CT = window.CT, h = CT.h;
  const num = (v, d) => (typeof v === 'number' && isFinite(v)) ? v : d;

  function norm(o){
    if (!o || typeof o !== 'object') return null;
    const shots = (Array.isArray(o.shots) ? o.shots : []).slice(0, 600).map(s => ({
      t: num(s && s.t, 0),
      aim: s && typeof s.aim === 'number' && s.aim >= 0 && s.aim < 120000 ? Math.round(s.aim) : null,
      hr: s && typeof s.hr === 'number' && s.hr >= 30 && s.hr <= 230 ? Math.round(s.hr) : null,
      m: !!(s && (s.manual || s.m))
    })).filter(s => s.t > 0).sort((a, b) => a.t - b.t);
    let hr = (Array.isArray(o.hr) ? o.hr : []).filter(p => Array.isArray(p) && num(p[0], 0) > 0 && p[1] >= 30 && p[1] <= 230).map(p => [Math.round(p[0]), Math.round(p[1])]);
    if (hr.length > 400){ const k = Math.ceil(hr.length / 400); hr = hr.filter((_, i) => i % k === 0); }
    if (!shots.length && !hr.length) return null;
    return { start: num(o.start, shots.length ? shots[0].t : hr[0][0]), end: num(o.end, 0), device: String(o.device || '').slice(0, 60), shots, hr };
  }
  function parse(text){
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error('Ce fichier n’est pas un fichier de la montre.'); }
    if (!o || o.type !== 'carnet-tir-montre') throw new Error('Ce fichier n’est pas un fichier de la montre.');
    const w = norm(o);
    if (!w) throw new Error('Le fichier de la montre ne contient aucune flèche.');
    return w;
  }

  /* ---------- Statistiques ---------- */
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  function stats(w){
    const aims = w.shots.map(s => s.aim).filter(v => v != null);
    const hrs = w.shots.map(s => s.hr).filter(v => v != null);
    const all = w.hr.map(p => p[1]).concat(hrs);
    const out = { n: w.shots.length, aimAvg: avg(aims), aimMin: aims.length ? Math.min(...aims) : null, aimMax: aims.length ? Math.max(...aims) : null,
      hrShot: avg(hrs), hrMax: all.length ? Math.max(...all) : null, hrMin: all.length ? Math.min(...all) : null };
    if (aims.length >= 6){
      const m = avg(aims); out.aimSd = Math.sqrt(avg(aims.map(a => (a - m) * (a - m))));
      const half = Math.floor(aims.length / 2);
      out.aimFirst = avg(aims.slice(0, half)); out.aimLast = avg(aims.slice(-half));
    }
    return out;
  }
  function advice(st){
    const out = [];
    if (st.aimAvg != null){
      if (st.aimAvg > 8000) out.push('Visée longue en moyenne (plus de 8 s) : la fatigue musculaire arrive vite. Essayez de lâcher plus tôt, ou de redescendre et recommencer.');
      else if (st.aimAvg < 2000) out.push('Visée très courte (moins de 2 s) : vérifiez que vous prenez le temps de vous stabiliser avant le lâcher.');
    }
    if (st.aimFirst && st.aimLast && st.aimLast > st.aimFirst * 1.25) out.push('Le temps de visée s’allonge en fin de séance : c’est souvent un signe de fatigue.');
    if (st.aimSd && st.aimAvg && st.aimSd / st.aimAvg > 0.45) out.push('Temps de visée irrégulier : un rythme constant d’une flèche à l’autre aide à grouper.');
    if (!out.length && st.aimAvg != null) out.push('Rythme de visée régulier. Comparez avec vos points pour trouver votre durée idéale.');
    return out;
  }

  /* ---------- Graphique ---------- */
  function chart(w){
    const S = CT.s, W = 340, H = 170, pl = 30, pr = 30, pt = 12, pb = 22;
    const shots = w.shots, n = shots.length;
    const aims = shots.map(s => s.aim == null ? 0 : s.aim / 1000);
    const maxA = Math.max(4, Math.ceil(Math.max(...aims) + 0.5));
    const hrs = shots.map(s => s.hr).filter(v => v != null);
    const hMin = hrs.length ? Math.floor((Math.min(...hrs) - 5) / 10) * 10 : 60, hMax = hrs.length ? Math.ceil((Math.max(...hrs) + 5) / 10) * 10 : 160;
    const bw = (W - pl - pr) / Math.max(n, 1);
    const x = i => pl + bw * (i + 0.5), yA = v => pt + (H - pt - pb) * (1 - v / maxA), yH = v => pt + (H - pt - pb) * (1 - (v - hMin) / Math.max(hMax - hMin, 1));
    const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, class: 'wchart', role: 'img', 'aria-label': 'Temps de visée et rythme cardiaque pour chaque flèche' });
    [0, 0.5, 1].forEach(f => {
      const y = pt + (H - pt - pb) * f;
      svg.append(S('line', { x1: pl, x2: W - pr, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1 }));
      svg.append(S('text', { x: pl - 4, y: y + 4, 'text-anchor': 'end', 'font-size': 10, fill: 'var(--muted)', text: CT.num(maxA * (1 - f), 0) + ' s' }));
      if (hrs.length) svg.append(S('text', { x: W - pr + 4, y: y + 4, 'font-size': 10, fill: 'var(--accent)', text: Math.round(hMax - (hMax - hMin) * f) }));
    });
    shots.forEach((s, i) => {
      if (s.aim == null) return;
      svg.append(S('rect', { x: x(i) - Math.max(1, bw * 0.34), y: yA(s.aim / 1000), width: Math.max(2, bw * 0.68), height: Math.max(0.5, H - pb - yA(s.aim / 1000)), rx: 1.5, fill: 'var(--blue)', opacity: s.m ? 0.45 : 0.85 }));
    });
    const pts = shots.map((s, i) => s.hr == null ? null : [x(i), yH(s.hr)]).filter(Boolean);
    if (pts.length > 1) svg.append(S('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    pts.forEach(p => svg.append(S('circle', { cx: p[0], cy: p[1], r: n > 40 ? 1.6 : 2.6, fill: 'var(--accent)' })));
    const step = n > 30 ? 10 : n > 12 ? 5 : 1;
    shots.forEach((s, i) => { if ((i + 1) % step === 0 || i === 0) svg.append(S('text', { x: x(i), y: H - 6, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--muted)', text: i + 1 })); });
    return svg;
  }

  /* ---------- Carte de la séance ---------- */
  const sec = ms => ms == null ? '–' : CT.num(ms / 1000, 1) + ' s';
  function card(sess, onChange){
    const w = sess.watch;
    const box = h('div', { class: 'card wcard' });
    box.append(h('h3', { text: 'Montre : visée et cœur' }));
    if (!w){
      box.append(h('p', { class: 'muted small', text: CT.isNative ? 'Les séances envoyées par la montre arrivent ici automatiquement. Vous pouvez aussi importer un fichier à la main.' : 'Importez le fichier envoyé par l’application de la montre pour voir votre temps de visée et votre rythme cardiaque à chaque flèche.' }),
        h('button', { type: 'button', class: 'btn soft block', text: 'Importer un fichier de la montre', onclick: () => pick(sess, onChange) }));
      return box;
    }
    const st = stats(w);
    const kpi = (v, l) => h('div', { class: 'kpi' }, h('div', { class: 'v num', text: v }), h('div', { class: 'l', text: l }));
    box.append(h('div', { class: 'kpis k4' },
      kpi(String(st.n), 'Flèches'), kpi(sec(st.aimAvg), 'Visée moy.'),
      kpi(st.hrShot == null ? '–' : String(Math.round(st.hrShot)), 'Cœur au lâcher'),
      kpi(st.hrMax == null ? '–' : String(st.hrMax), 'Cœur max')));
    if (w.shots.length) box.append(chart(w), h('div', { class: 'wleg' },
      h('span', null, h('i', { class: 'sw b' }), 'Temps de visée'), h('span', null, h('i', { class: 'sw r' }), 'Battements par minute au lâcher')));
    if (st.aimMin != null) box.append(h('p', { class: 'small', text: 'Visée la plus courte : ' + sec(st.aimMin) + ' · la plus longue : ' + sec(st.aimMax) + '.' }));
    advice(st).forEach(t => box.append(h('p', { class: 'small', text: t })));
    const manual = w.shots.filter(s => s.m).length;
    box.append(h('p', { class: 'muted small', text: 'Temps de visée : du moment où le bras d’arc se stabilise jusqu’au lâcher.' + (manual ? ' ' + manual + ' flèche(s) ajoutée(s) à la main sur la montre (barres claires).' : '') + (w.device ? ' Montre : ' + w.device + '.' : '') }));
    box.append(h('div', { class: 'row2', style: { marginTop: '8px' } },
      h('button', { type: 'button', class: 'btn ghost small', text: 'Remplacer', onclick: () => pick(sess, onChange) }),
      h('button', { type: 'button', class: 'btn danger small', text: 'Retirer', onclick: async () => {
        if (await CT.confirm('Retirer les données de la montre ?', 'Le temps de visée et le rythme cardiaque de cette séance seront effacés.', 'Retirer', true)){ delete sess.watch; CT.store.persist(sess); onChange && onChange(); }
      } })));
    return box;
  }

  function pick(sess, onChange){
    const i = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    i.addEventListener('change', async () => {
      const f = i.files && i.files[0]; i.remove(); if (!f) return;
      try { sess.watch = parse(await f.text()); CT.store.persist(sess); CT.toast('Données de la montre ajoutées'); onChange && onChange(); }
      catch (e) { CT.toast(e.message || 'Import impossible'); }
    });
    document.body.append(i); i.click();
  }

  /* ---------- Réception automatique (application Android) ---------- */
  const plugin = () => window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Watch;
  const localDate = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let pulling = false;
  async function pull(){
    const P = plugin(); if (!P || pulling) return;
    pulling = true;
    try {
      const res = await P.getPending();
      const done = [];
      for (const it of (res && res.items) || []){
        try {
          const w = parse(it.data), day = localDate(w.start);
          const list = CT.store.list();
          let sess = list.find(s => s.date === day && !s.watch);
          if (!sess){
            const last = list[0];
            sess = CT.store.create({ name: 'Séance du ' + new Date(w.start).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' (montre)', date: day, face: last ? CT.clone(last.face) : CT.defaultFace() });
          }
          sess.watch = w; CT.store.persist(sess);
          CT.toast('Séance de la montre ajoutée à « ' + sess.name + ' »');
        } catch (e) { CT.toast(e.message || 'Fichier de la montre illisible'); }
        done.push(it.name);
      }
      if (done.length){ await P.ack({ names: done }); if (CT.sessionsUI) CT.sessionsUI.render(true); }
    } catch (e) {}
    pulling = false;
  }
  function startAuto(){
    const P = plugin(); if (!P) return;
    pull();
    try { P.addListener('session', () => pull()); } catch (e) {}
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
  }

  CT.isNative = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  CT.watch = { norm, parse, stats, card, pull, startAuto };
})();
