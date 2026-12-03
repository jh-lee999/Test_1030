import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Resume an actually earned sword/return save. Routes use known source maps;
// the controller does not establish unfamiliar human play, enjoyment or FPS.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-spirit80/shore',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Pass earned spirit *-return-lake-save.json, or shore *-opened-save.json for VIEW_ONLY');
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',tag=phone?'touch':'keys';
 const ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillRect;window.shoreWater=[];
  proto.drawImage=function(source,...a){
   if(this.canvas.id==='field'){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});
    if(source instanceof HTMLCanvasElement&&source.width===800&&source.height===544&&a.length===2)window.shoreView={tile:m.a*32/d,x:m.e/d,y:m.f/d,hero:null};
    else if(window.shoreView&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8)window.shoreView.hero={upper:point(a[4],a[5]),lower:point(a[4]+a[6],a[5]+a[7]*59/64)};
   }return draw.call(this,source,...a);
  };
  proto.fillRect=function(x,y,w,h){
   if(this.canvas.id==='field'&&this.fillStyle==='#72b1ae'&&x===128&&w===64){window.shoreWater.push({y,h});if(window.shoreWater.length>200)window.shoreWater.shift();}
   return fill.call(this,x,y,w,h);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=loc=>phone?loc.tap():loc.click();
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);await ready();
  const next=await raw();assert.deepEqual([next.scene,next.p],solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}],mode+' '+face+' '+JSON.stringify(old.p));
 }
 async function act(which){if(phone)await activate(p.locator(which==='inspect'?'#inspect':'#thumbUse'));else await p.keyboard.press(which==='inspect'?'KeyE':'KeyX');await p.waitForTimeout(240);}
 async function wear(id){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){if(at.x===x&&at.y===y){route=path;break;}for(const [f,[dx,dy]] of Object.entries(dirs)){
   const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;
   seen.add(id);q.push([n,[...path,f]]);
  }}assert.ok(route,'route '+s.scene+' '+x+','+y);for(const f of route)await direction(f);
 }
 async function view(name){
  await p.waitForTimeout(750);
  const v=await p.evaluate(()=>({...window.shoreView,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};})}));
  assert.ok(v.hero,'actual original Butter body is painted');
  const points=[v.hero.upper,v.hero.lower,...[[4,10],[6,10],[4,13],[6,13]].map(([x,y])=>({x:v.x+x*v.tile,y:v.y+y*v.tile}))];
  for(const at of points){assert.ok(at.x>=0&&at.x<=v.w&&at.y>=0&&at.y<=v.h,'Butter and the complete ford are in frame '+JSON.stringify(at));assert.ok(!v.controls.some(r=>r.width&&r.height&&at.x>r.left&&at.x<r.right&&at.y>r.top&&at.y<r.bottom),'clear of actual controls');}
  const expected=Math.max(v.w/25,v.h/17,Math.min(v.w/7.7,v.h/7.9,Math.max(v.w/15,v.h/10.3)));assert.ok(Math.abs(v.tile-expected)<.01,'existing actor/world scale');
  await snap(name);await writeFile(out+'/'+mode+'-'+name+'-view.json',JSON.stringify(v,null,2));
 }
 try{
  const start=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+(process.env.VIEW_ONLY?'-opened-save.json':'-return-lake-save.json'),'utf8'));
  assert.equal(start.scene,'lake');assert.deepEqual(start.owned,['staff','bow','sword']);assert.equal(start.water.lake,process.env.VIEW_ONLY?3:0);
  await p.goto(base+'worldtree.html?v=shore80');await ready();await p.evaluate(({key,start})=>{localStorage.setItem(key,JSON.stringify(start));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,start});await p.reload();await ready();
  if(process.env.VIEW_ONLY){
   await view('framed');if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){await p.setViewportSize({width,height});await view('framed-'+width+'x'+height);}
   assert.deepEqual(errors,[]);console.log(mode+' earned open-ford original body/scale and all three rows clear the viewport and real controls');continue;
  }
  await wear('bow');
  for(const y of [10,11,12]){await go(6,y);await direction('left',true);await act('use');assert.deepEqual((await raw()).p,{x:6,y});}
  await go(12,11);await direction('left',true);await act('inspect');await p.waitForTimeout(450);assert.equal((await raw()).water.lake,1);
  await go(11,11);await direction('left',true);await act('inspect');await p.waitForTimeout(450);assert.equal((await raw()).water.lake,2);
  const midway=await raw();await p.reload();await ready();assert.deepEqual((await raw()).purse,midway.purse);assert.equal((await raw()).water.lake,2);
  await go(9,12);await direction('up',true);await snap('closed');await act('inspect');await p.waitForTimeout(500);assert.equal((await raw()).water.lake,3);await view('opened');
  const trace=await p.evaluate(()=>window.shoreWater);assert.ok(trace.some(f=>f.h>0&&f.h<95),'observe real receding water frames');await writeFile(out+'/'+mode+'-water.json',JSON.stringify(trace,null,2));
  for(const y of [10,11,12]){await go(6,y);await direction('left');await direction('left');const at=await raw();await p.reload();await ready();assert.deepEqual((await raw()).p,at.p);assert.equal((await raw()).water.lake,3);await direction('right');await direction('right');}
  await go(2,11);await direction('left');assert.equal((await raw()).scene,'foot');await direction('left');assert.equal((await raw()).scene,'lake');await snap('returned');
  assert.deepEqual((await raw()).purse,start.purse);assert.deepEqual(errors,[]);console.log(mode+' actual sword save: closed walking/dash lanes → two pushes/reload → real drain frames → three walkable/reloadable lanes → foot return passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
