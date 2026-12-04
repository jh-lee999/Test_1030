import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Known source-map routes, boss accessibility cues and earned saves drive this native-input controller.
// This verifies native inputs and progression, not blind visual play or fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-court73/uros',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-roots.mjs first and pass its OUTPUT_DIR as CHECKPOINT_DIR');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(phone?'touch':'keys'))continue;
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 // The throw can lock its landing while Butter is still moving. Read the
 // actual ground crack sent to Canvas instead of assuming a target cell.
 await p.addInitScript(()=>{
  window.__groundFork=null;const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap();
  for(const name of ['beginPath','moveTo','lineTo']){
   const original=proto[name];proto[name]=function(...args){
    if(this.canvas.id==='field'){if(name==='beginPath')paths.set(this,[]);else paths.get(this)?.push(args);}
    return original.apply(this,args);
   };
  }
  const stroke=proto.stroke;proto.stroke=function(...args){
   const points=paths.get(this);
   if(this.canvas.id==='field'&&this.strokeStyle==='#756370'&&Math.abs(this.lineWidth-1.7)<.00001&&points?.length===5&&points[4][0]-points[0][0]===23){
    window.__groundFork={x:Math.round((points[0][0]+12)/32-.5),y:Math.round((points[0][1]-5)/32-.88),at:performance.now()};
   }
   return stroke.apply(this,args);
  };
 });
 let observedPin=null;
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=async name=>{await writeFile(out+'/'+tag+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+tag+'-'+name+'.png'});};
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(old.worn?250:190);await ready();
  const after=await raw(),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  assert.deepEqual([after.scene,after.p],expected,tag+' '+face+' from '+old.scene+' '+JSON.stringify(old.p));
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ'}[which]);
  await p.waitForTimeout(which==='use'?250:which==='inspect'?220:110);
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){
   if(at.x===x&&at.y===y){route=path;break;}
   for(const [face,[dx,dy]] of Object.entries(dirs)){
    const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;
    if(seen.has(id)||blocked(s,next)||observedPin&&next.x===observedPin.x&&next.y===observedPin.y||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;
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
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));assert.equal(checkpoint.scene,'heartwell');assert.equal(checkpoint.owned.length,6);assert.ok(checkpoint.root.crossed);
  await p.goto(base+'worldtree.html?v=wetland79');await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await p.reload();await ready();
  async function wear(id){const activate=l=>phone?l.tap():l.click();await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
  async function phase(pattern){await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:15000});}
  async function aim(face){const old=await raw();if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(100);assert.deepEqual((await raw()).p,old.p);assert.equal((await raw()).face,face);}
  async function hitFor(hp){await act('attack');await p.waitForTimeout(180);assert.equal((await raw()).battleHp,hp);}
  async function stride(face,count){
   const before=await raw(),[dx,dy]=dirs[face];
   // Hold the real movement input for this open lane. Separate locator taps
   // can spend the boss opening in input dispatch/stability waits on Cloud.
   if(phone){
    const cdp=await ctx.newCDPSession(p),r=await p.locator('[data-face='+face+']').boundingBox();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});
    await p.waitForTimeout(count*150-40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   }else{
    const key='Arrow'+face[0].toUpperCase()+face.slice(1);await p.keyboard.down(key);await p.waitForTimeout(count*150-40);await p.keyboard.up(key);
   }
   await p.waitForTimeout(150);await ready();assert.deepEqual((await raw()).p,{x:before.p.x+dx*count,y:before.p.y+dy*count});
  }
  await go(12,10);await wear('crown');await act('use');await aim('up');await phase('시위가 풀린 순간');assert.equal((await raw()).battleHp,7);
  await act('use');await go(12,7);await hitFor(5);await go(12,10);
  await phase('붉은 꽃비');await go(9,10);await phase('시위를 내린 순간');await go(9,8);await hitFor(3);
  const half=await raw();assert.ok(half.root.marks);await writeFile(out+'/'+tag+'-half-checkpoint.json',JSON.stringify(half,null,2));
  await go(9,10);await phase('가시 지팡이 투척 준비');await direction('right');await phase('바닥에 박힌 가시');
  await p.waitForFunction(()=>window.__groundFork&&performance.now()-window.__groundFork.at<100);
  observedPin=await p.evaluate(()=>window.__groundFork);await writeFile(out+'/'+tag+'-fork-mark.json',JSON.stringify(observedPin));
  const state=game(await raw()),spots=Object.entries(dirs).map(([face,[dx,dy]])=>({face,x:observedPin.x-dx,y:observedPin.y-dy})).filter(q=>!blocked(state,q));
  spots.sort((a,b)=>Math.abs(a.x-state.p.x)+Math.abs(a.y-state.p.y)-Math.abs(b.x-state.p.x)-Math.abs(b.y-state.p.y));
  const spot=spots[0];await go(spot.x,spot.y);await direction(spot.face,true);
  assert.match(await p.locator('#inspect').innerText(),/박힌 갈래에 밧줄 걸기/);await act('inspect');assert.equal((await raw()).equipped,'rope');
  await go(observedPin.x===9&&observedPin.y===9?8:9,observedPin.x===9&&observedPin.y===9?10:9);
  assert.match(await p.locator('#inspect').innerText(),/그루터기에 밧줄 묶기/);await act('inspect');observedPin=null;await phase('시위가 풀린 순간');assert.equal((await raw()).battleHp,2);assert.ok((await raw()).root.bound);
  await go(10,9);await go(10,8);await direction('left');await act('attack');await p.waitForTimeout(180);assert.ok((await raw()).root.defeated);await p.waitForTimeout(1500);await snap('defeated');
  assert.equal(await p.locator('#bossStatus').isHidden(),true);const hp=(await raw()).hp;await p.waitForTimeout(1500);assert.equal((await raw()).hp,hp);
  await go(12,5);await direction('up',true);await act('inspect');assert.ok((await raw()).root.ending);await snap('new-bud');
  await p.reload();await ready();assert.ok((await raw()).root.defeated&&(await raw()).root.ending);await exit('nave');await exit('hub');await exit('witch');await go(10,7);await direction('right',true);await act('inspect');assert.ok((await raw()).root.home);await snap('home');
  const home=await raw();await p.reload();await ready();assert.ok((await raw()).root.home);assert.deepEqual((await raw()).owned,home.owned);assert.equal(!!(await raw()).root.retreat,!!checkpoint.root.retreat);await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));
  // Reload a real earned mid-fight save, not a fabricated half-health battle.
  await p.evaluate(({key,half})=>localStorage.setItem(key,JSON.stringify(half)),{key,half});await p.reload();await ready();assert.equal((await raw()).battleHp,3);await wear('crown');await act('use');await aim('right');await phase('시위가 풀린 순간');assert.equal((await raw()).battleHp,2);
  await act('use');assert.deepEqual((await raw()).p,{x:9,y:8});await stride('right',3);await direction('up');
  assert.match(await p.locator('#bossStatus').getAttribute('aria-valuetext'),/시위가 풀린 순간/);
  await act('attack');await p.waitForTimeout(180);assert.ok((await raw()).root.defeated);await snap('resumed-defeat');
  assert.deepEqual(errors,[]);console.log(tag+' earned boss entrance → real crown reflection → staff approach → rain sidestep → contextual rope catch/root knot → close staff victory → safe ending/home/reload, plus earned half-fight resume/victory passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
