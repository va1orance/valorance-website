// Render the same initial pose used by the interactive viewer.
const {chromium}=require('playwright');
(async()=>{
  const base=new URL(process.env.PREVIEW_URL||'http://127.0.0.1:8787/');
  if(!['127.0.0.1','localhost'].includes(base.hostname))throw Error('Use a local preview server');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    await page.goto(base.href);
    const data=await page.evaluate(async()=>{
      const {createZen}=await import('/assets/zen/model.js');
      const canvas=document.createElement('canvas');
      createZen(canvas)();
      return canvas.toDataURL('image/webp',.97);
    });
    require('node:fs').writeFileSync('assets/showcase/zen.webp',Buffer.from(data.split(',')[1],'base64'));
  }finally{await browser.close()}
})();
