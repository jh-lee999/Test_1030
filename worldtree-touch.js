// Cardinal movement uses the entire pad, including the gaps between arrows.
// A small neutral centre and angular hysteresis keep thumb drift from chattering.
export function padDirection(rect,x,y,previous=null){
 const dx=x-rect.left-rect.width/2,dy=y-rect.top-rect.height/2;
 const ax=Math.abs(dx),ay=Math.abs(dy),dead=Math.min(rect.width,rect.height)*.10;
 if(Math.hypot(dx,dy)<dead)return null;
 const horizontal=dx<0?'left':'right',vertical=dy<0?'up':'down';
 if(previous===horizontal&&ax>=ay*.78)return horizontal;
 if(previous===vertical&&ay>=ax*.78)return vertical;
 return ax>ay?horizontal:vertical;
}
export function bindTouchControls(pad,thumb,{direction,attack,action,release,capture}){
 let mover=null,face=null;const actions=new Map();
 const command=button=>button?.dataset.command;
 const buttonAt=(x,y)=>{const b=document.elementFromPoint(x,y)?.closest('button');return b&&thumb.contains(b)&&!b.disabled&&!b.hidden?b:null;};
 const inside=(el,x,y,gap=0)=>{const r=el.getBoundingClientRect();return x>=r.left-gap&&x<=r.right+gap&&y>=r.top-gap&&y<=r.bottom+gap;};
 const paint=()=>{
  pad.dataset.active=String(mover!==null);pad.dataset.direction=face??'';
  for(const b of thumb.querySelectorAll('button'))b.dataset.held=String([...actions.values()].includes(b));
 };
 function steer(e){
  const rect=pad.getBoundingClientRect(),next=padDirection(rect,e.clientX,e.clientY,face);
  pad.style.setProperty('--stick-x',Math.max(-20,Math.min(20,(e.clientX-rect.left-rect.width/2)*.35))+'px');
  pad.style.setProperty('--stick-y',Math.max(-20,Math.min(20,(e.clientY-rect.top-rect.height/2)*.35))+'px');
  if(next!==face){face=next;if(face)direction(e.pointerId,face);else release(e.pointerId,true);paint();}
 }
 function change(id,button){
  const old=actions.get(id);if(old===button)return;
  if(old)release(id,true);actions.set(id,button);paint();
  const cmd=command(button);if(cmd==='attack')attack(id);else if(cmd)action(cmd);
 }
 function end(id,cancel=false){
  if(id===mover){mover=null;face=null;pad.style.removeProperty('--stick-x');pad.style.removeProperty('--stick-y');release(id,cancel);}
  if(actions.has(id)){actions.delete(id);release(id,cancel);}paint();
 }
 pad.addEventListener('pointerdown',e=>{
  if(e.button!==0||mover!==null)return;e.preventDefault();mover=e.pointerId;face=null;
  pad.setPointerCapture(mover);capture(mover);steer(e);paint();
 });
 pad.addEventListener('pointermove',e=>{if(e.pointerId===mover){e.preventDefault();steer(e);}});
 thumb.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');if(e.button!==0||!b||b.disabled||b.hidden||!command(b))return;
  e.preventDefault();thumb.setPointerCapture(e.pointerId);capture(e.pointerId);actions.set(e.pointerId,null);change(e.pointerId,b);
 });
 thumb.addEventListener('pointermove',e=>{
  if(!actions.has(e.pointerId))return;e.preventDefault();const b=buttonAt(e.clientX,e.clientY);
  // Keep a held attack across the narrow gap; entering another button switches
  // it immediately. Leaving the cluster deliberately releases it.
  if(b)change(e.pointerId,b);else if(!inside(thumb,e.clientX,e.clientY,20))change(e.pointerId,null);
 });
 for(const el of [pad,thumb]){
  el.addEventListener('pointerup',e=>end(e.pointerId));
  el.addEventListener('pointercancel',e=>end(e.pointerId,true));
  el.addEventListener('lostpointercapture',e=>end(e.pointerId,true));
 }
 for(const b of thumb.querySelectorAll('button'))b.onclick=e=>{if(e.detail===0&&command(b))action(command(b));};
 return {reset(){
  const ids=[...actions.keys(),...(mover===null?[]:[mover])];
  for(const id of ids){end(id,true);for(const el of [pad,thumb])if(el.hasPointerCapture(id))el.releasePointerCapture(id);}
 }};
}
