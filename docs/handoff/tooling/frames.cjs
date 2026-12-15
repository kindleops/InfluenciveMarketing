// Viewport frames down a long page: node frames.cjs <base> <route> <outDir> <slug>
const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const [, , BASE, route, OUT, slug] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const view of ['desktop', 'mobile']) {
    const desk = view === 'desktop';
    const ctx = await b.newContext({ viewport: desk ? { width: 1440, height: 900 } : { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: !desk, hasTouch: !desk });
    const p = await ctx.newPage();
    await p.goto(BASE + route, { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    const step = desk ? 860 : 800; let i = 0;
    for (let y = 0; y < H; y += step, i++) {
      await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
      await p.screenshot({ path: `${OUT}/${slug}__${view}.s${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 78 });
    }
    console.log(view, i, 'frames', H); await ctx.close();
  }
  await b.close();
})();
