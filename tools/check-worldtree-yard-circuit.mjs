import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
// Whole earned circuit states and normal DOM inputs. Canvas hooks only observe
// the actual cabinet drawing; they never drive model state or gameplay clocks.
assert.ok(process.env.CHECKPOINT_DIR,'Pass the directory containing the four whole earned cabinet checkpoints');
const names={off:'yard-unlit-earned.json',one:'yard-cabinet-one-earned.json',other:'yard-cabinet-second-earned.json',both:'yard-cabinet-both-earned.json'},bits={off:0,one:1,other:2,both:3},seeds={};
for(const [name,file]of Object.entries(names)){
 const s=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+file,'utf8'));assert.equal(s.scene,'switchyard');assert.deepEqual(s.p,{x:5,y:6});assert.equal(s.trails.contacts,bits[name]);seeds[name]=s;
}
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-circuit142/native',base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
function observe(){
 window.yardCircuit={draws:0,last:null};const proto=CanvasRenderingContext2D.prototype,translate=proto.translate,fill=proto.fill,fillRect=proto.fillRect;
 const matches=(c,t)=>{const m=c.getTransform();return ['a','b','c','d','e','f'].every(k=>Math.abs(m[k]-t.matrix[k])<1e-8);};
 proto.translate=function(x,y){
  const result=translate.call(this,x,y);
  if(this.canvas.id==='field'&&x===192&&y===181){
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d}),a=point(0,0),b=point(45,31);
   window.yardCircuit.draws++;window.yardCircuit.last={matrix:{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e,f:m.f},bounds:{left:a.x,top:a.y,right:b.x,bottom:b.y},lit:0,unlit:0,bridgeWidth:null};
  }return result;
 };
 proto.fill=function(...args){
  const t=window.yardCircuit.last;if(this.canvas.id==='field'&&t&&matches(this,t)){if(this.fillStyle==='#f0dfaa')t.lit++;if(this.fillStyle==='#c1bea2')t.unlit++;}
  return fill.apply(this,args);
 };
 proto.fillRect=function(x,y,w,h){
  const t=window.yardCircuit.last;if(this.canvas.id==='field'&&t&&x===35&&y===21&&h===4&&matches(this,t))t.bridgeWidth=w;
  return fillRect.call(this,x,y,w,h);
 };
}
const modes={keys:{width:960,height:640},touch:{width:412,height:785},landscape:{width:785,height:412},reduced:{width:568,height:320},tiny:{width:360,height:740}};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(','))for(const state of (process.env.STATES||'off,one,other,both').split(',')){
 const phone=mode!=='keys',seed=seeds[state],ctx=await browser.newContext({viewport:modes[mode],hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(observe);await ctx.addInitScript(({key,seed})=>{if(!sessionStorage.getItem('circuit-earned')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('circuit-earned','yes');}},{key,seed});
 const p=await ctx.newPage(),errors=[],stances=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=sel=>phone?p.locator(sel).tap():p.locator(sel).click();
 async function direction(face,bump=false){
  const start=await raw(),[dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face];
  if(phone)await tap('[data-face="'+face+'"]');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  if(bump)await p.waitForTimeout(230);else await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:start.p.x+dx,y:start.p.y+dy});
  await ready();const next=await raw();assert.equal(next.scene,start.scene);assert.deepEqual(next.p,bump?start.p:{x:start.p.x+dx,y:start.p.y+dy});
 }
 async function inspect(){if(phone)await tap('#inspect');else await p.keyboard.press('KeyE');await p.waitForTimeout(180);}
 async function view(name){
  const trace=await p.evaluate(()=>{
   const controls=['.hud','.start','.pad','.thumb','#inspect'].map(sel=>document.querySelector(sel)?.getBoundingClientRect()).filter(r=>r?.width>0&&r.height>0).map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}));
   return {...window.yardCircuit,controls,width:innerWidth,height:innerHeight,speechHidden:document.getElementById('speech').hidden};
  });
  const action=trace.controls.at(-1);
  assert.ok(action.left>=0&&action.right<=trace.width&&action.top>=0&&action.bottom<=trace.height,'inspection label stays inside the viewport');
  if(before){assert.equal(trace.draws,0,'the previous cabinet did not draw this circuit');}
  else{
   assert.ok(trace.draws>0&&trace.last,'the circuit is actually painted before reading any text');const r=trace.last.bounds;
   const lit=state==='off'?0:state==='both'?2:1;
   assert.equal(trace.last.lit,lit);assert.equal(trace.last.unlit,2-lit);assert.equal(trace.last.bridgeWidth,state==='both'?7:2);
   assert.ok(r.left>=8&&r.right<=trace.width-8&&r.top>=8&&r.bottom<=trace.height-8,'complete circuit stays in the field');
   assert.ok(!trace.controls.some(c=>r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top),'circuit clears real controls');
  }
  assert.equal(trace.speechHidden,true,'mechanical inspection does not become character dialogue');
  await p.screenshot({path:out+'/'+mode+'-'+state+'-'+name+'.png'});stances.push({name,trace});return trace;
 }
 try{
  await p.goto(base+'worldtree.html?v=circuit142-native-'+mode+'-'+state);await ready();await p.waitForTimeout(120);assert.deepEqual(await raw(),seed);
  await view('before-reading');await direction('right',true);assert.match(await p.locator('#inspect').innerText(),before?/검수반 열어 보기/:/검수반 회로도 살피기/);
  const beforeRead=await raw();await inspect();assert.deepEqual(await raw(),beforeRead);const notice=await p.locator('#fieldNotice').innerText();
  assert.match(notice,before?{off:/기름 묻은 그림/,one:/검류계 한 개/,other:/검류계 한 개/,both:/두 검류계/}[state]:{off:/회로도/,one:/한쪽 회로/,other:/한쪽 회로/,both:/두 집전판/}[state]);await view('inspected');
  if(state==='both'){
   await direction('up');await direction('right');await p.waitForTimeout(100);await view('north');
   await direction('left');await direction('down');await direction('down');await direction('right');await p.waitForTimeout(100);await view('south');
   await direction('left');await direction('up');
  }
  const final=await raw();assert.equal(final.hp,seed.hp);assert.deepEqual(final.purse,seed.purse);assert.deepEqual(final.trails,seed.trails);assert.deepEqual(final.root,seed.root);assert.deepEqual(final.owned,seed.owned);
  await tap('#journal');const frozen=await raw();await p.waitForTimeout(220);assert.deepEqual(await raw(),frozen);
  await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  const result={mode,state,before,notice,stances,final,wholeReloadExact:true,errors};results.push(result);await writeFile(out+'/'+mode+'-'+state+'.json',JSON.stringify(result,null,2));console.log(JSON.stringify({mode,state,before,wholeReloadExact:true,stances:stances.length,errors}));
 }catch(error){await p.screenshot({path:out+'/'+mode+'-'+state+'-failure.png'});await writeFile(out+'/'+mode+'-'+state+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
