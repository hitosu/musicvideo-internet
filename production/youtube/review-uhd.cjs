const {spawnSync}=require('node:child_process');
require('node:fs').mkdirSync('build/production/uhd',{recursive:true});
const out='build/exports/HITOSU - INTERNET - 4K.mp4';
const frames=[0,179,180,...[16,22.2,45,60,79,96,110,128,139,156,189,211,228,234,246,251].map(t=>Math.round((3+t)*60)),15659];
const select=frames.map(i=>'eq(n,'+i+')').join('+');
const filter="scale_cuda=384:216,hwdownload,format=nv12,blackdetect=d=0.01:pix_th=0.04,select='"+select+"',tile=4x5";
const r=spawnSync('ffmpeg',['-nostdin','-y','-xerror','-nostats','-hwaccel','cuda','-hwaccel_output_format','cuda','-i',out,'-an','-vf',filter,'-frames:v','1','-q:v','2','-update','1','build/production/uhd/review.jpg'],{encoding:'utf8'});
console.log('Decode status',r.status);
const warning=r.stderr.split(/\r?\n/).filter(l=>/black_start|rror|corrupt|invalid/i.test(l));
if(r.status!==0||warning.length){console.error(warning,r.stderr.slice(-650));process.exitCode=1}
else console.log('No black frames detected');
