/* Pioupiou, le poussin de la 1re Cie : mascotte qui guide l'archer (bulles, conseils, encouragements) */
(function(){
  const CT = window.CT, h = CT.h;
  const IMG = 'canard.png';
  const pick = a => a[Math.floor(Date.now() / 864e5) % a.length]; // une phrase par jour, stable

  /* Bulle : avatar de Pioupiou + texte. opts : { title, mood:'happy'|'think'|'cheer'|'calm', small, cls, flip } */
  CT.duck = function(content, opts){
    opts = opts || {};
    const bubble = h('div', { class: 'duck-bubble' });
    if (opts.title) bubble.append(h('b', { class: 'duck-title', text: opts.title }));
    (Array.isArray(content) ? content : [content]).forEach(c => {
      if (c == null) return;
      bubble.append(typeof c === 'string' ? h('p', { text: c }) : c);
    });
    const av = h('div', { class: 'duck-av', 'aria-hidden': 'true', title: 'Pioupiou' }, h('img', { src: IMG, alt: '', width: '76', height: '69', decoding: 'async' }));
    return h('div', { class: 'duck' + (opts.small ? ' small' : '') + (opts.flip ? ' flip' : '') + (opts.cls ? ' ' + opts.cls : ''), 'data-mood': opts.mood || 'happy' }, av, bubble);
  };

  /* Astuce des fiches : « Le conseil de Pioupiou » */
  CT.duckTip = function(text){
    return CT.duck(text, { title: 'Le conseil de Pioupiou', small: true, cls: 'duck-tip', mood: 'think' });
  };

  /* Remplace le paragraphe d'introduction d'une vue par une bulle de Pioupiou */
  CT.duckify = function(root){
    const lead = root && root.querySelector(':scope > p.lead');
    if (!lead) return;
    const d = CT.duck(lead.textContent, { cls: 'lead' });
    lead.replaceWith(d);
  };

  /* Accueil de la page Séances */
  CT.duckHello = function(list, lastAvg, prevAvg){
    const hr = new Date().getHours();
    const salut = hr < 6 ? 'Encore debout ?' : hr < 12 ? 'Bonjour, archer !' : hr < 18 ? 'Salut, archer !' : 'Bonsoir, archer !';
    let msg;
    if (!list.length) msg = 'Piou piou ! Moi c’est Pioupiou, le poussin de la 1re Cie. Créez votre première séance : vous photographiez le blason, vous touchez chaque flèche, et je compte les points pour vous.';
    else if (lastAvg != null && prevAvg != null && lastAvg > prevAvg + 0.05) msg = 'Votre dernière séance est meilleure que la précédente (' + CT.num(lastAvg, 1) + ' par flèche). On continue sur cette lancée ?';
    else if (lastAvg != null && prevAvg != null && lastAvg < prevAvg - 0.05) msg = 'La dernière séance était un peu en dessous. Pas de panique : regardez le nuage de points, il dit souvent quoi corriger.';
    else msg = pick(['Prêt pour une nouvelle volée ? Touchez « Nouvelle séance » pour commencer.',
      'Un bon échauffement, quelques volées près de la cible, puis on recule. Je compte quand vous voulez.',
      'Besoin d’un réglage ? Le Manuel répond à presque tout, et le Chrono vous met en condition de concours.']);
    return CT.duck(msg, { title: salut, cls: 'hello' });
  };

  /* Lecture du groupement + encouragement selon la moyenne par flèche */
  CT.duckCheer = function(st, reading){
    const avg = st && st.avg != null ? st.avg : null;
    let title = 'Mon avis sur ce groupe', mood = 'think';
    if (avg != null){
      if (avg >= 9.3){ title = 'Piou piou ! Quel groupe !'; mood = 'cheer'; }
      else if (avg >= 8.5){ title = 'Très joli tir !'; mood = 'cheer'; }
      else if (avg >= 7){ title = 'C’est du solide'; mood = 'happy'; }
      else { title = 'On progresse, flèche après flèche'; mood = 'calm'; }
    }
    return CT.duck(reading, { title, mood, cls: 'cheer' });
  };

  /* Phrases du chrono selon la phase */
  CT.duckTimer = {
    idle: 'Réglez la durée, puis « Démarrer ». Je siffle comme l’arbitre : 2 coups pour aller au pas de tir, 1 coup pour tirer.',
    prep: 'Avancez au pas de tir, encochez sans tirer. Respirez calmement.',
    shoot: 'C’est à vous ! Une flèche après l’autre, gardez votre routine.',
    warn: 'Il reste peu de temps : finissez votre volée sans vous précipiter.',
    collect: 'On va chercher les flèches ! Notez vos points avant de les retirer.',
    done: 'Fin de la simulation. Bien joué ! Un petit bilan dans Séances ?',
    pause: 'En pause. Je vous attends.'
  };
})();
