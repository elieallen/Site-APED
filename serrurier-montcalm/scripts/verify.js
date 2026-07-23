/**
 * scripts/verify.js — Boucle de vérification visuelle (Serrurier MRC Montcalm)
 *
 * 1. Serveur statique local sur le dossier du projet.
 * 2. Chromium 1440x900 (ou 390x844 avec --mobile).
 * 3. Capture hero + 10 positions de scroll (10 % → 100 %) dans /screenshots.
 * 4. Log des erreurs console / page / réseau.
 *
 * Usage :
 *   node scripts/verify.js                  → desktop → screenshots/
 *   node scripts/verify.js --mobile         → mobile  → screenshots/mobile/
 *   node scripts/verify.js --reduced-motion → émule prefers-reduced-motion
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
const PORT = 4181;
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 };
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
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  fs.readdirSync(SCREENSHOTS_DIR).forEach((f) => {
    if (f.endsWith('.png')) fs.rmSync(path.join(SCREENSHOTS_DIR, f));
  });

  const server = await startServer();
  console.log(`Serveur : http://localhost:${PORT} — ${MOBILE ? 'mobile 390x844' : 'desktop 1440x900'}${REDUCED ? ' + reduced-motion' : ''}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    reducedMotion: REDUCED ? 'reduce' : 'no-preference',
    isMobile: MOBILE,
    hasTouch: MOBILE,
    deviceScaleFactor: MOBILE ? 2 : 1,
  });
  const page = await context.newPage();

  // hero.mp4 absent tant que le client ne fournit pas la vidéo : 404 attendu.
  const EXPECTED = /hero\.mp4/;
  const consoleErrors = [];
  page.on('console', (msg) => {
    if ((msg.type() === 'error' || msg.type() === 'warning') && !EXPECTED.test(msg.location()?.url || msg.text())) {
      consoleErrors.push(`[console.${msg.type()}] ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => consoleErrors.push(`[pageerror] ${err.message}`));
  page.on('requestfailed', (req) => {
    const errorText = req.failure()?.errorText || '';
    const benignAbort = errorText === 'net::ERR_ABORTED' && /\.(mp4|webm)(\?|$)/.test(req.url());
    if (!EXPECTED.test(req.url()) && !benignAbort) {
      consoleErrors.push(`[requestfailed] ${req.url()} — ${errorText}`);
    }
  });

  console.log('Chargement…');
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2500);

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '00-hero.png') });
  console.log('Capturé : 00-hero.png');

  const scrollHeight = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight
  );
  console.log(`Hauteur scrollable : ${scrollHeight}px`);

  for (let i = 1; i <= 10; i++) {
    const pct = i * 10;
    const y = Math.round((scrollHeight * pct) / 100);
    await page.evaluate((targetY) => {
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

  console.log('\n===== ERREURS CONSOLE / PAGE / RÉSEAU =====');
  if (consoleErrors.length === 0) console.log('Aucune erreur détectée.');
  else consoleErrors.forEach((e) => console.log(e));
  console.log(`\n11 captures dans ${SCREENSHOTS_DIR}`);
}

main().catch((err) => {
  console.error('Échec de verify.js :', err);
  process.exit(1);
});
