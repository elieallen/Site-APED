/* ============================================================
   Serrurier MRC Montcalm — main.js
   Lenis + GSAP (ScrollTrigger, SplitText) — tout est désactivé
   proprement si prefers-reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var REDUIT = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Année du footer ---------- */
  var annee = document.getElementById('annee');
  if (annee) annee.textContent = String(new Date().getFullYear());

  /* ---------- Nav : fond solide dès qu'on quitte le haut ---------- */
  var nav = document.getElementById('nav');
  function majNav() {
    nav.classList.toggle('nav--solide', window.scrollY > 40);
  }
  majNav();
  window.addEventListener('scroll', majNav, { passive: true });

  /* ---------- Bouton d'appel sticky : caché tant que le hero est visible ---------- */
  /* Caché sur le hero (CTA déjà visibles) et sur la section contact
     (le gros numéro est déjà là) */
  var sticky = document.querySelector('.appel-sticky');
  var hero = document.querySelector('.hero');
  var contact = document.querySelector('.contact');
  if (sticky && hero && contact && 'IntersectionObserver' in window) {
    sticky.classList.add('appel-sticky--cache');
    var visibles = { hero: true, contact: false };
    function majSticky() {
      sticky.classList.toggle('appel-sticky--cache', visibles.hero || visibles.contact);
    }
    new IntersectionObserver(function (entrees) {
      visibles.hero = entrees[0].isIntersecting;
      majSticky();
    }, { threshold: 0.25 }).observe(hero);
    new IntersectionObserver(function (entrees) {
      visibles.contact = entrees[0].isIntersecting;
      majSticky();
    }, { threshold: 0.15 }).observe(contact);
  }

  /* ---------- Slot vidéo hero : activé si assets/hero.mp4 existe ---------- */
  if (!REDUIT) {
    fetch('assets/hero.mp4', { method: 'HEAD' }).then(function (rep) {
      if (!rep.ok) return;
      var media = document.querySelector('.hero__media');
      var video = document.createElement('video');
      video.src = 'assets/hero.mp4';
      video.poster = 'assets/hero.jpg';
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('aria-hidden', 'true');
      media.appendChild(video);
    }).catch(function () { /* pas de vidéo : l'image reste */ });
  }

  /* ============================================================
     Animations — seulement si GSAP est chargé et motion permis
     ============================================================ */
  if (REDUIT || typeof gsap === 'undefined') return;

  document.documentElement.classList.add('anim');
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out', duration: 1 });

  /* ---------- Lenis smooth scroll ---------- */
  if (typeof Lenis !== 'undefined') {
    var lenis = new Lenis({ lerp: 0.11 });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Ancres via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var cible = document.querySelector(a.getAttribute('href'));
        if (!cible) return;
        e.preventDefault();
        lenis.scrollTo(cible, { offset: -20 });
      });
    });
  }

  /* ---------- Hero : reveal SplitText en masque ---------- */
  var heroTitre = document.querySelector('.hero__titre');
  if (heroTitre && document.fonts) {
    document.fonts.ready.then(function () {
      var split = new SplitText(heroTitre, { type: 'lines', linesClass: 'ligne-masque-int' });
      split.lines.forEach(function (l) {
        var enveloppe = document.createElement('span');
        enveloppe.className = 'ligne-masque';
        l.parentNode.insertBefore(enveloppe, l);
        enveloppe.appendChild(l);
      });
      gsap.set(heroTitre, { autoAlpha: 1 });
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.09,
        ease: 'power4.out',
      });
      gsap.from(['.hero__panneau .eyebrow', '.hero__sous-titre', '.badge-avis', '.hero__ctas'], {
        autoAlpha: 0,
        y: 26,
        duration: 1,
        stagger: 0.08,
        delay: 0.35,
        clearProps: 'all',
      });
    });
  }

  /* ---------- Reveals génériques au scroll ---------- */
  function reveal(cibles, options) {
    gsap.utils.toArray(cibles).forEach(function (groupe) {
      var elements = options && options.enfants
        ? groupe.querySelectorAll(options.enfants)
        : [groupe];
      gsap.from(elements, {
        autoAlpha: 0,
        y: 40,
        duration: 1,
        stagger: 0.09,
        clearProps: 'opacity,visibility,transform',
        scrollTrigger: { trigger: groupe, start: 'top 82%' },
      });
    });
  }
  reveal('.services .section-tete');
  reveal('.services__grille', { enfants: '.carte-service' });
  reveal('.pourquoi .section-tete');
  reveal('.avis .section-tete');
  reveal('.avis__grille', { enfants: '.carte-avis' });
  reveal('.zone .section-tete');
  reveal('.zone__note');
  reveal('.contact__panneau');

  gsap.from('.zone__grille li', {
    autoAlpha: 0,
    y: 18,
    duration: 0.7,
    stagger: 0.035,
    clearProps: 'opacity,visibility,transform',
    scrollTrigger: { trigger: '.zone__grille', start: 'top 85%' },
  });

  /* ---------- Parallax léger : fond des services ---------- */
  gsap.fromTo('.services__bg', { yPercent: -7 }, {
    yPercent: 7,
    ease: 'none',
    scrollTrigger: { trigger: '.services', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* ---------- Compteurs « Pourquoi nous » ---------- */
  gsap.utils.toArray('.compteur').forEach(function (el) {
    var cible = parseFloat(el.dataset.cible);
    var decimales = parseInt(el.dataset.decimales || '0', 10);
    var suffixe = el.dataset.suffixe || '';
    var etat = { v: 0 };
    gsap.to(etat, {
      v: cible,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
      onUpdate: function () {
        el.textContent = etat.v.toFixed(decimales).replace('.', ',') + suffixe;
      },
    });
  });

  /* ============================================================
     Séquence signature « Le mécanisme »
     Clé se dessine → glisse dans la rainure → goupilles s'alignent
     → rotor tourne 90° → voile « déverrouillé » s'ouvre en clip-path
     ============================================================ */
  var trace = document.getElementById('meca-cle-trace');
  if (trace) {
    var longueur = trace.getTotalLength();
    var CENTRE = '820 260'; // centre du rotor dans le viewBox

    // États initiaux : clé invisible, goupilles enfoncées dans la rainure
    gsap.set(trace, { strokeDasharray: longueur, strokeDashoffset: longueur });
    gsap.set('.meca-goupille', { y: 26 });
    gsap.set('.mecanisme__message', { autoAlpha: 0, y: 24 });
    gsap.set('.mecanisme__fin-texte, .mecanisme__fin-sous', { autoAlpha: 0, y: 30 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.mecanisme',
        start: 'top top',
        end: '+=250%',
        pin: '.mecanisme__pin',
        scrub: 1,
        anticipatePin: 1,
      },
    });

    // 1. La clé se dessine
    tl.to(trace, { strokeDashoffset: 0, duration: 3, ease: 'none' })
      .to('.mecanisme__message[data-etape="1"]', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=1')

      // 2. La clé glisse dans la rainure
      .to('#meca-cle', { x: 330, duration: 2.5, ease: 'power2.inOut' }, '+=0.3')

      // 3. Les goupilles s'alignent une à une
      .to('.meca-goupille', { y: 0, duration: 0.5, stagger: 0.35, ease: 'back.out(2)' }, '-=1.2')
      .to('.mecanisme__message[data-etape="2"]', { autoAlpha: 1, y: 0, duration: 0.8 }, '<')

      // 4. Le rotor tourne (la clé suit)
      .to('#meca-rotor', { rotation: 90, svgOrigin: CENTRE, duration: 2, ease: 'power2.inOut' }, '+=0.4')
      .to('#meca-cle', { rotation: 90, svgOrigin: CENTRE, duration: 2, ease: 'power2.inOut' }, '<')
      .to('.mecanisme__message[data-etape="3"]', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.8')

      // 5. Déclic : le voile s'ouvre, puis son texte apparaît
      .to('.mecanisme__fin', { clipPath: 'circle(120% at 50% 55%)', duration: 2.5, ease: 'power2.in' }, '+=0.5')
      .to('.mecanisme__fin-texte', { autoAlpha: 1, y: 0, duration: 0.9 }, '-=1')
      .to('.mecanisme__fin-sous', { autoAlpha: 1, y: 0, duration: 0.9 }, '-=0.6');
  }

  ScrollTrigger.refresh();
})();
