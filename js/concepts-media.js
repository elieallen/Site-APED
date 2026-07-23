/* APED Design — concepts-media.js
   Les 4 concepts sont de VRAIES captures (assets/concepts/*.webm + poster
   PNG) produites par scripts/capture-concepts.js depuis /concepts/*.html.

   Rôle : lecture des vidéos du flow seulement quand elles sont visibles
   (IntersectionObserver + onglet caché), et petite API pour le reste du
   site : APEDConcepts.src/poster (laptop 3D) et .speed (survol de carte
   → playbackRate). prefers-reduced-motion : aucune lecture, poster figé. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NAMES = ["toiture", "brulerie", "clinique", "atelier"];
  var videos = {};

  document.querySelectorAll("video.mockup-media[data-concept]").forEach(function (video) {
    var name = video.dataset.concept;
    videos[name] = video;
    if (reducedMotion) return; // poster statique seulement

    var inView = false, visible = !document.hidden;
    function update() {
      if (inView && visible) { video.play().catch(function () {}); }
      else { video.pause(); }
    }
    // threshold 0.15 sans marge : dans le défilé épinglé, seules les
    // cartes réellement à l'écran décodent (1-2 à la fois, pas 3-4).
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inView = e.isIntersecting; });
      update();
    }, { threshold: 0.15 }).observe(video);
    document.addEventListener("visibilitychange", function () {
      visible = !document.hidden;
      update();
    });
  });

  window.APEDConcepts = {
    names: NAMES,
    /* mp4 H.264 en priorité (décodage matériel) — webm en secours */
    sources: function (name) {
      return [
        { src: "assets/concepts/" + name + ".mp4", type: "video/mp4" },
        { src: "assets/concepts/" + name + ".webm", type: "video/webm" }
      ];
    },
    poster: function (name) { return "assets/concepts/" + name + "-poster.png"; },
    videoEl: function (name) { return videos[name] || null; },
    /* Accélère/ralentit la lecture d'un concept (survol carte du flow) */
    speed: function (name, mult) {
      var v = videos[name];
      if (v) v.playbackRate = mult || 1;
    }
  };
})();
