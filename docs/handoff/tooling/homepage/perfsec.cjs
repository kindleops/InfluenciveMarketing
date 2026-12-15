const { chromium } = require('playwright');
const BASE = process.argv[2];
const SECS = ['runs-title','build-title','teams-title','flow-title','int-title','flows-title','eng-title','product-title','prod-title','six-title'];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true }); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto(BASE + '/preview/home', { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(6000);
  const out = {};
  out.hero = await p.evaluate(() => { const v = window.__lt.reduce((a, [, d]) => a + Math.max(0, d - 50), 0); window.__lt = []; return Math.round(v); });
  for (const id of SECS) {
    await p.evaluate((id) => { const el = document.getElementById(id); el && scrollTo(0, el.getBoundingClientRect().top + scrollY - 100); }, id);
    await p.waitForTimeout(8000);
    out[id.replace('-title','')] = await p.evaluate(() => { const l = window.__lt; const v = l.reduce((a, [, d]) => a + Math.max(0, d - 50), 0); const m = Math.max(0, ...l.map(([, d]) => d)); window.__lt = []; return Math.round(v) + '/' + Math.round(m); });
  }
  console.log(BASE.slice(-4), JSON.stringify(out));
  await b.close();
})();
