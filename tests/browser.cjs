const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('captures',{recursive:true});
  for(const [width,height] of [[390,844],[1360,900],[320,690]]){
   const p=await browser.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const shot=async name=>{
    await p.screenshot({path:'captures/'+width+'-'+name+'.png',fullPage:true,animations:'disabled'});
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
    console.log(name,width,overflow);assert(overflow<3,name+' overflow '+overflow)
   };
   p.setDefaultTimeout(7000);
   const click=async a=>{await p.waitForTimeout(270);await p.locator('[data-act="'+a+'"]').first().click()};
   await p.goto('http://127.0.0.1:8080/');
   await p.locator('.oh-grid').waitFor();await p.evaluate(()=>document.fonts.ready);await shot('morning');
   assert(await p.evaluate(()=>document.fonts.check('34px Newsreader')&&document.fonts.check('16px Manrope')));
   const phase=p.locator('[data-act="a:0:5"]'), box=await phase.boundingBox();
   console.log("bottom",width,box.y+box.height);
   assert(box.y+box.height<height-(width<=760?65:0),'last sleep interval is below the fold');
   await click('pause');assert(await p.locator('#app.quiet').count());await click('pause');await click('pet');
   await click('a:0:2');await shot('sleepiness');await click('a:1:1');await click('a:2:2');
   await p.locator('.oh-fact').waitFor();await shot('summary');
   await click('focus');await click('a:3:0');await click('nav:1');await click('sample');await shot('reports');
   await click('nav:3');await shot('research');
   await click('nav:2');await shot('community');
   await click('nav:4');await p.waitForTimeout(1300);await shot('studio');
   console.log('3D canvases',await p.locator('canvas').count());
   await click('nav:5');await shot('account');
   await click('language');await click('nav:0');await click('night');await shot('evening');
   await click('a:4:1');await click('a:5:1');await shot('no-plan');
   await click('morning');await click('logfacts');assert.equal(await p.locator('#morefacts a').count(),4);
   await click('remember');await p.reload();await p.locator('[data-act="edit"]').waitFor();
   await click('nav:5');p.once('dialog',d=>d.accept());await click('wipe');await click('nav:0');await p.locator('.oh-grid').waitFor();
   await click('a:0:6');await click('a:1:3');await p.locator('[role="alert"]').waitFor();
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
