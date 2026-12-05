import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-wicket144',key='butter.elias-treasures.v1';
const files={closed:process.env.CLOSED_CHECKPOINT,open:process.env.OPEN_CHECKPOINT};
for(const value of Object.values(files))assert.ok(value,'supply both whole earned checkpoints');
const checkpoints=Object.fromEntries(await Promise.all(Object.entries(files).map(async([name,file])=>[name,JSON.parse(await readFile(file,'utf8'))])));
for(const [name,raw] of Object.entries(checkpoints)){
 assert.equal(raw.scene,'works');assert.deepEqual(raw.p,{x:4,y:8});assert.equal(raw.trails.wicket,name==='open');assert.ok(raw.owned.includes('bow'));
}
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,740,true],landscape:[785,412,true],reduced:[568,320,true]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),rows=[];
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(','))for(const state of (process.env.STATES||'closed,open').split(',')){
 const [width,height,touch]=modes[mode],earned=checkpoints[state];
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch}),p=await ctx.newPage(),errors=[];
 await p.emulateMedia({reducedMotion:mode==='reduced'?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('wicket-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('wicket-earned','yes');}},{key,earned});
 await p.route('**/worldtree-trail-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  assert.ok(source.includes('export function trailDoor('));source=source.replace('export function trailDoor(','function observedTrailDoor(');
  source+=`\nexport function trailDoor(c,s,art,door,locked){const result=observedTrailDoor(c,s,art,door,locked);if(door.trail==='wicket'){const m=c.getTransform(),x=(door.x+.5)*32,y=(door.y+.5)*32,r=c.canvas.getBoundingClientRect(),dpr=c.canvas.width/r.width;window.__wicket={scene:s.scene,locked,plane:{left:r.x+((x-12)*m.a+m.e)/dpr,right:r.x+((x+10)*m.a+m.e)/dpr,top:r.y+((y-36)*m.d+m.f)/dpr,bottom:r.y+((y+20)*m.d+m.f)/dpr}};}return result;}\n`;
  await route.fulfill({response,body:source});
 });
 const activate=async selector=>touch?p.locator(selector).tap():p.locator(selector).click();
 const direction=async face=>touch?p.locator('[data-face="'+face+'"]').tap():p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:30000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const pause=()=>activate('#journal'),resume=()=>activate('#closeBook');
 const snap=name=>p.screenshot({path:out+'/'+mode+'-'+state+'-'+name+'.png'});
 const record={mode,state,kind:'whole-earned-save-native-input',viewport:{width,height},errors};
 try{
  await p.goto(base+'worldtree.html?v=wicket-native-review');await ready();await pause();record.initial=await raw();assert.deepEqual(record.initial,earned);
  await resume();await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await snap('gate');record.paint=await p.evaluate(()=>window.__wicket);
  assert.equal(record.paint.scene,'works');assert.equal(record.paint.locked,state==='closed');
  const b=record.paint.plane;assert.ok(b.left>=0&&b.right<=width&&b.top>=0&&b.bottom<=height,'whole gate plane fits the actual viewport');
  await direction('left');
  if(state==='closed'){
   await p.waitForTimeout(180);await snap('blocked');record.blocked=await raw();
   assert.equal(record.blocked.scene,'works');assert.deepEqual(record.blocked.p,earned.p);assert.equal(record.blocked.trails.wicket,false);
   assert.equal(await p.locator('#speech').isVisible(),false);assert.match(await p.locator('#fieldNotice').innerText(),/샛문.*쇠줄/);
   await pause();
  }else{
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='southwall',key);await ready();await pause();
   record.crossed=await raw();assert.deepEqual(record.crossed.p,{x:6,y:12});await snap('crossed');
   await resume();await direction('down');
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='works',key);await ready();await pause();
   record.returned=await raw();assert.deepEqual(record.returned.p,{x:4,y:8});assert.equal(record.returned.trails.wicket,true);
  }
  record.beforeReload=await raw();await p.reload();await ready();await pause();record.afterReload=await raw();
  assert.deepEqual(record.afterReload,record.beforeReload,'ordinary reload preserves the whole earned result');
  assert.equal(record.afterReload.hp,earned.hp);assert.equal(record.afterReload.purse.gold,earned.purse.gold);
  assert.deepEqual(record.afterReload.owned,earned.owned);assert.deepEqual(errors,[]);
  await snap('reloaded');rows.push(record);
  await writeFile(out+'/results.json',JSON.stringify({complete:false,blindHuman:false,rows},null,2));
 }catch(error){await snap('failure');await writeFile(out+'/'+mode+'-'+state+'-failure.json',JSON.stringify({error:String(error),record,save:await raw()},null,2));throw error;}
 finally{await ctx.close();}
}
 await writeFile(out+'/results.json',JSON.stringify({complete:true,blindHuman:false,rows},null,2));
 console.log(JSON.stringify({cases:rows.length,rows:rows.map(r=>({mode:r.mode,state:r.state,hp:r.afterReload.hp,gold:r.afterReload.purse.gold}))}));
}finally{await browser.close();}
