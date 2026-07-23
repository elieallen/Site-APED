# PROGRESS.md — Serrurier MRC Montcalm

## Phase 0 — Setup ✅
- Structure (css/, js/, assets/, scripts/, screenshots/), CLAUDE.md, PROGRESS.md
- `scripts/verify.js` : Playwright (réutilise node_modules du dossier parent),
  desktop 1440x900 / `--mobile` 390x844 / `--reduced-motion`
- `scripts/gen-placeholders.js` : placeholders sombres procéduraux
  (assets/hero.jpg 14 Ko, assets/services-bg.jpg 15 Ko)
- `scripts/serve.js` : serveur statique pour Lighthouse
- ⚠️ **git indisponible** sur cette machine (Xcode Command Line Tools absents,
  installation interactive requise). Aucun commit fait. À faire dès que git
  est installé : `git init && git add -A && git commit`.

## Phase 1 — Structure HTML ✅
- 9 sections sémantiques : hero, marquee, services (6 cartes), mécanisme,
  pourquoi (3 colonnes + compteurs), avis (3 avis réels mot à mot), zone
  (14 municipalités), contact (tel géant + formulaire Netlify), footer
- Nav fixe + CTA tel, bouton d'appel sticky mobile, merci.html, favicon.svg
- JSON-LD Locksmith (adresse, tél, 5,0/19, zone), meta/OG/canonical

## Phase 2 — Style ✅ (vérifié par captures)
- Palette stricte (--blanc-acier/--anthracite/--rouge-serrure/--acier/--givre)
- Panneaux verre givré (backdrop-filter blur 24px + fallback opaque)
- Corrections après examen des captures : H1 hero qui débordait du panneau,
  étiquettes acier illisibles sur verre (contact), givre passé à 0.62,
  messages mécanisme empilés au centre sur mobile

## Phase 3 — Animations ✅ (vérifié par captures desktop + mobile + reduced)
- Lenis (lerp 0.11, exposé sur window.lenis), ancres via Lenis
- SplitText hero en masque (yPercent 110), reveals fade+y40 stagger power3.out
- Marquee CSS infini, parallax fond services, inversion sombre (section
  pourquoi anthracite), compteurs GSAP (30 min / 5,0 ★ / 100 %)
- **Séquence signature** : clé SVG se dessine (stroke-dashoffset) → glisse
  dans la rainure → 5 goupilles s'alignent en stagger (back.out) → rotor +
  clé tournent 90° (svgOrigin commun) → voile « Déverrouillé. » s'ouvre en
  clip-path circulaire. Pin 250 %, scrub 1. Vérifié aux positions 20-50 %.
- prefers-reduced-motion : aucun GSAP/Lenis, états finaux statiques (vérifié
  avec --reduced-motion), marquee arrêté, voile masqué
- Sticky « Appeler » : caché sur hero ET sur section contact (gros numéro déjà là)

## Phase 4 — Conversion / SEO / perf ✅
- Tous les numéros en tel:, sticky mobile, robots.txt (merci.html noindex),
  netlify.toml (cache assets + en-têtes sécurité)
- **Lighthouse mobile : Performance 86 / Accessibilité 95 /
  Best practices 96 / SEO 100** (budget : ≥80 / ≥90 / ≥95 ✅)
  Rapport : screenshots/lh-mobile.json

## À confirmer avec le client (marqué `<!-- À CONFIRMER -->` dans le HTML)
- Téléphone principal : (450) 839-2498 utilisé partout — ou (514) 714-2265 ?
  (remplacement : chercher « 4508392498 » et « (450) 839-2498 »)
- Urgence 24/7 ou heures seulement (démo actuelle : lun-ven 8 h-17 h)
- Liste exacte des services (automobile ?), accréditation Mul-T-Lock
- Zone exacte (14 municipalités en démo), délai moyen (« 30 min » en démo)
- Angle « pas un centre d'appels » dans le hero
- Domaine final (canonical/OG : serruriermrcmontcalm.ca en placeholder)
- Vraies photos/vidéos : remplacer assets/hero.jpg, assets/services-bg.jpg,
  déposer assets/hero.mp4 (slot auto-activé par main.js)

## Reste à faire
- git init + commits (dès que Xcode CLT installé)
- Déploiement Netlify + test du formulaire Netlify Forms en production
