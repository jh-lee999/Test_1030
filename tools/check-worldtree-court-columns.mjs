import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Paired source-aware routes, one whole earned checkpoint per isolated context,
// native controls thereafter. The observer forwards the original source cell.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Supply the whole actually earned audience-hall save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'throneHall');assert.deepEqual(earned.p,{x:18,y:7});assert.equal(earned.owned.length,6);
const base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1';
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-court159/native';await mkdir(out,{recursive:true});
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]};
const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const stops=[
 {id:'hall-east-behind',room:'throneHall',at:[18,7],column:[18,8],behind:true,bump:'down'},
 {id:'hall-east-front',room:'throneHall',at:[18,9],column:[18,8],behind:false,bump:'up'},
 {id:'hall-east-side',room:'throneHall',at:[20,7],column:[18,8],behind:false},
 {id:'hall-southeast',room:'throneHall',at:[17,10],column:[17,11],behind:true,bump:'down'},
 {id:'hall-southwest',room:'throneHall',at:[7,10],column:[7,11],behind:true,bump:'down'},
 // The tea table occupies (6,7). Walk the real free front of this column;
 // never seed Butter into its furniture to manufacture a rear screenshot.
 {id:'hall-west-front',room:'throneHall',at:[6,9],column:[6,8],behind:false,bump:'up'},
 {id:'porch-west',room:'sunPorch',at:[5,9],column:[5,10],behind:true,bump:'down'},
 {id:'porch-east',room:'sunPorch',at:[18,6],column:[18,7],behind:true,bump:'down'},
 {id:'garden-east',room:'palaceGarden',at:[18,5],column:[18,6],behind:true,bump:'down'},
 {id:'garden-west',room:'palaceGarden',at:[5,5],column:[5,6],behind:true,bump:'down'},
 {id:'nave-southeast',room:'nave',at:[18,10],column:[18,11],behind:true,bump:'down'},
 {id:'nave-southeast-far',room:'nave',at:[18,8],column:[18,11],behind:false},
 {id:'nave-southwest',room:'nave',at:[6,10],column:[6,11],behind:true,bump:'down'},
 {id:'nave-northwest',room:'nave',at:[6,5],column:[6,6],behind:true,bump:'down'},
 {id:'nave-northeast',room:'nave',at:[18,5],column:[18,6],behind:true,bump:'down'},
 {id:'return-hall-east',room:'throneHall',at:[18,7],column:[18,8],behind:true}
];
const routes={throneHall:{sunPorch:'sunPorch',palaceGarden:'palaceGarden'},sunPorch:{palaceGarden:'throneHall'},palaceGarden:{nave:'hub',throneHall:'throneHall'},hub:{nave:'nave',throneHall:'palaceGarden'},nave:{throneHall:'hub'}};
function observe(){
 window.courtColumns={active:null,last:{},motion:[]};
 const draw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
  const r=window.courtColumns.active;if(r&&source instanceof HTMLImageElement)r.draws.push({source:new URL(source.src).pathname,args,alpha:this.globalAlpha});
  return draw.call(this,source,...args);
 };
}
const wrapper=`
export function courtProp(...args){
 const [c,s,art,o,x,y]=args,p=args[7]??s.p;
 const record=c.canvas.id==='field'&&o.kind==='courtColumn'?{scene:s.scene,column:{x:o.x,y:o.y},p:{...p},x,y,initialAlpha:c.globalAlpha,draws:[]}:null;
 const previous=window.courtColumns.active;window.courtColumns.active=record;
 try{return observedCourtProp.apply(this,args);}finally{
  window.courtColumns.active=previous;
  if(record&&!document.getElementById('book')?.open){record.finalAlpha=c.globalAlpha;window.courtColumns.last[o.x+','+o.y]=record;
   if(window.courtColumns.motion.length<2500)window.courtColumns.motion.push({p:record.p,column:record.column,alpha:record.draws[0]?.alpha});}
 }
}
`;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(',')){
 const [width,height]=modes[mode],touch=mode!=='keys',c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('earned-court159')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('earned-court159','yes');}},{key,earned});await c.addInitScript(observe);
 await c.route('**/worldtree-court-art.js*',async route=>{const response=await route.fetch(),src=await response.text();assert.ok(src.includes('export function courtProp('));await route.fulfill({response,body:src.replace('export function courtProp(','function observedCourtProp(')+wrapper});});
 const p=await c.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=el=>touch?el.tap():el.click();
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function step(face,bump=false){
  const a=await raw(),[dx,dy]=directions[face],door=SCENES[a.scene].exits.find(d=>d.x===a.p.x+dx&&d.y===a.p.y+dy&&d.face===face);
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(230);await ready();const b=await raw();
  const expected=bump?[a.scene,a.p]:door?[door.to,door.arrive]:[a.scene,{x:a.p.x+dx,y:a.p.y+dy}];assert.deepEqual([b.scene,b.p],expected,'native '+face+' from '+JSON.stringify([a.scene,a.p]));
 }
 async function go(at){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [point,path] of q){if(point.x===at[0]&&point.y===at[1]){route=path;break;}for(const [face,[dx,dy]]of Object.entries(directions)){
   const next={x:point.x+dx,y:point.y+dy},id=next.x+','+next.y;if(seen.has(id)||blocked(s,next)||map.exits.some(d=>d.x===next.x&&d.y===next.y))continue;seen.add(id);q.push([next,[...path,face]]);
  }}assert.ok(route,'real free floor '+s.scene+' '+at);for(const face of route)await step(face);
 }
 async function room(to){
  for(let n=0;n<6&&(await raw()).scene!==to;n++){
   const s=await raw(),next=routes[s.scene]?.[to];assert.ok(next,'known room connection '+s.scene+' -> '+to);const door=SCENES[s.scene].exits.find(d=>d.to===next),[dx,dy]=directions[door.face];
   await go([door.x-dx,door.y-dy]);await step(door.face);assert.equal((await raw()).scene,next);
  }assert.equal((await raw()).scene,to);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'shuttle158':'court159'));await ready();assert.deepEqual(await raw(),earned);
  for(const stop of stops){
   await resume();await p.evaluate(()=>{courtColumns.last={};courtColumns.motion=[];});await room(stop.room);await go(stop.at);if(stop.bump)await step(stop.bump,true);await p.waitForTimeout(100);
   const paint=await p.evaluate(()=>({last:courtColumns.last,motion:courtColumns.motion})),column=paint.last[stop.column.join(',')];assert.ok(column,stop.id+' original column actually painted');assert.equal(column.draws.length,1);
   assert.deepEqual(column.draws[0].args.slice(0,4),[256,128,128,128]);
   for(const r of Object.values(paint.last))assert.equal(r.initialAlpha,r.finalAlpha,'drawing restores Canvas alpha');
   if(before||!stop.behind)assert.equal(column.draws[0].alpha,1,stop.id+' original front/side/far opacity');else assert.ok(column.draws[0].alpha<.6,stop.id+' original source fades behind Butter');
   const save=await raw();assert.equal(save.hp,earned.hp);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.owned,earned.owned);
   await activate(p.locator('#journal'));await p.locator('#book').waitFor();assert.deepEqual(await raw(),save);
   await p.screenshot({path:out+'/'+mode+'-'+stop.id+'.png'});await writeFile(out+'/'+mode+'-'+stop.id+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
   stages.push({id:stop.id,save,paint});await writeFile(out+'/'+mode+'.json',JSON.stringify({before,earned,stages,errors},null,2));
  }
  const final=await raw();await resume();await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  console.log(mode+': all 12 original columns reached across 4 rooms; front/side/far, real blocked contact, original cell, whole reload; errors 0');
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),stages,errors},null,2));throw error;}
 finally{await writeFile(out+'/'+mode+'.json',JSON.stringify({before,earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();}
