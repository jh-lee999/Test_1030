import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// One whole earned half-battle save, then real attacks, ordinary time and input.
// This isolated failure/retry campaign is never merged into the completed one.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const key='butter.elias-treasures.v1',out=process.env.OUTPUT_DIR||'/tmp/worldtree-feedback160/retry';
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole actually earned half-battle checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'heartwell');assert.equal(earned.battleHp,3);assert.equal(earned.root.marks,1);
assert.equal(earned.hp,5);assert.ok(!earned.relief.flask);assert.ok(earned.root.retreat);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const c=await browser.newContext({viewport:{width:960,height:640}}),p=await c.newPage(),errors=[],stages=[],inputs=[];
await c.addInitScript(({key,earned})=>{
 if(!sessionStorage.getItem('retry160-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('retry160-earned','yes');}
 // Read-only history of the actual serialized campaign, not the game model.
 window.retryWitness=[];let previous='';
 setInterval(()=>{
  const raw=localStorage.getItem(key);if(!raw)return;const s=JSON.parse(raw),stamp=JSON.stringify([s.scene,s.hp,s.battleHp,s.p]);
  if(stamp!==previous){previous=stamp;retryWitness.push({at:performance.now(),scene:s.scene,p:s.p,hp:s.hp,battleHp:s.battleHp});}
 },50);
},{key,earned});
p.on('pageerror',e=>errors.push(e.message));
const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await p.locator('#journal').click();}
async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await p.locator('#closeBook').click();}
async function snap(name){
 const save=await raw(),ui=await p.evaluate(()=>({notice:document.getElementById('fieldNotice').innerText,boss:document.getElementById('bossStatus').getAttribute('aria-valuetext')}));
 await pause();assert.deepEqual(await raw(),save,'START leaves the whole earned save intact');
 await p.screenshot({path:out+'/'+name+'.png'});await writeFile(out+'/'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
 stages.push({name,save,ui,witness:await p.evaluate(()=>retryWitness)});await writeFile(out+'/native.json',JSON.stringify({earned,stages,inputs,errors},null,2));return save;
}
function belongings(save){for(const name of ['owned','purse','relief','witch','veil','court','rig','root','cleared'])assert.deepEqual(save[name],earned[name],name+' is retained through failure/retreat');}
async function step(face){
 const before=await raw();await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();const after=await raw();
 inputs.push({face,before:{scene:before.scene,p:before.p},after:{scene:after.scene,p:after.p}});
 if(after.scene===before.scene){const [x,y]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[face];assert.deepEqual(after.p,{x:before.p.x+x,y:before.p.y+y});}
 return after;
}
async function reload(name){const save=await raw();await resume();await p.reload();await ready();assert.deepEqual(await raw(),save);return snap(name);}
try{
 await p.goto((process.env.BASE||'http://127.0.0.1:4178/')+'worldtree.html?v=feedback160');await ready();assert.deepEqual(await raw(),earned);await snap('00-earned-half-battle');
 await resume();
 await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).hp<5,key,{timeout:20000});
 await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.hp===5&&s.battleHp===4;},key,{timeout:65000});
 const recovered=await snap('01-actual-lethal-hit-recovery');belongings(recovered);assert.deepEqual(recovered.p,earned.checkpoint);assert.equal(recovered.battleHp,4);
 assert.match(stages.at(-1).ui.notice,/길목에서 다시 시작/);
 const trace=await p.evaluate(()=>retryWitness);assert.deepEqual([...new Set(trace.map(e=>e.hp))].sort(),[1,2,3,4,5]);assert.ok(trace.some((a,i)=>i&&a.hp===5&&trace[i-1].hp===1));
 await reload('02-whole-recovery-reload');await resume();
 let s=await step('down');assert.equal(s.scene,'emberway');assert.deepEqual(s.p,{x:21,y:10});
 for(let i=0;i<5;i++)await step('up');s=await step('up');assert.equal(s.scene,'nave');assert.deepEqual(s.p,{x:21,y:6});
 const retreat=await snap('03-actual-chapel-retreat');belongings(retreat);assert.equal(retreat.hp,5);assert.equal(retreat.battleHp,null);
 await reload('04-whole-retreat-reload');await resume();
 s=await step('right');assert.equal(s.scene,'emberway');assert.deepEqual(s.p,{x:21,y:5});
 for(let i=0;i<5;i++)await step('down');s=await step('right');assert.equal(s.scene,'heartwell');assert.deepEqual(s.p,{x:12,y:13});
 const retry=await snap('05-actual-half-stage-reentry');belongings(retry);assert.equal(retry.hp,5);assert.equal(retry.battleHp,4);
 await reload('06-whole-retry-reload');assert.deepEqual(errors,[]);
 console.log('Actual lethal hits, five earned health steps, half-stage checkpoint 4, chapel retreat/reentry, three whole reloads; belongings unchanged; errors 0');
}catch(error){
 await pause().catch(()=>{});await p.screenshot({path:out+'/failure.png'}).catch(()=>{});
 await writeFile(out+'/failure.json',JSON.stringify({error:String(error),save:await raw(),stages,inputs,errors,witness:await p.evaluate(()=>retryWitness)},null,2));throw error;
}finally{await c.close();await browser.close();}
