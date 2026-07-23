# PROGRESS.md — APED Design V2 (refonte « classe » inspirée d'Exo Ape)

> V1 (direction sombre #050507 / cyan #22D3EE, circuit imprimé) : complétée le
> 3 juillet 2026, Lighthouse mobile 99/96/100/100. Archivée dans
> ~/aped-design-v1-sombre.zip. La V2 la remplace intégralement (nouveau brief :
> MEGAPROMPT-APED.md — crème #F4F3F1, noir #14181A, terracotta #B4552D,
> section statistiques sourcées, transitions clair↔foncé au scroll).

## Phase 1 — Structure et contenu ✅
- index.html complet : hero (slot canvas+vidéo), manifeste, 7 services (6 + « Autres
  services » À venir aria-disabled), 4 concepts en cadres navigateur, section
  « Pourquoi un site web? » avec les 8 stats VERBATIM + sources cliquables (année
  affichée), processus 4 étapes + trait, 3 tarifs (Vitrine « Le plus populaire »),
  interlude (2e slot vidéo/canvas), formulaire Netlify (hidden form-name, honeypot,
  action /merci.html, consentement Loi 25 requis), footer « Fièrement conçu en
  Mauricie ». lang fr-CA, title, meta description, OG/Twitter, canonical, JSON-LD
  LocalBusiness sans adresse, skip-link, hiérarchie h1→h3.
- Lisible et navigable sans JS : fallback .section-dark statique, scroll-behavior
  CSS, menu no-js.
- Vérifié (Chromium headless, 3 profils) : 7 services, 4 concepts + 4 notes
  d'honnêteté, 8 stats, 4 étapes, 3 tarifs, form-name/honeypot/consentement OK,
  zéro erreur console, zéro overflow-x.

## Phase 2 — Direction artistique et micro-interactions ✅
- Palette : crème #F4F3F1 / noir #14181A / accent terracotta #B4552D (rare :
  badge populaire, focus, trait processus, bordure note concepts, cases à cocher).
- Variables --page-bg/--page-fg à la racine (animées en Phase 4) ; sections foncées
  re-scopent en fallback ; --muted et --line dérivés par color-mix (contraste AA
  garanti dans les deux modes).
- Typo : Schibsted Grotesk 400–600 display (vérifié chargée), Inter corps. Titres
  clamp jusqu'à 7.2rem, interlignage 1.02–1.05 ; corps 1.0625rem/1.65.
- Header fixe → translucide backdrop-blur au scroll ; soulignés animés nav ;
  menu mobile plein écran (morph X). Boutons pilule monochromes qui s'inversent.
- Cartes : bordures 1 px, survols retenus (border-color + translateY(-4px)).
  Services en rangées « magazine » (border-top). Stats 1/2/4 colonnes.
- Vérifié : captures desktop/mobile/reduced — rendu cohérent, aucun accent criard,
  fonts OK, aucun problème rapporté.

## Phase 3 — Mockups des concepts ✅
- js/concepts.js : 4 mini-sites fictifs 100 % canvas 2D, zéro asset externe.
  Toiture Boréale (ardoise/bleu nordique, silhouettes de toits, urgence 24 h,
  cycle 15 s), Brûlerie du Quai (crème/brun torréfié, bandeau promo défilant,
  3 sacs 18/19/21 $, « Ajouter au panier », 16 s), Clinique Mouvement+
  (blanc/sauge, grille 5×5 de plages qui se remplissent, Camille Bergeron pht.,
  17 s), Atelier Fer & Chêne (noir/bois chaud, mosaïque 4 pièces avec vitrine
  active cyclique, Georgia italique, 14 s).
- Défilement « screen recording » : haut → milieu → bas → retour, easing
  smoothstep avec pauses ; départs désynchronisés.
- Boucles rAF gérées : IntersectionObserver (rootMargin 100px) +
  visibilitychange ; reduced-motion = un seul rendu statique (vérifié :
  pixels identiques à 1,5 s d'écart).
- Vérifié Chromium : 4 canvas peints, animés quand visibles seulement
  (IO stoppe bien ceux hors viewport), zéro erreur console.

## Phase 4 — Animations signature ✅
- GSAP 3.13.0 + ScrollTrigger + SplitText (gratuit ≥ 3.13) + Lenis 1.1.13,
  injectés par main.js APRÈS window.load, jamais si reduced-motion ; échec CDN
  silencieux (site statique complet).
- a) Lenis lerp 0.09 synchronisé (lenis.on('scroll', ScrollTrigger.update) +
  gsap.ticker + lagSmoothing(0)) ; ancres → lenis.scrollTo offset -64 (vérifié :
  section posée à 64 px pile sous l'en-tête).
- b) Révélations SplitText type 'lines' + mask 'lines', stagger 0.12, once —
  tous les [data-reveal-lines] ; split après document.fonts.ready.
- c) Parallax scrubbé : hero-ambient yPercent 14, interlude-ambient -10→10.
- d) SIGNATURE : fond clair↔foncé scrubbé — variables --page-bg/--page-fg
  animées à la racine (gsap.fromTo, immediateRender:false) à chaque frontière
  de zone (services→concepts, pourquoi→processus, tarifs→interlude) ; html.fx
  rend les sections foncées transparentes. Vérifié : crème rgb(244,243,241) →
  rgb(78,81,82) à mi-transition → rgb(20,24,26), réversible, en-tête suit.
- e) Trait de processus : --progress scaleY scrubbé (0.49 mesuré à mi-course),
  nœuds .lit terracotta onEnter/onLeaveBack, corps en léger slide-in.
  Fallback sans fx : trait complet statique.
- f) Canvas génératifs (main.js) : hero crème + interlude foncé — dégradés
  très lents + grain, demi-résolution, ~30 fps, IO + visibilitychange,
  cadre statique si reduced-motion.
- g) Slots <video> réels (hero + interlude) : muted/loop/playsinline/
  preload=none ; si une <source> est fournie, la vidéo remplace le canvas
  (lecture IO-gérée, pas d'autoplay en reduced-motion).
- Manifeste mot à mot 0.16→1 scrubbé + copie lecteur d'écran (aria-hidden sur
  la version animée). Grilles en stagger once. Chorégraphie hero < 2 s.
- Vérifié : 0 erreur console (desktop/mobile), menu mobile ouvre/ferme,
  captures transition/processus/manifeste/contact conformes.

## Phase 5 — Polish, perf, SEO, Netlify ✅
- Lighthouse mobile (Chromium headless, serveur local) :
  **Performance 98 · Accessibilité 96 · Bonnes pratiques 100 · SEO 100**
  (FCP 1.2 s, LCP 2.2 s, CLS 0, TBT 100 ms). Budgets ≥ 80/90/95 dépassés.
- Perf : préchargement des 2 woff2 variables (Schibsted Grotesk + Inter,
  latin), CSS fontes non bloquante (media=print swap + noscript), GSAP/Lenis
  injectés après window.load, canvas demi-résolution ~30 fps, zéro CLS
  (aspect-ratio réservés, reveals en transform seulement).
- A11y : correction aria-prohibited-attr (SplitText aria:"none" — le texte
  reste des nœuds réels lisibles), --muted remonté à 64 % (≥ 4.5:1 sur les
  deux fonds), labels liés, skip-link, focus visibles. Seul « échec »
  restant : mots du manifeste à opacité 0.16 — état transitoire d'animation
  exigé par le brief (copie lecteur d'écran fournie, version animée
  aria-hidden). uses-text-compression/cache-ttl/minification = artefacts du
  serveur local ; Netlify compresse (brotli) et met en cache en prod.
- SEO : title, meta description, OG/Twitter avec og-image.png 1200×630
  (générée par code, rendu navigateur), canonical, JSON-LD LocalBusiness
  (sans adresse) + WebSite, sitemap.xml, robots.txt, fr-CA.
- Netlify : netlify.toml (publish racine, cache immutable /assets, 7 j
  css/js, headers sécurité, 404 → /), formulaire statique détectable
  (data-netlify, hidden form-name, honeypot), merci.html restylée V2.
- Assets : favicon.svg V2 (noir/crème/terracotta), og-image.png.
- Vérification finale 3 profils (desktop/mobile/reduced-motion) : contenu
  complet, zéro erreur console, zéro overflow-x, merci.html propre.

## Statut : LES 5 PHASES V2 SONT COMPLÉTÉES.

## Révision post-livraison (retours utilisateur) ✅
1. **Circuit du processus façon V1** : section processus passée en foncé,
   SVG serpentin (viewBox 1000×1600, preserveAspectRatio none, traits
   non-scaling) — courant terracotta #D0754A + glow feGaussianBlur,
   stroke-dashoffset scrubbé, particule getPointAtLength à la tête,
   4 nœuds circulaires allumés aux fractions échantillonnées du tracé,
   corps des étapes alternés gauche/droite. Mobile : ligne verticale
   --progress + nœuds lit (matchMedia, cleanups). Sans JS/reduced-motion :
   circuit complet statique.
2. **Laptop 3D** (js/three-scene.js, three 0.160.1 en import dynamique,
   desktop ≥ 768px + WebGL + motion seulement) : écran = CanvasTexture des
   mockups vivants (API APEDConcepts.demand/canvas — les mockups continuent
   de se dessiner hors viewport quand la 3D les affiche), couvercle 0→110°
   scrubbé, caméra qui recule, liseré terracotta, 4 puces aria-pressed avec
   fondu croisé 0.65 s + wiggle, rendu coupé hors viewport/onglet caché,
   pixelRatio ≤ 1.5, hauteur réservée en CSS (zéro CLS), fallback qui masque
   la vitrine si WebGL/import échoue.
3. **Moins de bascules clair↔foncé** (« ça brise les yeux ») : une seule
   transition — clair (hero, manifeste, services) → foncé (concepts →
   footer). Fondu allongé (top 88 % → top 22 %).
- Vérifié : 3 profils sans erreur, swap de puce OK, circuit scrubbé OK,
  Lighthouse mobile **100 / 96 / 100 / 100** (FCP 1.1 s, LCP 1.4 s, CLS 0,
  TBT 40 ms).

---

# RAPPORT FINAL (V2)

## 1. Scores Lighthouse mobile
| Catégorie | Score | Budget |
|---|---|---|
| Performance | 98 | ≥ 80 ✅ |
| Accessibilité | 96 | ≥ 90 ✅ |
| Bonnes pratiques | 100 | — |
| SEO | 100 | ≥ 95 ✅ |

FCP 1.2 s · LCP 2.2 s · CLS 0 · TBT 100 ms.

## 2. Placeholders à remplacer avant le lancement
- Courriel info@apeddesign.ca (footer, JSON-LD, commentaire du code).
- Liens sociaux instagram.com/apeddesign et facebook.com/apeddesign.
- Les 4 concepts fictifs (Toiture Boréale, Brûlerie du Quai, Clinique
  Mouvement+, Atelier Fer & Chêne) → remplacer par de vrais mandats et
  retirer la note « Projets concepts » pour ceux-ci.
- Slots <video> du hero et de l'interlude : vides (l'animation générative
  s'affiche) — déposer une <source> mp4 pour prendre le relais.
- Domaine apeddesign.ca à acheter et brancher (canonical/OG/sitemap
  pointent déjà dessus).
- Valider les prix (1 200 $ / 2 500 $ / sur devis) et le libellé Loi 25.

## 3. Déploiement Netlify en 3 étapes
1. Pousser le dossier sur GitHub (ou glisser-déposer le dossier
   aped-design sur app.netlify.com → « Deploys »).
2. « Add new site » → connecter le repo. Build command : aucune.
   Publish directory : racine (déjà dans netlify.toml).
3. Vérifier que Netlify Forms a détecté « contact » (Site → Forms),
   activer la notification courriel, puis brancher apeddesign.ca dans
   Domain settings (DNS → Netlify).

---

# Boucle de vérification visuelle — installée et validée (2026-07-03)

- Playwright 1.61 + Chromium installés en dev (`npm run verify`).
- `scripts/verify.js` : serveur statique local (port 4173), Chromium
  1440×900, capture du hero au chargement puis 10 positions de scroll
  (10 % → 100 %), sauvegarde dans `/screenshots` (00-hero.png …
  10-scroll-100pct.png), erreurs console/page/réseau loggées.
- Exécution validée : 11 captures propres, 0 erreur réelle (3 warnings
  WebGL « GPU stall due to ReadPixels » propres au headless).
- Les 11 captures ont été inspectées une à une ; l'audit complet et le
  plan de correction priorisé (9 items) sont dans AUDIT.md.
- Règle permanente inscrite dans CLAUDE.md : aucune animation déclarée
  terminée sans preuve visuelle en capture.

---

# V5 — Phase 1 : scroll et reveals (2026-07-03)

## Fait
- Easing signature `cubic-bezier(0.625, 0.05, 0, 1)` : CSS (--ease) +
  GSAP (CustomEase « aped », défaut global).
- Lenis lerp 0.09 / wheelMultiplier 1.0 / smoothWheel, exposé sur
  `window.lenis` (verify.js scrolle par lui).
- Reveals de titres en masque (SplitText mask lines, y 110 % → 0, 1.2 s,
  stagger 0.08, power4.out) sur tous les [data-reveal-lines].
- Reveals de médias : rideau clip-path inset(100 %→0) 1.2 s power4.inOut
  + zoom interne 1.25 → 1.12 ; parallaxe interne ±5 % scrubbée sur les
  mockups (sur-échantillon 1.12 pour absorber le débattement).
- Paragraphes d'appui : y 24 + fondu 0.9 s.
- Transitions de fond par frontière (start top 55 %, tween 1.2 s
  power2.inOut, réversible) — répartition V5 : clair jusqu'à services,
  SOMBRE concepts+stats, CLAIR processus+tarifs, SOMBRE interlude→footer.
- Processus et tarifs repassés sur fond clair (courant noir #0A0A0A sur
  base #DDD9D3, nœuds remplis noir au passage).

## Bug majeur corrigé (cause racine)
- `html { scroll-behavior: smooth }` corrompait TOUTES les mesures de
  `ScrollTrigger.refresh()` exécutées à scroll non nul (le scrollTo
  interne de refresh devient animé/asynchrone → starts = valeur − scrollY).
  Symptôme : transitions de fond décalées d'une section après le
  chargement paresseux de three-scene. Fix : `html.js { scroll-behavior:
  auto }` (le smooth natif ne reste que pour le fallback sans JS) +
  filet de sécurité post-refresh qui ré-applique la couleur selon la
  position réelle. Vérifié par script Playwright dédié : starts stables
  (2028 → 2028) après refresh à y=4000, frontières exactes aux 10 positions.

## Reste fragile
- Le mid-flight des reveals n'est pas capturable par verify.js (settle
  1.4 s > durée) ; contrôle visuel humain recommandé en navigateur.

# V5 — Phase 2 : hero cinématique (2026-07-03)

## Fait
- js/hero.js : moteur « lignes de lumière » (52 lignes desktop / 26 mobile,
  3 sinus superposés, 2-3 signaux en dégradé qui traversent lentement).
  Auto-attache sur <canvas data-lines="clair|sombre"> → hero + interlude.
  rAF coupé hors viewport/onglet caché ; reduced-motion = 1 frame statique.
- Chorégraphie : canvas 0.8 s → titre masqué 0.4 s (1.2 s, stagger 0.09)
  → sous-titre 1.0 s → CTA 1.2 s → nav 1.4 s. Total < 2.2 s, zéro pop,
  zéro layout shift (vérifié à 300/900/1600/2400 ms).
- Sortie au scroll scrubbée : contenu 1.15x + fondu, canvas 0.85x.
- Mot signature « envie » en Fraunces italique (Google Fonts, ital 400-560).
- Ancien canvas « blobs » supprimé (main.js allégé).

## Bug corrigé
- .hero-media { z-index:-1 } était peint DERRIÈRE le background opaque du
  body (ordre de peinture CSS : z-négatifs avant les fonds de blocs du même
  contexte) → toute l'ambiance du hero était invisible depuis le début.
  Fix : `isolation: isolate` sur .hero. Alphas recalibrés (lignes 0.10,
  signaux 0.50) — preuve par crop 480x480 : champ visible et élégant.

# V5 — Phase 3 : le courant en 4 étapes (2026-07-03)

## Fait
- Tracé redessiné : S doux continu (spline Catmull-Rom passant par les
  4 nœuds x=500 / y=200-600-1000-1400), base #DDD9D3 2 px, courant
  #0A0A0A 2.5 px.
- Courant scrubbé (start top 60 %, end bottom 70 %, scrub 0.8) via
  stroke-dashoffset ; se dessine en descendant, se rétracte en remontant.
- Tête du courant : point 6 px + halo flouté (r 12, opacité 0.28) suivis
  en continu par getPointAtLength dans onUpdate.
- Nœuds 40 px bordure 2 px #DDD9D3 : au passage de la tête (seuils
  calculés depuis les positions réelles sur le path) → remplissage noir,
  pop 1→1.25→1 (0.5 s back-like), onde unique (scale 2.2, fondu 0.7 s),
  numéro en plein.
- Bloc de texte de chaque étape révélé EN MASQUE à l'activation du nœud
  (h3 translateY 112 % → 0, p fondu décalé), réversible via .lit,
  fallback statique sans JS (états initiaux scopés html.fx).
- Mobile : trait vertical gauche scrubbé + activation par position (inchangé).

## Bug corrigé
- vector-effect="non-scaling-stroke" calculait les dashes en espace écran
  (viewBox étiré par preserveAspectRatio=none) alors que getPointAtLength
  reste en unités user → tête décalée de ~6 % par rapport à la fin du
  trait. Retiré (déformation du stroke ±3 % invisible) ; alignement
  vérifié en capture (process-3).

## Preuves
- process-0..5.png : dashoffset 2357 → 1788 → 817 → 0, lit 0000 → 1000 →
  1110 → 1111 ; process-up/redown : réversibilité 0000 → 1110.

# V5 — Phase 4 : laptop 3D des concepts (2026-07-03)

## Fait
- Matériaux refaits : aluminium clair mat (MeshStandard 0xd7d4cf,
  roughness 0.6, metalness 0.4), deck/clavier contrastés, écran noir mat
  éteint. Lumières : key chaude douce (castShadow PCFSoft 2048, radius 10,
  bias -0.0004/normalBias 0.03) + remplissage froid + ambiante ; ombre de
  contact au sol en ShadowMaterial opacité 0.15. Plus d'accent terracotta
  dans la scène.
- Ouverture scrubbée sur l'entrée du bloc showcase (top 65 % → center
  40 %) : fermé incliné -22° → couvercle 0→110°, caméra qui recule et
  centre, écran qui « s'allume » (fondu) passé 60° d'ouverture.
- Navigation remplacée : 4 noms en colonne à droite du laptop
  (.concept-link), trait qui se dessine sous l'actif, survol OU clic →
  crossfade de texture 0.5 s + micro-rotation d'accueil y ±4° (0.8 s
  power3.out). Layout .showcase flex (3D 62 % + nav).
- Idle : suivi souris lerp 0.06 borné à 5° (3° vertical).
- Import dynamique repoussé à ~200 % du viewport ; chemin VideoTexture
  documenté en tête de fichier pour de vraies captures .mp4.
- needsUpdate des CanvasTextures seulement quand l'écran est allumé.

## Preuves
- laptop-0..3.png : fermé incliné entrant → mi-ouvert écran éteint →
  ouvert écran lisible (ombre propre) → « Brûlerie du Quai » actif après
  crossfade (souligné, mockup brun à l'écran).
- laptop-4-mobile.png : fallback sans Three.js (cadres navigateur
  élégants, mockups vivants) ; three non chargé confirmé en 390 px.

# V5 — Phase 5 : flow portfolio + vidéos widgets (2026-07-03)

## Fait
- Grille concepts remplacée par un DÉFILÉ HORIZONTAL épinglé (flow Obys) :
  4 cartes 60vw, mockups plein cadre (16/10, coins 14 px), noms géants
  qui chevauchent en mix-blend-mode difference (lisibles sur les deux
  fonds), types en petites majuscules, notes « Projets concepts » gardées
  sous chaque carte. Pin plein écran centré (min-height 100svh), scrub 1,
  invalidateOnRefresh, padding-right 24vw de respiration.
- Parallaxe interne différentielle : le média de la carte i glisse en
  xPercent ±(4 + 1.2i) — la suivante avance plus vite.
- Rideaux des cartes déclenchés par leur arrivée HORIZONTALE
  (containerAnimation) en desktop ; rideau vertical classique en mobile
  (cartes empilées, pas de pin).
- Vitesse variable : skewX des cartes proportionnel à la vélocité Lenis,
  clamp ±3°, retour doux (power3.out) — prouvé : -2.9° pointe → 0.
- Curseur pastille « Voir » (pointer:fine, quickTo 0.35 s) + le mockup
  survolé accélère son défilement interne ×2.2 (API APEDConcepts.speed,
  temps simulé accumulé → aucun saut d'image).
- 2 widgets médias « lignes de lumière » : bande 32/9 sous la grille
  services (remplace l'item 07 « À venir » pointé par l'audit) + tuile
  dans la grille stats. Chacun portant un slot <video> Netlify-ready
  (déposer une <source> = swap automatique, IO play/pause déjà en place).
  Densité des lignes proportionnelle à la hauteur du canvas.

## Bug majeur corrigé
- Le pin était créé APRÈS les frontières de fond → ScrollTrigger ne
  compensait pas le pin-spacer pour les triggers créés avant lui mais
  situés après dans la page (processus start 5915 au lieu de 8493 → fond
  clair dès 65 % du pin). Fix : le pin du flow est créé EN PREMIER dans
  init(). Starts vérifiés : processus@8493, interlude@11086 ; fond sombre
  stable sur toute la traversée du pin.

## Preuves
- flow-0..3.png (6/35/65/94 % du pin), flow-4-sortie.png (pas de saut),
  flow-hover-cursor.png (pastille « Voir »), widget-services/stats.png,
  sonde skew numérique, zéro erreur console.

# V5 — Phase 6 : passe qualité + performance (2026-07-03) — FIN DE MISSION

## Détails pro ajoutés
- Barre de progression de lecture 2 px terracotta (scaleX scrubbé sur tout
  le document, transform only, masquée sans JS).
- Compteurs des statistiques : 0 → valeur au viewport (1.2 s power2.out,
  une fois), préfixe/suffixe/virgule française préservés.
- Hiérarchie des stats : le 46,1 % en chiffre-clé sur 2 colonnes
  (audit item 1 réglé).
- Wordmark du footer : lettres en stagger masqué (SplitText chars).
- Carte « Vitrine » dominante : élévation -10 px, bordure terracotta
  douce, ombre portée (audit item 5).
- Formulaire : trait d'accent qui se dessine au focus (background-size,
  gauche → droite, 0.6 s easing signature) (audit item 6).
- clearProps après les entrées de grilles : les hovers CSS (cartes,
  services) reprennent la main après GSAP.
- Flow mobile : nom du concept posé sous le média (le mix-blend-mode
  difference reste desktop).

## Vérifications finales
- Desktop 1440×900 : 11 captures, zéro erreur console.
- Mobile 390×844 : 11 captures, fallbacks propres (pas de three, pas de
  pin, cartes empilées), zéro erreur.
- prefers-reduced-motion émulé : site complet, lisible, statique —
  courant dessiné en entier, mockups figés sur une frame crédible,
  aucune animation.
- Lighthouse mobile (émulation, throttling par défaut) :
  Performance 85 ✓ (≥ 80) · Accessibilité 96 ✓ (≥ 90) ·
  Bonnes pratiques 100 · SEO 100 ✓ (≥ 95) · CLS 0 · TBT 10 ms.

## Audit initial (AUDIT.md) — état des 9 points
1. Stats vivantes → RÉGLÉ (compteurs + hiérarchie 46,1 % géant).
2. Hero droite vide → RÉGLÉ (champ de lignes de lumière plein écran).
3. Interlude invisible → RÉGLÉ (lignes de lumière sombres perceptibles).
4. Rythme vertical → RÉGLÉ (manifeste resserré, item 07 remplacé par un
   widget média, fin de processus recadrée par le nouveau courant).
5. Carte populaire → RÉGLÉ (élévation + bordure accent + ombre).
6. Formulaire inerte → RÉGLÉ (trait de focus dessiné ; états navigateur
   propres).
7. Barres grises des mockups → PARTIEL (mockups inchangés : denses et
   crédibles, quelques bars decoratives subsistent en zones secondaires).
8. Socle 3D illisible → RÉGLÉ (laptop aluminium clair, ombre de contact
   douce, écran qui s'allume).
9. Hovers de finition → RÉGLÉ (liens nav soulignés animés, concept-links
   au trait dessiné, chips supprimés, hovers cartes restaurés).

## Slots vidéo prêts (swap sans code)
- #hero-video (assets/hero.mp4) · #interlude-video (assets/interlude.mp4)
- widget services (assets/widget-services.mp4) · widget stats
  (assets/widget-stats.mp4)
- Laptop 3D : chemin VideoTexture documenté en tête de three-scene.js.

## Placeholders avant lancement (inchangés)
- Courriel info@apeddesign.ca · instagram.com/apeddesign ·
  facebook.com/apeddesign · domaine apeddesign.ca à brancher ·
  4 concepts fictifs à remplacer par de vrais mandats (retirer alors la
  note « Projets concepts ») · valider les prix.

---

# V6 — Chantier 3 : vrais mini-sites concepts (2026-07-03)

## Fait
- /concepts : 4 vraies pages autonomes avec identités distinctes —
  toiture.html (anthracite + orange chantier, Archivo), brulerie.html
  (crème + espresso, Fraunces), clinique.html (blanc + sauge, Sora, bloc
  de créneaux), atelier.html (noir + laiton, Cormorant Garamond, galerie).
- scripts/capture-concepts.js : pour chaque page → PNG pleine page +
  poster 16:10 + screen-record webm d'un scroll lent 6 s (Playwright
  recordVideo, easing doux aller + léger retour). Poids : ~780-800 Ko
  chacune (budget < 3 Mo ✓). Sortie : assets/concepts/.
- Intégration complète :
  · flow : <video muted loop playsinline preload=none poster> par carte,
    IO play/pause (js/concepts-media.js), hover → playbackRate 2.2 ;
  · laptop 3D : VideoTexture par concept (vidéos dédiées, lues seulement
    écran allumé + visible), fallback TextureLoader PNG sur erreur ;
  · mobile/reduced-motion : poster PNG net, aucune lecture auto.
- js/concepts.js (557 lignes de dessins canvas) SUPPRIMÉ + CSS mort
  retiré. API remplacée par concepts-media.js (src/poster/videoEl/speed).
- Note d'honnêteté « Projets concepts » conservée sur chaque carte.

## Preuves
- laptop-2-ouvert.png : le vrai site Toiture Boréale joue sur l'écran 3D.
- flow-0..3 : vraies captures dans les cartes, noms difference lisibles.
- Zéro erreur console desktop.

# V6 — Chantier 2 : hero Cuberto (2026-07-03)

## Fait
- Structure refaite : titre géant CENTRÉ (max 5.6 rem, 2 lignes, « envie »
  en Fraunces italique conservé — copy CLAUDE.md respectée) + sous-titre
  court + GRAND CADRE MÉDIA sombre (16:9, radius 24 px, contour clair
  1 px, double ombre diffuse), borné à 54svh pour que le bouton play
  reste au-dessus du fold. Indicateur « faites défiler » retiré (le cadre
  raconte la suite). CTA hero retiré (nav Contact + interlude + contact).
- Bouton PLAY 90 px blanc, gauche-centre, halo pulsé (transform only),
  hover scale 1.08 + pulsation accélérée.
- Placeholder intelligent : fetch HEAD assets/hero.mp4 → si absent,
  js/hero-scene.js (laptop aluminium OUVERT qui flotte et pivote
  lentement, écran = capture vidéo Toiture Boréale, fond dégradé sombre
  bleuté) ; si présent, la <source> est injectée et la vraie vidéo joue
  (IO play/pause). Mobile + reduced-motion : poster statique
  (assets/hero-poster.jpg, généré du rendu 3D réel, 24 Ko).
- Entrée : titre masqué 0.35 s → sous-titre 0.95 s → CADRE en rideau
  clip-path + zoom interne 1.15→1 (1.2 s power4.inOut) à 1.1 s → play
  pop back.out à 2.0 s. Total < 2.5 s, zéro CLS (aspect-ratio réservé).
- Scroll : parallaxe du cadre (yPercent -6) + texte 1.18x + canvas 0.85x.
- Lightbox : play → agrandissement FLIP du cadre (0.8 s power4.inOut),
  backdrop, Lenis stoppé, fermeture Échap/clic/re-play ; si vraie vidéo :
  lecture plein écran avec contrôles et son.
- Lignes de lumière conservées en fond très discret derrière le titre.
- Console : les fetchs des webm du laptop passent en preload=none (zéro
  requête annulée) ; le HEAD 404 de hero.mp4 est documenté comme attendu
  et filtré par verify.js tant que la vidéo n'est pas déposée.

## Preuves
- hero-300/900/1600/2400ms.png : chorégraphie complète, cadre sombre
  cinématographique, play visible au fold, laptop flottant net.
- hero-lightbox.png : zoom plein écran + backdrop ; fermeture Échap OK.
- hero-poster.jpg généré ; slot assets/hero.mp4 prêt (déposer = jouer).

# V6 — Chantier 1 : mesh gradient animé + grain (2026-07-03)

## Fait
- Couche fixe .bg-mesh (z-index:-1, pointer-events:none) glissée entre le
  fond de page (déplacé sur <html>, body transparent) et le contenu —
  visible partout sans toucher au z-index du contenu.
- 3 taches radiales douces (66/58/48 vmax, stops transparents — aucun
  filter:blur) : terracotta désaturé, gris-bleuté, neutre profond.
  Couleurs en color-mix() sur les variables --page-bg/--page-fg animées
  par GSAP → la nébuleuse suit d'elle-même les transitions clair↔sombre.
  Opacités 7-11 %.
- Dérive TRÈS lente en keyframes CSS (70/84/96 s, alternate, délais
  négatifs désynchronisés, transform only — zéro coût scroll, zéro rAF).
- Grain feTurbulence (data-URI 140 px, opacité 4.5 %, mix-blend overlay),
  statique — fini « print », visible de près, invisible de loin.
- prefers-reduced-motion : dérive gelée par la règle globale existante,
  grain conservé (statique).

## Performance (Lighthouse mobile, après les 3 chantiers)
- Performance 83 (budget ≥ 82 ✓) · A11y 96 · BP 96 · SEO 100.
- FCP 1,2 s · LCP 4,7 s (poster mobile préchargé — était parti à 5,7 s,
  fix : <link rel=preload as=image media="(max-width:767px)">) ·
  CLS 0,001 · TBT 70 ms.
- BP 96 : unique « erreur console » = le HEAD 404 de détection de
  assets/hero.mp4, disparaît (→ 100) dès la vidéo déposée.

## Preuves
- mesh-a/mesh-b.png : dérive visible entre deux phases d'animation.
- mesh-sombre.png : nébuleuse discrète sur les stats.
- mesh-grain-crop.png + hero : grain perceptible de près.

# V6.2 — Section scroll-expand + widgets dé-encadrés (2026-07-03)

## Chantier 1 : section « scroll-expand » (après le hero) ✅
- Nouvelle section #approche entre hero et manifeste : un média sombre
  centré (300×400 desktop / 210×290 mobile) GRANDIT jusqu'à ~90vw×85vh
  (95vw×78vh mobile) au fil du scroll (pin + scrub 0.8, end +=150 % /
  +=120 % mobile), coins 22→14 px, voile 0.7→0.4, pendant que les deux
  moitiés du titre géant « Votre présence / *en ligne* » (Fraunces
  italique) s'écartent vers les bords (x ± demi-viewport, fondu à 0.45).
  « Défilez pour découvrir » s'efface sur les premiers 12 %.
- width/height animés plutôt que scale : le morph portrait→paysage garde
  le recadrage object-fit correct et le plein écran net ; un seul élément
  absolu centré → aucun reflow du document. Les moitiés du titre font
  chacune 50 % (frontière PILE au centre — des moitiés inégales
  décentraient le gap, 1er bug corrigé en capture).
- Contenu « Notre approche » (2 paragraphes philosophie APED) révélé en
  fondu + y après le dé-pin, réversible (toggleActions reverse).
- SLOT VIDÉO : assets/expand.mp4 → détection fetch HEAD (main.js), la
  source est injectée + preload passe à metadata. En attendant, le
  concept sombre Atelier Fer & Chêne (mp4 exist.) joue en placeholder
  (preload=none, IO play/pause) sous le voile — cinématographique.
- FOND : la section reste dans la ZONE CLAIRE (média sombre sur crème,
  comme le cadre héro) → zéro nouvelle frontière clair↔sombre (décision
  V6.1 « moins de bascules » respectée), aucune retouche au système.
- Le pin est créé AVANT celui du flow (ordre du document) : starts
  compensés partout, frontières de fond stables vérifiées sur les 11
  captures desktop + mobile.
- Sans JS / reduced-motion : composition statique élégante (titre une
  ligne, média moyen 680px poster net, contenu visible), zéro requête
  vidéo (fix ERR_ABORTED : pas de source attachée en reduced).
- Preuves (screenshots/expand/) : expand-0..4 (repos → 25 → 50 → 75 →
  plein), 5-contenu, 6-sortie (aucun saut au dé-pin), 7-retour-30pct
  (réversibilité), mobile-* (8 captures), zéro erreur console.

## Chantier 2 : widgets « lignes de lumière » dé-encadrés ✅
- AVANT (screenshots/widgets/*-avant.png) : deux rectangles gris
  encadrés (fond 4 % + radius 14) posés dans les grilles services/stats.
- APRÈS : plus aucun cadre — fond transparent, radius supprimé, motif
  dissous vers transparent sur les 4 côtés (mask-image radial-gradient
  ellipse 62 %×58 %, noir 36 % → transparent 78 %).
- data-lines="auto" (hero.js) : la couleur des lignes est résolue à
  CHAQUE frame depuis --page-fg (animée par GSAP) → lignes sombres sur
  crème, claires sur sombre, et suivi automatique pendant les
  transitions clair↔sombre. Alphas relevés (0.16/0.55) car plus de boîte
  de contraste. Petits canvas : 2 signaux au lieu de 3.
- data-fps="30" : boucle plafonnée (minDelta dans hero.js) ; IO pause
  hors viewport et frame statique reduced-motion déjà en place.
- Reveal en simple fondu 1.6 s (le rideau clip-path re-encadrait
  visuellement) ; zoom interne canvas retiré.
- stat-widget : bande pleine largeur sous 1100 px, span 3 colonnes en
  desktop (ferme la grille à côté du « 28 % ») ; service-widget garde sa
  bande 32/9 min 150 px sous la grille.
- Slots <video> optionnels conservés (main.js les active si une
  <source> est déposée).
- Preuves (screenshots/widgets/) : services/stats-apres.png fondus dans
  le fond, captures à +3 s différentes (signaux déplacés = animation
  vivante), zéro erreur console.

## Perf (Lighthouse mobile, Chromium headless, ×2 runs)
- **Performance 82-83 · A11y 96 · BP 96 · SEO 100** — identique à la
  référence V6.1 (83). FCP 1,2 s · LCP 4,7 s · CLS 0,001 · TBT 20-90 ms.
- Régression corrigée en cours de route : le placeholder expand en
  preload=metadata concurrençait le poster héro (LCP 5,6 s, Perf 74) →
  preload=none (le play() IO charge à l'approche) : retour à 82-83.
- BP 96 : les deux HEAD 404 attendus (hero.mp4 + expand.mp4) — passent
  à 100 dès les vidéos déposées.
- verify.js : filtre des ERR_ABORTED sur .mp4/.webm (comportement normal
  des range requests de streaming, pas une erreur) ; les 404 restent
  rapportés. Nouveaux outils : scripts/capture-expand.js (pin à 5
  progressions + réversibilité, --mobile) et scripts/probe-widgets.js
  (avant/après + preuve d'animation à 3 s).

## Fragile / à surveiller
- Le « satisfaisant » du scrub (fluidité ressentie) n'est prouvable
  qu'en navigateur réel : les captures montrent la progression exacte,
  pas les fps du geste — un passage main sur trackpad est recommandé.
- Les moitiés du titre expand sont en nowrap : si la copy change, garder
  « premier morceau » court (la taille est bornée pour 50vw − 150px).
- Widget services : lignes sombres à 0.16 sur crème = présence subtile
  voulue ; si un jour trop discret sur écrans très lumineux, monter
  lineAlpha auto à 0.2.

# V6.1 — Correctifs fluidité + fond (2026-07-03)

## Scroll : 60 fps partout (était 31-49 mesurés)
Diagnostic par élimination (sondes Playwright A/B) :
1. mix-blend-mode:overlay du grain sur couche FIXE plein écran →
   recomposait toute la pile à chaque frame. RETIRÉ (grain autonome
   feColorMatrix, sans blend).
2. Vidéos concepts en webm/VP8 : décodage LOGICIEL. Ajout d'un encodage
   MP4 H.264 (ffmpeg-static dans capture-concepts.js, 216-303 Ko) servi
   en priorité → décodage matériel ; webm en secours.
3. Preuve du goulot : pin à 33 fps avec vidéos actives, 60 fps vidéos
   figées → IO du flow resserré (threshold 0.15, sans marge) : 1-2
   vidéos décodent à la fois au lieu de 3-4. → pin 60 fps.
4. Sensation : Lenis lerp 0.09 → 0.12 (réponse directe, fini le
   flottement) ; blur du header 14 → 8 px ; isolation:isolate sur les
   cartes (blend difference scopé) ; will-change sur les cartes pendant
   le pin ; clearProps des clip-path résiduels après chaque rideau ;
   hero-scene pixelRatio 1.25.
Mesures finales (Chrome headed, décodage logiciel — pire cas) :
hero 59-60 · pin 60 · stats 60 fps.

## Fond redessiné (retour utilisateur : « pas beau »)
- Les 3 taches colorées (terracotta/bleu/gris) faisaient « écran sale ».
  Remplacées par : UNE lueur directionnelle monochrome haut-centre
  (lumière de studio, color-mix sur --page-bg, respire en 90 s) + UN
  souffle terracotta bas-droit à 7 % (116 s). Monochrome + un accent =
  ambiance, pas des taches.
- Grain conservé (fini print) mais neutre et sans blend, opacité 5 %.
- Adaptation clair↔sombre toujours automatique (color-mix sur variables).

## Preuves
- fps-probe/discriminate/paused : chiffres ci-dessus reproductibles.
- mesh-a/mesh-sombre.png : lueur propre sur crème, nébuleuse studio sur
  sombre. Zéro erreur console desktop/mobile.
