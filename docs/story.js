// Sheet IDs stay stable across edits. Gaps belong to retired drawings.
// Keep this manifest in JSON format for the offline builder.
const atlasKeys=[
 "p1","p2","p5","p7","p8","p9","p10","p11","p13","p14","p15","p17","p18","p21",
 "p23","p24","p25","p26","p27","p28","p29","p30","p31","p32","p33","p34","p35","p36","p37","p38","p39",
 "s1","s2","s3","s5","s6","s8","v1","v2"
];
// Edit on quarter-note indices. Beat zero is the first attack after the leader.
// Negative one is the beginning of the file. Keep vocal pickups in the audio score.
const beatTime=n=>n===-1?0:score.beats[n];
// A caption stays on the page through every subsequent drawing until replaced.
// Every new scene starts with its own caption. Only story turns inside a scene override it.
const story=[
 [-1,1,'storm','BELL COUNTY. OCTOBER 1986.'],
 [16,2,'poles','IT SEEMED LIKE ANY OTHER NIGHT.'],
 [32,57,'seed','BUT NO ONE KNEW WHO WAS ABOUT TO CALL.'],
 [40,58,'wire'],
 [48,5,'ring','CEDAR STREET.'],
 [58,37,'pick'],
 [62,6,'answer'],
 [67,7,'ear'],
 [73,137,'dial'],
 [80,96,'studio','DJ MIRA VALE WAS WORKING THE LATE SHIFT.'],
 [96,133,'lines'],
 [105,114,'pickup'],
 [112,141,'caller'],
 [128,130,'listen'],
 [144,93,'roots','FOR YEARS, SOMETHING HAD SLEPT BENEATH THEIR FEET.'],
 [160,94,'root','TONIGHT, IT FOUND THE CABLE.'],
 [176,94,'fork'],
 [192,95,'line','MIRA HAD ONE LINE. FOUR CALLS CAME THROUGH AT ONCE.'],
 [208,130,'mic'],
 [224,130,'reply'],
 [239,101,'truck','MIRA RECOGNIZED THE VOICES.'],
 [246,97,'diner','THEY BELONGED TO FOUR OF HER REGULAR LISTENERS.'],
 [254,99,'tv'],
 [262,103,'cop'],
 [272,105,'question','ROUTE 9 DINER.'],
 [284,106,'air'],
 [292,65,'signal','IT HAD A VOICE. NOW IT HAD A TRANSMITTER.'],
 [304,108,'turn','THE FIRST ANSWER CAME FROM UNDER THE FLOOR.'],
 [312,18,'chorus'],
 [320,19,'sidewalk'],
 [328,20,'mass','THE WHOLE BLOCK ANSWERED.'],
 [336,109,'valley','HIGH ABOVE TOWN, MIRA WATCHED.'],
 [350,109,'bridge'],
 [358,109,'join'],
 [368,109,'ridge','THE GLOW STOPPED AT THE FOOT OF THE RIDGE.'],
 [384,110,'roof','THEN IT FOUND A WAY UP.'],
 [400,111,'clamp'],
 [416,143,'carrier','BACK ON CEDAR STREET...'],
 [422,144,'sync'],
 [429,37,'mouth'],
 [432,25,'rupture','THE STREET SPLIT OPEN.'],
 [440,26,'gills','THE SIGNAL TRAVELED DEEPER.'],
 [448,112,'forest','THOUSANDS MORE WERE WAKING UP.'],
 [456,112,'wave'],
 [464,132,'taken','EVERY MOUTH WAS A TRANSMITTER.'],
 [472,43,'street'],
 [480,110,'town'],
 [488,29,'ny','NEW YORK.'],
 [496,55,'tokyo','TOKYO.'],
 [504,31,'paris','PARIS.'],
 [512,117,'land','THE WHOLE WORLD WAS ON THE LINE.'],
 [520,117,'earth'],
 [527,33,'alone','BACK AT RADIO [DSS]...'],
 [535,135,'phones'],
 [544,136,'wrist'],
 [552,69,'convert'],
 [560,121,'book','TURN THE PAGE.'],
 [567,124,'reader']
].map(([beat,pic,action,cap])=>[beatTime(beat),pic,action,cap,beat]);

// Internal pose and lettering changes use the same clock as cuts and page moves.
const accents={
 studio:[88],lines:[103],pick:[59,60],ear:[70,71],dial:[74,76],caller:[120],listen:[129,134,136,138,140],carrier:[420],question:[275],
 mouth:[430],tokyo:[498,500],convert:[553,555],earth:[521,522,523],
 book:[562,565,566],reader:[572,574]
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
 ['storm',1],['seed',57],['ring',37],['studio',38],['root',94],['line',49],
 ['truck',49],['question',105],['turn',17],['valley',109],['roof',110],['carrier',37],
 ['gills',26],['taken',132],['ny',32],['alone',40],['book',121]
].map(([name,plate])=>{
 const first=story.findIndex(row=>row[2]===name);
 return {name,plate,first,at:story[first][0]}
});
// Resolve once so seeking and stepping backwards show the same narration.
for(const {name,first} of scenes)if(!story[first][3])throw Error('Missing scene caption: '+name);
for(let i=1;i<story.length;i++)story[i][3]??=story[i-1][3];
const sceneOf=story.map((_,i)=>scenes.findLastIndex(s=>i>=s.first));
const fullPage=new Set(['air','signal','sidewalk','rupture','forest','wave','street','town','land','earth','convert','reader']);
const inserts={
 poles:[577,221,510,354],wire:[44,112,520,343],
 ring:[97,116,665,405],answer:[39,170,427,315],ear:[39,170,427,315],dial:[39,143,475,347],
 studio:[297,105,779,471],lines:[303,95,766,504],pickup:[266,120,800,458],
 caller:[46,166,311,235],earpiece:[650,210,422,289],roots:[317,128,760,460],
 line:[49,111,767,448],mic:[297,115,765,448],reply:[297,115,765,448],
 turn:[388,353,344,221],chorus:[199,134,730,454],mass:[199,134,730,454],
 clamp:[320,105,748,448],carrier:[291,109,761,451],coffee:[48,177,450,304],
 ny:[386,112,694,449,85],tokyo:[394,113,682,454],
 tokyoPhone:[41,160,319,216],paris:[386,112,694,449,-85],
 alone:[49,116,680,396],phones:[49,116,680,396],wrist:[49,116,680,396]
};
const voices=['truck','diner','tv','cop'];
// Reserve two lines above the portraits and one below from the first exposure.
const windows=[[153,119,393,201],[574,119,393,201],[153,345,393,201],[574,345,393,201]];
// The four voices share a single channel.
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
