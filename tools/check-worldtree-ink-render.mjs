// Isolated pixel/cache fixture; this is NOT another earned playthrough.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-actors183/ink';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto(base+'worldtree.html?book=notes');await p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const result=await p.evaluate(async()=>{
  const m=await import('./worldtree-actor-ink.js?v=actors183'),key='butter.elias-treasures.v1',save=localStorage.getItem(key);
  const load=async path=>{const i=new Image();i.src=path;await i.decode();return i;},sheet=await load('./assets/worldtree-plush/twohand182/atlas.png');
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d',{willReadFrequently:true}),frames=[];
  const sample=(clock,quiet)=>{c.clearRect(0,0,128,128);m.drawActorFrame(c,sheet,0,0,128,128,0,0,128,128,{clock,quiet});return c.getImageData(0,0,128,128).data;};
  const original=sample(0,true);for(let i=0;i<4;i++)frames.push(sample((i+.01)/m.INK_HZ,false));
  const changed=[],interiorChanged=[];
  for(let i=0;i<4;i++){let n=0,inside=0;for(let k=0;k<original.length;k+=4)if(frames[i].slice(k,k+4).some((v,j)=>v!==frames[(i+1)%4][k+j])){n++;if(original[k+3]===255)inside++;}changed.push(n);interiorChanged.push(inside);}
  const repeat=sample(.01/m.INK_HZ,false),deterministic=frames[0].every((v,i)=>v===repeat[i]);
  const strip=document.createElement('canvas');strip.width=512;strip.height=128;const g=strip.getContext('2d');for(let i=0;i<4;i++)g.putImageData(new ImageData(frames[i],128,128),i*128,0);
  let maxBytes=0,maxEntries=0;
  for(const [image,cell,cols,rows]of [[sheet,128,9,4],[await load('./assets/worldtree-elias/journey-npcs.webp'),64,4,30],[await load('./assets/worldtree-plush/small-foes.webp'),80,12,24]])for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   m.drawActorFrame(c,image,col*cell,row*cell,cell,cell,0,0,cell,cell,{clock:.2,quiet:false});const a=m.actorInkCacheInfo();maxBytes=Math.max(maxBytes,a.bytes);maxEntries=Math.max(maxEntries,a.entries);if(a.bytes>a.budget||a.entries>a.limit)throw Error('Ink cache overflow');
  }
  const quiet=sample(1.23,true),quietExact=quiet.every((v,i)=>v===original[i]);
  return {changed,interiorChanged,deterministic,quietExact,maxBytes,maxEntries,cache:m.actorInkCacheInfo(),saveUntouched:localStorage.getItem(key)===save,png:strip.toDataURL().split(',')[1]};
 });
 assert.ok(result.changed.every(n=>n>0&&n<600));assert.deepEqual(result.interiorChanged,[0,0,0,0]);assert.ok(result.deterministic&&result.quietExact&&result.saveUntouched);
 await writeFile(out+'/ink-cycle.png',Buffer.from(result.png,'base64'));delete result.png;await writeFile(out+'/report.json',JSON.stringify(result,null,2));console.log(result);
}finally{await browser.close();}
