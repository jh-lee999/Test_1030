import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game} from '../worldtree-journey.js';
import {restPlaces} from '../worldtree-rest.js';

// A whole earned adventure supplies visited rooms. Only notebook inputs follow;
// the atlas wrapper observes actual marks without changing the model or clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned save with the bakery visited');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),s=game(earned),key='butter.elias-treasures.v1';
const all=[...s.seen].flatMap(scene=>restPlaces(s,scene).map(rest=>({scene,key:rest.key})));
const cases=process.env.ALL_RESTS?all:all.filter(rest=>rest.scene==='bakery');assert.ok(cases.length);
const before=!!process.env.BEFORE,selection=process.env.SELECT||'button';assert.ok(['button','marker'].includes(selection));
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-mapfocus149/native';
const configurations={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320],pad:[568,320]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||'keys,touch,small,landscape,reduced').split(',')){
 assert.ok(configurations[mode]);const [width,height]=configurations[mode],touch=!['keys','pad'].includes(mode);
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await context.addInitScript(({key,earned,pad})=>{
  if(!sessionStorage.getItem('map-rest-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('map-rest-earned','yes');}
  if(pad){
   window.mapPad={buttons:Array(17).fill(false),serial:0,consumed:0,polls:0};
   Object.defineProperty(navigator,'getGamepads',{value:()=>{const v=mapPad;v.polls++;v.consumed=v.serial;return[{id:'map-rest virtual standard pad',index:0,connected:true,mapping:'standard',axes:[0,0],buttons:v.buttons.map(pressed=>({pressed,touched:pressed,value:pressed?1:0})),timestamp:performance.now()}];}});
  }
 },{key,earned,pad:mode==='pad'});
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/worldtree-atlas.js*',async route=>{
  const response=await route.fetch(),source=await response.text();assert.ok(source.includes('export function drawLocalMap('));
  const body=source.replace('export function drawLocalMap(','function observedLocalMap(')+`
   export function drawLocalMap(...args){const marks=observedLocalMap(...args);window.mapRestView={place:args[2],selected:args[4],route:args[5],pinned:args[7],marks};return marks;}
  `;await route.fulfill({response,body});
 });
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const activate=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
 const active=()=>page.evaluate(()=>({id:document.activeElement.id,tag:document.activeElement.tagName,rest:document.activeElement.dataset.rest}));
 async function pad(button){
  for(const buttons of [[button],[]]){
   const sent=await page.evaluate(buttons=>{const v=mapPad;v.buttons=Array(17).fill(false);for(const b of buttons)v.buttons[b]=true;v.serial++;return{serial:v.serial,polls:v.polls};},buttons);
   await page.waitForFunction(sent=>mapPad.consumed>=sent.serial&&mapPad.polls>=sent.polls+2,sent,{timeout:6000});
  }
 }
 async function geometry(){return page.evaluate(()=>{
  const view=mapRestView,c=document.getElementById('localChart'),panel=document.getElementById('atlas'),r=c.getBoundingClientRect(),v=panel.getBoundingClientRect(),mark=view.marks.find(m=>m.rest===view.pinned.key);
  const x=r.left+mark.x*r.width/c.width,y=r.top+mark.y*r.height/c.height;
  return{...view,chart:{top:r.top,bottom:r.bottom,height:r.height},panel:{top:v.top,bottom:v.bottom,height:v.height},target:{x,y,visible:x>=v.left&&x<=v.right&&y>=v.top&&y<=v.bottom},scroll:panel.scrollTop};
 });}
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'mapfocus149')+'&book=map');await page.locator('main[aria-busy=false]').waitFor();await page.locator('#book[open]').waitFor();await page.bringToFront();assert.deepEqual(await raw(),earned);
  for(const [index,entry]of cases.entries()){
   if(index){await page.keyboard.press('Enter');await page.locator('#book[open]').waitFor();await page.getByRole('tab',{name:'지도',exact:true}).click();}
   await page.locator('#mapRoom').selectOption(entry.scene);const target='#restPlaces [data-rest="'+entry.key+'"]';
   if(selection==='marker'){
    await page.locator('#localChart').scrollIntoViewIfNeeded();
    const point=await page.evaluate(key=>{const c=document.getElementById('localChart'),r=c.getBoundingClientRect(),m=mapRestView.marks.find(m=>m.rest===key);return{x:r.left+m.x*r.width/c.width,y:r.top+m.y*r.height/c.height};},entry.key);
    if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
   }else if(touch)await activate(target);
   else{
    for(let n=0;n<24&&(await active()).rest!==entry.key;n++)await page.keyboard.press('Tab');assert.equal((await active()).rest,entry.key);
    if(mode==='pad')await pad(0);else await page.keyboard.press('Enter');
   }
   await page.locator('#book[open]').waitFor();const view=await geometry(),focus=await active(),record={mode,before,selection,...entry,view,focus,sourceAware:true,blindHuman:false};
   assert.equal(view.pinned.key,entry.key);assert.deepEqual(await raw(),earned,'map selection cannot heal, teleport or change the whole earned save');
   if(!before){
    assert.equal(focus.id,'localChart');assert.ok(view.target.visible,'the selected recovery mark remains in the scroll viewport');
    if(view.chart.height<=view.panel.height)assert.ok(view.chart.top>=view.panel.top-1&&view.chart.bottom<=view.panel.bottom+1,'the map fits inside the available panel');
   }else if(selection==='button')assert.equal(focus.tag,'BODY','old button redraw loses focus');
   const name=mode+'-'+index+'-'+entry.scene;await page.screenshot({path:out+'/'+name+'-selected.png'});
   if(mode==='pad'){
    await pad(13);record.afterDown=await active();
    if(before)assert.equal(record.afterDown.id,'closeBook');else assert.equal(record.afterDown.rest,entry.key);
    await page.screenshot({path:out+'/'+name+'-next-focus.png'});await pad(1);
   }else{
    await page.keyboard.press('Enter');record.enterClosed=!await page.locator('#book').evaluate(e=>e.open);
    if(!before)assert.ok(record.enterClosed,'Enter resumes the game after selecting a recovery map');
    else if(selection==='button'){assert.equal(record.enterClosed,false,'old lost focus ignores Enter');await page.keyboard.press('Escape');}
    else if(!record.enterClosed)await page.keyboard.press('Escape');
   }
   await page.locator('#book').waitFor({state:'hidden'});record.final=await raw();assert.deepEqual(record.final,earned);assert.deepEqual(errors,[]);record.errors=[...errors];results.push(record);
  }
  const saved=await raw();await page.reload();await page.locator('main[aria-busy=false]').waitFor();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
  console.log(mode+' '+selection+' '+cases.length+' recovery-map selections: '+(before?'baseline observed':'focus, map, close/navigation and exact save passed'));
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw().catch(()=>null),active:await active().catch(()=>null),view:await geometry().catch(()=>null),errors},null,2));throw error;}
 finally{await context.close();}
}await writeFile(out+'/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
