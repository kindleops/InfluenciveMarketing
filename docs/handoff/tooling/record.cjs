// Records flagship experiences in a real browser (desktop 1440x900 and mobile 390x844), scrolling at
// reading pace and operating each demonstration's own controls. Usage: node record.cjs <list.json> <outDir>
const { chromium, devices } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [, , listFile, OUT] = process.argv;
const BASE = process.env.BASE || 'http://localhost:3500';
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });

async function tour(page, item, mobile) {
  await page.goto(BASE + item.route, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(2200); // the opening moment, untouched
  if (item.menu) { // navigation recordings
    const btn = mobile ? page.getByRole('button', { name: /menu/i }).first() : page.locator('header nav button, header nav [aria-haspopup]').first();
    if (await btn.count()) { await btn.click().catch(() => {}); await page.waitForTimeout(1600); }
    const items = page.locator('header nav a, [role="dialog"] a').filter({ hasText: /\w/ });
    const n = Math.min(await items.count(), 4);
    for (let i = 0; i < n; i++) { await items.nth(i).hover().catch(() => {}); await page.waitForTimeout(500); }
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(600);
  }
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = mobile ? 360 : 520;
  const demos = await page.locator('[data-demo]').count();
  let demoDone = 0;
  for (let y = 0; y < H; y += step) {
    await page.mouse.wheel(0, step); await page.waitForTimeout(mobile ? 380 : 450);
    // When a demonstration is in view, use it: its buttons and tabs, slowly.
    if (demoDone < demos) {
      const d = page.locator('[data-demo]').nth(demoDone);
      const box = await d.boundingBox().catch(() => null);
      const vh = mobile ? 844 : 900;
      if (box && box.y < vh * 0.35 && box.y + box.height > vh * 0.3) {
        await page.waitForTimeout(2600); // let it play
        const ctrls = d.locator('button:visible, [role="tab"]:visible');
        const n = Math.min(await ctrls.count(), item.clicks ?? 6);
        for (let i = 0; i < n; i++) {
          const c = ctrls.nth(i);
          const label = ((await c.getAttribute('aria-label')) || (await c.innerText().catch(() => '')) || '').toLowerCase();
          if (/replay|pause|stop|reduce/.test(label)) continue;
          await c.click({ timeout: 2000 }).catch(() => {});
          await page.waitForTimeout(1500);
        }
        demoDone++;
      }
    }
  }
  await page.waitForTimeout(1200);
}

(async () => {
  const browser = await chromium.launch();
  for (const item of list) {
    for (const mobile of item.views || [false, true]) {
      const dir = path.join(OUT, 'raw'); fs.mkdirSync(dir, { recursive: true });
      const opts = mobile ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, recordVideo: { dir, size: { width: 390, height: 844 } } }
                          : { viewport: { width: 1440, height: 900 }, recordVideo: { dir, size: { width: 1440, height: 900 } } };
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      try { await tour(page, item, mobile); } catch (e) { console.log('ERR', item.route, e.message.slice(0, 120)); }
      const v = page.video(); await ctx.close();
      const src = await v.path();
      const name = `${item.name}__${mobile ? 'mobile' : 'desktop'}.mp4`;
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', mobile ? '30' : '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, name)]);
        fs.unlinkSync(src);
      } catch (e) { console.log('ffmpeg', e.message.slice(0, 100)); }
      console.log('rec', name);
    }
  }
  await browser.close();
})();
