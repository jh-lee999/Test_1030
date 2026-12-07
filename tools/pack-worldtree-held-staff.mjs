// Atlas packing only: whole source cells, one uniform half scale, a constant
// origin per direction measured at planted soles, generous fixed gutters.
// No body/arm cutouts, per-frame fitting, redraw or source-image mutation.
import {writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('../assets/worldtree-plush/held-staff177/',import.meta.url);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage();await page.goto((process.env.BASE||'http://127.0.0.1:4178/')+'worldtree.html');
 const packed=await page.evaluate(async()=>{
  const sheet=new Image();sheet.src='./assets/worldtree-plush/held-staff177/source.png';await sheet.decode();
  if(sheet.naturalWidth!==1536||sheet.naturalHeight!==1024)throw Error('Unexpected source grid');
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  const c=canvas.getContext('2d',{willReadFrequently:true}),feet=[210,188,177,178],centers=[96,96,104,104];
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(let row=0;row<4;row++)for(let col=0;col<8;col++){
   c.save();c.beginPath();c.rect(col*128,row*160,128,160);c.clip();
   c.drawImage(sheet,col*192,row*256,192,256,col*128+64-centers[row]/2,row*160+121-feet[row]/2,96,128);c.restore();
  }
  // Discard only near-transparent generation/quantization specks, as in the
  // existing sprite packer. Preserve all visible source colors and contours.
  const pixels=c.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]<8)pixels.data.fill(0,i,i+4);
  c.putImageData(pixels,0,0);
  return {png:canvas.toDataURL(),feet,centers};
 });
 const png=Buffer.from(packed.png.split(',')[1],'base64');
 await writeFile(new URL('atlas.png',root),png);
 const hash=data=>createHash('sha256').update(data).digest('hex');
 await writeFile(new URL('atlas.json',root),JSON.stringify({version:177,status:'user-requested held-staff animation candidate; not a new approved master',source:'source.png',sourceSha256:hash(await readFile(new URL('source.png',root))),width:1024,height:640,columns:8,rows:['down','left','right','up'],cell:[128,160],foot:[64,121],unit:74,sourceFeet:packed.feet,sourceCenters:packed.centers,packingScale:.5,transparentNoiseBelow:8,frames:['ready','walk0','walk1','walk2','walk3','wind','contact','follow'],files:{'atlas.png':{bytes:png.length,sha256:hash(png)}}},null,2)+'\n');
 console.log(JSON.stringify({png:png.length,decodedBytes:1024*640*4}));
}finally{await browser.close();}
