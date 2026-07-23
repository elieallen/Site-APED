# AUDIT VISUEL — APED Design
Date : 2026-07-03 · Méthode : `node scripts/verify.js` (Chromium 1440×900, 11 captures dans `/screenshots`) + lecture du code (`js/animations.js`, `js/main.js`, `js/concepts.js`, `css/styles.css`).

Erreurs console : aucune erreur réelle. Seuls 3 warnings WebGL « GPU stall due to ReadPixels » (artefact du headless pendant la capture, pas un bug du site).

---

## Audit section par section

### 1. Hero (`#hero`) — capture 00
- **Bouge** : chorégraphie d'entrée (~2 s) : overline, titre ligne par ligne (SplitText masqué), sous-titre, CTA, header. Canvas d'ambiance `hero-ambient` (blobs de dégradé ~30 fps) + parallax scrubbé (yPercent 14).
- **Statique** : tout après l'entrée. L'indicateur « FAITES DÉFILER » est un trait inerte.
- **Cheap / générique** : la moitié droite de l'écran est complètement vide — aucun ancrage visuel. Le canvas d'ambiance est si subtil qu'il est invisible sur la capture : à l'œil, le hero est un aplat crème avec du texte noir. C'est le look « minimalisme IA par défaut ». Exo Ape aurait ici une image/scène forte ou une composition typographique risquée.

### 2. Manifeste (`#manifeste`) — capture 01
- **Bouge** : révélation mot à mot scrubbée (opacité 0.16 → 1). Correct et lisible.
- **Statique** : rien d'autre.
- **Cheap / générique** : pattern « word-fade » archi-répandu, exécuté sans variation (pas d'emphase sur les mots clés, pas de contraste de graisse/couleur). Surtout : **~500 px de vide mort** entre la fin du manifeste et le titre Services (visible capture 01) — le rythme s'effondre.

### 3. Services (`#services`) — captures 01–02
- **Bouge** : titre ligne par ligne, items en fade-up (once), hover `border-top` discret. Transition de fond clair→foncé scrubbée avant Concepts (réussie).
- **Statique** : les 7 items après leur entrée. Aucune micro-interaction au-delà du border-top.
- **Cheap / générique** : colonnes de texte pur, zéro visuel, zéro icône, numéros gris identiques. L'item 07 « Autres services — À venir » est un aveu de vide qui affaiblit la grille. Rien ne distingue cette liste d'un thème gratuit.

### 4. Nos concepts (`#concepts`) — captures 02–04
- **Bouge** : la meilleure section. Laptop three.js avec texture d'écran vivante (les mockups canvas défilent en boucle 14–17 s), chips pour changer de concept, 4 cartes browser-frame avec écrans animés, fade-up à l'entrée, hover sur les frames.
- **Statique** : cadres des cartes.
- **Cheap / générique** : (1) les corps de texte des mockups sont des **barres grises placeholder** — ça crie « wireframe », pas « vrai site » ; (2) le laptop 3D a un socle noir plat qui se fond dans le fond noir (capture 03 : trapèze noir illisible, éclairage plat) ; (3) le haut de l'écran du laptop coupe le titre « Nos services » du mockup sous sa nav.

### 5. Pourquoi un site / Stats (`#pourquoi`) — capture 05
- **Bouge** : titre + fade-up des blocs (once). C'est tout.
- **Statique** : **les 8 chiffres eux-mêmes** — aucun count-up, aucune animation de la donnée. Les hairlines au-dessus des stats sont inertes.
- **Cheap / générique** : une grille 4×2 uniforme de chiffres figés, aucune hiérarchie (le 46,1 % vaut visuellement le 28 %). La section la plus « données » du site est la moins vivante.

### 6. Processus (`#processus`) — captures 06–07
- **Bouge** : circuit SVG qui se dessine au scrub, particule qui suit la tête du tracé, nœuds qui s'allument au passage, step-bodies en fade-up. La signature du site — à garder.
- **Statique** : rien à signaler.
- **Cheap / générique** : layout en zigzag qui laisse d'énormes zones mortes (capture 06 : moitié droite vide sur tout l'écran ; capture 07 : dernier tiers de l'écran entièrement noir). Le tracé vit, mais l'espace autour est gaspillé.

### 7. Tarifs (`#tarifs`) — capture 08
- **Bouge** : titre + fade-up des 3 cartes (once), hover léger.
- **Statique** : les cartes, le badge « Le plus populaire », les prix.
- **Cheap / générique** : cartes bordées standard, identiques à tout pricing SaaS. La carte populaire n'a aucun traitement différencié au-delà du badge (pas d'élévation, pas d'échelle, pas de lueur terracotta). Les prix n'ont pas de reveal.

### 8. Interlude (`#interlude`) — capture 09 (haut)
- **Bouge** : canvas d'ambiance + parallax + ligne en reveal.
- **Statique** : le CTA.
- **Cheap / générique** : **section quasi invisible à l'écran** — la capture montre ~300 px de dégradé presque noir avec un bouton coupé. Le canvas d'ambiance foncé ne se lit pas. Une section entière qui ne produit ni image ni émotion : c'est du vide vertical coûteux. Le slot vidéo est prévu mais vide.

### 9. Contact (`#contact`) — captures 09–10
- **Bouge** : titre en reveal. C'est tout.
- **Statique** : tout le formulaire (champs, focus par défaut du navigateur, bouton Envoyer).
- **Cheap / générique** : moitié droite de l'écran vide (encore). Champs soulignés corrects mais aucune micro-interaction (labels flottants, trait qui se dessine au focus, état de succès). Le moment de conversion le plus important du site est le plus plat.

### 10. Footer — capture 10
- **Bouge** : wordmark géant en slide-up (once).
- **Statique** : liens.
- **Cheap / générique** : correct dans l'esprit Exo Ape. Liens sans hover travaillé (souligné simple). Acceptable, faible priorité.

---

## Diagnostic global

Le site a une bonne colonne vertébrale (transitions clair↔foncé, circuit du processus, mockups vivants) mais **trois défauts structurels** :

1. **Asymétrie systématique non exploitée** : hero, processus, contact laissent 40–50 % de l'écran vides sans tension compositionnelle.
2. **Les moments clés sont les plus morts** : stats figées, tarifs plats, formulaire inerte, interlude invisible.
3. **Finitions qui trahissent le placeholder** : barres grises dans les mockups, socle 3D illisible, vides verticaux (post-manifeste, fin processus).

## Plan de correction priorisé

| # | Priorité | Correction | Critère de réussite (visible en capture) |
|---|----------|-----------|------------------------------------------|
| 1 | HAUTE | **Stats vivantes** : count-up des 8 chiffres au scroll (scrub ou once), hairline qui se dessine, chiffre-clé (46,1 %) traité en très grand | Capture 05 : hiérarchie visible entre les stats |
| 2 | HAUTE | **Hero : occuper la droite** : composition typographique débordante ou aperçu du laptop/mockup en écho, + renforcer l'ambiance (blobs plus présents, grain visible) | Capture 00 : la moitié droite n'est plus un aplat vide |
| 3 | HAUTE | **Interlude : exister** : typographie géante en reveal scrubbé (style manifeste inversé), ambiance foncée réellement perceptible, ou suppression pure de la section | Capture 09 : on voit une phrase forte, pas du noir |
| 4 | MOYENNE | **Rythme vertical** : réduire le vide post-manifeste (~500 px), combler la fin du processus, resserrer les hauteurs de section | Captures 01 et 07 : plus d'écran majoritairement vide |
| 5 | MOYENNE | **Tarifs : différencier la carte populaire** (échelle/élévation/lueur terracotta discrète) + reveal des prix | Capture 08 : la carte Vitrine domine clairement |
| 6 | MOYENNE | **Formulaire : micro-interactions** : trait de focus qui se dessine, labels animés, bouton Envoyer avec état hover/loading | Vérif manuelle + capture |
| 7 | BASSE | **Mockups : remplacer les barres grises** par du faux texte dessiné (plus dense, plus crédible) | Captures 03–04 : les mockups lisent comme des vrais sites |
| 8 | BASSE | **Laptop 3D : socle lisible** : liseré/reflet pour détacher la base du fond noir, corriger le clipping du haut d'écran | Capture 03 : la silhouette du laptop se lit |
| 9 | BASSE | **Hovers de finition** : liens footer, chips, services (au-delà du border-top) | Vérif manuelle |

Chaque correction suit la boucle : implémenter → `node scripts/verify.js` → regarder les captures → itérer. Jamais « terminé » sans preuve visuelle.
