import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR;
assert.ok(out&&process.env.CHECKPOINT_FILE,'Pass an actual earned Reedgate arrival and output directory');
const data=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),earned=data.save??data,key='butter.elias-treasures.v1';
assert.equal(earned.scene,'reedgate');assert.deepEqual(earned.p,{x:3,y:10});
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['reduced',568,320,true]];
const expectedOverlap=process.env.BEFORE==='1',records=[];
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
// Observe the actual atlas silhouettes and draw positions. This never changes
// simulation, clocks, collision, artwork or a running campaign's save.
async function observe(p){await p.addInitScript(()=>{
 const draw=CanvasRenderingContext2D.prototype.drawImage;let bounds;
 window.quayPaint={posts:[]};
 CanvasRenderingContext2D.prototype.drawImage=function(src,...a){
  if(this.canvas.id==='field'){
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)window.quayPaint={posts:[]};
   if(src instanceof HTMLImageElement&&src.src.includes('journey-fieldcraft.png')&&a.length===8&&a[0]===192&&a[1]===128&&a[2]===64&&a[3]===64){
    if(!bounds){
     const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d',{willReadFrequently:true});
     draw.call(c,src,192,128,64,64,0,0,64,64);const alpha=c.getImageData(0,0,64,64).data;
     bounds={left:64,top:64,right:0,bottom:0};
     for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(alpha[(y*64+x)*4+3]>=64){bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x+1);bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y+1);}
    }
    window.quayPaint.posts.push({left:a[4]+bounds.left/64*a[6],right:a[4]+bounds.right/64*a[6],top:a[5]+bounds.top/64*a[7],bottom:a[5]+bounds.bottom/64*a[7]});
   }
  }
  return draw.call(this,src,...a);
 };
});}
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
try{for(const[name,width,height,touch]of modes)for(const lane of [-1,0,1]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:name==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[],snapshots=[],inputs=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('quay165-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('quay165-earned','yes');}
 },{key,earned});
 await observe(p);
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=e=>touch?e.tap():e.click();
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open)){if(touch)await activate(p.locator('.start'));else await p.keyboard.press('Enter');await p.locator('#book').waitFor();}}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function direction(face,scene,pos){
  await resume();if(touch)await activate(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,scene,pos})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===scene&&s.p.x===pos.x&&s.p.y===pos.y;},{key,scene,pos},{timeout:4000});
  await p.waitForTimeout(180);await ready();await pause();inputs.push({direction:face,scene,pos});
 }
 async function snap(stage){
  const save=await raw(),paint=await p.evaluate(()=>window.quayPaint);snapshots.push({stage,save,paint});
  const path=out+'/'+name+'-'+(lane+1)+'-'+stage;
  await writeFile(path+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await p.screenshot({path:path+'.png'});
  return {save,paint};
 }
 try{
  await p.goto(base+'worldtree.html?v='+(expectedOverlap?'slab163':'quay165'));await ready();await pause();
  if(lane)await direction(lane<0?'up':'down','reedgate',{x:3,y:10+lane});
  const mouth=await snap('mouth');assert.equal(mouth.paint.posts.length,2);
  // These are the three exit cells actually exercised below, including the
  // existing road verges. A decorative stake must not occupy their floor.
  const crossings=[9,10,11].map(y=>({left:2*32,right:3*32,top:y*32,bottom:(y+1)*32}));
  const obstructing=mouth.paint.posts.filter(r=>crossings.some(q=>overlap(r,q)));
  assert.equal(obstructing.length>0,expectedOverlap,'painted posts vs the actual traversable threshold');
  await direction('left','fenroad',{x:21,y:4});await snap('exit');
  const before=await raw();await p.reload();await ready();await pause();assert.deepEqual(await raw(),before);await snap('reload');
  assert.deepEqual(errors,[]);records.push({name,lane,snapshots,inputs,errors,obstructing:obstructing.length,wholeReload:true});
  console.log(name+' lane '+lane+': '+obstructing.length+' posts on exit floor; actual outward step and whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+name+'-'+(lane+1)+'-failure.png'});throw e;}
 finally{await writeFile(out+'/'+name+'-'+(lane+1)+'.json',JSON.stringify({name,lane,snapshots,inputs,errors},null,2));await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({checkpoint:process.env.CHECKPOINT_FILE,seededWholeOncePerContext:true,liveSimulationWrites:false,expectedOverlap,records},null,2));
