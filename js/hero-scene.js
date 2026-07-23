/* APED Design — hero-scene.js (module ES, importé dynamiquement)
   Placeholder du cadre vidéo héro tant qu'assets/hero.mp4 n'existe pas :
   le laptop 3D (aluminium clair), ouvert, qui FLOTTE et pivote lentement
   en boucle sur le fond sombre dégradé du cadre. Écran : la capture
   vidéo du concept Toiture Boréale.
   Jamais chargé en mobile ni en prefers-reduced-motion (main.js décide). */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

var DEG = Math.PI / 180;

export function init() {
  var host = document.getElementById("hero-3d");
  if (!host) return Promise.reject(new Error("hero-3d absent"));

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  var rect = host.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height);
  host.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(30, rect.width / rect.height, 0.1, 50);
  camera.position.set(0, 1.05, 6.4);
  camera.lookAt(0, 0.62, 0);

  /* Lumières : ambiance de studio sombre, key froide douce */
  scene.add(new THREE.AmbientLight(0xdfe7f0, 0.5));
  var key = new THREE.DirectionalLight(0xf0f4f8, 1.4);
  key.position.set(2.4, 4.4, 3.4);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0x8fb0cc, 0.8);
  rim.position.set(-3.2, 2.2, -2.6);
  scene.add(rim);

  /* Laptop aluminium (géométrie identique à la vitrine, ouvert fixe) */
  var float = new THREE.Group();
  var laptop = new THREE.Group();
  laptop.position.y = -0.42;
  float.add(laptop);
  scene.add(float);

  var matAlu = new THREE.MeshStandardMaterial({ color: 0xd7d4cf, roughness: 0.6, metalness: 0.4 });
  var matDeck = new THREE.MeshStandardMaterial({ color: 0xc9c6c0, roughness: 0.7, metalness: 0.35 });
  var matDark = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.55, metalness: 0.3 });

  var base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.12, 2.15), matAlu);
  laptop.add(base);
  var deck = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 2.0), matDeck);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = 0.062;
  laptop.add(deck);
  var keysM = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.06), matDark);
  keysM.rotation.x = -Math.PI / 2;
  keysM.position.set(0, 0.064, -0.32);
  laptop.add(keysM);
  var pad = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), matDark);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.064, 0.62);
  laptop.add(pad);

  var lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.06, -1.05);
  lidGroup.rotation.x = -15 * DEG; // ouvert ~105°
  laptop.add(lidGroup);
  var lid = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.1, 0.07), matAlu);
  lid.position.y = 1.05;
  lidGroup.add(lid);
  var screenOff = new THREE.Mesh(
    new THREE.PlaneGeometry(3.06, 1.92),
    new THREE.MeshStandardMaterial({ color: 0x0b0d0e, roughness: 0.35, metalness: 0.2 })
  );
  screenOff.position.set(0, 1.05, 0.041);
  lidGroup.add(screenOff);

  /* Écran : capture vidéo du concept Toiture Boréale */
  var video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "metadata";
  var lastSource = null;
  [["assets/concepts/toiture.mp4", "video/mp4"],
   ["assets/concepts/toiture.webm", "video/webm"]].forEach(function (s) {
    var el = document.createElement("source");
    el.src = s[0];
    el.type = s[1];
    video.appendChild(el);
    lastSource = el;
  });
  var tex = new THREE.VideoTexture(video);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  var screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.02, 1.9),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  screen.position.set(0, 1.05, 0.045);
  lidGroup.add(screen);
  if (lastSource) {
    lastSource.addEventListener("error", function () {
      new THREE.TextureLoader().load("assets/concepts/toiture-poster.png", function (img) {
        img.colorSpace = THREE.SRGBColorSpace;
        screen.material.map = img;
        screen.material.needsUpdate = true;
      });
    });
  }

  /* Boucle : flottement + rotation lente, coupée hors viewport/onglet */
  var running = false, inView = false, visible = !document.hidden;
  function render(now) {
    if (!running) return;
    requestAnimationFrame(render);
    var t = now * 0.001;
    float.position.y = Math.sin(t * 0.55) * 0.07;
    float.rotation.y = -14 * DEG + Math.sin(t * 0.21) * 10 * DEG;
    float.rotation.x = Math.sin(t * 0.34) * 1.6 * DEG;
    renderer.render(scene, camera);
  }
  function update() {
    var want = inView && visible;
    if (want && !running) {
      running = true;
      video.play().catch(function () {});
      requestAnimationFrame(render);
    } else if (!want && running) {
      running = false;
      video.pause();
    }
  }
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { inView = e.isIntersecting; });
    update();
  }, { rootMargin: "80px 0px" }).observe(host);
  document.addEventListener("visibilitychange", function () {
    visible = !document.hidden;
    update();
  });

  var rto = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rto);
    rto = setTimeout(function () {
      var r = host.getBoundingClientRect();
      if (r.width < 2) return;
      renderer.setSize(r.width, r.height);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }, 180);
  });

  renderer.render(scene, camera);
  return Promise.resolve();
}
