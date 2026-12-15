const { chromium } = require('playwright');
const O = process.env.OUT || 'verify-out';
require('fs').mkdirSync(O, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const w of [1280, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('' + (process.env.BASE || 'http://localhost:3602') + '/preview/home', { waitUntil: 'networkidle' });
    await p.evaluate(() => { const el = document.getElementById('runs-title'); scrollTo(0, el.getBoundingClientRect().top + scrollY + 200); });
    await p.waitForTimeout(9000); await p.screenshot({ path: `${O}/runs-${w}.png` });
    // truncation check in runs map: elements with ellipsis that overflow
    const trunc = await p.evaluate(() => [...document.querySelectorAll('#runs *')].filter(e => e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis' && e.offsetParent).map(e => e.textContent.trim()).slice(0, 12));
    await p.evaluate(() => { const a = document.querySelectorAll('section[aria-labelledby="eng-title"] article')[1]; scrollTo(0, a.getBoundingClientRect().top + scrollY - 30); });
    await p.waitForTimeout(9000); await p.screenshot({ path: `${O}/be-${w}.png` });
    const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(w, 'overflow', ow, 'truncated', JSON.stringify(trunc), 'errors', errs.slice(0, 3));
    await p.close();
  }
  await b.close();
})();
