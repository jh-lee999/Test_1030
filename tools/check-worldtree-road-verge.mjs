import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// One whole save earned during the actual prologue/first field review. Native
// inputs and read-only source-foot traces; no position, clock or progress edits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned south-wall save blocked on the upper road verge');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'southwall');assert.deepEqual(earned.p,{x:21,y:11});assert.equal(earned.face,'right');assert.deepEqual(earned.owned,['staff']);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-verge119/native',before=!!process.env.BEFORE,key='butter.elias-treasures.v1';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('verge-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('verge-seeded','yes');}
  window.roadTrace={armed:false,feet:[]};const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(src,...a){
   if(this.canvas.id==='field'&&window.roadTrace.armed&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8){
    const s=JSON.parse(localStorage.getItem('butter.elias-treasures.v1'));
    window.roadTrace.feet.push({scene:s.scene,x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32});
   }return draw.call(this,src,...a);
  };
 },{earned,key});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function direction(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(210);await ready();}
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'shade118':'verge119'));await ready();assert.deepEqual(await raw(),earned);await snap('approach');
  await activate(p.locator('#journal'));const field=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(180);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field);assert.deepEqual(await raw(),earned);await activate(p.locator('#closeBook'));
  await p.evaluate(()=>{window.roadTrace.armed=true;});await direction('right');
  if(before){assert.deepEqual(await raw(),earned,'the painted open verge really stops forward travel');await snap('blocked');await direction('down');await direction('right');}
  const arrived=await raw();assert.equal(arrived.scene,'freightCut');assert.deepEqual(arrived.p,{x:3,y:9});await snap('arrival');
  assert.equal(arrived.hp,earned.hp);assert.deepEqual(arrived.purse,earned.purse);assert.deepEqual(arrived.owned,earned.owned);assert.ok(arrived.trails.steps.includes('freightCut~southwall'));
  const feet=await p.evaluate(()=>{window.roadTrace.armed=false;return window.roadTrace.feet;}),edge=feet.filter(f=>f.scene==='southwall');
  await writeFile(out+'/'+mode+'-feet.json',JSON.stringify(feet,null,2));
  // The original gait lifts the painted body by a few pixels. A whole lane's
  // diagonal snap is a different motion; its exact model path is unit-tested.
  if(!before){assert.ok(edge.some(f=>f.x>21&&f.x<=21.5),'observe the real half-step along the edge');for(const f of edge)assert.ok(Math.abs(f.y-11)<.13,'the field exit never snaps sideways to the central lane');}
  await p.reload();await ready();assert.deepEqual(await raw(),arrived);assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-completed.json',JSON.stringify(arrived,null,2));
  console.log(mode+': '+(before?'old invisible stop → move down to find the one tile':'direct outward verge step')+' → actual field arrival, unchanged belongings, pause and whole reload');
 }catch(e){await snap('failure');throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
