const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const pages = ['index','backend-development','frontend-development','web-app-development','ai-automation','ai-agent-development','workflow-automation','custom-ai-development'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  for (const pg of pages) {
    await p.goto('http://localhost:3703' + (pg==='index'?'/services':'/services/'+pg), { waitUntil: 'load', timeout: 180000 });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const f = document.querySelector('main [role=tab]').closest('[class*=frame]').getBoundingClientRect(); const h1 = document.querySelector('h1'); const hr = h1.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(h1).lineHeight); return { top: Math.round(f.top), bottom: Math.round(f.bottom), h1lines: Math.round(hr.height / lh), h1words: h1.innerText.split(/\s+/).length, h1: h1.innerText.replace(/\n/g,' / ') }; });
    console.log(pg, JSON.stringify(r));
  }
  await b.close();
})();
