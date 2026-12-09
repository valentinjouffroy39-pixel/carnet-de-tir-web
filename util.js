/* Utilitaires partagés : DOM, formats, feuilles modales, toast */
(function(){
  const CT = window.CT = window.CT || {};
  const SVGNS = 'http://www.w3.org/2000/svg';

  CT.$ = (s, r) => (r || document).querySelector(s);
  CT.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // Création d'éléments (texte toujours via nœuds texte : jamais de HTML venant des données)
  CT.h = function h(tag, attrs, ...kids){
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs){
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;          // réservé aux contenus statiques de l'appli
      else if (k.slice(0,2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)){
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  CT.s = function s(tag, attrs, ...kids){
    const el = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs){
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') el.textContent = v;
      else if (k === 'class') el.setAttribute('class', v);
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat(Infinity)){
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  CT.svgFromString = function(str){            // contenus SVG statiques écrits dans l'appli
    const t = document.createElement('template');
    t.innerHTML = str.trim();
    return t.content.firstChild;
  };
  CT.clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  CT.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  CT.clone = o => JSON.parse(JSON.stringify(o));
  CT.debounce = function(fn, ms){
    let t; const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
    d.flush = (...a) => { clearTimeout(t); fn(...a); };
    d.cancel = () => clearTimeout(t);
    return d;
  };

  // Formats français
  CT.num = (n, d = 1) => (n == null || !isFinite(n)) ? '–' : n.toFixed(d).replace('.', ',');
  CT.todayISO = () => {
    const d = new Date(); const p = x => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  };
  CT.fmtDate = (iso, long) => {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('fr-FR', long
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Toast
  let toastT;
  CT.toast = function(msg){
    const el = CT.$('#toast'); el.textContent = msg; el.classList.add('on');
    const ed = document.getElementById('editor'); el.classList.toggle('top', !!(ed && !ed.hidden));
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800);
  };

  // Feuille modale : build(body) construit le contenu ; buttons = [{label, kind, onClick}]
  // onClick peut renvoyer false pour garder la feuille ouverte.
  CT.sheet = function({ title, body, buttons, onClose }){
    const host = CT.$('#sheetHost');
    const prevFocus = document.activeElement;
    const scrim = CT.h('div', { class: 'scrim' });
    const sheet = CT.h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Fenêtre' });
    if (title) sheet.append(CT.h('h3', { text: title }));
    if (body) sheet.append(body);
    const close = (res) => {
      scrim.remove();
      document.removeEventListener('keydown', onKey);
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {}
      if (onClose) onClose(res);
    };
    const onKey = e => { if (e.key === 'Escape') close(false); };
    if (buttons && buttons.length){
      const acts = CT.h('div', { class: 'acts' });
      buttons.forEach(b => acts.append(CT.h('button', {
        type: 'button', class: 'btn ' + (b.kind || ''), text: b.label,
        onclick: async () => { const r = b.onClick ? await b.onClick() : undefined; if (r !== false) close(b.value !== undefined ? b.value : true); }
      })));
      sheet.append(acts);
    }
    scrim.append(sheet);
    scrim.addEventListener('pointerdown', e => { if (e.target === scrim) close(false); });
    document.addEventListener('keydown', onKey);
    host.append(scrim);
    const first = sheet.querySelector('input,select,textarea,button');
    if (first && matchMedia('(pointer:fine)').matches) first.focus();
    return { close, sheet };
  };

  CT.confirm = function(title, text, okLabel, danger){
    return new Promise(res => {
      CT.sheet({
        title, body: CT.h('p', { text }),
        buttons: [
          { label: 'Annuler', kind: 'ghost', value: false },
          { label: okLabel || 'Confirmer', kind: danger ? 'danger' : '', value: true }
        ],
        onClose: r => res(r === true)
      });
    });
  };

  // Copie dans le presse-papiers (depuis un clic) avec repli silencieux
  CT.copy = async function(text){
    try { await navigator.clipboard.writeText(text); CT.toast('Copié dans le presse-papiers'); return true; }
    catch (e) { CT.toast('Copie impossible : sélectionnez le texte à la main'); return false; }
  };

  // Enregistrement d'un fichier via la capacité « downloads »
  CT.saveFile = async function(filename, data){
    // Application Android : on écrit le fichier puis on ouvre le menu de partage (Drive, mail, Fichiers…)
    const P = window.Capacitor && Capacitor.Plugins;
    if (P && P.Filesystem && P.Share){
      try {
        const r = await P.Filesystem.writeFile({ path: filename, data, directory: 'CACHE', encoding: 'utf8' });
        await P.Share.share({ title: filename, files: [r.uri], dialogTitle: 'Enregistrer ou envoyer' });
        return true;
      } catch (e) {
        if (e && /cancel/i.test(String(e.message || e))) return false;
        CT.toast('Enregistrement impossible : utilisez « Copier »');
        return false;
      }
    }
    // Navigateur (iPhone, Android, ordinateur) : menu de partage si possible, sinon téléchargement
    const type = /\.csv$/i.test(filename) ? 'text/csv' : 'application/json';
    try {
      const file = new File([data], filename, { type });
      if (navigator.canShare && navigator.canShare({ files: [file] })){
        await navigator.share({ files: [file], title: filename });
        return true;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
    }
    try {
      const url = URL.createObjectURL(new Blob([data], { type }));
      const a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      CT.toast('Fichier téléchargé');
      return true;
    } catch (e) {
      CT.toast('Enregistrement impossible : utilisez « Copier »');
      return false;
    }
  };

  // Mémoire légère pour les préférences d'affichage (jamais pour les données)
  CT.pref = {
    get(k, d){ try { const v = localStorage.getItem('carnet-tir:pref:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v){ try { localStorage.setItem('carnet-tir:pref:' + k, JSON.stringify(v)); } catch (e) {} }
  };
})();
