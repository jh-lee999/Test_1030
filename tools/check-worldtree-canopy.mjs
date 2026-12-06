import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// One whole actually earned checkpoint per isolated context. Only normal
// direction/START/reload inputs afterwards; observations never change play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE&&process.env.OUTPUT_DIR);
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'palaceGarden');assert.deepEqual(earned.p,{x:13,y:5});assert.equal(earned.owned.length,6);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR,before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['reduced',568,320,true]];
const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const stops=[
 {id:'east-rear',at:[13,5],alpha:before?1:.22},
 {id:'middle-rear',at:[11,5],alpha:before?.52:.22},
 {id:'west-rear',at:[9,5],alpha:before?1:undefined,maxAlpha:before?undefined:.6},
 {id:'west-clear',at:[8,5],alpha:1},
 {id:'upper-edge',at:[13,4]},
 {id:'west-raised-bed',at:[8,7],alpha:1,bump:'right'},
 {id:'front-clear',at:[11,9],alpha:1,bump:'up'},
 {id:'east-clear',at:[14,7],alpha:1},
 {id:'east-lower-rear',at:[13,6]},
 {id:'return-east-rear',at:[13,5],alpha:before?1:.22}
];
const wrapper=`
export function courtProp(...args){
 const [c,s,art,o,x,y]=args,p=args[7]??s.p;
 const r=c.canvas.id==='field'&&o.kind==='courtyardTree'?{p:{...p},x,y,initialAlpha:c.globalAlpha,draws:[]}:null;
 const previous=window.canopy.active;window.canopy.active=r;
 try{return observedCourtProp.apply(this,args);}finally{
  window.canopy.active=previous;
  if(r&&!document.getElementById('book')?.open){r.finalAlpha=c.globalAlpha;window.canopy.last=r;
   if(window.canopy.motion.length<5000)window.canopy.motion.push(r);}
 }
}
`;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [name,width,height,touch]of modes){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:name==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[],stages=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('canopy166-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('canopy166-earned','yes');}
 },{key,earned});
 await ctx.addInitScript(()=>{
  window.canopy={active:null,last:null,motion:[]};const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
   if(window.canopy.active&&src instanceof HTMLImageElement)window.canopy.active.draws.push({source:new URL(src.src).pathname,args,alpha:this.globalAlpha});
   return draw.call(this,src,...args);
  };
 });
 await p.route('**/worldtree-court-art.js*',async route=>{
  const response=await route.fetch(),source=await response.text();assert.ok(source.includes('export function courtProp('));
  await route.fulfill({response,body:source.replace('export function courtProp(','function observedCourtProp(')+wrapper});
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=e=>touch?e.tap():e.click();
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open)){await activate(p.locator('#journal'));await p.locator('#book').waitFor();}}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function step(face,bump=false){
  const a=await raw(),[dx,dy]=directions[face];
  if(touch)await activate(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(300);await ready();const b=await raw();assert.equal(b.scene,'palaceGarden');
  assert.deepEqual(b.p,bump?a.p:{x:a.p.x+dx,y:a.p.y+dy},'actual '+face+' from '+JSON.stringify(a.p));
 }
 async function go(at){
  const s=game(await raw()),map=SCENES[s.scene],queue=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [point,route]of queue){if(point.x===at[0]&&point.y===at[1]){path=route;break;}
   for(const [face,[dx,dy]]of Object.entries(directions)){
    const next={x:point.x+dx,y:point.y+dy},id=next.x+','+next.y;
    if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;
    seen.add(id);queue.push([next,[...route,face]]);
   }
  }assert.ok(path,'reachable existing paving '+at);for(const face of path)await step(face);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'quay165':'canopy166'));await ready();assert.deepEqual(await raw(),earned);
  for(const stop of stops){
   await resume();await p.evaluate(()=>{canopy.last=null;canopy.motion=[];});await go(stop.at);if(stop.bump)await step(stop.bump,true);await p.waitForTimeout(100);
   const paint=await p.evaluate(()=>({last:canopy.last,motion:canopy.motion}));assert.ok(paint.last,stop.id+' original tree drawn');
   const d=paint.last.draws;assert.equal(d.length,1);assert.equal(d[0].source,'/assets/worldtree-elias/journey-court.png');assert.deepEqual(d[0].args.slice(0,4),[0,0,128,128]);
   assert.equal(paint.last.initialAlpha,paint.last.finalAlpha,'canvas alpha restored');
   if(stop.alpha!==undefined)assert.ok(Math.abs(d[0].alpha-stop.alpha)<.001,stop.id+' alpha '+d[0].alpha);
   if(stop.maxAlpha!==undefined)assert.ok(d[0].alpha<stop.maxAlpha,stop.id+' still shows Butter at the canopy edge');
   const save=await raw();assert.equal(save.hp,earned.hp);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.owned,earned.owned);
   await pause();assert.deepEqual(await raw(),save);const path=out+'/'+name+'-'+stop.id;
   await writeFile(path+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));await p.screenshot({path:path+'.png'});
   stages.push({id:stop.id,save,paint});
  }
  if(!before)assert.ok(stages.some(s=>s.paint.motion.some(r=>r.draws[0].alpha>.221&&r.draws[0].alpha<.999)),'actual intermediate walking opacity');
  const saved=await raw();await resume();await p.reload();await ready();assert.deepEqual(await raw(),saved);await pause();assert.deepEqual(errors,[]);
  records.push({name,stages,errors,wholeReload:true});console.log(name+': original tree, both rear edges, front/side, real blocked beds, '+(before?'old opacity observed':'walking blend verified')+' and whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+name+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+name+'-failure.json',JSON.stringify({error:String(e),save:await raw(),stages,errors},null,2));throw e;}
 finally{await writeFile(out+'/'+name+'.json',JSON.stringify({before,stages,errors},null,2));await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,checkpoint:process.env.CHECKPOINT_FILE,seededWholeOncePerContext:true,liveSimulationWrites:false,records},null,2));
