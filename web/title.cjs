// Export the same clean, fixed cover used by the title route. No scene clock or audio offset.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const out=path.resolve('build/exports/INTERNET-title.png');
 fs.mkdirSync(path.dirname(out),{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:3840,height:2160}});
  const url=pathToFileURL(path.resolve('build/INTERNET.html'));
  url.search='title';
  await p.goto(url.href);
  await p.waitForFunction(()=>document.body.dataset.title==='ready');
  const png=await p.screenshot({type:'png'});
  if(png.readUInt32BE(16)!==3840||png.readUInt32BE(20)!==2160)throw Error('Wrong title size');
  fs.writeFileSync(out,png);
  console.log(out)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
