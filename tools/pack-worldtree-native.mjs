// Repack the existing whole source poses at twice the previous sampling density.
// No new art, face/limb masks, recoloring, per-pose fitting or AI upscaling.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('../assets/worldtree-plush/native187/',import.meta.url),browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto((process.env.BASE||'http://127.0.0.1:4178/')+'assets/worldtree-plush/twohand182/source.png');
 const packed=await p.evaluate(async()=>{
  const read=async path=>{const im=new Image();im.src='/assets/worldtree-plush/'+path;await im.decode();return im;};
  const body=await read('twohand182/source.png'),sword=await read('overhead186/source.png');
  if(body.naturalWidth!==1536||body.naturalHeight!==1024||sword.naturalWidth!==1086||sword.naturalHeight!==1448)throw Error('Source geometry changed');
  function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});return[c,g];}
  const [a,g]=surface(1512,1024),feet=[227,199,168,141];g.imageSmoothingEnabled=false;
  for(let r=0;r<4;r++)for(let col=0;col<9;col++){
   g.save();g.beginPath();g.rect(col*168,r*256,168,256);g.clip();g.drawImage(body,13+col*168,r*256,168,256,col*168,r*256+200-feet[r],168,256);g.restore();
  }
  const [b,h]=surface(768,1024),centers=[196,548,900],swordFeet=[280,264,253,251];h.imageSmoothingEnabled=true;h.imageSmoothingQuality='high';
  for(let r=0;r<4;r++)for(let col=0;col<3;col++){
   h.save();h.beginPath();h.rect(col*256,r*256,256,256);h.clip();h.drawImage(sword,col*362,r*362,362,362,col*256+128-(centers[col]-col*362)*.7,r*256+200-swordFeet[r]*.7,362*.7,362*.7);h.restore();
  }
  const encode=(c,g)=>{const d=g.getImageData(0,0,c.width,c.height);for(let n=0;n<d.data.length;n+=4)if(d.data[n+3]<8)d.data.fill(0,n,n+4);g.putImageData(d,0,0);return c.toDataURL().split(',')[1];};
  return {butter:encode(a,g),sword:encode(b,h)};
 });
 const hash=b=>createHash('sha256').update(b).digest('hex'),files={};
 for(const key of ['butter','sword']){const data=Buffer.from(packed[key],'base64');await writeFile(new URL(key+'.png',root),data);files[key+'.png']={bytes:data.length,sha256:hash(data)};}
 const source=async path=>({path,sha256:hash(await readFile(new URL('../'+path,root)))});
 await writeFile(new URL('atlas.json',root),JSON.stringify({version:187,status:'existing whole source artwork at native sampling density; no new character design',butter:{width:1512,height:1024,cell:[168,256],columns:9,unit:128,center:84,foot:200,packingScale:1,source:await source('twohand182/source.png')},sword:{width:768,height:1024,cell:[256,256],columns:3,unit:128,center:128,foot:200,packingScale:.7,source:await source('overhead186/source.png')},transparentNoiseBelow:8,files},null,2)+'\n');console.log(files);
}finally{await browser.close();}
