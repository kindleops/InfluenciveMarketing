// Records founder-review videos of the homepage revision from the production build.
// node record.cjs [only-name]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:3602';
const OUT = process.env.OUT;
fs.mkdirSync(OUT, { recursive: true });
const D = { width: 1440, height: 900 };
const M = { width: 390, height: 844 };
const sec = (l) => `section[aria-labelledby="${l}"]`;
const wait = (p, ms) => p.waitForTimeout(ms);

async function into(p, sel, offset = 80) {
  await p.evaluate(([s, o]) => {
    const el = document.querySelector(s);
    if (!el) throw new Error('missing ' + s);
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - o, behavior: 'instant' });
  }, [sel, offset]);
}
async function smoothScroll(p, total, dwell, step) {
  for (let y = 0; y < total; y += step) {
    await p.evaluate((s) => window.scrollBy({ top: s, behavior: 'smooth' }), step);
    await wait(p, dwell);
  }
}
async function clickRadio(p, scope, k) {
  const r = p.locator(`${scope} [role="radio"]`).nth(k);
  if (await r.count()) { await r.click(); return true; }
  return false;
}

const JOBS = {
  // Full-page walkthroughs
  'home-desktop-full': { vp: D, url: '/preview/home', run: async (p) => { await wait(p, 6000); const H = await p.evaluate(() => document.documentElement.scrollHeight); await smoothScroll(p, H, 3200, 700); } },
  'home-mobile-full': { vp: M, mobile: true, url: '/preview/home', run: async (p) => { await wait(p, 5000); const H = await p.evaluate(() => document.documentElement.scrollHeight); await smoothScroll(p, H, 2600, 640); } },
  'before-live-home-desktop': { vp: D, url: '/', run: async (p) => { await wait(p, 4000); const H = await p.evaluate(() => document.documentElement.scrollHeight); await smoothScroll(p, H, 2200, 800); } },
  'before-stage3-home-desktop': { vp: D, url: '/preview/home-stage3', run: async (p) => { await wait(p, 4000); const H = await p.evaluate(() => document.documentElement.scrollHeight); await smoothScroll(p, H, 2200, 800); } },
  // Heroes
  'hero-a': { vp: D, url: '/preview/home', run: async (p) => { await wait(p, 22000); } },
  'hero-b': { vp: D, url: '/preview/home/hero/b', run: async (p) => { await wait(p, 26000); } },
  'hero-c': { vp: D, url: '/preview/home/hero/c', run: async (p) => { await wait(p, 22000); } },
  'hero-a-mobile': { vp: M, mobile: true, url: '/preview/home', run: async (p) => { await wait(p, 16000); } },
  'hero-c-mobile': { vp: M, mobile: true, url: '/preview/home/hero/c', run: async (p) => { await wait(p, 16000); } },
  // Demos (play, then interact)
  'demo-illustrative-runs': { vp: D, url: '/preview/home', run: async (p) => {
    await into(p, '#runs', 40); await wait(p, 26000);
    await clickRadio(p, '#runs', 2); await wait(p, 8000);
    const stage = p.locator('#runs button:has-text("Approv")').first(); if (await stage.count()) { await stage.click(); await wait(p, 3000); }
    const ex = p.locator('#runs button[aria-label*="xpand" i], #runs button:has-text("Expand")').first(); if (await ex.count()) { await ex.click(); await wait(p, 6000); await p.keyboard.press('ArrowRight'); await wait(p, 1500); await p.keyboard.press('ArrowRight'); await wait(p, 1500); await p.keyboard.press('Escape'); await wait(p, 1500); }
  } },
  'demo-pillars': { vp: D, url: '/preview/home', run: async (p) => { await into(p, '#build', 40); await wait(p, 30000); } },
  'demo-teams': { vp: D, url: '/preview/home', run: async (p) => { await into(p, sec('teams-title'), 40); await wait(p, 5000); const tabs = p.locator(`${sec('teams-title')} [role="tab"]`); const n = await tabs.count(); for (let k = 1; k < Math.min(n, 6); k++) { await tabs.nth(k).click(); await wait(p, 4500); } } },
  'demo-route-fork': { vp: D, url: '/preview/home', run: async (p) => { await into(p, sec('flow-title'), 40); await wait(p, 14000); for (const k of [1, 2, 3]) { await clickRadio(p, sec('flow-title'), k); await wait(p, 9000); } } },
  'demo-integrations': { vp: D, url: '/preview/home', run: async (p) => { await into(p, sec('int-title'), 40); await wait(p, 30000); } },
  'demo-flows-in-motion': { vp: D, url: '/preview/home', run: async (p) => { await into(p, '#flows', 20); await wait(p, 30000); await clickRadio(p, '#flows', 2); await wait(p, 14000); } },
  'demo-front-end': { vp: D, url: '/preview/home', run: async (p) => { await into(p, `${sec('eng-title')} article`, 30); await wait(p, 36000); const ob = p.locator(`${sec('eng-title')} article >> nth=0`).locator('button:has-text("Obsidian"), [role="radio"]:has-text("Obsidian")').first(); if (await ob.count()) { await ob.click(); await wait(p, 4000); } } },
  'demo-back-end': { vp: D, url: '/preview/home', run: async (p) => { await p.evaluate(() => { const a = document.querySelectorAll('section[aria-labelledby="eng-title"] article')[1]; scrollTo(0, a.getBoundingClientRect().top + scrollY - 30); }); await wait(p, 42000); } },
  'demo-pipeline': { vp: D, url: '/preview/home', run: async (p) => { await p.evaluate(() => { const a = [...document.querySelectorAll('section[aria-labelledby="eng-title"] p')].find((x) => x.textContent.trim() === 'Every change'); scrollTo(0, a.getBoundingClientRect().top + scrollY - 200); }); await wait(p, 28000); } },
  'demo-product-transformation': { vp: D, url: '/preview/home', run: async (p) => {
    await into(p, sec('product-title'), 20); await wait(p, 22000);
    const sl = p.locator(`${sec('product-title')} [role="slider"]`).first();
    if (await sl.count()) { await sl.focus(); await p.keyboard.press('Home'); await wait(p, 1500); for (let k = 0; k < 10; k++) { await p.keyboard.press('PageUp'); await wait(p, 500); } await p.keyboard.press('End'); await wait(p, 2500); }
  } },
  'demo-tuesday': { vp: D, url: '/preview/home', run: async (p) => { await into(p, sec('prod-title'), 20); await wait(p, 38000); } },
  'demo-safeguards': { vp: D, url: '/preview/home', run: async (p) => { await into(p, sec('six-title'), 20); await wait(p, 14000); await p.evaluate(() => scrollBy(0, 700)); await wait(p, 12000); await p.evaluate(() => scrollBy(0, 700)); await wait(p, 12000); } },
  // Mobile demo samples
  'demo-runs-mobile': { vp: M, mobile: true, url: '/preview/home', run: async (p) => { await into(p, '#runs', 10); await wait(p, 24000); } },
  'demo-transformation-mobile': { vp: M, mobile: true, url: '/preview/home', run: async (p) => { await into(p, sec('product-title'), 10); await wait(p, 22000); } },
  // Reduced motion (stills, step through)
  'reduced-motion-home': { vp: D, reduced: true, url: '/preview/home', run: async (p) => { await wait(p, 3000); const H = await p.evaluate(() => document.documentElement.scrollHeight); await smoothScroll(p, H, 1800, 800); } },
};

(async () => {
  const only = process.argv[2];
  const b = await chromium.launch();
  for (const [name, j] of Object.entries(JOBS)) {
    if (only && !name.startsWith(only)) continue;
    const ctx = await b.newContext({ viewport: j.vp, isMobile: !!j.mobile, hasTouch: !!j.mobile, reducedMotion: j.reduced ? 'reduce' : 'no-preference', recordVideo: { dir: OUT, size: j.vp.width > 800 ? { width: 1440, height: 900 } : { width: 390, height: 844 } } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    const t0 = Date.now();
    try {
      await p.goto(BASE + j.url, { waitUntil: 'networkidle', timeout: 120000 });
      await j.run(p);
    } catch (e) { errs.push('RUN: ' + e.message.split('\n')[0]); }
    const v = p.video();
    await ctx.close();
    const f = await v.path();
    fs.renameSync(f, path.join(OUT, name + '.webm'));
    console.log(name, ((Date.now() - t0) / 1000).toFixed(0) + 's', errs.length ? errs.join(' | ') : 'ok');
  }
  await b.close();
})();
