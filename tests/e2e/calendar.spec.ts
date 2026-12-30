import { test, expect } from '@playwright/test';

const STORAGE_KEY = 'saatli-maarif:archive:v1';

test.describe('Saatli Maarif Takvimi — End-to-End', () => {
  test('loads front leaf with no console errors, loaded fonts, plain Turkish labels, and Turkish glyphs', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        // Ignore offline/blocked external Diyanet fetch error during isolated test runs
        if (!txt.includes('ezanvakti.emushaf.net')) errors.push(txt);
      }
    });

    await page.addInitScript(() => {
      localStorage.clear();
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Wait for fonts
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
    });
    expect(loadedFonts.some((f) => f.includes('Space Grotesk'))).toBe(true);

    // Verify today's front leaf elements & zero cryptic abbreviations
    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toContain('SAATLİ MAARİF TAKVİMİ');
    expect(bodyText).toContain('Saatli Maarif Takvimi · İzmir');
    expect(bodyText).toContain('Gün Uzunluğu');
    expect(bodyText).toContain('Güneş Doğuşu');
    expect(bodyText).toContain('Güneş Batışı');
    expect(bodyText).toContain('Ay Doğuşu');
    expect(bodyText).toContain('Ay Batışı');
    expect(bodyText).toContain('Aydınlanma');
    expect(bodyText).toContain('Kız İsmi Önerisi');
    expect(bodyText).toContain('Erkek İsmi Önerisi');
    expect(bodyText).not.toContain('Diyanet · İzmir');
    expect(bodyText).not.toContain('Astronomik Hesap · İzmir');
    expect(bodyText).not.toMatch(/\bEvre\b/);
    expect(bodyText).not.toMatch(/D\/B/);

    // Verify real CC0 audio assets are reachable from server
    const tearRes = await page.request.get('/audio/paper-tear.mp3');
    expect(tearRes.ok()).toBe(true);
    const flipRes = await page.request.get('/audio/page-flip.mp3');
    expect(flipRes.ok()).toBe(true);
    const fontRes = await page.request.get('/fonts/Excalifont-Regular.woff2');
    expect(fontRes.ok()).toBe(true);

    expect(errors).toEqual([]);
  });

  test('flips to back leaf, loads Excalifont, and persists graphite pencil note across reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Arka Yüzü Çevir/i }).click();

    await expect(page.getByText('TARİHTE BUGÜN')).toBeVisible();
    await expect(page.getByText('GÜNÜN YEMEĞİ VE BASİT TARİFİ')).toBeVisible();
    await expect(page.getByText('KİTAPLARDAN ALINTI')).toBeVisible();

    const noteArea = page.getByLabel('Kurşun Kalem Notu');
    await noteArea.fill('Çocukluğumdaki gibi akşam dışarı çıkıp aya baktık, ÇĞIİÖŞÜçğıiöşü!');

    // Wait briefly for font load triggered by pencil textarea
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
    });
    expect(loadedFonts.some((f) => f.includes('Excalifont'))).toBe(true);

    await page.reload();
    await page.getByRole('button', { name: /Arka Yüzü Çevir/i }).click();
    await expect(page.getByLabel('Kurşun Kalem Notu')).toHaveValue(
      'Çocukluğumdaki gibi akşam dışarı çıkıp aya baktık, ÇĞIİÖŞÜçğıiöşü!',
    );
  });

  test('handles un-torn backlog, Saklanan Yapraklar Kutusu search, and sound toggle', async ({ page }) => {
    await page.addInitScript((key) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          initializedDateKey: '2026-12-28',
          lastTornDateKey: null,
          tornDateKeys: [],
          savedDateKeys: ['2026-12-29'],
          notes: { '2026-12-29': 'İzmir’de rüzgarlı bir kış akşamı.' },
          soundEnabled: true,
        }),
      );
    }, STORAGE_KEY);

    await page.goto('/');
    await expect(page.getByText(/bekleyen 2 yaprak/i)).toBeVisible();
    await page.getByRole('button', { name: /Bugüne Kadar Kopar ve Sakla/i }).click();
    await expect(page.getByText(/bekleyen/i)).toHaveCount(0);

    // Toggle sound
    const soundBtn = page.getByRole('button', { name: /Ses Açık/i });
    await soundBtn.click();
    await expect(page.getByRole('button', { name: /Sessiz/i })).toBeVisible();

    // Open archive & search Turkish uppercase
    await page.getByRole('button', { name: /Saklanan Yapraklar/i }).click();
    await page.getByPlaceholder(/Yemek, isim, alıntı/i).fill('İZMİR');
    await expect(page.getByText(/29 Aralık 2026/i).first()).toBeVisible();

    // Future date sealed
    const dateInput = page.getByLabel('Geçmiş bir tarihe git');
    const maxVal = await dateInput.getAttribute('max');
    expect(maxVal).toBeTruthy();
  });

  test('renders compact ?mode=widget with optional ?bg=transparent', async ({ page }) => {
    await page.goto('/?mode=widget');
    await expect(page.getByText('SAATLİ MAARİF TAKVİMİ')).toBeVisible();
    await expect(page.getByText(/Sıradaki Vakit/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tam Yaprağı Aç' })).toBeVisible();

    await page.goto('/?mode=widget&bg=transparent');
    const transparentAttr = await page.locator('.widget-root').getAttribute('data-transparent');
    expect(transparentAttr).toBe('true');
  });
});
