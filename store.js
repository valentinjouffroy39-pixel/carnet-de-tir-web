/* Stockage : cache local instantané + synchronisation cloud (db / assets) quand elle est disponible */
(function(){
  const CT = window.CT;
  const KEY = 'carnet-tir:v1', KEY_SYNC = 'carnet-tir:synced', KEY_TOMB = 'carnet-tir:deleted';

  const S = CT.store = {
    sessions: [],
    cloud: { state: 'connecting', slow: false, error: null },   // connecting | loading | ready | local
    editingId: null,
    _subs: new Set(),
    subscribe(fn){ S._subs.add(fn); return () => S._subs.delete(fn); },
    emit(){ S._subs.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }
  };
  let col = null, assetsRef = null, timer = null;
  const synced = new Set(), tomb = new Set(), dirty = new Set(), chains = new Map();

  /* ---------- Normalisation (données importées ou lues dans le cloud) ---------- */
  const fin = (v, d) => (typeof v === 'number' && isFinite(v)) ? v : d;
  function normPhoto(p){
    p = p && typeof p === 'object' ? p : {};
    const calib = Array.isArray(p.calib) && p.calib.length === 4 && p.calib.every(c => c && isFinite(c.x) && isFinite(c.y))
      ? p.calib.map(c => ({ x: +c.x, y: +c.y })) : [];
    const points = (Array.isArray(p.points) ? p.points : []).filter(q => q && typeof q === 'object').map(q => {
      const o = {};
      if (isFinite(q.x) && isFinite(q.y)){ o.x = +q.x; o.y = +q.y; }
      if (q.miss) o.miss = 1;
      if (q.ov === 'X' || q.ov === 'XX' || (isFinite(q.ov) && q.ov >= 0 && q.ov <= 10)) o.ov = (q.ov === 'X' || q.ov === 'XX') ? q.ov : +q.ov;
      return o;
    }).filter(q => q.x != null || q.miss);
    const shots = (Array.isArray(p.shots) ? p.shots : []).filter(q => q && isFinite(q.s)).map(q => {
      const o = { s: +q.s, x: q.x === 2 ? 2 : q.x ? 1 : 0, m: q.m ? 1 : 0 };
      if (q.k === 1 || q.k === 2 || q.k === 0) o.k = q.k;
      if (isFinite(q.u) && isFinite(q.v)){ o.u = +q.u; o.v = +q.v; }
      return o;
    });
    return {
      id: String(p.id || CT.uid()), label: String(p.label || ''), calib, points, shots,
      spotC: calib.length && Array.isArray(p.spotC) ? p.spotC.filter(c => c && isFinite(c.x) && isFinite(c.y)).slice(0, 2).map(c => ({ x: +c.x, y: +c.y })) : [],
      imgW: fin(p.imgW, 0), imgH: fin(p.imgH, 0), assetId: p.assetId ? String(p.assetId) : undefined, addedAt: fin(p.addedAt, 0)
    };
  }
  function normSession(o){
    if (!o || typeof o !== 'object' || !o.id) return null;
    const f = o.face || {};
    const face = {
      preset: String(f.preset || 'cus'), zones: [10, 6, 5].includes(+f.zones) ? +f.zones : 10,
      diamCm: fin(+f.diamCm, 40) > 0 ? +f.diamCm : 40, compound: !!f.compound,
      arrowMm: fin(+f.arrowMm, 5.5) >= 0 ? +f.arrowMm : 5.5,
      spots: +f.spots === 3 || (f.spots == null && CT.presetById(String(f.preset)).spots === 3 && String(f.preset) === CT.presetById(String(f.preset)).id) ? 3 : 1
    };
    const sess = {
      id: String(o.id).replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 60) || CT.uid(),
      name: String(o.name || 'Séance').slice(0, 120), date: /^\d{4}-\d{2}-\d{2}$/.test(o.date) ? o.date : CT.todayISO(),
      note: String(o.note || '').slice(0, 5000), face,
      photos: (Array.isArray(o.photos) ? o.photos : []).slice(0, 40).map(normPhoto),
      updatedAt: fin(o.updatedAt, 0), createdAt: fin(o.createdAt, fin(o.updatedAt, 0))
    };
    // volées saisies à la main (sans photo)
    if (Array.isArray(o.manual)){
      const man = o.manual.slice(0, 300).map(v => (Array.isArray(v && v.a) ? v.a : []).slice(0, 12)
        .filter(a => a && isFinite(a.s) && a.s >= 0 && a.s <= 10).map(a => ({ s: Math.round(+a.s), x: a.s == 10 && (a.x === 1 || a.x === 2) ? a.x : 0 })))
        .map((a, i) => ({ a, at: fin(o.manual[i].at, 0) })).filter(v => v.a.length);
      if (man.length) sess.manual = man;
    }
    if (o.bowId) sess.bowId = String(o.bowId).replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 60);
    if (o.watch && CT.watch){ const w = CT.watch.norm(o.watch); if (w) sess.watch = w; }
    sess.photos.forEach(ph => { if (ph.points.length) CT.recomputePhoto(ph, face); });
    return sess;
  }
  S.normSession = normSession;

  /* ---------- Local ---------- */
  function loadSet(key, set){ try { (JSON.parse(localStorage.getItem(key) || '[]') || []).forEach(x => set.add(String(x))); } catch (e) {} }
  function saveSet(key, set){ try { localStorage.setItem(key, JSON.stringify([...set])); } catch (e) {} }
  function loadLocal(){
    try {
      const j = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (j && Array.isArray(j.sessions)) return j.sessions.map(normSession).filter(Boolean);
    } catch (e) {}
    return [];
  }
  function saveLocal(){
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, sessions: S.sessions })); S.localError = false; }
    catch (e) { S.localError = true; }
  }

  /* ---------- API ---------- */
  S.get = id => S.sessions.find(s => s.id === id) || null;
  S.list = () => S.sessions.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
  S.create = function({ name, date, face }){
    const now = Date.now();
    const sess = { id: CT.uid(), name, date, note: '', face, photos: [], createdAt: now, updatedAt: now };
    S.sessions.push(sess); S.persist(sess);
    return sess;
  };
  S.persist = function(sess){                           // enregistre + programme l'envoi cloud
    sess.updatedAt = Date.now();
    if (!S.get(sess.id)) S.sessions.push(sess);
    saveLocal(); dirty.add(sess.id); queueCloud(sess.id); S.emit();
  };
  S.remove = function(id){
    const sess = S.get(id); if (!sess) return;
    S.sessions = S.sessions.filter(s => s.id !== id);
    dirty.delete(id); saveLocal();
    if (synced.has(id)){ tomb.add(id); saveSet(KEY_TOMB, tomb); }
    sess.photos.forEach(ph => CT.img.del(ph));
    pushDeletes(); S.emit();
  };
  S.localOnly = () => S.cloud.state === 'ready' ? S.sessions.filter(s => !synced.has(s.id) && !dirty.has(s.id)) : [];
  S.pushLocal = function(){ S.localOnly().forEach(s => { dirty.add(s.id); queueCloud(s.id); }); migratePhotos(); };

  S.exportJSON = () => JSON.stringify({ app: 'carnet-de-tir', v: 1, exportedAt: new Date().toISOString(), sessions: S.sessions }, null, 1);
  S.importJSON = function(text){
    let j; try { j = JSON.parse(text); } catch (e) { throw new Error('Ce texte n’est pas un export valide.'); }
    const arr = Array.isArray(j) ? j : (j && Array.isArray(j.sessions) ? j.sessions : null);
    if (!arr) throw new Error('Aucune séance trouvée dans ce texte.');
    let added = 0, updated = 0;
    arr.map(normSession).filter(Boolean).forEach(ns => {
      const cur = S.get(ns.id);
      if (!cur){ S.sessions.push(ns); added++; dirty.add(ns.id); queueCloud(ns.id); }
      else if ((ns.updatedAt || 0) > (cur.updatedAt || 0)){ S.sessions[S.sessions.indexOf(cur)] = ns; updated++; dirty.add(ns.id); queueCloud(ns.id); }
    });
    saveLocal(); S.emit();
    return { added, updated };
  };

  /* ---------- Cloud ---------- */
  function queueCloud(id){
    if (S.cloud.state !== 'ready' || !col) return;
    const c = chains.get(id) || {}; clearTimeout(c.timer);
    c.timer = setTimeout(() => flush(id), 700); chains.set(id, c);
  }
  async function flush(id){
    const c = chains.get(id); if (!c || !col) return;
    if (c.running){ c.again = true; return; }
    c.running = true;
    try {
      const s = S.get(id);
      if (s){ await col.doc(id).set(CT.clone(s)); synced.add(id); saveSet(KEY_SYNC, synced); dirty.delete(id); S.cloud.error = null; }
    } catch (e) { S.cloud.error = (e && e.code) || 'erreur'; }
    c.running = false; S.emit();
    if (c.again){ c.again = false; queueCloud(id); }
  }
  function pushDeletes(){
    if (S.cloud.state !== 'ready' || !col) return;
    tomb.forEach(id => col.doc(id).delete().then(() => { tomb.delete(id); synced.delete(id); saveSet(KEY_TOMB, tomb); saveSet(KEY_SYNC, synced); }).catch(() => {}));
  }
  function applySnap(snap){
    if (snap.metadata.fromCache && snap.empty) return;             // pas encore définitif
    const definitive = !snap.metadata.fromCache;
    const seen = new Set();
    snap.docs.forEach(d => {
      const id = d.id; seen.add(id);
      if (tomb.has(id)) return;
      const data = d.data(); if (!data) return;
      synced.add(id);
      if (S.editingId === id) return;
      const loc = S.get(id), ns = normSession(Object.assign({}, data, { id }));
      if (!ns) return;
      if (!loc) S.sessions.push(ns);
      else if ((ns.updatedAt || 0) > (loc.updatedAt || 0)) S.sessions[S.sessions.indexOf(loc)] = ns;
    });
    if (definitive){
      // supprimées ailleurs : synchronisées autrefois, absentes maintenant
      S.sessions = S.sessions.filter(s => !(synced.has(s.id) && !seen.has(s.id) && !dirty.has(s.id) && S.editingId !== s.id));
      [...synced].forEach(id => { if (!seen.has(id) && !S.get(id)) synced.delete(id); });
      clearTimeout(timer); S.cloud.slow = false;
      const first = S.cloud.state !== 'ready';
      S.cloud.state = 'ready';
      if (first){ dirty.forEach(id => queueCloud(id)); pushDeletes(); migratePhotos(); }
    }
    saveSet(KEY_SYNC, synced); saveLocal(); S.emit();
  }

  async function initCloud(){
    if (!(window.claude && claude.use)){ S.cloud.state = 'local'; S.emit(); return; }
    let db = null, user = null;
    try {
      [db, user, assetsRef] = await Promise.all([claude.use('db'), claude.use('user'), claude.use('assets')]);
    } catch (e) {}
    if (!db || !user){ S.cloud.state = 'local'; S.emit(); return; }
    let uid = null; try { uid = await user.id(); } catch (e) {}
    if (!uid){ S.cloud.state = 'local'; S.emit(); return; }
    try { col = db.doc('data/users/' + uid + '/profile').collection('sessions'); }
    catch (e) { S.cloud.state = 'local'; S.emit(); return; }
    S.cloud.state = 'loading'; S.emit();
    timer = setTimeout(() => { S.cloud.slow = true; S.emit(); }, 10000);
    col.onSnapshot(applySnap, err => {
      clearTimeout(timer); S.cloud.error = (err && err.code) || 'erreur'; S.cloud.state = 'local'; S.emit();
    });
  }
  // la capacité « assets » peut arriver après un premier lancement local
  async function getAssets(wait){
    if (assetsRef) return assetsRef;
    if (!(window.claude && claude.use)) return null;
    try {
      const p = claude.use('assets');
      const r = await Promise.race([p, new Promise(res => setTimeout(() => res(undefined), wait || 2500))]);
      if (r) assetsRef = r;
    } catch (e) {}
    return assetsRef;
  }

  /* ---------- Images : assets (cloud) sinon IndexedDB (cet appareil) ---------- */
  function idb(){
    if (idb.p) return idb.p;
    idb.p = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('carnet-tir', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('photos');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return idb.p;
  }
  async function idbOp(mode, fn){
    const db = await idb();
    return new Promise((res, rej) => {
      const tx = db.transaction('photos', mode), rq = fn(tx.objectStore('photos'));
      tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
    });
  }
  const urlCache = new Map();
  CT.img = {
    async put(photoId, blob){
      const as = await getAssets();
      if (as){ try { const r = await as.upload(blob); return { assetId: r.id }; } catch (e) { console.warn('upload', e); } }
      try { await idbOp('readwrite', st => st.put(blob, photoId)); return { local: true }; } catch (e) { return {}; }
    },
    async url(photo){
      if (photo.assetId) return '/_blob/' + photo.assetId;
      if (urlCache.has(photo.id)) return urlCache.get(photo.id);
      try {
        const b = await idbOp('readonly', st => st.get(photo.id));
        if (b){ const u = URL.createObjectURL(b); urlCache.set(photo.id, u); return u; }
      } catch (e) {}
      return null;
    },
    async del(photo){
      if (photo.assetId){ const as = await getAssets(1500); if (as) try { await as.delete(photo.assetId); } catch (e) {} }
      try { await idbOp('readwrite', st => st.delete(photo.id)); } catch (e) {}
      urlCache.delete(photo.id);
    }
  };
  let migrating = false;
  async function migratePhotos(){
    if (migrating || S.cloud.state !== 'ready') return;
    const as = await getAssets(); if (!as) return;
    migrating = true;
    try {
      for (const sess of S.sessions.slice()){
        for (const ph of sess.photos){
          if (ph.assetId) continue;
          let b = null; try { b = await idbOp('readonly', st => st.get(ph.id)); } catch (e) {}
          if (!b) continue;
          try {
            const r = await as.upload(b); ph.assetId = r.id;
            await idbOp('readwrite', st => st.delete(ph.id)); urlCache.delete(ph.id);
            if (S.editingId !== sess.id) S.persist(sess);
          } catch (e) { break; }
        }
      }
    } finally { migrating = false; }
  }

  S.init = function(){
    loadSet(KEY_SYNC, synced); loadSet(KEY_TOMB, tomb);
    S.sessions = loadLocal();
    initCloud();
  };
})();
