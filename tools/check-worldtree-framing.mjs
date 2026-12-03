import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Earned saves and known room geometry drive normal inputs. Canvas observations
// verify the rendered composition; this is not blind visual play or a fun test.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-framing74/browser';
const checkpoints=process.env.CHECKPOINT_DIR,key='butter.elias-treasures.v1';
assert.ok(checkpoints,'Pass earned check-worldtree-marsh.mjs screenshots/saves as CHECKPOINT_DIR');
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of ['keys','touch','reduced']){
 const phone=mode!=='keys',tag=phone?'touch':'keys';
 const ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,ellipse=proto.ellipse,stroke=proto.stroke,begin=proto.beginPath,paths=new WeakMap();
  const projected=(c,x,y)=>{const m=c.getTransform(),d=c.canvas.width/c.canvas.clientWidth;return {x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d};};
  proto.drawImage=function(source,...a){
   if(this.canvas.id==='field'){
    if(source instanceof HTMLCanvasElement&&source.width===800&&source.height===544&&a.length===2){
     const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
     window.__view={tile:m.a*32/d,x:m.e/d,y:m.f/d,cw:this.canvas.clientWidth,ch:this.canvas.clientHeight,eyes:[],people:[],needles:[]};
    }else if(window.__view&&source instanceof HTMLImageElement&&a.length===8){
     const box={a:projected(this,a[4],a[5]),b:projected(this,a[4]+a[6],a[5]+a[7])};
     if(/journey-marshbanks/.test(source.src)&&a[0]===288&&a[1]===0)window.__view.eyes.push(box);
     if(/journey-npcs/.test(source.src))window.__view.people.push({row:Math.floor(a[1]/64),...box});
    }
   }return draw.call(this,source,...a);
  };
  proto.beginPath=function(...a){paths.delete(this);return begin.apply(this,a);};
  proto.ellipse=function(...a){paths.set(this,a);return ellipse.apply(this,a);};
  proto.stroke=function(...a){
   const arc=paths.get(this);
   if(this.canvas.id==='field'&&window.__view&&arc?.[2]===5&&arc[3]===9&&arc[4]===-.15&&['#f1cc8b','#c2aa89','#a3b29c'].includes(this.strokeStyle))
    window.__view.needles.push({worldX:arc[0]/32,worldY:arc[1]/32,...projected(this,arc[0],arc[1])});
   return stroke.apply(this,a);
  };
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const snap=async name=>{await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});};
 async function load(name){
  const earned=JSON.parse(await readFile(checkpoints+'/'+tag+'-'+name+'-save.json','utf8'));
  await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();await p.waitForTimeout(650);
  return earned;
 }
 async function direction(face){
  const old=await raw(),[dx,dy]=dirs[face];
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(190);assert.deepEqual((await raw()).p,{x:old.p.x+dx,y:old.p.y+dy});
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
  assert.ok(route);for(const face of route)await direction(face);
 }
 async function observe(name,points=[],people=[],settle=650){
  if(settle)await p.waitForTimeout(settle);
  const view=await p.evaluate(()=>({ ...window.__view,w:innerWidth,h:innerHeight,controls:['.hud','.start','.pad','.thumb'].map(sel=>{
   const r=document.querySelector(sel).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};
  }),transparent:(()=>{const c=document.getElementById('field'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<a.length;i+=4)if(a[i]!==255)return true;return false;})()}));
  const visible=(at,label)=>{
   assert.ok(at.x>=-1&&at.x<=view.w+1&&at.y>=-1&&at.y<=view.h+1,name+' '+label+' inside field '+JSON.stringify(at));
   assert.ok(!view.controls.some(r=>r.width&&r.height&&at.x>r.left+1&&at.x<r.right-1&&at.y>r.top+1&&at.y<r.bottom-1),name+' '+label+' clear of controls '+JSON.stringify(at));
  };
  for(const [x,y] of points)visible({x:x*view.tile+view.x,y:y*view.tile+view.y},'landmark '+x+','+y);
  for(const row of people){const actor=view.people.find(o=>o.row>=row&&o.row<row+3);assert.ok(actor,name+' actual NPC rendered');visible(actor.a,'NPC upper corner');visible(actor.b,'NPC lower corner');}
  assert.equal(view.transparent,false,'no stale or transparent pixels beyond the fixed map');
  await snap(name);await writeFile(out+'/'+mode+'-'+name+'.json',JSON.stringify({view,save:await raw()},null,2));return view;
 }
 try{
  await p.goto(base+'worldtree.html?v=provisions75');await ready();
  const arrival=await load('watch-entry');assert.equal(arrival.scene,'watchmere');
  await observe('western-fork',[[10.5,6.7],[10.5,10.8],[5.5,13.4],[8.5,12.85],[3.5,8.6],[3.5,9.9]]);
  await go(7,9);await observe('first-eye',[[10.5,6.7],[12.5,5.4],[12.5,8.1],[7.5,12.2],[7.5,8.6],[7.5,9.9]]);
  if(mode==='touch')for(const [w,h] of [[785,412],[568,320],[360,740],[430,932],[412,785]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(([w,h])=>window.__view?.cw===w&&window.__view?.ch===h,[w,h]);
   await observe(w+'x'+h,[[10.5,6.7],[12.5,5.4],[12.5,8.1],[7.5,12.2],[6.8,8.6],[8.2,8.6],[7.5,9.9]],[],0);
  }
  const entry=await load('three-ghosts');assert.equal(entry.scene,'loomhouse');
  await observe('shuttle-and-first-eye',[[10.5,9.5],[12,7.5],[5.5,11.6],[5.5,12.9]],[15]);
  await go(10,9);if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');assert.ok((await raw()).thread);
  let view=await observe('thread-taken',[[12,7.5],[14,10.5]]);assert.equal(view.needles.length,3);
  await go(10,7);await direction('right');await direction('right');assert.equal((await raw()).veil.stitches,1);
  await observe('next-two-eyes',[[14,10.5],[16,7.5],[12.5,6.6],[12.5,7.9]]);
  const stitched=await raw();await p.reload();await ready();assert.equal((await raw()).veil.stitches,stitched.veil.stitches);assert.deepEqual((await raw()).thread,stitched.thread);
  await observe('stitched-reload',[[14,10.5],[16,7.5]]);
  await load('hemmed');await observe('repaired-shroud',[[17.5,8.5]],[21]);
  if(mode==='touch'){
   await p.setViewportSize({width:568,height:320});await load('first-seam');await observe('short-landscape-loom',[[14,10.5],[16,7.5],[11.8,6.6],[13.2,6.6],[12.5,7.9]]);
  }
  assert.deepEqual(errors,[]);console.log(mode+' earned marsh/loom saves, actual painted landmarks and needles, native first seam/reload, control clearance and complete backdrop passed');
 }catch(e){await snap('failure');console.error(errors,await raw());throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
