import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {maxHealth} from '../worldtree-health.js';
// Whole earned lake return, source-aware walking, native controls and read-only
// DOM/Canvas observations. Never replace a live health value, actor or clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole normally earned injured lake-return save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
assert.equal(earned.scene,'lake');assert.ok(earned.owned.includes('sword'));assert.ok(earned.water.spring);assert.ok(earned.hp<maxHealth(game(earned)));
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-lakerest113/native';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('lake-rest-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('lake-rest-seeded','yes');}
  const draw=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fill;let ground;
  window.lakeRestPaint=[];window.lakeNPC=null;
  CanvasRenderingContext2D.prototype.drawImage=function(src,...a){const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)ground=this.getTransform();
   if(src instanceof HTMLImageElement&&src.src.includes('journey-npcs')&&a.length===8&&a[1]>=192&&a[1]<384)window.lakeNPC={image:src,a,m:Array.from(this.getTransform().toFloat64Array()),canvas:this.canvas};
   return result;
  };
  CanvasRenderingContext2D.prototype.fill=function(...a){const result=fill.apply(this,a);
   if(this.canvas.id==='field'&&ground&&this.fillStyle==='#c87970'){
    const m=this.getTransform(),box=this.canvas.getBoundingClientRect(),d=this.canvas.width/box.width,x=(m.e-ground.e)/ground.a,y=(m.f-ground.f)/ground.d;
    if(Math.abs(x-(19.5*32+20))<1&&Math.abs(y-(9.85*32-14))<1)window.lakeRestPaint.push({x,y,sx:box.left+m.e/d,sy:box.top+m.f/d,at:performance.now()});
   }return result;
  };
 },{earned,key});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=l=>touch?l.tap():l.click();
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy)},{timeout:3000});await p.waitForTimeout(solid?110:50);}
 async function go(x,y){const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;for(const[p,route]of q){if(p.x===x&&p.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:p.x+dx,y:p.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES.lake.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}assert.ok(path);for(const f of path)await step(f);}
 async function inspect(){if(touch)await tap(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(150);}
 try{
  await p.goto(base+'worldtree.html?v=lakerest113');await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  await tap(p.locator('#journal'));await tap(p.getByRole('tab',{name:'지도',exact:true}));await tap(p.locator('#localView'));
  if(before){assert.ok(await p.locator('#mapRest').isHidden());assert.equal(await p.locator('#restPlaces button').count(),0);}
  else{const target=p.locator('[data-rest="naia/19,9"]');assert.ok(await target.isVisible());await tap(target);assert.match(await p.locator('#routeInk').innerText(),/나이아|호숫물/);}
  assert.deepEqual(await raw(),earned,'reading and pinning the recovery route never heals or changes progression');await p.screenshot({path:out+'/'+mode+'-map.png'});await tap(p.locator('#closeBook'));
  await go(18,9);await step('right',true);const approached=await raw();assert.equal(approached.hp,earned.hp);
  const label=await p.locator('#inspect').innerText();if(!before)assert.match(label,/대화.*회복/);
  const marks=await p.evaluate(()=>window.lakeRestPaint);assert.equal(marks.length>0,!before,'the actual field heart beside Naia follows the existing injury rule');
  const pixels=await p.evaluate(()=>{
   const n=window.lakeNPC;const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.drawImage(n.image,...n.a.slice(0,4),0,0,64,64);const alpha=ctx.getImageData(0,0,64,64).data,r=n.canvas.getBoundingClientRect(),d=n.canvas.width/r.width;
   const controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>({name:e.id||e.className,r:e.getBoundingClientRect()}));let opaque=0,covered=0;
   for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(alpha[(y*64+x)*4+3]>=200){opaque++;const u=n.a[4]+(x+.5)/64*n.a[6],v=n.a[5]+(y+.5)/64*n.a[7],sx=r.left+(n.m[0]*u+n.m[4]*v+n.m[12])/d,sy=r.top+(n.m[1]*u+n.m[5]*v+n.m[13])/d;
    if(controls.some(c=>sx>c.r.left+1&&sx<c.r.right-1&&sy>c.r.top+1&&sy<c.r.bottom-1))covered++;
   }return {opaque,covered};
  });assert.equal(pixels.covered,0,'the real NPC source pixels remain outside the controls');await p.screenshot({path:out+'/'+mode+'-near.png'});
  await inspect();const healed=await raw();assert.equal(healed.hp,maxHealth(game(earned)));assert.deepEqual({...healed,hp:approached.hp},approached,'this existing return conversation changes only health in the whole persistent save');
  await p.screenshot({path:out+'/'+mode+'-healed.png'});const speech=await p.locator('#speech').innerText();assert.match(speech,/나이아/);assert.match(speech,/호숫물/);
  await inspect();assert.deepEqual(await raw(),healed,'full HP talk cannot charge, award or change the saved progress');await tap(p.locator('#journal'));const still=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(180);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),still);
  await p.reload();await ready();assert.deepEqual(await raw(),healed);await tap(p.locator('#journal'));assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(healed,null,2));await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({before,earned,approached,label,marks,pixels,healed,speech,errors},null,2));console.log(mode+': '+(before?'missing lake rest listing reproduced':'real map target and injured-field heart')+' → native Naia conversation → existing heal only → full talk/pause/whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
