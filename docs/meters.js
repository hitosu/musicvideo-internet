// Source coordinates in a 768 x 512 panel. Each small dial has a pivot,
// the top of its arc, a half span and one or more printed pointer lines.
// Keep the registration of the rack and desk across Mira's pose changes.
function dial(x,y,topX,topY,span,...lines){
 return {x,y,topX,topY,span,lines}
}
const rack=dial(50,149,51,138,14,[41,140,47,149]);
const studioPair=[
 dial(600,362,604,330,33,[578,340,597,362],[608,361,619,349]),
 dial(705,354,709,320,35,[683,330,701,354],[713,353,724,342]),
 rack
];
const reactionPair=[
 dial(605,364,609,331,33,[583,341,603,364]),
 dial(712,355,715,321,35,[689,330,708,355]),rack
];
const phonePair=[
 dial(135,74,131,42,35,[100,54,127,75]),
 dial(256,68,252,37,35,[222,48,248,69])
];
const desk=[
 dial(278,381,278,369,16,[265,373,274,381]),
 dial(327,379,327,367,15,[315,371,323,379]),
 dial(374,376,374,365,14,[362,369,370,376])
];
const meterFaces={
 33:[dial(696,436,700,414,24,[683,422,692,436],[700,415,696,436]),
     dial(769,430,773,408,24,[755,414,763,429])],
 38:desk,40:desk,
 49:[dial(280,338,287,314,27,[266,320,276,337]),
     dial(372,339,379,312,30,[354,319,367,338]),
     dial(478,341,486,311,34,[455,318,472,339])],
 69:[dial(65,412,62,390,23,[41,399,59,412],[62,390,66,411]),
     dial(143,408,140,388,21,[121,396,138,408],[140,388,143,407]),
     dial(86,267,85,255,10,[85,255,86,267])],
 109:[dial(474,458,480,437,31,[450,445,462,458],[478,438,474,457],[490,457,504,445]),
      dial(580,458,585,437,31,[555,445,567,459],[584,438,580,458],[595,457,610,445])],
 113:[dial(621,336,626,308,32,[604,315,618,335],[626,335,647,318]),
      dial(719,332,723,303,32,[707,314,716,331],[725,330,735,321])],
 114:studioPair,130:studioPair,131:studioPair,
 133:phonePair,134:phonePair,
 145:reactionPair,146:reactionPair
};

// Restore the narrow strips of amber glass once, before generating mipmaps.
// Sample across each line at the same height so the backlight stays shaded.
function clearPrintedPointers(key,img){
 if(!key.startsWith('p'))return;
 const first=4*(Number(key.slice(1))-1)+1;
 for(let cell=0;cell<4;cell++){
  const faces=meterFaces[first+cell];
  if(!faces)continue;
  const left=cell%2*768,top=Math.floor(cell/2)*512;
  for(const {lines} of faces){
   const xs=lines.flatMap(([x,,u])=>[x,u]),ys=lines.flatMap(([,y,,v])=>[y,v]);
   const x=Math.min(...xs)-5,y=Math.min(...ys);
   const w=Math.max(...xs)-x+5,h=Math.max(...ys)-y;
   const patch=document.createElement('canvas');
   patch.width=w;patch.height=h;
   const g=patch.getContext('2d',{willReadFrequently:true});
   g.drawImage(img,left+x,top+y,w,h,0,0,w,h);
   const pixels=g.getImageData(0,0,w,h),rgb=pixels.data;
   for(const [x0,y0,x1,y1] of lines){
    for(let row=Math.min(y0,y1);row<Math.max(y0,y1);row++){
     const center=x0+(row+.5-y0)*(x1-x0)/(y1-y0);
     const i=((row-y)*w+Math.floor(center)-x)*4;
     // A graduation can touch the old needle. Ignore a dark sample on
     // either side instead of dragging the graduation across the glass.
     let l=i-16,r=i+16;
     if(rgb[l]+48<rgb[r])l=r;
     if(rgb[r]+48<rgb[l])r=l;
     for(let j=-3;j<=3;j++){
      for(let c=0;c<3;c++)rgb[i+4*j+c]=((4-j)*rgb[l+c]+(4+j)*rgb[r+c])/8
     }
    }
   }
   gl.texSubImage2D(gl.TEXTURE_2D,0,left+x,top+y,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  }
 }
}

// Read the recorded level at film time, independent of player volume.
function meterLevels(t){
 const {start,rate,levels}=score.meters.findLast(track=>track.start<=t)??score.meters[0];
 const pos=Math.max(0,Math.min(levels.length/2-1,(t-start)*rate));
 const i=Math.floor(pos);
 return [0,1].map(channel=>{
  const a=levels[2*i+channel],b=levels[2*i+channel+2]??a;
  return (a+(b-a)*(pos-i))/1000
 })
}
function drawMeters(t,id){
 const stereo=meterLevels(t);
 ctx.save();ctx.globalCompositeOperation='source-over';
 ctx.fillStyle='#1c0d19';
 if(id===95){
  // In the close-up the pivots are hidden below the bottom bezel.
  ctx.beginPath();ctx.rect(166,152,493,97);ctx.clip();
  for(const [channel,cx] of [280,550].entries()){
   ctx.save();ctx.translate(cx,294);ctx.rotate(-.79+1.56*clamp(stereo[channel]/.40));
   ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(-1,-125);ctx.lineTo(1,-125);ctx.lineTo(3,0);
   ctx.fill();
   ctx.fillStyle='#99392a';ctx.fillRect(0,-123,1,92);
   ctx.restore()
  }
 }else{
  const mix=Math.hypot(...stereo)/Math.SQRT2;
  const levels=[38,40,49].includes(id)?[stereo[0],mix,stereo[1]]:[...stereo,mix];
  meterFaces[id].forEach(({x,y,topX,topY,span},i)=>{
   // A foreshortened arc in the plane of this panel, not a screen-space rotation.
   const u=2*clamp(levels[i]/.40)-1;
   const dx=topX-x+span*u,dy=(y-topY)*(1-.29*u*u)+1;
   const length=Math.hypot(dx,dy),half=Math.max(.7,span*.034);
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dx,dy));
   ctx.beginPath();ctx.moveTo(-half,0);ctx.lineTo(-.46*half,-length);
   ctx.lineTo(.46*half,-length);ctx.lineTo(half,0);ctx.fill();
   ctx.restore()
  })
 }
 ctx.restore()
}
