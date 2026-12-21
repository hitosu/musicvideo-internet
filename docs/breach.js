// The outer mycelium stays on screen as the panels slide underneath it.
// Each tendril and colony is reconstructed from score time, even after a seek.
function growth(t,from,to){
 return ease((t-beatTime(from))/(beatTime(to)-beatTime(from)))
}
// Feather alpha on a separate layer so the paper, type and printed outlines stay sharp.
function inkBuffer(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d')
}
const colony=inkBuffer(1,1),captionLayer=inkBuffer(1,1),reveal=inkBuffer(762,506),cells=[];
function fadeBand(g,x,y,w,h,edge,vertical=false){
 const ramp=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
 for(const [u,a] of [[0,0],[.25,.16],[.5,.5],[.75,.84],[1,1]]){
  ramp.addColorStop(edge*u,'rgba(0,0,0,'+a+')');
  ramp.addColorStop(1-edge*u,'rgba(0,0,0,'+a+')')
 }
 g.fillStyle=ramp;g.fillRect(x,y,w,h)
}
function colonyCell(cell){
 if(!cells[cell]){
  const g=inkBuffer(762,506);
  g.drawImage(edgeArt,cell%2*768+3,Math.floor(cell/2)*512+3,762,506,0,0,762,506);
  g.globalCompositeOperation='destination-in';
  fadeBand(g,0,0,762,506,cell===1?.14:.07);
  fadeBand(g,0,0,762,506,.10,true);
  cells[cell]=g.canvas
 }
 return cells[cell]
}
function growingThread(image,amount){
 // A moving soft tip continues beyond the far edge before the full image takes over.
 const width=102,front=(762+width)*amount;
 reveal.globalCompositeOperation='copy';reveal.drawImage(image,0,0);
 reveal.globalCompositeOperation='destination-in';
 const ramp=reveal.createLinearGradient(front-width,0,front,0);
 ramp.addColorStop(0,'black');ramp.addColorStop(1,'transparent');
 reveal.fillStyle=ramp;reveal.fillRect(0,0,762,506);
 return reveal.canvas
}
// Every mushroom fades at its final size and position.
const capFadeSeconds=.16;
function capFade(t,beat){
 return ease((t-beatTime(beat))/capFadeSeconds)
}
function printSprout(cell,x,y,w,angle,amount,g=colony){
 if(amount<=0)return;
 g.save();g.translate(x,y);g.rotate(angle);
 let image=colonyCell(cell);
 if(cell===1&&amount<1)image=growingThread(image,amount);
 else g.globalAlpha*=amount;
 g.drawImage(image,-w/2,-w/3,w,w/1.5);
 g.restore()
}
// A caption can change width or move off screen. Hide its cap before either
// change, then fade in beside the new text once the camera has stopped.
const captionBeats=[517,...story.filter((row,i)=>row[4]>517&&row[3]!==story[i-1][3]).map(row=>row[4])];
const captionFades=captionBeats.map((beat,i)=>{
 const next=beatTime(captionBeats[i+1]??accents.reader.at(-1));
 const end=moves.find(move=>move.end===next)?.begin??next;
 return {beat,end}
});
function captionCap(t){
 const interval=captionFades.find(({beat,end})=>t>=beatTime(beat)&&t<end);
 return interval?capFade(t,interval.beat)*ease((interval.end-t)/capFadeSeconds):0
}
function borderInk(t){
 colony.save();colony.translate((1200-W)/2,(675-H)/2);
 // A thread starts at the rupture and takes over the gutters.
 const first=growth(t,432,451),side=growth(t,443,466),top=growth(t,457,480);
 printSprout(1,812,619,720,-.04,first);
 printSprout(1,1120,313,760,-Math.PI*.51,side);
 printSprout(1,811,-17,760,Math.PI,top);
 printSprout(1,260,626,620,-3.10,growth(t,468,485));
 printSprout(1,-2,300,780,-1.55,growth(t,481,501));
 printSprout(1,232,-7,604,3.13,growth(t,500,520));
 printSprout(0,274,619,355,-.016,capFade(t,475));
 printSprout(0,1115,460,275,-1.55,capFade(t,501));
 printSprout(0,20,232,250,1.54,capFade(t,523));
 printSprout(0,862,617,388,.03,capFade(t,564));
 // Reserve fixed reading areas. Moving text must never punch holes in the frame.
 colony.globalCompositeOperation='destination-out';
 protectType(colony,34,30,850);
 protectType(colony,36,535,475);
 colony.restore()
}
// The small caption ornaments have their own mask and only appear at rest.
function captionInk(t,scene,w){
 const start=moves[scene].end,end=moves[scene+1]?.begin??Infinity;
 const opacity=ease((t-start)/capFadeSeconds)*ease((end-t)/capFadeSeconds);
 if(!opacity)return;
 const g=captionLayer;
 prepareLayer(g,184);
 g.save();g.translate((1200-W)/2,(675-H)/2);
 const curl=growth(t,488,516),stem=growth(t,517,541);
 g.globalAlpha=opacity;
 printSprout(1,25+w,86,165,-.27,curl,g);
 printSprout(1,56,82,140,.27,stem,g);
 g.globalAlpha=1;
 printSprout(0,39+w,38,122,.36,captionCap(t),g);
 g.globalCompositeOperation='destination-out';
 protectType(g,34,30,w);
 g.restore();
 ctx.drawImage(g.canvas,0,0,1200,184)
}
// Cache a soft rectangular halo for each lettered strip. Only the ink under
// the letters is fully protected. The border remains open to fine tendrils.
const halos=new Map();
function protectType(layer,x,y,width){
 if(!width)return;
 const w=Math.ceil(width)+24;
 if(!halos.has(w)){
  const g=inkBuffer(w,72);
  fadeBand(g,0,0,w,72,26/w);
  g.globalCompositeOperation='destination-in';
  fadeBand(g,0,0,w,72,21/72,true);
  halos.set(w,g.canvas)
 }
 layer.drawImage(halos.get(w),x-12,y-12)
}
function prepareLayer(g,height){
 const h=Math.round(height*ink.height/675);
 if(g.canvas.width!==ink.width||g.canvas.height!==h){
  g.canvas.width=ink.width;g.canvas.height=h
 }
 g.setTransform(ctx.getTransform());
 g.clearRect(0,0,1200,height)
}
let borderHeld=false;
function breach(t,r){
 if(t<beatTime(432))return;
 // Between the left cluster and the last lower cluster, reuse one exposure
 // across both camera moves. A resize or seek outside the hold redraws it.
 const hold=t>=beatTime(523)+capFadeSeconds&&t<beatTime(564);
 if(!hold||!borderHeld||colony.canvas.width!==ink.width||colony.canvas.height!==ink.height){
  prepareLayer(colony,675);
  borderInk(t);
  borderHeld=hold
 }
 if(t>=beatTime(568)){
  const spill=growth(t,572,574);
  glint(1050,584,270,spill*(.23+.19*r.drive));
  printSprout(2,1093,544,483,-.15,capFade(t,572));
  printSprout(3,40,607,512,.16,capFade(t,573));
  printSprout(1,873,20,778,.05,spill);
 }
 ctx.drawImage(colony.canvas,0,0,1200,675);
 // Keep the page prompt above the tendrils along the lower edge.
 if(celAt('book',t)===1)box(story[scenes.at(-1).first][3],'center',(675+H)/2-48-24);
 // Keep both final sound lettering and end title in front of the incoming cap.
 const last=celAt('reader',t);
 if(last===1)type('BRRRIING!',425,226,62,paper,-.13);
 if(last===2)type('THE END?',545,223,111,paper,-.08);
}
