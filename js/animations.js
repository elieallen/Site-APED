/* APED Design — animations.js (V5)
   Chargé par main.js APRÈS GSAP 3.13 + ScrollTrigger + SplitText + CustomEase
   + Lenis, et JAMAIS si prefers-reduced-motion (fallback statique en CSS).

   Règles (CLAUDE.md) :
   - easing signature cubic-bezier(0.625, 0.05, 0, 1) partout par défaut ;
   - reveals de texte TOUJOURS en masque (overflow hidden + translateY 110%) ;
   - uniquement transform et opacity ; transitions de fond 1.2 s ;
   - tout est réversible ou rejouable proprement au scroll. */
(function () {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.Lenis) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (window.CustomEase) {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("aped", "0.625, 0.05, 0, 1");
    gsap.defaults({ ease: "aped" });
  } else {
    gsap.defaults({ ease: "power4.out" });
  }

  var root = document.documentElement;
  var BG_LIGHT = "#F4F3F1", FG_DARK = "#14181A";

  /* ── 1. Smooth scroll : Lenis synchronisé avec ScrollTrigger ──
     lerp 0.12 : réponse plus directe au doigt/à la molette (0.09 donnait
     une sensation de flottement/retard). */
  var lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.0, smoothWheel: true });
  window.lenis = lenis; // utilisé par scripts/verify.js pour scroller
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var href = a.getAttribute("href");
      if (href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.4 });
    });
  });

  document.fonts.ready.then(init);

  function init() {
    /* Le mode « fx » rend les sections foncées transparentes :
       c'est la racine (variables --page-bg/--page-fg) qui porte la couleur. */
    gsap.set(root, { "--page-bg": BG_LIGHT, "--page-fg": FG_DARK });
    root.classList.add("fx");

    /* Les PINS sont créés EN PREMIER, dans l'ordre du document :
       ScrollTrigger compense le pin-spacer pour les triggers créés après
       eux — l'inverse fausse les starts de tout ce qui suit un pin. */
    setupExpand();
    setupFlow();
    setupBackgroundTransitions();
    var heroLines = setupTitleReveals();
    setupHeroChoreography(heroLines);
    setupManifeste();
    setupParagraphReveals();
    setupMediaReveals();
    setupGridEntrances();
    setupProcess();
    setupStatsCounters();
    setupProgressBar();
    setupFooter();

    ScrollTrigger.refresh();
    setupThreeLazy();
  }

  /* ── Barre de progression de lecture (2 px, scaleX scrubbé) ── */
  function setupProgressBar() {
    var bar = document.getElementById("progress-bar");
    if (!bar) return;
    gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "max", scrub: 0.4 }
    });
  }

  /* ── Compteurs des statistiques : 0 → valeur, 1.2 s power2.out, une fois.
     Préfixe (+) et suffixe (%, ms) intacts, décimale à virgule respectée. */
  function setupStatsCounters() {
    gsap.utils.toArray(".stat-num").forEach(function (el) {
      var m = el.textContent.match(/^([+]?)([\d,]+)(.*)$/);
      if (!m) return;
      var prefix = m[1];
      var target = parseFloat(m[2].replace(",", "."));
      var suffix = m[3];
      var decimals = m[2].indexOf(",") >= 0 ? 1 : 0;
      var state = { v: 0 };
      function render() {
        var txt = state.v.toFixed(decimals).replace(".", ",");
        el.textContent = prefix + txt + suffix;
      }
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: function () {
          gsap.to(state, {
            v: target,
            duration: 1.2,
            ease: "power2.out",
            onUpdate: render,
            onComplete: render
          });
        }
      });
    });
  }

  /* ── Scroll-expand : le média grandit jusqu'à remplir l'écran ──
     Pin + scrub : le média passe de 300×400 (210×290 mobile) à ~90vw×85vh
     pendant que les deux moitiés du titre s'écartent vers les bords.
     width/height animés (et non scale) : le morph portrait→paysage garde
     le recadrage object-fit correct et le rendu net — un seul élément
     absolu, aucun reflow du document. Tailles de départ EN PHASE avec
     styles.css (html.fx .expand-media). */
  function setupExpand() {
    var stage = document.getElementById("expand-stage");
    var media = document.getElementById("expand-media");
    if (!stage || !media) return;
    var left = document.getElementById("expand-left");
    var right = document.getElementById("expand-right");
    var veil = document.getElementById("expand-veil");
    var hint = document.getElementById("expand-hint");
    var content = document.getElementById("expand-content");
    var mm = gsap.matchMedia();

    mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, function (ctx) {
      var mob = ctx.conditions.mobile;
      var W0 = mob ? 210 : 300, H0 = mob ? 290 : 400;

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: mob ? "+=120%" : "+=150%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true
        },
        defaults: { ease: "none" }
      });

      tl.fromTo(media,
        { width: W0, height: H0, borderRadius: 22 },
        {
          width: function () { return Math.round(window.innerWidth * (mob ? 0.95 : 0.9)); },
          height: function () { return Math.round(window.innerHeight * (mob ? 0.78 : 0.85)); },
          borderRadius: 14,
          duration: 1
        }, 0)
        .fromTo(veil, { opacity: 0.7 }, { opacity: 0.4, duration: 1 }, 0)
        .fromTo(left, { x: 0, opacity: 1 }, {
          x: function () { return -(window.innerWidth / 2 + left.offsetWidth); },
          opacity: 0.45,
          duration: 1
        }, 0)
        .fromTo(right, { x: 0, opacity: 1 }, {
          x: function () { return window.innerWidth / 2 + right.offsetWidth; },
          opacity: 0.45,
          duration: 1
        }, 0);
      if (hint) tl.to(hint, { opacity: 0, duration: 0.12 }, 0);
      /* gsap.matchMedia() nettoie seul tweens et ScrollTriggers du contexte */
    });

    /* Contenu révélé après le dé-pin : fondu + léger y, réversible */
    if (content) {
      gsap.from(content.children, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        scrollTrigger: { trigger: content, start: "top 88%", toggleActions: "play none none reverse" }
      });
    }
  }

  /* ── Flow portfolio : scroll vertical → défilé horizontal épinglé ──
     Skew des cartes proportionnel à la vélocité + parallaxe interne
     différentielle (chaque média suivant avance ~10 % plus vite) +
     curseur pastille « Voir » + mockup accéléré au survol. */
  function setupFlow() {
    var flow = document.getElementById("concepts-flow");
    var track = document.getElementById("flow-track");
    if (!flow || !track) return;
    var cards = gsap.utils.toArray(".flow-card");
    var mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", function () {
      var distance = function () { return track.scrollWidth - window.innerWidth; };

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: flow,
          start: "top top",
          end: function () { return "+=" + distance(); },
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1
        },
        defaults: { ease: "none" }
      });
      tl.to(track, { x: function () { return -distance(); } }, 0);

      var reveals = [];
      cards.forEach(function (card, i) {
        var frame = card.querySelector(".flow-media");
        var media = card.querySelector(".mockup-media");
        if (!media) return;
        // Parallaxe interne : le média de la carte i glisse un peu plus vite
        gsap.set(media, { scale: 1.15 });
        tl.fromTo(media, { xPercent: 4 + i * 1.2 }, { xPercent: -(4 + i * 1.2) }, 0);
        // Rideau déclenché par l'arrivée HORIZONTALE de la carte.
        // clearProps en fin : un clip-path inline résiduel (même inset 0)
        // force la composition LOGICIELLE de la vidéo à chaque frame.
        gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
        reveals.push(gsap.to(frame, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "power4.inOut",
          paused: true,
          onComplete: function () { gsap.set(frame, { clearProps: "clipPath" }); },
          scrollTrigger: {
            trigger: card,
            containerAnimation: tl,
            start: "left 88%",
            once: true
          }
        }));
      });

      // Vitesse variable : skew léger, retour doux (clamp ±3°)
      var skewTo = gsap.quickTo(cards, "skewX", { duration: 0.4, ease: "power3.out" });
      var clamp = gsap.utils.clamp(-3, 3);
      var onScroll = function (e) { skewTo(clamp(-e.velocity * 0.12)); };
      lenis.on("scroll", onScroll);

      return function () {
        lenis.off("scroll", onScroll);
        reveals.forEach(function (t) {
          if (t.scrollTrigger) t.scrollTrigger.kill();
          t.kill();
        });
        gsap.set(cards, { skewX: 0 });
        gsap.set(track, { x: 0 });
        gsap.set(".flow-media", { clearProps: "clipPath" });
      };
    });

    /* Mobile : cartes empilées, rideau vertical classique */
    mm.add("(max-width: 767px)", function () {
      var triggers = [];
      cards.forEach(function (card) {
        var frame = card.querySelector(".flow-media");
        if (!frame) return;
        gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
        var tw = gsap.to(frame, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "power4.inOut",
          onComplete: function () { gsap.set(frame, { clearProps: "clipPath" }); },
          scrollTrigger: { trigger: frame, start: "top 85%", once: true }
        });
        triggers.push(tw);
      });
      return function () {
        triggers.forEach(function (t) {
          if (t.scrollTrigger) t.scrollTrigger.kill();
          t.kill();
        });
        gsap.set(".flow-media", { clearProps: "clipPath" });
      };
    });

    /* Curseur pastille + accélération du mockup au survol (desktop fin) */
    mm.add("(pointer: fine)", function () {
      var cursor = document.getElementById("cursor");
      if (!cursor) return;
      var xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
      var yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });
      var move = function (e) { xTo(e.clientX); yTo(e.clientY); };
      window.addEventListener("pointermove", move, { passive: true });

      var handlers = [];
      cards.forEach(function (card) {
        var name = (card.querySelector(".mockup-media") || {}).dataset;
        var enter = function () {
          gsap.to(cursor, { scale: 1, duration: 0.4, ease: "back.out(1.6)" });
          if (name && window.APEDConcepts) APEDConcepts.speed(name.concept, 2.2);
        };
        var leave = function () {
          gsap.to(cursor, { scale: 0, duration: 0.35 });
          if (name && window.APEDConcepts) APEDConcepts.speed(name.concept, 1);
        };
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        handlers.push([card, enter, leave]);
      });

      return function () {
        window.removeEventListener("pointermove", move);
        handlers.forEach(function (h) {
          h[0].removeEventListener("pointerenter", h[1]);
          h[0].removeEventListener("pointerleave", h[2]);
        });
      };
    });
  }

  /* ── 2. Transitions de fond clair ↔ sombre ──
     Un ScrollTrigger par frontière de couleur (start 'top 55%'),
     tween 1.2 s power2.inOut, réversible en remontant.
     Répartition V5 : hero/manifeste/services CLAIR → concepts/stats SOMBRE
     → processus/tarifs CLAIR → interlude/contact/footer SOMBRE. */
  function setupBackgroundTransitions() {
    var applied = null;
    function tweenTo(bg, fg) {
      if (bg === applied) return;
      applied = bg;
      gsap.to(root, {
        "--page-bg": bg,
        "--page-fg": fg,
        duration: 1.2,
        ease: "power2.inOut",
        overwrite: "auto"
      });
    }

    var sections = gsap.utils.toArray("[data-bg]");
    var prevBg = BG_LIGHT, prevFg = FG_DARK;
    sections.forEach(function (section) {
      var bg = section.dataset.bg, fg = section.dataset.fg;
      if (bg !== prevBg) {
        var from = { bg: prevBg, fg: prevFg };
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          onEnter: function () { tweenTo(bg, fg); },
          onLeaveBack: function () { tweenTo(from.bg, from.fg); }
        });
      }
      prevBg = bg; prevFg = fg;
    });

    /* Filet de sécurité : après tout refresh (chargement 3D, resize…),
       ré-applique la couleur correspondant à la position réelle — le
       système redevient cohérent même si un événement s'est perdu. */
    ScrollTrigger.addEventListener("refresh", function () {
      var probe = window.scrollY + window.innerHeight * 0.55;
      var bg = BG_LIGHT, fg = FG_DARK;
      for (var i = 0; i < sections.length; i++) {
        var top = sections[i].getBoundingClientRect().top + window.scrollY;
        if (top <= probe) { bg = sections[i].dataset.bg; fg = sections[i].dataset.fg; }
      }
      tweenTo(bg, fg);
    });
  }

  /* ── 3. Reveals de titres en MASQUE, ligne par ligne ──
     y 110 % → 0, 1.2 s, stagger 0.08, power4.out. Jamais de fondu sec. */
  function setupTitleReveals() {
    var heroTitle = document.querySelector(".hero-title");
    var heroLines = [];
    document.querySelectorAll("[data-reveal-lines]").forEach(function (el) {
      var split = new SplitText(el, { type: "lines", mask: "lines", linesClass: "split-line", aria: "none" });
      if (el === heroTitle) { heroLines = split.lines; return; }
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.2,
        ease: "power4.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      });
    });
    return heroLines;
  }

  /* ── Chorégraphie d'entrée du hero (structure Cuberto) ──
     canvas 0.8 s → titre masqué 0.35 s (1.2 s, stagger 0.09) → sous-titre
     0.95 s → CADRE en rideau + zoom interne 1.1 s → play pop 2.0 s → nav.
     Total < 2.5 s, zéro pop, zéro CLS (aspect-ratio réservé). */
  function setupHeroChoreography(heroLines) {
    var frame = document.getElementById("hero-frame");
    var frameInner = document.getElementById("hero-frame-inner");
    var play = document.getElementById("hero-play");

    var tl = gsap.timeline();
    tl.from("#hero-ambient", { opacity: 0, duration: 0.8, ease: "power2.out" }, 0)
      .from("#hero .overline", { opacity: 0, y: 14, duration: 0.6 }, 0.2);
    if (heroLines.length) {
      tl.from(heroLines, { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.09 }, 0.35);
    }
    tl.from(".hero-sub", { opacity: 0, y: 24, duration: 0.9 }, 0.95);
    if (frame) {
      tl.fromTo(frame,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "power4.inOut",
          onComplete: function () { gsap.set(frame, { clearProps: "clipPath" }); }
        }, 1.1)
        .fromTo(frameInner, { scale: 1.15 }, { scale: 1, duration: 1.2, ease: "power4.inOut" }, 1.1);
    }
    if (play) {
      tl.from(play, { scale: 0, duration: 0.55, ease: "back.out(1.7)" }, 2.0);
    }
    tl.from(".site-header", { opacity: 0, y: -16, duration: 0.7 }, 1.3)

    /* Sortie au scroll : le texte remonte plus vite, le cadre traîne
       légèrement (parallaxe), le canvas de fond reste derrière. */
    gsap.timeline({
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
      defaults: { ease: "none" }
    })
      .to(".hero-inner", { yPercent: -18, opacity: 0.12 }, 0)
      .to(frame, { yPercent: -6 }, 0)
      .to("#hero-ambient", { yPercent: 15, opacity: 0.5 }, 0);

    setupHeroLightbox(frame, play);

    gsap.fromTo("#interlude-ambient", { yPercent: -8 }, {
      yPercent: 8,
      ease: "none",
      scrollTrigger: { trigger: "#interlude", start: "top bottom", end: "bottom top", scrub: true }
    });
  }

  /* ── Lightbox du cadre héro : vraie vidéo en plein écran, ou
     agrandissement FLIP du placeholder 3D. Échap / clic pour fermer. ── */
  function setupHeroLightbox(frame, play) {
    if (!frame || !play || !window.Flip) return;
    var backdrop = document.getElementById("hero-backdrop");
    var video = document.getElementById("hero-video");
    var zoomed = false;

    function toggle(open) {
      if (open === zoomed) return;
      zoomed = open;
      var state = Flip.getState(frame);
      frame.classList.toggle("zoomed", open);
      document.documentElement.classList.toggle("hero-lightbox-open", open);
      if (backdrop) backdrop.classList.toggle("on", open);
      Flip.from(state, { duration: 0.8, ease: "power4.inOut", scale: false });
      if (open) {
        lenis.stop();
        if (window.APEDHeroHasVideo && video) {
          video.controls = true;
          video.muted = false;
          video.play().catch(function () {});
        }
      } else {
        lenis.start();
        if (window.APEDHeroHasVideo && video) {
          video.controls = false;
          video.muted = true;
        }
      }
    }

    play.addEventListener("click", function () { toggle(!zoomed); });
    if (backdrop) backdrop.addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") toggle(false);
    });
  }

  /* ── Manifeste : mot à mot, scrubbé (copie lecteur d'écran intacte) ── */
  function setupManifeste() {
    var phrase = document.getElementById("manifeste-phrase");
    if (!phrase) return;
    var sr = document.createElement("p");
    sr.className = "visually-hidden";
    sr.textContent = phrase.textContent;
    phrase.parentNode.insertBefore(sr, phrase);
    phrase.setAttribute("aria-hidden", "true");
    var words = new SplitText(phrase, { type: "words", aria: "none" }).words;
    gsap.set(words, { opacity: 0.16 });
    gsap.to(words, {
      opacity: 1,
      ease: "none",
      stagger: 0.4,
      scrollTrigger: { trigger: phrase, start: "top 80%", end: "bottom 52%", scrub: true }
    });
  }

  /* ── Paragraphes d'appui : y 24 + fondu, 0.9 s ── */
  function setupParagraphReveals() {
    gsap.utils.toArray(".section-intro, .pricing-note").forEach(function (p) {
      gsap.from(p, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        scrollTrigger: { trigger: p, start: "top 88%", once: true }
      });
    });
  }

  /* ── Widgets « lignes de lumière » : simple fondu ──
     Ce sont des motifs fondus dans le fond de section, pas des boîtes
     médias : un rideau clip-path les re-encadrerait visuellement. Les
     cartes du flow gardent leur rideau (géré dans setupFlow). */
  function setupMediaReveals() {
    gsap.utils.toArray(".widget-media").forEach(function (frame) {
      gsap.from(frame, {
        opacity: 0,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: frame, start: "top 85%", once: true }
      });
    });
  }

  /* ── Entrées des grilles (blocs visuels, pas du texte sec) ──
     clearProps en fin de course : les hovers CSS (transform) reprennent
     la main, sinon le transform inline de GSAP les neutralise. */
  function setupGridEntrances() {
    [
      [".services-grid", ".service"],
      [".stats-grid", ".stat"],
      [".pricing-grid", ".price-card"]
    ].forEach(function (pair) {
      var grid = document.querySelector(pair[0]);
      if (!grid) return;
      var items = grid.querySelectorAll(pair[1]);
      gsap.from(items, {
        y: 42,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        scrollTrigger: { trigger: grid, start: "top 82%", once: true },
        onComplete: function () { gsap.set(items, { clearProps: "transform,opacity" }); }
      });
    });
  }

  /* ── Processus : courant qui se dessine (rebâti en Phase 3) ── */
  function setupProcess() {
    var wrap = document.getElementById("process-wrap");
    if (!wrap) return;
    var steps = gsap.utils.toArray(".step");
    var mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", function () {
      var current = document.getElementById("circuit-current");
      var particle = document.getElementById("circuit-particle");
      var halo = document.getElementById("circuit-halo");
      if (!current || !particle) return;
      var L = current.getTotalLength();
      current.style.strokeDasharray = L;
      current.style.strokeDashoffset = L;

      // Seuils d'activation calculés depuis les positions réelles des
      // nœuds sur le tracé (x=500, y=200/600/1000/1400 dans le viewBox).
      var anchors = [[500, 200], [500, 600], [500, 1000], [500, 1400]];
      var fractions = anchors.map(function (a) {
        var best = 0, bestD = Infinity;
        for (var i = 0; i <= 600; i++) {
          var pt = current.getPointAtLength((i / 600) * L);
          var d = (pt.x - a[0]) * (pt.x - a[0]) + (pt.y - a[1]) * (pt.y - a[1]);
          if (d < bestD) { bestD = d; best = i / 600; }
        }
        return best;
      });

      var st = ScrollTrigger.create({
        trigger: wrap,
        start: "top 60%",
        end: "bottom 70%",
        scrub: 0.8,
        onUpdate: function (self) {
          var p = self.progress;
          // Se dessine en descendant, se rétracte en remontant
          current.style.strokeDashoffset = L * (1 - p);
          // Tête du courant : point + halo doux, positionnés en continu
          var pt = current.getPointAtLength(L * p);
          var on = p > 0.005 && p < 0.995 ? "1" : "0";
          particle.setAttribute("cx", pt.x);
          particle.setAttribute("cy", pt.y);
          particle.setAttribute("opacity", on);
          if (halo) {
            halo.setAttribute("cx", pt.x);
            halo.setAttribute("cy", pt.y);
            halo.setAttribute("opacity", on);
          }
          steps.forEach(function (step, i) {
            step.classList.toggle("lit", p >= fractions[i] - 0.008);
          });
        }
      });
      return function () {
        st.kill();
        current.style.strokeDasharray = "";
        current.style.strokeDashoffset = "";
      };
    });

    mm.add("(max-width: 767px)", function () {
      var line = document.getElementById("process-line");
      var st = ScrollTrigger.create({
        trigger: wrap,
        start: "top 72%",
        end: "bottom 58%",
        scrub: 1,
        onUpdate: function (self) {
          if (line) line.style.setProperty("--progress", self.progress.toFixed(4));
        }
      });
      var triggers = steps.map(function (step) {
        return ScrollTrigger.create({
          trigger: step,
          start: "top 64%",
          onEnter: function () { step.classList.add("lit"); },
          onLeaveBack: function () { step.classList.remove("lit"); }
        });
      });
      return function () { st.kill(); triggers.forEach(function (t) { t.kill(); }); };
    });
    /* La révélation des blocs de texte est pilotée par l'activation des
       nœuds (.lit) en CSS — voir styles.css. */
  }

  /* ── Pied de page : wordmark géant, lettres en stagger masqué ── */
  function setupFooter() {
    var brand = document.querySelector(".footer-brand");
    if (!brand) return;
    var split = new SplitText(brand, { type: "chars", mask: "chars", aria: "none" });
    gsap.from(split.chars, {
      yPercent: 112,
      duration: 1.1,
      ease: "power4.out",
      stagger: 0.035,
      scrollTrigger: { trigger: ".site-footer", start: "top 80%", once: true }
    });
  }

  /* ── Laptop 3D : import dynamique, desktop + WebGL seulement ── */
  function setupThreeLazy() {
    var showcase = document.getElementById("showcase-3d");
    if (!showcase) return;

    function fallback() {
      var wrap = document.getElementById("showcase");
      if (wrap) wrap.style.display = "none";
      ScrollTrigger.refresh();
    }

    if (window.innerWidth < 768) return; // la hauteur n'est pas réservée en mobile
    try {
      var probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return fallback();
    } catch (e) { return fallback(); }

    var loaded = false;
    // Import dynamique quand la section approche à ~200 % du viewport
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || loaded) return;
        loaded = true;
        io.disconnect();
        import("./three-scene.js")
          .then(function (mod) { return mod.init(); })
          .then(function () { ScrollTrigger.refresh(); })
          .catch(fallback);
      });
    }, { rootMargin: Math.round(window.innerHeight * 2) + "px 0px" });
    io.observe(showcase);
  }
})();
