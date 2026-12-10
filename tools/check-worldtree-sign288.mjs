import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';

// Private replay only. The actual UI-born campaign is never seeded or observed.
const root='/workspace/.worldtree-qa/review288',campaign='/workspace/.worldtree-qa/goal-run267',key='butter.elias-treasures.v1';
const file=(await fs.readdir(campaign+'/records')).find(name=>name.startsWith('902-')&&name.endsWith('.json'));
const source=JSON.parse(await fs.readFile(campaign+'/records/'+file,'utf8')).save;
assert.equal(source.scene,'foot');assert.deepEqual(source.p,{x:17,y:7});assert.equal(source.face,'down');
assert.ok(['willow','pass-guard','willow-axe'].every(id=>source.patrolDown.includes(id)));
await fs.writeFile(root+'/source-whole-902.json',JSON.stringify(source,null,2)+'\n');
const modes={desktop:{width:960,height:640,mobile:false,quiet:false},portrait:{width:360,height:640,mobile:true,quiet:false},shortReduced:{width:568,height:320,mobile:true,quiet:true}};
const plans=Object.keys(modes).flatMap(mode=>['before','after'].map(version=>({id:version+'-'+mode,mode,version})));
let bank={rows:[],history:[]};try{bank=JSON.parse(await fs.readFile(root+'/sign-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const requested=process.argv[2]??'all';const chosen=plans.filter(plan=>requested==='all'?!bank.rows.some(row=>row.id===plan.id&&row.ok):plan.id===requested);
assert.ok(chosen.length,'No remaining or matching replay');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin='http://127.0.0.1:'+(plan.version==='before'?'4180':'4178');
 let dir=root+'/sign-'+plan.id,attempt=1;for(;;){try{await fs.access(dir+'/result.json');dir=root+'/sign-'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await fs.mkdir(dir,{recursive:true});
 const graph=JSON.parse(await fs.readFile(root+'/'+(plan.version==='before'?'before':'active')+'-graph.json','utf8'));
 const ctx=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:mode.mobile,hasTouch:mode.mobile,reducedMotion:mode.quiet?'reduce':'no-preference',
  recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,mode,ok:false,errors:[],inputs:[],method:'Private source-aware normal-control replay. Actual earned902 whole storageState imported once before the first document; no init script,renderer observer,live actor/HP/foe/clock/phase/item/door/save writes,reset,reseed,merge,resurrection,auto aim or pathfinder. All three Foot patrols were actually defeated before this checkpoint. Normal E/START/cardinal directions/real doorway and safe Lake arrival reload. Separate offscreen sign drawing is a rendering fixture,not native campaign or blind-human fun/FPS evidence.'};
 let page;const modules=new Map();
 try{
  page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.stack));page.on('response',response=>{const u=new URL(response.url()),name=u.pathname.split('/').at(-1);if(graph[name]){if(!modules.has(name))modules.set(name,new Set());modules.get(name).add(name+u.search);}});
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000});
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-sign288':'sign288')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),source);result.initialWholeExact=true;
  const select={close:'#closeBook',start:'#journal',inspect:'#inspect',up:'[data-face=up]',right:'[data-face=right]',left:'[data-face=left]',down:'[data-face=down]'},keys={inspect:'KeyE',up:'ArrowUp',right:'ArrowRight',left:'ArrowLeft',down:'ArrowDown'};
  async function input(name,after=0){result.inputs.push({name,wall:Date.now()});if(mode.mobile)await page.locator(select[name]).tap();else if(keys[name])await page.keyboard.press(keys[name]);else await page.locator(select[name]).click();if(after)await page.waitForTimeout(after);}
  await input('close',60);
  // Walk around the real solid post to the normal southern road approach.
  // The last upward turn stops at its collision; it does not pass through it.
  for(const face of ['left','down','down','right','up'])await input(face,220);
  const readBase=await saved();assert.equal(readBase.scene,'foot');assert.deepEqual(readBase.p,{x:17,y:9});assert.equal(readBase.face,'up');
  await input('inspect',70);
  const note=await page.locator('#fieldNotice').evaluate(e=>{const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};};return{text:e.innerText,hidden:e.hidden,fit:e.dataset.fit,box:rect(e),field:rect(document.querySelector('#field')),controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].map(rect).filter(r=>r.w&&r.h)};});
  result.note=note;assert.equal(note.hidden,false);assert.equal(note.fit,'true');
  assert.match(note.text,/에르피엔 광장/);assert.match(note.text,/무너진 돌길/);
  if(plan.version==='after')assert.match(note.text,/↑ 북쪽\s+정령호수/);else assert.doesNotMatch(note.text,/정령호수/);
  const inside=(a,b)=>a.x>=b.x-.1&&a.y>=b.y-.1&&a.x+a.w<=b.x+b.w+.1&&a.y+a.h<=b.y+b.h+.1,overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  assert.ok(inside(note.box,note.field));assert.ok(note.controls.every(c=>!overlap(note.box,c)),'all text and real controls clear');
  await page.screenshot({path:dir+'/junction.png'});await input('start',30);await page.locator('#book[open]').waitFor();result.readWhole=await saved();assert.deepEqual(result.readWhole,readBase,'reading changes no campaign field');
  await input('close');
  for(const face of ['left','up','up','up','up','right','right','right','right','right','right']){
   const before=await saved();assert.equal(before.scene,'foot');await input(face,220);const after=await saved();result.inputs.push({step:face,before:{scene:before.scene,p:before.p},after:{scene:after.scene,p:after.p}});
   assert.ok(before.scene!==after.scene||before.p.x!==after.p.x||before.p.y!==after.p.y,'normal route step must really move');
  }
  const arrival=await saved();assert.equal(arrival.scene,'lake');assert.deepEqual(arrival.p,{x:2,y:11});assert.equal(arrival.face,'right');
  await input('start',30);await page.locator('#book[open]').waitFor();result.save=await saved();
  for(const k of ['hp','owned','upgrades','equipped','previous','purse','water','root'])assert.deepEqual(result.save[k],source[k],k+' preserved on the normal lake route');
  await page.reload();await ready();
  if(!await page.locator('#book').evaluate(e=>e.open))await input('start',30);
  await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),result.save);result.safeWholeReloadExact=true;
  // Real Canvas fixture: unchanged posts, every live ribbon variant, at a fixed
  // native foot. It never touches the running engine, storage or game clock.
  result.posts=await page.evaluate(async ({worldURL,artURL})=>{
   const {SCENES}=await import('./'+worldURL),{drawSignpost}=await import('./'+artURL),rows=[];
   for(const map of Object.values(SCENES))for(const post of map.props.filter(p=>p.kind==='roadSign'))for(let active=-1;active<post.arms.length;active++){
    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=160;const c=canvas.getContext('2d');drawSignpost(c,post,active<0?null:post.arms[active],80,120);
    const data=c.getImageData(0,0,160,160).data;let l=160,t=160,r=-1,b=-1;for(let y=0;y<160;y++)for(let x=0;x<160;x++)if(data[(y*160+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
    rows.push({id:map.id+'/'+post.x+','+post.y+'/'+active,scene:map.id,x:post.x,y:post.y,arms:post.arms.map(a=>({to:a.door.to,face:a.face,stamp:a.stamp})),active,bounds:{l,t,r,b},png:canvas.toDataURL()});
   }return rows;
  },{worldURL:graph['worldtree-journey-world.js'].url,artURL:graph['worldtree-waymark-art.js'].url});
  for(const row of result.posts){const data=Buffer.from(row.png.split(',')[1],'base64');row.sha256=createHash('sha256').update(data).digest('hex');if(row.scene==='foot'&&row.active===-1){await fs.writeFile(dir+'/post-'+row.x+'-'+row.y+'.png',data);}delete row.png;assert.ok(row.bounds.l>0&&row.bounds.t>0&&row.bounds.r<159&&row.bounds.b<159,'complete fixed-foot sprite fits rendering fixture');}
  assert.equal(modules.size,145);for(const[name,urls]of modules){assert.equal(urls.size,1,name);assert.ok(urls.has(graph[name].url),name);}
  result.canonicalModules=modules.size;result.moduleURLs=Object.fromEntries([...modules].map(([n,u])=>[n,[...u]]));assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(error){result.failure=error.stack;process.exitCode=1;if(page)try{await page.screenshot({path:dir+'/failure.png'});}catch{}}
 const video=page?.video();await ctx.close();if(video){result.video=await video.path();await fs.copyFile(result.video,dir+'/replay.webm');}
 await fs.writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');bank.history.push({id:plan.id,dir,ok:result.ok,failure:result.failure});bank.rows=bank.rows.filter(row=>row.id!==plan.id);bank.rows.push(result);
 await fs.writeFile(root+'/sign-ui.json',JSON.stringify(bank,null,2)+'\n');console.log(JSON.stringify({id:plan.id,ok:result.ok,failure:result.failure,canonical:result.canonicalModules,dir}));if(!result.ok)break;
 }}finally{await browser.close();}
if(bank.rows.length===plans.length&&bank.rows.every(row=>row.ok)){
 const pairs=[];for(const mode of Object.keys(modes)){
  const before=bank.rows.find(r=>r.id==='before-'+mode),after=bank.rows.find(r=>r.id==='after-'+mode);assert.deepEqual(after.readWhole,before.readWhole);assert.deepEqual(after.save,before.save);
  const old=before.posts.filter(p=>p.scene!=='foot'),next=after.posts.filter(p=>p.scene!=='foot');assert.deepEqual(next,old,'every unchanged sign and ribbon retains all native pixels');
  const foot=after.posts.find(p=>p.scene==='foot'&&p.active===-1);assert.equal(foot.arms.length,3);assert.ok(foot.bounds.b-foot.bounds.t>=65,'third board and original stem remain complete');pairs.push({mode,readWholeExact:true,arrivalWholeExact:true,unchangedSignVariantsExact:old.length,completeThreeBoardPost:true});
 }await fs.writeFile(root+'/ui-comparisons.json',JSON.stringify({contexts:6,pairs,safeWholeReloads:6,canonicalModulesEach:145},null,2)+'\n');console.log(JSON.stringify({allPass:true,contexts:6,wholePairs:3,safeWholeReloads:6}));
}
