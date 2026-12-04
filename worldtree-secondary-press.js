// Browsers need not synthesize a click for a second simultaneous touch.
// Keep ordinary primary clicks/scrolling and keyboard activation native.
export function secondaryButtons(root,heldButtons){
 const pending=new WeakMap(),contacts=new Map();
 const buttonAt=e=>e.target?.closest?.('button');
 root.addEventListener('pointerdown',e=>{
  const button=buttonAt(e);if(!button||!root.contains(button))return;
  if(e.isPrimary||e.pointerType!=='touch'){pending.delete(button);return;}
  if(e.button!==0||button.disabled||button.matches(heldButtons))return;
  const contact={button,x:e.clientX,y:e.clientY,canceled:false};
  pending.set(button,contact);contacts.set(e.pointerId,contact);
 },true);
 root.addEventListener('click',e=>{
  const button=buttonAt(e);
  if(button&&pending.has(button)&&(e.detail>0||e.pointerType==='touch')){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 addEventListener('pointermove',e=>{
  const contact=contacts.get(e.pointerId);
  if(contact&&Math.hypot(e.clientX-contact.x,e.clientY-contact.y)>10)contact.canceled=true;
 },true);
 function release(e,activate){
  const contact=contacts.get(e.pointerId);if(!contact)return;contacts.delete(e.pointerId);
  const button=contact.button;
  // Match ordinary button release semantics; a drag/scroll is not a selection.
  if(activate&&!contact.canceled&&!button.disabled&&root.contains(button)&&
   document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===button){
   e.preventDefault();button.focus({preventScroll:true});button.click();
  }
  // Also cover browsers that deliver a delayed compatibility click on release.
  setTimeout(()=>{if(pending.get(contact.button)===contact)pending.delete(contact.button);},650);
 }
 addEventListener('pointerup',e=>release(e,true),true);
 addEventListener('pointercancel',e=>release(e,false),true);
 addEventListener('blur',()=>{for(const id of contacts.keys())release({pointerId:id},false);});
}
