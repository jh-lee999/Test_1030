import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Source-map routes and visible sprite/HUD observations, using only native inputs.
// The starting checkpoint is actually earned; this is not an unfamiliar playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-sluice82/native',base=process.env.BASE||'http://127.0.0.1:4178/',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass an earned return-lake save before moving the weight');
const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(checkpoint.scene,'lake');assert.deepEqual(checkpoint.owned,['staff','bow','sword']);assert.equal(checkpoint.water.lake,0);
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[],observations=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;window.sluicePaint={frames:[],stone:null};
  CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
   if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('small-foes')&&a.length===8){
    const cell=source.naturalWidth/12,row=Math.round(a[1]/cell);
    if(row>=8&&row<12){const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
     const entry={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*67/80)/32-.85,col:Math.round(a[0]/cell),row,
      upper:{x:(m.a*a[4]+m.e)/d,y:(m.d*a[5]+m.f)/d},lower:{x:(m.a*(a[4]+a[6])+m.e)/d,y:(m.d*(a[5]+a[7]*67/80)+m.f)/d},at:performance.now()};
     window.sluicePaint.stone=entry;window.sluicePaint.frames.push(entry);if(window.sluicePaint.frames.length>2400)window.sluicePaint.frames.shift();
    }
   }return draw.call(this,source,...a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const hud=()=>p.locator('#bossStatus').evaluate(e=>({hp:Number(e.getAttribute('aria-valuenow')),text:e.getAttribute('aria-valuetext'),hidden:e.hidden}));
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});observations.push({name,save:await raw(),hud:await hud(),paint:await p.evaluate(()=>window.sluicePaint.stone)});}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(165);await ready();const after=await raw();
  assert.deepEqual([after.scene,after.p],solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}],mode+' '+face+' from '+JSON.stringify(old.p));
 }
 async function act(which){if(phone)await p.locator({inspect:'#inspect',attack:'#thumbAttack'}[which]).tap();else await p.keyboard.press({inspect:'KeyE',attack:'KeyZ'}[which]);await p.waitForTimeout(which==='inspect'?210:145);await ready();}
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){if(at.x===x&&at.y===y){route=path;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){
   const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;seen.add(id);q.push([next,[...path,face]]);
  }}assert.ok(route,'route '+s.scene+' '+x+','+y);for(const face of route)await direction(face);
 }
 async function phase(pattern){await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:12000});}
 try{
  await p.goto(base+'worldtree.html?v=sluice82');await ready();await p.evaluate(({key,checkpoint})=>{localStorage.setItem(key,JSON.stringify(checkpoint));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,checkpoint});await p.reload();await ready();
  if(!process.env.NO_WEIGHT){
   await direction('up');await direction('left',true);await act('inspect');
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).guardianHp<=6,key);assert.equal((await raw()).water.lake,1);
   await direction('down');for(let n=0;n<3;n++)await direction('left');await act('attack');
   assert.ok((await raw()).guardianHp<6,'real staff follow-up after the weight impact');await snap('weight-staff');
   await writeFile(out+'/'+mode+'-weight-frames.json',JSON.stringify(await p.evaluate(()=>window.sluicePaint.frames),null,2));
   const before=await raw();await p.reload();await ready();const after=await raw();
   assert.deepEqual([after.hp,after.guardianHp,after.p,after.purse,after.owned],[before.hp,before.guardianHp,before.p,before.purse,before.owned],'partial fight reload preserves earned HP, damage and money');
   await snap('partial-resume');
  }else await go(10,12);
  // Bait the visible committed stomp, step one cell out, then return with Z.
  for(let round=0;round<10&&!(await raw()).cleared.includes('sluice-stone');round++){
   await phase('발구르기 준비');const stone=await p.evaluate(()=>window.sluicePaint.stone),at={x:Math.round(stone.x),y:Math.round(stone.y)};
   await go(at.x,at.y+2);await phase('돌껍질 갈라짐');await go(at.x,at.y+1);await act('attack');
   await p.waitForTimeout(385);if(!(await raw()).cleared.includes('sluice-stone'))await act('attack');
   await snap('opening-'+round);assert.ok((await raw()).hp>0,'earned HP must survive the real encounter');
  }
  assert.ok((await raw()).cleared.includes('sluice-stone'),'guardian defeated through native inputs');await snap('victory');
  // Ordinary drops are collected by walking over their real saved landing cells.
  for(const [id,at] of (await raw()).purse.drops)if(id==='sluice-stone'||id==='sluice-bead')await go(at.x,at.y);
  await go(10,8);await direction('left',true);const beforeChest=await raw();await act('inspect');const treasure=await raw();
  assert.ok(treasure.purse.caches.includes('sluice-bank'));assert.equal(treasure.purse.gold,beforeChest.purse.gold+4);await snap('reward');
  await p.reload();await ready();await act('inspect');assert.deepEqual((await raw()).purse,treasure.purse,'real chest cannot pay again after reload');
  if((await raw()).water.lake===0){await go(12,11);await direction('left',true);await act('inspect');await p.waitForTimeout(250);}
  if((await raw()).water.lake===1){await go(11,11);await direction('left',true);await act('inspect');await p.waitForTimeout(250);}
  await go(9,12);await direction('up',true);await act('inspect');await p.waitForTimeout(350);assert.equal((await raw()).water.lake,3);
  const d=SCENES.lake.exits.find(e=>e.to==='foot'),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);assert.equal((await raw()).scene,'foot');
  await p.reload();await ready();assert.ok((await raw()).cleared.includes('sluice-stone'));await snap('return');
  await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(await raw(),null,2));await writeFile(out+'/'+mode+'-observations.json',JSON.stringify(observations,null,2));await writeFile(out+'/'+mode+'-frames.json',JSON.stringify(await p.evaluate(()=>window.sluicePaint.frames),null,2));
  assert.deepEqual(errors,[]);console.log(mode+' earned save → '+(process.env.NO_WEIGHT?'normal stomp/staff fight':'weight impact/staff follow-up/partial reload')+' → stomp recovery → finite chest → original ford/foot exit/reload passed',JSON.stringify({hp:(await raw()).hp,gold:(await raw()).purse.gold}));
 }catch(e){await snap('failure');await writeFile(out+'/'+mode+'-observations.json',JSON.stringify(observations,null,2));console.error(await raw(),await hud(),errors);throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
