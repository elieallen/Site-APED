/* APED Design — hero.js
   Moteur « lignes de lumière » : un champ de fines lignes courbes qui
   ondulent lentement (sinus superposés), traversé par 2-3 signaux qui se
   dessinent en dégradé et parcourent l'écran. Aérien, jamais « matrice ».

   Auto-attache sur tout <canvas data-lines="clair|sombre|auto">.
   - data-lines="auto" : la couleur des lignes suit la variable --page-fg
     (animée par GSAP au scroll) → le motif adopte de lui-même la couleur
     de la section, y compris pendant les transitions clair↔sombre.
   - data-fps="30" : plafonne la boucle (widgets décoratifs).
   Perf : rAF coupé hors viewport et onglet caché, densité réduite de
   moitié sous 768 px, pas de dépendance externe.
   prefers-reduced-motion : une seule frame statique, sans signaux. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PALETTES = {
    clair: {
      base: null, // transparent : la section porte déjà la couleur de fond
      line: "20, 24, 26",
      lineAlpha: 0.10,
      active: "20, 24, 26",
      activeAlpha: 0.50
    },
    sombre: {
      base: null,
      line: "244, 243, 241",
      lineAlpha: 0.11,
      active: "244, 243, 241",
      activeAlpha: 0.45
    },
    /* Widgets fondus dans le fond : un peu plus présents (pas de boîte
       de contraste), couleur résolue à chaque frame depuis --page-fg. */
    auto: {
      base: null,
      line: "20, 24, 26",
      lineAlpha: 0.16,
      active: "20, 24, 26",
      activeAlpha: 0.55
    }
  };

  /* "#14181A", "#fff" ou "rgb(a)(78, 81, 82…)" → "r, g, b" */
  function parseColor(str) {
    str = (str || "").trim();
    if (str[0] === "#") {
      var h = str.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
    }
    var m = str.match(/([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    if (!m) return "20, 24, 26";
    return Math.round(+m[1]) + ", " + Math.round(+m[2]) + ", " + Math.round(+m[3]);
  }

  function attach(canvas) {
    var mode = canvas.dataset.lines;
    var auto = mode === "auto";
    var basePalette = PALETTES[mode] || PALETTES.clair;
    var palette = auto
      ? { base: null, line: basePalette.line, lineAlpha: basePalette.lineAlpha, active: basePalette.active, activeAlpha: basePalette.activeAlpha }
      : basePalette;
    var lastVar = "";
    function syncAutoColor() {
      if (!auto) return;
      var v = getComputedStyle(document.documentElement).getPropertyValue("--page-fg");
      if (v === lastVar) return;
      lastVar = v;
      palette.line = palette.active = parseColor(v);
    }
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var mobile = window.innerWidth < 768;
    var COUNT = 0, STEP = 10;
    var waves = [];   // lignes passives
    var signals = []; // lignes actives (se dessinent et traversent)
    var t0 = Math.random() * 400;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function build() {
      mobile = window.innerWidth < 768;
      // Densité proportionnelle à la hauteur du canvas (max 60 lignes)
      var byHeight = Math.round(H / 17);
      COUNT = Math.max(10, Math.min(mobile ? Math.round(byHeight / 2) : byHeight, 60));
      waves = [];
      for (var i = 0; i < COUNT; i++) {
        var yn = (i + 0.5) / COUNT;
        waves.push({
          yn: yn,
          // 3 sinus superposés, longues périodes, lents
          a1: rand(14, 34), f1: rand(0.0016, 0.0028), s1: rand(0.05, 0.12), p1: rand(0, 6.28),
          a2: rand(6, 14), f2: rand(0.004, 0.007), s2: rand(0.03, 0.08), p2: rand(0, 6.28),
          a3: rand(2, 5), f3: rand(0.010, 0.016), s3: rand(0.02, 0.05), p3: rand(0, 6.28),
          alpha: palette.lineAlpha * rand(0.65, 1.35)
        });
      }
      signals = [];
      /* Petits canvas (widgets) : 1-2 signaux suffisent */
      var n = H < 300 ? 2 : (mobile ? 2 : 3);
      for (var j = 0; j < n; j++) {
        signals.push({
          wave: waves[Math.floor(rand(COUNT * 0.2, COUNT * 0.8))],
          span: rand(0.26, 0.4),          // fraction de largeur visible
          speed: rand(0.045, 0.075),      // traversées lentes (~15-25 s)
          offset: rand(0, 1.6),
          dir: j % 2 === 0 ? 1 : -1
        });
      }
    }

    function yAt(w, x, t) {
      return w.yn * H +
        w.a1 * Math.sin(x * w.f1 + w.p1 + t * w.s1) +
        w.a2 * Math.sin(x * w.f2 + w.p2 + t * w.s2) +
        w.a3 * Math.sin(x * w.f3 + w.p3 + t * w.s3);
    }

    function tracePath(w, t, x0, x1) {
      ctx.beginPath();
      ctx.moveTo(x0, yAt(w, x0, t));
      for (var x = x0 + STEP; x < x1; x += STEP) ctx.lineTo(x, yAt(w, x, t));
      ctx.lineTo(x1, yAt(w, x1, t));
    }

    function draw(t) {
      syncAutoColor();
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      // Champ de lignes passives
      for (var i = 0; i < waves.length; i++) {
        var w = waves[i];
        ctx.strokeStyle = "rgba(" + palette.line + "," + w.alpha + ")";
        tracePath(w, t, 0, W);
        ctx.stroke();
      }

      if (reducedMotion) return;

      // Signaux : segment en dégradé transparent → sombre → transparent
      for (var j = 0; j < signals.length; j++) {
        var s = signals[j];
        var span = s.span * W;
        var travel = W + span * 2;
        var prog = ((t * s.speed + s.offset) % 1.2) / 1.2; // pause naturelle en fin de course
        if (prog > 0.92) continue;                          // respiration entre passages
        var head = (prog / 0.92) * travel;
        var x0 = (s.dir === 1 ? head - span * 2 : W - head) ;
        var x1 = x0 + span * 2;
        var g = ctx.createLinearGradient(x0, 0, x1, 0);
        var c = palette.active;
        g.addColorStop(0, "rgba(" + c + ",0)");
        g.addColorStop(0.5, "rgba(" + c + "," + palette.activeAlpha + ")");
        g.addColorStop(1, "rgba(" + c + ",0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        tracePath(s.wave, t, Math.max(0, x0), Math.min(W, x1));
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    }

    /* ── Boucle : coupée hors viewport / onglet caché,
          plafonnée si data-fps est posé (widgets : 30) ── */
    var running = false, inView = false, visible = !document.hidden;
    var rafId = 0;
    var minDelta = canvas.dataset.fps ? 1000 / parseFloat(canvas.dataset.fps) - 2 : 0;
    var lastFrame = -1e9;

    function frame(now) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      if (minDelta && now - lastFrame < minDelta) return;
      lastFrame = now;
      draw(t0 + now * 0.001);
    }
    function update() {
      var want = inView && visible && !reducedMotion;
      if (want && !running) { running = true; rafId = requestAnimationFrame(frame); }
      else if (!want && running) { running = false; cancelAnimationFrame(rafId); }
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      DPR = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.round(r.width);
      H = Math.round(r.height);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      build();
      draw(t0); // frame immédiate (statique si mouvement réduit)
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inView = e.isIntersecting; });
      update();
    }, { rootMargin: "80px 0px" }).observe(canvas);

    document.addEventListener("visibilitychange", function () {
      visible = !document.hidden;
      update();
    });

    var rto = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rto);
      rto = setTimeout(resize, 180);
    });

    resize();
  }

  document.querySelectorAll("canvas[data-lines]").forEach(attach);

  window.APEDLines = { attach: attach };
})();
