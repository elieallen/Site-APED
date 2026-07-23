/**
 * scripts/gen-placeholders.js — Génère des placeholders photo sombres de
 * qualité (rendu procédural : dégradés + grain SVG) en attendant les vraies
 * photos du client. Sortie : assets/hero.jpg, assets/services-bg.jpg.
 */
const path = require('path');
const { chromium } = require('playwright');

const ASSETS = path.resolve(__dirname, '..', 'assets');

// Scène « macro métal » : fond anthracite, halos froids, cylindre suggéré,
// grain fin. Assez sombre pour porter du texte clair par-dessus.
function scene({ w, h, variant }) {
  const isHero = variant === 'hero';
  return `<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:#0E1013}</style>
<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="glow1" cx="${isHero ? '72%' : '30%'}" cy="38%" r="65%">
      <stop offset="0%" stop-color="#3A424E"/>
      <stop offset="45%" stop-color="#20242B"/>
      <stop offset="100%" stop-color="#0E1013"/>
    </radialGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#454E5B" stop-opacity=".55"/>
      <stop offset="50%" stop-color="#1A1E24" stop-opacity=".2"/>
      <stop offset="100%" stop-color="#2C333D" stop-opacity=".5"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5A6470" stop-opacity=".8"/>
      <stop offset="100%" stop-color="#161A1F" stop-opacity="0"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.52  0 0 0 0 0.56  0 0 0 0.05 0"/>
    </filter>
    <filter id="blurL"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="blurM"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#glow1)"/>
  <rect width="${w}" height="${h}" fill="url(#steel)"/>

  ${isHero ? `
  <!-- cylindre de serrure suggéré, hors focus, à droite -->
  <g filter="url(#blurM)" opacity=".75" transform="translate(${w * 0.68},${h * 0.42}) rotate(-18)">
    <circle r="${h * 0.30}" fill="#232830" stroke="#3E4650" stroke-width="10"/>
    <circle r="${h * 0.115}" fill="#171B20" stroke="#4A525D" stroke-width="7"/>
    <rect x="${-h * 0.028}" y="${-h * 0.115}" width="${h * 0.056}" height="${h * 0.23}" rx="${h * 0.02}" fill="#0C0E11"/>
    ${[0, 60, 120, 180, 240, 300].map((a) =>
      `<circle cx="${Math.cos((a * Math.PI) / 180) * h * 0.225}" cy="${Math.sin((a * Math.PI) / 180) * h * 0.225}" r="${h * 0.022}" fill="#12151A" stroke="#39414B" stroke-width="4"/>`
    ).join('')}
  </g>
  <!-- tige de clé hors focus en bas à gauche -->
  <g filter="url(#blurL)" opacity=".5" transform="translate(${w * 0.13},${h * 0.82}) rotate(24)">
    <rect x="0" y="-14" width="${w * 0.3}" height="28" rx="14" fill="#3B434E"/>
    <circle cx="-10" cy="0" r="52" fill="#39414B"/>
  </g>` : `
  <!-- variante services : rangée de cylindres hors focus -->
  <g filter="url(#blurM)" opacity=".55">
    ${[0.18, 0.5, 0.82].map((x, i) =>
      `<g transform="translate(${w * x},${h * (0.35 + i * 0.14)}) rotate(${-10 + i * 14})">
        <circle r="${h * 0.16}" fill="#232830" stroke="#3E4650" stroke-width="8"/>
        <circle r="${h * 0.06}" fill="#15181D" stroke="#464E59" stroke-width="5"/>
        <rect x="${-h * 0.015}" y="${-h * 0.06}" width="${h * 0.03}" height="${h * 0.12}" rx="8" fill="#0C0E11"/>
      </g>`
    ).join('')}
  </g>`}

  <!-- arête lumineuse haute -->
  <rect width="${w}" height="${h * 0.35}" fill="url(#edge)" opacity=".35"/>
  <!-- grain -->
  <rect width="${w}" height="${h}" filter="url(#grain)" opacity=".6"/>
</svg>`;
}

async function shoot(page, { name, w, h, variant, quality }) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(scene({ w, h, variant }), { waitUntil: 'networkidle' });
  await page.screenshot({
    path: path.join(ASSETS, name),
    type: 'jpeg',
    quality,
  });
  console.log(`Généré : assets/${name} (${w}x${h})`);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await shoot(page, { name: 'hero.jpg', w: 1920, h: 1080, variant: 'hero', quality: 78 });
  await shoot(page, { name: 'services-bg.jpg', w: 1920, h: 1280, variant: 'services', quality: 74 });
  await browser.close();
})();
