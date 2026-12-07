import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1';
const swordAudit=process.env.SWORD_AUDIT||'',quality=process.env.QUALITY_AUDIT||'';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'hearth');assert.deepEqual(earned.p,{x:15,y:5});assert.equal(earned.equipped,'sword');assert.equal(earned.previous,'bow');assert.ok(earned.cleared.includes('basalt'));
await mkdir(out,{recursive:true});
const modes=[['keys',960,640,false],['small',360,640,true],['quiet',568,320,true],['pad',960,640,false]];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [id,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const pad=id==='pad',ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:id==='quiet'?'reduce':'no-preference',...(process.env.RECORD_VIDEO==='1'&&id==='keys'?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})});
 await ctx.addInitScript(({key,earned,pad})=>{
  if(!sessionStorage.getItem('quickbow173-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('quickbow173-earned','yes');}
  window.quickBowWatch={frames:[],events:[],seen:{},sounds:[],commands:[],live:null,bodies:[],captures:{},stage:'idle',face:'down'};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const w=window.quickBowWatch;
   if(this.canvas.id==='field'&&image instanceof HTMLImageElement&&/butter-plush-64|held-staff177\/atlas|twohand182\/atlas|overhead186\/atlas|native187\/(butter|sword)\.png/.test(image.src)){
    w.bodies.push({stage:w.stage,face:w.face,source:image.src.split('/assets/')[1],rect:a.slice(0,4),size:a.slice(6),matrix:[this.getTransform().a,this.getTransform().b,this.getTransform().c,this.getTransform().d]});
   }
   return draw.call(this,image,...a);
  };
  if(pad){
   window.quickBowPad={id:'QA standard virtual pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[window.quickBowPad]});
  }
 },{key,earned,pad});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-ui.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  source=source.replace('function act(command){',"function act(command){window.quickBowWatch.commands.push({command,clock:s.clock,p:{...s.p},equipped:s.equipped,motion:s.motion?{face:s.motion.face,dash:!!s.motion.dash}:null,turn:s.turn?{...s.turn}:null});");
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observed_renderer(');
  source+=`\nexport function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){
   const at=position(s),w=window.quickBowWatch,f={clock:s.clock,scene:s.scene,p:{...s.p},at:{...at},face:s.face,equipped:s.equipped,previous:s.previous,hp:s.hp,dashReady:s.dashReady,motion:s.motion?{face:s.motion.face,dash:!!s.motion.dash,age:s.clock-s.motion.start}:null,buffer:s.buffer?{...s.buffer}:null};
   for(const e of s.events){const key=e.type+':'+e.t+':'+(e.id??'');if(!w.seen[key]){w.seen[key]=true;w.events.push({...e});}}
   w.face=s.face;w.stage=s.finisher?'finish':s.melee?(s.melee.weapon==='sword'?(s.melee.hit?'swordContact':'swordWind'):(s.melee.hit?'staffContact':'staffWind')):s.motion?.dash?'dash':s.clock-s.castAt<.23&&s.equipped==='sword'?'sword':s.motion?'walk':'idle';
   const result=draw(s,...rest);f.view=result;w.live=f;
   const name=w.stage+'-'+w.face;if(!w.captures[name])w.captures[name]=args[0].toDataURL().split(',')[1];
   queueMicrotask(()=>{
    const cv=args[0],o=cv.getBoundingClientRect(),rect=e=>{const r=e.getBoundingClientRect();return {id:e.id||e.className,left:r.left-o.left,top:r.top-o.top,right:r.right-o.left,bottom:r.bottom-o.top,width:r.width,height:r.height};};
    f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden).map(rect).filter(r=>r.width&&r.height);
    f.buttons=[...document.querySelectorAll('.pad button,.thumb button,#inspect')].filter(e=>!e.hidden).map(rect).filter(r=>r.width&&r.height);
    const scale=${quality==='after'?'52/46':'1'},box={left:at.x+.5-1.05*scale,right:at.x+.5+1.05*scale,top:at.y+.88-1.78*scale,bottom:at.y+.88+.32*scale};
    f.hero={left:box.left*result.tile+result.offsetX,right:box.right*result.tile+result.offsetX,top:box.top*result.tile+result.offsetY,bottom:box.bottom*result.tile+result.offsetY};
    if(w.frames.length<1800)w.frames.push(f);
   });return result;
  };}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-sound.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function toolSound(','function observed_toolSound(');
  source+=`\nexport function toolSound(kind,...rest){window.quickBowWatch.sounds.push({kind,clock:window.quickBowWatch.live?.clock});return observed_toolSound(kind,...rest);}\n`;
  await route.fulfill({response,body:source});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const cdp=touch?await ctx.newCDPSession(p):null;
 async function point(selector){const r=await p.locator(selector).boundingBox();assert.ok(r,selector);return{x:r.x+r.width/2,y:r.y+r.height/2};}
 async function padButtons(indices){await p.evaluate(indices=>{for(let i=0;i<quickBowPad.buttons.length;i++){const down=indices.includes(i);quickBowPad.buttons[i]={pressed:down,touched:down,value:down?1:0};}},indices);}
 async function padPress(index){await padButtons([index]);await p.waitForTimeout(45);await padButtons([]);await p.waitForTimeout(45);}
 async function menu(open){
  if(pad)await padPress(9);else if(touch)await p.locator(open?'#journal':'#closeBook').tap();else await p.keyboard.press(open?'Enter':'Escape');
  await p.locator('#book').waitFor({state:open?'visible':'hidden'});
 }
 async function step(face){
  if(pad)await padPress({up:12,down:13,left:14,right:15}[face]);
  else if(touch)await p.locator('[data-face='+face+']').tap();
  else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(220);
 }
 async function previous(){if(pad)await padPress(5);else if(touch)await p.locator('#previousGear').tap();else await p.keyboard.press('KeyC');}
 async function dash(){
  if(pad)await padPress(6);else if(touch)await p.locator('#thumbDash').tap();else await p.keyboard.press('KeyV');
 }
 async function capture(name){
  const observed=await p.evaluate(()=>quickBowWatch.live),save=await raw();
  await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await p.screenshot({path:out+'/'+id+'-'+name+'.png'});return{name,observed,save};
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'impact181':'action182'))+'&book=notes');await ready();await p.locator('#book').waitFor();await p.bringToFront();await p.waitForTimeout(80);
  const modal=await raw();if(pad)await padPress(6);else if(!touch)await p.keyboard.press('KeyV');assert.deepEqual(await raw(),modal,'shortcut cannot equip or dash through START');
  await menu(false);await p.waitForTimeout(70);await p.screenshot({path:out+'/'+id+'-active-ui.png'});await menu(true);const initial=await capture('sword-ready');await menu(false);
  for(const face of ['up','left','down','right']){
   await step(face);
   if(pad)await padPress(0);else if(touch)await p.locator('#thumbAttack').tap();else await p.keyboard.press('KeyZ');
   await p.waitForTimeout(490);
   if(pad)await padPress(2);else if(touch)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');
   await p.waitForTimeout(330);
  }
  assert.deepEqual((await raw()).p,{x:15,y:5});
  await step('left');assert.deepEqual((await raw()).p,{x:14,y:5});
  if(!touch&&!pad){
   const code='KeyV';
   await p.keyboard.down(code);await p.waitForTimeout(650);await p.keyboard.down(code);await p.waitForTimeout(110);await p.keyboard.up(code);
  }else{await dash();await p.waitForTimeout(650);}
  await menu(true);const first=await capture('first-dash');assert.deepEqual(first.save.p,{x:10,y:5});assert.equal(first.save.equipped,before?'bow':'sword');assert.equal(first.save.previous,before?'sword':'bow');
  assert.equal((await p.evaluate(()=>quickBowWatch.events)).filter(e=>e.type==='dash').length,1,'holding/repeating a shortcut is one action');
  const firstWatch=await p.evaluate(()=>quickBowWatch);
  if(!before){
   assert.ok(firstWatch.bodies.length);assert.ok(firstWatch.bodies.every(b=>quality==='after'?/^worldtree-plush\/native187\/(butter|sword)\.png$/.test(b.source):b.source==='worldtree-plush/twohand182/atlas.png'||swordAudit==='after'&&b.source==='worldtree-plush/overhead186/atlas.png'),'the common body and its overhead sword adaptation serve every action');
   if(swordAudit==='after')for(const face of ['up','right','down','left']){
    assert.ok(firstWatch.bodies.some(b=>b.source===(quality==='after'?'worldtree-plush/native187/sword.png':'worldtree-plush/overhead186/atlas.png')&&b.stage==='swordWind'&&b.face===face));
    assert.ok(firstWatch.bodies.some(b=>b.source===(quality==='after'?'worldtree-plush/native187/sword.png':'worldtree-plush/overhead186/atlas.png')&&b.stage==='swordContact'&&b.face===face));
   }
   if(swordAudit==='after')for(const wind of firstWatch.events.filter(e=>e.type==='swordWind')){
    const hit=firstWatch.events.find(e=>e.type==='swing'&&e.t>=wind.t&&e.t<wind.t+.3);assert.ok(hit);assert.ok(Math.abs(hit.t-wind.t-.12)<1e-6,'actual sword contact follows anticipation');
   }
   for(const face of ['up','right','down','left'])assert.ok(firstWatch.bodies.some(b=>b.stage==='staffWind'&&b.face===face));
   for(const wind of firstWatch.events.filter(e=>e.type==='staffWind')){
    const hit=firstWatch.events.find(e=>e.type==='staffSwing'&&e.t>=wind.t&&e.t<wind.t+.3);assert.ok(hit);assert.ok(Math.abs(hit.t-wind.t-.12)<1e-6,'actual contact follows the new two-handed windup');
   }
  }
  for(const [name,png]of Object.entries(firstWatch.captures))await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(png,'base64'));
  delete firstWatch.captures;delete firstWatch.frames;
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),first.save);
  await menu(false);if(before)await previous();assert.equal((await raw()).equipped,'sword');
  const start=await p.evaluate(()=>quickBowWatch.frames.length);
  if(pad){
   await padButtons([12]);await p.waitForTimeout(35);await padButtons([15,6]);await p.waitForTimeout(45);await padButtons([]);
  }else if(touch){
   const up=await point('[data-face=up]'),right=await point('[data-face=right]'),action=await point('#thumbDash');
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...up,id:1}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...right,id:1}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...right,id:1},{...action,id:2}]});
   await p.waitForTimeout(35);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await p.keyboard.press('ArrowUp');await p.keyboard.down('ArrowRight');await p.keyboard.press('KeyV');await p.keyboard.up('ArrowRight');
  }
  await p.waitForTimeout(750);await menu(true);const turned=await capture('turned-dash'),watch=await p.evaluate(()=>quickBowWatch);
  const queued=watch.frames.slice(start).filter(f=>(before?f.buffer?.item==='bow':f.buffer?.dash)&&f.buffer.face==='right');
  const queuedCommands=watch.commands.filter(c=>c.command==='dash'&&c.motion?.face==='up'&&!c.motion.dash&&c.turn?.face==='right');
  assert.ok(queuedCommands.length,'the real command was issued during the Up stride with a pending Right turn');
  assert.ok(queued.length,'the original update retained the queued Right action');assert.deepEqual(turned.save.p,{x:14,y:4});assert.equal(turned.save.face,'right');assert.equal(turned.save.equipped,before?'bow':'sword');assert.equal(turned.save.previous,before?'sword':'bow');
  assert.equal(watch.events.filter(e=>e.type==='dash').length,1,'one queued action after the normal reload');
  for(const state of [first.save,turned.save]){assert.deepEqual(state.owned,earned.owned);assert.deepEqual(state.purse,earned.purse);assert.equal(state.hp,earned.hp);assert.equal(state.lanternOn,earned.lanternOn);}
  const overlap=(a,b)=>a.left<b.right-.1&&a.right>b.left+.1&&a.top<b.bottom-.1&&a.bottom>b.top+.1;
  const frames=watch.frames.filter(f=>f.buttons),layoutProblems=frames.flatMap(f=>f.buttons.flatMap((b,i)=>{
   const problems=[];if(b.left<-.1||b.top<-.1||b.right>width+.1||b.bottom>height+.1)problems.push({kind:'outside',button:b});
   for(const other of f.buttons.slice(i+1))if(overlap(b,other))problems.push({kind:'buttons-overlap',a:b,b:other});return problems;
  }));
  const heroProblems=frames.filter(f=>f.controls.some(b=>overlap(f.hero,b))).map(f=>({clock:f.clock,hero:f.hero,controls:f.controls}));
  if(!before){assert.deepEqual(layoutProblems,[],'touch action targets and contextual E do not overlap');assert.deepEqual(heroProblems,[],'the conservative whole-hero box stays outside controls');}
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),turned.save);assert.deepEqual(errors,[]);
  const record={id,before,input:pad?'simulated standard gamepad, not hardware':touch?'native touch':'native keyboard',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,earnedCheckpoint:process.env.EARNED_SAVE,initial,first,firstWatch,turned,queued,queuedCommands,layoutProblems,heroProblems,wholeReloads:2,errors};
  records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': four-face staff/sword, independent dash, repeat guard, latest turn, selected tool and two whole reloads passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),watch:await p.evaluate(()=>quickBowWatch),errors},null,2));throw e;}
 finally{const file=p.video()?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/video.json',JSON.stringify({file,source:'one whole actually earned hearth save, source-aware native input'},null,2));}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
