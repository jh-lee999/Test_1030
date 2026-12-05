import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Fixed native routes, known room geometry, and read-only original sprite calls.
// Restore each whole earned record once; never import the model or write live progress.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-guests126/native';
const key='butter.elias-treasures.v1',before=!!process.env.BEFORE,version=process.env.VERSION||'guests126';
assert.ok(process.env.CHECKPOINT_FILE&&process.env.CROWN_CHECKPOINT&&process.env.LOOM_CHECKPOINT,'Pass the whole earned court-entry, crown and workshop records');
const load=async file=>JSON.parse(await readFile(file,'utf8'));
const court=await load(process.env.CHECKPOINT_FILE),crown=await load(process.env.CROWN_CHECKPOINT),loom=await load(process.env.LOOM_CHECKPOINT);
assert.equal(court.scene,'palaceGarden');assert.deepEqual(court.p,{x:12,y:13});assert.ok(court.veil.latch);assert.equal(court.owned.length,5);
assert.equal(crown.scene,'throneHall');assert.equal(crown.owned.length,6);
assert.equal(loom.scene,'loomhouse');assert.equal(loom.veil.latch,false);assert.equal(loom.owned.length,5);
await mkdir(out,{recursive:true});
function observe(){
 const draw=CanvasRenderingContext2D.prototype.drawImage;window.guestTrace={stage:'arrival',calls:[]};
 CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('journey-npcs.webp')&&a.length===8){
   const row=a[1]/64,kind=row>=15&&row<24?['maison','sari','veroo'][Math.floor((row-15)/3)]:null;
   if(kind){const m=this.getTransform(),d=this.canvas.width/this.canvas.getBoundingClientRect().width;
    const point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d}),at=point(a[4],a[5]);
    window.guestTrace.calls.push({stage:window.guestTrace.stage,kind,row,face:a[0]/64,...at,w:a[6]*m.a/d,h:a[7]*m.d/d,time:performance.now()});
    if(window.guestTrace.calls.length>4000)window.guestTrace.calls.shift();
   }
  }
  return draw.call(this,source,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const results=[];
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,smalltouch,reducedtouch').split(',')){
 const touch=['touch','smalltouch','reducedtouch'].includes(mode),small=['lowkeys','smalltouch','reducedtouch'].includes(mode);
 const options={viewport:small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reducedtouch'?'reduce':'no-preference'};
 async function session(earned,name){
  const c=await browser.newContext(options),p=await c.newPage(),errors=[],stages=[];
  p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(observe);
  await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('guests126-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('guests126-earned','yes');}},{key,earned});
  const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const click=l=>touch?l.tap():l.click();
  async function snap(label){const state=await raw();await p.screenshot({path:out+'/'+mode+'-'+name+'-'+label+'.png'});stages.push({label,save:state});return state;}
  async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();}
  async function travel(route){for(const d of route)await step({U:'up',R:'right',D:'down',L:'left'}[d]);}
  async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(160);await ready();}
  async function dialogue(kind,pattern,label){
   assert.match(await p.locator('#inspect').innerText(),new RegExp({maison:'메죵',sari:'사리',veroo:'베루'}[kind]));
   const old=await raw();await inspect();assert.match(await p.locator('#speech').innerText(),pattern);assert.deepEqual(await raw(),old,'conversation preserves the whole save');
   const bubble=await p.locator('#speech').boundingBox();assert.ok(bubble&&bubble.x>=-1&&bubble.y>=-1&&bubble.x+bubble.width<=options.viewport.width+1&&bubble.y+bubble.height<=options.viewport.height+1,'the actual bubble stays in the viewport');
   await snap(label);
  }
  try{
   await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned,'initial whole earned save remains exact');
   if(name==='workshop'){
    await p.waitForTimeout(450);await dialogue('veroo',/잘 어울리네/,'neighbours-still-home');
    const calls=await p.evaluate(()=>window.guestTrace.calls);assert.deepEqual([...new Set(calls.map(x=>x.kind))].sort(),['maison','sari','veroo']);
   }else if(name==='gate'){
    assert.equal(earned.scene,'watchmere');assert.deepEqual(earned.p,{x:18,y:10});assert.equal(earned.veil.latch,false);
    await travel('RRRUUUU');await inspect();
    const opened=await raw();assert.deepEqual(opened,{...earned,p:{x:21,y:6},face:'up',checkpoint:{x:20,y:8},veil:{...earned.veil,reached:true,latch:true}});
    await snap('water-gate-opened');await p.reload();await ready();assert.deepEqual(await raw(),opened);
    await travel('LUUU'+'LUU'+'L'.repeat(9)+'U'+'L'.repeat(8)+'DLD'+'L'.repeat(6)+'UUUU');
    const arrived=await raw();assert.equal(arrived.scene,'palaceGarden');assert.deepEqual(arrived.p,{x:12,y:13});
    assert.deepEqual(arrived.owned,earned.owned);assert.deepEqual(arrived.purse,earned.purse);assert.equal(arrived.hp,earned.hp);
    await p.waitForTimeout(700);await snap('neighbours-arrive');await travel('ULL');await dialogue('veroo',/습기도 없고/,'after-gate');
   }else if(name==='homecoming'){
    await travel('DD'+'R'.repeat(11)+'R'.repeat(10)+'U'.repeat(6));assert.equal((await raw()).scene,'palaceGarden');
    await snap('returned');await travel('ULL');await dialogue('veroo',/수고했어, 버터/,'victory-conversation');
   }else{
    await p.waitForTimeout(3800);assert.deepEqual(await raw(),earned);await snap('arrival');
    const calls=await p.evaluate(()=>window.guestTrace.calls.filter(x=>x.stage==='arrival'));
    if(before){assert.equal(calls.length,0);await travel('ULL');const old=await raw();await p.keyboard.press('KeyE');await p.waitForTimeout(170);assert.deepEqual(await raw(),old);assert.equal(await p.locator('#speech').isVisible(),false);await travel('L');assert.deepEqual((await raw()).p,{x:9,y:12});await snap('empty-court');}
    else{
     for(const kind of ['maison','sari','veroo'])assert.ok(new Set(calls.filter(x=>x.kind===kind).map(x=>x.row)).size>=2,kind+' uses original idle/blink frames');
     await p.evaluate(()=>{window.guestTrace.stage='conversations';});
     await travel('ULL');await dialogue('veroo',/습기도 없고/,'veroo');const old=await raw();await travel('L');assert.deepEqual(await raw(),old,'Veru physically blocks walking');
     await travel('UU');assert.deepEqual((await raw()).p,{x:10,y:11});await dialogue('sari',/방죽길이 열려서/,'sari');
     await travel('L');await dialogue('maison',/문 열어 둔 덕분/,'maison');const at=await raw();await travel('L');assert.deepEqual(await raw(),at,'Maison physically blocks walking');
     await travel('RRRUURRRUUUUULLLU');assert.equal((await raw()).scene,'throneHall');await travel('UUUUUUU');assert.deepEqual((await raw()).p,{x:12,y:6});
     if(touch)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');
     await p.waitForFunction(()=>document.getElementById('inspect').innerText.includes('왕관 받기'),null,{timeout:5000});
     await inspect();assert.deepEqual(await raw(),crown,'arrival conversations preserve the original entire crown acquisition result');await snap('crown');
     await p.reload();await ready();assert.deepEqual(await raw(),crown);await snap('resumed');
    }
   }
   assert.deepEqual(errors,[]);
  }catch(error){await snap('failure');throw error;}
  finally{
   const calls=await p.evaluate(()=>window.guestTrace?.calls||[]).catch(()=>[]);await writeFile(out+'/'+mode+'-'+name+'.json',JSON.stringify({mode,name,before,earned,stages,errors,calls},null,2));await c.close();
  }
 }
 if(process.env.GATE_ONLY)await session(await load(process.env.LATCH_CHECKPOINT),'gate');
 else{await session(loom,'workshop');await session(court,'court');}
 if(!before&&mode==='keys'&&process.env.ENDING_CHECKPOINT)await session(await load(process.env.ENDING_CHECKPOINT),'homecoming');
 results.push(mode);console.log(mode+' '+(process.env.GATE_ONLY?'actual water gate / whole-save reload / connected fields / arriving neighbours':before?'frozen empty court / unchanged occupied workshop':'earned court entry / three conversations / solid bodies / original crown result / whole-save reload')+' passed');
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify({before,version,cases:process.env.GATE_ONLY?'gate':'workshop,court',modes:results},null,2));}
