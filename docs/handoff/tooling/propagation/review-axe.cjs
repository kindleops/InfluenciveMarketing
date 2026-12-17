const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const fs = require('fs'); const axe = fs.readFileSync('/home/user/InfluenciveMarketing/node_modules/axe-core/axe.min.js', 'utf8');
const pages = ['','/backend-development','/frontend-development','/web-app-development','/ai-automation','/ai-agent-development','/workflow-automation','/custom-ai-development'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const W of [1440, 390]) for (const pp of pages) {
    const path = '/services' + pp;
    const ctx = await b.newContext({ viewport: { width: W, height: W<800?844:900 }, isMobile: W<800, hasTouch: W<800 });
    const p = await ctx.newPage();
    await p.goto('http://localhost:3703' + path, { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(28000);
    let H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 400) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120); }
    await p.waitForTimeout(1500);
    await p.addScriptTag({ content: axe });
    const r = await p.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'] }); return r.violations.map(v => `${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes.slice(0,3).map(n => n.target.join(' ') + ' ' + (n.any[0]?.message||'').slice(0,90)).join(' || ')}`); });
    console.log('==', W, path); console.log(r.join('\n') || 'none');
    // tap targets
    if (W === 390) { const t = await p.evaluate(() => [...document.querySelectorAll('main button, main [role=tab], main input, main a')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44) && e.tagName !== 'A'; }).map(e => { const r = e.getBoundingClientRect(); return (e.getAttribute('aria-label')||e.innerText||e.type||'').trim().slice(0,18) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); })); console.log('small taps:', t.slice(0,12).join(' | ')); }
    await ctx.close();
  }
  await b.close();
})();
