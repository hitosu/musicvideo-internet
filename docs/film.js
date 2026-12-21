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
let edgeArt,storyLight,phoneArt;
const receiverArt={};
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
 uniform sampler2D art,expressions; uniform vec3 light;in vec2 coord;in vec2 local;uniform float slant;out vec4 color;
 // Anchor effects to the ink in one 768 x 512 cell, before pan and crop.
 uniform vec4 plateFx;  // plate number, rotation or ink opacity, wave position, strength
 uniform vec2 origin;
 uniform float ignition;
 uniform vec3 storyLight;
 vec4 reel(vec4 base,vec2 p,vec2 axle,vec2 radius,float angle,vec2 size){
  vec2 d=(p-axle)/radius;
  float dist=dot(d,d);
  if(dist>=1.)return base;
  float c=cos(angle),s=sin(angle);
  vec2 offset=(mat2(c,-s,s,c)*d-d)*radius;
  vec4 spin=textureLod(art,coord+offset/size,0.);
  return mix(spin,base,smoothstep(.82,1.,dist));
 }
 // A drawn lifted corner gives way to the blank back of the leaf.
 // The fold and its shadow travel over the spread, never over the desk.
 vec4 leaf(vec4 page,vec2 p,float turn){
  vec4 emptyPage=textureLod(art,coord+vec2(-.5,.5),0.);
  float y=clamp((p.y-130.)/327.,0.,1.);
  float edge=mix(614.-226.*y,90.+68.*(1.-y),turn);
  float d=p.x-edge;
  float shadow=1.-smoothstep(0.,47.,abs(d-19.));
  float paper=smoothstep(118.,148.,p.y)*(1.-smoothstep(438.,460.,p.y));
  vec4 clean=mix(page,emptyPage,smoothstep(-4.,3.,d));
  clean.rgb*=1.-paper*shadow*.32*sin(turn*3.14159);
  return mix(clean,emptyPage,smoothstep(.83,1.,turn));
 }
 // The two poses on p35 share the same base. Expose the bare wheel by
 // taking the unobstructed upper-left quadrant from the second pose.
 vec4 phoneBase(vec2 p,vec2 q,vec2 size){
  vec2 st=coord+(q-p)/size;
  float adjacent=1.-smoothstep(0.,3.,max(q.x-469.,q.y-267.));
  return mix(textureLod(art,st,0.),textureLod(art,st+vec2(.5,0.),0.),adjacent);
 }
 float fingerStop(vec2 p){
  vec2 d=p-vec2(487.,315.);
  return smoothstep(-1.,2.,d.x)*(1.-smoothstep(34.,37.,d.x))*
   (1.-smoothstep(2.,5.,abs(d.y-.46*d.x)-.08*d.x));
 }
 void main(){
 vec4 c=texture(art,coord);
 if(local.x<max(slant,0.)-slant*local.y)discard;
 vec2 size=vec2(textureSize(art,0));
 vec2 p=fract(coord*2.)*size*.5;
 float a=plateFx.y;
 if(plateFx.x==139.){
  // Undo the perspective of the wheel, rotate, then project back.
  // Blend the sampled inks at the rim. The centre and stop stay fixed.
  vec2 d=p-vec2(421.,299.);
  vec2 dial=vec2(d.x,(d.y-.21*d.x)*81./49.);
  float r=length(dial);
  float ring=smoothstep(56.,60.,r)*(1.-smoothstep(98.,102.,r-.08*d.y));
  float s=sin(a),cs=cos(a);
  vec2 turn=mat2(cs,-s,s,cs)*dial;
  vec2 q=vec2(421.,299.)+vec2(turn.x,.21*turn.x+turn.y*49./81.);
  c=phoneBase(p,p,size);
  if(ring>0.){
   vec4 wheel=phoneBase(p,q-vec2(5.,10.)*fingerStop(q),size);
   c=mix(c,wheel,ring*(1.-fingerStop(p)));
  }
 }
 if(plateFx.x==38.){
  c=reel(c,p,vec2(55.,276.),vec2(36.,46.),a,size);
  c=reel(c,p,vec2(127.,278.),vec2(30.,41.),a*1.13,size);
 }
 if(plateFx.x==1.){
  float sky=1.-smoothstep(110.,283.,p.y);
  c.rgb*=mix(vec3(1.),vec3(.51,.57,.82),storyLight.x*sky);
 }
 if(plateFx.x==65.){
  // Follow the pale elliptical strokes in the printed sky. Comparing
  // across each arc keeps the black lattice and dish in silhouette.
  vec2 d=(p-vec2(297.,90.))*vec2(1.,1.53);
  float radius=length(d);
  float front=1.-smoothstep(12.,77.,abs(radius-a));
  if(front>0.&&radius>25.){
   vec2 normal=normalize(d)*vec2(2.6,1.8)/size;
   float flanks=max(textureLod(art,coord+normal,0.).g,textureLod(art,coord-normal,0.).g);
   float line=smoothstep(.035,.19,c.g-flanks)*smoothstep(.22,.57,c.r);
   float sky=smoothstep(.09,.32,c.b)*(1.-smoothstep(250.,325.,p.y));
   vec2 dish=p-vec2(151.,246.);
   sky*=smoothstep(1.,1.1,length(vec2(dish.x+1.23*dish.y,dish.y-1.23*dish.x)/vec2(120.,50.)));
   c.rgb+=front*sky*(vec3(.17,.016,.045)+line*vec3(.73,.54,.35));
  }
 }
 if(plateFx.x==95.&&p.y>=187.&&p.y<248.5){
  // Borrow adjacent halftone ink only under the two baked-in pointers.
  // Keep the scale ticks and bottom bezel fixed.
  float x=p.x<410.?309.+(248.-p.y)*.65:579.6+(248.-p.y)*.56;
  float width=mix(2.4,5.6,smoothstep(187.,242.,p.y));
  float mask=1.-smoothstep(width,width+1.7,abs(x-p.x));
  float scaleY=p.x<410.?187.4+.41*(p.x-349.):188.7+.41*(p.x-614.);
  mask*=smoothstep(.45,1.2,p.y-scaleY);
  // Below the arc, avoid sampling the neighbouring tick as a ghost.
  vec2 sampleOffset=vec2(-15.,max(198.-p.y,0.));
  if(mask>0.)c=mix(c,textureLod(art,coord+sampleOffset/size,0.),mask);
 }
 if(plateFx.x==130.&&a>0.){
  // Change Mira's expression only. Keep the telephone, desk and meters
  // registered to the original drawing through all four voices.
  vec2 cell=vec2(mod(a-1.,2.),floor((a-1.)*.5));
  float face=1.-smoothstep(.84,1.,length((p-vec2(401.,176.))/vec2(96.,125.)));
  vec3 pose=textureLod(expressions,cell*.5+p/size,0.).rgb;
  c.rgb=mix(c.rgb,pose*vec3(.95,.94,1.),face);
 }
 if(plateFx.x==106.&&p.y<218.&&p.x>340.){
  // The customers are still listening. Only the speaker carries the signal.
  float cyan=smoothstep(.08,.34,c.g-c.r);
  c.rgb=mix(c.rgb,vec3(.20,.096,.135),cyan);
 }
 if(plateFx.x==122.&&storyLight.y>0.)c=leaf(c,p,storyLight.y);
 if(plateFx.x==124.){
  // Give each drawing two beats. The phone starts as the mushroom finishes.
  vec4 blank=texture(art,coord-vec2(.5,0.));
  float page=mix(storyLight.z,a,smoothstep(378.,390.,p.x));
  c=mix(blank,c,page*smoothstep(212.,240.,p.y));
 }
 vec3 unlit=c.rgb;
 // The underground plate was printed in copper, with only the cable
 // contact in blue. Let the paper grain and black hatching break the light.
 if(plateFx.x==93.){
  float copper=smoothstep(.005,.084,c.g-c.b)*smoothstep(.12,.34,c.r-c.b);
  float ink=smoothstep(.16,.86,c.r)*smoothstep(.06,.38,c.g);
  float bed=smoothstep(85.,134.,p.y)*(1.-smoothstep(470.,560.,p.x));
  vec3 fibre=vec3(.04,.77,1.)*(.20+.84*ink);
  c.rgb=mix(c.rgb,fibre,copper*bed*smoothstep(.05,.44,ink));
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
  float reach=length(p-origin)/510.;
  if(plateFx.x==93.){
   // The pulse travels along the main root before spreading to its tips.
   vec2 d=p-origin;
   float delay=abs(d.y-.09*d.x)*.42;
   float fork=sin(p.y*.065+p.x*.017)*13.+sin(p.x*.081+p.y*.044)*7.;
   reach=.07+.92*(length(d)+delay+fork)/515.;
  }
  if(plateFx.x==109.){
   // Three districts wake independently. Save the near bank for the
   // last four bars of the window shot.
   float town=length((p-origin)*vec2(1.,2.4))/360.;
   float bridge=.34+length((p-vec2(341.,255.))*vec2(1.,2.))/395.;
   float farBank=.47+length((p-vec2(698.,230.))*vec2(1.,2.))/345.;
   reach=min(town,min(bridge,farBank))+.49*smoothstep(280.,350.,p.y);
  }
  if(plateFx.x==106.)reach=length(p-origin)/80.;
  if(plateFx.x==110.)reach=1.-p.y/512.+(p.x-560.)/1160.;
  if(plateFx.x==135.)reach=p.x/638.;
  if(plateFx.x==111.)reach=(p.x+512.-p.y)/1150.;
  if(plateFx.x==112.)reach=p.x/780.;
  float on=smoothstep(reach-.08,reach+.08,ignition*1.35-.18);
  if(plateFx.x==110.&&p.y<325.&&p.x<535.)on=1.;
  float cyan=smoothstep(.045,.28,c.b-c.r)*smoothstep(.035,.29,c.g-c.r);
  vec3 dormant=vec3(.034,.021,.062)+c.rgb*.075;
  if(plateFx.x==93.&&unlit.r>unlit.b)c.rgb=mix(unlit,c.rgb,on);
  else c.rgb=mix(c.rgb,dormant,cyan*(1.-on));
  power=power*on+2.3*on*(1.-on);
 }
 color=vec4(c.rgb*light.x+vec3(.07,.62,1.)*glow*power,c.a*light.z);
 }`));
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
 gl.useProgram(pg);[rect,uv,light,plateFx,origin,ignition]=['rect','uv','light','plateFx','origin','ignition'].map(n=>gl.getUniformLocation(pg,n));
 slant=gl.getUniformLocation(pg,'slant');
 storyLight=gl.getUniformLocation(pg,'storyLight');
 gl.uniform1i(gl.getUniformLocation(pg,'expressions'),1);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
}
async function texture(key){
 const img=new Image();img.src=window.localArt?.[key]||'art/'+key+'.webp';await img.decode();
 if(key==='s8')edgeArt=img;
 if(key==='p35')phoneArt=img;
 if(receiverSheets.has(key))receiverArt[key]=img;
 const tex=textures[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 clearPrintedPointers(key,img);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 if(key==='p38'){
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.activeTexture(gl.TEXTURE0)
 }
 $('meter').value++;$('status').textContent='Inking pages  /  '+$('meter').value+' of '+$('meter').max;
}
function quad(key,id,x,y,w,h,gain=1,blue=0,alpha=1,zoom=1,dx=0,dy=0,fx=null){
 gl.bindTexture(gl.TEXTURE_2D,textures[key]);
 // Each whisper sheet has four rows of wide strips, all other sheets use two.
 const row=key.startsWith('v')?.25:.5;
 let u=.489/zoom*Math.min(1,w*row/(.75*h)),v=u*1.5*h/w;
 let left=.25-u/2+dx,top=row/2-v/2+dy;
 // Match the blinds, hanging lights and booths to cel 17. The two other
 // scans have slightly different horizontal and vertical print scales.
 if(fx?.id===81||fx?.id===82){
  const [sx,sy,tx,ty]=fx.id===81?[1.0301,1.0252,.03,1.33]:[1.0304,1.0237,-.22,1.40];
  left=(left-tx/1536)/sx;top=(top-ty/1024)/sy;
  u/=sx;v/=sy
 }
 gl.uniform4f(rect,x,y,w,h);gl.uniform4f(uv,(id%2)*.5+left,Math.floor(id/2)*row+top,u,v);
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
brush.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--comic-paper').trim();brush.fillRect(0,0,180,180);
for(let k=0;k<3700;k++){
 brush.fillStyle=k%2?'#6f411312':'#ffffde38';
 brush.fillRect((k*83.53)%180,(k*37.11)%180,1.6,1)
}
const paperPattern=ctx.createPattern(stock,'repeat');
function frame(t){
 clear();
 const {n,p,q,step}=camera(t),r=rhythm(t);
 gl.uniform3f(storyLight,growth(t,0,27),growth(t,566,567),growth(t,569,571));
 const cx=p[0]+(q[0]-p[0])*step,cy=p[1]+(q[1]-p[1])*step;
 ctx.save();ctx.translate(600-cx,337.5-cy);
 ctx.fillStyle=paperPattern;ctx.fillRect(cx-1100,cy-650,2200,1300);ctx.restore();
 for(let i=Math.max(0,n-4);i<Math.min(scenes.length,n+6);i++){
  const [sx,sy]=pos(i),x=600+sx-cx-W/2,y=337.5+sy-cy-H/2;
  if(x>=1200||x+W<=0||y>=675||y+H<=0)continue;
  panel(i,x,y,t,r)
 }
 breach(t,r);
}
// Physical origins of the signal in each drawing (pixels from the cell's top left).
const emitters={
 5:[298,314],6:[321,233],7:[177,280],
 18:[373,405],19:[639,358],20:[383,137],
 25:[347,367],26:[464,326],29:[76,282],31:[354,284],32:[465,201],
 33:[632,102],40:[566,294],43:[407,247],54:[200,205],56:[129,362],
 57:[454,407],58:[381,370],69:[570,177],93:[62,279],94:[267,233],
 106:[471,383],107:[319,244],108:[374,369],109:[505,237],110:[560,289],111:[70,401],
 112:[40,308],117:[271,165],118:[271,165],
 119:[271,165],120:[271,165],124:[509,406],132:[254,146],135:[55,379],136:[202,339],148:[518,231]
};
const lightCues={43:[472,476],93:[144,159],94:[160,173],106:[281,286],108:[304,306],109:[336,384],
 110:[384,400],111:[400,416],117:[512,519],135:[535,543],136:[544,551]};
function panel(scene,x,y,t,r){
 const {at:start,plate:set}=scenes[scene],end=scenes[scene+1]?.at??score.duration;
 const i=cueAt(scene,t),[at,id,action,caption]=story[i],last=story[i+1]?.[0]??score.duration;
 const u=clamp((t-at)/(last-at)),a=Math.max(0,t-at),m=ease(u);
 const age=Math.max(0,t-start),pan=ease((t-start)/(end-start));
 const cel=celAt(action,t);
 let plate=fullPage.has(action)?id:set;
 let focus=inserts[action],picture=id;
 if(action==='studio'&&cel)picture=113;
 if(action==='sync')focus=inserts.carrier;
 if(action==='question'&&cel)plate=106;
 if(action==='lines'&&cel)picture=134;
 if(action==='caller')plate=cel?130:114;
 if(['dial','caller','carrier'].includes(action))picture=id+cel;
 if(action==='listen'){
  // The question gives way to a silent reaction, then a detail in the same panel.
  plate=[130,131,145,146,146,146][cel];
  if(cel>=4){focus=inserts.earpiece;picture=cel===4?147:148}
 }
 if(action==='ear'&&cel===2)picture=89;
 if(action==='earth')plate=117+cel;
 if(action==='book')plate=cel<2?121:122;
 if(set===17&&!fullPage.has(action)){
  plate=dinerPose(t);
  if(action==='turn'&&t>=groupCry.start_s)focus=null;
  if(action==='chorus'&&t<beatTime(316))focus=null
 }
 const flash=action==='storm'?pulse([1.3,1.49,5.4],a,12):0;
 const shine=.08+.17*r.bell+.24*r.sequence+.18*r.pluck+.17*r.echo+.09*r.tick+.17*r.drive;

 const dark=[37,38,49].includes(plate);
 function drawing(pic,l,b,w,h,time,phase,gain,tilt=0){
  const range=lightCues[pic];
  let ignition=range?clamp((t-beatTime(range[0]))/(beatTime(range[1])-beatTime(range[0]))):1;
  if(pic===93)ignition=.12+.78*ignition;
  if(pic===112)ignition=growth(t,448,463);
  const fx={id:pic,slant:tilt,ignition,source:emitters[pic]||[0,0],
   angle:pic===124?growth(t,567,569):time*3.1,
   travel:time*142,strength:emitters[pic]?(.74+.31*r.sequence+.23*r.lead+.28*r.pluck):0};
  const drift=phase-.5;
  let crop=[1.11,(scene%2?1:-1)*drift*.026,-drift*.044-.018*r.bend];
  if([55,56,69,65,58].includes(pic)||pic>=89)crop=[1.01,0,0];
  if(pic===2)crop=[1,0,0];
  if(pic>=121&&pic<=124)crop=[1,0,.04];
  // Keep the loose fingertips at the bottom of the studio cels outside
  // both crops, including the switch to the receiver close-up.
  if([114,130,131,145,146].includes(pic))crop=w===W?[1.04,.006,-.044]:[1.10,.018,-.046];
  if(pic>=97&&pic<=104)crop=[1.01,0,-.019];
  if([17,81,82].includes(pic))crop=[1.01,0,-.013];
  if(pic===65){
   // Three broadcasts, one every four beats.
   const bar=t<beatTime(296)?292:t<beatTime(300)?296:300;
   fx.angle=510*clamp((t-beatTime(bar))/(beatTime(bar+4)-beatTime(bar)))
  }
  if(pic>=153&&pic<=156)crop=[1,0,-.006];
  if(pic===130){
   const listening=action==='mic'||action==='reply';
   fx.angle=listening?whispersAt.findLastIndex(({ee})=>t>=ee+.15)+1:0
  }
  if(pic===139){
   crop=[1.87,.018,.091];
   fx.angle=dialPose(t).angle
  }
  if(pic===132)crop=[1.01,0,-.036];
  if(pic===112)crop=[1.01,0,-.034];
  // The caller’s eyes are painted into each pose. Preserve the artist’s inks.
  const lightGain=pic>=141&&pic<=144?0:shine;
  const uvMap=quad('p'+Math.ceil(pic/4),(pic-1)%4,x+l,y+b,w,h,gain,lightGain,1,...crop,fx);
  ctx.save();ctx.translate(l,b);outline(0,0,w,h,tilt);ctx.clip();
  ctx.clearRect(0,0,w,h);ctx.transform(...uvMap);
  if(gain>.4)details(pic,time,phase,r,fx.source,t);
  ctx.restore();
 }
 gl.enable(gl.SCISSOR_TEST);
 gl.scissor(Math.floor(x*cv.width/1200),Math.floor((675-y-H)*cv.height/675),Math.ceil(W*cv.width/1200),Math.ceil(H*cv.height/675));
 ctx.save();ctx.translate(x,y);
 drawing(plate,0,0,W,H,plate===set?age:a,plate===set?pan:m,(dark ? .64 : plate===40 ? .78 : 1)+flash*.62);
 function sprite(k,l,b,w,glow=shine){
  quad('s'+(1+Math.floor(k/4)),k%4,x+l,y+b-w/1.5,w,w/1.5,1,glow)
 }
 const bob=Math.sin(t*2.4)*4,drift=(pan-.5)*64;
 switch(action){
 case 'storm':case 'poles':{
  sprite(0,-165+drift,264,490);
  // One continuous pass. The flock clears the frame before the wire insert.
  const flight=(t-beatTime(0))/(beatTime(15)-beatTime(0));
  if(flight>0&&flight<1)sprite(1,-288+flight*(W+288),322-133*flight+11*Math.sin(flight*6),282);
  break
 }
 case 'pick':case 'answer':case 'ear':case 'dial':
  sprite((action==='dial'||action==='ear'&&cel)?18:16+Number(action!=='pick'||cel===2),330+drift,655+bob,1010);break;
 case 'mouth':sprite(18+cel,65,661,1060);break;

 }
 if([1,57,65,96,110].includes(plate))rain(age+scene*17);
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
  const split=action==='line';
  const active=split?splitAt.findLastIndex(at=>t>=at):
   whispersAt.findIndex(({ee,end})=>t>=ee&&t<end);
  const w=302,h=100;
  for(let j=0;j<4;j++){
   if(t<splitAt[j])continue;
   const vowel=vowelAt(j,t);
   const l=(split?758:47)+(j%2?9:-9),b=107+j*115;
   const gain=vowel?1.19+.13*r.kick:j===active?.94:split?.76:.62;
   quad(vowel?'v2':'v1',2*j+Number(vowel==='ah'),x+l,y+b,w,h,gain,0,1,1.035);
   ctx.clearRect(l,b,w,h);
   ctx.strokeStyle=black;ctx.lineWidth=14;ctx.strokeRect(l,b,w,h);
   ctx.strokeStyle=j===active?blue:paper;ctx.lineWidth=5;ctx.strokeRect(l,b,w,h);
   ctx.strokeStyle=black;ctx.lineWidth=2;ctx.strokeRect(l+3,b+3,w-6,h-6);
   // Keep MI through the breath, then give RA the same reading time.
   const {ee,ah}=whispersAt[j];
   if(t>=ee&&t<ah+(ah-ee))whisperBalloon(l+w,b+h/2,t<ah?'MI...':'...RA!')
  }
 }
 const active=voices.indexOf(action);
 if(active>=0){
  // The desk remains still. Each voice gets a separate exposure on its note.
  voices.forEach((_,j)=>{
   const [l,b,w,h]=windows[j],pic=callSlots[j][1]+celAt(voices[j],t);
   inset(pic,windows[j],j>active ? .24 : j===active ? 1.08 : .89,age,pan);
   if(j<=active)listenerTag(j,l,b+h,j===active)
  })
 }else if(action==='fork'){
  for(let j=0;j<4;j++)if(t>=beatTime(176+j*3))inset(125+j,windows[j],1,age,pan)
 }else if(action==='signal'){
  inset(107,[595,262,466,303])
 }else if(action==='tokyo'){
  inset(cel===2?56:id,focus);
  if(cel)inset(54,inserts.tokyoPhone)
 }else if(focus)inset(picture,focus);
 if(action==='sync'){
  // Keep the caller in the same panel. Cut only the liquid in the cup.
  const splash=t<dataBurst.start_s?0:t<beatTime(426)?1:t<beatTime(427)?2:3;
  inset(153+splash,inserts.coffee)
 }
 if(action==='line'||action==='mic'||action==='reply')whispers();
 if(action==='rupture'){
  // The first mushrooms belong to the picture. Only later colonies break the frame.
  const burst=capFade(t,432)*(1-capFade(t,438));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  printSprout(2,1035,531.5,424,-.12,burst,ctx);
  ctx.restore()
 }
 ctx.strokeStyle=black;ctx.lineWidth=14;ctx.strokeRect(0,0,W,H);
 ctx.beginPath();ctx.rect(3,3,W-6,H-6);ctx.clip();
 const width=lettering(action,a,u,r,caption,i,cel,t);
 ctx.restore();
 if(t>=beatTime(488)&&t<beatTime(560)&&width)captionInk(t,scene,width)
}
