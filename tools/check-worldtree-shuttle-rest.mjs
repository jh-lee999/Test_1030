import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// Paired, source-aware native-input diagnostic. Seed one whole earned save per
// isolated context; never grant progress or write the live model/clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'shuttle158';
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-shuttle158/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned second-seam save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'loomhouse');assert.deepEqual(earned.p,{x:14,y:10});
assert.equal(earned.veil.stitches,2);assert.ok(earned.thread);assert.equal(earned.owned.length,4);
const before=process.env.BEFORE==='1',releaseLabel=before?'실끝 놓기':'수선 잠시 멈추기';
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]};
await mkdir(out,{recursive:true});

// The wrapper only observes the original renderer's transform and return state.
// Pixel samples below come from the actual fully painted field, not a second
// renderer, helper invocation, model fixture or alternate art implementation.
const witness=`
export function shroudUnder(c,s,art){
 const field=c.canvas.id==='field'&&s.scene==='loomhouse';
 const m=field?c.getTransform():null,alpha=c.globalAlpha;
 const result=shroudUnderOriginal(c,s,art);
 if(field){
  const n=c.getTransform(),r=c.canvas.getBoundingClientRect();
  const points=[[543,257],[577,257],[543,287],[577,287]].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}));
  const box={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))};
  window.shuttleWitness={at:performance.now(),box,screen:{left:r.left+box.left*r.width/c.canvas.width,right:r.left+box.right*r.width/c.canvas.width,top:r.top+box.top*r.height/c.canvas.height,bottom:r.top+box.bottom*r.height/c.canvas.height},restored:alpha===c.globalAlpha&&['a','b','c','d','e','f'].every(k=>m[k]===n[k])};
 }
 return result;
}
`;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(',')){
 const [width,height]=modes[mode],touch=mode!=='keys';
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('earned-shuttle-diagnostic')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('earned-shuttle-diagnostic','yes');}
 },{key,earned});
 await ctx.route('**/worldtree-shroud-art.js*',async route=>{
  const res=await route.fetch(),src=await res.text();
  assert.ok(src.includes('export function shroudUnder(c,s,art)'));
  await route.fulfill({response:res,body:src.replace('export function shroudUnder(c,s,art)','function shroudUnderOriginal(c,s,art)')+witness});
 });
 const p=await ctx.newPage(),errors=[],ledger={mode,before,checkpoint:process.env.CHECKPOINT_FILE,stages:[]};
 p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=el=>touch?el.tap():el.click();
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function step(face){
  await resume();const s=await raw(),[dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face];
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(230);await ready();assert.deepEqual((await raw()).p,{x:s.p.x+dx,y:s.p.y+dy});
 }
 async function action(drop=false){
  await resume();if(touch)await activate(p.locator(drop?'#thumbUse':'#inspect'));else await p.keyboard.press('KeyE');
  await p.waitForTimeout(240);await ready();
 }
 async function snap(name,lit=false){
  const save=await raw(),ui=await p.evaluate(()=>({inspect:document.getElementById('inspect').hidden?null:document.querySelector('#inspect span').textContent,title:document.getElementById('use').title,thumb:document.getElementById('thumbUse').getAttribute('aria-label')}));
  const view=await p.evaluate(()=>{
   const w=window.shuttleWitness,cv=document.getElementById('field'),c=cv.getContext('2d');
   const left=Math.max(0,Math.floor(w.box.left)),top=Math.max(0,Math.floor(w.box.top)),right=Math.min(cv.width,Math.ceil(w.box.right)),bottom=Math.min(cv.height,Math.ceil(w.box.bottom));
   const pixels=c.getImageData(left,top,right-left,bottom-top).data;let gold=0;
   for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>250&&Math.max(Math.abs(pixels[i]-243),Math.abs(pixels[i+1]-217),Math.abs(pixels[i+2]-150))<=6)gold++;
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},note=document.getElementById('fieldNotice');
   return {...w,gold,width:innerWidth,height:innerHeight,notice:!note.hidden&&getComputedStyle(note).visibility!=='hidden'?{...rect(note),text:note.innerText,fit:note.dataset.fit}:null,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].filter(e=>!e.hidden&&e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden').map(rect)};
  });
  assert.ok(view.restored,'original render leaves Canvas transform/alpha intact');
  const r=view.screen;assert.ok(r.left>=0&&r.right<=width&&r.top>=0&&r.bottom<=height,'whole physical rest is in view');
  assert.ok(view.controls.every(b=>!(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)),'rest clear of actual controls');
  if(lit&&view.notice){const b=view.notice;assert.equal(b.fit,'true');assert.ok(!(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top),'the actual explanation leaves the complete ready rest visible');}
  if(!before&&lit)assert.ok(view.gold>0,'the actual field paints the ready landing mark');
  else assert.equal(view.gold,0,'the ready mark is absent before the last stitch, while paused, and after completion');
  if(save.thread&&!save.veil.hemmed){assert.equal(ui.title,releaseLabel+' (X)');assert.equal(ui.thumb,releaseLabel);assert.equal(ui.inspect,releaseLabel);}
  await activate(p.locator('#journal'));await p.locator('#book').waitFor();
  assert.deepEqual(await raw(),save,'opening START does not change the whole earned save');
  await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
  ledger.stages.push({name,save,ui,view});await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify({...ledger,errors},null,2));
 }
 try{
  await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned);
  await snap('two-seams');
  for(const f of ['right','up','up','up','right'])await step(f);
  assert.equal((await raw()).veil.stitches,3);await snap('last-tail',true);
  const carrying=await raw();await action(true);assert.deepEqual(await raw(),{...carrying,thread:null});await snap('paused-weaving');
  await action();assert.ok((await raw()).thread);await snap('resumed-tail',true);
  await step('right');await step('down');await p.waitForTimeout(900);assert.ok((await raw()).veil.hemmed);await step('right');await snap('seated-bobbin');
  await action();await p.waitForTimeout(1700);assert.deepEqual((await raw()).owned,[...earned.owned,'shroud']);await snap('shroud-received');
  const complete=await raw();await resume();await p.reload();await ready();assert.deepEqual(await raw(),complete);await snap('whole-reload');
  assert.deepEqual(errors,[]);console.log(mode+' '+(before?'frozen original':'candidate')+': two seams → last tail → native pause/resume → physical rest → receive → whole reload; errors 0');
 }catch(error){
  await p.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});
  await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw().catch(()=>null),ledger,errors},null,2));throw error;
 }finally{await ctx.close();}
}}finally{await browser.close();}
