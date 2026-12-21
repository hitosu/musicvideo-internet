const listenerSpeech=['HELLO? IT’S FRANK.','I CAN HEAR YOU!','I DIDN’T CALL IN!','MY PHONE RANG TOO!'];
const listenerLabels=[
 'FRANK COLE  /  TRUCKER',
 'LISA DEAN  /  WAITRESS',
 'RUTH HAYES  /  RETIRED TEACHER',
 'RAY BROOKS  /  PATROL OFFICER'
];
function listenerTag(j,l,b,active){
 ctx.save();ctx.translate(l+7,b-33);
 ctx.font='italic 900 18px Arial';
 const str=listenerLabels[j],w=ctx.measureText(str).width+23;
 ctx.fillStyle=black;ctx.fillRect(-2,-2,w+5,34);
 ctx.fillStyle=active?'#ffda83':paper;ctx.fillRect(0,0,w,28);
 ctx.textBaseline='middle';ctx.fillStyle=black;ctx.fillText(str,10,15);ctx.restore()
}
const paper='#fff3ce',black='#100b19',blue='#76faff';
function type(txt,x,y,size,color,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.transform(1,0,-.16,1,0,0);
 ctx.font='900 '+size+'px Impact, Arial Black, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.strokeStyle=black;ctx.lineJoin='round';ctx.lineWidth=size*.155;ctx.strokeText(txt,0,3);ctx.fillStyle=color;ctx.fillText(txt,0,0);ctx.restore()
}
function box(txt,x,y,height=48){
 ctx.font='italic 900 26px Arial';const w=ctx.measureText(txt).width+38;
 if(x==='center')x=(1200-w)/2;
 ctx.fillStyle=black;ctx.fillRect(x-4,y-4,w+12,height+13);ctx.fillStyle='#ffda83';ctx.fillRect(x,y,w,height);
 ctx.fillStyle=black;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(txt,x+18,y+height/2+1);return w
}
// Clip the tail to the ellipse in its own coordinate system. Radio speech
// gets a lightning bolt, ordinary speech a tapered tail.
function say(txt,x,y,tx,ty,radio=false,size=32,second=null){
 ctx.save();ctx.translate(x,y);
 ctx.font='italic 900 '+size+'px Arial';
 const w=ctx.measureText(txt).width/2+size,h=size*1.39;
 // Draw a single outline, including both ends of the call when the
 // speaker and the receiver share one balloon.
 const tips=[[tx,ty]];
 if(second)tips.push(second);
 const tails=tips.map(([px,py])=>{
  const dx=px-x,dy=py-y;
  return {dx,dy,theta:Math.atan2(dy/h,dx/w)}
 }).sort((a,b)=>a.theta-b.theta);
 ctx.beginPath();
 for(const [i,{dx,dy,theta}] of tails.entries()){
  const next=tails[i+1]?.theta??tails[0].theta+2*Math.PI;
  if(!i)ctx.moveTo(w*Math.cos(theta-.19),h*Math.sin(theta-.19));
  if(radio){
   const bx=w*Math.cos(theta),by=h*Math.sin(theta);
   const line=(u,v)=>ctx.lineTo(bx+(dx-bx)*u-Math.sin(theta)*v,by+(dy-by)*u+Math.cos(theta)*v);
   line(.58,-13);line(.5,-1);line(1,0);line(.36,13);line(.41,2)
  }else ctx.lineTo(dx,dy);
  ctx.ellipse(0,0,w,h,0,theta+.19,next-.19)
 }
 ctx.closePath();ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle=black;
 ctx.fillStyle=radio?'#91f8ff':paper;ctx.fill();ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=black;ctx.fillText(txt,0,1);ctx.restore()
}
// A single balloon holds its shape as each voice sounds out Mira's name.
function whisperBalloon(x,y,syllable){
 ctx.save();ctx.translate(x+122,y);
 ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle=black;ctx.fillStyle='#91f8ff';
 ctx.beginPath();ctx.ellipse(0,0,79,40,0,Math.PI+.3,3*Math.PI-.3);
 ctx.lineTo(-110,16);ctx.lineTo(-101,6);ctx.lineTo(-148,0);
 ctx.lineTo(-88,-9);ctx.lineTo(-96,1);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle=black;ctx.font='italic 900 35px Arial';
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(syllable,0,1);
 ctx.restore()
}
// Local light and sparks share the plate transform. Captions stay in the panel frame.
function glint(x,y,radius,amount,color='76,225,255'){
 if(amount<=0)return;
 const g=ctx.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,'rgba('+color+','+clamp(amount)+')');
 g.addColorStop(.27,'rgba('+color+','+clamp(amount*.48)+')');
 g.addColorStop(1,'rgba('+color+',0)');
 ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
}
const eyes={
 17:[[154,253,200,272,5],[254.6,204,276.5,208,2.6],[396.5,205.5,414,210.6,2],
     [461,120.6,474.8,120.2,1.9],[546.5,193.9,560.5,190.5,2],[677.5,284,717.2,272,4,315],
     [508,171.5,521.5,170,2.2,314],
     [603.5,199.5,627.5,192.5,3.6,316]],
 18:[[62,163,105.8,172,5],[178.5,129,212.5,131,4],[334.7,146,413.3,153.7,8],[632.7,250,687,254,5,315],
     [554.5,57.5,596.5,60.5,4.5,316]]
};
// Follow the sag of the lower wire in picture 2. The first cold glint
// collects at its lowest point, then drops toward the wet street.
function wireDrop(t){
 const run=growth(t,19,26),gather=growth(t,26,29),fall=growth(t,29,31);
 if(!run||fall===1)return;
 const shine=growth(t,19,20)*(1-fall);
 const point=u=>{
  const v=1-u;
  return [275*v**3+3*310*v*v*u+3*366*v*u*u+435*u**3,
          134*v**3+3*209*v*v*u+3*297*v*u*u+297*u**3]
 };
 const [x,y]=point(run);
 // A wet reflection should still show the wire and the printed sky beneath it.
 ctx.save();ctx.globalCompositeOperation='source-over';
 for(let n=1;n<7;n++){
  const f=run-n*.013;
  if(f>0)glint(...point(f),6,shine*(1-n/7)*(1-gather)*.11)
 }
 const cy=y+gather*9+fall*fall*220;
 glint(x,cy,17+gather*4,shine*.17);
 glint(x,cy,8,shine*.55*(1-gather));
 if(gather){
  ctx.translate(x,cy);ctx.scale(gather,gather);
  ctx.globalAlpha*=shine;
  ctx.fillStyle='rgba(86,194,218,.32)';ctx.beginPath();ctx.moveTo(0,-12);
  ctx.bezierCurveTo(2,-7,7,-1,6,3);ctx.arc(0,3,6,0,Math.PI);
  ctx.quadraticCurveTo(-7,0,0,-12);ctx.fill();
  ctx.strokeStyle='rgba(179,228,236,.52)';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(0,3,4.5,1.9,3.4);ctx.stroke()
 }
 ctx.restore()
}
// One hole travels clockwise from the left to the finger stop. Only
// the spring-loaded wheel returns. The hand lifts clear of the glass.
function dialPose(t){
 const start=beatTime(76),stop=beatTime(77),release=stop+.16;
 const wind=ease((t-start-.06)/(stop-start));
 const lift=ease((t-release)/.32);
 const back=clamp((t-release-.04)/(beatTime(79)-release-.12));
 const angle=3.63*wind*(1-back);
 const theta=3.06+3.63*wind;
 const dx=81*Math.cos(theta);
 return {angle,lift,x:421+dx,y:299+.21*dx+49*Math.sin(theta)}
}
function dialHand(t){
 const {lift,x,y}=dialPose(t);
 if(lift===1)return;
 ctx.save();ctx.globalCompositeOperation='source-over';
 ctx.translate(x+55*lift,y-171*lift);ctx.translate(-491,-340);
 // Trace the actual silhouette on cel 140, keeping the original ink contour.
 ctx.clip(new Path2D('M477 338 Q476 319 498 270 L521 210 Q515 201 526 177 L547 131 Q554 113 578 102 L668 55 L768 3 V211 L733 222 L714 210 Q691 226 662 235 Q650 267 621 257 Q610 280 577 265 Q569 260 575 243 L586 207 L556 250 L531 297 Q518 334 503 345 Q485 354 477 338Z'));
 ctx.drawImage(phoneArt,768,512,768,512,0,0,768,512);
 ctx.restore()
}
// Paths follow the printed receivers, leaving the cradle posts and dials fixed.
const fourLines=[
 new Path2D('M441 135 C436 53 551 49 539 125 Q531 154 500 154 Q490 197 490 258 C552 260 550 354 489 361 L486 378 L466 378 L463 358 Q438 348 434 301 Q430 223 441 135Z'),
 new Path2D('M457 118 C450 23 570 17 568 105 L558 113 L543 113 L541 129 L514 139 Q508 170 514 231 C573 244 572 330 511 342 L506 358 L486 358 L482 338 Q424 320 452 255 Q449 185 457 118Z'),
 new Path2D('M249 221 L262 216 L272 191 Q416 131 561 193 Q581 225 578 271 L570 285 L502 239 L495 223 L491 197 L469 197 L466 220 L405 225 L402 200 L374 200 L369 241 L357 267 Q313 290 266 294 L258 232 L249 235Z'),
 new Path2D('M225 231 L238 226 L251 200 Q417 129 565 199 Q597 237 578 298 L504 255 L496 240 L489 202 L466 202 L467 225 L390 227 L386 205 L360 205 L355 252 L341 273 Q294 292 243 303 L235 245 L225 247Z')
];
const tokyoRings=[498,501];
const familyPhone=new Path2D('M5 344 Q4 286 57 282 Q120 262 206 297 Q233 314 231 351 L194 333 L187 307 L172 305 L168 315 L133 312 L130 302 L113 301 L102 328 L105 351 Q82 372 26 374 L24 342Z');
const receivers={
 // Carry the first few pixels of the blue threads with the grille. The
 // stationary plate underneath continues them through the entire bounce.
 5:{beats:[48,51,54,57],x:391,y:252,scale:.88,cord:[237,288,213,288],
    shape:new Path2D('M211 288 L231 274 Q240 251 263 244 Q374 188 504 237 Q542 261 533 312 L527 317 Q500 289 474 279 L462 248 L445 247 L442 260 L382 263 L378 249 L356 248 L343 264 Q356 285 346 322 Q309 354 245 350 L227 305 L211 305Z')},
 133:{beats:[96,99,101],x:362,y:202,scale:1,cord:[154,240,130,240],
      shape:new Path2D('M128 236 L147 230 Q152 199 178 186 Q330 110 508 171 Q545 187 537 254 L527 281 L463 252 L451 218 L448 198 L441 192 L418 192 L414 206 L318 208 L314 196 L286 196 L279 209 L263 220 L273 266 Q212 312 157 307 Q143 285 144 254 L128 257Z')},
 54:{beats:tokyoRings,x:270,y:192,scale:1.25,cord:[85,212,63,212],
     shape:new Path2D('M60 208 L79 199 Q87 179 110 169 Q274 107 421 172 Q453 198 446 234 L436 271 L368 240 L351 179 L325 177 L321 186 L247 189 L244 179 L218 179 L208 194 L188 204 L199 256 Q162 285 94 293 L71 249 L60 235Z')},
 55:{beats:tokyoRings,x:118,y:310,scale:.74,shape:familyPhone},
 56:{beats:tokyoRings,x:118,y:310,scale:.74,shape:familyPhone},
 124:{beats:[572],x:270,y:296,scale:.5,
      shape:new Path2D('M173 326 Q174 292 200 282 Q271 247 349 285 Q365 299 363 321 L357 338 L318 319 L313 290 L297 290 L295 296 L258 297 L255 292 L240 292 L235 300 L229 302 L236 323 Q213 344 179 346Z')}
};
fourLines.forEach((shape,j)=>{
 receivers[125+j]={shape,beats:[176+j*3,188],wall:j<2,scale:1,
                   cord:[[478,352,478,378],[497,332,497,358],[269,225,249,225],[244,232,225,232]][j],
                   x:[478,500,421,410][j],y:[140,120,219,228][j]}
});
const sheetFor=id=>'p'+Math.ceil(id/4);
const receiverSheets=new Set(Object.keys(receivers).map(sheetFor));
function ringReceiver(id,t){
 const {beats,shape,x,y,wall,scale,cord}=receivers[id];
 const beat=beats.findLast(n=>t>=beatTime(n));
 if(beat===undefined)return;
 const elapsed=t-beatTime(beat);
 if(elapsed<=0||elapsed>=.89)return;
 const phase=elapsed*2*Math.PI*7;
 const burst=ease(elapsed/.035)*(1-ease((elapsed-.48)/.41));
 const shake=burst*Math.sin(phase);
 ctx.save();ctx.globalCompositeOperation='source-over';
 ctx.translate(x+scale*(wall?1.6:3.4)*shake,y-scale*burst*(1-Math.cos(phase))*(wall?1.4:2.1));
 ctx.rotate((wall?-.025:.019)*shake);ctx.translate(-x,-y);
 ctx.clip(shape);
 const j=(id-1)%4;
 ctx.drawImage(receiverArt[sheetFor(id)],768*(j%2),512*Math.floor(j/2),768,512,0,0,768,512);
 // Feather the moving ink into the intact drawing beneath it.
 ctx.globalCompositeOperation='destination-out';
 ctx.lineJoin='round';ctx.strokeStyle='black';
 for(const [width,opacity] of [[8,.10],[6,.18],[4,.36],[2,.64]]){
  ctx.lineWidth=width*Math.min(1,scale/.88);ctx.globalAlpha=opacity;ctx.stroke(shape)
 }
 ctx.globalAlpha=1;
 function blendEdge(axis,l,b,w,h){
  const fade=ctx.createLinearGradient(...axis);
  fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
  ctx.fillStyle=fade;ctx.fillRect(l,b,w,h)
 }
 if(cord)blendEdge(cord,0,0,768,512);
 // The diagonal fade must stop at the left grille, before the opposite cup.
 if(id===5)blendEdge([298,329,304,344],220,300,134,56);
 ctx.restore()
}
function details(id,a,u,r,[x,y],t){
 ctx.globalCompositeOperation='lighter';
 const beat=.35+.4*r.bell+.35*r.pluck+.26*r.tick+.22*Math.sin(a*4);
 if(eyes[id])eyes[id].forEach(([lx,ly,rx,ry,size,beatIn],j)=>{
  // A shared beat keeps the same faces lit in the background and close-up.
  const power=beatIn?ease((t-beatTime(beatIn))/.27):ease((u-.1-j*.074)*7);
  const intensity=power*(.83+.16*Math.sin(t*6));
  for(const [ex,ey] of [[lx,ly],[rx,ry]]){
   glint(ex,ey,size*3.6,intensity*.76);
   glint(ex,ey,size,intensity)
  }
 });
 if(id===95||meterFaces[id])drawMeters(t,id);
 if(receivers[id])ringReceiver(id,t);
 switch(id){
 case 2:wireDrop(t);break;
 case 139:dialHand(t);break;

 case 57:case 58:case 107:
  glint(x,y,68,.12+.38*r.bell+.4*r.sequence+.47*r.pluck);break;
 case 5:case 6:
  glint(x,y,73,.14+.72*Math.pow(Math.sin(a*7),4));break;
 case 7:
  glint(176,279,64,1-ease(u*1.8));glint(608,233,58,ease(u)*beat);break;
 case 25:glint(346,357,175,1-ease(a/1.24));break;
 case 65:glint(297,92,78,.26+.62*r.kick,'255,32,28');break;
 case 133:glint(646,263,35,.12+.46*r.kick,'255,155,62');break;
 case 95:glint(410,341,66,.26+.47*r.pluck,'255,58,25');break;
 case 96:glint(416,37,61,.19+.7*r.kick,'255,27,13');break;
 case 132:glint(255,142,70,.13+.25*r.kick);break;
 case 106:
  glint(471,383,33,growth(t,281,283)*(.52+.4*r.kick));
  break;
 case 109:glint(269,230,92,growth(t,350,368)*(.11+.29*r.sequence));break;
 case 153:case 154:case 155:case 156:
  glint(338,239,116,.1+.27*r.kick+.12*r.tick);
  break;
 case 38:
  for(let j=0;j<3;j++)glint(278+j*48,372-j*2,24,.1+.35*r.echo+.24*r.tick,'255,149,61');
  break
 }
}
// Three depths. Fixed random samples keep the streaks continuous across seeks.
function makeRain(seed){
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296
 }
 return [145,81,34].flatMap((count,layer)=>Array.from({length:count},()=>{
  const speed=(340+260*layer)*(.79+.45*random());
  return {
   x:random()*1290,y:random()*790,phase:random()*2*Math.PI,
   speed,slant:.15+.14*random(),length:speed*(.019+.026*random()),
   width:(.65+.42*layer)*(.73+.53*random()),
   opacity:(.19+.11*layer)*(.5+.55*random())
  }
 }))
}
const drops=makeRain(1986);
function rain(time){
 const wrap=(v,n)=>v-n*Math.floor(v/n);
 const gust=24*Math.sin(1.7*time)+8*Math.sin(3.1*time);
 const wind=40.8*Math.cos(1.7*time)+24.8*Math.cos(3.1*time);
 ctx.save();
 ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
 ctx.strokeStyle='#c2dcff';ctx.lineCap='round';
 for(const d of drops){
  const phase=d.phase+time*2.5;
  const x=wrap(d.x-d.speed*d.slant*time+gust+4*Math.sin(phase),1290)-85;
  const y=wrap(d.y+time*d.speed,790)-98;
  if(x<0||x>W+32||y>H||y+d.length<0)continue;
  const tilt=d.slant-(wind+10*Math.cos(phase))/d.speed;
  ctx.globalAlpha=d.opacity*(.8+.2*Math.sin(phase+y*.013));
  ctx.lineWidth=d.width;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-tilt*d.length,y+d.length);ctx.stroke()
 }
 ctx.restore()
}
// All three tails are part of one ink outline, pointing back to the diners.
function groupBalloon(){
 ctx.save();ctx.translate(553,472);ctx.rotate(-.035);
 const path=new Path2D();
 const points=[[-274,-17],[-188,-30],[-288,-57],[-128,-47],[-105,-76],[-61,-52],
  [44,-161],[17,-55],[75,-71],[98,-48],[284,-88],[186,-32],[261,-19],[201,6],
  [240,54],[149,43],[128,79],[74,55],[4,87],[-45,55],[-114,79],[-135,47],
  [-224,63],[-196,25]];
 points.forEach(([x,y],j)=>j?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
 ctx.strokeStyle=black;ctx.lineWidth=14;ctx.lineJoin='round';ctx.stroke(path);
 ctx.fillStyle='#96f9ff';ctx.fill(path);
 ctx.fillStyle=black;ctx.font='italic 900 76px Impact, Arial Black, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('IT’S US!!!',0,3,342);
 ctx.restore()
}
function lettering(id,a,u,r,cap,i,cel,t){
 const pop=.96+.13*r.snare_perc+.12*r.sequence;

 ctx.save();ctx.globalAlpha=.83;ctx.fillStyle=paper;ctx.fillRect(1044,562,54,39);
 ctx.font='italic 900 24px Arial';ctx.fillStyle=black;ctx.textAlign='center';ctx.fillText(String(sceneOf[i]+1).padStart(2,'0'),1071,590);ctx.restore();
 if(id==='reader'||id==='book')return 0;
 if(id==='ring')type('BRRRIING!',800,160,76*pop,'#ffcc50',-.17);
 if(id==='tokyo'&&cel)type('BRRRIING!',203,389,46*pop,'#ffcc50',-.12);
 if(id==='pick'&&cel)say('HELLO?',325,274,755,369);
 if(id==='ear'&&cel===2)type('KLIK!',278,504,62*pop,blue,-.13);
 if(id==='lines'&&!cel)type('BRRRIING!',236,246,65*pop,'#ffcc50',-.18);
 if(id==='pickup')say('RADIO [DSS]. YOU’RE ON THE AIR.',356,484,615,370,false,28);
 if(id==='caller'&&!cel&&t>=beatTime(116))say('PLEASE, GO AHEAD.',818,378,642,330,false,30);
 if(id==='caller'&&cel)say('MIRA!',338,486,194,334,true,43,[476,377]);
 if(id==='listen'&&cel===1)say('WHO IS THIS?',832,405,642,330);
 if(id==='fork')type('BRRING!',562,321,67*pop,'#ffcc50',-.09);
 if(id==='sync')type(t<dataBurst.start_s?'EEEEEE':'KSSSHHH',251,514,70,'#92feff',-.07);
 if((id==='turn'||id==='chorus')&&t>=groupCry.start_s&&t<beatTime(316))groupBalloon();
 if(id==='question')say('HOW DID WE ALL...',752,138,490,239);
 if(id==='air')say('...GET ON THE AIR?',782,136,707,387,true);
 if(id==='mouth'&&cel){
  const swell=ease((a+beatTime(429)-beatTime(430))/.25);
  type('AAAH!',236,384,80+24*swell,blue,-.22)
 }
 if(id==='rupture')type('KRA-KOOM!',429,490,116*pop,'#ffbf45',-.12);
 if(id==='convert'&&cel){
  say('YOU ARE ON THE AIR.',412,403,793,330,true);
  if(cel===2)say('JOIN US.',682,501,836,350,true,37)
 }
 const listener=voices.indexOf(id);
 if(listener>=0){
  // Keep each clue on the page as the next portrait lights up.
  box(callSlots[0][3],34,17,39);
  if(listener>=1)box(callSlots[1][3],202,61,39);
  const [x,y,w,h]=windows[listener],edge=y+h;
  say(listenerSpeech[listener],x+w/2,edge+36,x+w*(listener%2?.27:.74),edge-14,false,24);
  return 0
 }
 const bottom=['ridge','roof','clamp','signal'].includes(id);
 return box(cap,34,bottom?530:30)
}
