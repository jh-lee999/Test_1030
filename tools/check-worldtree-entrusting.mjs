import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

// A fresh campaign and real controls only. No scene, progress, event or clock
// injection. The route is source-aware; this does not establish novice fun.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-mission121/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const phone=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=l=>phone?l.tap():l.click();
 async function direction(face){
  const old=await raw(),dx=face==='right'?1:face==='left'?-1:0,dy=face==='down'?1:face==='up'?-1:0;
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:old.p.x+dx,y:old.p.y+dy},{timeout:4000});await p.waitForTimeout(80);
 }
 async function voice(){return p.locator('#speech').evaluate(el=>{
  const r=el.getBoundingClientRect(),c=getComputedStyle(el),rect=r=>({x:r.x,y:r.y,w:r.width,h:r.height}),overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  // The visible pseudo-element tail legitimately increases scrollHeight. Check
  // the actual text line rectangles against the bubble instead of that tail.
  const lines=[...el.querySelectorAll('[data-line],[data-speaker]')].flatMap(o=>{const range=document.createRange();range.selectNodeContents(o);return [...range.getClientRects()];});
  return {text:el.querySelector('[data-line]').innerText,visible:!el.hidden&&c.visibility!=='hidden'&&c.display!=='none',font:c.fontSize,clipped:lines.some(q=>q.left<r.left+4||q.right>r.right-4||q.top<r.top+4||q.bottom>r.bottom-4),lines:lines.map(rect),rect:rect(r),width:innerWidth,height:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].filter(o=>{const s=getComputedStyle(o);return s.visibility!=='hidden'&&s.display!=='none';}).map(o=>({id:o.id||o.className,overlap:overlap(r,o.getBoundingClientRect())}))};
 });}
 try{
  await p.goto(base+'worldtree.html?v=mission121');await ready();await p.evaluate(()=>document.fonts.ready);
  const opening=[];
  for(let i=0;i<3;i++){opening.push(await p.locator('#introLine').innerText());await activate(p.locator('#advance'));await ready();}
  assert.ok(opening[0].includes('프론티어 우로스'));assert.ok(opening[2].includes('버터'));
  await direction('up');assert.deepEqual((await raw()).owned,[]);
  if(phone)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).owned.includes('staff'),key,{timeout:3000});
  await p.waitForTimeout(400);assert.equal(await p.locator('#speech').isVisible(),false,'show the staff exchange before the mission dialogue');
  await p.screenshot({path:out+'/'+mode+'-exchange.png'});
  await p.waitForFunction(()=>{const e=document.getElementById('speech');return !e.hidden&&getComputedStyle(e).visibility!=='hidden'&&e.innerText.includes('마카샤');},null,{timeout:5000});
  await p.waitForTimeout(120);const first=await voice();assert.ok(first.visible);assert.ok(!first.clipped);
  assert.ok(first.rect.x>=0&&first.rect.y>=0&&first.rect.x+first.rect.w<=first.width+1&&first.rect.y+first.rect.h<=first.height+1,'the entire mission stays inside the actual viewport');
  assert.ok(first.controls.every(o=>o.overlap===0),'the entire mission stays clear of real controls');
  if(process.env.BEFORE)assert.ok(!first.text.includes('우로스'));else assert.ok(first.text.includes('우로스')&&first.text.includes('다섯 보물'),'the mandatory gift states both the threat and the remaining treasures');
  await p.screenshot({path:out+'/'+mode+'-mission.png'});
  await p.waitForTimeout(4900);const reading=await voice();assert.equal(reading.visible,!process.env.BEFORE,'the longer mission retains time to be read');
  await activate(p.locator('#journal'));const frozen=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(750);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frozen,'real START pauses the field');
  const mission=await p.locator('#mission').innerText();assert.ok(mission.includes('여섯 보물')&&mission.includes('우로스'),'the long-term goal remains in the notebook');
  await activate(p.locator('#closeBook'));await p.waitForTimeout(450);const resumed=await voice();assert.equal(resumed.visible,!process.env.BEFORE,'pause does not consume the mission reading time');
  assert.equal(resumed.font,first.font,'keep the existing dialogue font size');await p.waitForTimeout(1800);assert.equal(await p.locator('#speech').isVisible(),false,'the one-time mission expires normally');
  // Continue to the actual hub after the gift; never write a route or save.
  await direction('down');await direction('down');for(let i=0;i<12;i++)await direction('right');
  if(phone)await p.locator('[data-face=right]').tap();else await p.keyboard.press('ArrowRight');
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='hub',key,{timeout:5000});await ready();
  await activate(p.locator('#journal'));const saved=await raw();assert.deepEqual(saved.owned,['staff']);assert.equal(saved.hp,5);assert.equal(saved.purse.gold,0);
  await p.reload();await ready();assert.deepEqual(await raw(),saved,'ordinary reload preserves the entire actual earned run');assert.equal(await p.locator('#speech').isVisible(),false,'reload does not replay the transient request');assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(saved,null,2));await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({opening,first,reading,resumed,mission,saved,errors},null,2));
  console.log(mode+' fresh prologue → staff exchange → readable mission → real pause → hub → whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),voice:await voice(),errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
