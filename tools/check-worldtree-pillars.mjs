import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Source-aware route planning on a detached save copy; actual steps, contact
// tests and inspections use native browser input. No live state/clock writes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Supply the whole earned cave-pillar checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'netiCave');assert.deepEqual(earned.p,{x:10,y:10});assert.equal(earned.lanternOn,true);
const base=process.env.BASE||'http://127.0.0.1:4178/',before=!!process.env.BEFORE,out=process.env.OUTPUT_DIR||'/tmp/worldtree-pillars155/native';await mkdir(out,{recursive:true});
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,640,true],landscape:[785,412,true],reduced:[568,320,true]};
const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const stops=[
 {id:'survey-far',at:[10,10],column:[10,12],behind:true},
 {id:'survey-near',at:[10,11],column:[10,12],behind:true,bump:'down',inspect:true},
 {id:'survey-front',at:[10,13],column:[10,12],behind:false,bump:'up'},
 {id:'west',at:[8,6],column:[8,7],behind:true,bump:'down'},
 {id:'east',at:[18,7],column:[18,9],behind:true},
 {id:'north',at:[19,5],column:[19,6],behind:true,bump:'down'},
 {id:'return',at:[10,10],column:[10,12],behind:true}
];
function observe(){
 window.pillarPaint={phase:'load',active:null,last:{},motion:[]};
 for(const name of ['beginPath','closePath','moveTo','lineTo','ellipse','fill','stroke','fillRect']){
  const native=CanvasRenderingContext2D.prototype[name];
  CanvasRenderingContext2D.prototype[name]=function(...args){
   const record=pillarPaint.active;
   if(record){const op={name,args:[...args]};if(['fill','fillRect'].includes(name))op.color=this.fillStyle;if(name==='stroke'){op.color=this.strokeStyle;op.width=this.lineWidth;}if(['fill','fillRect','stroke'].includes(name))op.alpha=this.globalAlpha;record.ops.push(op);}
   return native.apply(this,args);
  };
 }
}
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||Object.keys(modes).join(',')).split(',')){
 const[w,h,touch]=modes[mode],c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('pillars155-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('pillars155-earned','yes');}},{key,earned});await c.addInitScript(observe);
 const p=await c.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-neti-art.js*',async route=>{
  const response=await route.fetch(),original=await response.text();assert.ok(original.includes('export function netiProp('));
  const body=original.replace('export function netiProp(','function observedNetiProp(')+`
export function netiProp(...args){
 const [c,s,art,o,x,y]=args,point=args[8]??s.p,record=c.canvas.id==='field'&&['surveyPillar','ruinPillar'].includes(o.kind)?{kind:o.kind,column:{x:o.x,y:o.y},p:{...point},x,y,initialAlpha:c.globalAlpha,ops:[]}:null;
 const previous=window.pillarPaint.active;window.pillarPaint.active=record;
 try{return observedNetiProp.apply(this,args);}finally{
  window.pillarPaint.active=previous;
  if(record&&!document.getElementById('book')?.open){record.finalAlpha=c.globalAlpha;record.minAlpha=Math.min(...record.ops.filter(o=>o.alpha!==undefined).map(o=>o.alpha));window.pillarPaint.last[o.x+','+o.y]=record;
   if(window.pillarPaint.motion.length<1500)window.pillarPaint.motion.push({p:record.p,column:record.column,alpha:record.minAlpha});}
 }
}
`;
  await route.fulfill({response,body});
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await p.locator('#closeBook')[touch?'tap':'click']();}
 async function step(face,bump=false){
  const old=await raw(),[dx,dy]=directions[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(230);await ready();
  const next=await raw();assert.equal(next.scene,old.scene);assert.deepEqual(next.p,bump?old.p:{x:old.p.x+dx,y:old.p.y+dy},'native '+face+' from '+JSON.stringify(old.p));
 }
 async function go(at){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [point,route] of q){if(point.x===at[0]&&point.y===at[1]){path=route;break;}
   for(const [face,[dx,dy]]of Object.entries(directions)){const n={x:point.x+dx,y:point.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,face]]);}
  }
  assert.ok(path,'reachable '+at);for(const face of path)await step(face);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'winch154':'pillars155'));await ready();assert.deepEqual(await raw(),earned);
  for(const stop of stops){
   await resume();await p.evaluate(id=>{pillarPaint.phase=id;pillarPaint.last={};pillarPaint.motion=[];},stop.id);await go(stop.at);if(stop.bump)await step(stop.bump,true);
   if(stop.inspect){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(160);assert.match(await p.locator('#fieldNotice').innerText(),/네티|발굴|기록/);}
   await p.waitForTimeout(160);const paint=await p.evaluate(()=>({last:pillarPaint.last,motion:pillarPaint.motion})),column=paint.last[stop.column.join(',')];assert.ok(column);
   for(const item of Object.values(paint.last))assert.equal(item.finalAlpha,item.initialAlpha,'restore the actual drawing alpha');
   if(before||!stop.behind)assert.equal(column.minAlpha,1);else assert.ok(column.minAlpha<.6,'protect Butter behind the column');
   if(touch)await p.locator('#journal').tap();else await p.keyboard.press('Enter');await p.locator('#book').waitFor();
   const save=await raw();assert.equal(save.hp,earned.hp);assert.equal(save.purse.gold,earned.purse.gold);assert.deepEqual(save.owned,earned.owned);
   await p.screenshot({path:out+'/'+mode+'-'+stop.id+'.png'});await writeFile(out+'/'+mode+'-'+stop.id+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
   stages.push({id:stop.id,save,paint});
  }
  const final=await raw();await p.reload();await ready();assert.deepEqual(await raw(),final,'ordinary reload keeps the whole actually walked cave');assert.deepEqual(errors,[]);
  results.push({mode,final,errors});console.log(mode+': all four pillars, notes, real collision, front opacity and reload passed');
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});throw error;}
 finally{await writeFile(out+'/'+mode+'.json',JSON.stringify({before,earned,stages,errors},null,2));await c.close();}
}}finally{await b.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
