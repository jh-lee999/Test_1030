// Whole-cell packing only. One half scale and one foot/center per direction;
// no limb masks, body replacement, per-pose resizing or bounding-box fitting.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('../assets/worldtree-plush/twohand182/',import.meta.url);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto((process.env.BASE||'http://127.0.0.1:4178/')+'worldtree.html');
 const packed=await p.evaluate(async()=>{
  const image=new Image();image.src='/assets/worldtree-plush/twohand182/source.png';await image.decode();
  if(image.naturalWidth!==1536||image.naturalHeight!==1024)throw Error('Unexpected two-hand source dimensions');
  const c=document.createElement('canvas');c.width=1152;c.height=512;const g=c.getContext('2d',{willReadFrequently:true}),feet=[227,199,168,141];
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  for(let row=0;row<4;row++)for(let col=0;col<9;col++){
   g.save();g.beginPath();g.rect(col*128,row*128,128,128);g.clip();
   g.drawImage(image,13+col*168,row*256,168,256,col*128+64-84/2,row*128+100-feet[row]/2,84,128);g.restore();
  }
  const pixels=g.getImageData(0,0,c.width,c.height);
  for(let n=0;n<pixels.data.length;n+=4)if(pixels.data[n+3]<8)pixels.data.fill(0,n,n+4);
  g.putImageData(pixels,0,0);
  return {png:c.toDataURL().split(',')[1],feet};
 });
 const png=Buffer.from(packed.png,'base64'),hash=b=>createHash('sha256').update(b).digest('hex');await writeFile(new URL('atlas.png',root),png);
 await writeFile(new URL('atlas.json',root),JSON.stringify({version:182,status:'user-requested round-cheeked common body and two-handed attack candidate; not a new approved master',source:'source.png',sourceSha256:hash(await readFile(new URL('source.png',root))),width:1152,height:512,columns:9,rows:['down','left','right','up'],cell:[128,128],foot:[64,100],unit:64,sourceRect:{x:13,width:168,height:256},sourceFeet:packed.feet,sourceCenter:84,packingScale:.5,transparentNoiseBelow:8,frames:['idle','blink','walk0','walk1','walk2','walk3','twoHandWind','twoHandContact','twoHandRecover'],files:{'atlas.png':{bytes:png.length,sha256:hash(png)}}},null,2)+'\n');
 console.log({bytes:png.length,decodedBytes:1152*512*4});
}finally{await browser.close();}
