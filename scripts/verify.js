/**
 * scripts/verify.js — Boucle de vérification visuelle
 *
 * 1. Lance un serveur statique local sur le dossier du projet.
 * 2. Ouvre index.html en 1440x900 avec Chromium (Playwright).
 * 3. Capture le hero au chargement (00-hero.png).
 * 4. Scrolle progressivement (10 positions réparties sur toute la page),
 *    capture à chaque position (01-scroll-10pct.png ... 10-scroll-100pct.png).
 * 5. Sauvegarde tout dans /screenshots.
 * 6. Log les erreurs console et les erreurs de page.
 *
 * Usage :
 *   node scripts/verify.js                 → desktop 1440x900 → /screenshots
 *   node scripts/verify.js --mobile        → mobile 390x844  → /screenshots/mobile
 *   node scripts/verify.js --reduced-motion→ émule prefers-reduced-motion
 *                                            → /screenshots/reduced
 *   (les modes se combinent : --mobile --reduced-motion → /screenshots/mobile-reduced)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MOBILE = process.argv.includes('--mobile');
const REDUCED = process.argv.includes('--reduced-motion');
const SUBDIR = [MOBILE && 'mobile', REDUCED && 'reduced'].filter(Boolean).join('-');
const SCREENSHOTS_DIR = path.join(ROOT, 'screenshots', SUBDIR);
const PORT = 4173;
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 };
// Temps d'attente après chaque scroll pour laisser GSAP/ScrollTrigger/Lenis se stabiliser
const SETTLE_MS = 1400;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split('?')[0]);
      if (urlPath === '/') urlPath = '/index.html';
      const filePath = path.join(ROOT, urlPath);
      // Empêche de sortir du dossier projet
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          return res.end('Not found: ' + urlPath);
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

async function main() {
  // On ne repart propre que sur les PNG du mode courant (les sous-dossiers
  // des autres modes sont conservés).
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  fs.readdirSync(SCREENSHOTS_DIR).forEach((f) => {
    if (f.endsWith('.png')) fs.rmSync(path.join(SCREENSHOTS_DIR, f));
  });

  const server = await startServer();
  console.log(`Serveur statique : http://localhost:${PORT} — mode ${MOBILE ? 'mobile 390x844' : 'desktop 1440x900'}${REDUCED ? ' + reduced-motion' : ''}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    reducedMotion: REDUCED ? 'reduce' : 'no-preference',
    isMobile: MOBILE,
    hasTouch: MOBILE,
    deviceScaleFactor: MOBILE ? 2 : 1
  });
  const page = await context.newPage();

  // Les sondages HEAD de assets/hero.mp4 et assets/expand.mp4 (main.js)
  // produisent des 404 ATTENDUS tant que les vraies vidéos ne sont pas
  // déposées : on ne les rapporte pas.
  const EXPECTED = /hero\.mp4|expand\.mp4/;
  const consoleErrors = [];
  page.on('console', (msg) => {
    if ((msg.type() === 'error' || msg.type() === 'warning') && !EXPECTED.test(msg.location()?.url || msg.text())) {
      consoleErrors.push(`[console.${msg.type()}] ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(`[pageerror] ${err.message}`);
  });
  page.on('requestfailed', (req) => {
    const errorText = req.failure()?.errorText || '';
    // Les ERR_ABORTED sur les médias sont le fonctionnement NORMAL du
    // streaming HTML5 (le navigateur interrompt les range requests dont
    // il n'a plus besoin) — pas une erreur. Les 404 restent rapportés.
    const benignAbort = errorText === 'net::ERR_ABORTED' && /\.(mp4|webm)(\?|$)/.test(req.url());
    if (!EXPECTED.test(req.url()) && !benignAbort) {
      consoleErrors.push(`[requestfailed] ${req.url()} — ${errorText}`);
    }
  });

  console.log('Chargement de la page…');
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle', timeout: 30000 });
  // Laisse le temps aux polices, au loader et aux animations d'entrée
  await page.waitForTimeout(2500);

  // (c) Capture du hero au chargement
  const heroFile = path.join(SCREENSHOTS_DIR, '00-hero.png');
  await page.screenshot({ path: heroFile });
  console.log('Capturé : 00-hero.png');

  // Hauteur totale scrollable
  const scrollHeight = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight
  );
  console.log(`Hauteur scrollable : ${scrollHeight}px`);

  // (d) 10 positions réparties sur toute la page : 10 % → 100 %
  for (let i = 1; i <= 10; i++) {
    const pct = i * 10;
    const y = Math.round((scrollHeight * pct) / 100);
    await page.evaluate((targetY) => {
      // Si Lenis est présent, on passe par lui pour rester cohérent avec le smooth scroll
      if (window.lenis && typeof window.lenis.scrollTo === 'function') {
        window.lenis.scrollTo(targetY, { immediate: true });
      } else {
        window.scrollTo({ top: targetY, behavior: 'instant' });
      }
    }, y);
    await page.waitForTimeout(SETTLE_MS);
    const name = `${String(i).padStart(2, '0')}-scroll-${pct}pct.png`;
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, name) });
    console.log(`Capturé : ${name} (y=${y}px)`);
  }

  await browser.close();
  server.close();

  // (f) Rapport des erreurs console
  console.log('\n===== ERREURS CONSOLE / PAGE / RÉSEAU =====');
  if (consoleErrors.length === 0) {
    console.log('Aucune erreur détectée.');
  } else {
    consoleErrors.forEach((e) => console.log(e));
  }
  console.log(`\n${11} captures sauvegardées dans ${SCREENSHOTS_DIR}`);
}

main().catch((err) => {
  console.error('Échec de verify.js :', err);
  process.exit(1);
});
