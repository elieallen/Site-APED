# CLAUDE.md — Projet site vitrine APED Design

## Rôle
Tu construis, de façon autonome, le site vitrine de l'agence web APED Design
(Mauricie, Québec). Tu exécutes les 5 phases du mega-prompt SANS demander de
confirmation entre les phases. Après chaque phase : teste dans le navigateur,
corrige les problèmes, journalise dans PROGRESS.md, puis continue.

## Direction artistique — « CLASSE » (inspirée d'Exo Ape)
- Mot-clé unique : CLASSE. Chic, professionnel, épuré, aucune exagération.
- Base claire : blanc cassé / crème  #F4F3F1  (texte sombre  #14181A).
- Sections foncées de contraste : noir profond  #14181A  (texte  #F4F3F1).
- UN SEUL accent restreint : terracotta sobre  #B4552D  (usage rare :
  liens actifs, focus, « Le plus populaire », traits fins). Ne jamais
  saturer l'écran d'accent.
- Typographie display grande et élégante : titres en sans serif néo-grotesque
  (ex. « Schibsted Grotesk » ou « Fraunces » via Google Fonts / CDN, poids
  400–600, pas de gras criard), corps en sans lisible. Interlignage serré
  sur les titres, généreux sur le corps.
- Blancs généreux, rythme lent, peu d'éléments par écran. La retenue prime.
- Reproduire l'esprit Exo Ape : grandes images/sections « magazine », smooth
  scroll, micro-interactions discrètes, transitions clair↔foncé au scroll.

## Stack technique (STRICT)
- HTML / CSS / JS vanilla, multi-fichiers. AUCUN framework (pas de React/Vue/Next).
- Structure : index.html + /css (styles.css) + /js (main.js, animations.js,
  concepts.js) + /assets.
- Librairies via CDN uniquement : GSAP 3, ScrollTrigger, Lenis. SplitText
  (gratuit depuis GSAP 3.13) pour les révélations de texte.
- Three.js SEULEMENT si strictement nécessaire (sinon s'en passer).
- Déploiement : Netlify. Formulaire de contact : Netlify Forms.

## Budget de performance (NON NÉGOCIABLE)
- Lighthouse mobile : Performance >= 80, SEO >= 95, Accessibilité >= 90.
- prefers-reduced-motion respecté PARTOUT (toutes les animations désactivées
  ou réduites si l'utilisateur le demande).
- Lazy loading des images/vidéos (loading="lazy", IntersectionObserver).
- Images optimisées, polices en display=swap, JS différé (defer).
- Le site DOIT fonctionner et être lisible sans JavaScript (Phase 1).

## Copy (client-facing)
- Français québécois professionnel, VOUVOIEMENT partout.
- Ton : direct, chaleureux, crédible, sans jargon inutile ni superlatifs vides.

## Coordonnées PLACEHOLDER (temporaires)
- Courriel : info@apeddesign.ca
- Instagram : instagram.com/apeddesign
- Facebook : facebook.com/apeddesign
- PAS de TikTok. PAS d'adresse physique.
- Zone desservie : la Mauricie et tout le Québec.

## Règle d'honnêteté (CRITIQUE)
- La section portfolio s'appelle « Nos concepts ».
- Elle montre 4 projets FICTIFS, jamais présentés comme de vrais clients :
  1. Toiture Boréale — entrepreneur en toiture (site vitrine)
  2. Brûlerie du Quai — café torréfacteur (boutique en ligne)
  3. Clinique Mouvement+ — physiothérapie (prise de rendez-vous)
  4. Atelier Fer & Chêne — ébénisterie/métal (portfolio)
- Chaque concept porte la note visible :
  « Projets concepts — vos couleurs, votre entreprise, bientôt ici. »
- Ne jamais laisser croire qu'il s'agit de mandats réels.

## Boucle de vérification visuelle (RÈGLE PERMANENTE)
- Après CHAQUE animation implémentée ou modifiée : exécuter
  `node scripts/verify.js` (serveur local + Chromium 1440x900, capture du hero
  puis 10 positions de scroll, sauvegardées dans /screenshots, erreurs console
  loggées).
- REGARDER chaque capture avec l'outil Read, comparer au critère de réussite
  visé, corriger, puis relancer. Itérer jusqu'à ce que la preuve visuelle
  corresponde aux critères.
- Ne JAMAIS déclarer une animation terminée sans avoir vu la preuve en capture.
- L'audit de référence et le plan priorisé sont dans AUDIT.md.

## Journalisation
- Tenir PROGRESS.md à jour à la fin de chaque phase : ce qui est fait, les
  bugs corrigés, ce qui reste, les placeholders. Ne pas t'arrêter tôt pour
  des raisons de budget de contexte ; sauvegarder l'état et continuer.

## Règles d'animation — NON NÉGOCIABLES
- Aucune animation n'est terminée sans preuve visuelle : capture d'écran Playwright
  analysée et corrigée jusqu'au résultat voulu.
- Easing par défaut du site : cubic-bezier(0.625, 0.05, 0, 1) (style Exo Ape /
  power4). Jamais de "ease" ou "linear" par défaut.
- Durées : micro-interactions 0.3-0.5s ; reveals de texte 0.9-1.4s ; transitions de
  fond 1.2s. Staggers : 0.06-0.1s.
- Tous les reveals de texte se font en MASQUE (overflow hidden + translateY 110%),
  jamais en simple fondu d'opacité.
- prefers-reduced-motion : chaque animation a son fallback statique.
- 60 fps obligatoire : uniquement transform et opacity animés (jamais
  top/left/width/height), will-change avec parcimonie.

## Plan d'exécution animations (V5)
Phase 0 : outil de vérification visuelle + audit → Phase 1 : scroll et reveals →
Phase 2 : hero cinématique → Phase 3 : courant 4 étapes → Phase 4 : laptop 3D →
Phase 5 : flow portfolio + vidéos widgets → Phase 6 : passe qualité + performance.
Progression consignée dans PROGRESS.md après chaque phase.
