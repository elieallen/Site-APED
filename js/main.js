/* APED Design — main.js
   Navigation, slots vidéo, canvas génératifs d'ambiance,
   chargement différé de GSAP/Lenis puis animations.js. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── En-tête : état « scrolled » ── */
  var header = document.getElementById("site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Menu mobile ── */
  var toggle = document.getElementById("nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Ouvrir le menu");
      }
    });
  }

  /* ── Slots vidéo : si une <source> est fournie, la vidéo remplace
        l'animation générative du même conteneur. ── */
  document.querySelectorAll(".slot-video").forEach(function (video) {
    if (!video.querySelector("source")) return;
    var canvas = video.parentElement.querySelector("canvas");
    if (canvas) canvas.hidden = true;
    video.hidden = false;
    video.dataset.takeover = "1";
    if (reducedMotion) return; // pas d'auto-play si mouvement réduit
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { video.play().catch(function () {}); }
        else { video.pause(); }
      });
    }, { rootMargin: "120px 0px" });
    io.observe(video);
  });

  /* ── Cadre vidéo héro : vraie vidéo (assets/hero.mp4) si disponible,
        sinon placeholder 3D (laptop flottant) en desktop + motion.
        Détection par fetch HEAD : aucune erreur 404 dans la console. ── */
  (function heroFrameMedia() {
    var video = document.getElementById("hero-video");
    if (!video) return;

    function useRealVideo() {
      window.APEDHeroHasVideo = true;
      var three = document.getElementById("hero-3d");
      if (three) three.hidden = true;
      var source = document.createElement("source");
      source.src = "assets/hero.mp4";
      source.type = "video/mp4";
      video.appendChild(source);
      video.preload = "metadata";
      video.hidden = false;
      if (reducedMotion) return; // poster seulement
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { video.play().catch(function () {}); }
          else { video.pause(); }
        });
      }, { rootMargin: "120px 0px" });
      io.observe(video);
    }

    function usePlaceholder() {
      window.APEDHeroHasVideo = false;
      video.hidden = true;
      if (reducedMotion || window.innerWidth < 768) return; // dégradé + poster statique
      try {
        var probe = document.createElement("canvas");
        if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
      } catch (e) { return; }
      function boot() {
        import("./hero-scene.js").then(function (m) { m.init(); }).catch(function () {});
      }
      if (document.readyState === "complete") boot();
      else window.addEventListener("load", boot);
    }

    fetch("assets/hero.mp4", { method: "HEAD" })
      .then(function (r) { r.ok ? useRealVideo() : usePlaceholder(); })
      .catch(usePlaceholder);
  })();

  /* ── Média de la section scroll-expand : vraie vidéo (assets/expand.mp4)
        si disponible, sinon le concept sombre Atelier Fer & Chêne en
        placeholder. Détection par fetch HEAD, comme le cadre héro. ── */
  (function expandMedia() {
    var video = document.getElementById("expand-video");
    if (!video) return;
    if (reducedMotion) return; // poster statique seulement, zéro requête vidéo
    function attach(src) {
      var source = document.createElement("source");
      source.src = src;
      source.type = "video/mp4";
      video.appendChild(source);
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { video.play().catch(function () {}); }
          else { video.pause(); }
        });
      }, { rootMargin: "120px 0px" });
      io.observe(video);
    }
    fetch("assets/expand.mp4", { method: "HEAD" })
      .then(function (r) {
        if (r.ok) { video.preload = "metadata"; attach("assets/expand.mp4"); }
        else attach("assets/concepts/atelier.mp4");
      })
      .catch(function () { attach("assets/concepts/atelier.mp4"); });
  })();

  /* Les canvas d'ambiance (« lignes de lumière ») vivent dans js/hero.js
     et s'attachent seuls à tout <canvas data-lines>. */

  /* ── Chargement des librairies d'animation (jamais si mouvement réduit).
        L'échec est silencieux : le site reste complet et lisible. ── */
  if (reducedMotion) return;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.defer = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  var CDN = {
    gsap: "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js",
    st: "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js",
    split: "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js",
    ease: "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/CustomEase.min.js",
    flip: "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/Flip.min.js",
    lenis: "https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"
  };

  window.addEventListener("load", function () {
    loadScript(CDN.gsap)
      .then(function () {
        return Promise.all([
          loadScript(CDN.st),
          loadScript(CDN.split),
          loadScript(CDN.ease),
          loadScript(CDN.flip),
          loadScript(CDN.lenis)
        ]);
      })
      .then(function () { return loadScript("js/animations.js"); })
      .catch(function () { /* fallback silencieux : version statique */ });
  });
})();
