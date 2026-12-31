// Run with Playwright and the static site served on localhost. No remote inference.
const assert = require('node:assert/strict');
require('./preview-state.cjs').verify();
const { chromium } = require('playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8787/';
const origin = new URL(base).origin;
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:870},colorScheme:'dark'});
    p.setDefaultTimeout(14000);
    const errors = [];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
    await p.route('**/*',r=>{
      if(new URL(r.request().url()).origin===origin)return r.continue();
      errors.push('Unexpected external request');
      return r.abort();
    });
    async function go(path) {
      await p.goto(base+path);
      await p.evaluate(()=>document.fonts.ready);
      console.log('Loaded',path||'home');
    }
    await go('');
    const core=p.locator('.travel .core');
    await p.waitForFunction(()=>document.querySelector('.travel .core').getAttribute('d'));
    await p.click('.replay');
    const stopped=await core.getAttribute('d');
    await p.waitForTimeout(150);
    assert.equal(await core.getAttribute('d'),stopped);
    assert(await core.evaluate(el=>el.getTotalLength()<600));
    await p.click('.replay');
    await p.waitForFunction(d=>document.querySelector('.travel .core').getAttribute('d')!==d,stopped);
    for(const id of ['islandbridge','macrolift','learneth','doro-doro']){
      assert.match(await p.getAttribute('#'+id+' img','src'),/-dark\./);
    }
    assert.equal(await p.locator('#projects a:visible').count(),6);
    assert.equal(await p.locator('.story').count(),8);
    for (const story of await p.locator('.story').all()){
      const id=await story.getAttribute('id');
      assert.equal(await story.locator('.launch').getAttribute('href'),id+'/');
      if(id==='night')assert.equal(await story.locator('.zen button').count(),1);
      else assert.equal(await story.locator('.plate').getAttribute('href'),id+'/');
      await story.locator('.plate img').evaluate(img=>{img.loading='eager';return img.decode()});
    }
    assert.match(await p.getAttribute('#learneth img','src'),/practice-dark.png/);
    await p.hover('.product.vista');
    assert.equal(await p.locator('#projects .raised').count(),1);
    await p.click('header button');
    assert.equal(await p.getAttribute('html','data-theme'),'light');
    assert.match(await p.getAttribute('#learneth img','src'),/practice-light.png/);
    assert.equal(await p.locator('img[src*="-dark."]').count(),0);
    await p.emulateMedia({reducedMotion:'reduce'});
    for(const [key,expected] of Object.entries({android:4,study:2,typing:2,all:5})){
      await p.click('button[data-set="'+key+'"]');
      assert.equal(await p.locator('.product:visible').count(),expected);
      assert.equal(await p.locator('#projects a:visible').count(),key==='all'?6:expected);
      for(const item of await p.locator('.product:visible').all()){
        const path=await item.getAttribute('href');
        assert(await p.locator('#projects a[href="'+path+'"]').isVisible());
      }
    }
    for (const width of [390,1440]) {
      await p.setViewportSize({width,height:844});
      for (const chapter of await p.locator('.rail a').all()) {
        await chapter.click();
        await p.waitForFunction(id=>document.querySelector('.rail [aria-current]')?.hash===id,await chapter.getAttribute('href'));
        const rect=await p.locator(await chapter.getAttribute('href')).boundingBox();
        assert(rect.y >= 52 && rect.y < 120);
      }
      await p.click('.chapters > a');
      await p.waitForFunction(()=>scrollY===0);
    }
    assert.equal(await p.locator('#projects svg,#projects img').count(),0);
    await p.click('.rail a[href="#night"]');
    await p.click('.zen button');
    await p.waitForSelector('.zen canvas:visible',{timeout:30000});
    assert.equal(await p.isVisible('.zen img'),false);
    await p.press('.zen canvas','ArrowLeft');
    await p.press('.zen canvas','Escape');
    assert.equal(await p.isVisible('.zen img'),true);
    await p.setViewportSize({width:1280,height:870});
    await p.emulateMedia({reducedMotion:'no-preference'});
    await go('vista/');
    await p.click('[data-view=resize]');
    await p.press('#handle-bottom','ArrowUp');
    assert.equal(await p.getAttribute('#handle-bottom','aria-valuenow'),'140');
    await p.click('#tasks-size-btn');
    assert.equal(await p.getAttribute('#panel-tasks','data-span'),'2');
    await p.click('.hero .sw[data-accent=mint]');
    assert.equal(await p.locator('.sw[data-accent=mint][aria-pressed=true]').count(),2);
    await p.click('[data-view=search]');
    await p.fill('#v-query','signal');
    assert.match(await p.innerText('#v-results'),/Signal/);
    await go('valenora/');
    for(const key of ['cron','research','termux','lockscreen']){
      await p.click('[data-sc='+key+']');
      assert.equal(await p.locator('.receipt.'+key).count(),1);
    }
    await go('islandbridge/');
    await p.click('#ib-phone');
    assert.equal(await p.getAttribute('#ib-phone','data-view'),'compact');
    await p.press('#ib-phone','Enter');
    assert.equal(await p.getAttribute('#ib-phone','data-view'),'expanded');
    await go('macrolift/');
    await p.click('.hero-controls button:first-child');
    assert.match(await p.getAttribute('.hero-main img','src'),/dining/);
    await p.click('#theme-toggle');
    await p.click('[data-slide="1"]');
    await go('learneth/');
    assert.equal(await p.locator('[data-stream-section]').count(),5);
    await p.waitForSelector('.hero .stream-caret',{state:'attached'});
    await p.click('#page-skip');
    assert.equal(await p.innerText('h1'),'Read. Think. Write it out.');
    assert.equal(await p.locator('.stream-pending,.type-wait,.stream-caret').count(),0);
    assert.equal(await p.isVisible('#skip-script'),false);
    await p.click('[data-theme-choice=dark]');
    assert.match(await p.getAttribute('.study-shot img','src'),/practice-dark.png/);
    await p.emulateMedia({colorScheme:'light'});
    await go('learneth/'+await p.getAttribute('.study-shot','href'));
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    await p.click('#ride');
    await p.click('#hint');
    await p.fill('#estimate','9');
    await p.press('#estimate','Enter');
    assert.match(await p.innerText('#verdict'),/Try again/);
    for(const answer of ['6','2','120']){
      await p.fill('#estimate',answer);
      await p.press('#estimate','Enter');
      assert.match(await p.innerText('#verdict'),/Correct/);
      await p.click('#advance');
    }
    assert.equal(await p.getAttribute('#mastery','value'),'0');
    await p.click('#open-canvas');
    await p.waitForSelector('#demo-textbook-root .tb-page');
    await p.click('#tb-studio-back');
    await p.click('#practice-choice');
    await p.waitForSelector('#practice');
    await p.click('#reopen-welcome');
    await p.click('#live-choice');
    await p.fill('#material','A sample lesson on the velocity of a cyclist in a straight line.');
    await p.click('#material-next');
    await p.waitForSelector('[data-step="1"]');
    await go('learneth/demo/#setup');
    await p.waitForSelector('#welcome[open]');
    await go('typetris/');
    await p.click('#how-to-play-toggle');
    await p.waitForSelector('#how-to-play-content');
    await p.click('#how-to-play-toggle');
    const input=p.locator('#player-input');
    for(let i=0;i<5;i++){
      const word=await p.innerText('#player-game .target-word');
      await input.pressSequentially(word+' ');
    }
    assert.equal(await p.innerText('#player-combo'),'5');
    await input.press('Enter');
    assert.equal(await p.innerText('#player-combo'),'0');
    assert.equal(await p.innerText('#opponent-grid-height'),'5');
    await p.emulateMedia({reducedMotion:'reduce'});
    for(const path of ['','vista/','valenora/','islandbridge/','macrolift/','learneth/','learneth/demo/','typetris/']){
      await go(path);
      if(path==='')assert.equal(await core.getAttribute('d'),null);
      for(const width of [320,390,768,1024,1440]){
        await p.setViewportSize({width,height:850});
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        if(path==='' || path==='learneth/'){
          const src=await p.locator(path ? '.study-shot img' : '#learneth img').evaluate(async img=>{
            img.loading='eager';
            await img.decode();
            return img.currentSrc;
          });
          assert.equal(src.includes('-mobile-'),width<=620);
          assert.equal(await p.locator('.stream-pending').count(),0);
        }
        const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        if(over>1) errors.push(path+' '+width+' overflow '+over);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('All product checks passed.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
