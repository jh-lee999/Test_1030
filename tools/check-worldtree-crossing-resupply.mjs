import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// Restore one whole actually earned island save per isolated context, then
// use ordinary keys/taps and time. Ink observation forwards every Canvas call.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned north-island checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'freightCut');assert.deepEqual(earned.p,{x:15,y:4});assert.deepEqual(earned.owned,['staff','bow']);assert.equal(earned.trails.wicket,true);
assert.ok(earned.cleared.includes('canal-drone')&&earned.purse.paid.includes('canal-drone'),'Use the earned post-combat save; the living drone physically occupies the launch rim');
const before=process.env.BEFORE==='1',base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-crossing161/after';
await mkdir(out,{recursive:true});
function observe(){
 const proto=CanvasRenderingContext2D.prototype,shapes=new WeakMap();window.crossingInk={walk:null,arc:null};
 for(const name of ['beginPath','moveTo','lineTo','quadraticCurveTo','clearRect','stroke']){
  const original=proto[name];proto[name]=function(...args){
   if(this.canvas.id==='localChart'){
    if(name==='clearRect')window.crossingInk={walk:null,arc:null};
    if(name==='beginPath')shapes.set(this,[]);
    if(['moveTo','lineTo','quadraticCurveTo'].includes(name)){const path=shapes.get(this)||[];path.push({kind:name,args});shapes.set(this,path);}
    if(name==='stroke'){
     const path=structuredClone(shapes.get(this)||[]);
     if(this.strokeStyle==='#997248')crossingInk.walk={path,dash:this.getLineDash()};
     if(this.strokeStyle==='#b2853f')crossingInk.arc={path,dash:this.getLineDash()};
    }
   }return original.apply(this,args);
  };
 }
}
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,small,landscape,reduced').split(',')){
 const [width,height]=modes[mode],touch=mode!=='keys',c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[];
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript(observe);
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('crossing161-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('crossing161-earned','yes');}},{key,earned});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=e=>touch?e.tap():e.click();
 async function openMap(){
  if(!await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#journal'));
  await activate(p.locator('[role=tab][aria-controls=notes]'));await activate(p.locator('#supplyMap'));await activate(p.locator('#supplyPlaces [data-supply=cart]'));
 }
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function snap(name,crossing){
  const saved=await raw();await openMap();assert.deepEqual(await raw(),saved,'choosing resupply never changes the whole earned save');
  const view=await p.evaluate(()=>({text:document.getElementById('routeInk').innerText,legend:document.getElementById('localLegend').innerText,ink:structuredClone(crossingInk),overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(view.overflow,false);
  if(crossing&&!before){
   assert.match(view.text,/왼쪽으로 활을 써서 건너자/);assert.match(view.legend,/금색 화살은 활로/);assert.ok(view.ink.arc);
   const curve=view.ink.arc.path.find(p=>p.kind==='quadraticCurveTo');assert.ok(curve);assert.deepEqual(view.ink.arc.dash,[4,2]);
   if(name==='north-island'){
    assert.ok(view.ink.walk);const end=view.ink.walk.path.at(-1).args,start=view.ink.arc.path[0].args;assert.deepEqual(end,start,'walking dots stop exactly where the separate Bow arc starts');
   }else{assert.match(view.text,/여기서 왼쪽/);assert.equal(view.ink.walk,null,'standing on the rim adds no walking line across water');}
  }else if(crossing){assert.match(view.text,/가 본 열린 길로는 아직 이곳과 이어지지 않는다/);assert.equal(view.ink.arc,null);}
  else{assert.doesNotMatch(view.text,/이어지지 않는다|활을 써서/);assert.equal(view.ink.arc,null);assert.ok(view.ink.walk);}
  await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-map.png',Buffer.from(await p.locator('#localChart').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  stages.push({name,save:saved,view});await writeFile(out+'/'+mode+'.json',JSON.stringify({before,mode,earned,stages,errors},null,2));return saved;
 }
 async function step(face,expected){
  await resume();if(touch)await activate(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();assert.deepEqual((await raw()).p,expected);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'feedback160':'crossing161'));await ready();assert.deepEqual(await raw(),earned);await snap('north-island',true);
  await step('down',{x:15,y:5});await step('left',{x:14,y:5});await snap('launch-rim',true);
  await resume();if(touch)await activate(p.locator('#thumbUse'));else await p.keyboard.press('KeyX');
  await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===10&&s.p.y===5;},key,{timeout:3000});await ready();await snap('opposite-bank',false);
  const final=await raw();assert.equal(final.hp,earned.hp);assert.deepEqual(final.owned,earned.owned);assert.deepEqual(final.purse,earned.purse);
  await p.reload();await ready();assert.deepEqual(await raw(),final);await snap('whole-reload',false);assert.deepEqual(errors,[]);
  console.log(mode+': '+(before?'frozen original':'candidate')+' resupply map, native reverse crossing, exact whole reload, unchanged belongings; errors 0');
 }catch(error){
  await p.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),stages,errors},null,2));throw error;
 }finally{await writeFile(out+'/'+mode+'.json',JSON.stringify({before,mode,earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();}
