const fs=require('node:fs'), {chromium}=require('playwright-core'), path=require('node:path');
const art='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'INTERNET-cover-art.png'),'base64');
const title=fs.readFileSync('docs/index.html','utf8').match(/<svg viewBox="0 0 740 200".*?<\/svg>/s)[0];
const output='build/exports/INTERNET-Bandcamp.jpg';
fs.mkdirSync(path.dirname(output),{recursive:true});
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--force-color-profile=srgb']});
try{
 const p=await b.newPage({viewport:{width:3000,height:3000}});

 await p.setContent(`<!DOCTYPE html><html><head><style>
 *{box-sizing:border-box}
 body{margin:0;background:#100b1c;overflow:hidden}
 .panel{position:absolute;inset:0;width:100%;height:100%}
 .logo{display:block;position:absolute;top:7.1%;left:5%;width:33%;transform:rotate(-5deg);filter:drop-shadow(0 .38vw .05vw #080414)}
 svg{position:absolute;top:70.2%;left:4.3%;width:91.4%;overflow:visible;transform:rotate(-5deg);filter:drop-shadow(0 .72vw 0 #060512) drop-shadow(0 .3vw .5vw #07031180)}
 ${fs.readFileSync('docs/style.css','utf8').match(/^text\{.*\}/m)[0]}
 </style></head><body><img class="panel" src="${art}"><img class="logo" src="${'data:image/webp;base64,'+fs.readFileSync('docs/hitosu.webp','base64')}">${title}</body></html>`);
 await p.evaluate(async()=>{await Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())])});
 await p.screenshot({type:'jpeg',quality:96,path:output});
 console.log(output);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
