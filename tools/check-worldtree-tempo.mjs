import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
// Seeded encounter fixtures, not a fresh/blind playthrough. The controller
// observes only real Canvas marks/poses and uses normal keyboard/touch inputs.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-tempo72/encounters',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [tag,phone,quiet] of [['keys',false,false],['touch',true,false],['quiet',false,true]]){
 const ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true,reducedMotion:quiet?'reduce':'no-preference'});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.__counterMark=null;window.__counterSamples=[];window.__combatInputs=[];window.__casterDraws=[];const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap();
  addEventListener('pointerdown',e=>{if(e.target.closest?.('#thumbAttack'))window.__combatInputs.push({type:'touch',at:performance.now()});},true);
  addEventListener('keydown',e=>{if(e.code==='KeyZ'&&!e.repeat)window.__combatInputs.push({type:'key',at:performance.now()});},true);
  for(const method of ['beginPath','moveTo','lineTo']){
   const original=proto[method];proto[method]=function(...args){
    if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(args);}
    return original.apply(this,args);
   };
  }
  const fill=proto.fill;proto.fill=function(...args){
   const points=paths.get(this);
   if(this.canvas.id==='field'&&this.fillStyle==='#ffefb4'&&points?.length===8){
    const [x,y]=points[0],m=this.getTransform();
    window.__counterMark={x,y:y+6,t:performance.now(),screenX:m.a*x+m.c*(y+6)+m.e,screenY:m.b*x+m.d*(y+6)+m.f};
    if(window.__counterSamples.length<600)window.__counterSamples.push(window.__counterMark);
   }
   return fill.apply(this,args);
  };
  const draw=proto.drawImage;proto.drawImage=function(source,...args){
   if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&/journey-mountain-foes/.test(source.src)&&args.length===8&&args[1]<source.naturalWidth/12*4){
    const records=window.__casterDraws;if(records.length<1800)records.push({x:(args[4]+args[6]/2)/32-.5,y:(args[5]+args[7]*67/80)/32-.88,frame:Math.round(args[0]/(source.naturalWidth/12))});
   }
   return draw.call(this,source,...args);
  };
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const snap=name=>p.screenshot({path:out+'/'+tag+'-'+name+'.png'});
 async function fixture(scene,at,face){
  await p.evaluate(({key,scene,at,face})=>localStorage.setItem(key,JSON.stringify({v:1,scene,p:at,face,owned:['staff','bow']})),{key,scene,at,face});
  await p.reload();await ready();
 }
 async function tap(which){if(phone)await p.locator(which==='shot'?'#thumbRanged':'#thumbAttack').tap();else await p.keyboard.press(which==='shot'?'Space':'KeyZ');}
 async function heldAttack(time){
  if(phone){
   const box=await p.locator('#thumbAttack').boundingBox(),cdp=await ctx.newCDPSession(p);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
   await p.waitForTimeout(time);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  }else{await p.keyboard.down('KeyZ');await p.waitForTimeout(time);await p.keyboard.up('KeyZ');}
 }
 try{
  await p.goto(base+'worldtree.html?v=provisions75');await ready();
  await fixture('southwall',{x:6,y:10},'right');await p.waitForTimeout(840);await tap('staff');await p.waitForTimeout(1700);
  assert.ok(Number(await p.locator('#hp').getAttribute('aria-valuenow'))<5,'an early single hit does not cancel the committed rush');
  assert.ok(!(await raw()).cleared.includes('orchard-run'));assert.equal((await raw()).trails.orchardSpan,false);await snap('early-contact');
  await fixture('southwall',{x:6,y:10},'right');
  await p.waitForFunction(()=>{const m=window.__counterMark;return m?.x===230&&m.y===325&&performance.now()-m.t<100;},null,{timeout:10000});
  const mark=await p.evaluate(()=>window.__counterMark);assert.ok(mark.screenX>0&&mark.screenX<p.viewportSize().width&&mark.screenY>0&&mark.screenY<p.viewportSize().height);
  await tap('staff');await p.waitForTimeout(750);
  await writeFile(out+'/'+tag+'-counter-inputs.json',JSON.stringify(await p.evaluate(()=>({marks:window.__counterSamples,inputs:window.__combatInputs}))));
  assert.ok((await raw()).trails.orchardSpan);assert.ok((await raw()).cleared.includes('orchard-run'));await snap('timed-counter');
  await writeFile(out+'/'+tag+'-counter-mark.json',JSON.stringify(mark));
  await fixture('highpass',{x:11,y:8},'left');await heldAttack(7000);
  assert.ok(!(await raw()).cleared.includes('crag-bead'));const behind=await p.evaluate(()=>window.__casterDraws);
  assert.ok(behind.length>20&&behind.every(p=>Math.hypot(p.x-11,p.y-8)>=2.2),'the actual caster stays behind the front contact');await snap('support-distance');
  await fixture('highpass',{x:9,y:11},'up');await tap('shot');await p.waitForTimeout(3000);
  const trace=await p.evaluate(()=>window.__casterDraws),last=trace.at(-1);
  assert.ok(trace.length>20&&Math.hypot(last.x-9,last.y-11)>=2.2,'an attacked caster visibly backs off through the real map');await snap('caster-retreat');
  await writeFile(out+'/'+tag+'-caster-draws.json',JSON.stringify({behind,retreat:trace}));
  const saved=await raw();await p.reload();await ready();assert.deepEqual((await raw()).cleared,saved.cleared);assert.deepEqual((await raw()).owned,saved.owned);assert.deepEqual(errors,[]);
  console.log(tag+' encounter fixtures: early hit keeps threat, observed press mark lands real counter, support spacing/backoff and existing save passed');
 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
