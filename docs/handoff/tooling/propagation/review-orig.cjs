const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [W,H,m] of [[1440,900,false],[390,844,true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m });
    const p = await ctx.newPage();
    await p.goto('http://localhost:4000/services', { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(4000);
    await p.screenshot({ path: `shots/orig-index-${W}-s01.png` });
    await p.evaluate(h => scrollTo(0, h), H); await p.waitForTimeout(2000);
    await p.screenshot({ path: `shots/orig-index-${W}-s02.png` });
    console.log(W, ((await p.evaluate(() => document.documentElement.scrollHeight))/H).toFixed(2));
    await ctx.close();
  }
  await b.close();
})();
