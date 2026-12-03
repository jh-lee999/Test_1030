import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Earned chapter-four arrival, known maps and observed original monster poses.
// Ordinary DOM input only; no engine/time/resources are granted. Not a blind playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-wetland79/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Pass earned marsh OUTPUT_DIR with *-dye-entry-save.json');await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch').split(',')){
 const phone=mode!=='keys',tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillRect;window.wetlandStats={frames:0,hit:0,poses:[]};
  proto.fillRect=function(x,y,w,h){
   if(this.canvas.id==='field'&&window.wetlandView&&x===545&&y===136&&w===30&&h===21){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,p=(a,b)=>({x:(m.a*a+m.c*b+m.e)/d,y:(m.b*a+m.d*b+m.f)/d});window.wetlandView.cache={upper:p(x-1,y-2),lower:p(x+w+1,y+h+4)};
   }return fill.call(this,x,y,w,h);
  };
  proto.drawImage=function(source,...a){
   if(this.canvas.id==='field'){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});
    if(source instanceof HTMLCanvasElement&&source.width===800&&source.height===544&&a.length===2){
     window.wetlandView={tile:m.a*32/d,x:m.e/d,y:m.f/d,foes:[],hero:null,cache:null};window.wetlandStats.frames++;
    }else if(window.wetlandView&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8){
     window.wetlandView.hero={upper:point(a[4],a[5]),lower:point(a[4]+a[6],a[5]+a[7]*59/64)};
    }else if(window.wetlandView&&source instanceof HTMLImageElement&&source.src.includes('small-foes')&&a.length===8){
     const cell=source.naturalWidth/12,row=Math.floor(a[1]/cell),pose=Math.floor(a[0]/cell),v=window.wetlandView,foot=point(a[4]+a[6]/2,a[5]+a[7]*67/80);
     v.foes.push({row,pose,x:(foot.x-v.x)/v.tile-.5,y:(foot.y-v.y)/v.tile-.85});
     if(!window.wetlandStats.poses.includes(pose))window.wetlandStats.poses.push(pose);if(pose===10)window.wetlandStats.hit++;
    }
   }return draw.call(this,source,...a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=loc=>phone?loc.tap():loc.click();
 const snap=async name=>{await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});};let spotted=0,attacks=0;
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(old.worn?250:190);await ready();const next=await raw(),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  if(JSON.stringify([next.scene,next.p])!==JSON.stringify(expected)&&next.scene===old.scene&&/나무눈이 번쩍/.test(await p.locator('[data-notice-body]').innerText())){
   spotted++;assert.ok(spotted<8,'bounded normal recovery from the actual eyes');assert.deepEqual(next.owned,old.owned);return false;
  }
  assert.deepEqual([next.scene,next.p],expected,mode+' '+face+' '+old.scene+JSON.stringify(old.p));return true;
 }
 async function act(which){if(phone)await p.locator({inspect:'#inspect',attack:'#thumbAttack',use:'#thumbUse'}[which]).tap();else await p.keyboard.press({inspect:'KeyE',attack:'KeyZ',use:'KeyX'}[which]);await p.waitForTimeout(which==='inspect'?220:which==='use'?250:145);}
 function route(s,x,y){
  const q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]),map=SCENES[s.scene];
  for(const [at,path] of q){
   if(at.x===x&&at.y===y)return path;
   for(const [f,[dx,dy]] of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;
    if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...path,f]]);}
  }return null;
 }
 async function go(x,y){for(let n=0;n<150;n++){const s=game(await raw()),path=route(s,x,y);assert.ok(path,'route '+s.scene+' '+x+','+y);if(!path.length)return;await direction(path[0]);}assert.fail('bounded route');}
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);assert.equal((await raw()).scene,to);}
 async function wear(id){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);assert.equal((await raw()).equipped,id);}
 async function upperView(name){
  await p.waitForTimeout(750);assert.deepEqual((await raw()).p,{x:13,y:5},'the real landing is a safe place to stop');
  const view=await p.evaluate(()=>({...window.wetlandView,w:innerWidth,h:innerHeight,edgePixel:(()=>{const c=document.querySelector('#field');return [...c.getContext('2d').getImageData(Math.floor(c.width/2),2,1,1).data];})(),controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};})}));
  assert.ok(view.hero&&view.cache,'observe both the painted source body and actual chest');
  for(const at of [view.hero.upper,view.hero.lower,view.cache.upper,view.cache.lower]){
   assert.ok(at.x>=0&&at.x<=view.w&&at.y>=0&&at.y<=view.h,'visible upper-bank landmarks');
   assert.ok(!view.controls.some(r=>r.width&&r.height&&at.x>r.left&&at.x<r.right&&at.y>r.top&&at.y<r.bottom),'clear of real controls');
  }
  if(view.y>4)assert.notDeepEqual(view.edgePixel,[53,55,69,255],'the marsh backdrop continues beyond its fixed room');
  await snap(name);await writeFile(out+'/'+mode+'-'+name+'-view.json',JSON.stringify(view,null,2));
 }
 try{
  const start=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+(process.env.VIEW_ONLY?'-upper-crossing-save.json':'-dye-entry-save.json'),'utf8'));assert.equal(start.scene,'dyeYard');assert.equal(start.owned.length,4);assert.equal(start.purse.gold,2);assert.ok(!start.purse.wrap);
  await p.goto(base+'worldtree.html?v=wetland79');await ready();await p.evaluate(({key,start})=>localStorage.setItem(key,JSON.stringify(start)),{key,start});await p.reload();await ready();
  if(process.env.VIEW_ONLY){
   await upperView('upper-framed');if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){await p.setViewportSize({width,height});await upperView('upper-'+width+'x'+height);}
   assert.deepEqual(errors,[]);console.log(mode+' actual earned northern landing/chest body bounds and viewport/control clearance passed');continue;
  }
  await go(8,7);await direction('up',true);await act('inspect');assert.equal((await raw()).drying.to,15);await snap('moving-cover');
  await go(8,5);await wear('bow');await direction('right');await act('use');await p.waitForTimeout(400);assert.deepEqual((await raw()).p,{x:13,y:5});await upperView('upper-crossing');
  await act('use');await p.waitForTimeout(400);assert.deepEqual((await raw()).p,{x:17,y:5});
  await direction('up',true);assert.match(await p.locator('#inspect').innerText(),/동전함/);await act('inspect');assert.equal((await raw()).purse.gold,6);await snap('north-cache');
  await p.reload();await ready();await act('inspect');assert.equal((await raw()).purse.gold,6);assert.ok((await raw()).purse.caches.includes('dye-ledge'));
  await go(12,11);await snap('lower-patrol');
  for(let n=0;n<100;n++){
   const saved=await raw();if(saved.cleared.includes('dye-forager'))break;
   const target=(await p.evaluate(()=>window.wetlandView.foes)).find(f=>f.row>=16&&f.row<20&&f.pose!==11);if(!target){await p.waitForTimeout(100);continue;}
   const dx=target.x-saved.p.x,dy=target.y-saved.p.y,d=Math.hypot(dx,dy),face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
   if(d<1.4){
    if(saved.face!==face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(65);}
    await act('attack');attacks++;await p.waitForTimeout(420);
   }else{
    const s=game(saved),paths=Object.values(dirs).map(([mx,my])=>({x:Math.round(target.x)-mx,y:Math.round(target.y)-my})).filter(at=>!blocked(s,at)).map(at=>route(s,at.x,at.y)).filter(path=>path?.length).sort((a,b)=>a.length-b.length);
    if(paths[0])await direction(paths[0][0]);else await p.waitForTimeout(150);
   }
  }
  let saved=await raw();assert.ok(saved.cleared.includes('dye-forager'));assert.ok(attacks>0);const footPickup=saved.purse.paid.includes('dye-forager'),at=saved.purse.drops.find(([id])=>id==='dye-forager')?.[1];if(at)await go(at.x,at.y);
  assert.equal((await raw()).purse.gold,8);assert.ok((await raw()).purse.paid.includes('dye-forager'));await snap('staff-payoff');
  await p.reload();await ready();assert.equal((await raw()).purse.gold,8);assert.equal((await p.evaluate(()=>window.wetlandView.foes)).length,0);
  await exit('loomhouse');await go(10,9);await act('inspect');assert.ok((await raw()).thread);
  for(const [x,y] of [[10,7],[12,7],[12,10],[14,10],[14,7],[16,7],[17,8]])await go(x,y);
  assert.ok((await raw()).veil.hemmed);await go(18,8);await direction('right',true);await act('inspect');assert.equal((await raw()).owned.length,5);
  await exit('dyeYard');await exit('watchmere');await go(9,10);await act('use');assert.ok((await raw()).worn);await go(12,10);await p.waitForTimeout(600);
  await go(13,12);await go(17,12);await snap('shrouded-patrol');assert.ok(!(await raw()).cleared.includes('watch-wick'));assert.ok((await raw()).worn);
  await go(17,10);await go(18,9);await p.waitForTimeout(600);await go(21,8);await p.waitForTimeout(600);await go(21,6);await direction('up',true);await act('inspect');assert.ok((await raw()).veil.latch);
  await exit('hedgepath');await exit('hub');await exit('bakery');await go(8,6);await direction('up',true);await act('inspect');assert.equal((await raw()).hp,6);
  await go(14,9);await direction('up',true);await act('inspect');await p.locator('#pantry').waitFor();await activate(p.locator('#pantry [data-buy=wrap]'));assert.equal((await raw()).purse.gold,0);assert.ok((await raw()).purse.wrap);await activate(p.locator('#pantry [data-close]'));
  await snap('earned-wrap');await p.reload();await ready();saved=await raw();assert.ok(saved.purse.wrap);assert.equal(saved.owned.length,5);assert.equal(saved.purse.gold,0);assert.ok(!saved.cleared.includes('watch-wick'));
  await exit('hub');saved=await raw();await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(saved,null,2));await writeFile(out+'/'+mode+'-observations.json',JSON.stringify({spotted,attacks,footPickup,stats:await p.evaluate(()=>window.wetlandStats)},null,2));assert.deepEqual(errors,[]);
  console.log(mode+' earned four-treasure arrival → actual moving cover/bow upper route → cache/reload/no duplicate → real staff bear/drop/reload → sewn shroud → living patrol bypass → normal exit → actual8gold wrap purchase/reload passed; eye recoveries '+spotted);
 }catch(e){await snap('failure');console.error(errors,await raw());throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
