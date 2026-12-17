const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const pg = process.argv[2] || 'index'; const W = +(process.argv[3]||1440);
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: W, height: W<800?844:900 }, isMobile: W<800, hasTouch: W<800 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:3703' + (pg==='index'?'/services':'/services/'+pg), { waitUntil: 'load', timeout: 180000 });
  const bad = {};
  for (let t = 0; t < 70; t++) {
    const r = await p.evaluate(() => {
      const parse = c => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0,0,0,1]; };
      const lum = ([r,g,b]) => { const f = v => { v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
      const f = document.querySelector('main [role=tab]').closest('[class*=frame]');
      const out = [];
      for (const e of f.querySelectorAll('*')) {
        if ([...e.childNodes].every(n => n.nodeType !== 3 || !n.textContent.trim())) continue;
        const rr = e.getBoundingClientRect(); if (!rr.width) continue;
        const cs = getComputedStyle(e); if (cs.visibility==='hidden') continue;
        let op = 1, x = e; while (x && x !== document.body) { op *= +getComputedStyle(x).opacity; x = x.parentElement; }
        if (op < 0.15) continue;
        let fg = parse(cs.color); const fa = (fg[3] ?? 1) * op;
        let bg = null; x = e; while (x) { const c = parse(getComputedStyle(x).backgroundColor); if ((c[3] ?? 1) > 0.5 && getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)') { bg = c; break; } x = x.parentElement; }
        if (!bg) bg = [255,255,255];
        const mix = [0,1,2].map(i => fg[i]*fa + bg[i]*(1-fa));
        const L1 = lum(mix), L2 = lum(bg); const cr = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
        if (cr < 4.5) out.push([e.innerText.trim().slice(0,40), cr.toFixed(2), cs.fontSize]);
      }
      return out;
    });
    for (const [t2, cr, fs] of r) { if (!bad[t2] || +cr < +bad[t2][0]) bad[t2] = [cr, fs]; }
    await p.waitForTimeout(350);
  }
  console.log(pg, W, JSON.stringify(Object.entries(bad).slice(0,30)));
  await b.close();
})();
