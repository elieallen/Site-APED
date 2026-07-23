/* APED Design — three-scene.js (module ES, importé dynamiquement)
   Laptop 3D minimaliste en aluminium clair mat ; l'écran joue les VRAIES
   captures des mini-sites concepts (VideoTexture sur assets/concepts/*.webm,
   fallback TextureLoader sur le PNG si la vidéo ne peut pas jouer).
   Chargé seulement : desktop ≥ 768 px, WebGL disponible, motion permis.

   Chorégraphie : fermé légèrement incliné → le couvercle s'ouvre (~110°)
   pendant que la caméra recule et centre, scrubbé sur le premier tiers
   de la section. L'écran « s'allume » passé 60° d'ouverture. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

var CONCEPTS = [
  { id: "toiture", label: "Toiture Boréale" },
  { id: "brulerie", label: "Brûlerie du Quai" },
  { id: "clinique", label: "Clinique Mouvement+" },
  { id: "atelier", label: "Atelier Fer & Chêne" }
];

var DEG = Math.PI / 180;

export function init() {
  var showcase = document.getElementById("showcase-3d");
  var navWrap = document.getElementById("showcase-nav");
  var mock = window.APEDConcepts;
  if (!showcase || !mock) return Promise.reject(new Error("prérequis manquants"));

  /* ── Rendu ── */
  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  var rect = showcase.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height);
  showcase.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, rect.width / rect.height, 0.1, 50);

  /* ── Lumières : douce principale + remplissage froid ── */
  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  var key = new THREE.DirectionalLight(0xfff8f0, 1.6);
  key.position.set(2.6, 5, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 15;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.radius = 10;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  var fill = new THREE.DirectionalLight(0xbfd0dd, 0.55);
  fill.position.set(-3.5, 2, 2.5);
  scene.add(fill);

  /* ── Laptop : aluminium clair mat ── */
  var idleGroup = new THREE.Group(); // inclinaison douce à la souris
  var laptop = new THREE.Group();    // micro-rotation au changement de concept
  laptop.position.y = -0.55;
  idleGroup.add(laptop);
  scene.add(idleGroup);

  var matAlu = new THREE.MeshStandardMaterial({ color: 0xd7d4cf, roughness: 0.6, metalness: 0.4 });
  var matDeck = new THREE.MeshStandardMaterial({ color: 0xc9c6c0, roughness: 0.7, metalness: 0.35 });
  var matDark = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.55, metalness: 0.3 });

  var base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.12, 2.15), matAlu);
  base.castShadow = true;
  laptop.add(base);

  var deck = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 2.0), matDeck);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = 0.062;
  laptop.add(deck);

  var keys = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.06), matDark);
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.064, -0.32);
  laptop.add(keys);

  var pad = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), matDark);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.064, 0.62);
  laptop.add(pad);

  /* Ombre de contact douce */
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.ShadowMaterial({ opacity: 0.15 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.615;
  ground.receiveShadow = true;
  scene.add(ground);

  /* Couvercle : charnière à l'arrière de la base */
  var lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.06, -1.05);
  laptop.add(lidGroup);

  var lid = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.1, 0.07), matAlu);
  lid.position.y = 1.05;
  lid.castShadow = true;
  lidGroup.add(lid);

  /* Face écran : fond noir mat (éteint) + deux plans texturés superposés
     pour le fondu croisé entre concepts. */
  var screenOff = new THREE.Mesh(
    new THREE.PlaneGeometry(3.06, 1.92),
    new THREE.MeshStandardMaterial({ color: 0x0b0d0e, roughness: 0.35, metalness: 0.2 })
  );
  screenOff.position.set(0, 1.05, 0.041);
  lidGroup.add(screenOff);

  /* Textures d'écran : vidéos webm dédiées à la scène (indépendantes des
     <video> du flow), lues seulement quand l'écran est allumé et visible.
     Fallback : texture PNG statique si la vidéo échoue. */
  var textures = {};
  var screenVideos = {};
  var texLoader = new THREE.TextureLoader();
  CONCEPTS.forEach(function (c) {
    var video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none"; // chargée au premier play (évite les fetch annulés)
    var lastSource = null;
    mock.sources(c.id).forEach(function (s) {
      var el = document.createElement("source");
      el.src = s.src;
      el.type = s.type;
      video.appendChild(el);
      lastSource = el;
    });
    var t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    textures[c.id] = t;
    screenVideos[c.id] = video;
    // L'échec d'une <source> ne remonte pas au <video> : on écoute la
    // DERNIÈRE source (si elle échoue, plus aucun format ne peut jouer).
    if (lastSource) {
      lastSource.addEventListener("error", function () {
        texLoader.load(mock.poster(c.id), function (img) {
          img.colorSpace = THREE.SRGBColorSpace;
          textures[c.id] = img;
          if (active === c.id) matFront.map = img;
        });
      });
    }
  });

  var active = CONCEPTS[0].id;
  var fading = null;

  var matFront = new THREE.MeshBasicMaterial({ map: textures[active], toneMapped: false, transparent: true, opacity: 0 });
  var matBack = new THREE.MeshBasicMaterial({ map: textures[active], toneMapped: false, transparent: true, opacity: 0 });
  var screenGeo = new THREE.PlaneGeometry(3.02, 1.9);
  var screenFront = new THREE.Mesh(screenGeo, matFront);
  screenFront.position.set(0, 1.05, 0.045);
  lidGroup.add(screenFront);
  var screenBack = new THREE.Mesh(screenGeo, matBack);
  screenBack.position.set(0, 1.05, 0.046);
  lidGroup.add(screenBack);

  /* ── Ouverture scrubbée : fermé incliné → ouvert centré ── */
  var state = { open: 0 };       // 0 = fermé, 110 = ouvert
  var glow = { on: 0 };          // luminosité de l'écran (fondu passé 60°)
  function smoothstep(a, b, x) {
    var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function apply() {
    var p = state.open / 110;
    lidGroup.rotation.x = (90 - state.open) * DEG;
    // L'écran s'allume passé ~60° d'ouverture
    glow.on = smoothstep(60, 88, state.open);
    matFront.opacity = glow.on * (fading ? 1 : 1);
    // Laptop fermé légèrement incliné → se centre en s'ouvrant
    idleBase.y = (1 - p) * -22 * DEG;
    // Caméra : recule et centre
    camera.position.set(0, 1.15 + p * 0.25, 5.4 + p * 1.3);
    camera.lookAt(0, 0.55 + p * 0.35, 0);
  }

  var idleBase = { y: -22 * DEG }; // inclinaison résiduelle pilotée par l'ouverture

  if (window.ScrollTrigger) {
    // L'ouverture se joue pendant que le laptop entre à l'écran
    // (premier tiers de la section concepts = le bloc showcase).
    var wrap = document.getElementById("showcase") || showcase;
    window.ScrollTrigger.create({
      trigger: wrap,
      start: "top 65%",
      end: "center 40%",
      scrub: 1,
      onUpdate: function (self) {
        state.open = self.progress * 110;
        apply();
      }
    });
  }
  apply();

  /* ── Idle : rotation qui suit la souris (lerp 0.06, max 5°) ── */
  var targetY = 0, targetX = 0;
  window.addEventListener("pointermove", function (e) {
    var nx = (e.clientX / window.innerWidth) * 2 - 1;
    var ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetY = nx * 5 * DEG;
    targetX = ny * 3 * DEG;
  }, { passive: true });

  /* ── Navigation : 4 noms, trait dessiné sous l'actif ── */
  var links = [];
  if (navWrap) {
    CONCEPTS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "concept-link";
      b.textContent = c.label;
      b.setAttribute("aria-pressed", String(c.id === active));
      b.addEventListener("click", function () { swap(c.id); });
      b.addEventListener("pointerenter", function () { swap(c.id); });
      navWrap.appendChild(b);
      links.push({ id: c.id, el: b });
    });
    navWrap.hidden = false;
  }

  var swapping = false;
  function swap(id) {
    if (swapping || id === active || !textures[id]) return;
    swapping = true;
    fading = id;
    recomputeDemand();
    links.forEach(function (l) {
      l.el.setAttribute("aria-pressed", String(l.id === id));
    });
    matBack.map = textures[id];
    matBack.opacity = 0;
    if (window.gsap) {
      // Crossfade 0.5 s + micro-rotation d'accueil (y ±4°, 0.8 s)
      gsap.to(matBack, {
        opacity: 1,
        duration: 0.5,
        ease: "power2.inOut",
        onComplete: finishSwap
      });
      gsap.fromTo(laptop.rotation, { y: 0 }, {
        y: 4 * DEG,
        duration: 0.4,
        yoyo: true,
        repeat: 1,
        ease: "power3.out"
      });
    } else {
      finishSwap();
    }
    function finishSwap() {
      active = id;
      fading = null;
      matFront.map = textures[id];
      matFront.opacity = glow.on;
      matBack.opacity = 0;
      swapping = false;
      recomputeDemand();
    }
  }

  /* ── Lecture des vidéos d'écran : seulement l'actif (+ celui en fondu),
        seulement quand la boucle tourne et que l'écran est allumé ── */
  var running = false;
  function recomputeDemand() {
    CONCEPTS.forEach(function (c) {
      var v = screenVideos[c.id];
      if (!v) return;
      var want = running && glow.on > 0.01 && (c.id === active || c.id === fading);
      if (want && v.paused) v.play().catch(function () {});
      else if (!want && !v.paused) v.pause();
    });
  }

  /* ── Boucle de rendu, coupée hors viewport et onglet caché ── */
  var inView = false, visible = !document.hidden;
  var wasLit = false;
  function render() {
    if (!running) return;
    requestAnimationFrame(render);
    idleGroup.rotation.y += (idleBase.y + targetY - idleGroup.rotation.y) * 0.06;
    idleGroup.rotation.x += (targetX - idleGroup.rotation.x) * 0.06;
    var lit = glow.on > 0.01;
    if (lit !== wasLit) { wasLit = lit; recomputeDemand(); }
    renderer.render(scene, camera);
  }
  function update() {
    var want = inView && visible;
    if (want && !running) { running = true; recomputeDemand(); requestAnimationFrame(render); }
    else if (!want && running) { running = false; recomputeDemand(); }
  }

  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { inView = e.isIntersecting; });
    update();
  }, { rootMargin: "120px 0px" }).observe(showcase);

  document.addEventListener("visibilitychange", function () {
    visible = !document.hidden;
    update();
  });

  var rto = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rto);
    rto = setTimeout(function () {
      var r = showcase.getBoundingClientRect();
      if (r.width < 2) return;
      renderer.setSize(r.width, r.height);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }, 180);
  });

  renderer.render(scene, camera); // premier cadre
  return Promise.resolve();
}
