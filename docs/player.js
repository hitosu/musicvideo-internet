const titleOnly=new URLSearchParams(location.search).has('title');
const start=$('start'),bar=$('bar'),gate=$('gate'),seek=$('seek');
let reading=-1,turn=null;
let end=false,timer,lastTime=-1;
function controls(){
 document.body.classList.remove('quiet');clearTimeout(timer);
 if(!menu&&(!audio.paused||end))timer=setTimeout(()=>document.body.classList.add('quiet'),2400)
}
function run(){
 reading=-1;turn=null;$('readout').hidden=true;lastTime=-1;menu=false;gate.hidden=true;bar.hidden=false;resize();
 if(end||audio.ended){audio.currentTime=0;end=false}
 audio.play().catch(e=>{if(e.name!=='AbortError'){home();$('status').textContent=e.message}});
 controls()
}
function home(){
 reading=-1;turn=null;$('readout').hidden=true;audio.pause();menu=true;gate.hidden=false;bar.hidden=true;resize();controls();
 start.textContent=end?'▶  REPLAY':audio.currentTime?'▶  RESUME':'▶  PLAY FILM'
}
function toggle(){if(menu||audio.paused)run();else audio.pause()}
function go(t){reading=-1;turn=null;$('readout').hidden=true;audio.currentTime=Math.max(0,Math.min(score.duration,t));end=false;lastTime=-1;controls()}
// Swap cels on the spot. Only crossing a scene boundary moves the camera.
function stepPanel(delta){
 const now=performance.now();
 const time=turn?turnTime(now):audio.currentTime;
 const current=reading>=0?reading:Math.max(0,story.findLastIndex(s=>s[0]<=time));
 audio.pause();
 const target=Math.max(0,Math.min(current+delta,story.length-1));
 const [begin,,id]=story[target];
 const next=story[target+1]?.[0]??score.duration;
 const t=begin+(next-begin)*(id==='turn'?.84:id==='chorus'?.18:id==='reader'?.79:['truck','diner','tv','cop','appeal','warn','listen','mouth','taken','tokyo','alone','reader','convert'].includes(id)?.68:.46);
 go(t);reading=target;
 if(sceneOf[current]!==sceneOf[target])turn={from:time,to:t,at:now};
 const label=$('readout');label.hidden=false;
 label.textContent='PANEL '+String(sceneOf[target]+1).padStart(2,'0')+' / '+scenes.length+'   ·   '+(target-scenes[sceneOf[target]].first+1)+' / '+((scenes[sceneOf[target]+1]?.first??story.length)-scenes[sceneOf[target]].first)+'   ←  →';
}
function turnTime(now){
 const v=clamp((now-turn.at)/620);
 return turn.from+(turn.to-turn.from)*v
}
$('previous').onclick=()=>stepPanel(-1);$('next').onclick=()=>stepPanel(1);
function draw(t){
 if(loaded){
  if(menu)cover(t*.001);else if(turn){
   frame(turnTime(t));if(t-turn.at>=620){turn=null;lastTime=-1}
  }else if(lastTime!==audio.currentTime){
   lastTime=audio.currentTime;frame(lastTime);seek.value=lastTime;
   $('clock').textContent=Math.floor(lastTime/60)+':'+String(Math.floor(lastTime%60)).padStart(2,'0')
  }
 }
 requestAnimationFrame(draw)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen();
 else document.documentElement.requestFullscreen?.()
}
async function boot(){
 try{
  init();
  const keys=Object.entries(atlasCounts).flatMap(([prefix,length])=>Array.from({length},(_,i)=>prefix+(i+1)));
  $('meter').max=keys.length;
  const art=keys.map(texture);
  if(titleOnly){
   document.body.classList.add('titleCard');
   await Promise.all([...art,document.fonts.ready,document.querySelector('header img').decode()]);
   const paint=()=>{resize();cover(1.6)};
   window.onresize=paint;paint();
   document.body.dataset.title='ready';
   return
  }
  if(window.localAudio)audio.src=window.localAudio;
  else{
   const res=await fetch(audio.dataset.src);
   if(!res.ok)throw Error('Missing audio');
   audio.src=URL.createObjectURL(await res.blob())
  }
  const ready=new Promise((resolve,reject)=>{
   if(audio.readyState>=2)resolve();else audio.onloadeddata=resolve;
   audio.onerror=()=>reject(Error('Soundtrack unavailable'));if(audio.error)audio.onerror()
  });
  await Promise.all([ready,...art]);
  loaded=true;seek.max=score.duration;
  $('meter').hidden=true;$('status').textContent='';start.disabled=false;home();requestAnimationFrame(draw)
 }catch(e){$('status').textContent=e.message;start.textContent='RETRY';start.disabled=false;start.onclick=()=>location.reload();console.error(e)}
}
start.onclick=run;$('menu').onclick=home;$('toggle').onclick=toggle;$('full').onclick=fullscreen;
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'Muted':'Sound'};
audio.onplay=()=>{$('toggle').textContent='Ⅱ';controls()};
audio.onpause=()=>{$('toggle').textContent='▶';controls()};
audio.onended=()=>{
 // Keep the final panel on screen until replay, seeking or Escape.
 end=true;lastTime=-1;clearTimeout(timer);
 if(bar.contains(document.activeElement))document.activeElement.blur();
 document.body.classList.add('quiet')
};
seek.oninput=()=>go(+seek.value);
$('stage').onclick=()=>{if(!menu)toggle()};
bar.addEventListener('click',e=>e.target.blur());
window.addEventListener('pointermove',controls);window.addEventListener('pointerdown',controls);
window.onresize=()=>{if(loaded){resize();lastTime=-1}};
window.onkeydown=e=>{
 if(!loaded||e.target.tagName==='BUTTON'&&e.code==='Space')return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(menu)return;
 if(e.key==='Escape')home();
 if(e.code==='KeyF')fullscreen();
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const delta=e.key==='ArrowRight'?1:-1;if(audio.paused&&!e.shiftKey)stepPanel(delta);else go(audio.currentTime+5*delta)}
};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();audio.pause()});
cv.addEventListener('webglcontextrestored',()=>location.reload());
boot();
