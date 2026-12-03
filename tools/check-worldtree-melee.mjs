import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes and HUD accessibility states drive this controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-staff70/controls',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [tag,width,height,phone] of [['keys',960,640,false],['touch',412,785,true],['small',320,568,true],['landscape',844,390,true],['quiet',960,640,false]]){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.emulateMedia({reducedMotion:tag==='quiet'?'reduce':'no-preference'});
 // Observe real field draws without replacing the engine or its clock. This
 // distinguishes continuing gait/weapon motion from a single still image.
 await p.addInitScript(()=>{
  window.__staffTrace={body:[],staff:[]};const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
   if(this.canvas.id==='field'){
    const trace=window.__staffTrace;
    if(source instanceof HTMLImageElement&&/butter(?:\.webp|-plush)/.test(source.src)&&args.length===8&&trace.body.length<240)trace.body.push(Math.round(args[0]/(source.naturalWidth/9)));
    if(source instanceof HTMLCanvasElement&&source.width===30&&source.height===54&&trace.staff.length<240){const m=this.getTransform();trace.staff.push(Math.round(Math.atan2(m.b,m.a)*100));}
   }
   return draw.call(this,source,...args);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=name=>p.screenshot({path:out+'/'+tag+'-'+name+'.png'});
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);await ready();
  const after=await raw(),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  assert.deepEqual([after.scene,after.p],expected,tag+' '+face+' from '+old.scene+' '+JSON.stringify(old.p));
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack',shoot:'#thumbRanged'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ',shoot:'Space'}[which]);
  await p.waitForTimeout(which==='use'?250:110);
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){
   if(at.x===x&&at.y===y){route=path;break;}
   for(const [face,[dx,dy]] of Object.entries(dirs)){
    const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;
    if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;
    seen.add(id);q.push([next,[...path,face]]);
   }
  }
  assert.ok(route,'route '+s.scene+' '+x+','+y);for(const face of route)await direction(face);
 }
 async function exit(to,filter=()=>true){
  const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to&&filter(e)),[dx,dy]=dirs[d.face];
  await go(d.x-dx,d.y-dy);await direction(d.face);assert.equal((await raw()).scene,to);
 }
 try{
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.locator('#skip').click();assert.equal(await p.locator('#attack').isDisabled(),true);
  await go(10,7);await act('inspect');assert.equal(await p.locator('#attack').isDisabled(),false);await exit('hub');
  const before=await raw();await p.evaluate(()=>window.__staffTrace={body:[],staff:[]});
  if(phone){
   const client=await ctx.newCDPSession(p),points=[];
   for(const [i,selector] of ['[data-face=right]','#thumbAttack'].entries()){
    const r=await p.locator(selector).boundingBox();points.push({x:r.x+r.width/2,y:r.y+r.height/2,id:i+1});
   }
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await p.waitForTimeout(700);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach();
  }else{await p.keyboard.down('ArrowRight');await p.keyboard.down('KeyZ');await p.waitForTimeout(700);await p.keyboard.up('KeyZ');await p.keyboard.up('ArrowRight');}
  await p.waitForTimeout(180);const after=await raw();assert.equal(after.scene,before.scene);assert.ok(after.p.x-before.p.x>=3,'staff attacks must not stop movement');assert.equal(after.p.y,before.p.y);
  const trace=await p.evaluate(()=>window.__staffTrace);assert.ok(new Set(trace.staff).size>=6,'the held staff must actually travel through the swing');
  assert.ok(Math.max(...trace.staff)-Math.min(...trace.staff)>120,'a full swing must exceed the small idle sway');
  await writeFile(out+'/'+tag+'-trace.json',JSON.stringify(trace));
  for(const pose of [2,3,4,5])assert.ok(trace.body.includes(pose),'moving during attacks retains walk frame '+pose);
  await p.waitForTimeout(650);assert.equal(await p.locator('#ranged').isDisabled(),false,'released inputs do not keep attacking');
  if(phone){await act('shoot');assert.equal(await p.locator('#ranged').isDisabled(),true);await p.waitForTimeout(1000);}
  else{
   await p.keyboard.down('Space');await p.waitForTimeout(100);assert.equal(await p.locator('#ranged').isDisabled(),true);await p.waitForTimeout(1100);assert.equal(await p.locator('#ranged').isDisabled(),false,'holding Space does not fire again');await p.keyboard.down('Space');assert.equal(await p.locator('#ranged').isDisabled(),false);await p.keyboard.up('Space');
  }
  for(const face of ['up','right','down','left']){
   const now=game(await raw()),[dx,dy]=dirs[face];await direction(face,blocked(now,{x:now.p.x+dx,y:now.p.y+dy}));await act('attack');await snap(face+'-swing');await p.waitForTimeout(500);
  }
  const activate=locator=>phone?locator.tap():locator.click();await activate(p.locator('#journal'));const frame=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(300);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frame);await activate(p.locator('#closeBook'));await p.waitForTimeout(650);assert.equal(await p.locator('#ranged').isDisabled(),false);
  const overlap=await p.evaluate(()=>{
   const boxes=['.pad','.thumb','#journal','.hud'].map(id=>({id,r:document.querySelector(id).getBoundingClientRect()})).filter(b=>b.r.width&&b.r.height);
   return boxes.flatMap((a,i)=>boxes.slice(i+1).filter(b=>Math.min(a.r.right,b.r.right)>Math.max(a.r.left,b.r.left)+2&&Math.min(a.r.bottom,b.r.bottom)>Math.max(a.r.top,b.r.top)+2).map(b=>a.id+'/'+b.id));
  });assert.deepEqual(overlap,[]);await snap('layout');assert.deepEqual(errors,[]);console.log(tag,'fresh staff, movement during swings, separate deliberate ranged input, release, pause and four facing animations passed');
 }catch(e){await snap('failure');throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
