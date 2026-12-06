import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR,before=process.env.BEFORE==='1';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'highpass');assert.deepEqual(earned.p,{x:6,y:8});assert.equal(earned.trails.roller,false);
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]],records=[];
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [mode,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(mode))continue;
 for(const moving of [false,true]){
  const id=mode+'-'+(moving?'walk':'still'),ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference'});
  await ctx.addInitScript(({key,earned})=>{
   if(!sessionStorage.getItem('crag170-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('crag170-earned','yes');}
   const witness=window.cragWatch={frames:[],shots:{},live:null,paint:null,rollAt:null},proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,cache=new Map();
   proto.drawImage=function(source,...a){
    const w=witness.paint;
    if(w&&this.canvas.id==='field'&&source instanceof HTMLImageElement&&a.length===8){
     let role;
     if(/butter|makasha-staff/.test(source.src))role='hero';
     else if(source.src.includes('journey-mountain-foes'))role=Math.floor(a[1]/a[3])>=4?'raider':'wizard';
     else if(source.src.includes('journey-cloudpass')){
      if(a[1]===0&&a[0]<288)role='cut';
      else if(a[0]===0&&a[1]===96&&a[4]<0)role='slab';
     }
     if(role){
      const id=source.src+a.slice(0,4).join(',');let b=cache.get(id);
      if(!b){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d');draw.call(c,source,...a.slice(0,4),0,0,cv.width,cv.height);const pixels=c.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=0,d=0;
       for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(pixels[(y*cv.width+x)*4+3]>=64){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);d=Math.max(d,y+1);}
       b={l:l/cv.width,r:r/cv.width,t:t/cv.height,b:d/cv.height};cache.set(id,b);
      }
      const m=this.getTransform(),dpr=this.canvas.width/this.canvas.clientWidth,pts=[[b.l,b.t],[b.r,b.t],[b.l,b.b],[b.r,b.b]].map(([u,v])=>{const x=a[4]+a[6]*u,y=a[5]+a[7]*v;return{x:(m.a*x+m.c*y+m.e)/dpr,y:(m.b*x+m.d*y+m.f)/dpr};});
      w.boxes.push({role,left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))});
     }
    }
    return draw.call(this,source,...a);
   };
  },{key,earned});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/worldtree-journey-art.js*',async route=>{
   const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observed_renderer(');
   source+=`\nexport function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){const w=window.cragWatch,roll=s.events.findLast(e=>e.type==='cragRoll');if(roll&&w.rollAt===null)w.rollAt=roll.t;const f={clock:s.clock,age:w.rollAt===null?null:s.clock-w.rollAt,p:{...position(s)},motion:!!s.motion,hp:s.hp,roller:s.trails.roller,breach:s.trails.breach,foes:s.foes.map(e=>({id:e.id,hp:e.hp,phase:e.phase,at:foePosition(e,s.clock)})),boxes:[]};w.paint=f;const result=draw(s,...rest);w.paint=null;f.view=result;w.live=f;if(f.age!==null&&f.age<3&&w.frames.length<360)queueMicrotask(()=>{const field=document.getElementById('field'),origin=field.getBoundingClientRect(),rect=e=>{const r=e.getBoundingClientRect();return{left:r.left-origin.left,right:r.right-origin.left,top:r.top-origin.top,bottom:r.bottom-origin.top,width:r.width};};f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none').map(rect);w.frames.push(f);for(const [name,age]of [['flight',.65],['impact',1.2]])if(f.age>=age&&f.age<age+.35&&!w.shots[name])w.shots[name]=field.toDataURL().split(',')[1];});return result;};}\n`;
   await route.fulfill({response,body:source});
  });
  const cdp=touch?await ctx.newCDPSession(p):null;
  async function point(selector){const b=await p.locator(selector).boundingBox();assert.ok(b,selector);return{x:b.x+b.width/2,y:b.y+b.height/2};}
  async function tap(at){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...at,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  try{
   await p.goto(base+'worldtree.html?v='+(before?'stance169':'boulder170')+'&book=notes');await ready();await p.locator('#book').waitFor();
   const inspect=touch?await point('#inspect'):null,right=touch?await point('[data-face=right]'):null;
   if(touch)await tap(await point('#closeBook'));else await p.keyboard.press('Escape');await p.locator('#book').waitFor({state:'hidden'});
   if(touch)await tap(inspect);else await p.keyboard.press('KeyE');
   await p.waitForFunction(()=>cragWatch.live?.age!==null&&cragWatch.live?.age>=.35,null,{timeout:5000});
   if(moving)for(let n=0;n<3;n++){
    if(touch)await tap(right);else await p.keyboard.press('ArrowRight');
    await p.waitForFunction(x=>cragWatch.live?.p.x===x&&!cragWatch.live.motion,7+n,{timeout:3000});
   }
   await p.waitForFunction(()=>cragWatch.live?.age>=1.25,null,{timeout:5000});await p.screenshot({path:out+'/'+id+'.png'});
   await p.waitForFunction(()=>cragWatch.live?.age>=2.35,null,{timeout:5000});
   if(touch)await tap(await point('#journal'));else await p.keyboard.press('Enter');await p.locator('#book').waitFor();
   const observed=await p.evaluate(()=>cragWatch),save=await raw(),frames=observed.frames.filter(f=>f.age>=.3&&f.age<=1.95);assert.ok(frames.length>=12);
   const overlaps=(a,b)=>b.width>0&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const problems=[];for(const f of frames)for(const b of f.boxes){
    const clipped=b.left<0||b.top<0||b.right>width||b.bottom>height,covered=f.controls.some(c=>overlaps(b,c));
    if(clipped||covered)problems.push({age:f.age,role:b.role,clipped,covered,box:b});
   }
   assert.ok(frames.some(f=>f.boxes.some(b=>b.role==='slab')),'actual rotating slab painted');assert.ok(frames.some(f=>f.boxes.some(b=>b.role==='raider')),'actual struck creature painted');assert.ok(frames.some(f=>f.breach&&f.boxes.some(b=>b.role==='cut')),'actual split rock painted');
   if(!before)assert.equal(problems.length,0,'actual opaque source figures/cut clear of frame and controls');
   if(before&&id==='keys-still')assert.ok(problems.some(x=>x.role==='cut'||x.role==='raider'),'reproduce real clipped result');
   assert.deepEqual(save.p,{x:moving?9:6,y:8});assert.equal(save.hp,earned.hp);assert.deepEqual(save.owned,earned.owned);assert.deepEqual(save.purse,earned.purse);assert.ok(save.trails.roller&&save.trails.breach);assert.equal(save.equipped,'sword');
   for(const [name,data]of Object.entries(observed.shots))await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(data,'base64'));
   await p.reload();await ready();if(touch)await tap(await point('#journal'));else await p.keyboard.press('Enter');await p.locator('#book').waitFor();assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
   const record={id,before,sourceAware:true,earnedCheckpoint:process.env.EARNED_SAVE,seededOncePerContext:true,liveGameplayWrites:false,frames,problems,save,wholeReload:true,errors};records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': '+problems.length+' clipped/covered source boxes; actual roll/opening/whole save passed');
  }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),observed:await p.evaluate(()=>cragWatch),save:await raw(),errors},null,2));throw e;}
  finally{await ctx.close();}
 }
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
