/* scripts/capture-concepts.js — Capture des 4 mini-sites concepts.
   Pour chaque page de /concepts :
   1. PNG pleine page net (assets/concepts/<nom>.png) — poster/fallback.
   2. Screen-record d'un scroll lent haut → bas (~6 s), exporté en .webm
      (assets/concepts/<nom>.webm) — rendu « site vivant ».
   Usage : node scripts/capture-concepts.js */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
let FFMPEG = null;
try { FFMPEG = require('ffmpeg-static'); } catch (e) { /* mp4 optionnel */ }

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'concepts');
const PORT = 4186;
const CONCEPTS = ['toiture', 'brulerie', 'clinique', 'atelier'];
// L'écran du laptop 3D et les cartes du flow sont en ~16:10.
const VIEW = { width: 1440, height: 900 };

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      fs.readFile(path.join(ROOT, p), (err, data) => {
        if (err) { res.writeHead(404); return res.end('nf'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await startServer();
  const browser = await chromium.launch();

  for (const name of CONCEPTS) {
    const url = `http://localhost:${PORT}/concepts/${name}.html`;

    /* 1. PNG pleine page */
    const page = await browser.newPage({ viewport: VIEW });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600); // polices
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });
    // Poster 16:10 du haut de page (pour les <video poster>)
    await page.screenshot({ path: path.join(OUT, `${name}-poster.png`) });
    await page.close();

    /* 2. Vidéo : scroll lent 6 s (easing doux, aller simple + retour).
       Rendu à 1440 mais ENCODÉE en 960x600 : moitié moins de décodage
       au scroll pour une netteté suffisante (cartes ~864 px). */
    const ctx = await browser.newContext({
      viewport: VIEW,
      recordVideo: { dir: OUT, size: { width: 960, height: 600 } }
    });
    const vp = await ctx.newPage();
    await vp.goto(url, { waitUntil: 'networkidle' });
    await vp.waitForTimeout(700);
    await vp.evaluate(() => new Promise((done) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const T = 5200;
      const t0 = performance.now();
      const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      (function step(now) {
        const p = Math.min(1, (now - t0) / T);
        // aller (0→0.62) puis pause courte puis retour partiel élégant
        const f = p < 0.7 ? ease(p / 0.7) : 1 - 0.12 * ease((p - 0.7) / 0.3);
        scrollTo(0, f * max);
        if (p < 1) requestAnimationFrame(step);
        else setTimeout(done, 500);
      })(t0);
    }));
    await vp.waitForTimeout(300);
    const video = vp.video();
    await ctx.close(); // finalise l'enregistrement
    const tmp = await video.path();
    const dest = path.join(OUT, `${name}.webm`);
    fs.renameSync(tmp, dest);
    const kb = Math.round(fs.statSync(dest).size / 1024);

    /* 3. MP4 H.264 : décodage MATÉRIEL au scroll (le VP8 des webm se
       décode en logiciel → saccades quand plusieurs jouent). Le webm
       reste en source de secours. */
    let mp4Note = 'ffmpeg absent — webm seulement';
    if (FFMPEG) {
      const mp4 = path.join(OUT, `${name}.mp4`);
      execFileSync(FFMPEG, [
        '-y', '-i', dest,
        '-c:v', 'libx264', '-crf', '26', '-preset', 'veryfast',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        '-an', mp4
      ], { stdio: 'pipe' });
      mp4Note = `mp4 ${Math.round(fs.statSync(mp4).size / 1024)} Ko`;
    }
    console.log(`${name}: png + poster + webm (${kb} Ko) + ${mp4Note}`);
  }

  await browser.close();
  server.close();
})();
