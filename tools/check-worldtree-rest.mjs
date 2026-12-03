import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked,progress} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// The same actually earned low-HP save is replayed in isolated input modes.
// Source-map routing and read-only Canvas observations are not a blind playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-rest81/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass an actually earned refuge save at HP 1, or *-before-rest-save.json for VIEW_ONLY');await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,round=proto.roundRect,draw=proto.drawImage;window.restPaint={field:[],map:[],hero:null};
  proto.roundRect=function(x,y,w,h,...args){
   if(x===-7&&y===-6&&w===14&&h===13&&['field','localChart'].includes(this.canvas.id)){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,entry={x:m.e/d,y:m.f/d,scale:m.a/d};
    const list=window.restPaint[this.canvas.id==='field'?'field':'map'];list.push(entry);if(list.length>240)list.shift();
   }return round.call(this,x,y,w,h,...args);
  };
  proto.drawImage=function(source,...a){
   if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});
    window.restPaint.hero={upper:point(a[4],a[5]),lower:point(a[4]+a[6],a[5]+a[7]*59/64)};
   }return draw.call(this,source,...a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=loc=>phone?loc.tap():loc.click();
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);await ready();const next=await raw();assert.deepEqual([next.scene,next.p],solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}],mode+' '+face+' '+old.scene+JSON.stringify(old.p));
 }
 async function act(){if(phone)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(220);await ready();}
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [at,route] of q){if(at.x===x&&at.y===y){path=route;break;}for(const [f,[dx,dy]] of Object.entries(dirs)){
   const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);
  }}assert.ok(path,'route '+s.scene+' '+x+','+y);for(const f of path)await direction(f);
 }
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function mapRest(kind,coords,remote=false){
  const before=await raw();await activate(p.locator('#journal'));await p.getByRole('tab',{name:'지도',exact:true}).click();
  if(remote)await p.locator('#mapRoom').selectOption('refuge');
  const button=p.locator('[data-rest="'+kind+'/'+coords.join(',')+'"]');await activate(button);
  assert.ok(await button.getAttribute('aria-pressed')==='true');assert.match(await p.locator('#routeInk').innerText(),remote?/가 본 장소/:/목적지|바로 옆/);
  if(!remote){
   const mark=await p.evaluate(()=>window.restPaint.map.at(-1)),rect=await p.locator('#localChart').boundingBox();assert.ok(mark&&rect);
   if(phone)await p.locator('#localChart').tap({position:{x:mark.x,y:mark.y}});else await p.locator('#localChart').click({position:{x:mark.x,y:mark.y}});
   assert.ok(await button.getAttribute('aria-pressed')==='true','actual heart stamp is selectable');
  }
  await snap(remote?'visited-rest-map':kind+'-map');assert.deepEqual(await raw(),before,'map preview does not heal, charge or move');await activate(p.locator('#closeBook'));
 }
 async function fieldView(name){
  await p.waitForTimeout(220);const v=await p.evaluate(()=>({tag:window.restPaint.field.at(-1),hero:window.restPaint.hero,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};})}));
  assert.ok(v.tag&&v.hero);for(const at of [v.tag,v.hero.upper,v.hero.lower]){assert.ok(at.x>=0&&at.x<=v.w&&at.y>=0&&at.y<=v.h,'real rest tag and original body in frame');assert.ok(!v.controls.some(r=>r.width&&r.height&&at.x>r.left&&at.x<r.right&&at.y>r.top&&at.y<r.bottom),'out of real controls');}
  await snap(name);await writeFile(out+'/'+mode+'-'+name+'-view.json',JSON.stringify(v,null,2));
 }
 try{
  const start=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(start.scene,'refuge');assert.equal(start.hp,1);assert.deepEqual(start.owned,['staff','bow','sword']);
  await p.goto(base+'worldtree.html?v='+ (process.env.BEFORE?'shore80':'rest81'));await ready();await p.evaluate(({key,start})=>localStorage.setItem(key,JSON.stringify(start)),{key,start});await p.reload();await ready();await snap('arrival');
  if(process.env.VIEW_ONLY){
   await mapRest('cot',[8,6]);await go(8,7);await direction('up',true);
   await fieldView('rest-framed');if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){await p.setViewportSize({width,height});await fieldView('rest-'+width+'x'+height);}
   assert.deepEqual(errors,[]);console.log(mode+' actual injured rest tag and original Butter clear real viewport/controls');continue;
  }
  if(!process.env.BEFORE)await mapRest('cot',[8,6]);
  await go(8,7);await direction('up',true);await snap('before-rest');
  if(!process.env.BEFORE){assert.match(await p.locator('#inspect').innerText(),/체력 회복/);await fieldView('rest-tag');await p.evaluate(()=>{window.restPaint.field=[];});}
  const injured=await raw();await act();assert.equal((await raw()).hp,Number(await p.locator('#hp').getAttribute('aria-valuemax')));assert.deepEqual((await raw()).purse,injured.purse);await snap('restored');
  if(!process.env.BEFORE){await p.waitForTimeout(250);const frames=await p.evaluate(()=>window.restPaint.field);assert.ok(frames.length>3,'actual rest feedback is painted');await writeFile(out+'/'+mode+'-recovery-frames.json',JSON.stringify(frames,null,2));}
  await p.reload();await ready();assert.equal((await raw()).hp,6);await act();assert.deepEqual((await raw()).purse,injured.purse);
  await exit('ashmarket');await exit('stackroom');assert.equal((await raw()).witch.shelf,'standing');
  if(!process.env.BEFORE)await mapRest('medicine',[10,4]);
  await go(9,4);await direction('right',true);await snap('western-medicine');await act();assert.ok((await raw()).witch.medicine);assert.equal((await raw()).witch.shelf,'standing');await snap('medicine');
  if(process.env.BEFORE){console.log(mode+' frozen80 actual low-HP refuge rest and western medicine approach passed');continue;}
  await mapRest('cot',[8,6],true);
  await go(8,8);await direction('right');await act();await p.waitForTimeout(500);assert.equal((await raw()).witch.shelf,'right');await exit('archiveHall');await exit('rainStacks');
  await go(12,10);await direction('up',true);await act();await p.waitForTimeout(1700);assert.ok((await raw()).archive.high);
  await go(18,6);await direction('up',true);await act();assert.ok((await raw()).archive.water);await p.reload();await ready();await exit('letterpress');
  await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.deepEqual(errors,[]);console.log(mode+' actual HP1 refuge save → read-only selectable rest map → real rest/reload → western medicine path without tipping shelf → visited rest map → sword shelf → library west wing/water/reload → press passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
