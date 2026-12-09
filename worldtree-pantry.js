import {supplyVendor,breadHealing,breadCount,breadCapacity,BREAD_COST,WRAP_COST} from './worldtree-journey-forage.js?v=landing249b';

export function pantryShop(dialog,{state,buy,icon,canOpen,pause,resume,changed}){
 const find=selector=>dialog.querySelector(selector),receipt=find('[data-receipt]');
 const bread=find('[data-buy=bread]'),wrap=find('[data-buy=wrap]'),close=find('[data-close]');
 function update(){
  const s=state(),count=breadCount(s),capacity=breadCapacity(s);
  const vendor=supplyVendor(s);find('#pantryHeading').textContent=vendor?.name??'진열품';
  wrap.closest('article').hidden=!vendor?.wrap;
  find('[data-wallet]').textContent='소지금 '+s.purse.gold+'골드';
  find('[data-bread]').textContent='체력 '+breadHealing(s)+'칸 회복 · 소지 '+count+' / '+capacity+'개';
  bread.textContent=count>=capacity?'빵이 가득 찼다':BREAD_COST+'골드 · 빵 한 개';
  bread.disabled=count>=capacity||s.purse.gold<BREAD_COST;
  wrap.textContent=s.purse.wrap?'보온 보자기 사용 중':WRAP_COST+'골드 · 보자기 구입';
  wrap.disabled=s.purse.wrap||s.purse.gold<WRAP_COST;
 }
 function purchase(item){
  if(!dialog.open)return;
  if(!supplyVendor(state())){dialog.close();return;}
  const bought=buy(item);update();
  receipt.textContent=bought?(item==='wrap'?'보온 보자기를 챙겼다. 지금 가진 빵도 체력 3칸을 회복한다.':'우유빵 한 개를 챙겼다.'):'물건과 소지금을 다시 확인해 보자.';
  changed(item,bought);
  if(document.activeElement?.disabled)close.focus();
 }
 const controls=()=>[bread,...(supplyVendor(state())?.wrap?[wrap]:[]),close].filter(button=>!button.disabled);
 function move(face){
  const list=controls(),dir=face==='left'||face==='up'?-1:1;
  list[(list.indexOf(document.activeElement)+dir+list.length)%list.length]?.focus();
 }
 const confirm=()=>{if(dialog.contains(document.activeElement))document.activeElement.click();};
 const cancel=()=>{if(dialog.open)dialog.close();};
 bread.onclick=()=>purchase('bread');wrap.onclick=()=>purchase('wrap');close.onclick=cancel;
 dialog.onclose=resume;
 return {
  isOpen:()=>dialog.open,cancel,move,confirm,
  open(){
   if(dialog.open||!canOpen()||!supplyVendor(state()))return false;
   pause();update();receipt.textContent='';icon(find('[data-picture=bread]'),'bun');icon(find('[data-picture=wrap]'),'warmWrap');
   dialog.showModal();controls()[0]?.focus();return true;
  },
  keyboard(e){
   if(!dialog.open)return false;
   const faces={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
   if(faces[e.code]){e.preventDefault();if(!e.repeat)move(faces[e.code]);}
   else if(e.code==='KeyZ'){e.preventDefault();if(!e.repeat)confirm();}
   return true;
  }
 };
}
