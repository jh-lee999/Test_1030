import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Branch from one actually earned worksite save. Source-aware ordinary key/tap
// routes do not grant positions, HP, inventory, clock time or cleared rooms.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-stairs90/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the actually earned worksite approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(earned.scene,'works');assert.deepEqual(earned.owned,['staff']);assert.equal(earned.rig.open,false);
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},stairs=SCENES.works.exits.find(d=>d.x===19&&d.y===12);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true}),p=await ctx.newPage(),errors=[],cases=[];p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(()=>{
  // Observe only the actual local chart's existing dashed route strokes.
  const proto=CanvasRenderingContext2D.prototype,begin=proto.beginPath,move=proto.moveTo,line=proto.lineTo,stroke=proto.stroke,paths=new WeakMap();window.stairRoutes=[];
  proto.beginPath=function(...a){if(this.canvas.id==='localChart')paths.set(this,[]);return begin.apply(this,a);};
  proto.moveTo=function(x,y){paths.get(this)?.push({x,y});return move.call(this,x,y);};
  proto.lineTo=function(x,y){paths.get(this)?.push({x,y});return line.call(this,x,y);};
  proto.stroke=function(...a){if(this.canvas.id==='localChart'&&this.strokeStyle==='#997248')window.stairRoutes.push(paths.get(this)?.slice()||[]);return stroke.apply(this,a);};
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=locator=>phone?locator.tap():locator.click();
 async function press(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();}
 async function load(){await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();}
 async function go(x,y){const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){if(at.x===x&&at.y===y){route=path;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(id);q.push([n,[...path,face]]);}}
  assert.ok(route,'real route '+s.scene+' '+x+','+y);for(const face of route)await press(face);assert.deepEqual((await raw()).p,{x,y});
 }
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.BEFORE?'resume89':process.env.VERSION||'stairs90'));await ready();
  for(const [face,[dx,dy]] of Object.entries(dirs)){
   await load();const approach={x:stairs.x-dx,y:stairs.y-dy};await go(approach.x,approach.y);const before=await raw();assert.equal(blocked(game(before),stairs),false,'the drawn stair cell is physically open');
   await activate(p.locator('#journal'));await activate(p.getByRole('tab',{name:'지도',exact:true}));await p.evaluate(()=>window.stairRoutes=[]);await activate(p.locator('#passages button').filter({hasText:'발굴 유적 입구'}));await p.waitForFunction(()=>window.stairRoutes.length>0);const mapRoute=await p.evaluate(()=>window.stairRoutes.at(-1));
   if(!process.env.BEFORE||face==='down'){assert.equal(mapRoute.length,2,'actual chart shows the direct footstep');const a=mapRoute[0],b=mapRoute[1];assert.ok((b.x-a.x)*dx+(b.y-a.y)*dy>0);assert.ok(Math.abs((b.x-a.x)*dy-(b.y-a.y)*dx)<.01);}else assert.ok(mapRoute.length>2,'frozen chart sends the player around to the northern approach');
   assert.deepEqual(await raw(),before,'reading the map does not change the earned save');await p.locator('#localChart').screenshot({path:out+'/'+mode+'-map-'+face+'.png'});await activate(p.locator('#closeBook'));await press(face);const after=await raw();
   const passes=!process.env.BEFORE||face==='down';assert.equal(after.scene,passes?'entry':'works',mode+' approach '+face);assert.deepEqual(after.p,passes?stairs.arrive:approach);assert.deepEqual(after.owned,before.owned);assert.deepEqual(after.purse,before.purse);
   if(passes)assert.equal(after.hp,before.hp);if(!process.env.BEFORE)assert.equal(after.face,'up','look into the destination room');await snap('approach-'+face);const result={face,before,after,mapRoute};
   if(!process.env.BEFORE){
    await p.reload();await ready();assert.deepEqual(await raw(),after,'entry save restores the same actual landing and facing');
    const back=SCENES.entry.exits.find(d=>d.to==='works'&&!d.latch),[bx,by]=dirs[back.face];await go(back.x-bx,back.y-by);await press(back.face);const returned=await raw();assert.equal(returned.scene,'works');assert.deepEqual(returned.p,back.arrive);assert.equal(returned.hp,after.hp);assert.deepEqual(returned.owned,earned.owned);assert.deepEqual(returned.purse,earned.purse);assert.equal(returned.rig.open,false);assert.equal(returned.latches.includes('main'),false);result.returned=returned;await snap('returned-'+face);
   }cases.push(result);
  }
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-cases.json',JSON.stringify({input:process.env.CHECKPOINT_FILE,before:!!process.env.BEFORE,cases,errors},null,2));console.log(mode+(process.env.BEFORE?' actual save: north approach enters, three other open stair approaches are refused':' actual save: all four stair approaches → inward facing → exact reload → original return landing, same belongings/HP/locked work area passed'));
 }catch(error){await snap('failure');await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors,cases},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
