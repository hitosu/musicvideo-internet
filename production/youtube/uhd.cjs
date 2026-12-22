const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const folder='build/production/uhd';
fs.mkdirSync(folder,{recursive:true});
const fps=60, leader=3, stride=600;
const test=process.argv.includes('--test');
const encodeHz=30;
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-accelerated-2d-canvas','--force-high-performance-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--force-color-profile=srgb']});
 try{
 const p=await b.newPage({viewport:{width:3840,height:2160}});
 p.on('pageerror',e=>console.error(e.message));
 await p.goto(pathToFileURL(path.resolve('build/INTERNET.html')).href);
 await p.waitForFunction(()=>loaded,null,{timeout:60000});
 const total=await p.evaluate(async({card,fps,leader,encodeHz,test})=>{
  menu=false;audio.pause();lastTime=0;screenScale=3.2;
  const W=3840,H=2160;
  for(const el of [cv,ink]){el.width=W;el.height=H}
  gl.viewport(0,0,W,H);
  if(gl.drawingBufferWidth!==W||gl.drawingBufferHeight!==H)throw Error('Undersized viewport');
  const title=new Image();title.src=card;await title.decode();
  if(title.naturalWidth!==W||title.naturalHeight!==H)throw Error('Title dimensions');
  const surface=document.createElement('canvas');surface.width=W;surface.height=H;
  const g=surface.getContext('2d',{alpha:false});
  // Offline sampling clock and hardware input clock are independent.
  const opts={codec:'avc1.640034',width:W,height:H,framerate:encodeHz,bitrate:45000000,hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(opts)).supported)throw Error('Missing AVC encoder');
  const stamp=i=>Math.round(i*1e6/encodeHz);
  let queue=[],next=0,error;
  const enc=new VideoEncoder({output:chunk=>{
   if(chunk.timestamp!==stamp(next))error='Out of order: '+chunk.timestamp+' at '+next;
   const a=new Uint8Array(chunk.byteLength);chunk.copyTo(a);queue.push(a);next++
  },error:e=>error=e.message});
  enc.configure(opts);
  window.batch=async(start,end)=>{
   if(next!==start)throw Error('Lost frames');
   for(let i=start;i<end;i++){
    if(error||gl.isContextLost())throw Error(error||'Graphics context lost');
    const t=test?([ -1,0,22.17,45,142,213,257 ][Math.floor(i/30)]+(i%30)/fps):i/fps-leader;
    if(t<0)g.drawImage(title,0,0);
    else{frame(t);g.drawImage(cv,0,0);g.drawImage(ink,0,0)}
    const f=new VideoFrame(surface,{timestamp:stamp(i),duration:stamp(i+1)-stamp(i)});
    enc.encode(f,{keyFrame:i%(fps*2)===0||i===fps*leader||i===start||(test&&i%30===0)});f.close();
    while(enc.encodeQueueSize>6&&!error)await new Promise(r=>setTimeout(r,2))
   }
   await enc.flush();
   if(error||next!==end||queue.length!==end-start)throw Error(error||'Output count '+queue.length+' at '+end);
   const blob=new Blob(queue);queue=[];
   return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)})
  };
  return test?210:Math.ceil(score.duration*fps)+leader*fps
 },{card:'data:image/png;base64,'+fs.readFileSync('build/exports/INTERNET-title.png','base64'),fps,leader,encodeHz,test});
 const start=Date.now();
 for(let k=0;k<total;k+=stride){
   const stop=Math.min(k+stride,total);
   const name=folder+'/'+(test?'check':String(k).padStart(5,'0'))+'.h264';
   const fd=fs.openSync(name+'.part','w');
   try{
    for(let j=k;j<stop;j+=60){
     const bytes=await p.evaluate(([start,end])=>batch(start,end),[j,Math.min(j+60,stop)]);
     fs.writeFileSync(fd,Buffer.from(bytes,'base64'))
    }
   }finally{fs.closeSync(fd)}
   fs.renameSync(name+'.part',name);
   console.log(stop+'/'+total,Math.round((Date.now()-start)/1000)+'s',name)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
