const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const pages = ['/build','/automate','/grow','/capabilities','/managed-services','/approach','/about','/work','/automations','/architect','/intelligence','/start'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await p.addInitScript(() => sessionStorage.setItem('intro-seen', '1'));
  for (const path of pages) {
    await p.goto('http://localhost:3707' + path); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const out = [];
      const colored = (c) => { const m = c.match(/rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)/); if (!m) return false; const [r,g,b] = m.slice(1).map(Number); return Math.max(r,g,b) - Math.min(r,g,b) > 30; };
      for (const el of document.querySelectorAll('main *')) {
        const s = getComputedStyle(el);
        if (s.textShadow !== 'none' && colored(s.textShadow)) out.push('text-shadow ' + el.className);
        if (s.boxShadow !== 'none') for (const part of s.boxShadow.split(/,(?![^(]*\))/)) { const blur = part.match(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/); if (blur && +blur[3] >= 16 && colored(part) && !part.includes('inset')) out.push('glow ' + String(el.className).slice(0,40) + ' ' + part.trim().slice(0,60)); }
        if (/blur\(/.test(s.filter) ) out.push('filter ' + String(el.className).slice(0,40));
        if (/gradient/.test(s.backgroundImage) && !/repeating/.test(s.backgroundImage)) out.push('gradient ' + String(el.className).slice(0,40) + ' ' + s.backgroundImage.slice(0,70));
      }
      return [...new Set(out)].slice(0, 6);
    });
    console.log(path, r.length ? r.join(' | ') : 'clean');
  }
  await b.close();
})();
