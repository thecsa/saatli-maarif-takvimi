import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { resolvePlaywrightExecutablePath } from './desktop-launcher.mjs';

const BASE_URL = 'http://127.0.0.1:4179';
const OUT_DIR = resolve(process.cwd(), 'artifacts/screenshots');
const STORAGE_KEY = 'saatli-maarif:archive:v1';

mkdirSync(OUT_DIR, { recursive: true });

async function main() {
  const executablePath = resolvePlaywrightExecutablePath();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  try {
    // 1. Desktop Front Leaf (1280x1024)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 1024 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.screenshot({ path: resolve(OUT_DIR, '01-front-desktop.png'), fullPage: true });

      // 2. Desktop Back Leaf with realistic Turkish Excalifont graphite pencil note
      await page.getByRole('button', { name: /Arka Yüzü Çevir/i }).click();
      await page.waitForTimeout(800);
      await page.getByLabel('Kurşun Kalem Notu').fill(
        'Bugün İzmir’de serin ama pırıl pırıl bir akşam var. Hünkar beğendi yaptık, akşam dışarı çıkıp aya baktık! Hâlâ rüzgâr esiyor. ÇĞIİÖŞÜçğıiöşü',
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(350);
      await page.screenshot({ path: resolve(OUT_DIR, '02-back-desktop.png'), fullPage: true });

      // 3. Archive Box Drawer
      await page.evaluate((key) => {
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 1,
            initializedDateKey: '2026-12-27',
            lastTornDateKey: '2026-12-29',
            tornDateKeys: ['2026-12-27', '2026-12-28', '2026-12-29'],
            savedDateKeys: ['2026-12-29', '2026-12-30'],
            notes: {
              '2026-12-28': 'Yağmur cama vururken çay demledik.',
              '2026-12-29': 'Kordon’da yürüyüş ve kış güneşi.',
              '2026-12-30': 'Hünkar beğendi nefis oldu, çocukluğuma döndüm.',
            },
            soundEnabled: true,
          }),
        );
      }, STORAGE_KEY);
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByRole('button', { name: /Saklanan Yapraklar/i }).click();
      await page.waitForTimeout(350);
      await page.screenshot({ path: resolve(OUT_DIR, '03-archive-box.png') });
      await ctx.close();
    }

    // 4. Genuine Narrow / Mobile Responsive Window (440x920 CSS px)
    {
      const ctx = await browser.newContext({ viewport: { width: 440, height: 920 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      await page.screenshot({ path: resolve(OUT_DIR, '04-narrow-window.png'), fullPage: true });
      await ctx.close();
    }

    // 5. Compact Widget Mode (360x480)
    {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 480 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/?mode=widget`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      await page.screenshot({ path: resolve(OUT_DIR, '05-widget-mode.png') });
      await ctx.close();
    }

    // 6. Un-torn backlog state (1280x1024)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 1024 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.addInitScript((key) => {
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 1,
            initializedDateKey: '2026-12-28',
            lastTornDateKey: null,
            tornDateKeys: [],
            savedDateKeys: [],
            notes: {},
            soundEnabled: true,
          }),
        );
      }, STORAGE_KEY);
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      await page.screenshot({ path: resolve(OUT_DIR, '06-untorn-stack.png'), fullPage: true });
      await ctx.close();
    }

    // 7. Turkish Font Glyph (incl. ÂÎÛâîû!) + Maria Moon Phase Visual Audit Sheet
    {
      const ctx = await browser.newContext({ viewport: { width: 1040, height: 680 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      await page.setContent(`
        <!doctype html>
        <html lang="tr">
        <head>
          <meta charset="UTF-8" />
          <style>
            @font-face {
              font-family: 'ExcalifontOnly';
              src: url('${BASE_URL}/fonts/Excalifont-Regular.woff2') format('woff2');
              font-weight: 400;
            }
            @font-face {
              font-family: 'ExcalifontWithFallback';
              src: url('${BASE_URL}/fonts/Excalifont-Regular.woff2') format('woff2');
              font-weight: 400;
            }
            body {
              margin: 0;
              padding: 28px;
              background: #ddd8cc;
              color: #1e1d1a;
              font-family: 'Space Grotesk', sans-serif;
            }
            h2 { margin: 0 0 12px; font-size: 15px; letter-spacing: 0.08em; color: #931d19; text-transform: uppercase; }
            .row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
            .card { background: #d4cec0; border: 1px solid rgba(30,29,26,0.22); border-radius: 4px; padding: 12px; text-align: center; }
            .card strong { display: block; margin-top: 6px; font-size: 12px; }
            .glyph-box { padding: 14px; border: 1px dashed rgba(30,29,26,0.34); margin-bottom: 12px; background: #e6e1d5; }
            .label { font-size: 11px; color: #575249; margin-bottom: 4px; font-family: sans-serif; }
            .sample { font-size: 22px; line-height: 1.45; }
          </style>
        </head>
        <body>
          <h2>Ay Evreleri Görsel Doğrulama — Hizalı Maria Katmanı (Kuzey Yarım Küre / İzmir)</h2>
          <div class="row" id="moons"></div>
          <h2>Türkçe Karakter ve Şapkalı Harf Doğrulama (Ç Ğ I İ Ö Ş Ü ç ğ ı i ö ş ü Â Î Û â î û)</h2>
          <div class="glyph-box">
            <div class="label">Excalifont (tek başına — eksik glif kontrolü)</div>
            <div class="sample" style="font-family: 'ExcalifontOnly', monospace; color: #454540;">
              ÇĞIİÖŞÜ çğıiöşü ÂÎÛ âîû — Hâlâ rüzgâr esiyor; Hünkar Beğendi, Yiğit, Ece!
            </div>
          </div>
          <div class="glyph-box">
            <div class="label">Excalifont + yerel yedek zinciri (Patrick Hand)</div>
            <div class="sample" style="font-family: 'ExcalifontWithFallback', 'Patrick Hand', cursive; color: #454540;">
              ÇĞIİÖŞÜ çğıiöşü ÂÎÛ âîû — Hâlâ rüzgâr esiyor; Hünkar Beğendi, Yiğit, Ece!
            </div>
          </div>
          <script>
            const phases = [
              ['Yeni Ay', 0],
              ['Büyüyen Hilal', 45],
              ['İlk Dördün (Yarım Ay)', 90],
              ['Büyüyen Şişkin Ay', 135],
              ['Dolunay', 180],
              ['Küçülen Şişkin Ay', 225],
              ['Son Dördün (Yarım Ay)', 270],
              ['Küçülen Hilal', 315],
            ];
            const maria = '<ellipse cx="30" cy="30" rx="9.5" ry="8" transform="rotate(-18 30 30)"/><ellipse cx="47" cy="27" rx="7" ry="5.5" transform="rotate(12 47 27)"/><ellipse cx="56" cy="40" rx="8" ry="10" transform="rotate(10 56 40)"/><ellipse cx="35" cy="52" rx="6.5" ry="4.5" transform="rotate(-8 35 52)"/><ellipse cx="51" cy="56" rx="5" ry="4"/>';
            function path(deg, r = 40) {
              if (deg <= 2 || deg >= 358) return '';
              if (deg >= 178 && deg <= 182) return 'M '+r+' 0 A '+r+' '+r+' 0 1 1 '+r+' '+(2*r)+' A '+r+' '+r+' 0 1 1 '+r+' 0 Z';
              const rad = deg * Math.PI / 180;
              const rx = (Math.abs(Math.cos(rad)) * r).toFixed(2);
              const wax = deg < 180;
              const out = wax ? 1 : 0;
              const term = wax ? (deg < 90 ? 0 : 1) : (deg < 270 ? 0 : 1);
              return 'M '+r+' 0 A '+r+' '+r+' 0 0 '+out+' '+r+' '+(2*r)+' A '+rx+' '+r+' 0 0 '+term+' '+r+' 0 Z';
            }
            const grid = document.getElementById('moons');
            for (const [label, deg] of phases) {
              const p = path(deg);
              const id = 'm' + deg;
              grid.innerHTML += '<div class="card"><svg width="78" height="78" viewBox="0 0 88 88"><defs><clipPath id="'+id+'-c"><circle cx="44" cy="44" r="40"/></clipPath>'+(p?'<clipPath id="'+id+'-l"><path d="'+p+'" transform="translate(4,4)"/></clipPath>':'')+'<filter id="'+id+'-b"><feGaussianBlur stdDeviation="0.9"/></filter></defs><circle cx="44" cy="44" r="40" fill="#23221f"/><g clip-path="url(#'+id+'-c)"><g filter="url(#'+id+'-b)" opacity="0.2" fill="#4e4a42">'+maria+'</g>'+(p?'<path d="'+p+'" transform="translate(4,4)" fill="#ece4cf"/><g clip-path="url(#'+id+'-l)" filter="url(#'+id+'-b)" opacity="0.14" fill="#7d725b">'+maria+'</g><path d="'+p+'" transform="translate(4,4)" fill="none" stroke="rgba(30,29,26,0.16)" stroke-width="1.2"/>':'')+'</g><circle cx="44" cy="44" r="40" fill="none" stroke="rgba(30,29,26,0.78)" stroke-width="1.25"/></svg><strong>'+label+' ('+deg+'°)</strong></div>';
            }
          </script>
        </body>
        </html>
      `);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.screenshot({ path: resolve(OUT_DIR, '07-moon-phases-audit.png'), fullPage: true });
      await ctx.close();
    }

    console.log('Screenshots captured to:', OUT_DIR);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
