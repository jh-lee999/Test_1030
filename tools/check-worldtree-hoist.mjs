import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned rear-hoist approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'works');assert.deepEqual(earned.p,{x:19,y:9});assert.equal(earned.face,'down');assert.deepEqual(earned.owned,['staff']);
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-hoist120/native',base=process.env.BASE||'http://127.0.0.1:4178/',before=!!process.env.BEFORE;await mkdir(out,{recursive:true});
// Read-only source-pixel/compositing observations and native controls. The
// whole save is restored once per private context; no game clock/actor edits.
const observe=({earned,key})=>{
 if(!sessionStorage.getItem('hoist-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('hoist-seeded','yes');}
 const state=window.hoistAudit={stage:'behind',frames:[],hero:null},proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,counts=new Map();let frame=null,sourceBounds;
 const descriptor=(ctx,src,a)=>({src,a,m:ctx.getTransform(),alpha:ctx.globalAlpha,smoothing:ctx.imageSmoothingEnabled,order:frame.order++});
 function roi(item,canvas){const {a,m}=item,pts=[[a[4],a[5]],[a[4]+a[6],a[5]],[a[4],a[5]+a[7]],[a[4]+a[6],a[5]+a[7]]].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}));const left=Math.max(0,Math.floor(Math.min(...pts.map(p=>p.x)))),top=Math.max(0,Math.floor(Math.min(...pts.map(p=>p.y)))),right=Math.min(canvas.width,Math.ceil(Math.max(...pts.map(p=>p.x)))),bottom=Math.min(canvas.height,Math.ceil(Math.max(...pts.map(p=>p.y))));return {left,top,w:right-left,h:bottom-top};}
 function raster(item,box,alpha=item.alpha){const cv=document.createElement('canvas');cv.width=box.w;cv.height=box.h;const c=cv.getContext('2d',{willReadFrequently:true}),m=item.m;c.globalAlpha=alpha;c.imageSmoothingEnabled=item.smoothing;c.setTransform(m.a,m.b,m.c,m.d,m.e-box.left,m.f-box.top);draw.call(c,item.src,...item.a);return c.getImageData(0,0,cv.width,cv.height).data;}
 function audit(f){
  if(!f.hero||!f.hoist||f.skip)return;const h=f.hero,o=f.hoist,box=roi(h,f.canvas);if(box.w<=0||box.h<=0)return;
  const hp=raster(h,box),op=raster(o,box,1),occludes=h.order<o.order;let opaque=0,covered=0,hidden=0,sum=0,minTransmission=1;
  for(let i=0;i<hp.length;i+=4)if(hp[i+3]>250){const t=occludes?1-op[i+3]/255*o.alpha:1;opaque++;if(occludes&&op[i+3]>180)covered++;if(t<.05)hidden++;sum+=t;minTransmission=Math.min(minTransmission,t);}
  state.frames.push({stage:f.stage,epoch:performance.timeOrigin,at:performance.now(),heroFoot:f.foot,opaque,covered,hidden,alpha:o.alpha,occludes,meanTransmission:sum/opaque,minTransmission,maxCompositeError:f.compositeError,sourceBounds,heroSource:h.a.slice(0,4),hoistSource:o.a.slice(0,4),hoistDestination:o.a.slice(4)});
 }
 proto.drawImage=function(src,...a){
  if(this.canvas.id!=='field')return draw.call(this,src,...a);
  if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
   const count=counts.get(state.stage)||0;frame={canvas:this.canvas,stage:state.stage,order:0,hero:null,hoist:null,foot:null,skip:count>=12};counts.set(state.stage,count+1);const f=frame;queueMicrotask(()=>audit(f));
  }
  if(frame&&src instanceof HTMLImageElement&&a.length===8){
   if(src.src.includes('butter-plush-64')){frame.hero=descriptor(this,src,a);frame.foot={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};state.hero=frame.foot;}
   if(src.src.includes('journey-switchyard.webp')&&a[0]===96&&a[1]===96){
    const o=frame.hoist=descriptor(this,src,a);
    if(!sourceBounds){const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');draw.call(c,src,96,96,96,96,0,0,96,96);const pixels=c.getImageData(0,0,96,96).data;let l=96,t=96,r=0,b=0;for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(pixels[(y*96+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}sourceBounds=[l,t,r,b];}
    if(!frame.skip){
     const box=roi(o,this.canvas);if(box.w>0&&box.h>0){
      const before=this.getImageData(box.left,box.top,box.w,box.h);draw.call(this,src,...a);const actual=this.getImageData(box.left,box.top,box.w,box.h).data;
      const cv=document.createElement('canvas');cv.width=box.w;cv.height=box.h;const c=cv.getContext('2d',{willReadFrequently:true});c.putImageData(before,0,0);c.globalAlpha=o.alpha;c.imageSmoothingEnabled=o.smoothing;const m=o.m;c.setTransform(m.a,m.b,m.c,m.d,m.e-box.left,m.f-box.top);draw.call(c,src,...a);const expected=c.getImageData(0,0,box.w,box.h).data;let error=0;for(let i=0;i<actual.length;i++)error=Math.max(error,Math.abs(actual[i]-expected[i]));frame.compositeError=error;return;
     }
    }
   }
  }return draw.call(this,src,...a);
 };
};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(observe,{earned,key});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function stage(name){await p.evaluate(name=>{window.hoistAudit.stage=name;},name);await p.waitForFunction(name=>window.hoistAudit.frames.filter(f=>f.stage===name).length>=3,name,{timeout:4000});}
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});const save=await raw();await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(save,null,2));stages.push({name,save});return save;}
 async function step(face,expected){
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.hoistAudit.hero;return s.scene===expected[0]&&s.p.x===expected[1]&&s.p.y===expected[2]&&(s.scene!=='works'||h&&Math.hypot(h.x-s.p.x,h.y-s.p.y)<.13);},{key,expected},{timeout:4000});await ready();
 }
 let frames=[];
 try{
  await p.goto(base+'worldtree.html?v='+(before?'verge119':'hoist120'));await ready();assert.deepEqual(await raw(),earned);await p.waitForFunction(()=>window.hoistAudit.frames.length>=3);await snap('behind');
  const initial=await raw();await activate(p.locator('#journal'));const field=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(160);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field);assert.deepEqual(await raw(),initial);await activate(p.locator('#closeBook'));
  if(touch)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForFunction(()=>!document.getElementById('fieldNotice').hidden&&document.getElementById('fieldNotice').innerText.includes('발굴 유적'),null,{timeout:2000});assert.equal(await p.locator('#speech').isVisible(),false);assert.match(await p.locator('#fieldNotice').innerText(),/발굴 유적/);await stage('inspect');await snap('inspect');
  await step('down',['works',19,9]);assert.deepEqual(await raw(),earned,'the original solid hoist still blocks the rear approach');
  if(touch)await activate(p.locator('#thumbAttack'));else await p.keyboard.press('KeyZ');await stage('swing');assert.deepEqual(await raw(),earned,'staff contact cannot alter belongings or the hoist');
  frames=await p.evaluate(()=>window.hoistAudit.frames);await p.reload();await ready();assert.deepEqual(await raw(),earned);await stage('resumed');await snap('resumed');
  await p.evaluate(()=>{window.hoistAudit.stage='moving-side';});await step('right',['works',20,9]);await step('right',['works',21,9]);await stage('side');await snap('side');
  await p.evaluate(()=>{window.hoistAudit.stage='moving-front';});await step('down',['works',21,10]);await step('down',['works',21,11]);await step('left',['works',20,11]);await step('left',['works',19,11]);await step('up',['works',19,11]);await stage('front');await snap('front');
  await p.evaluate(()=>{window.hoistAudit.stage='entering';});await step('down',['entry',12,11]);const entry=await snap('entry');assert.equal(entry.hp,earned.hp);assert.deepEqual(entry.purse,earned.purse);assert.deepEqual(entry.owned,earned.owned);
  await p.evaluate(()=>{window.hoistAudit.stage='returning';});for(const y of [12,13,14])await step('down',['entry',12,y]);await step('down',['works',19,11]);await stage('returned');const final=await snap('returned');
  frames.push(...await p.evaluate(()=>window.hoistAudit.frames));
  for(const f of frames){assert.deepEqual(f.sourceBounds,[10,17,89,88]);assert.deepEqual(f.hoistSource,[96,96,96,96]);assert.deepEqual(f.hoistDestination,[577,267,94,94]);assert.ok(f.maxCompositeError<=3,'same whole source composites exactly at its observed alpha');}
  for(const name of ['behind','inspect','swing','resumed']){
   const rows=frames.filter(f=>f.stage===name&&f.opaque);assert.ok(rows.length>=3,name);
   for(const f of rows){assert.equal(f.occludes,true);if(before){assert.equal(f.alpha,1);if(name==='swing')assert.ok(f.hidden>0);else assert.ok(f.hidden/f.opaque>.6);}else{assert.ok(Math.abs(f.alpha-.4)<1e-6);assert.equal(f.hidden,0);assert.ok(f.minTransmission>=.59);}}
  }
  for(const name of ['side','front','returned'])for(const f of frames.filter(f=>f.stage===name)){assert.equal(f.alpha,1);assert.equal(f.hidden,0);}
  await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(final.purse,earned.purse);assert.equal(final.hp,earned.hp);assert.deepEqual(final.owned,earned.owned);assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-completed.json',JSON.stringify(final,null,2));
  console.log(mode+': '+(before?'original rear occlusion reproduced':'rear body visible at original source/size')+' → solid/inspect/staff → opaque side/front → actual stair entry/return → whole reload');
 }catch(e){await snap('failure');throw e;}finally{frames.push(...await p.evaluate(()=>window.hoistAudit.frames));frames=[...new Map(frames.map(f=>[f.epoch+':'+f.at,f])).values()];await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({checkpoint:process.env.CHECKPOINT_FILE,before,frames,stages,errors},null,2));await ctx.close();}
}}finally{await browser.close();}
