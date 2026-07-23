# CLAUDE.md — Site Serrurier MRC Montcalm

## Mandat
Site vitrine one-page de conversion pour un vrai client : **Serrurier MRC Montcalm**,
serrurier professionnel de Saint-Jacques (Lanaudière). 5,0 ★ Google (19 avis).
**L'appel téléphonique est LA conversion** — chaque section ramène au téléphone.

## Données client (vérifiées)
- Nom : Serrurier MRC Montcalm
- Slogan : « La clé à vos problèmes »
- Adresse : 2520 Ruisseau St-Georges-Sud, Saint-Jacques, QC J0K 2R0
- Téléphone : (450) 839-2498 <!-- À CONFIRMER : ou (514) 714-2265 (camion). Remplacement : grep « 450 » dans index.html + js/main.js -->
- Google : 5,0 ★ — 19 avis

## Direction artistique — « Le mécanisme »
Verre givré + précision mécanique + un seul rouge signature (camion).

```css
--blanc-acier: #F4F5F7;  --anthracite: #16181D;  --rouge-serrure: #C8321E;
--acier: #8C929C;  --givre: rgba(255,255,255,0.55);  --ligne: rgba(22,24,29,0.10);
```
INTERDIT : dégradés multicolores, 2e accent, cream/terracotta (palette APED).
Rouge = CTA, soulignés, détails clés SEULEMENT (< ~5 % d'un écran).

## Typographie
- Display : Archivo 800/900, MAJUSCULES, letter-spacing serré
- Body : Inter 400/500
- Utilitaire : IBM Plex Mono (téléphone, badges, étiquettes techniques)

## Signature visuelle
- Panneaux verre givré : fond --givre, backdrop-filter blur(24px) saturate(1.2),
  bordure 1px --ligne, coins 20px. Fallback : blanc 92 % opaque.
- Séquence « la clé qui déverrouille le site » : SVG clé se dessine
  (stroke-dashoffset), glisse dans cylindre, goupilles s'alignent en stagger,
  rotation 90°, clip-path circulaire s'ouvre. Section pinnée, scrub 1,
  ~2.5 écrans. prefers-reduced-motion : état final statique, aucun pin.

## Stack (STRICT)
HTML/CSS/JS vanilla. GSAP 3 + ScrollTrigger + SplitText + Lenis via CDN.
Aucun framework. Netlify + Netlify Forms.

## Règles
- Vérification visuelle : `node scripts/verify.js` (desktop) et `--mobile`
  après chaque changement visuel. REGARDER les captures avant de continuer.
- Contenu non confirmé : réaliste + commentaire HTML `<!-- À CONFIRMER -->`,
  jamais de {{TODO}} visible.
- Bouton d'appel sticky mobile obligatoire (conversion principale).
- Lighthouse mobile : Perf ≥ 80 / A11y ≥ 90 / SEO ≥ 95.
- Commit git après chaque phase validée. Journal dans PROGRESS.md.
