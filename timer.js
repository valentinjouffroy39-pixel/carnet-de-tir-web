/* Chrono de concours : feux rouge / vert / orange, coups de sifflet, volées et lignes AB / CD */
(function(){
  const CT = window.CT, h = CT.h;

  const PRESETS = [
    { id: 'salle', label: 'Salle 18 m — 3 flèches, 2 min, 10 volées', arrows: 3, secs: 120, ends: 10, lines: 2 },
    { id: 'ext', label: 'Extérieur — 6 flèches, 4 min, 6 volées', arrows: 6, secs: 240, ends: 6, lines: 2 },
    { id: 'match', label: 'Match en duel — 3 flèches, 2 min, 5 volées', arrows: 3, secs: 120, ends: 5, lines: 1 },
    { id: 'perso', label: 'Personnalisé', arrows: 3, secs: 120, ends: 10, lines: 1 }
  ];
  const DEF = { preset: 'salle', arrows: 3, secs: 120, ends: 10, lines: 2, prep: 10, warn: 30, auto: 0, sound: true, vibrate: true };
  let cfg = Object.assign({}, DEF, CT.pref.get('timer', {}));

  // état du chrono
  const S = { phase: 'idle', volley: 1, lineIdx: 0, endsAt: null, left: null, paused: false, dur: 0 };
  let els = null, raf = null, wake = null;

  /* ---------- Sons et vibrations ---------- */
  let ac = null;
  function audio(){
    if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  function whistle(n){
    if (cfg.vibrate && navigator.vibrate){ const pat = []; for (let i = 0; i < n; i++) pat.push(350, 180); try { navigator.vibrate(pat); } catch (e) {} }
    if (!cfg.sound) return;
    const a = audio(); if (!a) return;
    const t0 = a.currentTime + 0.03;
    for (let i = 0; i < n; i++){
      const t = t0 + i * 0.55, o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
      o.type = 'square'; o.frequency.value = 2900;
      lfo.frequency.value = 28; lg.gain.value = 140; lfo.connect(lg); lg.connect(o.frequency);   // roulement du sifflet
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.setValueAtTime(0.16, t + 0.34); g.gain.linearRampToValueAtTime(0, t + 0.38);
      o.connect(g); g.connect(a.destination);
      o.start(t); lfo.start(t); o.stop(t + 0.4); lfo.stop(t + 0.4);
    }
  }
  async function keepAwake(on){
    try {
      if (on && !wake && navigator.wakeLock){ wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
      if (!on && wake){ await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running()) keepAwake(true); });

  /* ---------- Machine à états ---------- */
  const running = () => ['prep', 'shoot', 'collect'].includes(S.phase);
  function lineOrder(v){
    if (cfg.lines < 2) return [''];
    return v % 2 === 1 ? ['AB', 'CD'] : ['CD', 'AB'];        // alternance AB-CD / CD-AB à chaque volée
  }
  function setPhase(phase, secs){
    S.phase = phase; S.paused = false;
    S.dur = secs || 0;
    S.endsAt = secs ? performance.now() + secs * 1000 : null;
    S.left = secs ? secs * 1000 : null;
  }
  function start(){
    audio();
    S.volley = 1; S.lineIdx = 0;
    whistle(2); setPhase('prep', cfg.prep);
    keepAwake(true); loop(); draw();
  }
  function advance(){
    if (S.phase === 'prep'){ whistle(1); setPhase('shoot', cfg.secs); }
    else if (S.phase === 'shoot'){
      if (S.lineIdx < lineOrder(S.volley).length - 1){ S.lineIdx++; whistle(2); setPhase('prep', cfg.prep); }
      else if (S.volley >= cfg.ends){ whistle(3); setPhase('done'); keepAwake(false); }
      else { whistle(3); setPhase('collect', cfg.auto > 0 ? cfg.auto : 0); }
    }
    else if (S.phase === 'collect'){ S.volley++; S.lineIdx = 0; whistle(2); setPhase('prep', cfg.prep); }
    draw();
  }
  function togglePause(){
    if (!running()) return;
    if (S.paused){ S.paused = false; if (S.left != null) S.endsAt = performance.now() + S.left; }
    else { S.paused = true; if (S.endsAt != null) S.left = Math.max(0, S.endsAt - performance.now()); }
    draw();
  }
  function reset(){ S.phase = 'idle'; S.paused = false; S.endsAt = null; S.left = null; keepAwake(false); draw(); }
  function emergency(){
    if (!running()) return;
    whistle(5);
    if (!S.paused) togglePause();
    CT.toast('Arrêt d’urgence : reprenez quand le terrain est sûr');
  }
  function loop(){
    cancelAnimationFrame(raf);
    const step = () => {
      if (running() && !S.paused && S.endsAt != null){
        S.left = Math.max(0, S.endsAt - performance.now());
        if (S.left <= 0) advance();
      }
      paintTime();
      if (running()) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /* ---------- Affichage ---------- */
  const fmt = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
  function lightOf(){
    if (S.phase === 'shoot') return S.left != null && S.left <= cfg.warn * 1000 ? 'orange' : 'green';
    if (S.phase === 'idle') return 'off';
    return 'red';
  }
  function texts(){
    const order = lineOrder(S.volley), line = order[S.lineIdx];
    const lineTxt = line ? 'Ligne ' + line + (order.length > 1 ? (S.lineIdx === 0 ? ' (1er passage)' : ' (2e passage)') : '') : '';
    const vol = 'Volée ' + S.volley + ' / ' + cfg.ends;
    switch (S.phase){
      case 'idle': return { st: 'Prêt', sub: cfg.ends + ' volées de ' + cfg.arrows + ' flèches · ' + fmt(cfg.secs * 1000) + ' par volée' };
      case 'prep': return { st: line ? 'Ligne ' + line + ' : avancez au pas de tir' : 'Avancez au pas de tir', sub: vol + (lineTxt ? ' · ' + lineTxt : '') };
      case 'shoot': return { st: S.left <= cfg.warn * 1000 ? 'Dernières ' + cfg.warn + ' secondes' : 'Tirez !', sub: vol + (lineTxt ? ' · ' + lineTxt : '') + ' · ' + cfg.arrows + ' flèches' };
      case 'collect': return { st: 'Allez aux cibles', sub: 'Volée ' + S.volley + ' terminée · notez vos points et retirez vos flèches' };
      case 'done': return { st: 'Tir terminé', sub: cfg.ends + ' volées tirées. Bravo !' };
    }
  }
  function paintTime(){
    if (!els) return;
    let t;
    if (S.phase === 'idle') t = fmt(cfg.secs * 1000);
    else if (S.phase === 'done') t = '0:00';
    else if (S.phase === 'collect' && !S.dur) t = '—';
    else t = fmt(S.left || 0);
    if (els.time.textContent !== t) els.time.textContent = t;
    const light = lightOf();
    if (els.panel.dataset.light !== light){ els.panel.dataset.light = light; els.status.textContent = texts().st; duckSay(); }
    const pct = S.dur && S.left != null ? (S.left / (S.dur * 1000)) * 100 : (S.phase === 'idle' ? 100 : 0);
    els.bar.style.width = pct.toFixed(1) + '%';
  }
  function draw(){
    if (!els) return;
    paintTime();
    const tx = texts();
    els.status.textContent = tx.st + (S.paused ? ' — en pause' : '');
    els.sub.textContent = tx.sub;
    const r = running();
    els.main.textContent = S.phase === 'idle' || S.phase === 'done' ? 'Démarrer' : S.paused ? 'Reprendre' : 'Pause';
    els.next.textContent = S.phase === 'prep' ? 'Passer au tir' : S.phase === 'shoot' ? 'Fin de ligne' : 'Volée suivante';
    els.next.disabled = !r;
    els.stop.disabled = !r;
    els.reset.disabled = S.phase === 'idle';
    els.settings.querySelectorAll('input,select,button').forEach(i => { if (!i.dataset.free) i.disabled = r; });
    els.panel.dataset.paused = String(!!S.paused);
    duckSay();
  }
  function duckSay(){
    if (!els || !els.duckTxt || !CT.duckTimer) return;
    const D = CT.duckTimer;
    const k = S.paused ? 'pause' : S.phase === 'shoot' && lightOf() === 'orange' ? 'warn' : (D[S.phase] ? S.phase : 'idle');
    if (els.duckTxt.dataset.k !== k){ els.duckTxt.dataset.k = k; els.duckTxt.textContent = D[k]; }
  }

  /* ---------- Réglages ---------- */
  function save(){ CT.pref.set('timer', cfg); }
  function settingsCard(){
    const num = (key, label, min, max, hint) => {
      const i = h('input', { type: 'number', inputmode: 'numeric', min, max, value: cfg[key] });
      i.addEventListener('change', () => {
        let v = Math.round(+i.value); if (!isFinite(v)) v = DEF[key]; v = Math.min(max, Math.max(min, v)); i.value = v;
        cfg[key] = v; if (['arrows', 'secs', 'ends', 'lines'].includes(key)){ cfg.preset = 'perso'; sel.value = 'perso'; }
        if (key === 'arrows' && auto40.checked){ cfg.secs = v * 40; secs.value = cfg.secs; }
        save(); draw();
      });
      return { i, f: h('div', { class: 'field' }, h('label', { text: label }), i, hint ? h('span', { class: 'hint', text: hint }) : null) };
    };
    const sel = h('select', { 'aria-label': 'Format de tir' }, PRESETS.map(p => h('option', { value: p.id, text: p.label })));
    sel.value = cfg.preset;
    const A = num('arrows', 'Flèches par volée', 1, 12), T = num('secs', 'Temps par volée (s)', 10, 900, '40 s par flèche en concours'),
      E = num('ends', 'Nombre de volées', 1, 40), P = num('prep', 'Préparation (s)', 0, 60, 'Feu rouge avant le tir'),
      W = num('warn', 'Alerte orange (s)', 0, 120, 'Temps restant au passage à l’orange'),
      U = num('auto', 'Récupération des flèches (s)', 0, 900, '0 = attendre que vous touchiez « Volée suivante »');
    const secs = T.i;
    const auto40 = h('input', { type: 'checkbox' }); auto40.checked = cfg.secs === cfg.arrows * 40;
    const lines = h('div', { class: 'seg', role: 'group', 'aria-label': 'Lignes de tir' });
    const lineBtn = (n, txt) => h('button', { type: 'button', class: 'opt', 'aria-pressed': String(cfg.lines === n), text: txt, onclick: () => {
      cfg.lines = n; cfg.preset = 'perso'; sel.value = 'perso'; save();
      lines.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k + 1 === n))); draw();
    } });
    lines.append(lineBtn(1, 'Une ligne'), lineBtn(2, 'AB puis CD'));
    sel.addEventListener('change', () => {
      const p = PRESETS.find(x => x.id === sel.value); cfg.preset = p.id;
      if (p.id !== 'perso'){ Object.assign(cfg, { arrows: p.arrows, secs: p.secs, ends: p.ends, lines: p.lines }); }
      A.i.value = cfg.arrows; secs.value = cfg.secs; E.i.value = cfg.ends; auto40.checked = cfg.secs === cfg.arrows * 40;
      lines.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k + 1 === cfg.lines)));
      save(); draw();
    });
    auto40.addEventListener('change', () => { if (auto40.checked){ cfg.secs = cfg.arrows * 40; secs.value = cfg.secs; save(); draw(); } });
    const tog = (key, label) => {
      const c = h('input', { type: 'checkbox' }); c.checked = !!cfg[key]; c.dataset.free = '1';
      c.addEventListener('change', () => { cfg[key] = c.checked; save(); if (key === 'sound' && c.checked) whistle(1); });
      return h('label', { class: 'check' }, c, h('span', { text: label }));
    };
    return h('details', { class: 'item', open: true },
      h('summary', null, h('span', { text: 'Réglages du chrono' })),
      h('div', { class: 'body' },
        h('div', { class: 'field' }, h('label', { text: 'Format' }), sel),
        h('div', { class: 'row2' }, A.f, E.f),
        T.f,
        h('label', { class: 'check', style: { marginTop: '-4px', marginBottom: '12px' } }, auto40, h('span', { text: 'Calculer 40 s par flèche' })),
        h('div', { class: 'field' }, h('label', { text: 'Lignes de tir' }), lines,
          h('span', { class: 'hint', text: 'Avec deux lignes, l’ordre alterne à chaque volée : AB puis CD, puis CD puis AB.' })),
        h('div', { class: 'row2' }, P.f, W.f),
        U.f,
        tog('sound', 'Coups de sifflet'),
        tog('vibrate', 'Vibrations (si le téléphone le permet)')));
  }

  function signalsCard(){
    const row = (light, sig, txt) => h('div', { class: 'sigrow' }, h('i', { class: 'dot ' + light, 'aria-hidden': 'true' }), h('b', { text: sig }), h('span', { text: txt }));
    return h('details', { class: 'item' },
      h('summary', null, h('span', { text: 'Les signaux en concours' })),
      h('div', { class: 'body' },
        row('red', '2 coups', 'Feu rouge : la ligne avance au pas de tir (10 s de préparation).'),
        row('green', '1 coup', 'Feu vert : début du tir.'),
        row('orange', '—', 'Feu orange : il reste 30 secondes.'),
        row('red', '2 coups', 'Avec deux lignes : la première se retire, la suivante avance.'),
        row('red', '3 coups', 'Fin de la volée : on va aux cibles marquer et retirer les flèches.'),
        row('red', '5 coups ou plus', 'Arrêt immédiat du tir (bouton « Urgence »).'),
        h('p', { class: 'muted small', style: { marginTop: '10px' }, text: 'Temps de référence : 40 secondes par flèche, soit 2 minutes pour 3 flèches et 4 minutes pour 6. Une flèche tirée hors du temps peut être annulée : vérifiez le règlement de la FFTA pour votre épreuve.' })));
  }

  function render(){
    const root = CT.$('#view-chrono'); if (!root) return;
    CT.clear(root);
    const status = h('div', { class: 'tm-status', 'aria-live': 'polite' });
    const time = h('div', { class: 'tm-time num', role: 'timer', 'aria-label': 'Temps restant' });
    const sub = h('div', { class: 'tm-sub' });
    const bar = h('i'), prog = h('div', { class: 'tm-prog', 'aria-hidden': 'true' }, bar);
    const main = h('button', { type: 'button', class: 'btn tm-main', onclick: () => { if (S.phase === 'idle' || S.phase === 'done') start(); else togglePause(); } });
    const next = h('button', { type: 'button', class: 'btn soft', onclick: advance });
    const stop = h('button', { type: 'button', class: 'btn danger', onclick: emergency, text: 'Urgence' });
    const reset_ = h('button', { type: 'button', class: 'btn ghost', text: 'Réinitialiser', onclick: () => {
      if (!running()) return reset();
      CT.confirm('Arrêter le chrono ?', 'La simulation repartira de la première volée.', 'Arrêter', true).then(ok => ok && reset());
    } });
    const full = h('button', { type: 'button', class: 'icon-btn tm-full', 'aria-label': 'Plein écran', title: 'Plein écran', onclick: () => {
      const on = !panel.classList.contains('full'); panel.classList.toggle('full', on); document.body.classList.toggle('noscroll', on);
      full.setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Plein écran');
    } });
    full.append(CT.svgFromString('<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'));
    const lights = h('div', { class: 'tm-lights', 'aria-hidden': 'true' }, h('i', { class: 'l red' }), h('i', { class: 'l orange' }), h('i', { class: 'l green' }));
    const panel = h('div', { class: 'tm-panel', 'data-light': 'off' }, full, lights, status, time, prog, sub,
      h('div', { class: 'tm-acts' }, main, next), h('div', { class: 'tm-acts' }, reset_, stop));
    const settings = settingsCard();
    const duckTxt = h('p');
    CT.duck(duckTxt, { small: true, cls: 'tm-duck', mood: 'calm' });
    root.append(h('h2', { text: 'Chrono de concours' }),
      CT.duck('Entraînez-vous dans les conditions d’un concours : feux, sifflets, temps par volée et passages AB / CD.', { cls: 'lead' }),
      panel, duckTxt.parentNode.parentNode, settings, signalsCard());
    els = { panel, status, time, sub, bar, main, next, stop, reset: reset_, settings, duckTxt };
    draw();
    if (running()) loop();
  }

  CT.timerUI = { render, isRunning: running };
})();
