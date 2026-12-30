// Run with Playwright and the static site served on localhost. No remote inference.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8787/';
const origin = new URL(base).origin;
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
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
    assert.equal(await p.locator('#projects a').count(),6);
    await p.hover('.product.vista');
    assert.equal(await p.locator('#projects .raised').count(),1);
    await p.click('header button');
    assert.equal(await p.getAttribute('html','data-theme'),'light');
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
    assert.match(await p.getAttribute('.hero-main','src'),/dining/);
    await p.click('#theme-toggle');
    await p.click('[data-slide="1"]');
    await go('learneth/');
    await p.click('[data-theme-choice=dark]');
    assert.match(await p.getAttribute('.study-shot img','src'),/session-2.png/);
    await go('learneth/demo/');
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
      for(const width of [320,390,768,1024,1440]){
        await p.setViewportSize({width,height:850});
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        if(over>1) errors.push(path+' '+width+' overflow '+over);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('All product checks passed.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
