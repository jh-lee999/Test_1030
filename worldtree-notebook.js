import {oldHome} from './worldtree-neti.js?v=home100';
import {frontierFrame} from './worldtree-frontier-art.js?v=secrets194b';
import {stroke,polygon} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {icon} from './worldtree-journey-art.js?v=discovery195';

const groups=[
 ['모나티엄',['rehearse','mine','발굴 유적'],['sentryTrial','sentry','정비실의 폭주한 드론'],['staffTrial','staff','지팡이 등불과 어두운 동굴'],['netiTrial','oldhome',oldHome],['chuteTrial','chute','정비교 광석 배출구'],['roadTrial','roads','화물 수로 샛길'],['yardTrial','yard','화물 검수 선로'],['patrolTrial','patrol','모나티엄 순찰대'],['freightTrial','freight','광석 승강기']],
 ['정령산',['riverTrial','lake','정령호수'],['sluiceTrial','sluice','돌수문 · 검과 지팡이'],['caveTrial','cave','가비아의 동굴'],['passTrial','pass','정령산 고갯돌'],['cragTrial','crag','정령산 비탈 돌판']],
 ['벨리티엔',['libraryTrial','library','불탄 마녀 도서관'],['folioTrial','folio','금서 열람실'],['witchTrial','witch','마녀 왕궁'],['reliefTrial','relief','포셔의 약수레']],
 ['유령 늪',['marshTrial','marsh','유령들의 재봉소']],
 ['에르피엔',['trailheadTrial','trailhead','광장의 첫 갈림길'],['orchardTrial','orchard','과수원 널다리'],['fieldTrial','field','에슈르의 빵수레'],['palaceTrial','palace','에르핀의 왕궁'],['glassTrial','glass','안뜰의 겹유리 수레']],
 ['세계수 교단',['rootsTrial','roots','교단 지하'],['urosTrial','uros','프론티어 우로스'],['thornTrial','thorn','우로스의 가시 지팡이']]
];
const souvenirs={sentry:'bow',oldhome:'bow',chute:'bow',library:'rope',folio:'sword',trailhead:'staff',staff:'staff',orchard:'sling',mine:'bow',roads:'bow',yard:'staff',patrol:'bow',freight:'bow',lake:'sword',sluice:'sword',cave:'bow',pass:'sword',crag:'sword',witch:'rope',relief:'rope',marsh:'shroud',field:'sword',palace:'crown',glass:'crown',roots:'uros',uros:'uros',thorn:'uros'};
const regional={hub:4,palace:4,lake:1,falls:1,foot:1,belitien:2,witchpalace:2,witch:2,marsh:3,chapel:5,cellar:5,root:5};
export function practiceIndex(el,launch){
 const select=el('practiceRegion'),choices=el('trialChoices');let active=null,lastRegion=null;
 const items=[];
 for(const [i,[area,...places]] of groups.entries()){
  const option=document.createElement('option');option.value=String(i);option.textContent=area;select.append(option);
  for(const [id,trial,title] of places){
   const b=document.createElement('button');b.id=id;b.type='button';b.textContent=title;choices.append(b);
   b.onclick=()=>launch(active&&id==='rehearse'?null:trial);items.push({i,id,title,b});
  }
 }
 function show(){
  for(const {i,b,id,title} of items){
   b.hidden=active?id!=='rehearse':i!==select.selectedIndex;
   if(id==='rehearse')b.textContent=active?'원래 모험으로':title;
  }
 }
 select.onchange=()=>{lastRegion=select.selectedIndex;show();};
 return {
  begin(region,trial,finished=false){
   el('practicePages').hidden=!trial&&!finished;
   active=trial;select.selectedIndex=lastRegion??(regional[region]??0);el('practicePicker').hidden=!!trial;
   el('practiceMenu').hidden=!!trial;el('practicePages').open=!!trial;show();
  },
  leaf(trial){
   if(!trial)return null;
   for(const [area,...places] of groups){
    const item=places.find(([,key])=>key===trial);if(item)return {title:item[2],place:area+' · 구간 체험',image:souvenirs[trial]};
   }
   return null;
  },
  turn(direction){
   if(document.activeElement!==select||active)return false;
   select.selectedIndex=(select.selectedIndex+direction+groups.length)%groups.length;select.onchange();return true;
  }
 };
}
export function chapterIllustration(cv,art,emblem){
 cv.dataset.emblem=emblem;
 if(emblem!=='uros'&&emblem!=='bud'){icon(cv,art,emblem);return;}
 const c=cv.getContext('2d'),w=cv.width,h=cv.height;c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
 if(emblem==='uros'){
  if(art.uros){frontierFrame(c,art,w/2,h-3,w,'down',0,{quiet:true});return;}
  // The diadem remains legible while the late-chapter portrait arrives.
  icon(cv,art,'crown');art.ensureUros().then(ok=>{if(ok&&cv.dataset.emblem==='uros')chapterIllustration(cv,art,'uros');});return;
 }
 if(art.roots){c.drawImage(art.roots,96,192,96,96,0,0,w,h);return;}
 stroke(c,[[29,50],[31,38],[30,29],[32,20]],'#82684c',4);
 polygon(c,[[30,35],[21,35],[12,30],[8,23],[19,23],[27,27],[31,32]],'#9cae79','#718963');
 polygon(c,[[30,29],[31,20],[38,14],[51,11],[48,20],[37,27]],'#bdcb8d','#82996c');
 stroke(c,[[31,28],[38,20],[46,15]],'#e0dfaa');
}
