const places={
 studio:'DSS RADIO, BELL COUNTY.',turn:'INSIDE THE ROUTE 9 DINER…',
 climb:'ON THE ROOF…',
 ny:'NEW YORK, BROOKLYN BRIDGE.',tokyo:'TOKYO, SHIBUYA.',paris:'PARIS, CHAMP DE MARS.',
 earth:'250 MILES ABOVE EARTH…',alone:'BACK AT DSS RADIO…'
};
const callerLabels=['COUNTY LINE','ROUTE 9 DINER','EAST SIDE','PATROL CAR 6'];
function locator(j,l,b,active){
 ctx.save();ctx.translate(l+7,b-33);
 ctx.font='italic 900 19px Arial';
 const str='0'+(j+1)+'  /  '+callerLabels[j],w=ctx.measureText(str).width+23;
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
function box(txt,x,y){
 ctx.font='italic 900 26px Arial';const w=ctx.measureText(txt).width+38;
 ctx.fillStyle=black;ctx.fillRect(x-4,y-4,w+12,61);ctx.fillStyle='#ffda83';ctx.fillRect(x,y,w,48);
 ctx.fillStyle=black;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(txt,x+18,y+25);return w
}
function bubble(txt,x,y,k=1,chorus=false,headphones=false){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ctx.font='italic 900 35px Arial';const w=ctx.measureText(txt).width/2+38;
 ctx.strokeStyle=black;ctx.fillStyle=chorus?'#91f8ff':paper;ctx.lineWidth=6;
 ctx.beginPath();ctx.ellipse(0,0,w,52,-.034,0,2*Math.PI);ctx.fill();ctx.stroke();
 ctx.beginPath();
 if(headphones){
  // The recorded voice points at the earpiece, with a radio-style lightning tail.
  ctx.lineJoin='round';
  ctx.moveTo(w-8,-12);ctx.lineTo(w+76,6);ctx.lineTo(w+60,19);
  ctx.lineTo(w+146,28);ctx.lineTo(w+28,38);ctx.lineTo(w+43,22);ctx.lineTo(w-12,19)
 }else{
  const s=x>580?-1:1;
  ctx.moveTo(s*12,46);ctx.lineTo(s*91,101);ctx.lineTo(s*52,41)
 }
 ctx.stroke();ctx.fill();
 ctx.fillStyle=black;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,0);ctx.restore()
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
// Follow the severed copper in plate 59 down to the illuminated seam.
// The paths share the drawing's crop and pan, including in reading mode.
const phantomWires=[
 [609,252.5,1,'C640 261 674 246 683 273 S664 319 676 346 Q687 380 605 406'],
 [639,269,.6,'C676 269 669 309 659 335 Q650 366 605 368 T535 406'],
 [656.5,292.5,1,'C671 292 690 284 697 306 C708 343 648 354 637 373 S604 400 567 406'],
 [639,302.5,.48,'C665 298 676 306 680 322 T665 369'],
 [656,315,1,'C690 320 653 345 632 349 C583 359 598 390 516 399 L482 406'],
 [635,323,.55,'C673 329 644 363 609 381 Q586 393 580 406'],
 [602,334,1,'C637 345 591 368 563 370 C514 374 499 405 413 406'],
 [535,319,.55,'C577 333 532 367 502 371 Q483 374 453 400 L413 406']
].map(([x,y,gain,curve])=>({x,y,gain,path:new Path2D('M'+x+' '+y+curve)}));
function phantomSignal(t,r){
 const reach=growth(t,160,166);
 if(!reach)return;
 ctx.save();ctx.lineCap='round';
 const pulse=.76+.16*r.pluck+.12*r.lead;
 for(const {x,y,gain,path} of phantomWires){
  const power=gain*pulse*clamp(reach*5);
  ctx.globalAlpha=power;
  glint(x,y,16,.75);glint(x,y,3.2,1);
  const length=reach*265;
  ctx.setLineDash([length,400]);
  for(const [width,alpha,color] of [[12,.09,'#006aff'],[5,.22,'#008bff'],[2,.47,'#00d7ff'],[.85,1,'#abffff']]){
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.globalAlpha=power*alpha;ctx.stroke(path)
  }
  // A short highlight travels down each strand once every four beats.
  const travel=(t-beatTime(160))/(beatTime(164)-beatTime(160))%1*265;
  if(travel<length){
   ctx.setLineDash([0,travel,Math.min(14,length-travel),400]);
   ctx.strokeStyle='#bcffff';ctx.lineWidth=1.5;ctx.stroke(path)
  }
 }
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
 switch(id){
 case 3:case 14:case 16:case 34:case 36:
  glint(x,y,29+ease(u)*39,.15+ease(u)*beat);break;
 case 5:case 6:
  glint(x,y,73,.14+.72*Math.pow(Math.sin(a*7),4));break;
 case 7:
  glint(176,279,64,1-ease(u*1.8));glint(608,233,58,ease(u)*beat);break;
 case 8:
  for(const [px,py] of [[293,437],[336,439],[382,441],[429,443]])
   glint(px,py,29,.18+.7*r.kick+.22*r.snare_perc,'255,59,21');
  break;
 case 9:
  glint(687,356,43,.08+.47*r.tick+.19*r.bass,'255,147,48');break;
 case 10:
  for(const [j,[px,py]] of [[448,156],[477,149],[513,139],[548,155],[564,185],[600,177],[630,175]].entries())
   glint(px,py,24,.18+.52*Math.pow(Math.cos(3*a-j*.7),4));
  break;
 case 12:
  for(const [j,[px,py]] of [[406,234],[462,176],[512,144],[475,39],[584,56],[641,90]].entries())
   glint(px,py,24,ease(9*u-j)*(.28+.56*r.echo+.34*r.lead));
  break;
 case 13:glint(400,331,55,beat);break;
 case 15:glint(256,185,35,ease(u)*beat);break;
 case 22:
  for(const [j,[px,py]] of [[256,312],[328,291],[384,255],[468,286],[519,232],[567,259]].entries())
   glint(px,py,35,.1+.64*Math.pow(Math.cos(a*7-j*.65),6));
  break;
 case 23:case 25:{
  const [px,py]=id===23?[541,282]:[346,357];
  const v=clamp(a/(id===23?.86:1.24));
  if(v===1)break;
  glint(px,py,95,1-v,'255,137,46');
  ctx.strokeStyle='#ffca62';ctx.lineWidth=1.8;
  for(let j=0;j<22;j++){
   const theta=j*2.4,len=(70+30*Math.cos(j*7))*v;
   ctx.globalAlpha=1-v;ctx.beginPath();
   ctx.moveTo(px+len*Math.cos(theta),py+len*Math.sin(theta)+45*v*v);
   ctx.lineTo(px+1.27*len*Math.cos(theta),py+1.27*len*Math.sin(theta)+58*v*v);ctx.stroke()
  }
  break
 }
 case 24:glint(439,116,102,.15+.54*r.pluck+.34*r.sequence);break;
 case 45:{
  // The last two voices light their own plugs on both syllables.
  [[318,165],[346,228],[374,293],[404,353]].forEach(([px,py],j)=>{
   const {ee,ah}=whispersAt[j];
   if(t>=ee)glint(px,py,43,.2+.68*Math.exp(-(t-(t>=ah?ah:ee))*4))
  });
  glint(x,y,66,ease((t-beatTime(232))*4)*beat);break
 }
 case 46:glint(617,83,55,.27+.38*r.snare_perc,'255,48,27');break;
 case 47:
  for(const [j,py] of [67,193,235,255].entries())
   glint(415,py,59/(1+j),.24+.43*r.kick,'255,58,37');
  break;
 case 49:
  for(const [j,px] of [282,372,478].entries())
   glint(px,320,49,.2+.39*[r.kick,r.pluck,r.snare_perc][j],'255,126,32');
  break;
 case 52:
  for(const [j,px] of [214,241,268,298,326,354,505,530,556,581].entries())
   glint(px,183,22,.12+.58*Math.pow(Math.cos(a*9-j*.49),4),'255,27,11');
  break;
 case 57:{
  const ghost=growth(t,34,35)*(1-growth(t,39,40));
  for(const [px,py] of [[133,340],[180,331],[183,388],[268,343]])
   glint(px,py,22,.33*ghost);
  glint(x,y,68,.12+.38*r.bell+.4*r.sequence+.47*r.pluck);break
 }
 case 58:case 59:case 60:
  if(id===59)phantomSignal(t,r);
  glint(x,y,68,.12+.38*r.bell+.4*r.sequence+.47*r.pluck);break;
 case 62:
  glint(410,380,43,.16+.56*r.kick,'255,31,18');
  glint(628,257,33,.22+.36*r.snare_perc,'255,55,27');break;
 case 63:
  // The brass ID plate stays on the console after the fader moves.
  ctx.save();ctx.globalCompositeOperation='source-over';
  ctx.beginPath();ctx.moveTo(534,242);ctx.lineTo(710,248);ctx.lineTo(705,295);ctx.lineTo(521,289);ctx.closePath();ctx.clip();
  ctx.drawImage(stationArt,768,512,768,512,0,0,768,512);
  ctx.restore();glint(500,70,137,.13+.29*r.bell+.15*r.snare_perc,'255,39,25');
  break;
 case 83:{
  const answer=growth(t,293,294);
  glint(265,226,98,.32+.5*r.kick,'255,40,44');
  glint(536,235,124,answer*(.48+.45*r.kick));break
 }
 case 84:glint(385,181,128,.3+.4*r.drive+.5*r.kick);break;
 case 85:glint(359,289,64,.19+.28*r.bell);break;
 case 86:glint(438,327,94,.13+.54*r.tick);break;
 case 64:glint(x,y,95,.12+.64*r.kick+.44*r.pluck);break;
 case 65:glint(297,92,78,.26+.62*r.kick,'255,32,28');break;
 case 68:glint(x,y,116,.12+.51*r.kick+.4*r.sequence);break;
 case 73:case 74:glint(656,85,85,.12+.44*r.bell,'255,105,55');break;
 case 75:case 76:glint(635,175,125,.08+.18*r.tick+.14*r.sequence);break;
 case 77:case 78:glint(368,44,60,.16+.2*r.lead,'251,130,35');break;
 case 79:case 80:glint(389,45,111,.2+.5*r.kick,'255,39,28');break;
 case 35:glint(x,y,106,ease(u)*.5);break;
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
 if(id==='ring')type('BRRRIING!',800,160,76*pop,'#ffcc50',-.17)
 if(id==='tokyo'&&cel)type('BRRRIING!',203,389,46*pop,'#ffcc50',-.12);
 if(id==='pick'&&cel)bubble('HELLO?',214,174,1);
 if(id==='first')type('KLIK!',263,414,96*pop,blue,-.2);
 if(id==='sync')type(t<dataBurst.start_s?'EEEEEE':'KSSSHHH',251,514,70,'#92feff',-.07);
 if((id==='turn'||id==='chorus')&&t>=groupCry.start_s&&t<beatTime(316))groupBalloon();
 if(id==='listen'&&cel===1)bubble('MARA!',270,200,1,true,true);
 if(id==='listen'&&cel===2)bubble('WHO IS THIS?',270,166);
 if(id==='appeal'&&cel)bubble('KNOW THIS VOICE?',258,202,.88);
 if(id==='tape')type('KLAK!',821,459,67*pop,'#ffda83',-.19);
 if(id==='warn'&&cel)bubble('TURN IT OFF!',230,172,.96);
 if(id==='mouth'&&cel){
  const swell=ease((a+beatTime(429)-beatTime(430))/.25);
  type('AAAH!',236,384,80+24*swell,blue,-.22)
 }
 if(id==='rupture')type('KRA-KOOM!',429,490,116*pop,'#ffbf45',-.12);
 if(id==='unplugged')type('…?!',785,504,87,blue,-.13);
 if(id==='cut'&&!cel){type('SNAP!',904,514,84*pop,'#ffcb60',-.25)}
 if(id==='reply'&&cel)bubble('FOUR VOICES?',515,183,.78);
 if(id==='alone'&&cel)bubble('…HELLO?',898,154);
 if(id==='convert'&&cel)bubble('WE HEAR YOU.',245,160,1,true);

 const placeWidth=places[id]&&(id!=='turn'||t<groupCry.start_s)?box(places[id],36,535):0;
 if(id==='reader'&&cel===2)return {boxWidth:0,placeWidth};
 const bottom=['relief','roof','align','mirror','signal','mouth'].includes(id);
 return {boxWidth:box(cap,34,bottom?530:30),placeWidth};
}
