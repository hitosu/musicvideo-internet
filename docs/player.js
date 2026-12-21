const titleOnly=new URLSearchParams(location.search).has('title');
const start=$('start'),bar=$('bar'),gate=$('gate'),seek=$('seek');
const sound=$('sound'),soundButton=$('soundButton'),soundPanel=$('soundPanel'),volume=$('volume'),mute=$('mute');
let audibleLevel=audio.volume||1;
let reading=-1,turn=null;
let end=false,timer,lastTime=-1;
function controls(){
 document.body.classList.remove('quiet');clearTimeout(timer);
 if(!menu&&soundPanel.hidden&&(!audio.paused||end))timer=setTimeout(()=>document.body.classList.add('quiet'),2400)
}
function run(){
 const expand=menu&&mobileScreen;
 reading=-1;turn=null;$('readout').hidden=true;lastTime=-1;menu=false;gate.hidden=true;bar.hidden=false;fitPlayer();
 if(end||audio.ended){audio.currentTime=0;end=false}
 audio.play().catch(e=>{if(e.name!=='AbortError'){home();$('status').textContent=e.message}});
 if(expand)void fullscreen(true);
 controls()
}
function home(){
 if(!soundPanel.hidden)showSound(false);
 reading=-1;turn=null;$('readout').hidden=true;audio.pause();menu=true;gate.hidden=false;bar.hidden=true;fitPlayer();controls();
 if(mobileScreen&&(nativeFull()||windowMode))void fullscreen();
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
 const hold={turn:.84,chorus:.18,reader:.79,earth:.69,listen:.26,fork:.74,ear:.82};
 const late=['truck','diner','tv','cop','studio','caller','mouth','tokyo','convert'];
 const t=begin+(next-begin)*(hold[id]??(late.includes(id)?.68:.46));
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
async function boot(){
 try{
  init();
  const keys=titleOnly?['p1','s2','s3','s6','p33']:atlasKeys;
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
start.onclick=run;$('menu').onclick=home;$('toggle').onclick=toggle;fullButton.onclick=()=>fullscreen();
function showSound(open){
 soundPanel.hidden=!open;
 soundButton.setAttribute('aria-expanded',String(open));
 controls()
}
function syncVolume(){
 if(audio.volume>0)audibleLevel=audio.volume;
 const percent=audio.muted?0:Math.round(audio.volume*100);
 volume.value=percent;
 volume.setAttribute('aria-valuetext',percent+'%');
 $('level').textContent=percent+'%';
 mute.textContent=percent?'Mute':'Unmute';
 soundButton.dataset.level=percent>50?'high':percent?'low':'off';
 soundButton.title=percent?'Volume: '+percent+'%':'Volume: muted'
}
soundButton.onclick=()=>showSound(soundPanel.hidden);
volume.oninput=()=>{
 audio.volume=volume.valueAsNumber/100;
 audio.muted=audio.volume===0;
 syncVolume()
};
mute.onclick=()=>{
 if(!audio.volume)audio.volume=audibleLevel;
 audio.muted=!audio.muted;
 syncVolume()
};
audio.addEventListener('volumechange',syncVolume);
syncVolume();
document.addEventListener('click',e=>{
 if(soundPanel.hidden||sound.contains(e.target))return;
 showSound(false);
 // Dismiss the panel without also pausing the movie.
 if($('stage').contains(e.target))e.stopPropagation()
},true);
sound.addEventListener('focusout',e=>{
 if(e.relatedTarget&&!sound.contains(e.relatedTarget))showSound(false)
});
audio.onplay=()=>{$('toggle').textContent='Ⅱ';controls()};
audio.onpause=()=>{$('toggle').textContent='▶';controls()};
audio.onended=()=>{
 // Keep the final panel on screen until replay, seeking or Escape.
 showSound(false);end=true;lastTime=-1;clearTimeout(timer);
 if(bar.contains(document.activeElement))document.activeElement.blur();
 document.body.classList.add('quiet')
};
seek.oninput=()=>go(+seek.value);
$('stage').onclick=()=>{if(!menu)toggle()};
bar.addEventListener('click',e=>{
 if(e.detail&&soundPanel.hidden)e.target.closest('button,input')?.blur()
});
window.addEventListener('pointermove',controls);window.addEventListener('pointerdown',controls);
window.onkeydown=e=>{
 if(!soundPanel.hidden&&e.key==='Escape'){
  e.preventDefault();showSound(false);soundButton.focus();return
 }
 if(e.target===volume||!loaded||e.target.tagName==='BUTTON'&&e.code==='Space')return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(menu)return;
 if(e.key==='Escape')home();
 if(e.code==='KeyF')fullscreen();
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const delta=e.key==='ArrowRight'?1:-1;if(audio.paused&&!e.shiftKey)stepPanel(delta);else go(audio.currentTime+5*delta)}
};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();audio.pause()});
cv.addEventListener('webglcontextrestored',()=>location.reload());
boot();
