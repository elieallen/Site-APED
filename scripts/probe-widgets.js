/**
 * scripts/probe-widgets.js — captures dédiées des 2 widgets « lignes de
 * lumière » (services + stats), avant/après correction.
 * Usage : node scripts/probe-widgets.js [suffixe]
 *   → screenshots/widgets/{services,stats}-<suffixe>.png
 *   + une 2e capture 3 s plus tard (preuve d'animation).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'screenshots', 'widgets');
const SUFFIX = process.argv[2] || 'avant';
const PORT = 4174;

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
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !/hero\.mp4|expand\.mp4/.test(m.location()?.url || m.text())) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2200);

  for (const [sel, name] of [['.service-widget', 'services'], ['.stat-widget', 'stats']]) {
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      const y = el.getBoundingClientRect().top + window.scrollY - (window.innerHeight - el.getBoundingClientRect().height) / 2;
      if (window.lenis) window.lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    }, sel);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: path.join(OUT, `${name}-${SUFFIX}.png`) });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(OUT, `${name}-${SUFFIX}-3s.png`) });
    console.log(`Capturé : ${name}-${SUFFIX}.png (+ -3s)`);
  }

  await browser.close();
  server.close();
  console.log(errors.length ? 'ERREURS :\n' + errors.join('\n') : 'Aucune erreur console.');
}

main().catch((e) => { console.error(e); process.exit(1); });
