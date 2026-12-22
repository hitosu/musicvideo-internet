const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path'), fs=require('node:fs');
(async()=>{
 fs.mkdirSync('build/exports',{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:3840,height:2160}});
  const url=pathToFileURL(path.resolve('build/INTERNET.html'));url.search='title';
  await p.goto(url.href);
  await p.waitForFunction(()=>document.body.dataset.title==='ready');
  await p.addStyleTag({content:`
  .titleCard .eyebrow{display:none}
  .titleCard header{top:26vh;left:6vw;filter:drop-shadow(0 .5vw .25vw #090315)}
  .titleCard header img{width:29vw}
  .titleCard #hero{width:57vw;top:60%;left:3.8vw}
  .titleCard #gate{background:linear-gradient(90deg,#070319ce,#0c021b70 36%,transparent 67%),linear-gradient(#14022233,transparent 48%,#08031922)}
  .titleCard svg{filter:drop-shadow(0 .65vw 0 #060512) drop-shadow(0 .2vw 1vw #100313c0)}
  `});
  await p.evaluate(()=>{
   clear();
   quad('p1',0,0,0,1200,675,1.05,.13,1,1.04,.005);
   quad('s3',0,525,-60,1100,735,1.11,.68);
   quad('s2',2,264,-7,1420,1420/1.5,1.16,.34);
   quad('s6',3,784,394,497,332,1.06,.42);
  });
  await p.screenshot({path:'build/exports/INTERNET-thumbnail.jpg',type:'jpeg',quality:94});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
