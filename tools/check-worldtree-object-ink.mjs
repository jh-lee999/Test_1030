import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';
import {writeFile} from 'node:fs/promises';
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-focus187',base=process.env.BASE||'http://127.0.0.1:4178';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto(base+'/assets/worldtree-plush/native187/atlas.json');
 const result=await p.evaluate(async()=>{
  const {drawWorldObject,objectInkCacheInfo}=await import('/worldtree-object-ink.js?v=focus187');
  const cases=[['trees/buildings','journey-scenery.png',96,0,1],['craft/grass','journey-fieldcraft.png',64,0,0],['furniture','journey-village.webp',64,0,144/64],['cave','journey-cavern.webp',96,1,0],['court','journey-court.png',128,2,0],['foundry','journey-foundry.webp',96,1,0],['pharmacy','journey-apothecary.webp',96,2,0],['lake','journey-spiritbanks.webp',96,0,0],['marsh','journey-marshbanks.webp',96,0,0],['witch','journey-witch-town.png',96,0,0],['roots','journey-roots.png',96,0,0],['yard','journey-switchyard.webp',96,0,0],['road','journey-trails.webp',96,0,0],['highpass','journey-cloudpass.webp',96,0,0]];
  const report=[];let sheet;
  for(const [name,file,side,col,row]of cases){
   sheet=new Image();sheet.src='/assets/worldtree-elias/'+file;await sheet.decode();
   const raw=document.createElement('canvas'),out=document.createElement('canvas');raw.width=out.width=side+12;raw.height=out.height=side+12;
   const a=raw.getContext('2d',{willReadFrequently:true}),b=out.getContext('2d',{willReadFrequently:true});a.drawImage(sheet,col*side,row*side,side,side,6,6,side,side);drawWorldObject(b,sheet,col*side,row*side,side,side,6,6,side,side);
   const d=a.getImageData(0,0,raw.width,raw.height).data,e=b.getImageData(0,0,out.width,out.height).data;let opaque=0,changedOpaque=0,rim=0;
   for(let n=0;n<d.length;n+=4){if(d[n+3]===255){opaque++;if(d[n]!==e[n]||d[n+1]!==e[n+1]||d[n+2]!==e[n+2]||e[n+3]!==255)changedOpaque++;}if(d[n+3]===0&&e[n+3]>=80)rim++;}
   if(!opaque||changedOpaque||!rim)throw Error(JSON.stringify({name,opaque,changedOpaque,rim}));report.push({name,opaque,changedOpaque,rim});
  }
  for(let i=0;i<160;i++){const s=document.createElement('canvas');s.width=s.height=96;const g=s.getContext('2d');g.drawImage(sheet,0,0,96,96,0,0,96,96);drawWorldObject(g,s,0,0,96,96,0,0,96,96);}
  const cache=objectInkCacheInfo();if(cache.bytes>cache.budget||cache.entries>cache.limit)throw Error('Object cache exceeded its cap');
  return {cases:report,cache,scope:'Actual original object pixels retained at1:1; opaque silhouettes gain an outer rim; isolated pixel fixtures, no gameplay writes'};
 });await writeFile(out+'/object-pixels.json',JSON.stringify(result,null,2));console.log(result);
}finally{await browser.close();}
