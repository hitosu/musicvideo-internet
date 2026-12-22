const fs=require('node:fs'), {execFileSync:run}=require('node:child_process'), assert=require('node:assert/strict');
const dir='build/production/uhd/', title='HITOSU - INTERNET', mix='audio/'+title+'.flac';
const out='build/exports/'+title+' - 4K.mp4';
const fps=60, seconds=261, frames=seconds*fps, rate=48000, start=3*rate;
const chunks=Array.from({length:Math.ceil(frames/600)},(_,i)=>dir+String(i*600).padStart(5,'0')+'.h264');
if(!process.argv.includes('--verify')){
 for(const file of chunks)assert(fs.statSync(file).size>1000,file);
 const mux=dir+'upload.mp4';
 run('ffmpeg',['-hide_banner','-loglevel','error','-y','-r','60','-f','h264','-i','concat:'+chunks.join('|'),'-i',mix,
  '-map','0:v:0','-map','1:a:0','-map_metadata','-1','-metadata','title=INTERNET','-metadata','artist=HITOSU',
  '-c:v','copy','-bsf:v','h264_metadata=level=5.2:tick_rate=120,setts=pts=N*1000:dts=N*1000:duration=1000:time_base=1/60000',
  '-video_track_timescale','60000','-af','adelay=144000S:all=1,apad=whole_len=12528000','-c:a','aac','-b:a','384k','-ar','48000',
  '-movflags','+faststart',mux],{stdio:'inherit'});
 if(fs.existsSync(out))throw Error('Already exists: '+out);
 fs.renameSync(mux,out)
}
const meta=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',out]));
const [v,a]=meta.streams;
console.log(out,meta.format.size,v.codec_name,v.profile,v.level,v.width,v.height,v.avg_frame_rate,v.color_space,v.color_range,v.bit_rate,v.duration,v.nb_frames,a.codec_name,a.sample_rate,a.channels,a.duration,a.bit_rate);
assert.deepEqual([v.width,v.height,+v.nb_frames,v.avg_frame_rate,+a.sample_rate,a.channels,+a.duration],[3840,2160,frames,'60/1',48000,2,seconds]);
const times=run('ffprobe',['-v','error','-select_streams','v','-show_entries','packet=pts,dts,duration,flags','-of','csv=p=0',out],{encoding:'utf8',maxBuffer:4e6}).trim().split(/\r?\n/);
assert.equal(times.length,frames);
for(const [i,row] of times.entries())assert(row.startsWith([i*1000,i*1000,1000,''].join(',')),row);
console.log('All frame timestamps verified');
function decode(file){
 const d=run('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-ac','1','-ar','48000','-f','f32le','-'],{maxBuffer:60e6});
 return new Float32Array(d.buffer,d.byteOffset,d.length/4)
}
const ref=decode(mix), dest=decode(out);
let peak=0;
for(let i=0;i<start-2048;i++)peak=Math.max(peak,Math.abs(dest[i]));
console.log('Title peak',peak,'FLAC samples',ref.length);
assert(peak<.0001);
for(const t of [0,22,95,142,191,254]){
 let best=-1,delta;
 for(let d=-15;d<=15;d++){
  let xx=0,xy=0,yy=0;
  for(let i=t*rate;i<(t+2)*rate;i++){
   const x=ref[i],y=dest[i+start+d];
   xx+=x*x;xy+=x*y;yy+=y*y;
  }
  const c=xy/Math.sqrt(xx*yy);
  if(c>best){best=c;delta=d}
 }
 console.log('Track second',t,'sample offset',delta,'correlation',best.toFixed(6));
 assert(delta===0&&best>.96)
}
