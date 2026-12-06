import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'entry');assert.deepEqual(earned.p,{x:16,y:11});
assert.ok(earned.rig.exposed);assert.equal(earned.rig.open,false);assert.deepEqual(earned.owned,['staff']);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [id,width,height,touch]of [['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:id==='quiet'?'reduce':'no-preference'});
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('shutter172-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('shutter172-earned','yes');}
  const w=window.shutterWatch={frames:[],live:null,paint:null,layer:null};
  const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect,line=proto.lineTo;
  proto.lineTo=function(x,y){
   // The two cable strokes precede pulley fittings that also share this X.
   if(w.paint&&w.layer==='winch'&&this.canvas.id==='field'&&x===21.5*32&&w.paint.cableEnds.length<2)w.paint.cableEnds.push(y);
   return line.call(this,x,y);
  };
  proto.fillRect=function(x,y,a,b){
   const f=w.paint;
   if(f&&this.canvas.id==='field'){
    if(w.layer==='backing'&&this.fillStyle==='#8a9789'&&a===26&&b===2)f.fixedBars++;
    if(w.layer==='winch'&&this.fillStyle==='#667079'&&a===24&&b===4)f.movingBars++;
   }
   return fill.call(this,x,y,a,b);
  };
 },{key,earned});
 const p=await ctx.newPage(),errors=[],inputTrace=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  source=source.replace('export function renderer(','function observed_renderer(');
  source+=`\nexport function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){
   const w=window.shutterWatch,f={scene:s.scene,clock:s.clock,p:{...s.p},rig:{...s.rig},pinAt:s.pinAt,fixedBars:0,movingBars:0,cableEnds:[]};
   w.paint=f;const result=draw(s,...rest);w.paint=null;
   if(s.scene==='entry'){
    const canvas=args[0],c=canvas.getContext('2d'),dpr=canvas.width/canvas.clientWidth,px=21.5*32,py=8.5*32;
    const point=(x,y)=>({x:(x/32)*result.tile+result.offsetX,y:(y/32)*result.tile+result.offsetY});
    const a=point(px-20,py-21),b=point(px+21,py+17);f.door={left:a.x,top:a.y,right:b.x,bottom:b.y};
    f.pixelColumn=px+.5;
    // Stay inside the aperture; a sample next to the sill can blend its edge.
    f.pixels=[-10,-7,-4,-1,2].map(y=>{const at=point(px+.5,py+y+.5),x=Math.floor(at.x*dpr),v=Math.floor(at.y*dpr);return x>=0&&v>=0&&x<canvas.width&&v<canvas.height?[...c.getImageData(x,v,1,1).data]:null;});
   }
   w.live=f;if(w.frames.length<2200)w.frames.push(f);return result;
  };}\n`;
  await route.fulfill({response,body:source});
 });
 for(const [file,name,guard,layer]of [
  ['worldtree-foundry-art.js','foundryDoor',"s.scene==='entry'&&door.trace",'backing'],
  ['worldtree-mine-art.js','mineUnderlay',"s.scene==='entry'",'winch']]){
  await p.route('**/'+file+'*',async route=>{
   const response=await route.fetch();let source=await response.text();source=source.replace('export function '+name+'(','function observed_'+name+'(');
   source+=name==='foundryDoor'?`\nexport function foundryDoor(c,s,art,door,locked){const w=window.shutterWatch,old=w.layer;if(${guard})w.layer='${layer}';try{return observed_foundryDoor(c,s,art,door,locked);}finally{w.layer=old;}}\n`:
    `\nexport function mineUnderlay(c,s,art){const w=window.shutterWatch,old=w.layer;if(${guard})w.layer='${layer}';try{return observed_mineUnderlay(c,s,art);}finally{w.layer=old;}}\n`;
   await route.fulfill({response,body:source});
  });
 }
 async function tap(selector){
  await p.locator(selector).tap({timeout:3000});
 }
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function step(face){const a=await raw();if(touch)await tap('[data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(235);await ready();const b=await raw();inputTrace.push({face,before:{scene:a.scene,p:a.p},after:{scene:b.scene,p:b.p}});}
 async function go(x,y,arrival=null){
  for(let n=0;n<30;n++){
   const s=await raw();if(arrival&&s.scene===arrival)return;
   assert.equal(s.scene,'entry','source-aware waypoint remains in the same real room');
   if(s.p.x===x&&s.p.y===y)return;
   await step(s.p.x!==x?s.p.x<x?'right':'left':s.p.y<y?'down':'up');
  }
  throw Error('Normal-input waypoint did not settle');
 }
 async function inspect(){if(touch)await tap('#inspect');else await p.keyboard.press('KeyE');}
 async function menu(open){if(touch)await tap(open?'#journal':'#closeBook');else await p.keyboard.press(open?'Enter':'Escape');await p.locator('#book').waitFor({state:open?'visible':'hidden'});}
 async function capture(name){
  const observed=await p.evaluate(()=>shutterWatch.live),save=await raw();
  await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await p.screenshot({path:out+'/'+id+'-'+name+'.png'});return {name,observed,save};
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'contact171':'shutter172')+'&book=notes');await ready();await p.locator('#book').waitFor();await menu(false);
  await go(16,12);await go(21,12);await go(21,9);
  assert.deepEqual((await raw()).p,{x:21,y:9});await step('up');assert.deepEqual((await raw()).p,{x:21,y:9},'closed real shutter blocks the threshold');
  await menu(true);const closed=await capture('closed');assert.equal(closed.observed.movingBars,5);assert.equal(closed.observed.fixedBars,before?5:0);
  assert.deepEqual(closed.observed.cableEnds,[8.55*32,8.55*32]);
  await menu(false);await go(21,11);await go(18,11);await step('up');
  assert.deepEqual((await raw()).p,{x:18,y:11});assert.match(await p.locator('#inspect').innerText(),/제동핀/);
  await inspect();await p.waitForFunction(()=>shutterWatch.live?.rig.open,null,{timeout:3500});await p.waitForTimeout(70);await menu(true);
  const opened=await capture('opened'),frames=await p.evaluate(()=>shutterWatch.frames);
  assert.equal(opened.observed.movingBars,0);assert.equal(opened.observed.fixedBars,before?5:0);
  assert.deepEqual(opened.observed.cableEnds,[8.55*32-(before?0:24),8.55*32-(before?0:24)]);
  if(!before)assert.deepEqual(opened.observed.pixels,Array.from({length:5},()=>[82,98,95,255]),'actual center pixels contain neither stationary bars nor a hanging cable');
  const falling=frames.filter(f=>f.scene==='entry'&&f.pinAt!==null);
  assert.ok(falling.length>=3);assert.ok(falling.some(f=>f.movingBars>0&&f.movingBars<5),'the original shutter really rises');
  for(const f of falling){
   const rise=before?0:Math.round(Math.min(1,(f.clock-f.pinAt)/.48)*24);
   assert.deepEqual(f.cableEnds,[8.55*32-rise,8.55*32-rise],'both original cable strokes follow the same shutter rise');
  }
  const openingAt=falling[0].pinAt,firstOpen=frames.find(f=>f.pinAt===null&&f.rig.open);
  assert.ok(firstOpen.clock-openingAt>=.48-1e-8&&firstOpen.clock-openingAt<.61,'original .48s clearance is retained');
  await menu(false);await go(21,11);await go(21,8,'cache');
  assert.equal((await raw()).scene,'cache');await menu(true);const entered=await capture('entered');
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),entered.save);
  await menu(false);await step('left');assert.equal((await raw()).scene,'entry');assert.deepEqual((await raw()).p,{x:21,y:9});
  await menu(true);const returned=await capture('returned');assert.equal(returned.observed.movingBars,0);assert.equal(returned.observed.fixedBars,before?5:0);
  assert.deepEqual(returned.observed.cableEnds,opened.observed.cableEnds,'the raised cable stays raised after a normal reload');
  assert.deepEqual(returned.save.owned,earned.owned);assert.deepEqual(returned.save.purse,earned.purse);assert.equal(returned.save.hp,earned.hp);
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),returned.save);
  assert.deepEqual(errors,[]);
  const record={id,before,earnedCheckpoint:process.env.EARNED_SAVE,seededOncePerContext:true,liveGameplayWrites:false,sourceAware:true,inputTrace,closed,opened,entered,returned,falling,openingDelay:firstOpen.clock-openingAt,wholeReloads:2,errors};
  records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': real closed/open/return, moving shutter and two whole reloads passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),inputTrace,save:await raw(),watch:await p.evaluate(()=>shutterWatch),errors},null,2));throw e;}
 finally{await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
