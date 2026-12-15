/* Écran « Séances » : liste, détail, nuage de points, photos, sauvegarde */
(function(){
  const CT = window.CT, h = CT.h, S = CT.store;
  const root = () => CT.$('#view-seances');
  let view = { mode: 'list', id: null };
  const opts = { zoom: false, ellipse: false, byPhoto: false };
  let lastSig = '', needRender = false, quiet = false;

  /* ---------- Rendu ---------- */
  function signature(){
    return JSON.stringify([view, opts, S.cloud.state, S.cloud.slow, S.cloud.error, S.localError, S.localOnly().length,
      S.sessions.map(s => s.id + ':' + s.updatedAt + ':' + s.photos.length)]);
  }
  function render(force){
    if (S.editingId) return;
    const r = root(); if (!r) return;
    const a = document.activeElement;
    if (!force && r.contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName)){ needRender = true; return; }
    const sig = signature();
    if (!force && sig === lastSig) return;
    lastSig = sig; needRender = false;
    const y = window.scrollY;
    CT.clear(r);
    if (view.mode === 'detail'){
      const s = S.get(view.id);
      if (s) r.append(detailView(s)); else { view = { mode: 'list', id: null }; r.append(listView()); }
    } else r.append(listView());
    window.scrollTo(0, y);
  }
  S.subscribe(() => { if (!quiet) render(); });
  document.addEventListener('focusout', () => { setTimeout(() => { if (needRender) render(); }, 50); });

  function goList(){ view = { mode: 'list', id: null }; render(true); window.scrollTo(0, 0); }
  function goDetail(id){ view = { mode: 'detail', id }; render(true); window.scrollTo(0, 0); }

  /* ---------- Bandeaux de synchronisation ---------- */
  function syncBanners(){
    const out = [];
    const lo = S.localOnly();
    if (S.localError) out.push(h('div', { class: 'banner warn', text: 'Le stockage de cet appareil est plein : exportez vos séances (Sauvegarde) pour ne rien perdre.' }));
    if (S.cloud.state === 'ready' && lo.length)
      out.push(h('div', { class: 'banner warn' }, h('span', { text: lo.length + (lo.length > 1 ? ' séances ne sont que sur cet appareil.' : ' séance n’est que sur cet appareil.') }),
        h('button', { type: 'button', class: 'btn small', text: 'Envoyer dans mon espace', onclick: () => { S.pushLocal(); CT.toast('Envoi en cours…'); } })));
    if (S.cloud.state === 'loading' && S.cloud.slow) out.push(h('div', { class: 'banner', text: 'Synchronisation lente… vos séances restent utilisables.' }));
    if (S.cloud.state === 'ready' && S.cloud.error) out.push(h('div', { class: 'banner', text: 'La dernière synchronisation a échoué (' + S.cloud.error + '). Une nouvelle tentative aura lieu à la prochaine modification.' }));
    return out;
  }
  function syncNote(){
    const t = S.cloud.state === 'ready' ? 'Enregistré dans votre espace : séances et photos suivent votre compte.'
      : S.cloud.state === 'local' ? 'Enregistré sur cet appareil. Pensez à la sauvegarde (en bas) pour ne rien perdre.'
      : 'Connexion à votre espace…';
    return h('p', { class: 'muted small', style: { margin: '12px 2px 0' }, text: t });
  }

  /* ---------- Liste ---------- */
  function listView(){
    const wrap = h('div');
    const list = S.list();
    const withShots = list.filter(s => CT.sessionShots(s).length);
    const chrono = withShots.slice().reverse().slice(-14);
    const avgs = chrono.map(s => { const sh = CT.sessionShots(s); return sh.reduce((a, x) => a + x.s, 0) / sh.length; });
    syncBanners().forEach(b => wrap.append(b));
    wrap.append(CT.duckHello(list, avgs.length ? avgs[avgs.length - 1] : null, avgs.length > 1 ? avgs[avgs.length - 2] : null));
    if (list.length){
      const last = withShots[0], lastAvg = avgs.length ? avgs[avgs.length - 1] : null;
      const totalArrows = list.reduce((a, s) => a + CT.sessionShots(s).length, 0);
      wrap.append(h('div', { class: 'card hero' },
        h('div', null,
          h('div', { class: 'lbl muted', text: last ? 'Dernière séance : moyenne par flèche' : 'Moyenne par flèche' }),
          h('div', { class: 'num big', text: lastAvg != null ? CT.num(lastAvg, 1) : '–' }),
          h('div', { class: 'muted small', text: list.length + (list.length > 1 ? ' séances · ' : ' séance · ') + totalArrows + ' flèches comptées' })),
        CT.sparkline(avgs)));
    }
    wrap.append(h('button', { type: 'button', class: 'btn block', text: '+ Nouvelle séance', onclick: () => sessionForm() }));
    if (!list.length){
      wrap.append(h('div', { class: 'empty steps3' },
        h('div', { class: 'st' }, h('span', { class: 'n', text: '1' }), h('span', { text: 'Créez une séance (blason, distance)' })),
        h('div', { class: 'st' }, h('span', { class: 'n', text: '2' }), h('span', { text: 'Photographiez votre blason' })),
        h('div', { class: 'st' }, h('span', { class: 'n', text: '3' }), h('span', { text: 'Touchez chaque flèche : je compte !' }))));
    } else {
      const ul = h('div', { class: 'sess-list' });
      list.forEach(s => {
        const sh = CT.sessionShots(s), tot = sh.reduce((a, x) => a + x.s, 0);
        const mini = h('div', { class: 'mini' }); mini.append(CT.scatter(s.face, sh, { mini: true }));
        ul.append(h('button', { type: 'button', class: 'sess', onclick: () => goDetail(s.id), 'aria-label': 'Ouvrir ' + s.name },
          mini,
          h('div', null, h('div', { class: 't', text: s.name }),
            h('div', { class: 'muted small', text: CT.fmtDate(s.date) }),
            h('div', { class: 'muted small', text: sh.length + ' flèche' + (sh.length > 1 ? 's' : '') + ' · ' + s.photos.length + ' photo' + (s.photos.length > 1 ? 's' : '') + (s.watch ? ' · montre ✓' : '') })),
          h('div', { class: 'sc' }, h('div', { class: 'num', text: sh.length ? tot : '–' }), h('div', { class: 'muted small', text: sh.length ? 'moy. ' + CT.num(tot / sh.length, 1) : '' }))));
      });
      wrap.append(ul);
    }
    wrap.append(syncNote());
    wrap.append(h('button', { type: 'button', class: 'btn ghost block', style: { marginTop: '10px' }, text: 'Sauvegarde et import', onclick: backupSheet }));
    return wrap;
  }

  /* ---------- Détail ---------- */
  function pillsFor(s){
    const f = s.face, ps = [CT.fmtDate(s.date), CT.faceLabel(f)];
    const bn = s.bowId && CT.arcName ? CT.arcName(s.bowId) : null; if (bn) ps.splice(1, 0, '🏹 ' + bn);
    if (CT.faceSpots(f) === 3) ps.push('3 spots superposés dans le nuage');
    if (f.zones !== 10) ps.push('zones 10 à ' + (11 - f.zones));
    if (f.compound) ps.push('poulies salle : 10 intérieur');
    ps.push('flèche ' + CT.num(f.arrowMm, 1) + ' mm');
    return h('div', { class: 'pills' }, ps.map(t => h('span', { class: 'pill', text: t })));
  }
  function detailView(s){
    const wrap = h('div');
    const sh = CT.sessionShots(s), st = CT.stats(s.face, sh);
    wrap.append(h('div', { class: 'dhead' },
      h('button', { type: 'button', class: 'back', onclick: goList }, '‹ Séances'),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Plus d’actions', text: '⋯', onclick: () => menuSheet(s) })));
    wrap.append(h('h2', { text: s.name }), pillsFor(s));
    syncBanners().forEach(b => wrap.append(b));

    // chiffres clés
    wrap.append(h('div', { class: 'card' }, h('div', { class: 'kpis' },
      kpi(sh.length ? st.total : '–', sh.length ? 'Total / ' + st.n * 10 : 'Total'),
      kpi(sh.length ? CT.num(st.avg, 1) : '–', 'Moyenne'),
      kpi(sh.length ? st.tens : '–', 'Dix'),
      kpi(sh.length ? st.X : '–', 'dont 10+'),
      kpi(sh.length ? st.XX : '–', 'dont 10++'))));

    wrap.append(plotCard(s, sh, st));
    wrap.append(photosCard(s));
    wrap.append(manualCard(s));
    if (CT.watch) wrap.append(CT.watch.card(s, () => render(true)));

    const ta = h('textarea', { id: 'noteBox', maxlength: 5000, placeholder: 'Ex. : vent de face, nouveau réglage du berger, sensations…' });
    ta.value = s.note || '';
    const saveNote = CT.debounce(() => { const cur = S.get(s.id); if (!cur || cur.note === ta.value) return; cur.note = ta.value; quiet = true; S.persist(cur); quiet = false; }, 700);
    ta.addEventListener('input', saveNote);
    ta.addEventListener('blur', () => saveNote.flush());
    wrap.append(h('div', { class: 'card' }, h('h3', { text: 'Notes de séance' }), h('div', { class: 'field' }, h('label', { for: 'noteBox', class: 'muted small', text: 'Réglages, conditions, ressenti' }), ta)));
    return wrap;
  }
  const kpi = (v, l) => h('div', { class: 'kpi' }, h('div', { class: 'num', text: v }), h('div', { class: 'l', text: l }));

  function plotCard(s, sh, st){
    const card = h('div', { class: 'card' }, h('h3', { text: 'Nuage de points' }));
    if (!st.np){
      card.append(h('div', { class: 'empty' },
        CT.svgFromString('<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 6"/><circle cx="60" cy="60" r="26" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 6"/><circle cx="60" cy="60" r="3" fill="currentColor"/></svg>'),
        ));
      card.append(CT.duck((s.manual || []).length && !s.photos.length ? 'Les flèches saisies à la main n’ont pas de position : ajoutez une photo du blason pour voir le nuage de points.' : s.photos.length ? 'Ouvrez une photo, calez la cible puis touchez vos flèches : je trace le nuage de points.' : 'Ajoutez la photo de votre blason, je m’occupe du nuage de points.', { small: true }));
      return card;
    }
    const tg = (key, label, minN) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!opts[key]), text: label,
      onclick: () => { opts[key] = !opts[key]; render(true); } });
    const bar = h('div', { class: 'chips' }, tg('zoom', 'Zoom sur le groupe'));
    if (st.np >= 5) bar.append(tg('ellipse', 'Ellipse 95 %'));
    if (s.photos.length > 1) bar.append(tg('byPhoto', 'Couleur par photo'));
    card.append(bar);
    const wrapP = h('div', { class: 'plot-wrap' }); wrapP.append(CT.scatter(s.face, sh, opts)); card.append(wrapP);
    if (opts.byPhoto && s.photos.length > 1){
      card.append(h('div', { class: 'chips' }, s.photos.map((p, i) => h('span', { class: 'chip' },
        h('span', { style: { width: '12px', height: '12px', borderRadius: '50%', background: CT.PHOTO_COLORS[i % CT.PHOTO_COLORS.length], border: '1.5px solid #111', display: 'inline-block' } }), p.label || ('Photo ' + (i + 1))))));
    }
    const side = (v, neg, pos) => Math.abs(v) < 0.05 ? 'centré' : CT.num(Math.abs(v), 1) + ' cm ' + (v < 0 ? neg : pos);
    const rows = [
      ['Flèches positionnées', st.np + ' sur ' + st.n],
      ['Décalage horizontal', side(st.dxCm, 'à gauche', 'à droite')],
      ['Décalage vertical', side(st.dyCm, 'en bas', 'en haut')]
    ];
    if (st.sdxCm != null) rows.push(['Dispersion horizontale (σ)', '± ' + CT.num(st.sdxCm, 1) + ' cm'], ['Dispersion verticale (σ)', '± ' + CT.num(st.sdyCm, 1) + ' cm'],
      ['Rayon moyen du groupe', CT.num(st.meanRadCm, 1) + ' cm'], ['Écart maximal', CT.num(st.spreadCm, 1) + ' cm']);
    if (st.miss) rows.push(['Flèches manquées', String(st.miss)]);
    const dl = h('dl', { class: 'stats' }, rows.map(r => h('div', null, h('dt', { text: r[0] }), h('dd', { text: r[1] }))));
    card.append(dl);
    const rd = CT.readGroup(st);
    if (rd) card.append(CT.duckCheer(st, rd));
    return card;
  }

  /* ---------- Saisie des flèches à la main (sans photo) ---------- */
  const mLab = a => a.x === 2 ? '10++' : a.x === 1 ? '10+' : a.s === 0 ? 'M' : String(a.s);
  function manualCard(s){
    const card = h('div', { class: 'card' }, h('h3', { text: 'Saisie à la main' }));
    const man = s.manual || [];
    if (!man.length) card.append(h('p', { class: 'muted small', text: 'Pas de photo ? Entrez la valeur de chaque flèche, volée par volée. Ces flèches comptent dans le total et la moyenne, mais pas dans le nuage de points (leur position n’est pas connue).' }));
    else {
      const list = h('div', { class: 'mvols' });
      man.forEach((v, i) => list.append(h('div', { class: 'mvol' },
        h('span', { class: 'n muted small', text: 'V' + (i + 1) }),
        h('span', { class: 'as' }, v.a.map(a => h('span', { class: 'dslot sm on v' + a.s, text: mLab(a) }))),
        h('span', { class: 'num t', text: String(v.a.reduce((t, a) => t + a.s, 0)) }),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Supprimer la volée ' + (i + 1), text: '×', onclick: async () => {
          if (!(await CT.confirm('Supprimer la volée ' + (i + 1) + ' ?', v.a.map(mLab).join(' · '), 'Supprimer', true))) return;
          const cur = S.get(s.id); if (!cur || !cur.manual) return;
          cur.manual.splice(i, 1); if (!cur.manual.length) delete cur.manual; S.persist(cur);
        } }))));
      const tot = man.reduce((t, v) => t + v.a.reduce((u, a) => u + a.s, 0), 0), n = man.reduce((t, v) => t + v.a.length, 0);
      card.append(list, h('p', { class: 'muted small', text: man.length + (man.length > 1 ? ' volées · ' : ' volée · ') + n + ' flèches · ' + tot + ' points' }));
    }
    card.append(h('button', { type: 'button', class: 'btn block', style: { marginTop: '8px' }, text: '+ Ajouter une volée', onclick: () => manualSheet(s.id) }));
    return card;
  }
  function manualSheet(id){
    const sess0 = S.get(id); if (!sess0) return;
    const n = sess0.face.zones;
    const PAD = [['10++', 10, 2], ['10+', 10, 1], ['10', 10, 0]];
    for (let v = 9; v >= 11 - n; v--) PAD.push([String(v), v, 0]);
    PAD.push(['M', 0, 0]);
    let per = CT.pref.get('manPer', 3), buf = [], sheet = null, added = 0;
    const perBar = h('div', { class: 'chips', style: { marginBottom: '10px' } });
    const slots = h('div', { class: 'dbuf' }), pad = h('div', { class: 'dpad' });
    const ok = h('button', { type: 'button', class: 'btn block' }), more = h('button', { type: 'button', class: 'btn ghost block', style: { marginTop: '8px' } });
    const info = h('p', { class: 'muted small', style: { margin: '8px 0 0' } });
    function paint(){
      CT.clear(perBar); CT.clear(slots); CT.clear(pad);
      perBar.append(h('span', { class: 'muted small', text: 'Flèches par volée :' }));
      [1, 2, 3, 4, 5, 6].forEach(k => perBar.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === per), text: String(k),
        onclick: () => { per = k; CT.pref.set('manPer', k); buf = buf.slice(0, k); paint(); } })));
      for (let i = 0; i < per; i++){ const a = buf[i]; slots.append(h('span', { class: 'dslot' + (a ? ' on v' + a.s : ''), text: a ? mLab(a) : '·' })); }
      slots.append(h('span', { class: 'dtot num', text: buf.length ? String(buf.reduce((t, a) => t + a.s, 0)) : '' }));
      PAD.forEach(([t, v, x]) => pad.append(h('button', { type: 'button', class: 'btn soft dkey v' + v, text: t, disabled: buf.length >= per,
        onclick: () => { buf.push({ s: v, x }); buf.sort((a, b) => b.s - a.s || b.x - a.x); paint(); } })));
      ok.textContent = buf.length === per ? 'Enregistrer la volée et continuer' : 'Entrez ' + (per - buf.length) + ' flèche' + (per - buf.length > 1 ? 's' : '');
      ok.disabled = buf.length !== per;
      more.textContent = buf.length ? '↶ Retirer la dernière flèche' : 'Terminer';
      info.textContent = added ? added + (added > 1 ? ' volées ajoutées.' : ' volée ajoutée.') : 'Les flèches sont rangées de la plus forte à la plus faible, comme sur une feuille de marque.';
    }
    ok.onclick = () => {
      if (buf.length !== per) return;
      const cur = S.get(id); if (!cur) return;
      (cur.manual = cur.manual || []).push({ a: buf.slice(), at: Date.now() });
      S.persist(cur); added++; buf = []; paint();
      CT.toast('Volée ' + cur.manual.length + ' enregistrée');
    };
    more.onclick = () => { if (buf.length){ buf.pop(); paint(); } else sheet.close(true); };
    paint();
    sheet = CT.sheet({ title: 'Ajouter des flèches à la main', body: h('div', null, perBar, slots, pad, h('div', { style: { marginTop: '12px' } }, ok, more), info) });
  }

  function photosCard(s){
    const card = h('div', { class: 'card' }, h('h3', { text: 'Photos' }));
    if (s.photos.length){
      const grid = h('div', { class: 'photos' });
      s.photos.forEach((p, i) => {
        const sh = p.shots || [], tot = sh.reduce((a, x) => a + x.s, 0);
        const tile = h('div', { class: 'ph', role: 'button', tabindex: '0', 'aria-label': 'Ouvrir ' + (p.label || 'photo ' + (i + 1)) });
        const noimg = h('div', { class: 'noimg', text: 'Aperçu indisponible' });
        tile.append(noimg);
        CT.img.url(p).then(u => {
          if (!u) return;
          const im = h('img', { alt: '', loading: 'lazy' }); im.onload = () => noimg.remove(); im.src = u; tile.prepend(im);
        });
        tile.append(h('div', { class: 'cap', text: (p.label || 'Photo ' + (i + 1)) + ' · ' + sh.length + ' fl. · ' + tot + ' pts' }));
        tile.append(h('button', { type: 'button', class: 'x', 'aria-label': 'Supprimer cette photo', text: '✕', onclick: async ev => {
          ev.stopPropagation();
          if (await CT.confirm('Supprimer cette photo ?', 'Les flèches pointées sur cette photo disparaîtront du nuage de points.', 'Supprimer', true)){
            const cur = S.get(s.id); if (!cur) return;
            const ph = cur.photos.find(x => x.id === p.id); cur.photos = cur.photos.filter(x => x.id !== p.id);
            if (ph) CT.img.del(ph);
            S.persist(cur);
          }
        } }));
        const openIt = () => CT.editor.open(s.id, p.id, { onClose: () => render(true) });
        tile.addEventListener('click', openIt);
        tile.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openIt(); } });
        grid.append(tile);
      });
      card.append(grid);
    } else card.append(h('p', { class: 'muted', text: 'Posez le blason bien en face, cadrez toutes les flèches et la dernière zone. Une photo par volée, ou une seule pour toute la séance.' }));
    if (s.face.preset === 'tri') card.append(h('p', { class: 'muted small', text: 'Trispot : une photo par spot (chaque spot se cale séparément).' }));
    const inp = (capture, label) => {
      const i = h('input', { type: 'file', accept: 'image/*', 'aria-label': label });
      if (capture) i.setAttribute('capture', 'environment');
      i.addEventListener('change', () => { const f = i.files && i.files[0]; i.value = ''; if (f) addPhoto(s.id, f); });
      return h('label', { class: 'btn soft filelbl' }, label, i);
    };
    card.append(h('div', { class: 'addrow' }, inp(true, 'Prendre une photo'), inp(false, 'Choisir une photo')));
    return card;
  }

  /* ---------- Photos ---------- */
  async function prepImage(file){
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const max = 2200, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * sc)), hh = Math.max(1, Math.round(img.naturalHeight * sc));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
      cv.getContext('2d').drawImage(img, 0, 0, w, hh);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.86));
      if (!blob) throw new Error('blob');
      return { canvas: cv, w, h: hh, blob };
    } finally { URL.revokeObjectURL(url); }
  }
  async function addPhoto(sessId, file){
    const s = S.get(sessId); if (!s) return;
    CT.toast('Préparation de la photo…');
    let prep;
    try { prep = await prepImage(file); } catch (e) { CT.toast('Cette image n’a pas pu être lue (essayez un JPEG ou PNG).'); return; }
    const photo = { id: CT.uid(), label: 'Photo ' + (s.photos.length + 1), calib: [], points: [], shots: [], imgW: prep.w, imgH: prep.h, addedAt: Date.now() };
    const r = await CT.img.put(photo.id, prep.blob);
    if (r.assetId) photo.assetId = r.assetId;
    if (!r.assetId && !r.local) CT.toast('Photo non conservée : seuls les points seront enregistrés.');
    const cur = S.get(sessId); if (!cur) return;
    cur.photos.push(photo); S.persist(cur);
    CT.editor.open(sessId, photo.id, { source: prep.canvas, onClose: () => render(true) });
  }

  /* ---------- Formulaire séance ---------- */
  function sessionForm(existing){
    const f = existing ? Object.assign({}, existing.face) : CT.defaultFace();
    const date = existing ? existing.date : CT.todayISO();
    const name = h('input', { type: 'text', maxlength: 120, value: existing ? existing.name : 'Séance du ' + CT.fmtDate(date) });
    const dt = h('input', { type: 'date', value: date });
    const pre = h('select'); CT.PRESETS.forEach(p => pre.append(h('option', { value: p.id, text: p.label })));
    pre.value = f.preset;
    const diam = h('input', { type: 'number', inputmode: 'decimal', step: '0.1', min: '5', max: '300', value: String(f.diamCm) });
    const zones = h('select', null, h('option', { value: '10', text: '10 zones (10 à 1)' }), h('option', { value: '6', text: '6 zones (10 à 5)' }), h('option', { value: '5', text: '5 zones (10 à 6)' }));
    zones.value = String(f.zones);
    const comp = h('input', { type: 'checkbox' }); comp.checked = !!f.compound;
    const arrow = h('input', { type: 'number', inputmode: 'decimal', step: '0.1', min: '0', max: '12', value: String(f.arrowMm) });
    const arcs = CT.arcsList ? CT.arcsList() : [];
    const bow = h('select', null, h('option', { value: '', text: 'Non précisé' }), arcs.map(b => h('option', { value: b.id, text: b.nom })));
    bow.value = existing && existing.bowId && arcs.some(b => b.id === existing.bowId) ? existing.bowId : (!existing && arcs.length === 1 ? arcs[0].id : '');
    bow.onchange = () => { const b = arcs.find(x => x.id === bow.value), dm = b && b.v && parseFloat(String(b.v.diamFl || '').replace(',', '.')); if (dm > 0 && dm < 12) arrow.value = String(dm); };
    if (!existing && bow.value) bow.onchange();
    const sync = () => {
      const p = CT.presetById(pre.value), custom = pre.value === 'cus';
      if (!custom){ diam.value = String(p.diamCm); zones.value = String(p.zones); }
      diam.disabled = zones.disabled = !custom;
    };
    pre.addEventListener('change', sync); sync();
    if (existing){ diam.value = String(f.diamCm); zones.value = String(f.zones); }
    const body = h('div', null,
      h('div', { class: 'field' }, h('label', { text: 'Nom de la séance' }), name),
      h('div', { class: 'field' }, h('label', { text: 'Date' }), dt),
      arcs.length ? h('div', { class: 'field' }, h('label', { text: 'Arc utilisé' }), bow) : null,
      h('div', { class: 'field' }, h('label', { text: 'Blason' }), pre),
      h('div', { class: 'row2' },
        h('div', { class: 'field' }, h('label', { text: 'Diamètre compté (cm)' }), diam),
        h('div', { class: 'field' }, h('label', { text: 'Zones' }), zones)),
      h('p', { class: 'muted small', style: { marginTop: '-4px' }, text: 'Diamètre = celui de la dernière zone comptée (20 cm pour un spot de trispot 40 cm, 30 cm pour un trispot 60 cm). Trispots : sur la photo, vous calez un spot puis vous touchez le centre des deux autres.' }),
      h('label', { class: 'check' }, comp, h('span', null, h('b', { text: 'Arc à poulies en salle' }), h('br'), h('span', { class: 'muted small', text: 'Seul le 10+ (petit cercle intérieur) vaut 10 ; le reste du 10 compte 9. À cocher pour un blason 40 cm ou un trispot en tir à poulies.' }))),
      h('div', { class: 'field' }, h('label', { text: 'Diamètre du tube des flèches (mm)' }), arrow,
        h('span', { class: 'hint', text: 'Une flèche qui touche une ligne compte la valeur la plus haute : l’appli en tient compte. Ex. : 5,5 mm.' })));
    CT.sheet({
      title: existing ? 'Modifier la séance' : 'Nouvelle séance', body,
      buttons: [
        { label: 'Annuler', kind: 'ghost', value: false },
        { label: existing ? 'Enregistrer' : 'Créer', onClick: () => {
          const face = { preset: pre.value, zones: +zones.value, diamCm: Math.max(5, +diam.value || 40), compound: comp.checked, arrowMm: Math.min(12, Math.max(0, +arrow.value || 0)), spots: CT.presetById(pre.value).spots === 3 && pre.value !== 'cus' ? 3 : 1 };
          const nm = name.value.trim() || 'Séance du ' + CT.fmtDate(dt.value || CT.todayISO()), d = dt.value || CT.todayISO();
          if (existing){
            const cur = S.get(existing.id); if (!cur) return;
            cur.name = nm; cur.date = d; cur.face = face; if (bow.value) cur.bowId = bow.value; else delete cur.bowId; CT.recomputeSession(cur); S.persist(cur);
          } else {
            const ns = S.create({ name: nm, date: d, face }); if (bow.value){ ns.bowId = bow.value; S.persist(ns); } goDetail(ns.id);
          }
        } }
      ]
    });
  }

  /* ---------- Menus & sauvegardes ---------- */
  function menuSheet(s){
    let sh;
    const act = (label, kind, fn) => h('button', { type: 'button', class: 'btn ' + kind + ' block', style: { marginBottom: '8px' }, text: label, onclick: () => { sh.close(); fn(); } });
    sh = CT.sheet({ title: s.name, body: h('div', null,
      act('Modifier la séance (blason, flèche…)', 'soft', () => sessionForm(s)),
      act('Exporter les points (CSV)', 'soft', () => exportSheet('Points de la séance', 'tir-' + s.date + '.csv', CT.csvForSessions([s]))),
      act('Supprimer la séance', 'danger', async () => {
        if (await CT.confirm('Supprimer cette séance ?', 'Les photos et les points seront effacés définitivement.', 'Supprimer', true)){ S.remove(s.id); goList(); }
      })), buttons: [{ label: 'Fermer', kind: 'ghost' }] });
  }
  function exportSheet(title, filename, text, extra){
    const ta = h('textarea', { class: 'input mono', readonly: true, 'aria-label': title }); ta.value = text;
    CT.sheet({ title, body: h('div', null, extra || null, ta), buttons: [
      { label: 'Fermer', kind: 'ghost' },
      { label: 'Copier', kind: 'soft', onClick: () => { CT.copy(text); return false; } },
      { label: 'Enregistrer', onClick: () => { CT.saveFile(filename, text); return false; } }
    ] });
  }
  function backupSheet(){
    const ta = h('textarea', { class: 'input mono', placeholder: 'Collez ici une sauvegarde JSON…', 'aria-label': 'Importer une sauvegarde' });
    const info = h('p', { class: 'muted small', text: 'La sauvegarde contient vos séances, points et scores. Les photos restent dans votre espace (ou sur cet appareil) et ne sont pas incluses.' });
    const exp = h('button', { type: 'button', class: 'btn soft block', text: 'Exporter toutes les séances (JSON)', onclick: () => exportSheet('Sauvegarde', 'carnet-de-tir.json', S.exportJSON()) });
    const exc = h('button', { type: 'button', class: 'btn soft block', style: { marginTop: '8px' }, text: 'Exporter tous les points (CSV)', onclick: () => exportSheet('Points de toutes les séances', 'carnet-de-tir.csv', CT.csvForSessions(S.list())) });
    CT.sheet({ title: 'Sauvegarde et import', body: h('div', null, info, exp, exc, h('h4', { style: { margin: '16px 0 6px' }, text: 'Importer' }), ta), buttons: [
      { label: 'Fermer', kind: 'ghost' },
      { label: 'Importer', onClick: () => {
        try { const r = S.importJSON(ta.value); CT.toast(r.added + ' ajoutée(s), ' + r.updated + ' mise(s) à jour'); render(true); }
        catch (e) { CT.toast(e.message || 'Import impossible'); return false; }
      } }
    ] });
  }

  CT.sessionsUI = { render, goList, goDetail, newSession: () => sessionForm() };
})();
