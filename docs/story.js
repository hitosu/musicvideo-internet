const atlasCounts={p:22,s:8,v:2};
// Edit on quarter-note indices. Beat zero is the first attack after the leader.
// Negative one is the beginning of the file. Keep vocal pickups in the audio score.
const beatTime=n=>n===-1?0:score.beats[n];
// A caption stays on the page through every subsequent drawing until replaced.
// Every new scene starts with its own caption. Only story turns inside a scene override it.
const story=[
 [-1,1,'storm','SOMEWHERE IN BELL COUNTY, OCTOBER 1986…'],
 [16,2,'birds','THE LINES WENT DEAD AT DUSK.'],
 [32,57,'seed','SOMETHING PICKED UP.'],
 [40,58,'wire'],
 [48,5,'ring','ON CEDAR STREET, A DEAD PHONE RANG.'],
 [58,37,'pick'],
 [62,6,'answer'],
 [67,7,'ear'],
 [74,37,'first'],
 [80,9,'studio','DJ MIRA VALE HOSTED THE LATE SHOW FOR LONELY LISTENERS.'],
 [96,8,'lines','FOUR CALLS CAME IN AT ONCE.'],
 [105,62,'tape'],
 [112,11,'reel','ONE VOICE WHISPERED HER NAME ON ALL FOUR LINES.'],
 [128,38,'listen'],
 [144,12,'map','ALL FOUR LINES RAN UNDER MAIN STREET.'],
 [160,59,'root','SIX FEET DOWN, THE WIRES ENDED.'],
 [176,60,'mirror','ON THE OTHER SIDE, THE LIGHTS WERE ON.'],
 [192,11,'replay','AT HALF SPEED, THE VOICE BEGAN TO SPLIT.'],
 [208,50,'mic'],
 [224,45,'reply'],
 // Land one beat later so the fourth vowel stays visible during the pickup.
 [239,77,'truck','ALL FOUR WERE REGULARS ON HER SHOW.'],
 [246,73,'diner'],
 [254,75,'tv','NONE OF THEM HAD CALLED.'],
 [262,79,'cop'],
 [272,61,'appeal','MIRA ASKED HER LISTENERS FOR HELP.'],
 [284,63,'air','SHE PLAYED THE TAPE ON THE AIR.'],
 [292,65,'signal'],
 [304,64,'turn','THEY ANSWERED IN MIRA’S VOICE.'],
 [312,18,'chorus'],
 [320,46,'warn'],
 [328,20,'mass'],
 [336,21,'climb','MIRA HAD TO GET DSS OFF THE AIR.'],
 [350,23,'cut'],
 [358,52,'unplugged'],
 [368,66,'relief','DSS WENT SILENT. THE TOWN KEPT TALKING.'],
 [384,67,'roof'],
 [400,87,'align','TWO TOWNS. ONE FREQUENCY.'],
 [416,53,'carrier','CEDAR STREET WAS STILL ON THE LINE.'],
 [422,68,'sync'],
 [429,37,'mouth'],
 [432,25,'rupture','THEY’D SLEPT FOR AGES. THEN WE ANSWERED.'],
 [440,26,'gills','THEY’D SLEPT FOR AGES. THEN WE ANSWERED.'],
 [448,42,'forest'],
 [456,28,'wave'],
 [464,43,'taken','EVERY MOUTH WAS A TRANSMITTER.'],
 [472,43,'street'],
 [480,27,'town'],
 [488,29,'ny','BY MIDNIGHT, THE WHOLE WORLD WAS ON THE LINE.'],
 [496,55,'tokyo'],
 [504,31,'paris'],
 [512,44,'land'],
 [520,32,'earth'],
 [527,33,'alone','ONE LISTENER LEFT.'],
 [535,34,'phones'],
 [544,35,'iris'],
 [552,69,'convert','AT LAST, NOBODY WAS ALONE.'],
 [560,71,'book','TURN THE PAGE.'],
 [568,72,'reader']
].map(([beat,pic,action,cap])=>[beatTime(beat),pic,action,cap,beat]);

// Internal pose and lettering changes use the same clock as cuts and page moves.
const accents={
 birds:[22],wire:[44,46],air:[286],signal:[293],cut:[354],pick:[59,60],listen:[132,137],reply:[228],appeal:[275],warn:[321],
 mouth:[430],taken:[466],tokyo:[498,500],alone:[530],convert:[553],reader:[571,574]
};
// Keep the diner's three poses registered across the first two vocal lines.
const dinerLine=score.voice.find(v=>v.start_s>135&&v.start_s<137);
const groupCry=score.voice.find(v=>v.start_s>139&&v.start_s<140).parts[0];
const dinerTurn=beatTime(306),dinerVoice=dinerLine.end_s-.55;
const syncTone=score.modem.find(e=>e.frequency_hz===2100);
const dataBurst=score.modem.at(-1);
function dinerPose(t){
 return t<dinerTurn?81:t<dinerVoice?17:82
}
// The stressed syllable precedes the beat. Absolute seconds from the original FLAC.
const netAt={truck:107.27,diner:110.83,tv:114.38,cop:117.94};
function celAt(action,t){
 if(Object.hasOwn(netAt,action))return Number(t>=netAt[action]);
 const marks=accents[action];
 return marks?marks.filter(n=>t>=beatTime(n)).length:0
}
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function pulse(list,t,rate=9){
 let lo=0,hi=list.length;
 while(lo<hi){const k=(lo+hi)>>1;if(list[k]<=t)lo=k+1;else hi=k}
 return lo?Math.exp((list[lo-1]-t)*rate):0
}
function rhythm(t){
 const a={};
 for(const k of ['kick','tick','snare_perc','sequence','lead','bell','echo','pluck','bass','drive'])
 a[k]=pulse(score[k],t,k==='tick'?25:k==='lead'?2:9);
 const slide=score.slides.find(e=>e.start_s<=t&&t<e.end_s);
 a.bend=slide?Math.sin(Math.PI*(t-slide.start_s)/(slide.end_s-slide.start_s))*Math.sign(slide.to_midi-slide.midi):0;
 return a
}

// Single page moves only between locations. A full-page drawing can replace
// the backing plate without leaving the current panel.
const scenes=[
 ['storm',1],['seed',57],['ring',37],['studio',38],['root',59],['replay',49],
 ['truck',49],['appeal',46],['turn',17],['climb',21],['relief',66],['carrier',53],
 ['gills',26],['taken',43],['ny',32],['alone',40],['book',71]
].map(([name,plate])=>{
 const first=story.findIndex(row=>row[2]===name);
 return {name,plate,first,at:story[first][0]}
});
// Resolve once so seeking and stepping backwards show the same narration.
for(const {name,first} of scenes)if(!story[first][3])throw Error('Missing scene caption: '+name);
for(let i=1;i<story.length;i++)story[i][3]??=story[i-1][3];
const sceneOf=story.map((_,i)=>scenes.findLastIndex(s=>i>=s.first));
const fullPage=new Set(['mirror','signal','warn','roof','align','mouth','rupture','forest','convert','reader']);
// x, y, width, height, optional signed slant of the left ink edge.
const inserts={
 birds:[577,221,510,354],wire:[44,112,520,343],
 ring:[97,116,665,405],answer:[39,170,427,315],ear:[39,170,427,315],
 studio:[290,109,794,470],lines:[303,95,766,504],tape:[260,120,800,458,105],
 reel:[367,140,710,445],map:[317,128,760,460],
 replay:[49,111,767,448],mic:[297,115,765,448],reply:[313,116,750,478],
 appeal:[349,112,718,466],air:[78,106,738,488],
 turn:[388,353,344,221],chorus:[199,134,730,454],mass:[199,134,730,454],
 cut:[306,103,781,464,140],unplugged:[409,130,668,435,-84],
 carrier:[291,109,761,451],wave:[58,96,807,475,-77],
 town:[49,107,748,459],ny:[386,112,694,449,85],tokyo:[394,113,682,454],
 tokyoPhone:[41,160,319,216],paris:[386,112,694,449,-85],land:[401,124,678,418],
 alone:[49,116,680,396],phones:[49,116,680,396],iris:[49,116,680,396]
};
const voices=['truck','diner','tv','cop'];
const windows=[[122,102,422,230],[576,102,422,230],[122,359,422,230],[576,359,422,230]];
// First the tape resolves into four voices. Then Mira singles them out by ear.
const splitAt=[194,196,200,204].map(beatTime);
// A short 'ee', a rest under the snare, then 'ah' on the syncopated kick.
// The fourth pair continues the pattern under the synth pickup.
const whispersAt=[212,220,228,236].map((beat,j)=>{
 const ee=beatTime(beat),ah=[95.67,99.225,102.785,106.33][j];
 return {ee,rest:ee+.32,ah,end:ah+.31}
});
function vowelAt(j,t){
 const {ee,rest,ah,end}=whispersAt[j];
 if(t>=ee&&t<rest)return 'ee';
 if(t>=ah&&t<end)return 'ah';
 return ''
}
const callSlots=voices.map(name=>story.find(row=>row[2]===name));
function cueAt(scene,t){
 return Math.max(scenes[scene].first,Math.min((scenes[scene+1]?.first??story.length)-1,
  story.findLastIndex(c=>c[0]<=t)))
}
