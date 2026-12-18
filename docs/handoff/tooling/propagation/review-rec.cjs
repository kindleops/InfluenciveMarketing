const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
const fs = require('fs');
const [name, path, wArg, rm] = process.argv.slice(2);
const W = +wArg, phone = W < 800, H = phone ? 844 : 900;
const VD = __dirname + '/vid/' + name + '-' + W + (rm ? '-rm' : '');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: phone, hasTouch: phone, recordVideo: { dir: VD, size: { width: W, height: H } }, reducedMotion: rm ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  const t0 = Date.now(); const log = [];
  const mark = (s) => { log.push(((Date.now() - t0) / 1000).toFixed(2) + ' ' + s); };
  mark('goto');
  await p.goto('http://localhost:3703' + path, { waitUntil: 'domcontentloaded' });
  mark('domcontentloaded');
  await p.waitForLoadState('load'); mark('load');
  await p.waitForTimeout(rm ? 5000 : +(process.env.IDLE||22000)); mark('idle-watch-end');
  const tabs = p.locator('main [role=tab]');
  const nt = await tabs.count();
  for (let i = 0; i < nt; i++) { await tabs.nth(i).scrollIntoViewIfNeeded(); await tabs.nth(i).click(); mark('click tab ' + i); await p.waitForTimeout(4500); }
  // index tour buttons
  if (path === '/services') {
    const items = p.locator('main button[aria-pressed]');
    const n = await items.count();
    for (const i of [0, 2, 6, 9, 11, 17]) { if (i >= n) continue; await items.nth(i).scrollIntoViewIfNeeded(); await items.nth(i).click(); mark('click item ' + i + ' ' + (await items.nth(i).innerText())); await p.waitForTimeout(3000); }
  }
  // second demo
  const range = p.locator('main input[type=range]').first();
  if (await range.count()) {
    await range.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 120)); await p.waitForTimeout(1500); mark('feature in view');
    const box = await range.boundingBox();
    for (const f of [0.0, 0.25, 0.6, 0.85, 1.0, 0.4]) {
      await range.evaluate((el, f) => { const min = +el.min || 0, max = +el.max || 100; const v = min + (max - min) * f; const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, String(Math.round(v))); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, f);
      mark('range ' + f); await p.waitForTimeout(1800);
    }
    const cb = p.locator('main input[type=checkbox]').first();
    if (await cb.count()) { await range.evaluate((el) => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, el.max); el.dispatchEvent(new Event('input', { bubbles: true })); }); await cb.click({force:true}); mark('checkbox toggled at max'); await p.waitForTimeout(2500); await cb.click({force:true}); mark('checkbox back'); await p.waitForTimeout(2000); }
    const presets = p.locator('main button[aria-pressed]');
    const np = await presets.count();
    for (let i = 0; i < np; i++) { const t = await presets.nth(i).innerText(); if (!/Phone|Tablet|Laptop/.test(t)) continue; await presets.nth(i).click(); mark('preset ' + t.replace(/\s+/g,' ')); await p.waitForTimeout(2200); }
  }
  const files = p.locator('main button[class*=file]');
  const nf = await files.count();
  if (nf) { await files.first().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 150)); for (let i = 0; i < nf; i++) { await files.nth(i).click(); mark('file ' + (await files.nth(i).innerText())); await p.waitForTimeout(1800); } }
  // slow scroll
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800); mark('scroll start');
  const SH = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < SH; y += 60) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(70); }
  mark('scroll end'); await p.waitForTimeout(1000);
  await ctx.close(); await b.close();
  const vf = fs.readdirSync(VD).filter(f => f.endsWith('.webm'))[0];
  fs.renameSync(VD + '/' + vf, VD + '.webm'); fs.rmdirSync(VD);
  fs.writeFileSync(VD + '.log', log.join('\n'));
  console.log(VD, log.join('\n'));
})();
