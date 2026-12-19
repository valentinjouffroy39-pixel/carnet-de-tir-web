/* Concours entre téléphones : tir compté, défis de l'appli, duels / élimination, classement par catégorie et par arc.
   Données partagées sur le serveur du club (CT.cloud) sous /concours/<code>. */
(function(){
  const CT = window.CT, h = CT.h;
  const ARCS = { classique: 'Classique', poulies: 'Poulies', nu: 'Arc nu' };
  const CATS = ['U11', 'U13', 'U15', 'U18', 'U21', 'S1', 'S2', 'S3'];
  const CAT_LABEL = { S1: 'Senior 1', S2: 'Senior 2', S3: 'Senior 3' };
  const SEXES = { F: 'Femme', H: 'Homme' };
  const PAD = [['10++', 10, 2], ['10+', 10, 1], ['10', 10, 0], ['9', 9, 0], ['8', 8, 0], ['7', 7, 0], ['6', 6, 0], ['5', 5, 0], ['4', 4, 0], ['3', 3, 0], ['2', 2, 0], ['1', 1, 0], ['M', 0, 0]];
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const lab = a => a.x === 2 ? '10++' : a.x === 1 ? '10+' : a.s === 0 ? 'M' : String(a.s);
  const sum = arr => arr.reduce((t, a) => t + a.s, 0);
  const toArr = o => Array.isArray(o) ? o : o && typeof o === 'object' ? Object.keys(o).filter(k => /^\d+$/.test(k)).sort((a, b) => a - b).map(k => o[k]) : [];
  const normVol = v => toArr(v).filter(a => a && isFinite(a.s)).map(a => ({ s: +a.s, x: +a.x || 0 }));
  const endsOf = a => { const arr = []; const o = a && a.ends; if (!o) return arr; const keys = Array.isArray(o) ? o.map((_, i) => i) : Object.keys(o).map(Number); keys.forEach(i => { const v = normVol(o[i]); if (v.length) arr[i] = v; }); return arr; };
  const catText = (c, s) => (CAT_LABEL[c] || c || '') + (s ? ' ' + (s === 'F' ? 'F' : 'H') : '');
  const games = () => (CT.defisGames || {});
  const DEFIS_OK = ['g300', 'g10', 'couleur', 'feu', 'mystere', 'sapin', 'hotte', 'traineau'];

  const prof = () => CT.pref.get('concoursProfil', { nom: '', cat: 'S1', sexe: 'H', arc: 'classique' });
  const myList = () => CT.pref.get('concoursList', []);
  function remember(code, nom){
    const l = myList().filter(x => x.code !== code); l.unshift({ code, nom, at: Date.now() }); CT.pref.set('concoursList', l.slice(0, 20));
  }

  /* ---------- Calculs ---------- */
  function perEnd(m){
    if (m.type === 'defi'){ const g = games()[m.defi]; return { ends: g ? g.ends : 6, per: g ? g.per : 3 }; }
    if (m.type === 'duel') return { ends: m.mode === 'cumul' ? 5 : 5, per: 3 };
    return { ends: (m.series || 1) * (m.volees || 10), per: m.fleches || 3 };
  }
  function scoreOf(a, m){
    const ends = endsOf(a), all = ends.filter(Boolean).flat();
    const r = { total: sum(all), tens: all.filter(x => x.s === 10).length, xs: all.filter(x => x.x >= 1).length, done: ends.filter(Boolean).length, n: all.length };
    if (m.type === 'defi'){
      const g = games()[m.defi], p = { pts: 0, lvl: 0 }, draws = toArr(m.draws);
      if (g) for (let i = 0; i < ends.length; i++){ if (!ends[i]) continue; if (g.over && p.pts === 100) break; p.pts += g.volley(p, ends[i], { draw: draws[i] }); }
      r.score = p.pts;
    } else r.score = r.total;
    return r;
  }
  const groupKey = (a, m) => m.cats ? (ARCS[a.arc] || a.arc) + ' · ' + catText(a.cat, a.sexe) : 'Tous';
  function ranking(d){
    const m = d.meta, arch = d.archers || {};
    const rows = Object.keys(arch).map(uid => Object.assign({ uid, a: arch[uid], g: groupKey(arch[uid], m) }, scoreOf(arch[uid], m)));
    // départage : total, puis nombre de 10, puis nombre de 10 intérieurs (FFTA, art. B.6.5.1)
    rows.sort((x, y) => y.score - x.score || y.tens - x.tens || y.xs - x.xs || y.total - x.total);
    return rows;
  }

  /* ---------- Tableau des duels ---------- */
  function bracket(d){
    const t = d.tableau; if (!t) return null;
    const seeds = toArr(t.seeds).map(x => x || null), forced = t.forced || {};
    const arch = d.archers || {}, m = d.meta;
    const rounds = [];
    let cur = [];
    for (let i = 0; i < seeds.length; i += 2) cur.push({ a: seeds[i], b: seeds[i + 1] });
    let r = 0;
    while (cur.length){
      cur.forEach((mt, i) => { mt.r = r; mt.i = i; mt.key = r + '_' + i; Object.assign(mt, matchResult(mt, arch, m, forced)); });
      rounds.push(cur);
      if (cur.length === 1) break;
      const next = [];
      for (let i = 0; i < cur.length; i += 2) next.push({ a: cur[i].winner || null, b: cur[i + 1].winner || null, waitA: !cur[i].winner, waitB: !cur[i + 1].winner });
      cur = next; r++;
    }
    return rounds;
  }
  function duelEnds(uid, key, arch){ const a = arch[uid]; return a && a.duels ? normVolList(a.duels[key]) : []; }
  function normVolList(o){ return toArr(o).map(normVol); }
  function matchResult(mt, arch, m, forced){
    const out = { sa: 0, sb: 0, ta: 0, tb: 0, sets: [], done: false, winner: null, barrage: false };
    if (mt.waitA || mt.waitB){ return out; }
    if (mt.a && !mt.b && !mt.waitB){ out.done = true; out.winner = mt.a; out.bye = true; return out; }
    if (mt.b && !mt.a && !mt.waitA){ out.done = true; out.winner = mt.b; out.bye = true; return out; }
    if (!mt.a && !mt.b) return out;
    if (forced[mt.key]){ out.done = true; out.winner = forced[mt.key]; out.forced = true; }
    const ea = duelEnds(mt.a, mt.key, arch), eb = duelEnds(mt.b, mt.key, arch);
    const n = Math.min(ea.length, eb.length, 5);
    for (let i = 0; i < n; i++){
      const x = sum(ea[i]), y = sum(eb[i]); out.ta += x; out.tb += y; out.sets.push([x, y]);
      if (m.mode === 'sets'){ if (x > y) out.sa += 2; else if (y > x) out.sb += 2; else { out.sa++; out.sb++; } if (out.sa >= 6 || out.sb >= 6) break; }
    }
    if (out.done) return out;
    if (m.mode === 'sets'){
      if (out.sa >= 6){ out.done = true; out.winner = mt.a; }
      else if (out.sb >= 6){ out.done = true; out.winner = mt.b; }
      else if (out.sa === 5 && out.sb === 5) out.barrage = true;
    } else if (out.sets.length === 5){
      if (out.ta > out.tb){ out.done = true; out.winner = mt.a; } else if (out.tb > out.ta){ out.done = true; out.winner = mt.b; } else out.barrage = true;
    }
    if (out.barrage){
      const ba = arch[mt.a] && arch[mt.a].bar && arch[mt.a].bar[mt.key], bb = arch[mt.b] && arch[mt.b].bar && arch[mt.b].bar[mt.key];
      out.ba = ba; out.bb = bb;
      if (ba && bb && (ba.s !== bb.s || (+ba.x || 0) !== (+bb.x || 0))){ out.done = true; out.winner = (ba.s > bb.s || (ba.s === bb.s && (+ba.x || 0) > (+bb.x || 0))) ? mt.a : mt.b; }
      else if (ba && bb) out.closest = true;   // égalité au barrage : l'organisateur désigne la flèche la plus proche du centre
    }
    return out;
  }
  const roundName = (r, total) => { const left = total - r; return left === 1 ? 'Finale' : left === 2 ? 'Demi-finales' : left === 3 ? 'Quarts de finale' : '1/' + Math.pow(2, left - 1) + ' de finale'; };

  /* ---------- État de l'écran ---------- */
  let page = 'home', code = null, data = null, unsub = null, tab = 'feuille', filt = 'Tous', buf = [], busy = false;
  const isOrga = () => data && data.meta && CT.cloud.uid && data.meta.createdBy === CT.cloud.uid;
  const me = () => data && data.archers && CT.cloud.uid ? data.archers[CT.cloud.uid] : null;

  function openComp(c){
    if (unsub){ unsub(); unsub = null; }
    code = c; data = null; page = 'comp'; tab = 'feuille'; buf = [];
    render();
    unsub = CT.cloud.listen('concours/' + c, tree => {
      data = tree;
      if (data && data.meta) remember(c, data.meta.nom);
      if (page === 'comp' && code === c) render(true);
    });
  }
  function leave(){ if (unsub){ unsub(); unsub = null; } page = 'home'; code = null; data = null; render(); }

  async function guard(fn){
    if (busy) return; busy = true;
    try { await fn(); } catch (e) { CT.toast('Connexion au serveur impossible : ' + (e && e.message ? e.message : 'réessayez')); }
    finally { busy = false; }
  }

  /* ---------- Rendu ---------- */
  function render(live){
    const root = CT.$('#view-concours'); if (!root) return;
    // ne pas casser une saisie en cours dans un champ texte lors d'une mise à jour en direct
    if (live && root.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const y = window.scrollY;
    CT.clear(root);
    if (!CT.cloud.configured()) return setupView(root);
    if (page === 'create') return createView(root);
    if (page === 'comp') { compView(root); if (live) window.scrollTo(0, y); return; }
    homeView(root);
  }

  function setupView(root){
    root.append(h('h2', { text: 'Concours' }));
    root.append(CT.duck('Pour faire des concours entre téléphones, le club a besoin d’un petit serveur gratuit (Firebase). Il se configure une seule fois : collez ici la configuration donnée par la console Firebase.', { cls: 'lead' }));
    const ta = h('textarea', { rows: '6', placeholder: 'const firebaseConfig = {\n  apiKey: "AIza…",\n  databaseURL: "https://…firebasedatabase.app",\n  …\n};' });
    root.append(h('div', { class: 'card' }, h('h3', { text: 'Configuration du serveur du club' }), ta,
      h('button', { type: 'button', class: 'btn block', style: { marginTop: '10px' }, text: 'Enregistrer', onclick: () => {
        const cfg = CT.cloud.parseConfig(ta.value);
        if (!cfg){ CT.toast('Configuration non reconnue : il faut apiKey et databaseURL'); return; }
        CT.cloud.setConfig(cfg); guard(async () => { await CT.cloud.ready(); CT.toast('Serveur du club connecté'); render(); });
      } })));
    const steps = [
      'Sur console.firebase.google.com, créez un projet (par ex. « archers-lacuzon »). Google Analytics n’est pas utile.',
      'Menu Créer › Authentication › Commencer › Mode de connexion : activez « Anonyme ».',
      'Menu Créer › Realtime Database › Créer une base de données, emplacement « Belgique (europe-west1) », mode verrouillé.',
      'Onglet Règles de la base : collez les règles fournies (fichier firebase-regles.json du dépôt), puis Publier.',
      'Paramètres du projet (roue dentée) › Vos applications › icône Web </> : enregistrez une appli, puis copiez le bloc firebaseConfig ici.'
    ];
    root.append(h('div', { class: 'card' }, h('h3', { text: 'Créer le serveur du club (une seule fois)' }),
      h('ol', { class: 'csteps' }, steps.map(t => h('li', { text: t })))));
    root.append(h('p', { class: 'foot', text: 'Une fois la configuration intégrée à l’appli du club, cette étape disparaît pour tout le monde. Le plan gratuit de Firebase suffit largement pour un club.' }));
  }

  function homeView(root){
    root.append(h('h2', { text: 'Concours' }));
    root.append(CT.duck('Organisez un concours entre les téléphones du club : chacun entre ses flèches sur son téléphone, et le classement se met à jour en direct pour tout le monde.', { cls: 'lead' }));
    // rejoindre
    const inp = h('input', { type: 'text', maxlength: 6, placeholder: 'CODE', autocapitalize: 'characters', autocomplete: 'off', class: 'ccode-in', 'aria-label': 'Code du concours' });
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    root.append(h('div', { class: 'card' }, h('h3', { text: 'Rejoindre un concours' }),
      h('p', { class: 'muted small', text: 'Demandez le code à l’organisateur.' }),
      h('div', { class: 'cjoin' }, inp, h('button', { type: 'button', class: 'btn', text: 'Rejoindre', onclick: () => guard(async () => {
        const c = inp.value.trim(); if (c.length !== 6){ CT.toast('Le code fait 6 caractères'); return; }
        await CT.cloud.ready();
        const m = await CT.cloud.get('concours/' + c + '/meta');
        if (!m){ CT.toast('Aucun concours avec ce code'); return; }
        openComp(c);
      }) }))));
    root.append(h('button', { type: 'button', class: 'btn soft block', style: { margin: '4px 0 14px' }, text: '+ Organiser un concours', onclick: () => { page = 'create'; render(); window.scrollTo(0, 0); } }));
    const l = myList();
    if (l.length){
      root.append(h('h3', { class: 'hhead', text: 'Mes concours' }));
      root.append(h('div', { class: 'blist' }, l.map(x => h('button', { type: 'button', class: 'bcard', onclick: () => guard(async () => { await CT.cloud.ready(); openComp(x.code); }) },
        h('span', { class: 'bi', 'aria-hidden': 'true', text: '🏆' }),
        h('span', { class: 'bt' }, h('b', { text: x.nom || 'Concours' }), h('span', { class: 'muted small', text: 'Code ' + x.code + ' · ' + new Date(x.at).toLocaleDateString('fr-FR') })),
        h('span', { class: 'chev', 'aria-hidden': 'true', text: '›' })))));
    }
  }

  /* ---------- Création ---------- */
  function createView(root){
    root.append(h('button', { type: 'button', class: 'back', style: { display: 'block' }, text: '‹ Concours', onclick: () => { page = 'home'; render(); } }));
    root.append(h('h2', { text: 'Organiser' }));
    const nom = h('input', { type: 'text', maxlength: 60, placeholder: 'ex. Concours de Noël du club' });
    let type = 'compte';
    const tsw = h('div', { class: 'seg mode-switch three', style: { position: 'static' } });
    const opts = h('div');
    const series = h('select', null, [1, 2, 3, 4].map(n => h('option', { value: String(n), text: n + (n > 1 ? ' séries' : ' série') })));
    const volees = h('select', null, [3, 5, 6, 8, 10, 12].map(n => h('option', { value: String(n), text: n + ' volées' })));
    const fleches = h('select', null, [3, 6].map(n => h('option', { value: String(n), text: n + ' flèches par volée' })));
    series.value = '2'; volees.value = '10';
    const defi = h('select', null, DEFIS_OK.filter(id => games()[id]).map(id => h('option', { value: id, text: games()[id].icon + ' ' + games()[id].t })));
    const mode = h('select', null, h('option', { value: 'sets', text: 'Sets (classique, arc nu) : premier à 6 points' }), h('option', { value: 'cumul', text: 'Points cumulés en 5 volées (poulies)' }));
    const cats = h('input', { type: 'checkbox', checked: true });
    const paintT = () => {
      CT.clear(tsw);
      [['compte', 'Tir compté'], ['defi', 'Défi'], ['duel', 'Duels']].forEach(([k, t]) => tsw.append(h('button', { type: 'button', class: 'opt', 'aria-pressed': String(k === type), text: t, onclick: () => { type = k; paintT(); } })));
      CT.clear(opts);
      if (type === 'compte') opts.append(h('div', { class: 'row3' }, series, volees, fleches),
        h('p', { class: 'muted small', text: 'Exemple : 2 séries de 10 volées de 3 flèches = 2×30 flèches (salle 18 m).' }));
      if (type === 'defi') opts.append(defi, h('p', { class: 'muted small', text: 'Tout le monde joue le même défi. Pour les défis à tirage (couleur, nombre mystère), le tirage est le même pour tous.' }));
      if (type === 'duel') opts.append(mode, h('p', { class: 'muted small', text: 'Duels à élimination directe (FFTA, art. B.6.1.4). Barrage à une flèche en cas d’égalité. Le tableau se crée une fois les archers inscrits.' }));
    };
    paintT();
    root.append(h('div', { class: 'card' },
      h('div', { class: 'field' }, h('label', { text: 'Nom du concours' }), nom),
      h('div', { class: 'field' }, h('label', { text: 'Format' }), tsw), opts,
      h('label', { class: 'check', style: { marginTop: '10px' } }, cats, h('span', { text: 'Classement par arc et par catégorie' }))));
    root.append(h('button', { type: 'button', class: 'btn block', text: 'Créer le concours', onclick: () => guard(async () => {
      await CT.cloud.ready();
      const meta = { nom: nom.value.trim() || 'Concours', type, createdBy: CT.cloud.uid, createdAt: Date.now(), status: 'ouvert', cats: cats.checked };
      if (type === 'compte'){ meta.series = +series.value; meta.volees = +volees.value; meta.fleches = +fleches.value; }
      if (type === 'defi'){
        meta.defi = defi.value; const g = games()[defi.value];
        if (g && g.draw){ meta.draws = []; for (let i = 0; i < (g.ends || 15); i++){ let v; do { v = g.draw(); } while (i && v === meta.draws[i - 1] && Math.random() < 0.7); meta.draws.push(v); } }
      }
      if (type === 'duel') meta.mode = mode.value;
      let c = null;
      for (let k = 0; k < 5 && !c; k++){ const t = Array.from({ length: 6 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join(''); if (!(await CT.cloud.get('concours/' + t + '/meta'))) c = t; }
      if (!c) throw new Error('code indisponible');
      await CT.cloud.set('concours/' + c + '/meta', meta);
      remember(c, meta.nom);
      openComp(c);
    }) }));
  }

  /* ---------- Un concours ---------- */
  function compView(root){
    root.append(h('div', { class: 'dhead' }, h('button', { type: 'button', class: 'back', text: '‹ Concours', onclick: leave })));
    if (!data || !data.meta){ root.append(h('p', { class: 'muted', text: data === null ? 'Connexion…' : 'Ce concours n’existe plus.' })); return; }
    const m = data.meta, closed = m.status === 'termine';
    root.append(h('h2', { text: m.nom }));
    const typeTxt = m.type === 'compte' ? (m.series > 1 ? m.series + ' × ' : '') + m.volees + ' volées de ' + m.fleches
      : m.type === 'defi' ? ((games()[m.defi] || {}).icon || '') + ' ' + ((games()[m.defi] || {}).t || 'Défi')
      : 'Duels · ' + (m.mode === 'sets' ? 'sets' : 'points cumulés');
    root.append(h('div', { class: 'ccode' }, h('div', null, h('span', { class: 'muted small', text: 'Code à donner aux archers' }), h('b', { text: code })),
      h('button', { type: 'button', class: 'btn small', text: 'Partager', onclick: () => CT.shareText('🏹 ' + m.nom + '\nRejoignez le concours dans Carnet de tir (Accueil › Concours) avec le code : ' + code, m.nom) })));
    root.append(h('div', { class: 'pills' }, h('span', { class: 'pill', text: typeTxt }), h('span', { class: 'pill', text: Object.keys(data.archers || {}).length + ' archer(s)' }),
      h('span', { class: 'pill' + (closed ? '' : ' live'), text: closed ? 'Terminé' : '● En direct' }), isOrga() ? h('span', { class: 'pill', text: 'Vous organisez' }) : null));

    const tabs = [['feuille', 'Ma feuille'], [m.type === 'duel' ? 'tableau' : 'classement', m.type === 'duel' ? 'Tableau' : 'Classement']];
    if (isOrga()) tabs.push(['orga', 'Organisation']);
    if (!tabs.some(t => t[0] === tab)) tab = 'feuille';
    root.append(h('div', { class: 'seg mode-switch' + (tabs.length === 3 ? ' three' : ''), style: { position: 'static' } }, tabs.map(([k, t]) => h('button', { type: 'button', class: 'opt', 'aria-pressed': String(k === tab), text: t, onclick: () => { tab = k; buf = []; render(); } }))));
    if (tab === 'feuille') feuille(root, m, closed);
    else if (tab === 'classement') classement(root, m);
    else if (tab === 'tableau') tableau(root, m);
    else orga(root, m);
  }

  function joinForm(root, m){
    const p = prof();
    const nom = h('input', { type: 'text', maxlength: 40, value: p.nom, placeholder: 'Prénom Nom' });
    const arc = h('select', null, Object.entries(ARCS).map(([k, t]) => h('option', { value: k, text: t }))); arc.value = p.arc;
    const cat = h('select', null, CATS.map(c => h('option', { value: c, text: CAT_LABEL[c] || c }))); cat.value = p.cat;
    const sexe = h('select', null, Object.entries(SEXES).map(([k, t]) => h('option', { value: k, text: t }))); sexe.value = p.sexe;
    root.append(h('div', { class: 'card' }, h('h3', { text: 'S’inscrire' }),
      h('div', { class: 'field' }, h('label', { text: 'Nom affiché' }), nom),
      h('div', { class: 'row3' }, arc, cat, sexe),
      h('button', { type: 'button', class: 'btn block', style: { marginTop: '10px' }, text: 'Je participe', onclick: () => guard(async () => {
        const n = nom.value.trim(); if (!n){ CT.toast('Indiquez votre nom'); return; }
        const pr = { nom: n, arc: arc.value, cat: cat.value, sexe: sexe.value }; CT.pref.set('concoursProfil', pr);
        await CT.cloud.update('concours/' + code + '/archers/' + CT.cloud.uid, Object.assign({ at: Date.now() }, pr));
      }) })));
  }

  function pad(per, onOk, okText){
    const cur = h('div', { class: 'dbuf' });
    for (let i = 0; i < per; i++){ const a = buf[i]; cur.append(h('span', { class: 'dslot' + (a ? ' on v' + a.s : ''), text: a ? lab(a) : '·' })); }
    cur.append(h('span', { class: 'dtot num', text: buf.length ? String(sum(buf)) : '' }));
    const keys = h('div', { class: 'dpad' }, PAD.map(([t, s, x]) => h('button', { type: 'button', class: 'btn soft dkey v' + s, text: t, disabled: buf.length >= per,
      onclick: () => { buf.push({ s, x }); buf.sort((a, b) => b.s - a.s || b.x - a.x); render(); } })));
    const ok = h('button', { type: 'button', class: 'btn block', text: buf.length === per ? okText : 'Entrez ' + (per - buf.length) + ' flèche' + (per - buf.length > 1 ? 's' : ''), disabled: buf.length !== per, onclick: () => guard(async () => { await onOk(buf.slice()); buf = []; render(); }) });
    const und = h('button', { type: 'button', class: 'btn ghost', text: '↶', 'aria-label': 'Retirer la dernière flèche', disabled: !buf.length, onclick: () => { buf.pop(); render(); } });
    return h('div', null, cur, keys, h('div', { class: 'dok' }, und, ok));
  }

  function feuille(root, m, closed){
    const mine = me();
    if (!mine){ if (closed) root.append(h('p', { class: 'muted', text: 'Le concours est terminé.' })); else joinForm(root, m); return; }
    root.append(h('p', { class: 'muted small', text: mine.nom + ' · ' + (ARCS[mine.arc] || '') + ' · ' + catText(mine.cat, mine.sexe) }));
    if (m.type === 'duel') return feuilleDuel(root, m, closed, mine);
    const { ends, per } = perEnd(m), my = endsOf(mine), done = my.filter(Boolean).length, sc = scoreOf(mine, m);
    const g = m.type === 'defi' ? games()[m.defi] : null;
    // feuille de marque
    const sheet = h('div', { class: 'csheet' });
    my.forEach((v, i) => { if (!v) return; sheet.append(h('div', { class: 'mvol' }, h('span', { class: 'n muted small', text: 'V' + (i + 1) }),
      h('span', { class: 'as' }, v.map(a => h('span', { class: 'dslot sm on v' + a.s, text: lab(a) }))), h('span', { class: 'num t', text: String(sum(v)) }),
      i === done - 1 && !closed ? h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Corriger la volée ' + (i + 1), text: '✎', onclick: () => guard(async () => { buf = v.slice(); await CT.cloud.remove('concours/' + code + '/archers/' + CT.cloud.uid + '/ends/' + i); }) }) : h('span'))); });
    root.append(h('div', { class: 'card' }, h('div', { class: 'cscore' },
      h('div', null, h('span', { class: 'muted small', text: m.type === 'defi' ? 'Score du défi' : 'Total' }), h('b', { class: 'num', text: String(sc.score) })),
      h('div', null, h('span', { class: 'muted small', text: 'Volées' }), h('b', { class: 'num', text: done + ' / ' + ends })),
      m.type === 'compte' ? h('div', null, h('span', { class: 'muted small', text: '10 · 10+' }), h('b', { class: 'num', text: sc.tens + ' · ' + sc.xs })) : null), sheet));
    if (closed){ root.append(h('p', { class: 'muted', text: 'Le concours est terminé : la saisie est fermée.' })); return; }
    if (done >= ends){ root.append(CT.duck('Toutes vos volées sont saisies. Bravo ! Suivez le classement en direct.', { mood: 'cheer', small: true })); return; }
    let consigne = 'Volée ' + (done + 1) + ' / ' + ends;
    if (g && g.target){ const p = { pts: 0, lvl: 0 }; const draws = toArr(m.draws); my.forEach((v, i) => { if (v) p.pts += g.volley(p, v, { draw: draws[i] }); }); consigne += ' — ' + g.target({ draw: draws[done], players: [] }, p); }
    if (g && g.over && sc.score === 100){ root.append(CT.duck('100 pile ! Vous avez livré tous les cadeaux.', { mood: 'cheer', small: true })); return; }
    root.append(CT.duck(consigne, { small: true, mood: 'calm' }));
    root.append(h('div', { class: 'card' }, pad(per, v => CT.cloud.set('concours/' + code + '/archers/' + CT.cloud.uid + '/ends/' + done, v), 'Valider la volée ' + (done + 1))));
  }

  function feuilleDuel(root, m, closed, mine){
    const uid = CT.cloud.uid, rounds = bracket(data);
    if (!rounds){ root.append(CT.duck('Le tableau n’est pas encore créé. L’organisateur le lancera quand tout le monde sera inscrit.', { small: true })); return; }
    let mt = null;
    rounds.forEach(r => r.forEach(x => { if ((x.a === uid || x.b === uid) && !x.waitA && !x.waitB) mt = x; }));
    if (!mt){ root.append(CT.duck('Vous n’avez pas de duel pour le moment.', { small: true })); return; }
    const total = rounds.length, iamA = mt.a === uid, opp = iamA ? mt.b : mt.a, arch = data.archers || {};
    const oppName = opp ? (arch[opp] || {}).nom || '?' : 'personne (qualifié d’office)';
    root.append(h('h3', { class: 'hhead', text: roundName(mt.r, total) + ' · contre ' + oppName }));
    if (mt.done){
      root.append(CT.duck(mt.winner === uid ? (mt.r === total - 1 ? 'Vous remportez la finale ! Piou piou !' : 'Duel gagné ! Attendez votre prochain adversaire.') : 'Duel perdu. Bravo pour ce match, et merci pour le spectacle !', { mood: mt.winner === uid ? 'cheer' : 'calm', small: true }));
      if (mt.winner === uid || mt.bye) return;
      return;
    }
    const myE = duelEnds(uid, mt.key, arch), opE = opp ? duelEnds(opp, mt.key, arch) : [];
    const line = h('div', { class: 'csets' });
    for (let i = 0; i < Math.max(myE.length, opE.length); i++){
      line.append(h('div', { class: 'mvol' }, h('span', { class: 'n muted small', text: (m.mode === 'sets' ? 'Set ' : 'V') + (i + 1) }),
        h('span', { class: 'num', text: myE[i] ? String(sum(myE[i])) : '…' }), h('span', { class: 'muted', text: 'contre' }), h('span', { class: 'num', text: opE[i] ? String(sum(opE[i])) : '…' })));
    }
    const head = m.mode === 'sets' ? (iamA ? mt.sa : mt.sb) + ' – ' + (iamA ? mt.sb : mt.sa) + ' (points de set)' : (iamA ? mt.ta : mt.tb) + ' – ' + (iamA ? mt.tb : mt.ta) + ' (points)';
    root.append(h('div', { class: 'card' }, h('div', { class: 'cscore' }, h('div', null, h('span', { class: 'muted small', text: 'Score' }), h('b', { class: 'num', text: head }))), line));
    if (closed) return;
    if (mt.barrage){
      const mineBar = arch[uid] && arch[uid].bar && arch[uid].bar[mt.key];
      if (mt.closest){ root.append(CT.duck('Égalité au barrage : l’organisateur désigne la flèche la plus près du centre.', { small: true })); return; }
      if (mineBar){ root.append(CT.duck('Flèche de barrage enregistrée : ' + lab(mineBar) + '. On attend votre adversaire.', { small: true })); return; }
      root.append(CT.duck('Égalité : barrage à une flèche !', { small: true, mood: 'calm' }));
      root.append(h('div', { class: 'card' }, pad(1, v => CT.cloud.set('concours/' + code + '/archers/' + uid + '/bar/' + mt.key, v[0]), 'Valider la flèche de barrage')));
      return;
    }
    const maxEnds = 5;
    if (myE.length > opE.length){ root.append(CT.duck('Volée enregistrée. On attend ' + oppName + '.', { small: true })); return; }
    if (myE.length >= maxEnds) return;
    root.append(CT.duck((m.mode === 'sets' ? 'Set ' : 'Volée ') + (myE.length + 1) + ' : à vous de tirer.', { small: true, mood: 'calm' }));
    root.append(h('div', { class: 'card' }, pad(3, v => CT.cloud.set('concours/' + code + '/archers/' + uid + '/duels/' + mt.key + '/' + myE.length, v), 'Valider')));
  }

  function classement(root, m){
    const rows = ranking(data), groups = ['Tous'].concat([...new Set(rows.map(r => r.g))].filter(g => g !== 'Tous').sort());
    if (!groups.includes(filt)) filt = 'Tous';
    if (m.cats && groups.length > 2) root.append(h('div', { class: 'chips', style: { margin: '10px 0' } }, groups.map(g => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(g === filt), text: g, onclick: () => { filt = g; render(); } }))));
    const { ends } = perEnd(m);
    const shown = filt === 'Tous' ? rows : rows.filter(r => r.g === filt);
    if (!shown.length){ root.append(h('p', { class: 'muted', text: 'Personne n’est encore inscrit.' })); return; }
    const body = shown.map((r, i) => h('tr', { class: r.uid === CT.cloud.uid ? 'on' : '' },
      h('td', { class: 'num', text: String(i + 1) }),
      h('th', null, h('div', { text: r.a.nom }), h('div', { class: 'muted small', text: (ARCS[r.a.arc] || '') + ' · ' + catText(r.a.cat, r.a.sexe) })),
      h('td', { class: 'num b', text: String(r.score) }),
      m.type === 'compte' ? h('td', { class: 'num', text: r.tens + '·' + r.xs }) : null,
      h('td', { class: 'num muted', text: r.done + '/' + ends })));
    root.append(h('div', { class: 'rtab-wrap', style: { marginTop: '10px' } }, h('table', { class: 'rtab dboard crank' },
      h('thead', null, h('tr', null, h('th', { text: '#' }), h('th', { text: 'Archer' }), h('th', { text: m.type === 'defi' ? 'Score' : 'Total' }), m.type === 'compte' ? h('th', { text: '10·10+' }) : null, h('th', { text: 'Volées' }))),
      h('tbody', null, body))));
    if (m.type === 'compte') root.append(h('p', { class: 'foot', text: 'Égalité : le plus grand nombre de 10, puis de 10 intérieurs (10+) départage (FFTA, art. B.6.5.1).' }));
  }

  function tableau(root, m){
    const rounds = bracket(data), arch = data.archers || {};
    const nm = u => u ? ((arch[u] || {}).nom || '?') : '—';
    if (!rounds){
      root.append(h('p', { class: 'muted', style: { marginTop: '10px' }, text: Object.keys(arch).length + ' archer(s) inscrit(s). ' + (isOrga() ? 'Créez le tableau depuis l’onglet Organisation.' : 'L’organisateur va créer le tableau.') }));
      root.append(h('div', { class: 'blist' }, Object.values(arch).map(a => h('div', { class: 'muted small', text: '· ' + a.nom + ' (' + (ARCS[a.arc] || '') + ')' }))));
      return;
    }
    rounds.forEach((r, ri) => {
      root.append(h('h3', { class: 'hhead', text: roundName(ri, rounds.length) }));
      r.forEach(mt => {
        const sc = m.mode === 'sets' ? [mt.sa, mt.sb] : [mt.ta, mt.tb];
        const row = (u, s, w) => h('div', { class: 'cm-row' + (w ? ' win' : '') }, h('span', { text: (mt.waitA && u === mt.a) || (mt.waitB && u === mt.b) ? 'en attente' : nm(u) }), h('b', { class: 'num', text: mt.bye || (!mt.sets.length && !mt.done) ? '' : String(s) }));
        const card = h('div', { class: 'cmatch' + (mt.done ? ' done' : '') }, row(mt.a, sc[0], mt.winner && mt.winner === mt.a), row(mt.b, sc[1], mt.winner && mt.winner === mt.b));
        if (mt.barrage && mt.done && mt.ba && mt.bb) card.append(h('div', { class: 'muted small', text: 'Barrage : ' + nm(mt.a) + ' ' + lab(mt.ba) + ' · ' + nm(mt.b) + ' ' + lab(mt.bb) + (mt.forced ? ' (flèche la plus proche du centre)' : '') }));
        if (mt.barrage && !mt.done) card.append(h('div', { class: 'muted small', text: 'Barrage' + (mt.ba ? ' · ' + nm(mt.a) + ' ' + lab(mt.ba) : '') + (mt.bb ? ' · ' + nm(mt.b) + ' ' + lab(mt.bb) : '') }));
        if (isOrga() && mt.a && mt.b && !mt.done && (mt.closest || mt.barrage)) card.append(h('div', { class: 'row2', style: { marginTop: '6px' } },
          [mt.a, mt.b].map(u => h('button', { type: 'button', class: 'btn small ghost', text: 'Gagnant : ' + nm(u), onclick: () => guard(() => CT.cloud.set('concours/' + code + '/tableau/forced/' + mt.key, u)) }))));
        root.append(card);
      });
    });
  }

  function orga(root, m){
    const arch = data.archers || {}, closed = m.status === 'termine';
    root.append(h('div', { class: 'card', style: { marginTop: '10px' } }, h('h3', { text: 'Déroulement' }),
      h('button', { type: 'button', class: 'btn block', text: closed ? 'Rouvrir la saisie' : 'Terminer le concours', onclick: () => guard(() => CT.cloud.update('concours/' + code + '/meta', { status: closed ? 'ouvert' : 'termine' })) }),
      h('p', { class: 'muted small', text: closed ? 'La saisie est fermée, le classement est figé.' : 'Terminer ferme la saisie pour tout le monde.' })));
    if (m.type === 'duel'){
      const has = !!data.tableau;
      root.append(h('div', { class: 'card' }, h('h3', { text: 'Tableau des duels' }),
        h('p', { class: 'muted small', text: Object.keys(arch).length + ' archer(s) inscrit(s).' + (has ? ' Recréer le tableau efface les duels en cours.' : '') }),
        h('div', { class: 'row2' },
          h('button', { type: 'button', class: 'btn', text: has ? 'Retirer au sort' : 'Tirage au sort', onclick: () => makeTable(true, has) }),
          h('button', { type: 'button', class: 'btn ghost', text: 'Ordre d’inscription', onclick: () => makeTable(false, has) }))));
    }
    root.append(h('div', { class: 'card' }, h('h3', { text: 'Archers' }),
      Object.keys(arch).length ? h('div', null, Object.keys(arch).map(u => h('div', { class: 'mvol' }, h('span'), h('span', { text: arch[u].nom + ' · ' + (ARCS[arch[u].arc] || '') + ' · ' + catText(arch[u].cat, arch[u].sexe) }), h('span'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer ' + arch[u].nom, text: '×', onclick: async () => {
          if (!(await CT.confirm('Retirer ' + arch[u].nom + ' ?', 'Ses flèches seront effacées du concours.', 'Retirer', true))) return;
          guard(() => CT.cloud.remove('concours/' + code + '/archers/' + u));
        } })))) : h('p', { class: 'muted small', text: 'Personne pour l’instant.' })));
  }
  async function makeTable(random, has){
    if (has && !(await CT.confirm('Recréer le tableau ?', 'Les duels en cours seront effacés.', 'Recréer', true))) return;
    const ids = Object.keys((data.archers || {})).sort((a, b) => (data.archers[a].at || 0) - (data.archers[b].at || 0));
    if (ids.length < 2){ CT.toast('Il faut au moins 2 archers'); return; }
    if (random) for (let i = ids.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    let size = 2; while (size < ids.length) size *= 2;
    // les exempts (places vides) sont répartis pour que personne ne rencontre un exempt au même tour qu'un autre
    const seeds = new Array(size).fill(''), byes = size - ids.length;
    let k = 0;
    for (let i = 0; i < size / 2; i++){ seeds[2 * i] = ids[k++] || ''; seeds[2 * i + 1] = i < size / 2 - byes ? (ids[k++] || '') : ''; }
    guard(async () => {
      const upd = { tableau: { seeds, forced: null, at: Date.now() } };
      if (has) Object.keys(data.archers).forEach(u => { upd['archers/' + u + '/duels'] = null; upd['archers/' + u + '/bar'] = null; });
      await CT.cloud.update('concours/' + code, upd);
      tab = 'tableau'; render();
    });
  }

  CT.concoursUI = { render(){ if (page === 'comp' && !code) page = 'home'; render(); } };
})();
