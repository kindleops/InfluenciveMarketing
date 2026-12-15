// Phase II experiential audit: captures every route at desktop and mobile, with lab metrics and
// measured "generic pattern" indicators. Usage: node capture.cjs <routes.json> <outDir> [concurrency]
const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const [, , routesFile, OUT, CONC = '3'] = process.argv;
const BASE = process.env.BASE || 'http://localhost:3500';
const routes = JSON.parse(fs.readFileSync(routesFile, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const slug = (r) => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '_')).slice(0, 120);
const BUZZ = ['seamless', 'unlock', 'elevate', 'empower', 'revolutioniz', 'cutting-edge', 'leverage', 'robust', 'next-generation', 'next-gen', 'game-chang', 'supercharg', 'synergy', 'world-class', 'effortless', 'streamline', 'harness', 'unparalleled', 'state-of-the-art', 'best-in-class', 'transformative', 'reimagin', 'future-proof', 'turnkey', 'holistic'];

const MEASURE = (BUZZ) => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const all = [...document.querySelectorAll('body *')].filter(vis);
  let cards = 0, glass = 0, radial = 0, linear = 0, pills = 0, shadows = 0, dots = 0, eyebrows = 0, bordered = 0, bigRadius = 0;
  const fonts = new Set(), sizes = new Set();
  for (const el of all) {
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none';
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none';
    const shadow = cs.boxShadow !== 'none';
    if (shadow) shadows++;
    if (hasBorder) bordered++;
    if (rad >= 12) bigRadius++;
    if (rad >= 10 && (hasBorder || shadow) && bg && r.width * r.height > 6000) cards++;
    if ((cs.backdropFilter && cs.backdropFilter !== 'none') || (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== 'none')) glass++;
    if (cs.backgroundImage.includes('radial-gradient')) radial++;
    if (cs.backgroundImage.includes('linear-gradient')) linear++;
    const txt = (el.childElementCount === 0 ? el.textContent : '').trim();
    if (txt && r.height < 40 && r.height > 12 && (rad >= r.height / 2 - 1) && (hasBorder || bg) && txt.length < 40) pills++;
    if (!txt && r.width <= 12 && r.height <= 12 && r.width >= 4 && rad >= r.width / 2 - 0.5 && bg) dots++;
    if (txt && txt.length < 48) {
      const fs_ = parseFloat(cs.fontSize); const ls = parseFloat(cs.letterSpacing) || 0;
      if (fs_ <= 14 && (cs.textTransform === 'uppercase' || ls / fs_ > 0.06)) {
        const next = el.nextElementSibling || el.parentElement?.nextElementSibling;
        if (next && /^H[1-3]$/.test(next.tagName) || el.parentElement && /^(HEADER|HGROUP)$/.test(el.parentElement.tagName)) eyebrows++;
      }
    }
    if (el.childElementCount === 0 && (el.textContent || '').trim()) { fonts.add(cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim()); sizes.add(Math.round(parseFloat(cs.fontSize))); }
  }
  const text = (document.querySelector('main') || document.body).innerText.toLowerCase();
  const buzz = {}; for (const b of BUZZ) { const n = text.split(b).length - 1; if (n) buzz[b] = n; }
  const h1 = [...document.querySelectorAll('h1')].map((h) => h.innerText.trim().replace(/\s+/g, ' ')).slice(0, 2);
  const headings = [...document.querySelectorAll('h2')].map((h) => h.innerText.trim().replace(/\s+/g, ' ').slice(0, 90)).slice(0, 14);
  return { cards, glass, radial, linear, pills, shadows, dots, eyebrows, bordered, bigRadius, fonts: [...fonts].slice(0, 12), fontSizes: sizes.size, buzz, words: text.split(/\s+/).length, h1, headings, sections: document.querySelectorAll('main section, main > div > section').length, height: document.documentElement.scrollHeight };
};

async function slowScroll(page) {
  await page.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += Math.round(innerHeight * 0.8)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); } scrollTo(0, 0); });
  await page.waitForTimeout(400);
}

async function one(browser, item, view, deep, storage) {
  const desk = view === 'desktop';
  const ctx = await browser.newContext({ viewport: desk ? { width: 1440, height: 900 } : { width: 390, height: 844 }, deviceScaleFactor: desk ? 1 : 2, isMobile: !desk, hasTouch: !desk, storageState: storage || undefined, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  });
  let status = 0, finalUrl = '';
  try {
    const resp = await page.goto(BASE + item.route, { waitUntil: 'load', timeout: 45000 });
    status = resp ? resp.status() : 0; finalUrl = page.url().replace(BASE, '');
    await page.waitForTimeout(1800);
  } catch (e) { errors.push('goto: ' + e.message.slice(0, 160)); }
  const name = slug(item.route) + '__' + view;
  const rec = { route: item.route, view, status, finalUrl, errors };
  try {
    const perf = await page.evaluate(() => {
      const res = performance.getEntriesByType('resource');
      const js = res.filter((r) => r.initiatorType === 'script' || /\.js(\?|$)/.test(r.name)).reduce((a, r) => a + (r.encodedBodySize || r.transferSize || 0), 0);
      const img = res.filter((r) => r.initiatorType === 'img' || /\.(png|jpe?g|webp|avif|svg|gif)(\?|$)/.test(r.name)).reduce((a, r) => a + (r.encodedBodySize || 0), 0);
      const vid = res.filter((r) => /\.(mp4|webm)(\?|$)/.test(r.name)).reduce((a, r) => a + (r.encodedBodySize || 0), 0);
      return { lcp: Math.round(window.__lcp || 0), cls: +(window.__cls || 0).toFixed(3), jsKB: Math.round(js / 1024), imgKB: Math.round(img / 1024), videoKB: Math.round(vid / 1024), requests: res.length, overflow: document.documentElement.scrollWidth - innerWidth, title: document.title };
    });
    Object.assign(rec, perf);
    await page.screenshot({ path: path.join(OUT, name + '.top.jpg'), type: 'jpeg', quality: 82 });
    if (deep) {
      await slowScroll(page);
      Object.assign(rec, { measure: await page.evaluate(MEASURE, BUZZ) });
      await page.screenshot({ path: path.join(OUT, name + '.full.jpg'), type: 'jpeg', quality: 70, fullPage: true });
    } else {
      Object.assign(rec, { measure: await page.evaluate(MEASURE, BUZZ) });
    }
  } catch (e) { errors.push('capture: ' + e.message.slice(0, 160)); }
  await ctx.close();
  return rec;
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : undefined);
  const staff = fs.existsSync(path.join(OUT, '..', 'staff-state.json')) ? path.join(OUT, '..', 'staff-state.json') : null;
  const results = []; let i = 0;
  const work = async () => {
    while (i < routes.length) {
      const item = routes[i++];
      const storage = item.auth === 'staff' ? staff : null;
      for (const view of ['desktop', 'mobile']) {
        const r = await one(browser, item, view, item.tier === 'deep', storage);
        r.family = item.family; r.tier = item.tier;
        results.push(r);
        process.stdout.write(`${r.status} ${view[0]} ${item.route}\n`);
      }
    }
  };
  await Promise.all(Array.from({ length: +CONC }, work));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
  await browser.close();
})();
