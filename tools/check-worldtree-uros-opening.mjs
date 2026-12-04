import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Source-aware native routes from two whole earned saves. Canvas/DOM/storage
// observations never alter a live actor, battle clock, health or progress.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE&&process.env.HALF_CHECKPOINT_FILE,'Pass whole earned entrance and mid-fight saves');
const inputs={open:JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),stun:JSON.parse(await readFile(process.env.HALF_CHECKPOINT_FILE,'utf8'))};
for(const [kind,s]of Object.entries(inputs)){assert.equal(s.scene,'heartwell');assert.equal(s.owned.length,6);assert.equal(s.battleHp,kind==='open'?8:3);}
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-opening116/native',before=!!process.env.BEFORE;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(','))for(const [kind,earned]of Object.entries(inputs)){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('opening-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('opening-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillRect;window.openingView={hero:null,frames:[],frame:null};
  function finish(){const s=window.openingView,f=s.frame;if(!f)return;
   f.boss=document.getElementById('bossStatus').getAttribute('aria-valuetext');f.hp=JSON.parse(localStorage.getItem('butter.elias-treasures.v1'))?.battleHp;f.paused=document.getElementById('book').open;
   f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus,#fieldNotice,#speech')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};});s.frames.push(f);if(s.frames.length>12000)s.frames.shift();
  }
  proto.drawImage=function(src,...a){const s=window.openingView;
   if(this.canvas.id==='field'&&src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){finish();s.frame={at:performance.now(),lights:[],poses:[],w:innerWidth,h:innerHeight};}
   if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&a.length===8){
    if(src.src.includes('butter-plush-64'))s.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
    if(src.src.includes('journey-uros.webp')&&a[1]!==384)s.frame?.poses.push(a.slice(0,4));
   }return draw.call(this,src,...a);
  };
  proto.fillRect=function(x,y,w,h){if(this.canvas.id==='field'&&this.fillStyle==='#fff3bc'&&w===3&&h===3&&window.openingView.frame){
   const m=this.getTransform(),box=this.canvas.getBoundingClientRect(),d=this.canvas.width/box.width;
   const points=[[x-6,y-6],[x+9,y+9]].map(([u,v])=>({x:box.left+(m.a*u+m.c*v+m.e)/d,y:box.top+(m.b*u+m.d*v+m.f)/d}));
   window.openingView.frame.lights.push({left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y)),alpha:this.globalAlpha});
  }return fill.call(this,x,y,w,h);};
 },{key,earned});
 let observed=[];
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click(),stem=out+'/'+mode+'-'+kind;
 const phase=pattern=>p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:15000});
 async function snap(name){await writeFile(stem+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:stem+'-'+name+'.png'});}
 async function step(face){const old=await raw(),[dx,dy]=dirs[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.openingView.hero;return s.p.x===x&&s.p.y===y&&h&&Math.hypot(h.x-x,h.y-y)<.13;},{key,x:old.p.x+dx,y:old.p.y+dy},{timeout:4000});await p.waitForTimeout(35);
 }
 async function go(x,y){const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES[s.scene].exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}
  assert.ok(path);for(const f of path)await step(f);
 }
 async function action(which){if(touch)await activate(p.locator({attack:'#thumbAttack',use:'#thumbUse'}[which]));else await p.keyboard.press(which==='attack'?'KeyZ':'KeyX');}
 async function pause(){await activate(p.locator('#journal'));assert.ok(await p.locator('#book').isVisible());}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'clinic115':'opening116'));await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  if(kind==='open'){
   await go(12,10);await phase('금빛 탄환 조준');await p.waitForTimeout(600);await go(10,10);await go(12,8);await go(12,7);assert.equal((await raw()).face,'up');
   await phase('시위를 내린 순간');await p.waitForTimeout(60);await snap('ready');await pause();
   const frames=await p.evaluate(()=>window.openingView.frames);assert.equal(frames.some(f=>/시위를 내린 순간/.test(f.boss)&&f.lights.length),!before);
   const frozen=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(160);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frozen);
   await activate(p.locator('#closeBook'));await action('attack');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).battleHp===6,key,{timeout:2000});
   await p.waitForTimeout(150);await snap('spent');await pause();
   const spent=await p.evaluate(()=>window.openingView.frames.filter(f=>f.hp===6));assert.ok(spent.length>2);assert.ok(spent.slice(2).every(f=>!f.lights.length),'the actual hit ends the ready cue');
  }else{
   await go(12,7);await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic=crown]'));await action('use');
   if(touch)await p.locator('[data-face=up]').tap();else await p.keyboard.press('ArrowUp');
   assert.equal((await raw()).face,'up');assert.deepEqual((await raw()).p,{x:12,y:7});
   await phase('시위가 풀린 순간');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).battleHp===2,key,{timeout:2000});
   if(before)await p.waitForTimeout(550);else await p.waitForFunction(()=>window.openingView.frames.some(f=>f.hp===2&&f.lights.length),{},{timeout:1500});
   await snap('ready');await action('use');await action('attack');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).root.defeated,key,{timeout:2000});await p.waitForTimeout(1500);await snap('defeated');await pause();
   const frames=await p.evaluate(()=>window.openingView.frames),stun=frames.filter(f=>f.hp===2&&/시위가 풀린 순간/.test(f.boss)),lit=stun.filter(f=>f.lights.length);
   assert.ok(stun.length>8);assert.equal(lit.length>0,!before);if(!before)assert.ok(lit[0].at-stun[0].at>=300,'the reflected hit protection precedes its actual new opening');
  }
  const completed=await raw();assert.equal(completed.hp,earned.hp);assert.deepEqual(completed.purse,earned.purse);assert.deepEqual(completed.relief,earned.relief);observed=await p.evaluate(()=>window.openingView.frames);await p.reload();await ready();assert.deepEqual(await raw(),completed);await pause();
  const frames=await p.evaluate(()=>window.openingView.frames);await writeFile(stem+'-reload-frames.json',JSON.stringify(frames));assert.deepEqual(errors,[]);await writeFile(stem+'-completed.json',JSON.stringify(completed,null,2));console.log(mode+' '+kind+': '+(before?'missing counter cue reproduced':'actual counter readiness/spent-or-immune cue')+' → native staff hit → same supplies/pause/whole reload');
 }catch(e){await snap('failure');throw e;}finally{
  const frames=[...observed,...await p.evaluate(()=>window.openingView.frames)],overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,issues=[];
  for(const f of frames)for(const r of f.lights)if(r.left<0||r.top<0||r.right>f.w||r.bottom>f.h||f.controls.some(c=>overlap(r,c)))issues.push({at:f.at,r,phase:f.boss});
  await writeFile(stem+'-frames.json',JSON.stringify(frames));await writeFile(stem+'-view.json',JSON.stringify({frames:frames.length,lightFrames:frames.filter(f=>f.lights.length).length,issues,errors},null,2));await ctx.close();assert.deepEqual(issues,[],'the actual opening glint clears the viewport and real controls/notices');
 }
}}finally{await browser.close();}
