/* Mes arcs : fiche de réglages de chaque arc de l'archer (gardée sur l'appareil), hausses du viseur et journal des réglages */
(function(){
  const CT = window.CT, h = CT.h;
  const KEY = 'arcs';
  const TYPES = { classique: 'Arc classique', poulies: 'Arc à poulies', nu: 'Arc nu' };
  const TYPE_ICON = { classique: '🏹', poulies: '⚙️', nu: '🪵' };

  /* Champs : [clé, libellé, type d'arc (tous si absent), unité ou indication, saisie] */
  // Réglages du viseur : mis en avant en tête de fiche
  const VISEUR = [
    ['viseur', 'Viseur (modèle)', ['classique', 'poulies'], 'ex. Shibuya Ultima RC'],
    ['extension', 'Extension du viseur', ['classique', 'poulies'], 'cm ou n° de trou'],
    ['oeilleton', 'Œilleton / pin (modèle, couleur)', ['classique'], 'ex. rond 4 mm, fibre rouge'],
    ['scope', 'Scope / lentille / point', ['poulies'], 'ex. 0,4x, point 0,5 mm'],
    ['niveau', 'Niveau (bulle)', ['poulies'], 'réglé oui / non'],
    ['visLateral', 'Réglage latéral de base', ['classique', 'poulies'], 'repère ou graduation'],
    ['facewalk', 'Face walking / string walking', ['nu'], 'repères sur la palette'],
    ['visNote', 'Remarque', null, 'ex. réglé avec flèches neuves, vent nul']
  ];
  const SECTIONS = [
    { t: 'L’arc', f: [
      ['poignee', 'Poignée (marque, modèle)', null, 'ex. Hoyt Xceed'],
      ['branches', 'Branches (marque, modèle)', ['classique', 'nu'], 'ex. Uukha VX+'],
      ['taille', 'Taille de l’arc', ['classique', 'nu'], 'pouces', 'num'],
      ['puissNom', 'Puissance inscrite sur les branches', ['classique', 'nu'], 'lb', 'num'],
      ['puissPoulies', 'Puissance réglée', ['poulies'], 'lb', 'num'],
      ['allongeArc', 'Allonge réglée sur l’arc', ['poulies'], 'pouces', 'num'],
      ['letoff', 'Let-off', ['poulies'], '%', 'num'],
      ['ata', 'Entraxe (ATA)', ['poulies'], 'pouces', 'num'],
      ['vis', 'Vis de branches (tours depuis la butée)', null, 'ex. haut 1,5 / bas 1,5'],
      ['allonge', 'Mon allonge', null, 'pouces', 'num'],
      ['puissDoigts', 'Puissance réelle à mon allonge', ['classique', 'nu'], 'lb', 'num']
    ] },
    { t: 'Corde et hauteurs', f: [
      ['corde', 'Corde (matériau, brins)', null, 'ex. 8125, 16 brins'],
      ['cordeTours', 'Tours de corde', ['classique', 'nu'], 'tours', 'num'],
      ['band', 'Band (hauteur de corde)', ['classique', 'nu'], 'mm', 'num'],
      ['tillerH', 'Tiller haut', ['classique', 'nu'], 'mm', 'num'],
      ['tillerB', 'Tiller bas', ['classique', 'nu'], 'mm', 'num'],
      ['encoche', 'Point d’encochage', null, 'mm au-dessus de l’équerre', 'num'],
      ['cames', 'Synchronisation des cames', ['poulies'], 'ex. repères alignés'],
      ['cables', 'Câbles (longueur, tours)', ['poulies'], ''],
      ['peep', 'Œilleton (peep)', ['poulies'], 'hauteur, diamètre'],
      ['loop', 'D-loop', ['poulies'], 'longueur, position']
    ] },
    { t: 'Repose-flèche, berger et clicker', f: [
      ['repose', 'Repose-flèche (modèle)', null, ''],
      ['reposeH', 'Hauteur / sortie du repose', null, ''],
      ['berger', 'Berger button (modèle, ressort)', ['classique', 'nu'], ''],
      ['bergerSortie', 'Sortie du berger', ['classique', 'nu'], 'mm ou repère'],
      ['bergerTension', 'Tension du berger', ['classique', 'nu'], 'tours ou repère'],
      ['clicker', 'Clicker (position)', ['classique'], 'mm depuis le dos de la poignée'],
      ['centreshot', 'Centre-shot / alignement', null, '']
    ] },
    { t: 'Stabilisation', f: [
      ['stabCentrale', 'Stabilisation centrale', null, 'longueur, poids'],
      ['stabLat', 'Latérales et V-bar', null, 'longueur, angle, poids'],
      ['poidsArc', 'Poids total de l’arc', null, 'g', 'num']
    ] },
    { t: 'Flèches', f: [
      ['fleches', 'Modèle', null, 'ex. Easton X10'],
      ['spine', 'Spine', null, 'ex. 600', 'num'],
      ['longueurFl', 'Longueur', null, 'pouces', 'num'],
      ['pointes', 'Pointes', null, 'grains', 'num'],
      ['plumes', 'Empennage', null, 'modèle, couleur'],
      ['encoches', 'Encoches', null, 'modèle, taille'],
      ['diamFl', 'Diamètre du tube', null, 'mm', 'num']
    ] },
    { t: 'Accessoires de tir', f: [
      ['palette', 'Palette / gant', ['classique', 'nu'], ''],
      ['decocheur', 'Décocheur', ['poulies'], 'modèle, réglage'],
      ['dragonne', 'Dragonne, plastron, carquois', null, '']
    ] }
  ];
  const visible = (fd, type) => !fd[2] || fd[2].includes(type);
  const sortH = arr => (arr || []).slice().sort((x, y) => x.d - y.d);

  const load = () => { const a = CT.pref.get(KEY, []); return Array.isArray(a) ? a : []; };
  const save = arr => CT.pref.set(KEY, arr);
  CT.arcsList = () => { if (flushArcs){ clearTimeout(saveT); flushArcs(); } return load(); };
  window.addEventListener('hashchange', () => { if (flushArcs){ clearTimeout(saveT); flushArcs(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && flushArcs){ clearTimeout(saveT); flushArcs(); } });
  CT.arcName = id => { const b = load().find(x => x.id === id); return b ? b.nom : null; };

  let openId = null, saveT = null, flushArcs = null, notesT = null;
  function update(id, fn, now){
    const arr = load(), b = arr.find(x => x.id === id); if (!b) return;
    fn(b); b.updatedAt = Date.now(); save(arr);
  }

  function summary(b){
    const v = b.v || {}, bits = [];
    if (b.type === 'poulies'){ if (v.puissPoulies) bits.push(v.puissPoulies + ' lb'); if (v.allongeArc) bits.push(v.allongeArc + '"'); }
    else { if (v.taille) bits.push(v.taille + '"'); if (v.puissDoigts || v.puissNom) bits.push((v.puissDoigts || v.puissNom) + ' lb'); }
    if (v.fleches) bits.push(v.fleches + (v.spine ? ' ' + v.spine : ''));
    return bits.join(' · ');
  }

  function textOf(b){
    const v = b.v || {}, lines = ['🏹 ' + b.nom + ' (' + TYPES[b.type] + ')'];
    const vis = VISEUR.filter(fd => visible(fd, b.type) && v[fd[0]]);
    if (vis.length || (b.hausses || []).length){
      lines.push('', '🎯 ' + (b.type === 'nu' ? 'VISÉE ET REPÈRES' : 'VISEUR'));
      vis.forEach(fd => lines.push(fd[1] + ' : ' + v[fd[0]]));
      sortH(b.hausses).forEach(r => lines.push(r.d + ' m : ' + (r.v || '–') + (r.h ? ' / latéral ' + r.h : '')));
    }
    SECTIONS.forEach(sec => {
      const fs = sec.f.filter(fd => visible(fd, b.type) && v[fd[0]]);
      if (!fs.length) return;
      lines.push('', '— ' + sec.t);
      fs.forEach(fd => lines.push(fd[1] + ' : ' + v[fd[0]] + (fd[4] === 'num' && fd[3] && !/^ex\./.test(fd[3]) ? ' ' + fd[3].split(' ')[0] : '')));
    });
    if (b.notes) lines.push('', '— Notes', b.notes);
    lines.push('', 'Carnet de tir · Archers de Lacuzon');
    return lines.join('\n');
  }

  /* ---------- Liste ---------- */
  function listView(root){
    root.append(h('h2', { text: 'Mes arcs' }));
    const arr = load();
    root.append(CT.duck(arr.length
      ? 'Notez ici tous les réglages de vos arcs. Après chaque changement, ajoutez une ligne au journal : vous saurez toujours revenir en arrière.'
      : 'Notez les réglages de chacun de vos arcs, à commencer par le plus important : les hausses du viseur pour chaque distance. Band, tiller, berger, flèches… tout y est, pour retrouver vos réglages d’origine en un instant.', { cls: 'lead' }));
    const list = h('div', { class: 'blist' });
    arr.forEach(b => list.append(h('button', { type: 'button', class: 'bcard', onclick: () => { openId = b.id; render(); window.scrollTo(0, 0); } },
      h('span', { class: 'bi', 'aria-hidden': 'true', text: TYPE_ICON[b.type] || '🏹' }),
      h('span', { class: 'bt' }, h('b', { text: b.nom }), h('span', { class: 'muted small', text: TYPES[b.type] + (summary(b) ? ' · ' + summary(b) : '') }),
        sortH(b.hausses).filter(r => r.v).length ? h('span', { class: 'bmarks' }, sortH(b.hausses).filter(r => r.v).slice(0, 4).map(r => h('span', { class: 'bmark', text: '🎯 ' + r.d + ' m : ' + r.v }))) : null,
        h('span', { class: 'muted small', text: 'Modifié le ' + new Date(b.updatedAt || Date.now()).toLocaleDateString('fr-FR') })),
      h('span', { class: 'chev', 'aria-hidden': 'true', text: '›' }))));
    root.append(list);
    root.append(h('button', { type: 'button', class: 'btn block', style: { marginTop: '12px' }, text: '+ Ajouter un arc', onclick: addSheet }));
    root.append(h('p', { class: 'foot', text: 'Les fiches de vos arcs restent sur cet appareil. Utilisez « Partager » dans une fiche pour en garder une copie ou l’envoyer.' }));
  }

  function addSheet(){
    const nom = h('input', { type: 'text', maxlength: 60, placeholder: 'ex. Mon arc de salle' });
    let type = 'classique';
    const types = h('div', { class: 'seg mode-switch three', role: 'radiogroup', style: { position: 'static' } });
    const paint = () => { CT.clear(types); Object.entries(TYPES).forEach(([k, t]) => types.append(h('button', { type: 'button', class: 'opt', 'aria-pressed': String(k === type), text: t, onclick: () => { type = k; paint(); } }))); };
    paint();
    const copy = h('select', null, h('option', { value: '', text: 'Fiche vide' }), load().map(b => h('option', { value: b.id, text: 'Copier les réglages de « ' + b.nom + ' »' })));
    CT.sheet({ title: 'Nouvel arc', body: h('div', null,
      h('div', { class: 'field' }, h('label', { text: 'Nom de l’arc' }), nom),
      h('div', { class: 'field' }, h('label', { text: 'Type' }), types),
      load().length ? h('div', { class: 'field' }, h('label', { text: 'Partir de' }), copy) : null),
      buttons: [{ label: 'Annuler', kind: 'ghost', value: false }, { label: 'Créer', onClick: () => {
        const arr = load(), src = arr.find(x => x.id === copy.value);
        const b = { id: CT.uid(), nom: nom.value.trim() || TYPES[type], type, v: src ? Object.assign({}, src.v) : {}, hausses: src ? JSON.parse(JSON.stringify(src.hausses || [])) : [], journal: [], notes: '', updatedAt: Date.now() };
        arr.push(b); save(arr); openId = b.id; render(); window.scrollTo(0, 0);
      } }] });
  }

  /* ---------- Fiche d'un arc ---------- */
  function detailView(root, b){
    root.append(h('div', { class: 'dhead' }, h('button', { type: 'button', class: 'back', text: '‹ Mes arcs', onclick: () => { openId = null; render(); } })));
    root.append(h('h2', { text: b.nom }));
    root.append(h('div', { class: 'pills' }, h('span', { class: 'pill', text: TYPE_ICON[b.type] + ' ' + TYPES[b.type] }), summary(b) ? h('span', { class: 'pill', text: summary(b) }) : null));
    const status = h('span', { class: 'muted small bsaved', text: 'Enregistré automatiquement' });
    const pendingV = {};
    const saveField = (k, val) => {
      pendingV[k] = val;
      clearTimeout(saveT);
      status.textContent = 'Enregistrement…';
      saveT = setTimeout(flush, 350);
    };
    function flush(){
      const ks = Object.keys(pendingV); if (!ks.length) return;
      update(b.id, x => { x.v = x.v || {}; ks.forEach(k => { if (pendingV[k] === '') delete x.v[k]; else x.v[k] = pendingV[k]; delete pendingV[k]; }); });
      status.textContent = 'Enregistré';
    }
    flushArcs = flush;

    /* ---- Bloc viseur, mis en avant ---- */
    {
      const nu = b.type === 'nu';
      const box = h('section', { class: 'bvis' });
      box.append(h('div', { class: 'bvis-h' }, h('span', { class: 'bvis-i', 'aria-hidden': 'true', text: '🎯' }),
        h('div', null, h('b', { text: nu ? 'Visée et repères' : 'Réglages du viseur' }), h('span', { class: 'small', text: 'Le réglage le plus important : notez-le après chaque changement.' }))));
      // tableau des hausses
      const tbl = h('div', { class: 'bhausses' });
      const paint = () => {
        CT.clear(tbl);
        const cur = load().find(x => x.id === b.id) || b, rows = sortH(cur.hausses);
        if (!rows.length){ tbl.append(h('p', { class: 'small bvis-empty', text: 'Ajoutez vos distances ci-dessous, puis notez la hausse trouvée pour chacune.' })); return; }
        tbl.append(h('div', { class: 'bhrow head' }, h('span', { text: 'Distance' }), h('span', { text: nu ? 'Repère (crawl)' : 'Hauteur' }), h('span', { text: nu ? 'Point visé' : 'Latéral' }), h('span')));
        rows.forEach(r => {
          const mk = (k, ph) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: r[k] || '', placeholder: ph, maxlength: 20, 'aria-label': (k === 'v' ? (nu ? 'Repère' : 'Hauteur') : (nu ? 'Point visé' : 'Latéral')) + ' à ' + r.d + ' m' });
            i.addEventListener('change', () => update(b.id, x => { const rr = x.hausses.find(z => z.id === r.id); if (rr) rr[k] = i.value.trim(); }));
            i.addEventListener('blur', () => update(b.id, x => { const rr = x.hausses.find(z => z.id === r.id); if (rr) rr[k] = i.value.trim(); }));
            return i; };
          tbl.append(h('div', { class: 'bhrow' }, h('b', { class: 'bd', text: r.d + ' m' }), mk('v', '–'), mk('h', '–'),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Supprimer ' + r.d + ' m', text: '×', onclick: () => { update(b.id, x => { x.hausses = x.hausses.filter(z => z.id !== r.id); }); paint(); } })));
        });
      };
      paint();
      function addDist(d){
        d = Math.round(+d); if (!d || d < 1 || d > 100) return;
        update(b.id, x => { x.hausses = x.hausses || []; if (!x.hausses.some(z => z.d === d)) x.hausses.push({ id: CT.uid(), d, v: '', h: '' }); });
        paint();
      }
      const dist = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '100', placeholder: 'Autre distance (m)', 'aria-label': 'Autre distance en mètres' });
      box.append(tbl,
        h('div', { class: 'chips', style: { margin: '10px 0 6px' } }, [18, 20, 25, 30, 40, 50, 60, 70].map(d => h('button', { type: 'button', class: 'chip', text: '+ ' + d + ' m', onclick: () => addDist(d) }))),
        h('div', { class: 'row2' }, dist, h('button', { type: 'button', class: 'btn ghost', text: 'Ajouter', onclick: () => { addDist(dist.value); dist.value = ''; } })));
      // champs du viseur
      const fs = VISEUR.filter(fd => visible(fd, b.type));
      const body = h('div', { class: 'bfields', style: { marginTop: '14px' } });
      fs.forEach(([k, lab, , hint]) => {
        const inp = h('input', { type: 'text', maxlength: 120, value: (b.v || {})[k] || '', placeholder: hint || '', 'aria-label': lab });
        inp.addEventListener('input', () => saveField(k, inp.value.trim()));
        body.append(h('label', { class: 'bfield' }, h('span', { text: lab }), inp));
      });
      box.append(body);
      root.append(box);
    }

    SECTIONS.forEach((sec, si) => {
      const fs = sec.f.filter(fd => visible(fd, b.type)); if (!fs.length) return;
      const filled = fs.filter(fd => (b.v || {})[fd[0]]).length;
      const det = h('details', { class: 'item bsec' });
      det.append(h('summary', null, h('span', { class: 't', text: sec.t }), h('span', { class: 'muted small', text: filled + ' / ' + fs.length })));
      const body = h('div', { class: 'body bfields' });
      fs.forEach(([k, lab, , hint, kind]) => {
        const inp = h('input', { type: 'text', inputmode: kind === 'num' ? 'decimal' : 'text', maxlength: 120, value: (b.v || {})[k] || '', placeholder: hint || '', 'aria-label': lab });
        inp.addEventListener('input', () => saveField(k, inp.value.trim()));
        body.append(h('label', { class: 'bfield' }, h('span', { text: lab + (kind === 'num' && hint && !/^ex\./.test(hint) ? ' (' + hint + ')' : '') }), inp));
      });
      det.append(body); root.append(det);
    });

    // Journal des réglages
    {
      const det = h('details', { class: 'item bsec' });
      det.append(h('summary', null, h('span', { class: 't', text: 'Journal des réglages' }), h('span', { class: 'muted small', text: String((b.journal || []).length) })));
      const body = h('div', { class: 'body' });
      const txt = h('textarea', { rows: '2', maxlength: '500', placeholder: 'ex. Berger : +¼ de tour, flèches maintenant au centre à 18 m' });
      const list = h('div', { class: 'bjournal' });
      const paint = () => {
        CT.clear(list);
        const cur = load().find(x => x.id === b.id) || b;
        (cur.journal || []).slice().reverse().forEach(e => list.append(h('div', { class: 'bjrow' },
          h('div', { class: 'muted small', text: new Date(e.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) }),
          h('div', { text: e.t }),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Supprimer cette ligne', text: '×', onclick: () => { update(b.id, x => { x.journal = x.journal.filter(z => z.id !== e.id); }); paint(); } }))));
        if (!(cur.journal || []).length) list.append(h('p', { class: 'muted small', text: 'Aucune ligne pour l’instant.' }));
      };
      paint();
      body.append(txt, h('button', { type: 'button', class: 'btn soft block', style: { marginTop: '8px' }, text: 'Ajouter au journal', onclick: () => {
        const t = txt.value.trim(); if (!t) return;
        update(b.id, x => { (x.journal = x.journal || []).push({ id: CT.uid(), at: Date.now(), t }); }); txt.value = ''; paint();
      } }), list);
      det.append(body); root.append(det);
    }

    // Notes libres
    const notes = h('textarea', { rows: '3', maxlength: '3000', placeholder: 'Notes libres (sensations, matériel à changer…)' });
    notes.value = b.notes || '';
    notes.addEventListener('input', () => { clearTimeout(notesT); notesT = setTimeout(() => update(b.id, x => { x.notes = notes.value; }), 400); });
    notes.addEventListener('blur', () => { clearTimeout(notesT); update(b.id, x => { x.notes = notes.value; }); });
    root.append(h('div', { class: 'card' }, h('h3', { text: 'Notes' }), notes));

    root.append(h('div', { class: 'bstatus' }, status));
    root.append(h('div', { class: 'row2', style: { marginTop: '10px' } },
      h('button', { type: 'button', class: 'btn', text: 'Partager la fiche', onclick: () => { const cur = load().find(x => x.id === b.id); CT.shareText(textOf(cur), cur.nom); } }),
      h('button', { type: 'button', class: 'btn ghost', text: 'Renommer', onclick: () => renameSheet(b.id) })));
    root.append(h('button', { type: 'button', class: 'btn danger block', style: { marginTop: '10px' }, text: 'Supprimer cet arc', onclick: async () => {
      if (!(await CT.confirm('Supprimer « ' + b.nom + ' » ?', 'Tous ses réglages, ses hausses et son journal seront effacés de cet appareil.', 'Supprimer', true))) return;
      save(load().filter(x => x.id !== b.id)); openId = null; render();
    } }));
  }

  function renameSheet(id){
    const b = load().find(x => x.id === id); if (!b) return;
    const nom = h('input', { type: 'text', maxlength: 60, value: b.nom });
    CT.sheet({ title: 'Renommer l’arc', body: h('div', { class: 'field' }, h('label', { text: 'Nom' }), nom),
      buttons: [{ label: 'Annuler', kind: 'ghost', value: false }, { label: 'Enregistrer', onClick: () => { update(id, x => { x.nom = nom.value.trim() || x.nom; }); render(); } }] });
  }

  function render(){
    const root = CT.$('#view-arcs'); if (!root) return;
    if (flushArcs){ clearTimeout(saveT); flushArcs(); flushArcs = null; }
    CT.clear(root);
    const b = openId && load().find(x => x.id === openId);
    if (b) detailView(root, b); else { openId = null; listView(root); }
  }

  CT.arcsUI = { render, open(id){ openId = id; render(); } };
})();
