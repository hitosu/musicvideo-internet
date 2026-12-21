const {chromium}=require('playwright-core'),fs=require('node:fs');
const srv=require('child_process').spawn('python',['-m','http.server','8776','--bind','127.0.0.1','--directory','docs'],{stdio:'ignore'});
(async()=>{
 const screenshots='build/screenshots';
 fs.mkdirSync(screenshots,{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:960,height:540}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')console.error(e.text())});
 await p.goto(process.argv[2]||'http://127.0.0.1:8776/');
 await p.waitForFunction(()=>!document.querySelector('#start').disabled);
 console.log(await p.innerText('#status'));
 const shot=name=>p.screenshot({path:screenshots+'/'+name+'.jpg',quality:90});
 await shot('menu');
 await p.setViewportSize({width:390,height:844});
 await shot('mobile');
 await p.setViewportSize({width:960,height:540});
 await p.click('#start');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.3);
 if(await p.evaluate(()=>nativeFull()||windowMode))throw Error('Unexpected desktop fullscreen');
 await p.keyboard.press('Space');
 await p.evaluate(()=>audio.pause());
 // Opening the sound controls should neither mute nor seek. Arrow keys
 // belong to the focused slider even while the comic is paused.
 const pausedAt=await p.evaluate(()=>audio.currentTime);
 await p.click('#soundButton');
 const checkVolume=async(expected,muted=false)=>{
  await p.evaluate(({expected,muted,pausedAt})=>{
   if(audio.volume!==expected||audio.muted!==muted||audio.currentTime!==pausedAt||!audio.paused||
      volume.valueAsNumber!==(muted?0:Math.round(expected*100))||soundPanel.hidden)
    throw Error('Volume control out of sync')
  },{expected,muted,pausedAt})
 };
 await checkVolume(1);
 await p.locator('#volume').press('ArrowLeft');
 await checkVolume(.99);
 await p.locator('#volume').fill('37');
 await checkVolume(.37);
 await shot('volume');
 await p.click('#mute');await checkVolume(.37,true);
 await p.click('#mute');await checkVolume(.37);
 await p.locator('#volume').press('Home');await checkVolume(0,true);
 await p.click('#mute');await checkVolume(.37);
 await p.locator('#volume').fill('100');
 await p.keyboard.press('Escape');
 if(!await p.evaluate(()=>soundPanel.hidden&&!menu))throw Error('Sound panel escape');
 await p.click('#soundButton');await p.click('#stage');
 if(!await p.evaluate(()=>soundPanel.hidden&&audio.paused))throw Error('Sound panel dismissal');
 for(const t of [0,5,7.479,10,10.7,14.589,17,20,20.7,27,31,33,33.5,34,34.7,35.3,38,39.5,41,44,45,46.8,49,51.2,53.9,56.2,57.9,58.2,60,60.4,61.4,62.3,63.1,64.4,66,73,74.65,82,87,87.6,88,88.5,88.8,90.5,92.6,94,95.1,95.8,96,98,98.7,99.3,99.9,102,102.2,102.9,105.8,106.4,106.6,107,107.4,109,110.6,111,113,114.5,116.5,118,120,123,127.5,128,130.7,133,136.3,137.85,138.8,139.27,139.8,141.8,142,143.3,150.8,158,159,166.2,174,182,187,188.7,189.4,190.4,191.3,191.6,192.1,192.9,194,200.1,202,207.3,208.7,213,220,222,222.55,223.5,224.8,230,232.4,232.8,233.3,233.9,236.3,239.8,241.9,244.9,246.1,246.8,247.8,251,252,252.55,253.4,254.07,254.4,254.9,255.8,256.8]){
 await p.evaluate(t=>{go(t);controls()},t);await p.waitForFunction(t=>Math.abs(lastTime-t)<.01,t);
 await p.evaluate(()=>bar.hidden=true);await shot('t'+t);
 }
 await p.evaluate(()=>{bar.hidden=false;go(133);audio.pause()});
 await p.click('#next');
 await p.waitForFunction(()=>story[reading]?.[2]==="turn"&&!turn&&lastTime>135);
 await shot('reading');
 await p.click('#next');
 await p.waitForFunction(()=>story[reading]?.[2]==="chorus"&&!turn&&lastTime>139);
 await p.keyboard.press('ArrowLeft');
 await p.waitForFunction(()=>story[reading]?.[2]==="turn"&&!turn);
 await p.keyboard.press('ArrowLeft');
 await p.waitForFunction(()=>story[reading]?.[2]==="signal"&&!turn);
 // Check ink registration against the actual texture crop at both extremes of the pan.
 await p.evaluate(()=>{
  const checkPoint=(px,py)=>{
   const m=quad('p10',1,0,0,W,H,1,0,1,1.11,px,py,
     {id:38,source:[55,276],angle:1,travel:0,strength:0});
   const [u,v,du,dv]=gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM),uv);
   for(const [x,y] of [[55,276],[127,278]]){
    const sx=(.5+x/1536-u)*W/du,sy=(y/1024-v)*H/dv;
    if(Math.hypot(sx-(m[0]*x+m[4]),sy-(m[3]*y+m[5]))>.01)throw Error('plate crop drift');
   }
  };
  for(const sign of [-1,1])checkPoint(.013*sign,.04*sign);
  // Two fixed landmarks on opposite sides of the cut to the glowing faces.
  const marks=[[352,31],[586,322]];
  const mapped=[17,81,82].map(id=>{
   const m=quad('p'+Math.ceil(id/4),(id-1)%4,0,0,W,H,1,0,1,1.01,0,-.013,
    {id,source:[0,0],angle:0,travel:0,strength:0});
   return (id===17?[[363,33],[604,331]]:marks).map(([x,y])=>[m[0]*x+m[4],m[3]*y+m[5]])
  });
  for(const points of mapped.slice(1))points.forEach(([x,y],i)=>{
   if(Math.hypot(x-mapped[0][i][0],y-mapped[0][i][1])>2)throw Error('diner plate drift')
  })
 });
 // Exercise the actual plate choices, including backwards seeks across the two pose changes.
 await p.evaluate(()=>{
  const draw=quad,seen=[],flock=[];
  const oldSprout=printSprout,edges=[];
  printSprout=function(...args){if(args[5]>0)edges.push(args[0]);oldSprout(...args)};
  quad=function(...args){
   const fx=args.at(-1);
   if(fx?.id)seen.push(fx.id);
   if(args[0]==='s1'&&args[1]===1)flock.push(args[2]);
   const crop=draw(...args);
   if([114,130,131,145,146].includes(fx?.id)){
    const bottom=(args[5]-crop[5])/crop[3];
    if(bottom>416||bottom<394)throw Error('Mira console crop at '+fx.id)
   }
   return crop
  };
  try{
   for(let beat=1;beat<32;beat++)frame(beatTime(beat));
   if(flock.length!==14||flock.some((x,i)=>i&&x<=flock[i-1]))throw Error('The flock must cross only once');
   for(const [beat,plates] of [
      [16,[1,2]],[22,[1,2]],[70,[37,7]],[71,[37,89]],[73,[37,137]],[74,[37,138]],[76,[37,139]],[77,[37,139]],[80,[38,96]],[88,[38,113]],[96,[38,133]],[103,[38,134]],
      [105,[38,114]],[112,[114,141]],[120,[130,142]],[128,[130]],[129,[131]],
      [134,[145]],[136,[146]],[138,[146,147]],[140,[146,148]],[144,[38,93]],[464,[132]],[160,[94]],[185,[94,125,126,127,128]],[192,[49,95]],
      [239,[49,101,97,99,103]],[242,[49,102,97,99,103]],[250,[49,102,98,99,103]],
      [258,[49,102,98,100,103]],[266,[49,102,98,100,104]],
      [43,[57,58]],[272,[105]],[274,[105]],[275,[106]],[284,[106]],[292,[65,107]],
      [304,[81,108]],[306,[17,108]],[310,[82,108]],[312,[82]],[316,[82,18]],[320,[19]],
      [336,[109]],[350,[109]],[358,[109]],[368,[109]],[384,[110]],[400,[110,111]],
      [416,[37,143]],[420,[37,144]],[422,[37,144,153]],[424,[37,144,154]],[426,[37,144,155]],[427,[37,144,156]],[428,[37,144,156]],[429,[37]],[432,[25]],[440,[26]],
      [512,[117]],[521,[118]],[522,[119]],[523,[120]],[524,[120]],
      [527,[40,33]],[535,[40,135]],[544,[40,136]],[552,[69]],[560,[121]],
      [565,[122]],[566,[122]],[567,[124]],[568,[124]],[569,[124]],[574,[124]],[561,[121]],
      [500,[32,56,54]],[496,[32,55]],[498,[32,55,54]],[504,[32,31]]]){
    seen.length=edges.length=0;frame(beatTime(beat)+.01);
    if(beat<432&&edges.length)throw Error('early page breach');
    if(beat===552&&(!edges.includes(0)||!edges.includes(1)))throw Error('missing colonies');
    if(seen.join()!==plates.join())throw Error('wrong artwork at beat '+beat+': '+seen)
   }
   for(const offset of [-.01,.01]){
    seen.length=0;frame(groupCry.start_s+offset);
    if(seen.includes(108)!==(offset<0))throw Error('floor insert out of sync with the cry')
   }
   const left=dialPose(beatTime(76)),top=dialPose(beatTime(76)+.26);
   const stop=dialPose(beatTime(77)+.09),rest=dialPose(beatTime(79));
   if(!(left.x<360&&top.y<255&&stop.x>480&&stop.y>325&&rest.angle===0&&rest.lift===1))
    throw Error('rotary dial missed the stop or spring return')
  }finally{quad=draw;printSprout=oldSprout}
 });
 // Check the rendered ink, including the final pulse under the cable.
 await p.evaluate(()=>{
  function lit(t){
   frame(t);
   const w=Math.round(cv.width*.6),h=Math.round(cv.height*.64);
   const data=new Uint8Array(w*h*4);
   gl.readPixels(Math.round(cv.width*.31),Math.round(cv.height*.16),w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
   let count=0;
   for(let i=0;i<data.length;i+=4)if(data[i+1]>110&&data[i+2]>data[i]+80)count++;
   return count
  }
  const dark=lit(64.85),half=lit(68.55),full=lit(71.3);
  if(!(dark+100<half&&half<full&&lit(64.85)===dark))throw Error('underground reveal '+[dark,half,full]);
  const draw=ctx.drawImage;
  let moving=[];
  ctx.drawImage=function(img,...args){
   const sheet=Object.keys(receiverArt).find(key=>receiverArt[key]===img);
   if(sheet)moving.push(4*(Number(sheet.slice(1))-1)+1+args[0]/768+2*args[1]/512);
   return draw.call(this,img,...args)
  };
  try{
   for(const [beat,expected] of [
    [48,'5'],[50,''],[51,'5'],[58,''],
    [96,'133'],[99,'133'],[103,''],
    [176,'125'],[179,'126'],[182,'127'],[185,'128'],[188,'125,126,127,128'],[191,''],
    [497,''],[498,'55,54'],[500,''],[501,'56,54'],
    [571,''],[572,'124'],[574,'']
   ]){
    moving=[];frame(beatTime(beat)+.12);
    if(moving.join()!==expected)throw Error('handsets out of sequence at '+beat)
   }
  }finally{ctx.drawImage=draw}
  // The loose threads on the kitchen phone must not mask the far earpiece.
  // Check both ends of every receiver on the moving layer alone.
  const probe=document.createElement('canvas');
  probe.width=768;probe.height=512;
  const layer=probe.getContext('2d',{willReadFrequently:true});
  ctx.save();ctx.resetTransform();
  try{
   for(const [id,ends] of [
    [5,[[290,304],[510,281]]],[133,[[215,243],[499,219]]],
    [54,[[139,227],[401,211]]],[55,[[65,329],[207,323]]],
    [56,[[65,329],[207,323]]],[124,[[206,314],[339,309]]],
    [125,[[483,112],[485,312]]],[126,[[503,84],[502,286]]],
    [127,[[312,230],[541,227]]],[128,[[296,243],[547,244]]]
   ])for(const dt of [.045,.109]){
    ctx.clearRect(0,0,768,512);
    ringReceiver(id,beatTime(receivers[id].beats[0])+dt);
    layer.globalCompositeOperation='copy';layer.drawImage(ink,0,0);
    for(const [x,y] of ends)if(layer.getImageData(x,y,1,1).data[3]<240)
     throw Error('missing receiver end on '+id+' at '+[x,y])
   }
  }finally{ctx.restore()}
 });
 // Exercise both meter movements on a quiet passage, the following attack
 // and a stereo transient. Seeking backwards must reproduce the same pose.
 await p.evaluate(()=>{
  const rotate=ctx.rotate,draw=drawMeters;
  let meters;
  drawMeters=function(t,id){
   const pair=meters[id]=[];
   ctx.rotate=function(a){pair.push(a);rotate.call(this,a)};
   try{draw(t,id)}finally{ctx.rotate=rotate}
  };
  function needles(t,id=95){
   meters={};frame(t);
   const pair=meters[id]?.slice(0,2);
   if(pair?.length!==2||!pair.every(Number.isFinite))throw Error('missing VU needles at '+t);
   return pair
  }
  try{
   const low=needles(88.5),loud=needles(89.1),split=needles(87.7);
   if(low.some((v,c)=>loud[c]-v<.48))throw Error('VU movement too small');
   if(split[0]-split[1]<.1)throw Error('stereo transient missing');
   if(needles(88.5).join()!==low.join())throw Error('VU seek drift');
   for(const [id,t] of [[38,39],[113,41],[133,44],[134,46.6],[114,49],[130,55],
                       [131,59],[145,60.5],[146,61.5],[49,90],[130,96],[130,103],
                       [109,150.2],[109,159],[109,169],[40,237],[33,237],[69,248]]){
    const pose=needles(t,id);
    if(needles(t+.18,id).join()===pose.join())throw Error('Frozen VU on panel '+id+' at '+t);
    if(needles(t,id).join()!==pose.join())throw Error('VU seek drift on panel '+id)
   }
  }finally{drawMeters=draw}
 });
 // Check the actual sprite and whether it remains on screen during the swipe.
 await p.evaluate(()=>{
  const draw=quad,print=ctx.fillText;
  let mouths=[],syllables=[],expression;
  ctx.fillText=function(text,...args){
   if(text==='MI...'||text==='...RA!'){
    const {e,f}=this.getTransform();
    syllables.push({text,x:e*1200/ink.width,y:f*675/ink.height})
   }
   return print.call(this,text,...args)
  };
  quad=function(key,id,x,y,w,h,...args){
   if(args.at(-1)?.id===130)expression=args.at(-1).angle;
   if(key==='v1'||key==='v2')mouths.push({key,id,x,y,w,h});
   return draw(key,id,x,y,w,h,...args)
  };
  try{
   for(const [j,at] of [95.005,98.555,102.125,105.665].entries()){
    for(const [offset,vowel] of [[-.04,''],[.09,'ee'],[.46,''],[.76,'ah']]){
     mouths=[];syllables=[];frame(at+offset);
     const m=mouths[j];
     if(mouths.length!==4||m.y<0||m.y+m.h>675||
        m.key!==(vowel?'v2':'v1')||m.id!==2*j+Number(vowel==='ah')||
        mouths.some((c,k)=>k!==j&&c.key==='v2'))throw Error('voice pose '+j+' at '+(at+offset));
     const expected=offset<0?'':vowel==='ah'?'...RA!':'MI...';
     if(syllables.map(s=>s.text).join()!==expected)throw Error('wrong syllable at '+(at+offset));
     if(expected&&(Math.abs(syllables[0].y-m.y-m.h/2)>.1||syllables[0].x<=m.x+m.w))
      throw Error('balloon detached from voice '+j)
    }
    const {ee,ah}=whispersAt[j];
    for(const [time,text] of [[ee,'MI...'],[ah-.01,'MI...'],[ah,'...RA!'],[ah+.4,'...RA!'],[ah+.7,'']]){
     syllables=[];expression=null;frame(time);
     if(expression!==(time>=beatTime(239)?null:time===ee?j:j+1))throw Error('wrong expression at '+time);
     if(syllables.map(s=>s.text).join()!==text)throw Error('syllable timing at '+time)
    }
   }
  }finally{quad=draw;ctx.fillText=print}
 });
 // Read cyan ink in source coordinates. Turning the page must erase
 // Mira's printed gaze before the mushroom reaches the new spread.
 await p.evaluate(()=>{
  function sample(beat,x,y,offset=.08){
   frame(beatTime(beat)+offset);
   const [u,v,du,dv]=gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM),uv);
   const px=(40+W*(x/1536-u%.5)/du)*cv.width/1200;
   const py=(26.5+H*(y/1024-v%.5)/dv)*cv.height/675;
   const pixels=new Uint8Array(12*12*4);
   gl.readPixels(Math.round(px)-6,cv.height-Math.round(py)-6,12,12,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   return pixels
  }
  function cyan(...args){
   const pixels=sample(...args);
   let light=0;
   for(let k=0;k<pixels.length;k+=4)
    if(pixels[k+1]>120&&pixels[k+2]>150&&pixels[k+2]>pixels[k]+80)light++;
   return light
  }
  for(const x of [542,580]){
   if(cyan(561,x,334)<4||cyan(567,x,334,0))throw Error('printed page turn '+x)
  }
  // Check the dark handset against the paper at the start, midpoint and end.
  const paperRed=beat=>sample(beat,271,297,0).filter((v,i)=>i%4===0).reduce((a,b)=>a+b,0)/144;
  const blank=paperRed(569),half=paperRed(570),printed=paperRed(571);
  if(blank-printed<50||Math.abs((blank-half)/(blank-printed)-.5)>.05||
     Math.abs(printed-paperRed(574))>3)throw Error('phone must fade over beats 569–571');
  if(cyan(567,503,312,0)||cyan(568,503,312)<5||cyan(574,503,312)<5)throw Error('ink reveal');
  for(const x of [464,545]){
   if(cyan(523,x,160,0)<5||cyan(525,x,160)<5)throw Error('orbital eye timing')
  }
 });
 // Check opacity and registration through the rupture and the final page.
 await p.evaluate(()=>{
  const draw=colony.drawImage,drawPanel=ctx.drawImage,drawCaption=captionLayer.drawImage;
  function sample(cell,width,t){
   let result;
   const layer=width===424?ctx:width===122?captionLayer:colony;
   layer.drawImage=function(img,...args){
    if(img===cells[cell]&&args[2]===width){
     const {a,b,c,d,e,f}=this.getTransform();
     result={pose:[a,b,c,d,e,f].join(),alpha:this.globalAlpha}
    }
    return (this===ctx?drawPanel:this===captionLayer?drawCaption:draw).call(this,img,...args)
   };
   frame(t);
   return result
  }
  try{
   for(const [cell,width,beat] of [
    [2,424,432],[0,355,475],[0,275,501],[0,122,517],[0,250,523],
    [0,122,527],[0,388,564],[2,483,572],[3,512,573]
   ]){
    const t=beatTime(beat);
    const before=sample(cell,width,t-.01),mid=sample(cell,width,t+.08),held=sample(cell,width,t+.17);
    if(before)throw Error('early cap at '+beat);
    if(!mid||!held||Math.abs(mid.alpha-.5)>.01||held.alpha!==1||mid.pose!==held.pose)
     throw Error('incorrect cap fade at '+beat)
   }
   // Read the composited border through a separate CPU canvas. Direct readback
   // can switch the production canvas from GPU to CPU between two samples.
   const copy=document.createElement('canvas');
   copy.width=ink.width;copy.height=ink.height;
   const capture=copy.getContext('2d',{willReadFrequently:true});
   function borderAt(t){
    capture.clearRect(0,0,ink.width,ink.height);
    ctx.drawImage=function(img,...args){
     if(img===colony.canvas){
      capture.save();capture.setTransform(this.getTransform());
      capture.globalAlpha=this.globalAlpha;
      capture.drawImage(img,...args);capture.restore()
     }
     return drawPanel.call(this,img,...args)
    };
    frame(t);
    ctx.drawImage=drawPanel;
    return new Uint32Array(capture.getImageData(0,0,ink.width,ink.height).data.buffer)
   }
   for(const move of moves.slice(-2)){
    const mid=(move.begin+move.end)/2;
    const span=move.end-move.begin;
    const border=borderAt(move.begin-.25);
    if(!border.some(Boolean))throw Error('empty border at '+move.begin);
    for(const t of [move.begin,mid-span/4,mid,mid+span/4,move.end,move.end+.25]){
     const pixels=borderAt(t);
     if(pixels.some((pixel,i)=>pixel!==border[i]))throw Error('screen border changed at '+t)
    }
    if(sample(0,122,mid))throw Error('caption cap travelled with the page');
   }
   const out=sample(2,424,beatTime(438)+.08);
   if(!out||Math.abs(out.alpha-.5)>.01||sample(2,424,beatTime(438)+.17))throw Error('rupture fade out')
  }finally{colony.drawImage=draw;ctx.drawImage=drawPanel;captionLayer.drawImage=drawCaption}
  // Removing the first cluster must change only the interior of panel 12.
  const pixels=()=>{
   frame(beatTime(432)+.3);
   return ctx.getImageData(0,0,ink.width,ink.height).data
  };
  const normal=pixels();
  let bare;
  try{
   ctx.drawImage=function(img,...args){
    if(img!==cells[2])return drawPanel.call(this,img,...args)
   };
   bare=pixels()
  }finally{ctx.drawImage=drawPanel}
  let changed=0;
  for(let k=0;k<normal.length;k+=4){
   if(normal[k]===bare[k]&&normal[k+1]===bare[k+1]&&normal[k+2]===bare[k+2]&&normal[k+3]===bare[k+3])continue;
   const x=(k/4%ink.width+.5)*1200/ink.width,y=(Math.floor(k/4/ink.width)+.5)*675/ink.height;
   if(x>1154||y>642)throw Error('first mushrooms cover the frame');
   changed++
  }
  if(!changed)throw Error('first mushrooms missing')
 });
 // The diner has one shared shout. Keep full lyric captions out of the panels.
 await p.evaluate(()=>{
  const labels=new Set(),draw=ctx.fillText,old=reading;
  ctx.fillText=function(text,...args){labels.add(text.toUpperCase());draw.call(this,text,...args)};
  try{
   // Each held drawing must have readable narration, even before speech starts.
   for(const [i,[at,,id,cap]] of story.entries()){
    const next=story[i+1]?.[0]??score.duration;
    for(const t of [at+.03,(at+next)/2]){
     labels.clear();frame(t);
     if(id==='reader'||id==='book')continue;
     const line=cap;
     if(!line||!labels.has(line))throw Error('missing narration at '+t);
     ctx.font='italic 900 26px Arial';
     if(ctx.measureText(cap).width>W-110)throw Error('caption clipped '+id)
    }
   }
   for(const [first,last] of [['studio','listen'],['line','reply'],['question','air'],['valley','join'],['alone','convert']]){
    const a=story.findIndex(row=>row[2]===first),b=story.findIndex(row=>row[2]===last);
    if(story.slice(a,b+1).some(row=>row[3]!==story[a][3]))throw Error('caption dropped at '+first)
   }
   for(const [at,expected] of [[53.9,false],[54.15,true],[57.6,true],[57.7,false],[59.5,false],[60,false]]){
    labels.clear();frame(at);
    if(labels.has('MIRA!')!==expected)throw Error('mistimed unison on the phone at '+at)
   }
   for(const [beat,line] of [[116,'PLEASE, GO AHEAD.'],[129,'WHO IS THIS?'],[239,'MIRA RECOGNIZED THE VOICES.'],
    [246,'THEY BELONGED TO FOUR OF HER REGULAR LISTENERS.'],
    [254,'I DIDN’T CALL IN!'],[262,'MY PHONE RANG TOO!'],[272,'HOW DID WE ALL...'],[284,'...GET ON THE AIR?'],
    [400,'THEN IT FOUND A WAY UP.'],[553,'YOU ARE ON THE AIR.'],[555,'JOIN US.'],[562,'TURN THE PAGE.'],[572,'BRRRIING!'],[574,'THE END?']]){
    labels.clear();frame(beatTime(beat)+.02);
    if(!labels.has(line))throw Error('missing story beat '+beat)
   }
   for(const beat of [129,133,134,136,140]){
    labels.clear();frame(beatTime(beat));
    if(labels.has('WHO IS THIS?')!==(beat<134))throw Error('Question duration at '+beat)
   }
   for(const beat of [554,555,558]){
    labels.clear();frame(beatTime(beat));
    if(!labels.has('YOU ARE ON THE AIR.')||labels.has('JOIN US.')!==(beat>=555))
     throw Error('incorrect timing for the invitation at '+beat)
   }
   for(const [j,slot] of callSlots.entries()){
    labels.clear();frame(slot[0]+.1);
    if(!labels.has(listenerSpeech[j]))throw Error("missing caller speech "+j);
    for(let k=0;k<2;k++){
     if(labels.has(callSlots[k][3])!==(k<=j))throw Error('listener narration out of sequence '+k)
    }
    ctx.font='italic 900 18px Arial';
    if(ctx.measureText(listenerLabels[j]).width+40>windows[j][2])throw Error('listener tag clipped '+j);
    listenerLabels.forEach((tag,k)=>{
     if(labels.has(tag)!==(k<=j))throw Error('listener tag out of sequence '+k)
    })
   }
   for(const [at,expected] of [[139.18,false],[139.26,true],[140.4,true],[141.3,false]]){
    labels.clear();frame(at);
    if(labels.has('IT’S US!!!')!==expected)throw Error('mistimed group balloon '+at)
   }
   for(const [beat,line] of [[16,'IT SEEMED LIKE ANY OTHER NIGHT.'],[80,'DJ MIRA VALE WAS WORKING THE LATE SHIFT.'],
    [105,'RADIO [DSS]. YOU’RE ON THE AIR.'],[527,'BACK AT RADIO [DSS]...'],[160,'TONIGHT, IT FOUND THE CABLE.'],[192,'MIRA HAD ONE LINE. FOUR CALLS CAME THROUGH AT ONCE.']]){
    labels.clear();frame(beatTime(beat)+.12);
    if(!labels.has(line))throw Error('missing call cue at '+beat)
   }
   labels.clear();frame(2);
   if(!labels.has('BELL COUNTY. OCTOBER 1986.'))throw Error('invalid opening caption');
   for(const v of score.voice){
    for(const part of v.parts||[v]){
     const t=part.start_s+.15;
     reading=-1;frame(t);
     reading=story.findLastIndex(s=>s[0]<=t);frame(t)
    }
   }
   for(const v of score.voice)for(const line of [v,...(v.parts||[])]){
    if(labels.has(line.text.toUpperCase()))throw Error('lyric on page: '+line.text)
   }
   if(!labels.has('THE FIRST ANSWER CAME FROM UNDER THE FLOOR.'))throw Error('missing story caption')
  }finally{reading=old;ctx.fillText=draw}
 });
 console.log(await p.evaluate(()=>{for(let i=0;i<story.length;i++){
 let [t]=story[i],next=story[i+1]?.[0]??score.duration;
 frame((t+next)/2);frame(next-.34)
 }
 for(let i=1;i<story.length;i++){
  if(story[i][0]<=story[i-1][0])throw Error('bad cue '+i);
  if(cueAt(sceneOf[i],story[i][0])!==i)throw Error('wrong drawing '+i);
  if(sceneOf[i]===sceneOf[i-1]){
   const {p,q,step}=camera(story[i][0]);
   if(step!==1||q.join()!==pos(sceneOf[i]).join())throw Error('move inside scene '+i)
  }
 }
 for(let i=1;i<moves.length;i++){
  if(moves[i].begin<moves[i-1].end)throw Error('overlapping moves '+i)
 }
 if(Math.abs(beatTime(422)-syncTone.start_s)>.02||Math.abs(beatTime(424)-dataBurst.start_s)>.03)
  throw Error('offbeat modem picture');
 if(moves.length!==17||sceneOf[0]!==0)throw Error('scene count');
 for(const [i,move] of moves.entries()){
  frame((move.begin+move.end)/2);
 }
 if(sceneOf[story.findIndex(s=>s[2]==='mouth')]!==sceneOf[story.findIndex(s=>s[2]==='rupture')])throw Error('camera crosses the drop');
 // The first listener enters on the pickup during the camera move.
 const pickup=moves[sceneOf[story.indexOf(callSlots[0])]];
 if(!score.voice.every(v=>story.some(row=>Math.abs(row[0]-v.start_s)<.235)||
    (v.start_s>=pickup.begin&&v.start_s<=pickup.end)))throw Error('unmatched vocal');
 if(story.some(([at,,,,beat],i)=>i&&at!==score.beats[beat]))throw Error('offbeat cut');
 for(let i=1;i<moves.length;i++){
  const {begin,end}=moves[i],{first,at}=scenes[i];
  const span=at-score.beats[story[first][4]-3];
  if(Math.abs(2*(end-begin)-span)>1e-8||Math.abs(camera(at-span/4).step-.5)>1e-8)
   throw Error('wrong swipe speed '+i);
  if(end!==at||camera(begin).step!==0||camera(end).step!==1)throw Error('offbeat camera '+i)
 }
 for(const [j,id] of voices.entries()){
  const t=netAt[id],word=score.voice.find(v=>v.start_s<=t&&t<v.end_s);
  if(!word||t<word.start_s+.74||t>word.start_s+.86||t>=word.end_s||
     celAt(id,t-.001)!==0||celAt(id,t)!==1||celAt(id,120)!==1)throw Error('lost NET accent '+id)
 }
 for(const [id,marks] of Object.entries(accents)){
  const i=story.findIndex(row=>row[2]===id);
  const end=story[i+1]?.[0]??score.duration;
  marks.forEach((beat,k)=>{
   const t=beatTime(beat);
   if(t<=story[i][0]||t>=end||celAt(id,t-.001)!==k||celAt(id,t)!==k+1)throw Error('bad pose '+id)
  });
  if(celAt(id,end-.001)!==marks.length)throw Error('pose not held '+id)
 }
 if(Object.keys(textures).length!==atlasKeys.length)throw Error('atlas count');
 if(gl.getError()!==0||Math.abs(audio.duration-score.duration)>.002)throw Error('duration or GL error');
 return [story.length,scenes.length,gl.getError(),audio.duration,Object.keys(textures).length]}));
 await p.evaluate(()=>{go(257.5);run()});await p.waitForFunction(()=>end&&!menu&&lastTime===audio.duration);
 await p.waitForFunction(()=>getComputedStyle(bar).opacity==='0');
 await shot('final');
 await p.evaluate(()=>{
  if(!gate.hidden||!audio.paused)throw Error('final panel not held');
  const draw=ctx.fillText,labels=[];
  ctx.fillText=function(text,...args){labels.push(text);draw.call(this,text,...args)};
  try{frame(score.duration)}finally{ctx.fillText=draw}
  // Sample the whole title area. Border art now covers the paper corners.
  const pixels=ctx.getImageData(ink.width*.25,ink.height*.19,ink.width*.5,ink.height*.24).data;
  let bright=0;
  for(let j=0;j<pixels.length;j+=4)if(pixels[j]>240&&pixels[j+1]>215&&pixels[j+3]>230)bright++;
  if(!labels.includes('THE END?')||bright<pixels.length*.01)throw Error('last panel obscured')
 });
 await p.keyboard.press('Space');
 await p.waitForFunction(()=>!end&&!menu&&!audio.paused&&audio.currentTime>.05&&audio.currentTime<2);
 if(errors.length)throw Error(errors.join(' '));
 console.log('Replay OK');
 await p.evaluate(()=>audio.pause());
 // The same solid paper surrounds both warm and cool scenes.
 await p.setViewportSize({width:1152,height:448});
 for(const t of [56.3,233.85]){
  await p.evaluate(t=>{go(t);bar.hidden=true},t);
  await p.waitForFunction(t=>Math.abs(lastTime-t)<.01,t);
  await p.evaluate(()=>{
   if(getComputedStyle(document.body).backgroundColor!=='rgb(235, 213, 175)'||
      Math.abs(cv.clientWidth/cv.clientHeight-16/9)>.01)throw Error('paper margins or aspect ratio')
  });
  await shot('paper-'+t)
 }
 await require('./check-mobile.cjs')(b,p.url(),screenshots)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
