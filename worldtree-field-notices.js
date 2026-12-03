import {speechLine} from './worldtree-speech.js?v=provisions75';
import {relic} from './worldtree-journey-world.js?v=provisions75';

const actions={staff:'휘두르기 · X로 등불 켜기/끄기',bow:'질주',sword:'검 사용',rope:'밧줄 던지기 · 고정',shroud:'수의 여미기',crown:'왕관 세우기'};
const shortNotes=new Map([
 ['버터가 숨을 고르고 길목에 다시 섰다. 보물과 열어 둔 길은 간직하고 있다.','길목에서 다시 시작 · 보물과 열린 길 유지'],
 ['버터가 수의의 깃을 풀었다.','수의 해제'],
 ['수의를 여미자 버터의 발소리가 안개에 묻힌다.','수의 착용'],
 ['버터가 왕관의 보석을 세웠다. 방향으로 빛을 겨누고 X로 내릴 수 있다.','반사 자세 · 방향으로 조준 / X 해제'],
 ['왕관을 바로 썼다.','반사 자세 해제'],
 ['돌판 위에 섰다. 방향을 고르고 활로 질주하면 판이 함께 밀린다.','돌판 위 · 활로 밀기 가능'],
 ['나무 접시에 2골드를 놓고 따끈한 우유빵을 챙겼다.','우유빵 +1 · 2골드 사용']
]);
// Only named residents speak. Signs, papers, controls and results have no speaker.
export function fieldNotice(text){
 const spoken=speechLine(text),plain=(spoken?spoken.aside:text).trim();
 if(!plain)return null;
 if(spoken&&/체력(?:이|을)? (?:가득|회복|찼)/.test(plain))return {body:'체력 회복',kind:'result'};
 const food=/^우유빵을 먹었다\. 체력 \+(\d+)$/.exec(plain);
 if(food)return {title:'우유빵',body:'체력 +'+food[1],icon:'bun',kind:'result'};
 const cache=/^(.+동전함)에서 동전을 챙겼다\. 골드 \+(\d+)$/.exec(plain);
 if(cache)return {title:cache[1],body:'골드 +'+cache[2],icon:'coin',kind:'result'};
 const freight=/운반 수당 \+(\d+)골드$/.exec(plain);
 if(freight)return {title:'광석 운반 수당',body:'골드 +'+freight[1],detail:'화물 승강기 열림',icon:'coin',kind:'result'};
 if(plain==='보온 보자기에 빵을 감쌌다. 이제 우유빵 한 개로 체력 3칸을 회복한다.')
  return {title:'보온 보자기',body:'우유빵 회복량 2 → 3칸',icon:'warmWrap',kind:'result'};
 const quote=/^([^“\n]+)“([^”]*)”([\s\S]*)$/.exec(plain);
 if(quote)return {title:quote[1].trim(),body:quote[2]+quote[3],kind:'reading'};
 return {body:shortNotes.get(plain)??plain,kind:/^골드 \+/.test(plain)?'result':'observation'};
}

export function fieldNotices(element,drawIcon){
 const title=element.querySelector('[data-notice-title]'),body=element.querySelector('[data-notice-body]'),key=element.querySelector('kbd'),detail=element.querySelector('[data-notice-detail]'),picture=element.querySelector('canvas');
 let state,record,gift,seenGift,last='',pictureId;
 function show(s,text,paused){
  if(state!==s){state=s;record=null;gift=null;seenGift=null;}
  if(!record||record.text!==text||record.notice!==s.notice)record={text,notice:s.notice,scene:s.scene};
  const event=s.events.findLast(e=>e.type==='acquire');
  if(event&&event!==seenGift){seenGift=event;gift={id:event.id,at:event.t,scene:s.scene,notice:s.notice};}
  if(gift&&(gift.scene!==s.scene||gift.notice!==s.notice||s.equipped!==gift.id||s.clock-gift.at>=4.2))gift=null;
  let note=record.scene===s.scene?fieldNotice(text):null;
  if(gift&&s.clock-gift.at>=.25){
   const item=relic(gift.id),remedy=s.owned.includes(item.remedy)?relic(item.remedy):null;
   note={kind:'treasure',icon:gift.id,title:item.name+' 획득',body:actions[gift.id],key:gift.id==='staff'?'Z':'X',detail:remedy?'부작용 상쇄 · '+remedy.short:''};
  }
  const growth=s.events.findLast(e=>e.type==='vigor'&&s.clock-e.t<3);
  if(growth)note={kind:'result',title:'최대 체력 +1',body:'체력이 모두 회복됐다. 정비반 옆문이 열린다.'};
  element.hidden=!note||paused;
  if(!note)return;
  const signature=JSON.stringify(note);
  if(signature!==last){
   last=signature;element.dataset.kind=note.kind;
   title.textContent=note.title??'';title.hidden=!note.title;body.textContent=note.body;
   key.textContent=note.key??'';key.hidden=!note.key;detail.textContent=note.detail??'';detail.hidden=!note.detail;
   picture.hidden=!note.icon;
   if(note.icon&&note.icon!==pictureId){drawIcon(picture,note.icon);pictureId=note.icon;}
  }
 }
 return {show};
}
