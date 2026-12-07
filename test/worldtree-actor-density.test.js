import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {NATIVE_BUTTER,NATIVE_SWORD,NATIVE_NPC} from '../worldtree-actor-density.js';
import {npcFrame,NPC_ROWS} from '../worldtree-npc-art.js';
import {drawButter} from '../worldtree-sprites.js';
import {drawActorFrame,actorInkCacheInfo,INK_BUDGET,INK_LIMIT} from '../worldtree-actor-ink.js';

test('both denser atlases pin their existing source artwork and actual PNG geometry',async()=>{
 const root=new URL('../assets/worldtree-plush/native187/',import.meta.url),meta=JSON.parse(await readFile(new URL('atlas.json',root)));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 for(const key of ['butter','sword']){
  const m=meta[key],data=await readFile(new URL(key+'.png',root));
  assert.equal(data.readUInt32BE(16),m.width);assert.equal(data.readUInt32BE(20),m.height);assert.equal(hash(data),meta.files[key+'.png'].sha256);
  assert.equal(hash(await readFile(new URL('../'+m.source.path,root))),m.source.sha256,'existing whole source remains the same file');
 }
 assert.equal(meta.butter.packingScale,1,'the body retains original samples instead of enlarging the reduced atlas');
 assert.equal(meta.sword.packingScale,.7);
});
test('the source-point mapping retains the previous visible body size, grip and foot through both density changes',()=>{
 const size=46;
 for(const foot of [227,199,168,141])for(const [px,py]of [[0,0],[84,foot],[112,foot-30],[168,256]]){
  const oldX=(22+px*.5-64)*size/64,newX=(px-NATIVE_BUTTER.center)*size/NATIVE_BUTTER.unit;
  const oldY=(100+(py-foot)*.5-100)*size/64,newY=(200+py-foot-NATIVE_BUTTER.foot)*size/NATIVE_BUTTER.unit;
  assert.equal(oldX,newX);assert.equal(oldY,newY);
 }
 for(const p of [-150,-40,0,90,180])assert.equal(p*.35*size/64,p*.7*size/NATIVE_SWORD.unit);
});
test('all four native body rows use complete rectangular clips while native sword and legacy square clips keep their own geometry',()=>{
 const calls=[],c={globalAlpha:1,imageSmoothingEnabled:false,save(){},restore(){},drawImage(...a){calls.push({a,smooth:this.imageSmoothingEnabled});}},body={naturalWidth:1512},sword={naturalWidth:768},old={naturalWidth:1152};
 for(const [row,face]of ['down','left','right','up'].entries()){
  drawButter(c,body,200,300,face,0,{size:46,sourceLayout:NATIVE_BUTTER,attack:.1,attackFrames:[6,6,6]});const b=calls.at(-1);assert.deepEqual(b.a.slice(1,5),[1008,row*256,168,256]);assert.equal(b.smooth,true);assert.equal(b.a[8],92);assert.equal(b.a[6],228);
  drawButter(c,sword,200,300,face,0,{size:46,sourceLayout:NATIVE_SWORD,attack:.1,attackFrames:[1,1,1]});assert.deepEqual(calls.at(-1).a.slice(1,5),[256,row*256,256,256]);assert.equal(calls.at(-1).a[8],92);
  drawButter(c,old,200,300,face,0,{size:46,sourceLayout:{cell:128,unit:64,center:64,foot:100},attack:.1,attackFrames:[6,6,6]});assert.deepEqual(calls.at(-1).a.slice(1,5),[768,row*128,128,128]);assert.equal(calls.at(-1).smooth,false);
 }
});
test('higher-density ink masks stay bounded and preserve the old world-sized boil without shifting the body',()=>{
 const prior=globalThis.document,canvases=[],calls=[];globalThis.document={createElement(){const canvas={width:0,height:0},g={drawImage(){},fillRect(){}};canvas.getContext=()=>g;canvases.push(canvas);return canvas;}};
 try{
  const c={globalAlpha:1,imageSmoothingEnabled:false,save(){},restore(){},drawImage(...a){calls.push(a);}};let sheet;
  for(let n=0;n<200;n++){sheet={naturalWidth:1512,complete:true,src:'density-test/'+n};drawActorFrame(c,sheet,0,0,168,256,100,200,60.375,92,{quiet:false,clock:0,smooth:true});}
  assert.ok(canvases.every(cv=>cv.width<=128&&cv.height<=128));const maskCall=calls.at(-2),bodyCall=calls.at(-1);
  assert.ok(Math.abs(maskCall[1]-100+.75*60.375/84)<1e-8);assert.deepEqual(bodyCall,[sheet,0,0,168,256,100,200,60.375,92]);
  const cache=actorInkCacheInfo();assert.ok(cache.bytes<=INK_BUDGET&&cache.entries<=INK_LIMIT);
 }finally{globalThis.document=prior;}
});
test('the larger NPC atlas preserves all ten original source files and fixed direction crops',async()=>{
 const root=new URL('../assets/worldtree-plush/native187/',import.meta.url),meta=JSON.parse(await readFile(new URL('atlas.json',root))),geometry=JSON.parse(await readFile(new URL('npcs-source-geometry.json',root))),hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(meta.npcs.frames,120);assert.deepEqual(meta.npcs.names,Object.keys(NPC_ROWS));assert.equal(geometry.length,10);
 for(const g of geometry){
  assert.equal(hash(await readFile(new URL('../tools/sprite-sources/worldtree-npcs61/'+g.source,import.meta.url))),meta.npcs.sources[g.name].sha256);
  assert.equal(g.boxes.length,4);assert.equal(g.oldSizes.length,4);
  for(const [l,t,r,b]of g.boxes)assert.ok(l>=0&&t>=0&&r<=362&&b<=362&&r>l&&b>t);
 }
 for(const name of ['npcs.png','npcs.webp']){const data=await readFile(new URL(name,root));assert.equal(hash(data),meta.files[name].sha256);assert.equal(data.length,meta.files[name].bytes);}
 const png=await readFile(new URL('npcs.png',root));assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),3840);
});
test('every native NPC direction and pose retains its shared ground anchor and supports the old 64px caller',()=>{
 const calls=[],c={globalAlpha:1,save(){},restore(){},drawImage(...a){calls.push(a);}},sheet={naturalWidth:512};
 for(const [name,row]of Object.entries(NPC_ROWS))for(let pose=0;pose<3;pose++)for(const [col,face]of ['down','left','right','up'].entries()){
  npcFrame(c,{npcs:sheet,npcLayout:NATIVE_NPC},name,200,300,face,pose);
  const a=calls.at(-1);assert.deepEqual(a.slice(1,5),[col*128,(row+pose)*128,128,128]);assert.ok(Math.abs(a[7]-52)<1e-8&&Math.abs(a[8]-52)<1e-8);assert.ok(Math.abs(a[6]+a[8]*118/128-300)<=.5,'all 120 poses keep the same feet');
  npcFrame(c,{npcs:sheet},name,200,300,face,pose);
  const old=calls.at(-1);assert.deepEqual(old.slice(1,5),[col*64,(row+pose)*64,64,64]);assert.equal(old[7],46);assert.ok(Math.abs(old[6]+old[8]*59/64-300)<=.5);
 }
});
