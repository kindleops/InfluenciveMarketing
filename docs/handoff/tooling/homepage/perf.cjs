// Long tasks at 4x CPU while scrolling the whole page, production build.
const { chromium } = require('playwright');
const BASE = process.argv[2]; const reduced = process.argv[3] === 'rm';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto(BASE + '/preview/home', { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(8000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await p.evaluate((s) => scrollBy(0, s), 700); await p.waitForTimeout(2500); }
  const lt = await p.evaluate(() => window.__lt);
  const tbt = lt.reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  const max = Math.max(0, ...lt.map(([, d]) => d)); const over150 = lt.filter(([, d]) => d > 150).length;
  const loadTbt = lt.filter(([t]) => t < 8000).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  console.log(JSON.stringify({ base: BASE, reduced, tasks: lt.length, max, over150, tbtWhole: tbt, tbtFirst8s: loadTbt, top: lt.map(([, d]) => d).sort((a, b) => b - a).slice(0, 6) }));
  await b.close();
})();
