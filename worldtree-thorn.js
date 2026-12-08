import {DIRECTIONS,same} from './worldtree-world.js?v=relic23';
import {towards} from './worldtree-facing.js?v=turn11';
import {firstCover} from './worldtree-patrol.js?v=utility204';
import {refined} from './worldtree-treasure-growth.js?v=utility204';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const round=p=>({x:Math.round(p.x),y:Math.round(p.y)});
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const cap=u=>Math.min(1,Math.max(0,u));
const tag=(s,type,at,more={})=>s.events.push({type,at:{...at},t:s.clock,...more});
export const forkPhases=new Set(['forkWind','forkAir','forkGround','forkBack','forkPull']);
function set(s,phase,seconds){const b=s.uros;b.phase=phase;b.since=s.clock;b.until=s.clock+seconds;}
const obstruction=(m,p)=>m.tiles[p.y]?.[p.x]!=='.'||m.props.some(o=>same(o,p));
function landing(map,origin,target){
 const span=distance(origin,target),end=mix(origin,target,Math.min(1,6.5/(span||1)));
 const hit=firstCover(origin,end,p=>obstruction(map,p));
 const desired=round(hit?mix(origin,hit,Math.max(0,1-.38/(distance(origin,hit)||1))):end);
 if(!obstruction(map,desired)&&!map.exits.some(e=>same(e,desired)))return desired;
 return Object.values(DIRECTIONS).map(([dx,dy])=>({x:desired.x+dx,y:desired.y+dy})).filter(p=>!obstruction(map,p)&&!map.exits.some(e=>same(e,p)))
  .sort((a,b)=>distance(a,origin)-distance(b,origin))[0]??round(origin);
}
export function beginFork(s,map,at,target){
 const b=s.uros;b.pin={origin:{...at},at:landing(map,at,target),hooked:false,post:null,posts:[]};
 b.face=towards(target.x-at.x,target.y-at.y,b.face);set(s,'forkWind',1.18);tag(s,'forkRaise',at);
}
export function forkPosition(s){
 const b=s.uros,pin=b?.pin;if(!pin)return null;
 const u=cap((s.clock-b.since)/(b.until-b.since));
 if(b.phase==='forkAir')return mix(pin.origin,pin.at,u);
 if(b.phase==='forkBack')return mix(pin.at,pin.origin,u);
 return b.phase==='forkWind'?pin.origin:pin.at;
}
export function drawnTowardRoot(s,time=s.clock){
 const b=s.uros,pin=b?.pin;
 if(b?.phase!=='forkPull'||!pin?.pulled)return null;
 const u=cap((time-b.since)/(b.until-b.since));return mix(pin.origin,pin.pulled,u*u*(3-2*u));
}
export function forkSolid(s,p){
 return s.uros?.phase==='forkGround'&&same(s.uros.pin.at,p);
}
function nearestPost(s,hero){
 return s.uros.pin.posts.reduce((best,p)=>!best||distance(p,hero)<distance(best,hero)?p:best,null);
}
export function hookable(s,map){
 const b=s.uros,pin=b?.pin;if(b?.phase!=='forkGround'||!pin||pin.hooked||s.motion)return false;
 const dx=pin.at.x-s.p.x,dy=pin.at.y-s.p.y,len=Math.hypot(dx,dy),[fx,fy]=DIRECTIONS[s.face];
 if(len>(refined(s,'rope')?4.5:3.4)||len>.45&&(fx*dx+fy*dy)/len<.66)return false;
 return !firstCover(s.p,pin.at,p=>obstruction(map,p));
}
function tiePost(s){
 if(s.uros?.phase!=='forkGround'||!s.uros.pin.hooked||s.motion)return null;
 return s.uros.pin.posts.find(p=>Math.abs(p.x-s.p.x)+Math.abs(p.y-s.p.y)===1)??null;
}
export function forkPrompt(s){
 const post=tiePost(s);return post?{kind:'thornPost',...post,label:'그루터기에 밧줄 묶기'}:null;
}
export function forkUse(s,map,notify){
 const b=s.uros,pin=b?.pin;if(b?.phase!=='forkGround'||!pin)return false;
 if(s.motion)return false;
 if(!pin.hooked){
  if(!hookable(s,map)){tag(s,'forkMiss',s.p,{face:s.face});notify(s,'땅에 박힌 가시 끝이 흔들린다. 가까이서 그쪽을 향해 밧줄을 던져 보자.',2.3);return true;}
  pin.hooked=true;pin.post=nearestPost(s,s.p);b.until=s.clock+5.4;
  tag(s,'forkCatch',pin.at);notify(s,'밧줄이 갈래에 걸렸다. 굵은 그루터기 옆에서 매듭을 묶자.',3.1);return true;
 }
 const post=tiePost(s);
 if(!post){notify(s,'줄이 팽팽하다. 고리가 드러난 그루터기 옆까지 가져가자.',2.0);return true;}
 pin.post=post;pin.hooked=false;pin.origin={...b.p};
 // Uros is drawn to the open ground on the near side of the stump.
 const perp=Object.values(DIRECTIONS).map(([dx,dy])=>({x:post.x+dx,y:post.y+dy}));
 pin.pulled=perp.filter(p=>!obstruction(map,p)&&!same(p,s.p)).sort((a,b)=>distance(a,pin.origin)-distance(b,pin.origin))[0]??{...b.p};
 set(s,'forkPull',.66);tag(s,'forkKnot',post);s.root.bound=true;s.revision++;
 notify(s,'버터가 매듭을 조였다. 지팡이를 당기던 우로스가 그루터기 앞으로 끌려온다.',3.2);return true;
}
function loose(s,notify,why){
 const pin=s.uros.pin;pin.hooked=false;tag(s,'forkSlip',pin.at);
 set(s,'forkBack',.52);notify(s,why,2.1);
}
export function thornTime(s,map,hero,notify,injure,hit){
 const b=s.uros,pin=b?.pin;if(!pin||!forkPhases.has(b.phase))return false;
 if(b.phase==='forkGround'&&pin.hooked&&(s.equipped!=='rope'||distance(pin.at,hero)>7.15)){
  loose(s,notify,'밧줄이 느슨해졌다. 우로스가 무기를 되당긴다.');return true;
 }
 if(s.clock+1e-8<b.until)return true;
 switch(b.phase){
 case 'forkWind':{
  set(s,'forkAir',.36+distance(pin.origin,pin.at)*.058);tag(s,'forkHurl',pin.origin);break;
 }
 case 'forkAir':
  set(s,'forkGround',2.75);pin.posts=map.props.filter(p=>p.kind==='rootStump'&&distance(pin.at,p)<=7.9).map(o=>({x:o.x,y:o.y}));
  tag(s,'forkLands',pin.at);
  if(distance(hero,pin.at)<.76&&!s.motion?.dash){injure(s,hero,'가시가 땅을 갈랐다. 갈래 그림자가 선 자리를 벗어나면 피할 수 있다.','thorn');}
  break;
 case 'forkGround':
  if(pin.hooked)loose(s,notify,'고리를 매기 전에 줄이 풀렸다.');
  else{set(s,'forkBack',.52);tag(s,'forkSlip',pin.at);}
  break;
 case 'forkBack':b.pin=null;b.openHits=0;set(s,'open',1.06);break;
 case 'forkPull':
  b.p={...pin.pulled};b.pin=null;b.openHits=0;hit(s,1,notify);
  if(b.hp){set(s,'stun',2.35);tag(s,'urosStagger',b.p);}
  break;
 }
 return true;
}
export function forkGuide(s){
 const b=s.uros,pin=b?.pin;
 if(b?.phase!=='forkGround'||!pin)return null;
 if(pin.hooked){
  const p=nearestPost(s,s.p);return p?['우로스의 지팡이를 그루터기에 묶기','줄을 놓치지 마. 굵은 그루터기의 뿌리에 꼭 감으면 돼.','그루터기 바로 옆에서 조사나 밧줄 사용으로 매듭을 묶어.',p.x,p.y]:null;
 }
 return ['박힌 지팡이에 권리의 밧줄 걸기','시위를 당기는 손이 비었어. 갈래 끝에 네 밧줄이 걸릴 거야.','갈래가 박힌 곳을 보고 세 걸음 안에서 밧줄을 던져.',pin.at.x,pin.at.y];
}
