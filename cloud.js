/* Liaison avec le serveur du club (Firebase Realtime Database, via son API REST, sans bibliothèque).
   Configuration : apiKey + databaseURL du projet Firebase du club (valeurs publiques par conception ;
   la sécurité repose sur les règles de la base). Connexion anonyme : chaque téléphone a un identifiant. */
(function(){
  const CT = window.CT;
  // Valeurs du projet Firebase du club (à remplir une fois le projet créé) ; sinon saisies dans l'appli
  const DEFAULT = { apiKey: 'AIzaSyAR7DfFIx_ZIV6-OnNoXspSd0T82ynpL6g', databaseURL: 'https://app-archers-de-lacuzon-default-rtdb.europe-west1.firebasedatabase.app' };
  const LS = 'carnet.cloud';

  const st = { cfg: null, uid: null, idToken: null, refreshToken: null, exp: 0 };
  function loadState(){
    try { const o = JSON.parse(localStorage.getItem(LS) || '{}'); Object.assign(st, { uid: o.uid || null, refreshToken: o.refreshToken || null, cfg: o.cfg || null }); } catch (e) {}
    if (!st.cfg || !st.cfg.apiKey) st.cfg = DEFAULT.apiKey ? Object.assign({}, DEFAULT) : st.cfg;
  }
  function saveState(){ try { localStorage.setItem(LS, JSON.stringify({ uid: st.uid, refreshToken: st.refreshToken, cfg: st.cfg })); } catch (e) {} }
  loadState();

  const configured = () => !!(st.cfg && st.cfg.apiKey && st.cfg.databaseURL);
  const base = () => st.cfg.databaseURL.replace(/\/+$/, '');

  /* Lit un bloc de configuration collé depuis la console Firebase (firebaseConfig = {...}) */
  function parseConfig(text){
    const g = k => { const m = String(text).match(new RegExp(k + '\\s*["\']?\\s*:\\s*["\']([^"\']+)["\']')); return m ? m[1].trim() : ''; };
    const cfg = { apiKey: g('apiKey'), databaseURL: g('databaseURL') };
    if (!/^AIza[\w-]{20,}$/.test(cfg.apiKey)) return null;
    if (!/^https:\/\/[\w.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(cfg.databaseURL)) return null;
    return cfg;
  }

  async function jsonFetch(url, opts){
    const r = await fetch(url, opts);
    const t = await r.text();
    let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok){ const e = new Error((j && (j.error && (j.error.message || j.error))) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  }

  /* Jeton d'accès : connexion anonyme la première fois, puis renouvellement */
  async function token(){
    if (st.idToken && Date.now() < st.exp - 60000) return st.idToken;
    const key = encodeURIComponent(st.cfg.apiKey);
    if (st.refreshToken){
      try {
        const j = await jsonFetch('https://securetoken.googleapis.com/v1/token?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(st.refreshToken) });
        st.idToken = j.id_token; st.refreshToken = j.refresh_token; st.uid = j.user_id; st.exp = Date.now() + (+j.expires_in || 3600) * 1000; saveState();
        return st.idToken;
      } catch (e) { st.refreshToken = null; }
    }
    const j = await jsonFetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
    st.idToken = j.idToken; st.refreshToken = j.refreshToken; st.uid = j.localId; st.exp = Date.now() + (+j.expiresIn || 3600) * 1000; saveState();
    return st.idToken;
  }

  const url = async (path, extra) => base() + '/' + path.replace(/^\/+/, '') + '.json?auth=' + encodeURIComponent(await token()) + (extra || '');

  /* Arbre local : applique les événements « put » et « patch » du flux */
  function setAt(root, path, val){
    const ks = path.split('/').filter(Boolean);
    if (!ks.length) return val;
    root = (root && typeof root === 'object') ? root : {};
    let o = root;
    for (let i = 0; i < ks.length - 1; i++){ if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
    if (val === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = val;
    return root;
  }

  const firebase = {
    kind: 'firebase',
    configured, parseConfig,
    get config(){ return st.cfg; },
    setConfig(cfg){ st.cfg = cfg; st.idToken = null; st.exp = 0; saveState(); },
    async ready(){ if (!configured()) throw new Error('Serveur du club non configuré'); await token(); return st.uid; },
    get uid(){ return st.uid; },
    async get(path){ return jsonFetch(await url(path)); },
    async set(path, val){ return jsonFetch(await url(path), { method: 'PUT', body: JSON.stringify(val) }); },
    async update(path, obj){ return jsonFetch(await url(path), { method: 'PATCH', body: JSON.stringify(obj) }); },
    async remove(path){ return jsonFetch(await url(path), { method: 'DELETE' }); },
    /* Écoute en direct (flux SSE) ; repli sur une lecture toutes les 5 s */
    listen(path, cb){
      let tree = null, es = null, poll = null, stopped = false;
      const emit = () => { if (!stopped) cb(tree); };
      const startPoll = () => {
        if (poll) return;
        const run = async () => { try { tree = await firebase.get(path); emit(); } catch (e) {} };
        run(); poll = setInterval(run, 5000);
      };
      const open = async () => {
        if (stopped) return;
        if (!window.EventSource) return startPoll();
        try { es = new EventSource(await url(path)); } catch (e) { return startPoll(); }
        const onEv = (kind) => (ev) => {
          let d; try { d = JSON.parse(ev.data); } catch (e) { return; }
          if (!d) return;
          if (kind === 'put') tree = setAt(tree, d.path, d.data);
          else if (d.data) Object.keys(d.data).forEach(k => { tree = setAt(tree, (d.path.replace(/\/$/, '') + '/' + k), d.data[k]); });
          emit();
        };
        es.addEventListener('put', onEv('put'));
        es.addEventListener('patch', onEv('patch'));
        es.addEventListener('auth_revoked', () => { es.close(); st.idToken = null; open(); });
        es.addEventListener('cancel', () => { es.close(); startPoll(); });
        let fails = 0;
        es.onerror = () => { if (++fails > 3){ es.close(); startPoll(); } };
        es.onopen = () => { fails = 0; };
      };
      open();
      return () => { stopped = true; if (es) es.close(); if (poll) clearInterval(poll); };
    }
  };

  /* Serveur simulé (tests) : partagé entre onglets via localStorage */
  function mockBackend(){
    const KEY = 'carnet.mockdb', ME = 'carnet.mockuid';
    let uid = sessionStorage.getItem(ME); if (!uid){ uid = 'u' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(ME, uid); }
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
    const write = t => { localStorage.setItem(KEY, JSON.stringify(t)); listeners.forEach(l => l()); };
    const at = (t, path) => path.split('/').filter(Boolean).reduce((o, k) => (o && typeof o === 'object') ? o[k] : undefined, t);
    const listeners = new Set();
    window.addEventListener('storage', e => { if (e.key === KEY) listeners.forEach(l => l()); });
    const clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
    return {
      kind: 'mock', configured: () => true, parseConfig, config: {}, setConfig(){},
      async ready(){ return uid; }, get uid(){ return uid; },
      async get(p){ return clone(at(read(), p)); },
      async set(p, v){ write(setAt(read(), p, clone(v))); },
      async update(p, o){ let t = read(); Object.keys(o).forEach(k => { t = setAt(t, p.replace(/\/$/, '') + '/' + k, clone(o[k])); }); write(t); },
      async remove(p){ write(setAt(read(), p, null)); },
      listen(p, cb){ const l = () => setTimeout(() => cb(clone(at(read(), p))), 0); listeners.add(l); l(); return () => listeners.delete(l); }
    };
  }

  CT.cloud = window.__CLOUD_MOCK__ ? mockBackend() : firebase;
})();
