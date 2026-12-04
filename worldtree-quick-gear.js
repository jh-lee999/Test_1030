import {TREASURES,relic} from './worldtree-journey-world.js?v=quickstaff101';

export function quickGear({dialog,trigger,choices,close,icon,state,canOpen,pause,resume,wear}){
 let picked=null,gesture=null;
 const isOpen=()=>dialog.open;
 const buttons=()=>[...choices.querySelectorAll('button')];
 function select(id,focus=true){
  const chosen=buttons().find(b=>b.dataset.relic===id);if(!chosen)return;
  picked=id;
  for(const b of buttons())b.dataset.marked=String(b===chosen);
  if(focus)chosen.focus({preventScroll:true});
 }
 function closeTray(id){
  if(!dialog.open)return;
  gesture=null;if(id&&state().owned.includes(id))wear(id);
  dialog.close();
 }
 function place(){
  if(!dialog.open)return;
  const r=trigger.getBoundingClientRect(),box=dialog.getBoundingClientRect(),gap=7;
  const x=Math.max(gap,Math.min(innerWidth-box.width-gap,r.right-box.width*.62));
  const y=Math.max(gap,Math.min(innerHeight-box.height-gap,r.bottom+6));
  dialog.style.left=Math.round(x)+'px';dialog.style.top=Math.round(y)+'px';
 }
 function open(){
  const s=state();if(dialog.open||!canOpen()||s.owned.length<2)return false;
  choices.replaceChildren(...s.owned.map(id=>{
   const item=relic(id),b=document.createElement('button'),cv=document.createElement('canvas'),label=document.createElement('span'),key=document.createElement('kbd');
   cv.width=cv.height=40;cv.setAttribute('aria-hidden','true');icon(cv,id);
   b.type='button';b.dataset.relic=id;b.setAttribute('aria-pressed',String(id===s.equipped));b.setAttribute('aria-label',item.name+(id===s.equipped?' · 장착 중':' 장착'));
   label.textContent=item.short;key.textContent=String(TREASURES.indexOf(item)+1);key.setAttribute('aria-hidden','true');
   b.append(cv,label,key);b.onclick=()=>closeTray(id);b.onfocus=()=>select(id,false);return b;
  }));
  choices.style.setProperty('--columns',Math.min(3,s.owned.length));
  pause();dialog.showModal();place();select(s.equipped);trigger.setAttribute('aria-expanded','true');return true;
 }
 function targetAt(x,y){return document.elementFromPoint(x,y)?.closest('#quickChoices button')?.dataset.relic;}
 trigger.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||!open())return;
  e.preventDefault();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  dialog.setPointerCapture(e.pointerId);
 };
 trigger.onclick=e=>{if(!dialog.open&&e.detail===0)open();};
 dialog.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id)return;
  if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>6)gesture.dragged=true;
  const id=targetAt(e.clientX,e.clientY);if(id)select(id,false);
 });
 dialog.addEventListener('pointerup',e=>{
  if(e.pointerId!==gesture?.id)return;
  e.preventDefault();const dragged=gesture.dragged,id=targetAt(e.clientX,e.clientY);gesture=null;
  if(dialog.hasPointerCapture(e.pointerId))dialog.releasePointerCapture(e.pointerId);
  if(dragged)closeTray(id);
 });
 dialog.addEventListener('pointercancel',e=>{if(e.pointerId===gesture?.id)closeTray();});
 dialog.addEventListener('lostpointercapture',e=>{if(e.pointerId===gesture?.id)closeTray();});
 dialog.addEventListener('pointerdown',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeTray();
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeTray();});
 dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');gesture=null;resume();});
 close.onclick=()=>closeTray();
 addEventListener('resize',place);
 function move(face){
  if(!dialog.open)return;
  const owned=state().owned,cols=Math.min(3,owned.length),i=Math.max(0,owned.indexOf(picked)),row=Math.floor(i/cols),col=i%cols;
  const rowStart=row*cols,rowWidth=Math.min(cols,owned.length-rowStart),lastRow=Math.ceil(owned.length/cols)-1;
  let target;
  if(face==='left'||face==='right')target=rowStart+(col+(face==='right'?1:-1)+rowWidth)%rowWidth;
  else if(lastRow){const other=row===0?lastRow:0;target=Math.min(other*cols+col,owned.length-1);}
  else target=i;
  select(owned[target]);
 }
 function keyboard(e){
  if(!dialog.open)return false;
  const index=/^(?:Digit|Numpad)([1-6])$/.exec(e.code),f={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}[e.code];
  if(e.code==='Tab')return true; // Native dialog keeps normal keyboard focus inside.
  e.preventDefault();if(e.repeat)return true;
  if(f)move(f);
  else if(index){const item=TREASURES[Number(index[1])-1];if(state().owned.includes(item.id))closeTray(item.id);}
  else if(['Escape','KeyC','KeyM'].includes(e.code)||['Enter','Space','NumpadEnter'].includes(e.code)&&document.activeElement===close)closeTray();
  else if(['Enter','Space','KeyX','NumpadEnter'].includes(e.code))closeTray(picked);
  return true;
 }
 return {open,isOpen,move,confirm:()=>closeTray(picked),cancel:()=>closeTray(),keyboard};
}
