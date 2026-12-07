// The same authored whole NPC poses at twice the original sampling density.
// Fixed legacy direction crops/one size per facing; keep source colours and
// soft alpha instead of the old32-colour, nearest-neighbour64px conversion.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=new URL('../assets/worldtree-plush/native187/',import.meta.url),spec=JSON.parse(await readFile(new URL('npcs-source-geometry.json',root),'utf8'));
const sources=JSON.parse(await readFile(new URL('./sprite-sources/worldtree-npcs61/sources.json',import.meta.url),'utf8')),hash=b=>createHash('sha256').update(b).digest('hex');
for(const s of spec)if(hash(await readFile(new URL('./sprite-sources/worldtree-npcs61/'+s.source,import.meta.url)))!==sources[s.name].sha256)throw Error('NPC source changed: '+s.name);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage();await p.goto((process.env.BASE||'http://127.0.0.1:4178/')+'assets/worldtree-plush/native187/atlas.json');
 const png=await p.evaluate(async spec=>{
  const out=document.createElement('canvas');out.width=512;out.height=3840;const g=out.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  for(const [person,s]of spec.entries()){
   const image=new Image();image.src='/tools/sprite-sources/worldtree-npcs61/'+s.source;await image.decode();if(image.naturalWidth!==s.sourceWidth||image.naturalHeight!==s.sourceHeight)throw Error('Unexpected NPC source dimensions');
   const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const q=source.getContext('2d',{willReadFrequently:true});q.drawImage(image,0,0);const d=q.getImageData(0,0,source.width,source.height);for(let n=0;n<d.data.length;n+=4)if(d.data[n+3]<8)d.data.fill(0,n,n+4);q.putImageData(d,0,0);
   for(let pose=0;pose<3;pose++)for(let col=0;col<4;col++){
    const [l,t,r,b]=s.boxes[col],[ow,oh]=s.oldSizes[col],w=ow*2,h=oh*2;
    g.drawImage(source,col*362+l,pose*362+t,r-l,b-t,col*128+Math.floor((64-ow)/2)*2,(person*3+pose)*128+118-h,w,h);
   }
   source.width=source.height=0;
  }
  const data=g.getImageData(0,0,out.width,out.height);for(let n=0;n<data.data.length;n+=4)if(data.data[n+3]<8)data.data.fill(0,n,n+4);g.putImageData(data,0,0);return out.toDataURL().split(',')[1];
 },spec);
 const bytes=Buffer.from(png,'base64');await writeFile(new URL('npcs.png',root),bytes);
 const pngPath=fileURLToPath(new URL('npcs.png',root)),webpPath=fileURLToPath(new URL('npcs.webp',root));
 execFileSync('magick',[pngPath,'-define','webp:lossless=true','-define','webp:exact=true',webpPath]);
 // A transport change only: fail if even one decoded channel differs.
 execFileSync('magick',['compare','-metric','AE',pngPath,webpPath,'null:'],{stdio:'pipe'});
 const webp=await readFile(webpPath);
 const meta=JSON.parse(await readFile(new URL('atlas.json',root),'utf8'));meta.npcs={width:512,height:3840,cell:[128,128],columns:4,unit:128,foot:118,frames:120,names:spec.map(s=>s.name),sources,geometry:'npcs-source-geometry.json',sourceColors:'preserved; no32-colour quantization',transparentNoiseBelow:8,transport:'npcs.webp; lossless, decoded RGBA identical to npcs.png'};meta.files['npcs.png']={bytes:bytes.length,sha256:hash(bytes)};meta.files['npcs.webp']={bytes:webp.length,sha256:hash(webp)};await writeFile(new URL('atlas.json',root),JSON.stringify(meta,null,2)+'\n');console.log(meta.files['npcs.webp']);
}finally{await browser.close();}
