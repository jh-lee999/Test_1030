import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Earned, closed-stair snapshots from check-worldtree-roots.mjs, normal DOM
// input, and a read-only Canvas observation. No engine/clock/flag injection.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-campaign78/stair',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Pass earned OUTPUT_DIR from check-worldtree-roots.mjs');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of ['keys','touch','reduced']){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.stairTrace=[];const P=CanvasRenderingContext2D.prototype,begin=P.beginPath,move=P.moveTo,line=P.lineTo,stroke=P.stroke;let path=[];
  P.beginPath=function(...a){if(this.canvas.id==='field')path=[];return begin.apply(this,a);};
  P.moveTo=function(x,y){if(this.canvas.id==='field')path.push([x,y]);return move.call(this,x,y);};
  P.lineTo=function(x,y){if(this.canvas.id==='field')path.push([x,y]);return line.call(this,x,y);};
  P.stroke=function(...a){
   if(this.canvas.id==='field'&&this.strokeStyle==='#baa788'&&path.length===2&&path[0][0]===675&&path[1][0]===701){
    window.stairTrace.push({at:performance.now(),y:path[0][1]});if(window.stairTrace.length>240)window.stairTrace.shift();
   }
   return stroke.apply(this,a);
  };
 });
 const activate=loc=>phone?loc.tap():loc.click(),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=async name=>p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
 try{
  const save=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+(phone?'touch':'keys')+'-return-stair-closed-save.json','utf8'));
  assert.equal(save.owned.length,6);assert.equal(save.root.crossed,true);assert.ok(!save.root.retreat);
  await p.goto(base+'worldtree.html?v=retreat78');await ready();await p.evaluate(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key,save});await p.reload();await ready();
  await p.waitForTimeout(200);assert.equal((await p.evaluate(()=>window.stairTrace)).at(-1).y,141);await snap('closed');
  async function move(face,solid=false){
   const before=await raw();if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press({left:'ArrowLeft',down:'ArrowDown',up:'ArrowUp'}[face]);await p.waitForTimeout(190);
   if(solid)assert.deepEqual((await raw()).p,before.p);
  }
  // From the actual upper stair approach, walk around the ring to its south.
  await move('down');await move('down');await move('left');await move('up',true);
  assert.match(await p.locator('#inspect').innerText(),/밧줄로 귀환 계단/);await p.evaluate(()=>{window.stairTrace=[];});
  if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');
  await activate(p.locator('#journal'));await p.locator('#book[open]').waitFor();
  const paused=await p.locator('#field').evaluate(c=>c.toDataURL()),trace=await p.evaluate(()=>window.stairTrace),last=trace.at(-1);
  assert.ok(last&&last.y>106&&last.y<141,'pause during the real moving gate');
  await p.waitForTimeout(450);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),paused);await snap('paused');
  await activate(p.locator('#closeBook'));await p.waitForTimeout(750);await snap('open');
  const observations=await p.evaluate(()=>window.stairTrace);assert.equal(observations.at(-1).y,106);
  assert.ok(new Set(observations.map(o=>Math.round(o.y*10))).size>=5,'multiple actual intermediate gate positions, also in reduced motion');
  const earned=await raw();assert.equal(earned.root.retreat,true);assert.equal(earned.hp,save.hp);assert.deepEqual(earned.purse,save.purse);assert.deepEqual(earned.owned,save.owned);
  await p.reload();await ready();assert.equal((await raw()).root.retreat,true);await p.waitForTimeout(80);assert.equal((await p.evaluate(()=>window.stairTrace)).at(-1).y,106);
  await writeFile(out+'/'+mode+'-trace.json',JSON.stringify(observations,null,2));assert.deepEqual(errors,[]);console.log(mode+' actual closed gate → rope action → physical rising bar → real journal pause/resume → open/reload passed');
 }catch(error){await snap('failure');throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
