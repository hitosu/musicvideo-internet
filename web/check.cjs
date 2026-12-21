const {chromium}=require('playwright-core'),fs=require('node:fs');
const srv=require('child_process').spawn('python',['-m','http.server','8776','--bind','127.0.0.1','--directory','docs'],{stdio:'ignore'});
(async()=>{
 fs.mkdirSync('build',{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:960,height:540}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')console.error(e.text())});
 await p.goto(process.argv[2]||'http://127.0.0.1:8776/');
 await p.waitForFunction(()=>!document.querySelector('#start').disabled);
 console.log(await p.innerText('#status'));
 const shot=name=>p.screenshot({path:'build/'+name+'.jpg',quality:90});
 await shot('menu');
 await p.setViewportSize({width:390,height:844});
 await shot('mobile');
 await p.setViewportSize({width:960,height:540});
 await p.click('#start');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.3);
 await p.keyboard.press('Space');
 await p.evaluate(()=>audio.pause());
 for(const t of [5,7.479,10,10.7,14.589,17,20,20.7,27,31,39.5,44,45,51.2,53.9,56.2,60,62,73,74.65,82,87,88,90.5,92.6,94,95.1,95.8,96,98,98.7,99.3,99.9,102,102.2,102.9,105.8,106.4,106.6,107,107.4,109,110.6,111,113,114.5,116.5,118,120,123,127.5,128,130.7,133,136.3,137.85,138.8,139.27,139.8,141.8,142,143.3,150.8,158,159,166.2,174,182,187,188.7,189.4,190.4,191.3,191.6,192.1,192.9,194,200.1,202,207.3,208.7,213,220,222,222.55,223.5,224.8,236.3,239.8,246.1,247.8,251,253.4,254.4,254.9,255.8,256.8]){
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
   const m=quad('p3',2,0,0,W,H,1,0,1,1.11,px,py,
     {id:11,source:[268,212],angle:1,travel:0,strength:0});
   const [u,v,du,dv]=gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM),uv);
   for(const [x,y] of [[267.6,211.5],[527.6,223.8]]){
    const sx=(x/1536-u)*W/du,sy=(.5+y/1024-v)*H/dv;
    if(Math.hypot(sx-(m[0]*x+m[4]),sy-(m[3]*y+m[5]))>.01)throw Error('plate crop drift');
   }
  };
  for(const sign of [-1,1])checkPoint(.013*sign,.04*sign);
  // Isolate angular motion. All pixels outside the two apertures must be stationary.
  const spin=angle=>{
   clear();
   const m=quad('p3',2,0,0,1200,675,1,0,1,1,0,0,{id:11,source:[268,212],angle,travel:0,strength:0});
   const pixels=new Uint8Array(cv.width*cv.height*4);
   gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   return {pixels,m}
  };
  const {pixels,m}=spin(0);
  for(const angle of [.26,.53,1.51]){
   const next=spin(angle).pixels,diff=[0,0];
   for(let j=0;j<pixels.length;j+=4){
    if(Math.abs(pixels[j]-next[j])<6)continue;
    const x=((j/4%cv.width+.5)*1200/cv.width-m[4])/m[0];
    const y=((cv.height-Math.floor(j/4/cv.width)-.5)*675/cv.height-m[5])/m[3];
    if(Math.hypot(x-267.6,y-211.5)<34)diff[0]++;
    else if(Math.hypot(x-527.6,y-223.8)<32)diff[1]++;
    else throw Error('cassette housing turned');
   }
   if(Math.min(...diff)<100)throw Error('cassette stalled')
  }
 });
 // Exercise the actual plate choices, including backwards seeks across the two pose changes.
 await p.evaluate(()=>{
  const draw=quad,seen=[];
  const oldSprout=printSprout,edges=[];
  printSprout=function(...args){if(args[5]>0)edges.push(args[0]);oldSprout(...args)};
  quad=function(...args){
   const fx=args.at(-1);
   if(fx?.id)seen.push(fx.id);
   return draw(...args)
  };
  try{
   for(const [beat,plates] of [
      [239,[49,77,73,75,79]],[242,[49,78,73,75,79]],[250,[49,78,74,75,79]],
      [258,[49,78,74,76,79]],[266,[49,78,74,76,80]],
      [43,[57,58]],[44,[57,85]],[46,[57,58]],
      [272,[46,61]],[284,[46,88]],[286,[46,63]],[292,[65]],[293,[83]],
      [304,[81,64]],[306,[17]],[310,[82]],[312,[82]],[316,[82,18]],[320,[46]],
      [354,[21,86]],[400,[87]],[416,[53,11]],[422,[68]],[424,[84]],[429,[37]],[432,[25]],[440,[26]],
      [527,[40,33]],[552,[69]],[560,[71]],[568,[72]],
      [500,[32,56,54]],[496,[32,55]],[498,[32,55,54]],[504,[32,31]]]){
    seen.length=edges.length=0;frame(beatTime(beat)+.01);
    if(beat<432&&edges.length)throw Error('early page breach');
    if(beat===552&&(!edges.includes(0)||!edges.includes(1)))throw Error('missing colonies');
    if(seen.join()!==plates.join())throw Error('wrong artwork at beat '+beat+': '+seen)
   }
  }finally{quad=draw;printSprout=oldSprout}
 });
 // Check the actual sprite and whether it remains on screen during the swipe.
 await p.evaluate(()=>{
  const draw=quad;
  let mouths=[];
  quad=function(key,id,x,y,w,h,...args){
   if(key==='v1'||key==='v2')mouths.push({key,id,y,h});
   return draw(key,id,x,y,w,h,...args)
  };
  try{
   for(const [j,at] of [95.005,98.555,102.125,105.665].entries()){
    for(const [offset,vowel] of [[-.04,''],[.09,'ee'],[.46,''],[.76,'ah']]){
     mouths=[];frame(at+offset);
     const m=mouths[j];
     if(mouths.length!==4||m.y<0||m.y+m.h>675||
        m.key!==(vowel?'v2':'v1')||m.id!==2*j+Number(vowel==='ah')||
        mouths.some((c,k)=>k!==j&&c.key==='v2'))throw Error('voice pose '+j+' at '+(at+offset))
    }
   }
  }finally{quad=draw}
 });
 // The last printed panel must still contain both cyan eyes after the tear.
 await p.evaluate(()=>{
  for(const [beat,xs] of [[561,[542,570]],[569,[548,575]]]){
   frame(beatTime(beat));
   const [u,v,du,dv]=gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM),uv);
   for(const x of xs){
    const px=(40+W*((beat===561?0:.5)+x/1536-u)/du)*cv.width/1200;
    const py=(26.5+H*(.5+337/1024-v)/dv)*cv.height/675;
    const pixels=new Uint8Array(12*12*4);
    gl.readPixels(Math.round(px)-6,cv.height-Math.round(py)-6,12,12,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    let light=0;
    for(let k=0;k<pixels.length;k+=4)
     if(pixels[k+1]>120&&pixels[k+2]>150&&pixels[k+2]>pixels[k]+80)light++;
    if(light<4)throw Error('missing blue eye on printed page '+beat+' at '+x+' '+light)
   }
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
    [0,122,527],[0,122,552],[0,122,560],[0,388,564],[2,483,572],[3,512,573]
   ]){
    const t=beatTime(beat);
    const before=sample(cell,width,t-.01),mid=sample(cell,width,t+.08),held=sample(cell,width,t+.17);
    // At 552 the old caption dissolves right up to the cut.
    if(beat===552){
     if(!before||before.alpha>.02||before.pose===mid?.pose||sample(cell,width,t))
      throw Error('caption cap jumped across the cut')
    }else if(before)throw Error('early cap at '+beat);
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
     const line=id==='reader'&&celAt(id,t)===2?'THE END?':cap;
     if(!line||!labels.has(line))throw Error('missing narration at '+t);
     ctx.font='italic 900 26px Arial';
     if(ctx.measureText(cap).width>W-110)throw Error('caption clipped '+id)
    }
   }
   for(const [first,last] of [['lines','tape'],['reel','listen'],['replay','reply'],['air','signal'],['rupture','wave']]){
    const a=story.findIndex(row=>row[2]===first),b=story.findIndex(row=>row[2]===last);
    if(story.slice(a,b+1).some(row=>row[3]!==story[a][3]))throw Error('caption dropped at '+first)
   }
   for(const [beat,line] of [[132,'MIRA!'],[137,'WHO IS THIS?'],[254,'NONE OF THEM HAD CALLED.'],[284,'SHE PLAYED THE TAPE ON THE AIR.'],
    [400,'TWO TOWNS. ONE FREQUENCY.'],[553,'WE HEAR YOU.'],[571,'BRRRIING!'],[574,'THE END?']]){
    labels.clear();frame(beatTime(beat)+.02);
    if(!labels.has(line))throw Error('missing story beat '+beat)
   }
   for(const [at,expected] of [[139.18,false],[139.26,true],[140.4,true],[141.3,false]]){
    labels.clear();frame(at);
    if(labels.has('IT’S US!!!')!==expected)throw Error('mistimed group balloon '+at)
   }
   labels.clear();frame(beatTime(80)+.02);
   if(!labels.has('DSS RADIO, BELL COUNTY.'))throw Error('station credit');
   labels.clear();frame(2);
   if(!labels.has('SOMEWHERE IN BELL COUNTY, OCTOBER 1986\u2026'))throw Error('invalid opening caption');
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
   if(!labels.has('INSIDE THE ROUTE 9 DINER…'))throw Error('missing story caption')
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
 if(Object.keys(textures).length!==Object.values(atlasCounts).reduce((a,b)=>a+b))throw Error('atlas count');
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
  const pixels=ctx.getImageData(ink.width*.25,ink.height*.38,ink.width*.5,ink.height*.24).data;
  let bright=0;
  for(let j=0;j<pixels.length;j+=4)if(pixels[j]>240&&pixels[j+1]>215&&pixels[j+3]>230)bright++;
  if(!labels.includes('THE END?')||bright<pixels.length*.01)throw Error('last panel obscured')
 });
 await p.keyboard.press('Space');
 await p.waitForFunction(()=>!end&&!menu&&!audio.paused&&audio.currentTime>.05&&audio.currentTime<2);
 if(errors.length)throw Error(errors.join(' '));
 console.log('Replay OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
