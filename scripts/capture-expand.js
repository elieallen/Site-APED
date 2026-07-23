/**
 * scripts/capture-expand.js — preuve visuelle de la section scroll-expand.
 * Capture le pin à 5 progressions (0 → 1), le contenu révélé après dé-pin,
 * puis PROUVE la réversibilité (redescendu à ~30 %). Erreurs console loggées.
 * Usage : node scripts/capture-expand.js [--mobile]
 *   → screenshots/expand/[mobile-]expand-*.png
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MOBILE = process.argv.includes('--mobile');
const PREFIX = MOBILE ? 'mobile-' : '';
const OUT = path.join(ROOT, 'screenshots', 'expand');
const PORT = 4175;
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 };

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split('?')[0]);
      if (urlPath === '/') urlPath = '/index.html';
      const filePath = path.join(ROOT, urlPath);
      if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(filePath, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.readdirSync(OUT).forEach((f) => {
    if (f.startsWith(PREFIX + 'expand') && f.endsWith('.png')) fs.rmSync(path.join(OUT, f));
  });
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEWPORT });
  const errors = [];
  page.on('console', (m) => {
    if ((m.type() === 'error') && !/hero\.mp4|expand\.mp4/.test(m.location()?.url || m.text())) {
      errors.push(`[console.error] ${m.text()}`);
    }
  });
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));

  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2500);

  // Position et longueur réelles du pin (via ScrollTrigger)
  const pin = await page.evaluate(() => {
    const st = window.ScrollTrigger.getAll().find(
      (t) => t.trigger && t.trigger.id === 'expand-stage'
    );
    return st ? { start: st.start, end: st.end } : null;
  });
  if (!pin) {
    console.error('Pin de la section expand introuvable.');
    process.exit(1);
  }
  console.log(`Pin : start=${pin.start}px end=${pin.end}px (distance ${pin.end - pin.start}px)`);

  async function shootAt(y, name) {
    await page.evaluate((targetY) => {
      if (window.lenis) window.lenis.scrollTo(targetY, { immediate: true });
      else window.scrollTo(0, targetY);
    }, Math.round(y));
    await page.waitForTimeout(1500); // laisse le scrub (0.8) se poser
    await page.screenshot({ path: path.join(OUT, `${PREFIX}${name}.png`) });
    console.log(`Capturé : ${PREFIX}${name}.png (y=${Math.round(y)})`);
  }

  const D = pin.end - pin.start;
  await shootAt(pin.start, 'expand-0-repos');
  await shootAt(pin.start + D * 0.25, 'expand-1-25pct');
  await shootAt(pin.start + D * 0.5, 'expand-2-50pct');
  await shootAt(pin.start + D * 0.75, 'expand-3-75pct');
  await shootAt(pin.end, 'expand-4-plein');
  await shootAt(pin.end + VIEWPORT.height * 0.75, 'expand-5-contenu');
  // Sortie franche puis retour : réversibilité + absence de saut au dé-pin
  await shootAt(pin.end + VIEWPORT.height * 1.5, 'expand-6-sortie');
  await shootAt(pin.start + D * 0.3, 'expand-7-retour-30pct');

  await browser.close();
  server.close();
  console.log('\n===== ERREURS =====');
  console.log(errors.length ? errors.join('\n') : 'Aucune erreur console.');
}

main().catch((e) => { console.error(e); process.exit(1); });
