// node rec.js path outname W H
const { chromium } = require('/home/user/InfluenciveMarketing/node_modules/playwright');
(async () => {
  const [path, name, W, H] = process.argv.slice(2); const w=+W,h=+H;
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport:{width:w,height:h}, recordVideo:{dir:'vid/'+name, size:{width:w,height:h}} });
  await ctx.addInitScript(() => sessionStorage.setItem("intro-seen","1"));
  const p = await ctx.newPage();
  await p.goto('http://localhost:3703'+path, { waitUntil:'networkidle' });
  // let the hero demo play; on phone bring the demo into view first
  if (w < 600) { await p.waitForTimeout(1500); await smooth(p, await p.evaluate(()=>document.querySelector('#demo, #board').getBoundingClientRect().top + scrollY - 70), 1500); }
  await p.waitForTimeout(w<600 ? 11000 : 13000);
  // slow scroll to the interactive feature
  const target = await p.evaluate(()=>{const el=document.querySelector('#load, #viewport, #handover, [id="board"]');const t=document.querySelector('#load, #viewport') || document.querySelectorAll('main section')[2];return t.getBoundingClientRect().top+scrollY-60;});
  await smooth(p, target, 4000);
  await p.waitForTimeout(800);
  // one interaction
  const range = p.locator('main input[type="range"]').first();
  if (await range.count()) {
    await range.focus();
    for (let i=0;i<14;i++){ await p.keyboard.press(path.includes('frontend')?'ArrowLeft':'ArrowRight'); await p.waitForTimeout(220);} 
  } else {
    const items = p.locator('#board button[aria-pressed]');
    await items.nth(4).click(); await p.waitForTimeout(1600); await items.nth(9).click();
  }
  await p.waitForTimeout(1500);
  const end = await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  await smooth(p, end, 7000);
  await p.waitForTimeout(1200);
  const v = p.video(); await ctx.close(); console.log(name, await v.path()); await b.close();
})();
async function smooth(p, to, ms){ const from=await p.evaluate(()=>scrollY); const n=Math.round(ms/40); for(let i=1;i<=n;i++){ const t=i/n, e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2; await p.evaluate(y=>scrollTo(0,y), from+(to-from)*e); await p.waitForTimeout(40);} }
