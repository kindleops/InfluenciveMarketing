const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const pages = ['index','backend-development','frontend-development','web-app-development','ai-automation','ai-agent-development','workflow-automation','custom-ai-development'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const pg of pages) {
    const path = pg === 'index' ? '/services' : '/services/' + pg;
    for (const mode of ['nojs','rm']) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: mode !== 'nojs', reducedMotion: mode === 'rm' ? 'reduce' : 'no-preference' });
      const p = await ctx.newPage();
      await p.goto('http://localhost:3703' + path, { waitUntil: 'load', timeout: 180000 });
      await p.waitForTimeout(mode === 'rm' ? 8000 : 500);
      await p.screenshot({ path: `frames/first-${pg}-${mode}.png` });
      await ctx.close();
    }
  }
  await b.close();
})();
