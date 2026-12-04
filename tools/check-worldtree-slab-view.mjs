import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// A whole earned checkpoint, native controls and read-only paint observations.
// The known three impulses below are a source-aware review, not blind play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned north-facing basalt slab or first-cave approach checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
const first=earned.scene==='gabiaHall';
assert.equal(earned.scene,first?'gabiaHall':'basaltRun');assert.deepEqual(earned.p,first?{x:7,y:11}:{x:15,y:11});assert.equal(earned.face,first?'right':'up');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-slab103/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
// Actual stopping rock/lane bounds, independent of the camera's composition.
const lanes={first:{left:8.1,right:14.7,top:8.25,bottom:9.9},north:{left:15.2,right:15.8,top:4.15,bottom:11.8},east:{left:15.2,right:18.4,top:4.2,bottom:5.85},south:{left:17.15,right:17.85,top:5.2,bottom:10.4}};
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',viewport=mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320};
 const c=await browser.newContext({viewport,hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],reviews=[];
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('slab103-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('slab103-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fillRect=proto.fillRect,opaque=new Map();window.slabPaint={frame:null,trace:[],phase:'arrival',nextBackdrop:true};
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
  proto.fillRect=function(x,y,w,h){
   if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height){const m=this.getTransform();if(m.a===1&&m.d===1&&m.e===0&&m.f===0)window.slabPaint.nextBackdrop=true;}
   return fillRect.call(this,x,y,w,h);
  };
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'){
    const state=window.slabPaint;
    // The dark room also draws an 800×544 lamp mask after the hero. Only the
    // first room surface after the normal frame clear starts an observation.
    if(state.nextBackdrop&&src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
     state.nextBackdrop=false;
     if(state.frame?.hero){state.frame.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&e.getBoundingClientRect().width).map(rect);state.trace.push(state.frame);if(state.trace.length>3000)state.trace.shift();}
     const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
     state.frame={at:performance.now(),phase:state.phase,tile:m.a*32/d,x:m.e/d,y:m.f/d,width:innerWidth,height:innerHeight};
    }
    if(state.frame&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8){
     const id=a.slice(0,4).join(',');let box=opaque.get(id);
     if(!box){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const cc=cv.getContext('2d',{willReadFrequently:true});cc.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=cc.getImageData(0,0,cv.width,cv.height).data;box={left:cv.width,top:cv.height,right:0,bottom:0};
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){box.left=Math.min(box.left,x);box.right=Math.max(box.right,x+1);box.top=Math.min(box.top,y);box.bottom=Math.max(box.bottom,y+1);}opaque.set(id,box);}
     const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,to=(x,y)=>({x:(m.a*x+m.e)/d,y:(m.d*y+m.f)/d});
     const lo=to(a[4]+box.left/a[2]*a[6],a[5]+box.top/a[3]*a[7]),hi=to(a[4]+box.right/a[2]*a[6],a[5]+box.bottom/a[3]*a[7]);state.frame.hero={left:lo.x,right:hi.x,top:lo.y,bottom:hi.y};
     state.frame.foot={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
    }
   }return draw.call(this,src,...a);
  };
 },{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const activate=l=>phone?l.tap():l.click();
 async function close(){if(await p.locator('#book').isVisible())await activate(p.locator('#closeBook'));}
 async function direction(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(240);}
 async function action(inspect=false){if(phone)await activate(p.locator(inspect?'#inspect':'#thumbUse'));else await p.keyboard.press(inspect?'KeyE':'KeyX');}
 const phase=name=>p.evaluate(name=>{window.slabPaint.phase=name;window.slabPaint.trace=[];},name);
 async function review(name,lane,delay=850){
  await p.waitForTimeout(delay);const view=await p.evaluate(()=>({...window.slabPaint.frame,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})}));
  const issues=[];const boxes={hero:view.hero};if(lane)boxes.stopAndLane={left:lane.left*view.tile+view.x,right:lane.right*view.tile+view.x,top:lane.top*view.tile+view.y,bottom:lane.bottom*view.tile+view.y};
  for(const [id,b]of Object.entries(boxes)){assert.ok(b,'actual hero sprite painted');if(b.left<0||b.right>view.width||b.top<0||b.bottom>view.height)issues.push(id+' offscreen');if(view.controls.some(c=>overlap(b,c)))issues.push(id+' under controls/notice');}
  reviews.push({name,issues,view,boxes});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
  if(process.env.BEFORE)console.log(mode,name,issues);else assert.deepEqual(issues,[],name);return view;
 }
 async function ride(name,to){
  await phase(name);await action();await p.waitForFunction(({key,to})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===to.x&&s.p.y===to.y;},{key,to},{timeout:5000});
  const trace=await p.evaluate(()=>window.slabPaint.trace),moving=trace.filter(f=>Math.abs(f.foot.x-Math.round(f.foot.x))>.03||Math.abs(f.foot.y-Math.round(f.foot.y))>.03);
  assert.ok(moving.length>=3,'actual interpolated slab travel observed');
  const lane=lanes[name.split('-')[0]];
  const issues=moving.flatMap(f=>{
   const stopAndLane={left:lane.left*f.tile+f.x,right:lane.right*f.tile+f.x,top:lane.top*f.tile+f.y,bottom:lane.bottom*f.tile+f.y};
   return Object.entries({hero:f.hero,stopAndLane}).flatMap(([id,b])=>b.left<0||b.right>f.width||b.top<0||b.bottom>f.height||f.controls.some(c=>overlap(b,c))?[{at:f.at,id,box:b}]:[]);
  });
  await writeFile(out+'/'+mode+'-'+name+'-frames.json',JSON.stringify({samples:trace.length,moving:moving.length,issues,trace},null,2));assert.deepEqual(issues,[],'moving Butter and this impulse stay on screen and clear of controls');
 }
 try{
  await p.goto(base+'worldtree.html?v=slabview103');await ready();assert.deepEqual(await raw(),earned,'one whole earned save restored');await close();
  if(first){await direction('up');await direction('up');await direction('right');assert.deepEqual((await raw()).p,{x:8,y:9});}
  await review(first?'first-aim':'north-aim',first?lanes.first:lanes.north);
  if(process.env.BEFORE)continue;
  const unchanged=await raw();await activate(p.locator('#journal'));const frozen=await p.locator('#field').evaluate(cv=>cv.toDataURL());await p.waitForTimeout(240);assert.equal(await p.locator('#field').evaluate(cv=>cv.toDataURL()),frozen);assert.deepEqual(await raw(),unchanged);await close();
  await p.reload();await ready();assert.deepEqual(await raw(),unchanged,'ordinary reload never re-seeds');await close();await review(first?'first-reload':'north-reload',first?lanes.first:lanes.north);
  if(first){await ride('first-ride',{x:13,y:9});await action(true);await p.waitForTimeout(300);assert.deepEqual((await raw()).p,{x:14,y:9});}
  else{
   await ride('north-ride',{x:15,y:5});await direction('right');assert.deepEqual((await raw()).p,{x:15,y:5});await review('east-aim',lanes.east);
   await ride('east-ride',{x:17,y:5});await direction('down');assert.deepEqual((await raw()).p,{x:17,y:5});await review('south-aim',lanes.south);
   await ride('south-ride',{x:17,y:9});await direction('up');await action(true);await p.waitForTimeout(300);assert.deepEqual((await raw()).p,{x:17,y:8});
  }
  const walking=await review('walk-off',null);
  const w=viewport.width,h=viewport.height,usual=Math.max(w/25,h/17,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
  assert.ok(Math.abs(walking.tile-usual)<.02,'normal exploration scale returns after stepping off');
  const final=await raw();assert.deepEqual(final.owned,earned.owned);assert.deepEqual(final.purse,earned.purse);assert.deepEqual(final.water,earned.water);
  await p.reload();await ready();assert.deepEqual(await raw(),final,'whole settled track and progress persist');await close();
  await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(final,null,2));assert.deepEqual(errors,[]);console.log(mode+' '+(first?'first cave approach/lantern/one impulse':'three basalt impulses')+' → clear moving hero and lane → step off/normal scale → exact reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});throw e;}finally{await writeFile(out+'/'+mode+'-reviews.json',JSON.stringify({reviews,errors,save:await raw()},null,2));await c.close();}
}}finally{await browser.close();}
