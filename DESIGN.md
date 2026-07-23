# DESIGN.md — APED Design (V2 — « CLASSE », inspirée d'Exo Ape)

## Direction : retenue éditoriale
Exo Ape (magazine, deux couleurs, lenteur) adapté au Québec. Le luxe perçu vient de
l'espace et de la lenteur maîtrisée, pas de la densité. Peu d'éléments par écran.

## Tokens
- --bg-light: #F4F3F1 (crème, base)
- --bg-dark: #14181A (noir profond, sections de contraste)
- --ink-dark: #14181A (texte sur crème)
- --ink-light: #F4F3F1 (texte sur noir)
- --accent: #B4552D (terracotta sobre — RARE : liens actifs, focus, badge
  « Le plus populaire », traits fins)
- Muted : color-mix(fg 55–65 %, bg) — dérivé, suit la transition clair↔foncé
- Display : « Schibsted Grotesk » 400–600 (Google Fonts), interlignage serré (~1.02–1.08),
  tracking légèrement négatif. Corps : Inter 400/500, interlignage généreux (~1.65).
- Rayons discrets (8–12 px max), traits 1 px à ~12–15 % du fg.

## Rythme clair↔foncé (signature)
body interpole entre crème et noir au scroll (GSAP ScrollTrigger, data-bg/data-fg).
Zones : clair (hero, manifeste, services) → FONCÉ (concepts, stats) → clair
(processus, tarifs) → FONCÉ (interlude, contact, footer).
Sans JS / reduced-motion : sections foncées gardent leur fond statique en CSS.

## Motifs
- Titres display énormes (clamp jusqu'à ~7rem), révélés ligne par ligne (SplitText mask).
- Grandes « vignettes magazine » pour les concepts (cadres navigateur, canvas animés).
- Stats : chiffres géants, attribution petite + lien source.
- Trait de processus : ligne fine 1 px qui se dessine au scroll (scaleY). Raffiné,
  pas « électrique ».
- Hero : canvas génératif très lent (dégradés doux, grain léger) + slot <video> prêt.
- Micro-interactions : soulignés animés, opacités, décalages ≤ 4 px. Durées lentes
  (0.5–0.8 s), ease doux.

## Interdits
- Saturer d'accent terracotta. Glow, néon, effets tape-à-l'œil. Gras criard (700+
  sur display). Densité. Animations rapides ou clignotantes. Three.js (pas nécessaire).
- Toute animation sans garde prefers-reduced-motion.
