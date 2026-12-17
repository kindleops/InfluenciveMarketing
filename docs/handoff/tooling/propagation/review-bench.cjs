const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [W,H,mob] of [[1440,900,false],[390,844,true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage();
    await p.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(5000);
    await p.screenshot({ path: `shots/home-${W}-s01.png` });
    const y = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find(h => /Watch the work move/i.test(h.innerText)); return h ? h.getBoundingClientRect().top + scrollY - 80 : 0; });
    await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(6000);
    await p.screenshot({ path: `shots/home-${W}-watch-a.png` });
    await p.waitForTimeout(5000);
    await p.screenshot({ path: `shots/home-${W}-watch-b.png` });
    if (W===1440) { await p.evaluate(y => scrollTo(0, y+700), y); await p.waitForTimeout(3000); await p.screenshot({ path: `shots/home-${W}-watch-c.png` }); }
    await p.goto('http://localhost:3000/services/seo', { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(6000);
    await p.screenshot({ path: `shots/seo-${W}-s01.png` });
    const SH = await p.evaluate(() => document.documentElement.scrollHeight);
    console.log('seo', W, (SH/H).toFixed(2));
    await p.evaluate(() => scrollTo(0, innerHeight*2)); await p.waitForTimeout(2500); await p.screenshot({ path: `shots/seo-${W}-s03.png` });
    await ctx.close();
  }
  await b.close();
})();
