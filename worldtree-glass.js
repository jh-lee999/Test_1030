import {DIRECTIONS,same} from './worldtree-world.js?v=relic23';

export const GLASS_RAIL={left:18,right:20,y:10,leaf:{x:20,y:8}};
const speed=4.9,clip=n=>Math.min(1,Math.max(0,n));
const note=(s,type,at)=>s.events.push({type,at:{...at},t:s.clock});
export function finishReflection(s){
 if(!s.focus)return;
 s.focus=false;s.buffer=null;s.turn=null;
 s.events.push({type:'crownRest',at:{...s.p},t:s.clock,life:.35});
}
export function gardenGlass(data,owned,glass){
 const open=glass&&data?.procession===true;
 const carriage=owned.includes('sword')&&[18,19,20].includes(data?.carriage)?data.carriage:open?20:19;
 return {carriage,east:open||glass&&data?.east===true,north:open||glass&&data?.north===true};
}
export function carriageX(s){
 const m=s.prismMove;if(!m)return s.court.carriage;
 const u=clip((s.clock-m.start)/m.duration);return m.from+(m.to-m.from)*u*u*(3-2*u);
}
export function prismSolid(s,p){
 if(s.scene!=='palaceGarden'||p.y!==GLASS_RAIL.y)return false;
 const m=s.prismMove;return m?p.x===m.from||p.x===m.to:p.x===s.court.carriage;
}
export function prismPrompt(s){
 if(s.scene!=='palaceGarden'||s.motion||s.prismMove)return null;
 const [dx,dy]=DIRECTIONS[s.face],at={x:s.p.x+dx,y:s.p.y+dy};
 return prismSolid(s,at)?{...at,kind:'leafCart',label:'겹유리 수레 살피기'}:null;
}
export function pushPrism(s,notify){
 const obj=prismPrompt(s);if(!obj)return false;
 if(s.court.procession){notify(s,'두 창에 볕이 고였다. 유리 수레의 멈춤쇠가 홈에 걸려 있다.',2.4);return true;}
 const [dx]=DIRECTIONS[s.face],x=s.court.carriage,to=x+dx;
 if(!dx){notify(s,'바퀴가 가로 쇠줄에 얹혀 있다. 수레의 왼쪽이나 오른쪽에서 밀 수 있다.',2.6);return true;}
 if(to<GLASS_RAIL.left||to>GLASS_RAIL.right){notify(s,'바퀴가 선로 끝의 멈춤돌에 닿았다.',2);return true;}
 s.prismMove={from:x,to,start:s.clock,duration:.46};note(s,'glassRoll',obj);return true;
}
export function settlePrism(s){
 const m=s.prismMove;if(!m||s.clock-m.start<m.duration)return;
 s.court.carriage=m.to;s.prismMove=null;s.revision++;note(s,'glassSeat',{x:m.to,y:GLASS_RAIL.y});
}
export function splitGardenRay(s,r,before){
 if(s.scene!=='palaceGarden'||!r.turned||r.face!=='right'||r.split||Math.abs(r.y-GLASS_RAIL.y)>.40)return;
 const x=carriageX(s);if(before>x+.03||r.x<x)return;
 r.split=true;
 s.leafRay={x,y:GLASS_RAIL.y,face:'up',life:0,turned:true};
 note(s,'splitGlass',{x,y:GLASS_RAIL.y});
}
export function shinePane(s,which,at,notify){
 if(s.court[which])return;
 s.court[which]=true;s.revision++;finishReflection(s);note(s,'leafGlow',at);
 if(s.court.east&&s.court.north){
  s.court.procession=true;note(s,'litWindow',at);
  notify(s,'작은 잎과 큰 씨앗이 함께 빛난다. 담장 너머에서 교단 옆문의 빗장이 풀렸다.',4);
 }else if(which==='east'){
  notify(s,Math.abs((s.leafRay?.x??carriageX(s))-GLASS_RAIL.leaf.x)<.26?'동쪽 씨앗에 볕이 찼다. 남은 한 줄기가 잎 창으로 올라간다.':'동쪽 씨앗에 볕이 찼다. 갈라진 다른 빛은 작은 잎 창 옆으로 지나갔다.',3.4);
 }
}
export function travelLeaf(s,map,dt,notify){
 const r=s.leafRay;if(!r)return;
 const {leaf}=GLASS_RAIL;r.life+=dt;r.y-=speed*dt;
 if(Math.abs(r.x-leaf.x)<.26&&r.y<=leaf.y+.04&&r.y>=leaf.y-.65){
  s.leafRay=null;shinePane(s,'north',leaf,notify);return;
 }
 const cell={x:Math.round(r.x),y:Math.round(r.y)};
 if(r.life>2.6||map.tiles[cell.y]?.[cell.x]!=='.'||map.props.some(p=>same(cell,p)&&(p.kind!=='leafSocket'||Math.abs(r.x-leaf.x)>=.26))){
  note(s,'sunDust',r);s.leafRay=null;
 }
}
