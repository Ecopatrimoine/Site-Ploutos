/* Ploutos - script du site vitrine (lot S5, 08/12/2026) : accueil et page Telechargement.
   Amelioration progressive : sans ce script, tout le contenu est lisible (le parcours en quatre phases
   s'empile, le film garde ses commandes natives). Animations reduites : rien ne bouge seul, rien ne demarre seul.
   Aucun defilement n'est intercepte : les ecouteurs sont passifs, le mouvement suit la page. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var mqCalme = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var calme = mqCalme.matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cl = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, v)); };
  var ez = function (t) { return t * t * (3 - 2 * t); };
  var fmt = function (n) { return Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g, ' '); };

  /* ---------- ecrans redessines : mise a l'echelle exacte (1120 px de large a l'origine) */
  var fits = [];
  function echelle() { fits.forEach(function (f) { f.style.setProperty('--s', f.clientWidth / 1120); }); }
  function suivre(f) { fits.push(f); }
  $$('.fit').forEach(function (f) { if (f.querySelector(':scope > .ecran')) suivre(f); });
  if ('ResizeObserver' in window) new ResizeObserver(echelle).observe(document.body); else addEventListener('resize', echelle);
  echelle();

  /* ---------- compteurs */
  function compter(el) {
    var fin = +el.getAttribute('data-count');
    if (calme) { el.textContent = fmt(fin); return; }
    var t0 = performance.now(), d = 1100;
    (function f(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(fin * e); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function lancerVue(v) { v.classList.remove('go'); void v.offsetWidth; v.classList.add('go'); $$('[data-count]', v).forEach(compter); }

  /* ---------- apparitions */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      x.target.classList.add('in');
      if (x.target.classList.contains('anime')) { x.target.classList.add('go'); $$('.vue', x.target).forEach(lancerVue); }
      io.unobserve(x.target);
    });
  }, { threshold: 0.2 }) : null;
  $$('.rv, .etapes, .anime').forEach(function (e) { if (io) io.observe(e); else e.classList.add('in', 'go'); });
  if (!io) $$('.vue').forEach(function (v) { v.classList.add('go'); });

  /* ---------- menu de la barre (ecrans moyens et petits) */
  var menu = $('.menu');
  if (menu) {
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  }

  /* ---------- boucle d'animation a la demande (s'arrete quand tout est pose) */
  var taches = [], enCours = false;
  function relancer() { if (!enCours) { enCours = true; requestAnimationFrame(boucle); } }
  function boucle() { var bouge = false; taches.forEach(function (t) { if (t()) bouge = true; }); if (bouge) requestAnimationFrame(boucle); else enCours = false; }
  addEventListener('scroll', relancer, { passive: true });
  addEventListener('resize', relancer, { passive: true });
  var mx = 0, my = 0, cx = 0, cy = 0, fin = window.matchMedia && matchMedia('(pointer: fine)').matches;
  if (fin) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; relancer(); }, { passive: true });
  taches.push(function () { cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06; return Math.abs(mx - cx) + Math.abs(my - cy) > 0.001; });

  /* ---------- haut de page : le texte s'efface, l'ecran du film se redresse */
  var hero = $('.hero'), texte = $('.hero .texte'), ht = $('#heroTilt'), stage = $('.hero .stage');
  if (hero && ht && !calme) {
    var sy = scrollY, hs = 0;
    taches.push(function () {
      sy += (scrollY - sy) * 0.14;
      var hf = cl(sy / 560);
      if (texte) { texte.style.opacity = 1 - ez(hf) * 0.92; texte.style.transform = 'translateY(' + (hf * 70) + 'px) scale(' + (1 - hf * 0.04) + ')'; }
      var r = stage.getBoundingClientRect(), p = cl((innerHeight - r.top) / (innerHeight * 0.95));
      hs += (p - hs) * 0.14;
      var etroit = innerWidth < 820;
      ht.style.setProperty('--rx', ((etroit ? 10 : 24) * (1 - ez(hs)) - cy * 3) + 'deg');
      ht.style.setProperty('--ry', (etroit ? 0 : cx * 6) + 'deg');
      ht.style.setProperty('--sc', 0.88 + 0.12 * ez(hs));
      return Math.abs(scrollY - sy) > 0.5 || Math.abs(p - hs) > 0.001;
    });
  }

  /* ---------- parcours en quatre phases : l'ecran reste, le texte arrive puis repart */
  var parc = $('#parcours');
  if (parc) {
    var pin = $('.pin', parc), pas = $$('.pas', parc), jal = $$('.jal i', parc), colle = $('.colle', parc), tilt = $('#parcTilt'), fant = $('.fant', parc);
    var PH = ['Collecte', 'Bilan', 'Hypothèses', 'Souscription'];
    var grand = null, r2s = [], sp = 0, actif = false;
    var construire = function () {
      if (grand) return;
      var src = $$('.ecr .ecran', parc);
      grand = document.createElement('div'); grand.className = 'fit';
      var e = document.createElement('div'); e.className = 'ecran multi anime'; e.setAttribute('aria-hidden', 'true');
      var b = $('.bande', src[0]).cloneNode(true); b.classList.add('glisse');
      var g = document.createElement('span'); g.className = 'gliss'; $('.phs', b).insertBefore(g, $('.phs', b).firstChild);
      e.appendChild(b);
      var corps = document.createElement('div'); corps.className = 'corps';
      src.forEach(function (s) { r2s.push($('.r2', s).innerHTML); corps.appendChild($('.vue', s).cloneNode(true)); });
      e.appendChild(corps); grand.appendChild(e); tilt.insertBefore(grand, tilt.firstChild); suivre(grand); echelle();
    };
    var phase = function (n) {
      var e = $('.ecran', grand); if (!e || e.getAttribute('data-phase') === String(n)) return;
      e.setAttribute('data-phase', n); e.style.setProperty('--phc', 'var(--ph' + n + ')');
      $$('.ph', e).forEach(function (p, i) { p.classList.toggle('on', i === n - 1); p.classList.toggle('fait', i < n - 1); });
      var on = $('.ph.on', e), g = $('.gliss', e); if (on && g) { g.style.left = on.offsetLeft + 'px'; g.style.width = on.offsetWidth + 'px'; }
      $('.r2', e).innerHTML = r2s[n - 1];
      $$('.vue', e).forEach(function (v, i) { v.classList.toggle('on', i === n - 1); if (i === n - 1) lancerVue(v); });
      colle.setAttribute('data-p', n); parc.style.setProperty('--phc', 'var(--ph' + n + ')'); if (fant) fant.textContent = '0' + n;
    };
    var epingler = function (oui) {
      if (oui === actif) return; actif = oui;
      parc.classList.toggle('epingle', oui);
      if (oui) { construire(); $('.ecran', grand).removeAttribute('data-phase'); phase(1); echelle(); }
      else pas.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.style.pointerEvents = ''; });
      relancer();
    };
    var decider = function () { epingler(!calme && innerWidth > 1100 && innerHeight >= 600); };
    decider();
    addEventListener('resize', decider, { passive: true });
    taches.push(function () {
      if (!actif) return false;
      var q = pin.getBoundingClientRect(), t = cl(-q.top / (q.height - innerHeight)) * 4;
      sp += (t - sp) * 0.12;
      pas.forEach(function (el, i) {
        var l = sp - i, e = i === 0 ? 1 : ez(cl(l / 0.24)), x = i === 3 ? 0 : ez(cl((l - 0.76) / 0.24));
        var o = (l < -0.02 || (l > 1.02 && i < 3)) ? 0 : e * (1 - x);
        el.style.opacity = o; el.style.transform = 'translateY(' + ((1 - e) * 70 - x * 70) + 'px)';
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      });
      jal.forEach(function (el, i) { el.style.setProperty('--f', cl(sp - i)); });
      phase(cl(Math.floor(sp + 0.12), 0, 3) + 1);
      tilt.style.setProperty('--ry', (-10 + sp * 1.6 + cx * 3) + 'deg');
      tilt.style.setProperty('--rx', (6 - sp * 0.8 - cy * 3) + 'deg');
      return Math.abs(t - sp) > 0.001;
    });
    /* au clavier, le texte d'une phase qui recoit le foyer se montre : on amene la page a sa position */
    pas.forEach(function (el, i) { el.addEventListener('focusin', function () { if (!actif) return; var q = pin.getBoundingClientRect(); scrollTo({ top: scrollY + q.top + (q.height - innerHeight) * (i + 0.5) / 4, behavior: 'auto' }); }); });
  }

  /* ---------- prevoyance : l'ecran suit doucement le pointeur */
  var prevT = $('#prevTilt');
  if (prevT && !calme) taches.push(function () { if (innerWidth > 940) { prevT.style.setProperty('--ry', (8 + cx * 4) + 'deg'); prevT.style.setProperty('--rx', (4 - cy * 3) + 'deg'); } else { prevT.style.setProperty('--ry', '0deg'); prevT.style.setProperty('--rx', '0deg'); } return false; });
  relancer();

  /* ---------- couleurs du cabinet (essai) */
  var lum = function (h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  var ratio = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var boutons = $$('.nuan button'), trop = $('#trop');
  var poser = function (a, b) { doc.style.setProperty('--cab', a); doc.style.setProperty('--cab2', b); };
  boutons.forEach(function (b) { b.addEventListener('click', function () { boutons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); var c = b.getAttribute('data-c').split(','); poser(c[0], c[1]); if (trop) trop.textContent = ''; }); });
  var choix = $('.lavotre input');
  if (choix) choix.addEventListener('input', function (e) {
    var v = e.target.value;
    if (ratio(v, '#F3EEE3') < 4.5) { if (trop) trop.textContent = 'Trop claire pour la bande : le texte crème y serait illisible. Ploutos la refuserait aussi.'; return; }
    if (trop) trop.textContent = '';
    boutons.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    poser(v, 'color-mix(in srgb, ' + v + ' 62%, #fff)');
  });

  /* ---------- cartes qui s'inclinent sous le pointeur */
  if (!calme && fin) $$('.at, .et1, .pv, .pl, .plat').forEach(function (c) {
    c.addEventListener('pointerenter', function () { c.style.transitionDelay = '0s'; });
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.transform = 'perspective(900px) rotateY(' + (((e.clientX - r.left) / r.width - 0.5) * 5) + 'deg) rotateX(' + (-((e.clientY - r.top) / r.height - 0.5) * 5) + 'deg) translateY(-3px)'; });
    c.addEventListener('pointerleave', function () { c.style.transform = ''; });
  });

  /* ---------- le film du haut de page
     Image d'attente seule au chargement (preload="none"). Le fichier video n'est demande qu'une fois la page
     entierement chargee ET le lecteur visible a 35 % ; il se met en pause hors de vue. Animations reduites :
     rien ne demarre seul, les commandes natives restent ; un clic sur « Voir le film » lance la lecture. */
  var video = $('#film-video');
  if (video) {
    var bouton = $('#film-bouton'), txt = $('#film-txt'), boite = video.parentNode, grandBtn = $('#film-grand');
    var choisi = false, voulu = !calme;
    var etiquette = function () { txt.textContent = video.paused ? 'Lire le film' : 'Mettre en pause'; boite.classList.toggle('pause', video.paused); };
    var preparer = function () {
      if (choisi) return; choisi = true;
      var large = matchMedia('(min-width: 900px)').matches && !(navigator.connection && navigator.connection.saveData);
      video.poster = '/video/ploutos-v3-debut-' + (large ? '1920' : '1280') + '.webp';
      video.src = '/video/ploutos-v3-' + (large ? '1080' : '720') + '.mp4';
      var foyer = document.activeElement === video;
      video.removeAttribute('controls'); hero.classList.add('js-film');
      if (foyer) bouton.focus({ preventScroll: true });
    };
    /* lecture refusee par le navigateur : nos boutons restent seuls et visibles, avec « Lire le film » ; la barre native
       n'est jamais rendue par-dessus eux */
    var lire = function () { preparer(); var p = video.play(); if (p && p.catch) p.catch(etiquette); };
    bouton.addEventListener('click', function () { if (video.paused) { voulu = true; lire(); } else { voulu = false; video.pause(); } });
    if (grandBtn) grandBtn.addEventListener('click', function () { voulu = true; lire(); var f = video.requestFullscreen || video.webkitEnterFullscreen; if (f) f.call(video); });
    video.addEventListener('play', etiquette); video.addEventListener('pause', etiquette);
    $$('[data-film]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); stage.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' }); voulu = true; lire(); });
    });
    var observer = function () {
      if (!('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (voulu) lire(); } else if (choisi && !video.paused) video.pause(); }); }, { threshold: 0.35 }).observe(video);
    };
    if (!calme) { if (document.readyState === 'complete') observer(); else addEventListener('load', observer); }
  }

  /* ---------- Telechargement : le bouton Windows suit seul la derniere version publiee
     En cas d'echec (reseau, reponse invalide, aucun .exe), le lien natif ouvre la page de la derniere version. */
  var win = $('#btn-windows');
  if (win) win.addEventListener('click', function (e) {
    e.preventDefault();
    var repli = function () { window.location.href = win.href; };
    fetch('https://api.github.com/repos/Ecopatrimoine/ploutos-releases/releases/latest')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) { var exe = (d.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); })[0]; if (exe && exe.browser_download_url) window.location.href = exe.browser_download_url; else repli(); })
      .catch(repli);
  });
})();
