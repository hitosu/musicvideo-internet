const assert=require('node:assert/strict');

// Chrome emulates a touch viewport. Instrument the device-only APIs so
// the test can distinguish genuine requests, late grants and cleanup.
module.exports=async function checkMobile(browser,url,screenshots){
 const context=await browser.newContext({
  isMobile:true,hasTouch:true,viewport:{width:390,height:844},
  userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'
 });
 try{
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'platform',{value:'Linux armv8l'});
   window.calls={lock:0,release:0,orient:[],unlock:0};
   Object.defineProperties(screen.orientation,{
    lock:{value:async value=>{calls.orient.push(value);throw new Error('Orientation fixed by device')}},
    unlock:{value:()=>calls.unlock++}
   });
   Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{
    async request(type){
     if(type!=='screen')throw new Error('Wrong wake lock type');
     calls.lock++;
     if(calls.delay)await new Promise(resolve=>calls.grant=resolve);
     const token=new EventTarget();
     token.release=async()=>{calls.release++;token.dispatchEvent(new Event('release'))};
     return token
    }
   }})
  });
  await page.goto(url);
  await page.waitForFunction(()=>loaded);
  const tap=id=>page.locator('#'+id).tap();
  await tap('start');
  await page.waitForFunction(()=>document.fullscreenElement&&screenLock&&audio.currentTime>.95);
  assert.deepEqual(await page.evaluate(()=>calls.orient),['landscape']);
  async function checkFit(rotated){
   await page.waitForFunction(r=>document.body.classList.contains('sideways')===r,rotated);
   const bounds=await page.evaluate(()=>{
    const box=id=>{
     const {left,top,right,bottom}=document.getElementById(id).getBoundingClientRect();
     return [left,top,right,bottom].map(Math.round)
    };
    if(getComputedStyle(document.body).backgroundColor!=='rgb(235, 213, 175)')throw Error('Missing paper margins');
    return {w:innerWidth,h:innerHeight,stage:box('stage'),ink:box('ink'),buttons:['menu','seek','soundButton','full'].map(box)}
   });
   const {w,h,stage,ink,buttons}=bounds;
   assert.deepEqual(stage,ink);
   for(const [l,t,r,b] of [stage,...buttons])assert(l>=-1&&r<=w+1&&t>=-1&&b<=h+1,JSON.stringify(bounds));
   const [l,t,r,b]=stage;
   assert(Math.abs((rotated?(b-t)/(r-l):(r-l)/(b-t))-16/9)<.02);
   assert(Math.min(r-l,b-t)>=Math.min(w,h)-2)
  }
  await checkFit(true);
  await page.screenshot({path:screenshots+'/mobile-rotated.jpg'});
  async function soundControls(rotated){
   await tap('soundButton');
   const box=await page.locator('#volume').boundingBox();
   const view=page.viewportSize();
   const pop=await page.locator('#soundPanel').boundingBox();
   assert(pop.x>=0&&pop.y>=0&&pop.x+pop.width<=view.width&&pop.y+pop.height<=view.height);
   await page.touchscreen.tap(box.x+box.width*(rotated?.5:.3),box.y+box.height*(rotated?.3:.5));
   const level=await page.evaluate(()=>audio.volume);
   assert(level>.15&&level<.45);
   await tap('mute');
   assert(await page.evaluate(()=>audio.muted&&!audio.paused));
   await tap('mute');
   assert(await page.evaluate(v=>!audio.muted&&audio.volume===v,level));
   await page.screenshot({path:screenshots+'/mobile-volume-'+(rotated?'rotated':'landscape')+'.jpg'});
   await tap('soundButton')
  }
  await soundControls(true);
  await page.setViewportSize({width:844,height:390});
  await checkFit(false);
  await page.screenshot({path:screenshots+'/mobile-landscape.jpg'});
  await soundControls(false);
  await tap('toggle');
  await page.waitForFunction(()=>audio.paused&&calls.release===1&&!screenLock&&!mediaSession);
  await tap('full');
  await page.waitForFunction(()=>!nativeFull()&&calls.unlock===1);
  await page.evaluate(()=>calls.delay=true);
  await tap('toggle');
  await page.waitForFunction(()=>!!calls.grant);
  await tap('toggle');
  await page.evaluate(()=>calls.grant());
  await page.waitForFunction(()=>calls.release===2&&!screenLock&&!requestingLock);
  assert(!await page.evaluate(()=>nativeFull()));
  await tap('menu');
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
   Object.defineProperty(document.documentElement,'requestFullscreen',{value:async()=>{throw new Error('Unavailable')}});
   Object.defineProperty(navigator,'wakeLock',{value:undefined})
  });
  await tap('start');
  await checkFit(true);
  await page.waitForFunction(()=>!audio.paused&&windowMode);
  if(await page.evaluate(()=>!!mediaSupported)){
   await page.waitForFunction(()=>mediaSession&&!cinema.paused&&cinema.readyState>=2);
   await page.evaluate(()=>window.backupTrack=mediaSession.track)
  }
  await tap('full');
  await page.waitForFunction(()=>!windowMode&&!document.body.classList.contains('sideways'));
  await page.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   document.dispatchEvent(new Event('visibilitychange'))
  });
  await page.waitForFunction(()=>audio.paused&&!screenLock&&!mediaSession&&!mediaTimer);
  assert(await page.evaluate(()=>!window.backupTrack||backupTrack.readyState==='ended'));
  assert.deepEqual(errors,[]);
  console.log('Mobile fullscreen, orientation fallback and screen wake lifecycle OK')
 }finally{await context.close()}
};
