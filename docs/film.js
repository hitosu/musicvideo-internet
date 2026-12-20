'use strict';
const $=id=>document.getElementById(id),audio=$('track'),cv=$('view'),ink=$('ink'),ctx=ink.getContext('2d');
const gl=cv.getContext('webgl2',{alpha:false,antialias:false}),textures={};
let menu=true,loaded=false,screenScale=1;
function resize(){
 screenScale=Math.min(titleOnly?3.2:2,Math.max(1,cv.clientWidth*devicePixelRatio/1200));
 for(const el of [cv,ink]){el.width=Math.round(1200*screenScale);el.height=Math.round(675*screenScale)}
 gl.viewport(0,0,cv.width,cv.height)
}
function shader(kind,src){
 const s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
}
let rect,uv,light,plateFx,origin,ignition,slant;
let edgeArt,stationArt,storyLight;
function init(){
 if(!gl)throw Error('WebGL 2 unavailable. Enable hardware acceleration.');
 resize();
 const pg=gl.createProgram();
 gl.attachShader(pg,shader(gl.VERTEX_SHADER,`
 uniform vec4 rect,uv;out vec2 coord;out vec2 local;
 void main(){
 vec2 v=vec2(gl_VertexID%2,gl_VertexID/2);
 local=v;coord=uv.xy+uv.zw*v;
 gl_Position=vec4((rect.xy+rect.zw*v)/vec2(600.,-337.5)+vec2(-1.,1.),0.,1.);
 }`));
 gl.attachShader(pg,shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D art; uniform vec3 light;in vec2 coord;in vec2 local;uniform float slant;out vec4 color;
 // Anchor effects to the ink in one 768 x 512 cell, before pan and crop.
 uniform vec4 plateFx;  // plate number, rotation, wave position, strength
 uniform vec2 origin;
 uniform float ignition;
 uniform vec2 storyLight;
 vec4 reel(vec4 base,vec2 p,vec2 axle,vec2 radius,float angle,vec2 size){
  vec2 d=(p-axle)/radius;
  float dist=dot(d,d);
  if(dist>=1.)return base;
  float c=cos(angle),s=sin(angle);
  vec2 offset=(mat2(c,-s,s,c)*d-d)*radius;
  vec4 spin=textureLod(art,coord+offset/size,0.);
  return mix(spin,base,smoothstep(.82,1.,dist));
 }
 // The cassette shell, ring and centre pin never turn. Only six lugs
 // rotate in the local plane of each aperture, under stationary lighting.
 vec4 spindle(vec4 ink,vec2 p,vec2 axle,vec2 axes,float angle,vec2 size){
  vec2 d=(p-axle)/axes;
  float r=length(d);
  if(r>1.045||r<.53)return ink;
  vec2 dir=d/r;
  float yaw=atan(d.y,d.x)-angle;
  float sector=mod(yaw+.523599,1.047198)-.523599;
  vec2 q=vec2(cos(sector),sin(sector))*r;
  float edge=max(abs(q.y)-.125,.735-q.x);
  // Sample only fixed ink from the dark centre and the worn rim.
  vec3 well=textureLod(art,coord+(dir*.58-d)*axes/size,0.).rgb;
  vec3 rim=textureLod(art,coord+(dir*1.125-d)*axes/size,0.).rgb;
  float grain=fract(52.982*fract(dot(floor(p),vec2(.06711,.00584))))-.5;
  vec3 dark=mix(well,vec3(.016,.022,.056),.76)+grain*.037;
  vec3 tooth=mix(vec3(.465,.396,.57),rim,.39)+grain*.115;
  tooth+=vec3(.12,.14,.16)*(1.-smoothstep(.0,.047,abs(edge+.026)))*(.55-dir.y*.4);
  vec3 metal=mix(dark,tooth,1.-smoothstep(-.024,.024,edge));
  return mix(ink,vec4(metal,1.),smoothstep(.53,.69,r)*(1.-smoothstep(.985,1.045,r)));
 }
 // All three drawings share p18. Map Mara's actual portrait (69) onto
 // the lower right panel in both book poses, behind the thumb and torn paper.
 vec4 printedPanel(vec4 page,vec2 p,vec2 size,bool torn,inout float printMask){
  vec2 q=p-vec2(378.,280.);
  if(q.x<6.||q.x>250.||q.y<6.||q.y>167.)return page;
  float t=clamp((q.y-9.)/145.,0.,1.);
  float left=torn?16.:8.;
  float right=(torn?226.:222.)+23.*t;
  float u=(q.x-left)/(right-left);
  float fold=pow(1.-clamp(u,0.,1.),7.);
  float top=torn?9.:11.-3.5*u+1.4*fold;
  float bottom=(torn?145.:146.)+6.*u+19.*fold;
  float v=(q.y-top)/(bottom-top);
  float edge=min(min(q.x-left,right-q.x),min(q.y-top,bottom-q.y));
  if(edge<=0.)return page;
  float thumb=torn?195.+.32*q.y+22.*smoothstep(14.,52.,q.y):
                    213.+.008*pow(abs(q.y-12.),2.);
  edge=min(edge,thumb-q.x);
  if(torn){
   float rip=16.+83.*exp(-q.y*.032);
   rip+=18.*smoothstep(37.,45.,q.y)*(1.-smoothstep(45.,67.,q.y));
   edge=min(edge,q.x-rip);
  }
  vec2 pos=vec2(13.+742.*u,30.+443.*v);
  vec3 ink=textureLod(art,pos/size,1.65).rgb;
  // Keep the warm desk lamp and subsequent cyan cast on the printed page.
  ink*=torn?vec3(.74,.84,.98):vec3(.94,.81,.78);
  ink+=vec3(.025,.009,.012)+.037*(fract(sin(dot(floor(p),vec2(12.9,78.2)))*43758.)-.5);
  float cover=smoothstep(.0,1.25,edge);
  if(torn){
   // Preserve the luminous strands leading out of the paper into the hand.
   float strand=smoothstep(.34,.57,page.g-page.r)*smoothstep(.45,.74,page.b);
   float contact=max(1.-smoothstep(46.,60.,q.y),smoothstep(134.,180.,q.x));
   cover*=1.-strand*contact*.72;
  }
  printMask=cover;
  return mix(page,vec4(ink,1.),cover);
 }
 void main(){
 vec4 c=texture(art,coord);
 if(local.x<max(slant,0.)-slant*local.y)discard;
 vec2 size=vec2(textureSize(art,0));
 vec2 p=fract(coord*2.)*size*.5;
 float a=plateFx.y,printMask=0.;
 if(plateFx.x==71.||plateFx.x==72.){
  c=printedPanel(c,p,size,plateFx.x==72.,printMask);
 }else if(plateFx.x==11.){
  c=spindle(c,p,vec2(267.6,211.5),vec2(31.6,30.9),a,size);
  c=spindle(c,p,vec2(527.6,223.8),vec2(29.1,29.6),a*.94,size);
 }else if(plateFx.x==38.){
  c=reel(c,p,vec2(55.,276.),vec2(36.,46.),a,size);
  c=reel(c,p,vec2(127.,278.),vec2(30.,41.),a*1.13,size);
 }else if(plateFx.x==8.){
  // Match the warmer telephone panel to the inks of the preceding studio shot.
  float warm=smoothstep(.06,.46,c.r-c.b)*smoothstep(.05,.25,c.g-c.b);
  c.rgb*=mix(vec3(.84,.90,1.),vec3(.71,.76,1.08),warm);
  c.rgb+=vec3(.0,.006,.052)*c.r;
  c=reel(c,p,vec2(625.,364.),vec2(7.,7.),a,size);
  c=reel(c,p,vec2(680.,363.),vec2(7.,7.),a*.94,size);
 }else if(plateFx.x==9.){
  c=reel(c,p,vec2(532.,400.),vec2(7.,9.),a,size);
  c=reel(c,p,vec2(582.,395.),vec2(7.,9.),a*.94,size);
 }
 // Borrow lit panes from the reflected facade so every mullion and ripple
 // is made of the same printed marks as the rest of the street.
 if(plateFx.x==57.&&storyLight.y>0.&&p.x<290.&&p.y>300.){
  vec2 d=vec2(0.);
  if(abs(p.x-133.)<6.&&abs(p.y-340.)<11.)d=vec2(28.,-6.);
  if(abs(p.x-180.)<6.&&abs(p.y-331.)<11.)d=vec2(-19.,3.);
  if(abs(p.x-183.)<16.&&abs(p.y-385.)<27.)d=vec2(33.,-11.);
  if(abs(p.x-268.)<6.&&abs(p.y-343.)<12.)d=vec2(16.,-5.);
  if(d.x!=0.){
   vec3 pane=textureLod(art,coord+d/size,0.).rgb;
   float lit=smoothstep(.18,.74,pane.r-pane.b)*pane.r;
   c.rgb+=storyLight.y*lit*vec3(.08,.82,1.);
  }
 }
 // Keep cyan under the skin until the pulse reaches each wrist.
 if(plateFx.x==72.&&p.y>232.&&(p.x<205.||p.x>570.)){
  vec2 hand=p.x<205.?vec2(p.x,p.y):vec2(768.-p.x,p.y);
  float skin=smoothstep(228.,252.,p.y)*(1.-smoothstep(170.,210.,hand.x));
  float veins=smoothstep(.06,.44,c.g-c.r)*smoothstep(.12,.35,c.b-c.r);
  float path=length((hand-vec2(167.,280.))*vec2(.83,1.))/206.;
  float wave=smoothstep(path-.10,path+.08,storyLight.x*1.3-.14);
  vec3 warm=textureLod(art,coord-vec2(.5,0.),1.).rgb;
  c.rgb=mix(c.rgb,warm*vec3(.78,.87,1.03),skin*veins*(1.-wave));
  c.rgb+=vec3(.04,.37,.5)*skin*veins*wave*(1.-wave)*4.;
 }
 float glow=smoothstep(.04,.55,c.b-c.r)*smoothstep(.18,.95,c.g);
 // Only inked cyan structures carry a pulse. Nothing is drawn across empty areas.
 float power=light.y;
 if(plateFx.w>0.){
  float phase=abs(fract((length(p-origin)-plateFx.z)/390.+.5)-.5);
  float crest=1.-smoothstep(.0,.22,phase);
  power+=plateFx.w*(crest*1.25-.33);
 }
 // Reveal light in the printed ink from the crack to the caps,
 // out from the vanishing point, or out through the crowd.
 if(ignition<1.){
  float reach=plateFx.x==41.?(origin.y-p.y)/285.:length(p-origin)/480.;
  if(plateFx.x==84.)reach=dot(abs(p-origin),vec2(1.,.86))/540.;
  // The ink already glows before the real mushroom lights up.
  float on=max(printMask,smoothstep(reach-.08,reach+.08,ignition*1.38-.29));
  if(plateFx.x==84.||plateFx.x==83.){
   float unlit=smoothstep(.09,.36,c.b-c.r)*(1.-on);
   c.rgb=mix(c.rgb,vec3(.055,.044,.095)+c.rgb*.10,unlit);
  }else c.rgb*=1.-glow*(1.-on)*.78;
  power=power*on+2.3*on*(1.-on);
 }
 color=vec4(c.rgb*light.x+vec3(.07,.62,1.)*glow*power,c.a*light.z);
 }`));
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
 gl.useProgram(pg);[rect,uv,light,plateFx,origin,ignition]=['rect','uv','light','plateFx','origin','ignition'].map(n=>gl.getUniformLocation(pg,n));
 slant=gl.getUniformLocation(pg,'slant');
 storyLight=gl.getUniformLocation(pg,'storyLight');
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
}
async function texture(key){
 const img=new Image();img.src=window.localArt?.[key]||'art/'+key+'.webp';await img.decode();
 if(key==='s8')edgeArt=img;
 if(key==='p22')stationArt=img;
 const tex=textures[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 $('meter').value++;$('status').textContent='Inking pages  /  '+$('meter').value+' of '+$('meter').max;
}
function quad(key,id,x,y,w,h,gain=1,blue=0,alpha=1,zoom=1,dx=0,dy=0,fx=null,reverse=false){
 gl.bindTexture(gl.TEXTURE_2D,textures[key]);
 // Each whisper sheet has four rows of wide strips, all other sheets use two.
 const row=key.startsWith('v')?.25:.5;
 const u=.489/zoom*Math.min(1,w*row/(.75*h)),v=u*1.5*h/w;
 const left=.25-u/2+dx,top=row/2-v/2+dy;
 gl.uniform4f(rect,x,y,w,h);gl.uniform4f(uv,(id%2)*.5+left+(reverse?u:0),Math.floor(id/2)*row+top,reverse?-u:u,v);
 gl.uniform1f(slant,(fx?.slant??0)/w);
 gl.uniform1f(ignition,fx?.ignition??1);
 if(fx){
  gl.uniform4f(plateFx,fx.id,fx.angle,fx.travel,fx.strength);
  gl.uniform2f(origin,...fx.source)
 }else gl.uniform4f(plateFx,0,0,0,0);
 gl.uniform3f(light,gain,blue,alpha);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 // Exact inverse of the UV crop. Canvas props use source pixels, not screen pixels.
 if(fx)return [w/(1536*u),0,0,h/(1024*v),-left*w/u,-top*h/v]
}
function clear(){
 gl.disable(gl.SCISSOR_TEST);gl.clearColor(.92,.83,.68,1);gl.clear(gl.COLOR_BUFFER_BIT);
 ctx.setTransform(ink.width/1200,0,0,ink.height/675,0,0);ctx.clearRect(0,0,1200,675)
}
function cover(t){
 clear();quad('p1',0,0,0,1200,675,.81,0,1,1.04,.008*Math.sin(t*.19));
 quad('s3',0,570+10*Math.sin(t*.28),-15,1060,710,1,.25+.14*Math.sin(t));
 quad('s2',2,480+9*Math.sin(t*.32),163,800,534);
 quad('s6',3,879,419+6*Math.sin(t*.56),436,292,1,.23)
}
const W=1120,H=622,X=1162,Y=660;
function pos(i){return [(i%4===1||i%4===2)?X:0,Math.floor(i/2)*Y]}
// Use the last half of each three-beat window, landing on the same attack.
const moves=scenes.map(({first,at},i)=>({
 begin:i?(beatTime(story[first][4]-3)+at)/2:0,end:at
}));
function camera(t){
 const i=Math.max(0,moves.findLastIndex(move=>move.begin<=t));
 const move=moves[i],n=Math.max(0,i-1),v=i?clamp((t-move.begin)/(move.end-move.begin)):1;
 const step=ease(v);
 return {n,p:pos(n),q:pos(i),step}
}
const stock=document.createElement('canvas');
stock.width=stock.height=180;
const brush=stock.getContext('2d');
brush.fillStyle='#ebd5af';brush.fillRect(0,0,180,180);
for(let k=0;k<3700;k++){
 brush.fillStyle=k%2?'#6f411312':'#ffffde38';
 brush.fillRect((k*83.53)%180,(k*37.11)%180,1.6,1)
}
const paperPattern=ctx.createPattern(stock,'repeat');
function frame(t){
 clear();
 margins.length=0;
 const {n,p,q,step}=camera(t),r=rhythm(t);
 gl.uniform2f(storyLight,growth(t,569,572),growth(t,34,35)*(1-growth(t,39,40)));
 const cx=p[0]+(q[0]-p[0])*step,cy=p[1]+(q[1]-p[1])*step;
 ctx.save();ctx.translate(600-cx,337.5-cy);
 ctx.fillStyle=paperPattern;ctx.fillRect(cx-1100,cy-650,2200,1300);ctx.restore();
 for(let i=Math.max(0,n-4);i<Math.min(scenes.length,n+6);i++){
  const [sx,sy]=pos(i),x=600+sx-cx-W/2,y=337.5+sy-cy-H/2;
  if(x>=1200||x+W<=0||y>=675||y+H<=0)continue;
  panel(i,x,y,t,r)
 }
 breach(t,r);
 const fade=1-ease(t/.85);
 if(fade){ctx.fillStyle='rgba(7,4,19,'+fade+')';ctx.fillRect(0,0,1200,675)}
}
// Physical origins of the signal in each drawing (pixels from the cell's top left).
const emitters={
 3:[398,249],4:[185,391],5:[298,314],6:[321,233],7:[177,280],
 10:[570,280],11:[268,212],12:[510,253],13:[419,282],14:[644,172],
 15:[655,181],16:[511,230],18:[373,405],19:[639,358],20:[383,137],
 22:[521,240],24:[438,105],25:[347,367],26:[464,326],27:[419,238],
 28:[371,116],29:[76,282],30:[439,109],31:[354,284],32:[465,201],
 33:[632,102],34:[500,360],35:[406,322],36:[382,226],40:[566,294],
 41:[276,329],42:[402,369],43:[407,247],44:[394,194],
 45:[658,143],46:[185,111],47:[416,291],48:[448,148],
 50:[247,227],51:[391,264],52:[302,263],
 53:[380,263],54:[200,205],56:[129,362],
 57:[454,407],58:[381,370],59:[413,407],60:[366,234],
 64:[445,315],67:[628,113],68:[377,199],69:[570,177],72:[395,289],83:[536,235],84:[385,181],85:[359,289],86:[438,327]
};
// Ranges are in musical beats. Only cyan ink is affected.
const lightCues={41:[176,185],42:[448,453],43:[472,476],47:[384,394],50:[208,216],51:[160,170],52:[358,361],53:[416,422],59:[160,173],60:[176,186],72:[568,571],83:[293,296]};
function panel(scene,x,y,t,r){
 const {at:start,plate:set}=scenes[scene],end=scenes[scene+1]?.at??score.duration;
 const i=cueAt(scene,t),[at,id,action,caption]=story[i],last=story[i+1]?.[0]??score.duration;
 const u=clamp((t-at)/(last-at)),a=Math.max(0,t-at),m=ease(u);
 const age=Math.max(0,t-start),pan=ease((t-start)/(end-start));
 const cel=celAt(action,t);
 let plate=fullPage.has(action)?id:set;
 let focus=inserts[action],picture=id;
 if(action==='air'&&!cel)picture=88;
 if(action==='wire'&&cel===1)picture=85;
 if(action==='signal'&&cel)plate=83;
 if(set===17&&!fullPage.has(action)){
  plate=dinerPose(t);
  if((action==='turn'&&t>=dinerTurn)||(action==='chorus'&&t<beatTime(316)))focus=null
 }
 if(action==='cut'&&cel)picture=86;
 if(action==='carrier')picture=11;
 if(action==='sync')plate=t>=dataBurst.start_s?84:68;
 const flash=['storm','climb'].includes(action)?pulse([1.3,1.49,5.4],a,12):0;
 const shine=.08+.17*r.bell+.24*r.sequence+.18*r.pluck+.17*r.echo+.09*r.tick+.17*r.drive;

 const dark=[37,38,46,49].includes(plate);
 function drawing(pic,l,b,w,h,time,phase,gain,tilt=0){
  const range=lightCues[pic];
  let ignition=range?clamp((t-beatTime(range[0]))/(beatTime(range[1])-beatTime(range[0]))):1;
  if(pic===68)ignition=clamp((t-syncTone.start_s)/.25);
  if(pic===84)ignition=clamp((t-dataBurst.start_s)/(dataBurst.end_s-dataBurst.start_s));
  const fx={id:pic,slant:tilt,ignition,source:emitters[pic]||[0,0],
   angle:time*(action==='replay'?1.55:action==='sync'?6.3:3.1),
   travel:time*(pic===22?310:pic===45?-142:142),strength:emitters[pic]?(.74+.31*r.sequence+.23*r.lead+.28*r.pluck):0};
  // Registered pairs hold still across the swap. Preserve the ON AIR sign,
  // the tower beacon, the dinner table and the four input plugs.
  const drift=phase-.5;
  let crop=[1.11,(scene%2?1:-1)*drift*.026,-drift*.044-.018*r.bend];
  if([55,56,69].includes(pic))crop=[1.01,0,0];
  if(pic===71||pic===72)crop=[1,0,-.045];
  if(pic===8||pic===45)crop=[1.025,drift*.012,-drift*.009];
  if(pic===65)crop=[1.015,drift*.006,-.009];
  if([60,66,67,68].includes(pic))crop=[1.025,drift*.012,-.027];
  if(pic>=73&&pic<=80)crop=pic>=77?[1.01,0,-.019]:[1.025,drift*.014,-.026];
  if([17,81,82].includes(pic))crop=[1.01,0,-.013];
  if(pic===63||pic===88)crop=[1.015,0,-.009];
  if(pic===58||pic===85)crop=pic===85?[1.061,-.007,-.007]:[1.06,0,0];
  if([83,84,86,87].includes(pic))crop=[1.015,0,-.019];
  const uvMap=quad('p'+Math.ceil(pic/4),(pic-1)%4,x+l,y+b,w,h,gain,shine,1,...crop,fx);
  ctx.save();ctx.translate(l,b);outline(0,0,w,h,tilt);ctx.clip();
  ctx.clearRect(0,0,w,h);ctx.transform(...uvMap);
  if(gain>.4&&(pic!==38||action!=='listen'))details(pic,time,phase,r,fx.source,t);
  ctx.restore();
 }
 gl.enable(gl.SCISSOR_TEST);
 gl.scissor(Math.floor(x*cv.width/1200),Math.floor((675-y-H)*cv.height/675),Math.ceil(W*cv.width/1200),Math.ceil(H*cv.height/675));
 ctx.save();ctx.translate(x,y);
 drawing(plate,0,0,W,H,plate===set?age:a,plate===set?pan:m,(dark ? .64 : plate===40 ? .78 : 1)+flash*.62);
 function sprite(k,l,b,w,glow=shine,reverse=false){
  quad('s'+(1+Math.floor(k/4)),k%4,x+l,y+b-w/1.5,w,w/1.5,1,glow,1,1,0,0,null,reverse)
 }
 const bob=Math.sin(t*2.4)*4,drift=(pan-.5)*64;
 switch(action){
 case 'storm':sprite(0,-165+drift,264,490);sprite(1,100+m*820,235-m*125,185);break;
 case 'birds':{
  // The whole flock banks on one attack. Its beaks lead on both legs.
  const bank=beatTime(22);
  const along=cel?clamp((t-bank)/(last-bank)):clamp(a/(bank-at));
  const left=cel?424-1050*along:-390+814*along;
  sprite(0,-165+drift,264,490);
  sprite(1,left,342-83*u+20*Math.sin(u*7),334+160*u,shine,!!cel);break
 }
 case 'pick':case 'answer':case 'ear':case 'first':
  sprite(action==='first'?18:16+Number(action!=='pick'||cel===2),330+drift,655+bob,1010);break;
 case 'mouth':sprite(18+cel,65,661,1060);break;
 case 'listen':sprite(12+cel,200+drift,670+bob,1040);break;
 case 'warn':sprite(24+cel,200+drift,670+bob,1040);break;
 case 'taken':sprite(26+cel,310,670,1030);break;
 }
 // Weather belongs to the location, behind the inset and the lettering.
 if([1,21,57,65,66,67,83,87].includes(plate))rain(age+scene*17);
 function outline(l,b,w,h,slope){
  ctx.beginPath();ctx.moveTo(l+Math.max(0,slope),b);
  ctx.lineTo(l+w,b);ctx.lineTo(l+w,b+h);
  ctx.lineTo(l+Math.max(0,-slope),b+h);ctx.closePath()
 }
 function inset(pic,[l,b,w,h,slope=0],gain=1,time=a,phase=m){
  drawing(pic,l,b,w,h,time,phase,gain,slope);
  ctx.save();outline(l,b,w,h,slope);
  ctx.lineJoin='miter';
  for(const [width,color] of [[20,black],[12,paper],[4,black]]){
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  ctx.restore()
 }
 function whispers(){
  const tape=action==='replay';
  const active=tape?splitAt.findLastIndex(at=>t>=at):
   whispersAt.findIndex(({ee,end})=>t>=ee&&t<end);
  const w=302,h=100;
  for(let j=0;j<4;j++){
   if(t<splitAt[j])continue;
   const vowel=vowelAt(j,t);
   const l=(tape?758:47)+(j%2?9:-9),b=107+j*115;
   const gain=vowel?1.19+.13*r.kick:j===active?.94:tape?.76:.62;
   quad(vowel?'v2':'v1',2*j+Number(vowel==='ah'),x+l,y+b,w,h,gain,0,1,1.035);
   ctx.clearRect(l,b,w,h);
   ctx.strokeStyle=black;ctx.lineWidth=14;ctx.strokeRect(l,b,w,h);
   ctx.strokeStyle=j===active?blue:paper;ctx.lineWidth=5;ctx.strokeRect(l,b,w,h);
   ctx.strokeStyle=black;ctx.lineWidth=2;ctx.strokeRect(l+3,b+3,w-6,h-6)
  }
 }
 const active=voices.indexOf(action);
 if(active>=0){
  // The desk remains still. Each voice gets a separate exposure on its note.
  voices.forEach((_,j)=>{
   const [l,b,w,h]=windows[j],pic=callSlots[j][1]+celAt(voices[j],t);
   inset(pic,windows[j],j>active ? .24 : j===active ? 1.08 : .89,age,pan);
   if(j<=active)locator(j,l,b+h,j===active)
  })
 }else if(action==='tokyo'){
  inset(cel===2?56:id,focus);
  if(cel)inset(54,inserts.tokyoPhone)
 }else if(focus)inset(picture,focus);
 if(action==='replay'||action==='mic'||action==='reply')whispers();
 if(action==='rupture'){
  // The first mushrooms belong to the picture. Only later colonies break the frame.
  const burst=capFade(t,432)*(1-capFade(t,438));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  printSprout(2,1035,531.5,424,-.12,burst,ctx);
  ctx.restore()
 }
 ctx.strokeStyle=black;ctx.lineWidth=14;ctx.strokeRect(0,0,W,H);
 ctx.beginPath();ctx.rect(3,3,W-6,H-6);ctx.clip();
 const labels=lettering(action,a,u,r,caption,i,cel,t);
 ctx.restore();
 if(t>=beatTime(432)){
  margins.push({x,y,scene,...labels})
 }
}
