// Serve the repository locally. Requires Playwright, Chromium and three@0.160.1.
// PREVIEW_URL=http://127.0.0.1:8787/ node tools/capture-showcase.cjs
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {createStudio} = require('./handset.cjs');
const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:8787/');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const dir = 'assets/showcase/';

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try {
    async function visit(path,scale=1,theme='light'){
      const p=await browser.newPage({viewport:{width:1440,height:960},deviceScaleFactor:scale,
        reducedMotion:'reduce',colorScheme:theme,bypassCSP:true});
      await p.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
      if(path==='doro-doro' && theme==='dark')await p.addInitScript(()=>localStorage.setItem('doro-theme','dark'));
      if(path==='islandbridge' && theme==='dark')await p.addInitScript(()=>localStorage.setItem('islandbridge-theme','dark'));
      if(path==='vista')await p.clock.setFixedTime(new Date(2026,8,16,9,41));
      await p.goto(new URL(path+'/',base).href);
      await p.evaluate(()=>document.fonts.ready);
      console.log(path,theme);
      return p;
    }
    const darkOnly=process.argv.includes('--dark-previews');
    if(!process.argv.includes('--phones') && !darkOnly){
      for(const mobile of [false,true])for(const theme of ['light','dark']){
        const p=await visit('learneth/demo',mobile?2:1.25,theme);
        if(mobile)await p.setViewportSize({width:390,height:844});
        assert.equal(await p.getAttribute('html','data-theme'),theme);
        for(const state of ['practice','hint','answer']){
          if(state==='hint')await p.click('#hint');
          if(state==='answer'){
            await p.fill('#estimate','6');
            await p.press('#estimate','Enter');
            assert.match(await p.innerText('#verdict'),/Correct/);
          }
          await p.screenshot({path:'learneth/assets/'+state+(mobile?'-mobile-':'-')+theme+'.png',animations:'disabled'});
        }
        await p.close();
      }
      if(process.argv.includes('--lessons'))return;
      for(const app of ['typetris','night','doro-doro']){
        const p=await visit(app,1.25);
        await p.waitForTimeout(1800);
        await p.screenshot({path:dir+app+'.png',animations:'disabled'});
        await p.close();
      }
    }
    if(!process.argv.includes('--phones')){
      const timer=await visit('doro-doro',1.25,'dark');
      assert.equal(await timer.getAttribute('html','data-theme'),'dark');
      await timer.waitForTimeout(1800);
      await timer.screenshot({path:dir+'doro-doro-dark.png',animations:'disabled'});
      await timer.close();
    }
    if(process.argv.includes('--web'))return;
    const studio=await createStudio(browser);
    if(!darkOnly)await studio.render(dir+'titanium.png',null,0,0,4);
    for(const [app,selector,yaw,theme] of [
      ['vista','.phone-screen',-.49],
      ['valenora','.phone-inner',.32],
      ['islandbridge','.hw-screen',-.32],
      ['islandbridge','.hw-screen',-.32,'dark'],
      ['macrolift','.hero-main .display',.49],
      ['macrolift','.hero-main .display',.49,'dark']
    ]){
      if(darkOnly && !(app==='islandbridge' && theme==='dark'))continue;
      if(process.argv.includes('--island') && app!=='islandbridge')continue;
      const p=await visit(app,app==='islandbridge'?1.5:3,theme);
      // Isolate the display. The studio supplies the physical frame and lens.
      await p.addStyleTag({content:'.topbar{visibility:hidden}.handset:after{display:none!important}.handset *:is(.phone-inner,.display,.phone-bezel,.hw-bezel){border-radius:0!important}#ib-phone.hw-phone{overflow:visible!important}.hero-art .handset:not(.hero-main){visibility:hidden}'});
      const screen=p.locator(selector);
      await screen.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(i=>i.decode())));
      const pixels=await screen.screenshot({animations:'disabled'});
      await studio.render(dir+app+(theme?'-dark':'')+'.webp',pixels,yaw,0,2.6);
      await p.close();
    }
    await studio.close();
    if(process.argv.length===2){
      require("node:child_process").execFileSync(process.execPath,["tools/zen.cjs"]);
      require("./preview-state.cjs").save();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
