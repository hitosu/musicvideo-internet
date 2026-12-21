// DSS playback policy. Keep fullscreen, audio and screen power independent.
const mobileScreen=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||
 navigator.userAgentData?.mobile||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);
const root=document.documentElement,fullButton=$('full');
const nativeFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
let orientationRequested=false,windowMode=false;

function fitPlayer(){
 const expanded=nativeFull()||windowMode;
 document.body.classList.toggle('sideways',!!mobileScreen&&expanded&&!menu&&innerHeight>innerWidth);
 if(loaded){resize();lastTime=-1}
}
function updateFullscreen(){
 const expanded=nativeFull()||windowMode;
 fullButton.setAttribute('aria-pressed',String(expanded));
 fullButton.title=expanded?'Exit fullscreen':'Fullscreen';
 fullButton.setAttribute('aria-label',fullButton.title);
 if(nativeFull()&&mobileScreen&&!orientationRequested&&screen.orientation?.lock){
  orientationRequested=true;
  try{screen.orientation.lock('landscape').catch(()=>{})}catch{/* CSS handles portrait. */}
 }else if(!nativeFull()&&orientationRequested){
  orientationRequested=false;
  try{screen.orientation.unlock()}catch{}
 }
 fitPlayer()
}
async function fullscreen(enterOnly=false){
 if(nativeFull()||windowMode){
  if(enterOnly)return;
  windowMode=false;
  if(nativeFull()){
   try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
  }
 }else{
  try{await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}
  catch{
   // Some phones only allow native fullscreen for a single video element.
   // Keep both comic canvases and the controls together in the visible viewport.
   windowMode=!!mobileScreen&&!menu
  }
 }
 updateFullscreen()
}
for(const event of ['fullscreenchange','webkitfullscreenchange']){
 document.addEventListener(event,()=>{
  windowMode=false;
  updateFullscreen();
  if(needsScreen())syncScreen()
 })
}
window.addEventListener('resize',fitPlayer);

// As in DSS Auto, back up the native lock on Android and on browsers with
// no working Wake Lock API. A silent 2 fps stream needs no camera or audio.
const cinema=$('cinema'),androidScreen=/Android/i.test(navigator.userAgent);
const mediaSupported=!/^Win/i.test(navigator.platform)&&window.MediaStreamTrackGenerator&&window.VideoFrame;
let mediaSession,mediaTimer,mediaFailed=false;
function stopMedia(){
 clearTimeout(mediaTimer);mediaTimer=null;
 if(!mediaSession)return;
 const {track,writer,timer}=mediaSession;
 mediaSession=null;clearInterval(timer);
 cinema.pause();cinema.srcObject=null;
 writer.close().catch(()=>{});track.stop()
}
function startMedia(){
 mediaTimer=null;
 if(!needsScreen()||mediaSession)return;
 try{
  const track=new MediaStreamTrackGenerator({kind:'video'}),writer=track.writable.getWriter();
  const session=mediaSession={track,writer};
  const failed=()=>{if(mediaSession===session){mediaFailed=true;stopMedia()}};
  track.onended=failed;
  cinema.muted=true;cinema.srcObject=new MediaStream([track]);
  const pixels=new Uint8Array(16*16*4);
  function tick(){
   if(writer.desiredSize<=0)return;
   const frame=new VideoFrame(pixels,{format:'RGBX',codedWidth:16,codedHeight:16,timestamp:Math.round(performance.now()*1000)});
   writer.write(frame).catch(failed).finally(()=>frame.close())
  }
  tick();session.timer=setInterval(tick,500);
  cinema.play().catch(failed)
 }catch{mediaFailed=true;stopMedia()}
}
function mediaBackup(enabled){
 if(!enabled){stopMedia();return}
 if(mediaSupported&&!mediaFailed&&!mediaSession&&!mediaTimer)mediaTimer=setTimeout(startMedia,1300)
}

let screenLock=null,requestingLock=false,lockRetry;
function needsScreen(){return !menu&&!audio.paused&&!audio.ended&&!document.hidden}
async function syncScreen(){
 clearTimeout(lockRetry);
 if(!needsScreen()){
  stopMedia();
  const old=screenLock;screenLock=null;
  if(old)await old.release().catch(()=>{});
  return
 }
 mediaBackup(androidScreen||!navigator.wakeLock);
 if(screenLock||requestingLock||!navigator.wakeLock)return;
 requestingLock=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!needsScreen()){await lock.release();return}
  screenLock=lock;
  lock.addEventListener('release',()=>{
   if(screenLock!==lock)return;
   screenLock=null;
   if(needsScreen()){
    mediaBackup(true);
    lockRetry=setTimeout(syncScreen,3000)
   }
  },{once:true})
 }catch{if(needsScreen())mediaBackup(true)}
 finally{requestingLock=false}
}
audio.addEventListener('play',()=>{mediaFailed=false;syncScreen()});
audio.addEventListener('pause',syncScreen);
audio.addEventListener('ended',syncScreen);
function suspendPlayer(){audio.pause();syncScreen()}
window.addEventListener('pagehide',suspendPlayer);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspendPlayer();
 else{fitPlayer();syncScreen()}
});
