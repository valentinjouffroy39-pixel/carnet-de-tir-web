/* Défis d'entraînement : jeux de score (seul ou à plusieurs sur un téléphone), records et badges, avec Pioupiou */
(function(){
  const CT = window.CT, h = CT.h;
  const KEY = 'defis';
  const data = () => { const d = CT.pref.get(KEY, null) || {}; d.records = d.records || {}; d.history = d.history || []; d.stats = d.stats || {}; return d; };
  const save = d => CT.pref.set(KEY, d);

  /* ---------- Les jeux ---------- */
  const GAMES = {
    g300: { t: 'Le 300', icon: '🎯', st: '10 volées de 3 flèches, total sur 300.', how: 'Faites le meilleur total possible. Votre record personnel est gardé sur ce téléphone.', ends: 10, per: 3, multi: true, volley: (p, vol) => vol.reduce((t, a) => t + a.s, 0) },
    g10:  { t: 'Chasse aux 10', icon: '🟡', st: '6 volées de 3 flèches : on ne compte que les 10.', how: 'Chaque 10 rapporte 1 point (10+ et 10++ compris). À égalité, le total des points départage.', ends: 6, per: 3, multi: true, volley: (p, vol) => vol.filter(a => a.s === 10).length },
    ech:  { t: 'L’échelle', icon: '🪜', st: 'Un palier à franchir à chaque volée, 3 vies.', how: 'Départ à 21 points pour 3 flèches. Volée réussie : le palier monte d’un point. Volée ratée : une vie en moins. Le score est le dernier palier franchi.', per: 3, multi: true },
    // Précision
    couleur: { cat: 'prec', t: 'Une seule couleur', icon: '🎨', st: 'Pioupiou tire une couleur au sort à chaque volée.', how: 'À chaque volée, une couleur est imposée (jaune, rouge, bleu, noir ou blanc). Chaque flèche dans cette couleur rapporte 1 point. 6 volées de 3 flèches.', ends: 6, per: 3, multi: true,
      draw: () => COLORS[Math.floor(Math.random() * COLORS.length)],
      target: G => 'Couleur imposée : ' + G.draw.toUpperCase(),
      volley: (p, vol, G) => vol.filter(a => col(a.s) === G.draw).length },
    feu: { cat: 'prec', t: 'Le feu tricolore', icon: '🚦', st: 'Une flèche dans le jaune, une dans le rouge, une dans le bleu.', how: 'À chaque volée, visez une flèche dans le jaune, une dans le rouge et une dans le bleu. 1 point par couleur touchée, +2 si les trois y sont. 6 volées de 3 flèches.', ends: 6, per: 3, multi: true,
      target: () => 'Jaune, rouge et bleu : une flèche dans chaque couleur',
      volley: (p, vol) => { const c = new Set(vol.map(a => col(a.s)).filter(x => x === 'jaune' || x === 'rouge' || x === 'bleu')); return c.size + (c.size === 3 ? 2 : 0); } },
    mystere: { cat: 'prec', t: 'Le nombre mystère', icon: '🔢', st: 'Visez exactement la valeur annoncée.', how: 'À chaque volée, Pioupiou annonce une valeur entre 5 et 10. Flèche sur la valeur exacte : 3 points. Une zone à côté : 1 point. 6 volées de 3 flèches.', ends: 6, per: 3, multi: true,
      draw: () => 5 + Math.floor(Math.random() * 6),
      target: G => 'Valeur à viser : ' + G.draw,
      volley: (p, vol, G) => vol.reduce((t, a) => t + (a.s === G.draw ? 3 : a.s && Math.abs(a.s - G.draw) === 1 ? 1 : 0), 0) },
    // Spécial Noël
    sapin: { cat: 'noel', t: 'Le sapin de Noël', icon: '🎄', st: 'Montez le sapin couleur par couleur jusqu’à l’étoile.', how: 'On grimpe le sapin de la base à l’étoile : blanc, noir, bleu, rouge, puis jaune (l’étoile). Chaque flèche dans la couleur de la branche suivante fait monter d’un étage. Une fois l’étoile atteinte, chaque flèche dans le jaune accroche une guirlande (+1). 5 volées de 3 flèches.', ends: 5, per: 3, multi: true,
      target: (G, p) => (p.lvl || 0) < 5 ? 'Branche suivante : ' + TREE[p.lvl || 0].toUpperCase() : 'Étoile atteinte ! Jaune = guirlande',
      volley: (p, vol) => {
        const left = vol.map(a => col(a.s)); let pts = 0; p.lvl = p.lvl || 0;
        let moved = true;
        while (moved){ moved = false; if (p.lvl < 5){ const i = left.indexOf(TREE[p.lvl]); if (i >= 0){ left.splice(i, 1); p.lvl++; pts++; moved = true; } } }
        if (p.lvl >= 5){ const y = left.filter(x => x === 'jaune').length; pts += y; }
        return pts;
      } },
    hotte: { cat: 'noel', t: 'La hotte du Père Noël', icon: '🎁', st: 'Remplissez la hotte : plus c’est près du centre, plus le cadeau est gros.', how: 'Chaque flèche apporte un cadeau : 10++ = 5, 10+ = 4, 10 = 3, 9 = 2, 8 = 1. Le reste ne rentre pas dans la hotte. 6 volées de 3 flèches.', ends: 6, per: 3, multi: true,
      volley: (p, vol) => vol.reduce((t, a) => t + (a.s === 10 ? 3 + (a.x || 0) : a.s === 9 ? 2 : a.s === 8 ? 1 : 0), 0) },
    traineau: { cat: 'noel', t: 'La course des traîneaux', icon: '🛷', st: 'Arrivez pile à 100 points pour livrer les cadeaux.', how: 'On additionne les volées pour arriver exactement à 100. Si une volée fait dépasser 100, le traîneau dérape : elle ne compte pas. Le premier à 100 pile gagne (la volée en cours se termine pour tout le monde). 15 volées au plus.', ends: 15, per: 3, multi: true,
      target: (G, p) => 'Il reste ' + (100 - (p.pts || 0)) + ' points à faire',
      volley: (p, vol) => { const t = sum(vol); return (p.pts || 0) + t > 100 ? 0 : t; },
      over: G => G.players.some(p => p.pts === 100) },
    duel: { t: 'Duel aux sets', icon: '⚔️', st: 'À deux, système de sets des duels en arc classique.', how: 'Sets de 3 flèches : 2 points de set au gagnant du set, 1 chacun en cas d’égalité. Le premier à 6 points de set gagne. À 5-5 : barrage à une flèche (FFTA, Règlements 2027, art. B.6.1.4.1).', per: 3, multi: true, two: true }
  };
  const COLORS = ['jaune', 'rouge', 'bleu', 'noir', 'blanc'];
  const TREE = ['blanc', 'noir', 'bleu', 'rouge', 'jaune'];
  const col = v => v >= 9 ? 'jaune' : v >= 7 ? 'rouge' : v >= 5 ? 'bleu' : v >= 3 ? 'noir' : v >= 1 ? 'blanc' : null;
  const CATS = [['score', 'Jeux de score'], ['prec', 'Jeux de précision'], ['noel', 'Spécial Noël 🎄']];
  const PAD = [['10++', 10, 2], ['10+', 10, 1], ['10', 10, 0], ['9', 9, 0], ['8', 8, 0], ['7', 7, 0], ['6', 6, 0], ['5', 5, 0], ['4', 4, 0], ['3', 3, 0], ['2', 2, 0], ['1', 1, 0], ['M', 0, 0]];
  const lab = a => a.x === 2 ? '10++' : a.x === 1 ? '10+' : a.s === 0 ? 'M' : String(a.s);
  const sum = arr => arr.reduce((t, a) => t + a.s, 0);

  /* ---------- Partage ---------- */
  CT.shareText = async function(text, title){
    try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share; if (P){ await P.share({ title: title || 'Carnet de tir', text }); return; } } catch (e) {}
    try { if (navigator.share){ await navigator.share({ title: title || 'Carnet de tir', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); CT.toast('Résultat copié : collez-le où vous voulez'); } catch (e) { CT.toast('Partage impossible sur cet appareil'); }
  };

  /* ---------- Partie en cours ---------- */
  let G = null;     // { id, players:[{n, ends:[[a..]], lives, step, best, sets, out}], cur, end, buf:[], done, barrage }

  function start(id, names){
    const g = GAMES[id];
    G = { id, at: Date.now(), cur: 0, end: 0, buf: [], done: false,
      players: names.map(n => ({ n, ends: [], lives: 3, step: 21, best: 0, sets: 0, out: false, pts: 0, lvl: 0 })) };
    if (g.draw) G.draw = g.draw();
    render();
    window.scrollTo(0, 0);
  }
  function activeIdx(){ return G.players.map((p, i) => i).filter(i => !G.players[i].out); }
  function nextTurn(){
    const g = GAMES[G.id];
    const act = activeIdx();
    // joueur suivant encore en jeu dans cette volée
    const after = act.filter(i => i > G.cur);
    if (after.length){ G.cur = after[0]; return; }
    // fin de la volée pour tout le monde
    G.end++;
    if (G.id === 'duel'){
      const [a, b] = G.players, ea = sum(a.ends[a.ends.length - 1]), eb = sum(b.ends[b.ends.length - 1]);
      if (ea > eb) a.sets += 2; else if (eb > ea) b.sets += 2; else { a.sets++; b.sets++; }
      if (a.sets >= 6 || b.sets >= 6) return finish();
      if (a.sets === 5 && b.sets === 5){ G.barrage = true; }
    }
    if (g.over && g.over(G)) return finish();
    if (g.ends && G.end >= g.ends) return finish();
    if (g.draw){ let d; do { d = g.draw(); } while (d === G.draw && Math.random() < 0.7); G.draw = d; }
    if (G.id === 'ech' && !activeIdx().length) return finish();
    G.cur = activeIdx()[0];
  }
  function validate(){
    const g = GAMES[G.id], p = G.players[G.cur], per = G.barrage ? 1 : g.per;
    if (G.buf.length !== per) return;
    const vol = G.buf.slice(); G.buf = [];
    if (G.barrage){
      p.bar = vol[0];
      const others = G.players.filter(q => !q.bar);
      if (others.length){ G.cur = G.players.indexOf(others[0]); return render(); }
      const [a, b] = G.players;
      if (a.bar.s !== b.bar.s || a.bar.x !== b.bar.x){
        const win = (a.bar.s > b.bar.s || (a.bar.s === b.bar.s && a.bar.x > b.bar.x)) ? a : b;
        win.sets++; return finish();
      }
      return closestSheet();
    }
    p.ends.push(vol);
    if (g.volley){ const add = g.volley(p, vol, G); p.pts = (p.pts || 0) + add; p.last = add; }
    if (G.id === 'ech'){
      const t = sum(vol);
      if (t >= p.step){ p.best = p.step; p.step = Math.min(30, p.step + 1); if (p.best === 30) p.out = true; }
      else { p.lives--; if (p.lives <= 0) p.out = true; }
    }
    nextTurn(); render();
  }
  function closestSheet(){
    const [a, b] = G.players;
    let sh;
    const pick = w => { w.sets++; sh.close(true); finish(); };
    sh = CT.sheet({ title: 'Barrage : égalité', body: h('div', null,
      h('p', { text: 'Les deux flèches ont la même valeur : la flèche la plus près du centre gagne. Laquelle ?' }),
      h('div', { class: 'row2' },
        h('button', { type: 'button', class: 'btn', text: a.n, onclick: () => pick(a) }),
        h('button', { type: 'button', class: 'btn', text: b.n, onclick: () => pick(b) }))) });
  }

  function score(p){
    if (G.id === 'g10') return p.ends.flat().filter(a => a.s === 10).length;
    if (G.id === 'ech') return p.best;
    if (G.id === 'duel') return p.sets;
    if (GAMES[G.id].volley) return p.pts || 0;
    return sum(p.ends.flat());
  }
  const tiebreak = p => sum(p.ends.flat());
  function ranking(){
    return G.players.slice().sort((a, b) => score(b) - score(a) || tiebreak(b) - tiebreak(a));
  }
  function finish(){
    G.done = true; G.barrage = false;
    const d = data(), g = GAMES[G.id];
    const res = ranking().map(p => ({ n: p.n, sc: score(p), tot: tiebreak(p), arrows: p.ends.flat().length }));
    G.newRecord = false;
    G.players.forEach(p => {
      const sc = score(p);
      if (G.id === 'duel') return;
      const rec = d.records[G.id];
      if (!rec || sc > rec.sc){ d.records[G.id] = { sc, n: p.n, at: Date.now() }; G.newRecord = true; }
    });
    // statistiques pour les badges
    const st = d.stats;
    st.games = (st.games || 0) + 1;
    G.players.forEach(p => p.ends.forEach(e => { if (e.length === 3 && sum(e) === 30) st.perfect = (st.perfect || 0) + 1; }));
    const all = G.players.flatMap(p => p.ends.flat());
    if (all.some(a => a.s === 10)) st.ten = 1;
    if (all.some(a => a.x >= 1)) st.x1 = 1;
    if (all.some(a => a.x === 2)) st.x2 = 1;
    if (G.id === 'duel') st.duels = (st.duels || 0) + 1;
    if (G.id === 'ech') st.ladder = Math.max(st.ladder || 0, ...G.players.map(p => p.best));
    if (GAMES[G.id].cat === 'noel') st.noel = (st.noel || 0) + 1;
    if (G.id === 'g300') st.best300 = Math.max(st.best300 || 0, ...G.players.map(p => score(p)));
    if (G.players.length > 1) st.multi = (st.multi || 0) + 1;
    d.history.unshift({ id: G.id, at: Date.now(), res });
    d.history = d.history.slice(0, 30);
    save(d);
    render();
  }

  /* ---------- Saisie des joueurs ---------- */
  function setup(id){
    const g = GAMES[id];
    const last = CT.pref.get('defisPlayers', ['Moi']);
    const list = h('div', { class: 'dplayers' });
    const rows = [];
    const add = v => {
      if (rows.length >= (g.two ? 2 : 6)) return;
      const inp = h('input', { type: 'text', maxlength: 24, value: v || '', placeholder: 'Joueur ' + (rows.length + 1), 'aria-label': 'Nom du joueur ' + (rows.length + 1) });
      const row = h('div', { class: 'drow' }, inp, h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer ce joueur', text: '×', onclick: () => { if (rows.length <= 1) return; rows.splice(rows.indexOf(inp), 1); row.remove(); } }));
      rows.push(inp); list.append(row);
    };
    const init = g.two ? [last[0] || 'Moi', last[1] || ''] : last.slice(0, 6);
    init.forEach(add);
    const addBtn = h('button', { type: 'button', class: 'btn ghost small', text: '+ Ajouter un joueur', onclick: () => add('') });
    CT.sheet({ title: g.icon + ' ' + g.t, body: h('div', null,
      h('p', { class: 'muted small', text: g.how }),
      h('div', { class: 'lbl', style: { margin: '10px 0 6px' }, text: g.two ? 'Les deux duellistes' : 'Joueurs (seul ou jusqu’à 6 sur ce téléphone)' }),
      list, g.two ? null : addBtn),
      buttons: [{ label: 'Annuler', kind: 'ghost', value: false }, { label: 'C’est parti !', onClick: () => {
        const names = rows.map((r, i) => r.value.trim() || 'Joueur ' + (i + 1));
        if (g.two && names.length !== 2){ CT.toast('Un duel se joue à deux'); return false; }
        CT.pref.set('defisPlayers', names);
        start(id, names);
      } }] });
  }

  /* ---------- Badges ---------- */
  function badges(){
    const d = data(), st = d.stats;
    const sessions = CT.store.list();
    const shots = sessions.flatMap(s => CT.sessionShots(s));
    const n = shots.length;
    const avgBest = Math.max(0, ...sessions.map(s => { const sh = CT.sessionShots(s); return sh.length >= 12 ? sum(sh) / sh.length : 0; }));
    const dates = sessions.map(s => new Date(s.date + 'T12:00:00').getTime()).sort((a, b) => a - b);
    let streak = 0; for (let i = 0; i < dates.length; i++){ let c = 1; for (let j = i + 1; j < dates.length && dates[j] - dates[i] <= 6 * 864e5; j++) c++; streak = Math.max(streak, c); }
    const B = [
      ['Premier pas', 'Une séance avec des flèches comptées', Math.min(1, n ? 1 : 0)],
      ['Cent flèches', '100 flèches comptées dans vos séances', Math.min(1, n / 100), n + ' / 100'],
      ['Mille flèches', '1 000 flèches comptées', Math.min(1, n / 1000), n + ' / 1000'],
      ['Dans le jaune', 'Un premier 10', st.ten || shots.some(s => s.s === 10) ? 1 : 0],
      ['Le petit 10', 'Un premier 10+', st.x1 || shots.some(s => s.x >= 1) ? 1 : 0],
      ['Pile dans la croix', 'Un premier 10++', st.x2 || shots.some(s => s.x === 2) ? 1 : 0],
      ['Régulier', 'Moyenne de 8 sur une séance d’au moins 12 flèches', Math.min(1, avgBest / 8), avgBest ? CT.num(avgBest, 1) + ' / 8' : null],
      ['Expert', 'Moyenne de 9 sur une séance d’au moins 12 flèches', Math.min(1, avgBest / 9), avgBest ? CT.num(avgBest, 1) + ' / 9' : null],
      ['Assidu', '3 séances dans la même semaine', Math.min(1, streak / 3), streak + ' / 3'],
      ['Joueur', 'Terminer un premier défi', Math.min(1, (st.games || 0))],
      ['Volée parfaite', 'Trois 10 dans une volée de défi', (st.perfect || 0) ? 1 : 0],
      ['Grimpeur', 'Atteindre le palier 27 à l’échelle', Math.min(1, (st.ladder || 0) / 27), (st.ladder || 0) + ' / 27'],
      ['Duelliste', 'Jouer 5 duels aux sets', Math.min(1, (st.duels || 0) / 5), (st.duels || 0) + ' / 5'],
      ['Esprit de club', 'Jouer 3 défis à plusieurs', Math.min(1, (st.multi || 0) / 3), (st.multi || 0) + ' / 3'],
      ['Esprit de Noël', 'Jouer 3 jeux de Noël', Math.min(1, (st.noel || 0) / 3), (st.noel || 0) + ' / 3'],
      ['Le cap des 250', 'Faire 250 au 300', Math.min(1, (st.best300 || 0) / 250), (st.best300 || 0) + ' / 250']
    ];
    return B.map(([t, d2, p, prog]) => ({ t, d: d2, p: Math.max(0, Math.min(1, p || 0)), prog }));
  }

  /* ---------- Affichage ---------- */
  function boardTable(){
    const g = GAMES[G.id];
    const head = h('tr', null, h('th', { text: 'Joueur' }),
      G.id === 'ech' ? [h('th', { text: 'Palier' }), h('th', { text: 'Vies' })] : G.id === 'duel' ? [h('th', { text: 'Sets' }), h('th', { text: 'Total' })] : [h('th', { text: G.id === 'g10' ? '10' : GAMES[G.id].volley ? (G.id === 'sapin' ? 'Étages + guirlandes' : 'Points') : 'Total' }), h('th', { text: 'Volées' })]);
    const body = G.players.map((p, i) => h('tr', { class: i === G.cur && !G.done ? 'on' : '' }, h('th', { text: p.n + (p.out && !G.done ? ' (fini)' : '') }),
      G.id === 'ech' ? [h('td', { text: String(p.best || '–') }), h('td', { text: '♥'.repeat(Math.max(0, p.lives)) || '–' })]
        : G.id === 'duel' ? [h('td', { text: String(p.sets) }), h('td', { text: String(tiebreak(p)) })]
        : [h('td', { text: String(score(p)) }), h('td', { text: p.ends.length + (g.ends ? ' / ' + g.ends : '') })]));
    return h('div', { class: 'rtab-wrap' }, h('table', { class: 'rtab dboard' }, h('thead', null, head), h('tbody', null, body)));
  }

  function gameView(root){
    const g = GAMES[G.id], p = G.players[G.cur], per = G.barrage ? 1 : g.per;
    root.append(h('div', { class: 'dhead' },
      h('button', { type: 'button', class: 'back', text: '‹ Défis', onclick: async () => {
        if (!G.done && !(await CT.confirm('Quitter la partie ?', 'La partie en cours sera perdue.', 'Quitter', true))) return;
        G = null; render(); } })));
    root.append(h('h2', { text: g.icon + ' ' + g.t }));
    if (G.done){
      const r = ranking(), w = r[0];
      const multi = G.players.length > 1;
      const msg = G.id === 'duel' ? w.n + ' remporte le duel ' + w.sets + ' à ' + r[1].sets + '. Bravo aux deux !'
        : multi ? w.n + ' gagne avec ' + score(w) + (G.id === 'g10' ? ' dix' : G.id === 'ech' ? ' (palier)' : ' points') + '.'
        : 'Score final : ' + score(w) + (G.id === 'g10' ? ' dix' : G.id === 'ech' ? ' (dernier palier franchi)' : ' points') + '.';
      root.append(CT.duck([msg, G.newRecord && G.id !== 'duel' ? 'Nouveau record sur ce téléphone !' : null], { title: G.newRecord ? 'Record battu !' : 'Partie terminée', mood: 'cheer', cls: 'cheer' }));
      root.append(boardTable());
      const txt = '🏹 ' + g.t + ' — ' + new Date().toLocaleDateString('fr-FR') + '\n' + r.map((q, i) => (i + 1) + '. ' + q.n + ' : ' + score(q) + (G.id === 'duel' ? ' sets' : G.id === 'g10' ? ' dix' : G.id === 'ech' ? ' (palier)' : ' pts')).join('\n') + '\nCarnet de tir · Archers de Lacuzon';
      const acts = h('div', { class: 'row2', style: { marginTop: '12px' } },
        h('button', { type: 'button', class: 'btn', text: 'Rejouer', onclick: () => start(G.id, G.players.map(q => q.n)) }),
        h('button', { type: 'button', class: 'btn ghost', text: 'Partager', onclick: () => CT.shareText(txt, g.t) }));
      root.append(acts);
      if (CT.chatUI && CT.chatUI.post && document.getElementById('view-messages')) root.append(h('button', { type: 'button', class: 'btn soft block', style: { marginTop: '10px' }, text: 'Publier dans le salon du club', onclick: () => {
        if (CT.chatUI.post(txt)){ try { location.hash = 'messages'; } catch (e) {} }
      } }));
      return;
    }
    const target = G.barrage ? 'Barrage : une flèche chacun' : g.target ? 'Volée ' + (G.end + 1) + (g.ends ? ' / ' + g.ends : '') + ' — ' + g.target(G, p) : G.id === 'ech' ? 'Palier à franchir : ' + p.step + ' points' : G.id === 'duel' ? 'Set ' + (G.end + 1) : 'Volée ' + (G.end + 1) + (g.ends ? ' / ' + g.ends : '');
    const prev = G.players[(G.cur + G.players.length - 1) % G.players.length];
    const lastTxt = g.volley && prev.last != null && prev.ends.length ? (G.players.length > 1 ? prev.n + ' : ' : 'Volée précédente : ') + '+' + prev.last + (prev.last === 1 ? ' point' : ' points') + '. ' : '';
    root.append(CT.duck([lastTxt + (G.players.length > 1 ? 'À ' + p.n + ' de tirer !' : ''), target + '.'].filter(Boolean), { small: true, mood: 'calm' }));
    const cur = h('div', { class: 'dbuf' });
    for (let i = 0; i < per; i++){ const a = G.buf[i]; cur.append(h('span', { class: 'dslot' + (a ? ' on v' + Math.min(10, a.s) : ''), text: a ? lab(a) : '·' })); }
    cur.append(h('span', { class: 'dtot num', text: G.buf.length ? String(sum(G.buf)) : '' }));
    const pad = h('div', { class: 'dpad' }, PAD.map(([t, s, x]) => h('button', { type: 'button', class: 'btn soft dkey v' + s, text: t, disabled: G.buf.length >= per,
      onclick: () => { if (G.buf.length < per){ G.buf.push({ s, x }); G.buf.sort((a, b) => b.s - a.s || b.x - a.x); render(); } } })));
    const ok = h('button', { type: 'button', class: 'btn block', text: G.buf.length === per ? 'Valider' : 'Entrez ' + (per - G.buf.length) + ' flèche' + (per - G.buf.length > 1 ? 's' : ''), disabled: G.buf.length !== per, onclick: validate });
    const und = h('button', { type: 'button', class: 'btn ghost', text: '↶', 'aria-label': 'Retirer la dernière flèche', disabled: !G.buf.length, onclick: () => { G.buf.pop(); render(); } });
    root.append(h('div', { class: 'card' }, h('div', { class: 'lbl muted', text: p.n }), cur, pad, h('div', { class: 'dok' }, und, ok)));
    root.append(boardTable());
  }

  function homeView(root){
    root.append(h('h2', { text: 'Défis' }));
    root.append(CT.duck('Envie de jouer ? Dix défis : des jeux de score, des jeux de précision et, en ce moment, des jeux de Noël. Seul pour battre votre record, ou à plusieurs en passant le téléphone. Entrez vos flèches après chaque volée, je compte !', { cls: 'lead' }));
    const d = data();
    const cats = new Date().getMonth() === 11 ? [CATS[2], CATS[0], CATS[1]] : CATS;   // en décembre, Noël d'abord
    cats.forEach(([cat, title]) => {
    const grid = h('div', { class: 'dgames' });
    Object.entries(GAMES).filter(([id, g]) => (g.cat || 'score') === cat).forEach(([id, g]) => {
      const rec = d.records[id];
      grid.append(h('button', { type: 'button', class: 'dgame', onclick: () => setup(id) },
        h('span', { class: 'di', 'aria-hidden': 'true', text: g.icon }),
        h('span', { class: 'dt', text: g.t }), h('span', { class: 'ds', text: g.st }),
        rec ? h('span', { class: 'dr', text: 'Record : ' + rec.sc + ' (' + rec.n + ')' }) : null));
    });
    root.append(h('h3', { class: 'hhead', text: title }), grid);
    });

    const bs = badges(), got = bs.filter(b => b.p >= 1).length;
    root.append(h('h3', { class: 'hhead', text: 'Badges · ' + got + ' / ' + bs.length }));
    const bl = h('div', { class: 'dbadges' });
    bs.forEach(b => bl.append(h('div', { class: 'dbadge' + (b.p >= 1 ? ' got' : '') },
      h('span', { class: 'bi', 'aria-hidden': 'true', text: b.p >= 1 ? '🏅' : '🔒' }),
      h('div', null, h('div', { class: 'bt', text: b.t }), h('div', { class: 'muted small', text: b.d }),
        b.p < 1 ? h('div', { class: 'bp' }, h('i', { style: { width: Math.round(b.p * 100) + '%' } })) : null,
        b.p < 1 && b.prog ? h('div', { class: 'muted small', text: b.prog }) : null))));
    root.append(bl);

    if (d.history.length){
      root.append(h('h3', { class: 'hhead', text: 'Dernières parties' }));
      const ul = h('div', { class: 'card' });
      d.history.slice(0, 8).forEach(x => {
        const g = GAMES[x.id]; if (!g) return;
        ul.append(h('div', { class: 'dhist' }, h('span', { text: g.icon + ' ' + g.t }), h('span', { class: 'muted small', text: new Date(x.at).toLocaleDateString('fr-FR') + ' · ' + x.res.map(r => r.n + ' ' + r.sc).join(', ') })));
      });
      root.append(ul);
    }
    root.append(h('p', { class: 'foot', text: 'Records, badges de défis et historique restent sur ce téléphone. Les badges de séances se calculent avec vos séances enregistrées.' }));
  }

  function render(){
    const root = CT.$('#view-defis'); if (!root) return;
    CT.clear(root);
    if (G) gameView(root); else homeView(root);
  }

  CT.defisGames = GAMES;
  CT.defisUI = { render, badgeCount: () => { const b = badges(); return [b.filter(x => x.p >= 1).length, b.length]; } };
})();
