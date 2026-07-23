# APED Design — Document de recherche et mega-prompt Claude Code

*Analyse Exo Ape · statistiques vérifiées · CLAUDE.md · mega-prompt autonome en 5 phases*
*Version du 3 juillet 2026*

---

## TL;DR

- **Le langage d'Exo Ape se résume à la retenue** : palette de seulement deux couleurs (blanc `#FFFFFF` et quasi-noir `#14181A`, confirmé par Awwwards), typo sans serif classique (TWK Lausanne), grandes images « magazine » plein cadre, smooth scroll et micro-interactions discrètes. Le sentiment « classe » vient des blancs généreux, du rythme lent et de l'absence d'exagération — pas d'effets tape-à-l'œil. C'est cette direction qu'on adapte pour APED en base crème `#F4F3F1` avec sections noires pour le contraste au défilement.
- **Huit statistiques réelles, sourcées et vérifiées** sont prêtes à être insérées verbatim dans la section « Pourquoi un site web? » (Stanford/Fogg 46,1 % · Lindgaard 50 ms · Google/SOASTA 32 % et 53 % · ISQ–Statistique Canada 70,5 % · ATN NETendances 82 % · Verisign 84 % · Top Design Firms 28 %). Deux « faux classiques » (« 75 % Stanford » et « +40 % de revenus Verisign ») ont été écartés car non vérifiables.
- **La technique clé** — le fond de page qui passe de clair à foncé au scroll comme chez Exo Ape — se réalise avec **GSAP ScrollTrigger + Lenis**, en animant la propriété `backgroundColor` avec `scrub: true` sur des sections déclencheuses.

---

## PARTIE 1 — Analyse du langage de design d'Exo Ape (ce qu'on retient)

**Structure.** Multi-pages sobre : accueil, Work, Studio, News, Contact. Trame narrative descendante : hero avec baseline, « Scroll to explore », sélection de cas en très grandes vignettes, navigation minimale, email/téléphone en clair. Pages de cas = longs formats éditoriaux.

**Palette et transitions clair/foncé.** Deux couleurs seulement : blanc `#FFFFFF` et quasi-noir `#14181A` (Awwwards). Le contraste entre sections claires et foncées rythme le défilement ; la transition se fait en douceur, pilotée par le scroll.

**Typographie.** TWK Lausanne, néo-grotesque « qui répond à Helvetica ». Titres display très grands, poids modérés, interlignage serré. Effet magazine.

**Animations signature.** Smooth scroll ; révélations de texte ligne par ligne masquées ; parallax d'images ; transitions de page soignées ; micro-interactions discrètes.

**Ce qui fait « classe ».** La retenue. Peu d'éléments, beaucoup de vide, rythme lent, deux couleurs, une typo, mouvements subtils.

---

## PARTIE 2 — Statistiques vérifiées (verbatim, avec sources)

**Stat 1 — 46,1 %** — « Près de la moitié des internautes (46,1 %) évaluent la crédibilité d'un site d'abord d'après son apparence visuelle. » Fogg, Danielson & Tauber, Stanford Persuasive Technology Lab (2 684 participants), 2002. https://dl.acm.org/doi/10.1145/997078.997097

**Stat 2 — 50 ms** — « Un visiteur se forge une première impression de votre site en 50 millisecondes. » Lindgaard, Fernandes, Dudek & Brown, *Behaviour & Information Technology* 25(2), Carleton University, 2006. https://www.tandfonline.com/doi/abs/10.1080/01449290500330448

**Stat 3 — +32 %** — « La probabilité qu'un visiteur quitte votre site grimpe de 32 % lorsque le temps de chargement passe de 1 à 3 secondes. » Google/SOASTA, « Milliseconds Make Millions », 2017. https://www.thinkwithgoogle.com/marketing-strategies/app-and-mobile/mobile-page-speed-new-industry-benchmarks/

**Stat 4 — 53 %** — « 53 % des visiteurs mobiles abandonnent un site qui met plus de 3 secondes à charger. » Google/SOASTA (DoubleClick), 2016. https://www.thinkwithgoogle.com/consumer-insights/consumer-trends/mobile-site-load-time-statistics/

**Stat 5 — 70,5 %** — « 70,5 % des internautes québécois recherchent un produit en ligne avant de se rendre en magasin pour l'acheter. » Institut de la statistique du Québec (Statistique Canada), 2020. https://statistique.quebec.ca/en/document/online-purchases-in-quebec-in-2020

**Stat 6 — 82 %** — « En 2025, 82 % des adultes québécois ont effectué au moins un achat en ligne — un sommet historique. » ATN, Université Laval, NETendances 2025. https://transformation-numerique.ulaval.ca/enquetes-et-mesures/netendances/commerce-en-ligne-2025/

**Stat 7 — 84 %** — « 84 % des consommateurs estiment qu'une entreprise avec un site web est plus crédible qu'une qui n'a qu'une page de réseaux sociaux. » Sondage Verisign, septembre 2015. https://blog.verisign.com/getting-online/verisign-2015-online-survey-97-percent-of-smbs-would-recommend-having-a-website-to-other-smbs/

**Stat 8 — 28 %** — « Encore aujourd'hui, 28 % des petites entreprises n'ont pas de site web. » Top Design Firms (Clutch), PR Newswire, 11 février 2021. https://www.prnewswire.com/news-releases/28-of-small-businesses-dont-have-a-website-according-to-new-survey-data-301226897.html

**Stat de secours — 34 %** — « Plus du tiers (34 %) des cyberconsommateurs québécois utilisent les réseaux sociaux pour s'informer sur un produit avant de l'acheter. » ATN, NETendances 2023. https://transformation-numerique.ulaval.ca/enquetes-et-mesures/netendances/le-commerce-electronique-au-quebec-2023/

**⚠️ À NE PAS UTILISER :** « 75 % Stanford » (paraphrase secondaire introuvable — utiliser 46,1 %) et « +40 % de revenus Verisign » (aucune source primaire). Ne jamais les inscrire sur le site.

---

## PARTIE 3 — Patron technique clair→foncé

```js
// Sync Lenis + ScrollTrigger
const lenis = new Lenis({ autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// Transition de fond clair -> foncé, scrubbée au scroll
gsap.registerPlugin(ScrollTrigger);
document.querySelectorAll('[data-bg]').forEach((section) => {
  ScrollTrigger.create({
    trigger: section,
    start: 'top 60%',
    end: 'bottom 60%',
    scrub: true,
    onToggle: () => gsap.to('body', {
      backgroundColor: section.dataset.bg,
      color: section.dataset.fg,
      duration: 0.6, overwrite: 'auto'
    })
  });
});
```

Toujours envelopper dans `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { … }`.

---

## C) Checklist de pré-lancement

```markdown
[ ] Remplacer le courriel placeholder info@apeddesign.ca par l'adresse réelle.
[ ] Remplacer / valider les liens sociaux (instagram.com/apeddesign,
    facebook.com/apeddesign) — retirer ceux qui n'existent pas encore.
[ ] Acheter et brancher le domaine apeddesign.ca (DNS → Netlify).
[ ] Configurer un courriel professionnel @apeddesign.ca et tester la
    réception des soumissions Netlify Forms (+ notification courriel).
[ ] Remplacer progressivement les 4 concepts fictifs par de VRAIS projets
    clients dès qu'ils sont disponibles (retirer la note « Projets concepts »
    pour les vrais mandats).
[ ] Insérer de vraies vidéos (stock/IA) dans les slots <video> si désiré ;
    sinon conserver les animations génératives.
[ ] Valider les prix (1 200 $ / 2 500 $ / sur devis) et la mention taxes/50-50.
[ ] Vérifier le texte de consentement Loi 25 avec la réalité de vos pratiques
    de conservation des données.
[ ] Relancer Lighthouse en production ; confirmer Perf ≥ 80, SEO ≥ 95, A11y ≥ 90.
[ ] Tester le formulaire de bout en bout sur mobile réel.
[ ] Vérifier prefers-reduced-motion (réglage système) : aucune animation
    intrusive.
```

## Caveats

- « 75 % Stanford » et « +40 % Verisign » volontairement exclus (non vérifiables).
- Couleurs Exo Ape : deux couleurs exactes confirmées (`#FFFFFF`, `#14181A`) ; le `#F4F3F1` d'APED est un blanc cassé choisi, plus chaud.
- Stats : afficher l'année. 70,5 % = internautes québécois 2020 ; 82 % = collecte janvier 2026 ; Verisign 2015 et Top Design Firms 2021 = États-Unis.
- Netlify Forms exige le formulaire dans le HTML statique (data-netlify="true" + champ caché form-name).
- SplitText gratuit depuis GSAP 3.13 : CDN ≥ 3.13 obligatoire.
- Loi 25 : libellé = gabarit raisonnable, pas un avis juridique.
