import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Actual chapter-two saves, source-map routing and observed Canvas poses drive
// normal inputs. No engine state/time is injected; this is not a blind playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-crag76/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Pass check-worldtree-spirit.mjs OUTPUT_DIR with earned *-pass-checkpoint.json files');
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.__cragStats={rotations:0,hitPoses:0,tumbles:0,frames:0};
  CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
   if(this.canvas.id==='field'){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
    if(source instanceof HTMLCanvasElement&&source.width===800&&source.height===544&&a.length===2){
     window.__cragView={tile:m.a*32/d,x:m.e/d,y:m.f/d,cw:this.canvas.clientWidth,ch:this.canvas.clientHeight,foes:[],hero:null,slab:null};window.__cragStats.frames++;
    }else if(window.__cragView&&source instanceof HTMLImageElement&&a.length===8){
     const point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});
     if(source.src.includes('butter-plush-64'))window.__cragView.hero={upper:point(a[4]+a[6]/2,a[5]),foot:point(a[4]+a[6]/2,a[5]+a[7]*59/64)};
     if(source.src.includes('journey-cloudpass')&&a[0]===0&&a[1]===96){
      const v=window.__cragView,foot=point(a[4]+a[6]/2,a[5]+a[7]*80/96);
      if(Math.hypot((foot.x-v.x)/v.tile-7.5,(foot.y-v.y)/v.tile-8.78)<.1)v.slab={foot,upper:point(a[4]+a[6]/2,a[5])};
     }
     if(source.src.includes('journey-cloudpass')&&a[0]===0&&a[1]===96&&Math.abs(m.b)>.001)window.__cragStats.rotations++;
     if(source.src.includes('journey-mountain-foes')){
      const cell=source.naturalWidth/12,row=Math.floor(a[1]/cell),pose=Math.floor(a[0]/cell),v=window.__cragView;
      const foot=point(a[4]+a[6]/2,a[5]+a[7]*67/80),upper=point(a[4]+a[6]/2,a[5]);
      v.foes.push({row,pose,x:(foot.x-v.x)/v.tile-.5,y:(foot.y-v.y)/v.tile-.88,foot,upper});
      if(pose===10)window.__cragStats.hitPoses++;
      if(Math.abs(m.b)>.001)window.__cragStats.tumbles++;
     }
    }
   }return draw.call(this,source,...a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=async name=>{await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});};
 const activate=locator=>phone?locator.tap():locator.click();
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(195);await ready();const next=await raw();
  assert.deepEqual([next.scene,next.p],solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}],mode+' '+face+' from '+old.scene+JSON.stringify(old.p));
 }
 async function act(which){await activate(p.locator({inspect:'#inspect',attack:'#thumbAttack'}[which]));await p.waitForTimeout(which==='inspect'?220:145);}
 function route(s,x,y){
  const map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);
  for(const [at,path] of q){
   if(at.x===x&&at.y===y)return path;
   for(const [face,[dx,dy]] of Object.entries(dirs)){
    const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;
    if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;
    seen.add(id);q.push([n,[...path,face]]);
   }
  }return null;
 }
 async function go(x,y){const s=game(await raw()),path=route(s,x,y);assert.ok(path,'route '+s.scene+' '+x+','+y);for(const f of path)await direction(f);}
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function wear(id){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
 async function restore(earned){await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();}
 async function view(name){
  await p.waitForTimeout(650);
  const v=await p.evaluate(()=>({...window.__cragView,controls:['.hud','.start','.pad','.thumb'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};}),alpha:(()=>{const c=document.querySelector('#field'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<a.length;i+=4)if(a[i]!==255)return false;return true;})()}));
  const clear=at=>{assert.ok(at.x>=0&&at.x<=v.cw&&at.y>=0&&at.y<=v.ch,name+' inside field '+JSON.stringify(at));assert.ok(!v.controls.some(r=>r.width&&r.height&&at.x>r.left&&at.x<r.right&&at.y>r.top&&at.y<r.bottom),name+' clear of controls '+JSON.stringify(at));};
  assert.ok(v.hero&&v.slab,'the actual Butter/slab images are observed, not guessed bounds');
  for(const actor of [v.hero,v.slab]){clear(actor.upper);clear(actor.foot);}
  assert.ok(v.foes.length>=2);for(const foe of v.foes){clear(foe.upper);clear(foe.foot);}assert.equal(v.alpha,true);
  await snap(name);await writeFile(out+'/'+mode+'-'+name+'-view.json',JSON.stringify(v,null,2));
 }
 try{
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-pass-checkpoint.json','utf8'));
  assert.equal(checkpoint.scene,'highpass');assert.equal(checkpoint.owned.length,3);assert.ok(!checkpoint.trails.breach&&!checkpoint.trails.roller);
  await p.goto(base+'worldtree.html?v=crag76');await ready();await restore(checkpoint);
  await go(6,8);await direction('right',true);await wear('staff');await view('slab-and-pack');
  if(mode==='touch')for(const [w,h] of [[785,412],[568,320],[360,740],[412,785]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(([w,h])=>window.__cragView?.cw===w&&window.__cragView?.ch===h,[w,h]);await view(w+'x'+h);
  }
  assert.match(await p.locator('#inspect').innerText(),/검으로 비탈 돌판/);
  // Wait for the real sprite to be on the same slope, rather than setting it there.
  await p.waitForFunction(()=>window.__cragView.foes.some(f=>f.row>=4&&Math.abs(f.x-10)<.3&&Math.abs(f.y-8)<.2),null,{timeout:12000});
  await p.evaluate(()=>{window.__cragStats={rotations:0,hitPoses:0,tumbles:0,frames:0};});
  await act('inspect');assert.ok((await raw()).trails.roller);assert.equal((await raw()).equipped,'sword');assert.ok(!(await raw()).trails.breach);
  const mid=await raw();await writeFile(out+'/'+mode+'-mid-roll-save.json',JSON.stringify(mid,null,2));
  await p.waitForTimeout(140);await snap('rolling');
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).trails.breach,key,{timeout:6000});
  const stats=await p.evaluate(()=>window.__cragStats);assert.ok(stats.hitPoses>0,'the actual untouched patrol changes to its impact pose before any Z press');
  if(mode!=='reduced'){assert.ok(stats.rotations>0,'the actual slab rotates in flight');assert.ok(stats.tumbles>0,'the actual monster is knocked off its feet');}
  await writeFile(out+'/'+mode+'-rolling-observations.json',JSON.stringify(stats));await snap('crashed');
  // Finish the existing pair with native staff presses. These choices follow
  // observed sprites; the controller knows the map and is not a human novice.
  let attacks=0;
  for(let n=0;n<160;n++){
   const saved=await raw();if(['crag-axe','crag-bead'].every(id=>saved.cleared.includes(id)))break;
   const foes=await p.evaluate(()=>window.__cragView.foes.filter(f=>f.pose!==11));
   const target=foes.sort((a,b)=>(a.row<4?-10:0)-(b.row<4?-10:0)||Math.hypot(a.x-saved.p.x,a.y-saved.p.y)-Math.hypot(b.x-saved.p.x,b.y-saved.p.y))[0];
   if(!target){await p.waitForTimeout(150);continue;}
   const dx=target.x-saved.p.x,dy=target.y-saved.p.y,d=Math.hypot(dx,dy),face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
   if(d<1.4){
    if(saved.face!==face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(65);}
    if(phone)await p.locator('#thumbAttack').tap();else await p.keyboard.press('KeyZ');attacks++;await p.waitForTimeout(530);
   }else{
    const s=game(saved),spots=Object.values(dirs).map(([mx,my])=>({x:Math.round(target.x)-mx,y:Math.round(target.y)-my})).filter(at=>!blocked(s,at));
    const options=spots.map(at=>route(s,at.x,at.y)).filter(path=>path?.length).sort((a,b)=>a.length-b.length);
    if(options[0])await direction(options[0][0]);else await p.waitForTimeout(200);
   }
  }
  let saved=await raw();assert.ok(['crag-axe','crag-bead'].every(id=>saved.cleared.includes(id)),'both actual actors are defeated with the staff');
  assert.ok(attacks>0);await snap('staff-finished');
  for(const [id,at] of saved.purse.drops)if(['crag-axe','crag-bead'].includes(id))await go(at.x,at.y);
  const drops=await raw();assert.ok(['crag-axe','crag-bead'].every(id=>drops.purse.paid.includes(id)));
  await go(20,9);await direction('down',true);const money=(await raw()).purse.gold;await act('inspect');
  assert.equal((await raw()).purse.gold,money+4);assert.ok((await raw()).purse.caches.includes('crag-ledge'));await snap('ledge-cache');
  await p.reload();await ready();await act('inspect');assert.equal((await raw()).purse.gold,money+4);assert.ok((await raw()).trails.roller&&(await raw()).trails.breach);
  await exit('basaltRun');await exit('highpass');await exit('foot');await exit('hub');await exit('bakery');
  await go(8,6);await direction('up',true);await act('inspect');assert.equal((await raw()).hp,6);
  await go(14,9);await direction('up',true);await act('inspect');await p.locator('#pantry').waitFor();
  const before=(await raw()).purse.gold;assert.ok(before>=8);await activate(p.locator('#pantry [data-buy=wrap]'));
  assert.equal((await raw()).purse.gold,before-8);assert.ok((await raw()).purse.wrap);await activate(p.locator('#pantry [data-close]'));
  await p.reload();await ready();saved=await raw();assert.ok(saved.purse.wrap);assert.equal(saved.owned.length,3);await snap('supplied-return');
  await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(saved,null,2));

  // Branch from the real interrupted throw. No replayed flying rock or free
  // completion is invented by reload; the original independent push still works.
  await restore(mid);assert.ok((await raw()).trails.roller);assert.ok(!(await raw()).trails.breach);
  await go(14,8);await act('inspect');await p.waitForTimeout(500);assert.ok((await raw()).trails.breach);
  await snap('interrupted-throw-recovered');await restore(saved);assert.ok((await raw()).purse.wrap);assert.deepEqual(errors,[]);
  const mainSave=await p.evaluate(key=>localStorage.getItem(key),key);
  await p.goto(base+'worldtree.html?v=crag76&trial=crag');await ready();assert.match(await p.locator('#inspect').innerText(),/검으로 비탈 돌판/);
  await p.waitForFunction(()=>window.__cragView.foes.some(f=>f.row>=4&&Math.abs(f.x-10)<.3&&Math.abs(f.y-8)<.2),null,{timeout:12000});
  await act('inspect');await p.waitForTimeout(1100);assert.ok(await p.evaluate(()=>window.__cragStats.hitPoses>0));
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),mainSave,'the review link cannot replace the earned main adventure');
  await activate(p.locator('#journal'));await activate(p.getByRole('button',{name:'원래 모험으로',exact:true}));await ready();
  assert.deepEqual((await raw()).owned,saved.owned);assert.ok((await raw()).purse.wrap);assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-run.json',JSON.stringify({attacks,stats,finalGold:saved.purse.gold,finalHp:saved.hp,cleared:saved.cleared,owned:saved.owned},null,2));
  console.log(mode+' earned sword → visible slab/support pair → real rolling hit/knockback → native staff finish → drops/cache/no duplicate → actual cave loop → rest/purchased wrap/reload → interrupted throw/direct recovery passed');
 }catch(e){await snap('failure');console.error(errors,await raw());throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
