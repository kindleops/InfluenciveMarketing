const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const pages = (process.env.PAGES || 'index,backend-development,frontend-development,web-app-development,ai-automation,ai-agent-development,workflow-automation,custom-ai-development').split(',');
const widths = (process.env.WIDTHS || '320,375,390,430').split(',').map(Number);
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const pg of pages) for (const W of widths) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const path = pg === 'index' ? '/services' : '/services/' + pg;
    await p.goto('http://localhost:3703' + path, { waitUntil: 'networkidle', timeout: 180000 });
    const tabs = p.locator('main [role=tab]'); const res = [];
    const n = Math.min(3, await tabs.count());
    for (let i = 0; i < n; i++) {
      await tabs.nth(i).click(); await p.waitForTimeout(9000);
      // pause to freeze
      const fr = await p.evaluate(() => { const f = document.querySelector('main [role=tab]').closest('[class*=frame]'); f.scrollIntoView({block:'start'}); window.scrollBy(0,-10); return 1; });
      await p.waitForTimeout(400);
      if (W === 390 || W === 320) { const el = p.locator('main [role=tab]').first().locator('xpath=ancestor::*[contains(@class,"frame")][1]'); await el.screenshot({ path: `frames/act-${pg}-${W}-${i}.png` }).catch(()=>{}); }
      res.push(await p.evaluate(() => { const f = document.querySelector('main [role=tab]').closest('[class*=frame]'); const fr = f.getBoundingClientRect(); const leaves = [...f.querySelectorAll('*')].filter(e => !e.children.length && e.innerText && e.innerText.trim()); const vis = e => { const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && +cs.opacity > 0.05; }; const cut = leaves.filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && vis(e) && r.bottom > fr.bottom - 1 && r.top < fr.bottom; }).map(e => e.innerText.trim().slice(0, 25)); const below = leaves.filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && vis(e) && r.top >= fr.bottom; }).map(e => e.innerText.trim().slice(0,20)); const hcut = leaves.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && vis(e) && (r.right > fr.right + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible'); }).map(e => e.innerText.trim().slice(0,20)); return `h=${Math.round(fr.height)} cut=[${cut.slice(0,3).join('|')}] below=${below.length}[${below.slice(0,2).join('|')}] hcut=[${hcut.slice(0,3).join('|')}]`; }));
    }
    console.log(W, pg, res.join(' ;; '));
    await ctx.close();
  }
  await b.close();
})();
