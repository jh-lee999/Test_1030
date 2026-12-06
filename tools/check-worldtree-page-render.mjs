import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.OUTPUT_DIR);assert.ok(process.env.EARNED_ENTRY);
const out=process.env.OUTPUT_DIR,earned=JSON.parse(await readFile(process.env.EARNED_ENTRY,'utf8')),key='butter.elias-treasures.v1';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const[id,width,height,touch,reduced]of[['keys',960,640,false,false],['small',360,640,true,false],['quiet',568,320,true,true]]){
 const pair=[];
 for(const[side,base,version]of[['before',process.env.BEFORE_BASE||'http://127.0.0.1:4341/',process.env.BEFORE_VERSION||'quickbow173'],['after',process.env.AFTER_BASE||'http://127.0.0.1:4178/',process.env.AFTER_VERSION||'pageview174']]){
  const c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:reduced?'reduce':'no-preference'});
  await c.addInitScript(({key,earned})=>{localStorage.setItem(key,JSON.stringify(earned));},{key,earned});const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   await p.goto(base+'worldtree.html?v='+version+'&book=notes');await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#book').waitFor();
   const result=await p.evaluate(async({version,earned,width,height,compositorFree})=>{
    const {renderer,createArtLibrary}=await import('./worldtree-journey-art.js?v='+version),{game,progress}=await import('./worldtree-journey.js?v=quickbow173');
    await document.fonts.ready;const art=createArtLibrary(),canvas=document.createElement('canvas');canvas.id='isolated-page-fixture';Object.assign(canvas.style,{position:'fixed',left:'0',top:'0',width:width+'px',height:height+'px',zIndex:'-1'});document.body.append(canvas);
    const fixtures=[{id:'hall-closed',scene:'archiveHall',p:{x:12,y:13},archive:{water:false,print:false,clasps:0}},{id:'hall-open',scene:'archiveHall',p:{x:20,y:8}},
     {id:'water-low',scene:'rainStacks',p:{x:12,y:10},archive:{high:false}},{id:'water-high',scene:'rainStacks',p:{x:12,y:6},archive:{high:true}}];
    for(const phase of ['track','poise','ground'])fixtures.push({id:'press-'+phase,scene:'letterpress',p:{x:15,y:8},archive:{print:false,clasps:0},phase});
    for(const mask of [0,2])for(const phase of ['idle','track','poise','open','ground'])fixtures.push({id:'book-'+mask+'-'+phase,scene:'firstLeaf',p:{x:8,y:9},archive:{clasps:mask},phase});
    fixtures.push({id:'book-before-first-binding-rise',scene:'firstLeaf',p:{x:8,y:9},archive:{clasps:0},phase:'rise'},
     {id:'book-complete',scene:'firstLeaf',p:{x:8,y:9},archive:{clasps:3}});
    const results=[];
    // These are explicit isolated renderer fixtures, never the running UI's
    // campaign object. They do not count as natural rooms or earned progress.
    for(const f of fixtures.filter(f=>!compositorFree||!f.phase)){
     const s=game({...earned,scene:f.scene,p:f.p,archive:{...earned.archive,...f.archive}});s.clock=3.375;
     if(f.phase)Object.assign(s.compositor,{phase:f.phase,since:3,until:4,from:{x:12,y:6},at:{x:8,y:8},aim:{x:8,y:8},rest:f.phase==='open'?0:null});
     await art.prepare(s);const state=JSON.stringify(progress(s)),draw=renderer(canvas,art),view=draw(s);if(JSON.stringify(progress(s))!==state)throw Error(f.id+': renderer mutated the fixture');
     const bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,digest=await crypto.subtle.digest('SHA-256',bytes);
     results.push({id:f.id,view,sha256:[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')});
    }
    canvas.remove();return results;
   },{version,earned,width,height,compositorFree:process.env.COMPOSITOR_FREE==='1'});assert.deepEqual(errors,[]);pair.push(result);await writeFile(out+'/'+id+'-'+side+'.json',JSON.stringify({isolatedFixtures:true,result,errors},null,2));
  }finally{await c.close();}
 }
 assert.deepEqual(pair[1],pair[0],id+': non-page phases and other library rooms retain their exact pixels/projection');records.push({id,fixtures:pair[0].length,equal:true});console.log(id+': '+pair[0].length+' isolated non-page pixel/projection pairs equal');
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({isolatedFixtures:true,compositorFree:process.env.COMPOSITOR_FREE==='1',records},null,2));
