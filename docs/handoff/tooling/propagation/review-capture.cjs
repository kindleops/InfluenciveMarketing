const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const OUT = __dirname + '/shots';
// usage: node capture.js name url widths screensMode(all|3|none) wait
const [name, url, widthsArg, mode='all', waitArg='8000'] = process.argv.slice(2);
const widths = widthsArg.split(',');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const w of widths) {
    const W = +w; const phone = W < 800; const vh = phone ? 844 : 900;
    const ctx = await b.newContext({ viewport: { width: W, height: vh }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(+waitArg);
    // scroll through once to trigger in-view animations
    let H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += vh/2) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(250); }
    H = await p.evaluate(() => document.documentElement.scrollHeight);
    const doScreens = mode === 'all' && (W === 1440 || W === 390) || mode === '3';
    if (doScreens) {
      const n = mode === '3' ? 3 : Math.ceil(H / vh);
      for (let i = 0; i < n; i++) {
        await p.evaluate(y => window.scrollTo(0, y), i * vh);
        await p.waitForTimeout(1500);
        await p.screenshot({ path: `${OUT}/${name}-${w}-s${String(i+1).padStart(2,'0')}.png` });
      }
    }
    if (mode !== '3' || true) {
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
      if (mode !== 'none') await p.screenshot({ path: `${OUT}/${name}-${w}-full.png`, fullPage: true });
    }
    const m = await p.evaluate(() => {
      const main = document.querySelector('main') || document.body;
      const words = (main.innerText || '').split(/\s+/).filter(Boolean).length;
      const h1 = document.querySelector('h1');
      const hs = [...document.querySelectorAll('h1,h2,h3')].map(h => `${h.tagName} ${getComputedStyle(h).fontSize} ${h.innerText.replace(/\s+/g,' ').slice(0,70)}`);
      const over = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width>0 && r.right > document.documentElement.clientWidth + 1 && getComputedStyle(e).position !== 'fixed'; }).slice(0,8).map(e => e.tagName + '.' + (e.className && e.className.baseVal === undefined ? String(e.className).slice(0,50) : '') + ' r=' + Math.round(e.getBoundingClientRect().right));
      // small text
      const small = []; const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let n; while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; const cs = getComputedStyle(el); if (cs.visibility==='hidden' || cs.display==='none') continue; const r = el.getBoundingClientRect(); if (!r.width) continue; const fs = parseFloat(cs.fontSize); if (fs < 12) small.push(fs + 'px:' + t.slice(0,30)); }
      return { H: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, words, h1: h1 && getComputedStyle(h1).fontSize, h1txt: h1 && h1.innerText, nh1: document.querySelectorAll('h1').length, hs, over, smallCount: small.length, small: small.slice(0,25) };
    });
    console.log(JSON.stringify({ t: name, w, screens: (m.H / vh).toFixed(2), ...m }));
    await ctx.close();
  }
  await b.close();
})();
