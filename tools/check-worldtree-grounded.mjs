import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// One whole actually earned return-lake checkpoint per private context. Known
// routes, native controls and read-only paint/HUD observations; no actor edits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass an actual lake return checkpoint before the first weight push');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'lake');assert.deepEqual(earned.p,{x:12,y:12});assert.equal(earned.water.lake,0);assert.deepEqual(earned.owned,['staff','bow','sword']);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-grounded104/native';await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',c=await b.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],reviews=[];
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('grounded104-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('grounded104-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;window.bodyPaint={hero:null,stone:null,trace:[]};
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&a.length===8){
    const state=window.bodyPaint,time=performance.now();
    if(src.src.includes('small-foes')&&a[1]/a[3]>=8&&a[1]/a[3]<12)state.stone={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*67/80)/32-.85,col:a[0]/a[2],at:time};
    if(src.src.includes('butter-plush-64')){
     state.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32,at:time};
     if(state.stone&&time-state.stone.at<30){state.trace.push({hero:{...state.hero},stone:{...state.stone},posture:document.getElementById('bossStatus').getAttribute('aria-valuetext')});if(state.trace.length>2400)state.trace.shift();}
    }
   }return draw.call(this,src,...a);
  };
 },{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 async function close(){if(await p.locator('#book').isVisible())await activate(p.locator('#closeBook'));}
 async function direction(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(165);}
 async function action(attack=false){if(phone)await activate(p.locator(attack?'#thumbAttack':'#inspect'));else await p.keyboard.press(attack?'KeyZ':'KeyE');}
 async function snap(name){
  const view=await p.evaluate(()=>({hero:window.bodyPaint.hero,stone:window.bodyPaint.stone,posture:document.getElementById('bossStatus').getAttribute('aria-valuetext')})),save=await raw();
  assert.ok(view.hero&&view.stone,'both original sprites were painted');const distance=Math.hypot(view.hero.x-view.stone.x,view.hero.y-view.stone.y);
  reviews.push({name,save,view,distance});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
  // Unmodified field pixels while START freezes time; the page screenshot
  // separately retains the open notebook and the real DOM controls.
  const pixels=await p.locator('#field').evaluate(cv=>cv.toDataURL('image/png'));
  await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(pixels.split(',')[1],'base64'));
  await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(save,null,2));return {save,view,distance};
 }
 try{
  await p.goto(base+'worldtree.html?v=grounded104');await ready();assert.deepEqual(await raw(),earned);await close();
  await direction('up');assert.deepEqual((await raw()).p,{x:12,y:11});await direction('left');assert.deepEqual((await raw()).p,{x:12,y:11});
  // The patrol can legitimately leave the weight's row during touch input.
  // Wait for its visible return/idle at the rail, never move or freeze it.
  await p.evaluate(()=>{window.bodyPaint.trace=[];});
  await p.waitForFunction(()=>{
   const frames=window.bodyPaint.trace,last=frames.at(-1)?.stone;if(!last||Math.abs(last.x-10)>.12||Math.abs(last.y-11)>.12||last.col>1)return false;
   return frames.some(f=>{const distance=Math.hypot(f.stone.x-10,f.stone.y-11);return last.at-f.stone.at<650&&f.stone.col>=2&&f.stone.col<=4&&distance>.2&&distance<1.1;});
  },null,{timeout:12000});await action();
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).guardianHp<=6,key,{timeout:4000});assert.equal((await raw()).water.lake,1);
  for(const face of ['up','left','left','left','down'])await direction(face);assert.deepEqual((await raw()).p,{x:9,y:11});
  await direction('left');
  if(process.env.BEFORE){await activate(p.locator('#journal'));const impact=await snap('grounded-contact');assert.deepEqual(impact.save.p,{x:8,y:11});assert.ok(impact.distance<.25,'103 actually walks into the grounded guardian');console.log(mode+' old grounded overlap reproduced at distance '+impact.distance.toFixed(3));continue;}
  // Observe the body, then hit within the real opening. A pause/capture/close
  // between these inputs would consume that opening on slow touch automation.
  const impact=await p.evaluate(key=>({save:JSON.parse(localStorage.getItem(key)),view:{hero:window.bodyPaint.hero,stone:window.bodyPaint.stone,posture:document.getElementById('bossStatus').getAttribute('aria-valuetext')},pixels:document.getElementById('field').toDataURL('image/png')}),key);
  impact.distance=Math.hypot(impact.view.hero.x-impact.view.stone.x,impact.view.hero.y-impact.view.stone.y);
  assert.deepEqual(impact.save.p,{x:9,y:11});assert.equal(impact.save.face,'left');assert.ok(impact.distance>.67,'walk stops beside the grounded enemy');
  assert.equal(impact.save.hp,earned.hp);assert.deepEqual(impact.save.owned,earned.owned);assert.deepEqual(impact.save.purse,earned.purse);
  await action(true);await p.waitForFunction(({key,hp})=>JSON.parse(localStorage.getItem(key)).guardianHp<hp,{key,hp:impact.save.guardianHp},{timeout:1500});await activate(p.locator('#journal'));
  await writeFile(out+'/'+mode+'-grounded-contact-field.png',Buffer.from(impact.pixels.split(',')[1],'base64'));delete impact.pixels;
  reviews.push({name:'grounded-contact',...impact});await writeFile(out+'/'+mode+'-grounded-contact-save.json',JSON.stringify(impact.save,null,2));
  const hit=await snap('staff-follow-up');
  assert.deepEqual(hit.save.p,{x:9,y:11});assert.ok(hit.distance>.6,'real Z hit does not require standing inside the monster');
  const frozen=await p.locator('#field').evaluate(cv=>cv.toDataURL());await p.waitForTimeout(120);assert.equal(await p.locator('#field').evaluate(cv=>cv.toDataURL()),frozen);assert.deepEqual(await raw(),hit.save);
  const saved=await raw();await p.reload();await ready();assert.deepEqual(await raw(),saved,'ordinary reload preserves the whole earned fight/weight/inventory');
  await activate(p.locator('#journal'));await snap('partial-reload');assert.deepEqual(errors,[]);
  console.log(mode+' actual weight → grounded stop/facing → native staff hit → exact whole-save reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});throw e;}finally{await writeFile(out+'/'+mode+'-review.json',JSON.stringify({reviews,errors,save:await raw(),trace:await p.evaluate(()=>window.bodyPaint.trace)},null,2));await c.close();}
}}finally{await b.close();}
