// Whole-cell asset packing, one common scale and fixed column/row anchors.
// No face/limb extraction, pose fitting or reconstruction of the old source.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('../assets/worldtree-plush/overhead186/',import.meta.url),base=process.env.BASE||'http://127.0.0.1:4178/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto(base+'assets/worldtree-plush/overhead186/source.png');
 const packed=await p.evaluate(async base=>{
  const read=async file=>{const im=new Image();im.src=base+'assets/worldtree-plush/overhead186/'+file;await im.decode();return im;};
  const body=await read('source.png'),fx=await read('effects-source.png');
  if(body.naturalWidth!==1086||body.naturalHeight!==1448||fx.naturalWidth!==1536||fx.naturalHeight!==1024)throw Error('Unexpected source geometry');
  function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return[c,g];}
  const [c,g]=surface(384,512),centers=[196,548,900],feet=[280,264,253,251],scale=.35;
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){
   g.save();g.beginPath();g.rect(col*128,row*128,128,128);g.clip();
   g.drawImage(body,col*362,row*362,362,362,col*128+64-(centers[col]-col*362)*scale,row*128+100-feet[row]*scale,362*scale,362*scale);g.restore();
  }
  const [effects,ec]=surface(384,256);
  for(let row=0;row<4;row++)for(let col=0;col<6;col++)ec.drawImage(fx,col*256,row*256,256,256,col*64,row*64,64,64);
  function encode(canvas,ctx){const data=ctx.getImageData(0,0,canvas.width,canvas.height);for(let n=0;n<data.data.length;n+=4)if(data.data[n+3]<8)data.data.fill(0,n,n+4);ctx.putImageData(data,0,0);return canvas.toDataURL().split(',')[1];}
  return {body:encode(c,g),effects:encode(effects,ec),centers,feet,scale};
 },base);
 const hash=b=>createHash('sha256').update(b).digest('hex'),files={};
 for(const [name,data]of [['atlas.png',packed.body],['effects.png',packed.effects]]){const bytes=Buffer.from(data,'base64');await writeFile(new URL(name,root),bytes);files[name]={bytes:bytes.length,sha256:hash(bytes)};}
 await writeFile(new URL('atlas.json',root),JSON.stringify({version:186,status:'user-requested whole-body overhead sword candidate, not a new approved master',cell:[128,128],columns:3,rows:['down','left','right','up'],foot:[64,100],unit:64,frames:['wind','contact','recover'],sourceSize:[1086,1448],sourceCell:362,sourceCenters:packed.centers,sourceFeet:packed.feet,packingScale:packed.scale,transparentNoiseBelow:8,sourceSha256:hash(await readFile(new URL('source.png',root))),effects:{cell:64,columns:6,rows:['bladeTrail','staffHit','bladeHit','defeatDust'],sourceSha256:hash(await readFile(new URL('effects-source.png',root)))},files},null,2)+'\n');console.log(files);
}finally{await browser.close();}
