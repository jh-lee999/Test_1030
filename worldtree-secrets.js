import {SECRET_PORTS,secretId,STAFF_LAMPS,STAFF_BRIDGES,SWORD_START,SWORD_SOCKETS,SHROUD_ALCOVES,SECRET_EYES,CROWN_TRIAL,CROWN_PRISM} from './worldtree-secret-fields.js?v=utility204';
import {REFINEMENTS} from './worldtree-treasure-growth.js?v=utility204';
import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=utility204';
import {advanceLightRay} from './worldtree-light-ray.js?v=secrets194b';
import {railPosition,prismShift,splitRailRay,finishReflection} from './worldtree-glass.js?v=reflect247';
import {bowTrialStep} from './worldtree-bow-trial.js?v=utility204';
import {weightSocket,seatedWeights,pinnedWeightText,looseWeightReturns,swordTrialStep} from './worldtree-sword-trial.js?v=ground205';
const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=1;
const mask=n=>Number.isInteger(n)?n&7:0;
const mark=(s,type,at,extra={})=>s.events.push({type,at:{...at},t:s.clock,life:.75,...extra});
export function secretState(raw,owned,upgrades){
 const found=new Set(Array.isArray(raw?.found)?raw.found.filter(id=>Object.hasOwn(SECRET_PORTS,id)&&owned.includes(id)):[]);
 for(const id of upgrades)found.add(id);
 let blocks=SWORD_START.map(p=>({...p}));
 const validBlocks=found.has('sword')&&Array.isArray(raw?.blocks)&&raw.blocks.length===2&&raw.blocks.every(p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&p.x>=6&&p.x<=18&&p.y>=6&&p.y<=14&&!(p.x===9&&p.y===8))&&!same(raw.blocks[0],raw.blocks[1]);
 if(validBlocks)blocks=raw.blocks.map(p=>({x:p.x,y:p.y}));
 else if(upgrades.has('sword'))blocks=SWORD_SOCKETS.map(p=>({...p}));
 const prism=found.has('crown')&&Number.isInteger(raw?.prism)&&raw.prism>=CROWN_PRISM.left&&raw.prism<=CROWN_PRISM.right?{prism:raw.prism}:{};
 return {found,lamps:upgrades.has('staff')?7:found.has('staff')?mask(raw?.lamps):0,blocks,quiet:upgrades.has('shroud')?7:found.has('shroud')?mask(raw?.quiet):0,gems:upgrades.has('crown')?7:found.has('crown')?mask(raw?.gems):0,...prism};
}
export const packSecrets=s=>({...s,found:[...s.found],blocks:s.blocks.map(p=>({...p}))});
export function secretEntry(s,checkpoint){
 const id=secretId(s.scene),refuge=id==='shroud'&&SHROUD_ALCOVES.find(p=>checkpoint&&same(p,checkpoint));
 s.secretRay=null;s.secretLeafRay=null;s.secretPrismMove=null;s.secretNextRay=s.clock+.7;s.secretCharge=0;s.secretMove=null;s.secretCaughtUntil=0;s.secretSafe=refuge?{...refuge}:{x:12,y:13};
 if(id)s.secrets.found.add(id);
 if(id==='crown'&&!s.upgrades.has(id)&&s.secrets.gems!==7&&s.secrets.prism===undefined){
  // Add the new prop without putting an old saved player inside its body.
  s.secrets.prism=s.p.x===CROWN_PRISM.start&&s.p.y===CROWN_PRISM.y?CROWN_PRISM.right:CROWN_PRISM.start;
 }
}
export const secretPrism=s=>s.secrets.prism??(s.upgrades.has('crown')?CROWN_PRISM.leaf.x:CROWN_PRISM.start);
export const secretPrismX=s=>railPosition(secretPrism(s),s.secretPrismMove,s.clock);
function prismBody(s,p){
 if(s.secrets.prism===undefined)return false;
 const m=s.secretPrismMove;
 return p.y===CROWN_PRISM.y&&(m?p.x===m.from||p.x===m.to:p.x===secretPrism(s));
}
export const secretPrismSolid=(s,p)=>s.scene==='secretCrown'&&prismBody(s,p);
export function secretSolved(s,id=secretId(s.scene)){
 if(s.upgrades.has(id))return true;
 if(id==='staff')return s.secrets.lamps===7;
 if(id==='bow')return s.latches.has('secretBow');
 if(id==='sword')return SWORD_SOCKETS.every(p=>s.secrets.blocks.some(b=>same(p,b)));
 if(id==='rope')return s.witch.ties.has('secretWest')&&s.witch.ties.has('secretNorth');
 return id==='shroud'?s.secrets.quiet===7:id==='crown'?s.secrets.gems===7:false;
}
export function discoverSecret(s,id,at,notify){
 if(!s.owned.includes(id)||s.secrets.found.has(id))return false;
 s.secrets.found.add(id);s.revision++;mark(s,'secretOpen',at,{id});
 notify(s,'벽의 '+({staff:'등불',bow:'고무줄',sword:'칼날',rope:'매듭',shroud:'천',crown:'보석'}[id])+' 문양이 갈라지며 작은 방이 드러났다.',3.2);return true;
}
export function secretSealUse(s,id,map,notify){
 if(s.motion)return false;
 const front=shift(s.p,...DIRECTIONS[s.face]),seal=map.props.find(p=>p.kind==='secretSeal'&&p.secret===id&&same(p,front));
 return !!seal&&discoverSecret(s,id,seal,notify);
}
export function secretSolid(s,p,jumping=false){
 const id=secretId(s.scene);if(!id)return false;
 if(id==='staff'){
  if(s.upgrades.has(id)&&p.x===12&&p.y>=5&&p.y<=11)return false;
  const i=STAFF_BRIDGES.findIndex(cells=>cells.some(([x,y])=>p.x===x&&p.y===y));
  return i>=0?(!s.lanternOn||i>0&&!(s.secrets.lamps&(1<<(i-1)))):p.x===12&&p.y>=6&&p.y<=10;
 }
 if(id==='bow')return !s.upgrades.has(id)&&!jumping&&(p.x===12&&p.y>=8&&p.y<=10||p.y===7&&p.x>=13&&p.x<=15);
 if(id==='sword')return s.secrets.blocks.some(b=>same(b,p))||!!s.secretMove&&same(s.secretMove.from,p)||p.x===12&&p.y===5&&!secretSolved(s);
 if(id==='shroud')return p.x===10&&p.y===3&&!secretSolved(s);
 if(id==='crown')return (p.x===12||p.x===15)&&p.y===5||p.x===14&&p.y===5&&!secretSolved(s)||prismBody(s,p);
 return false;
}
export function secretJump(s,dir,tiles){
 if(secretId(s.scene)!=='bow'||tiles!==4)return false;
 const [dx,dy]=dir,p=s.p;
 return dx===0&&p.x===12&&(p.y===11&&dy===-1||p.y===7&&dy===1)||dy===0&&p.y===7&&(p.x===12&&dx===1||p.x===16&&dx===-1);
}
export function lightSecretLamp(s,notify){
 if(secretId(s.scene)!=='staff')return false;
 const front=shift(s.p,...DIRECTIONS[s.face]),i=STAFF_LAMPS.findIndex(p=>same(front,p));if(i<0)return false;
 s.lanternOn=true;
 if(!(s.secrets.lamps&(1<<i))){s.secrets.lamps|=1<<i;s.revision++;mark(s,'lampLit',STAFF_LAMPS[i],{id:'secret-'+i});notify(s,s.secrets.lamps===7?'세 등불이 모두 켜졌다. 마지막 길 너머 문양에도 빛이 닿는다.':'등불이 켜지자 어둠 속 돌다리가 드러났다. 켠 지팡이를 들고 건너자.',3.2);}
 else notify(s,'등불이 돌다리를 비춘다.',1.5);
 return true;
}
export function pushSecretBlock(s,face,map,notify){
 if(secretId(s.scene)!=='sword')return false;
 const from=shift(s.p,...DIRECTIONS[face]),index=s.secrets.blocks.findIndex(p=>same(p,from));if(index<0)return false;
 if(s.secretMove&&s.clock<s.secretMove.t+.2)return true;
 if(weightSocket(from)>=0){notify(s,pinnedWeightText(s),2.2);return true;}
 const to=shift(from,...DIRECTIONS[face]);
 if(map.tiles[to.y]?.[to.x]!=='.'||map.props.some(p=>same(p,to))||s.secrets.blocks.some(p=>same(p,to))){mark(s,'staffSurface',from,{face,surface:'stone'});notify(s,'뒤쪽이 막혔다. 옆면에서 돌추를 밀 수 있다.',1.8);return true;}
 s.secrets.blocks[index]=to;s.secretMove={from,to,index,t:s.clock};s.revision++;mark(s,'push',to,{face});
 if(secretSolved(s))notify(s,'두 돌추가 홈에 걸렸다. 북쪽 빗장이 올라간다.',3);
 else if(weightSocket(to)>=0)notify(s,'한쪽 홈의 고정쇠가 잠겼다. 남은 돌추가 손잡이에 연결되어 있다.',2.8);
 return true;
}
export function pushSecretPrism(s,face,notify){
 if(s.scene!=='secretCrown'||!prismBody(s,shift(s.p,...DIRECTIONS[face])))return false;
 if(secretSolved(s)){notify(s,'세 보석에 볕이 고였다. 수레의 멈춤쇠가 바닥 홈에 걸렸다.',2.4);return true;}
 if(s.secretPrismMove)return true;
 const move=prismShift(secretPrism(s),face,CROWN_PRISM,s.clock);
 if(!move){notify(s,DIRECTIONS[face][0]?'바퀴가 선로 끝의 멈춤돌에 닿았다.':'바퀴는 가로 선로 위에서만 구른다. 수레의 옆면을 밀 수 있다.',2.4);return true;}
 s.secrets.prism=move.to;s.secretPrismMove=move;s.revision++;
 mark(s,'glassRoll',{x:move.from,y:CROWN_PRISM.y});return true;
}
export function secretPrompt(s,map){
 if(s.motion)return null;
 const front=shift(s.p,...DIRECTIONS[s.face]);
 const seal=map.props.find(p=>p.kind==='secretSeal'&&!s.secrets.found.has(p.secret)&&same(p,front));
 if(seal)return {...seal,...(s.owned.includes(seal.secret)?{useTool:seal.secret}:{}),label:s.owned.includes(seal.secret)?({staff:'등불로 벽 비추기',bow:'돌진으로 바람 문양 밀기',sword:'검으로 갈라진 벽 밀기',rope:'매듭에 밧줄 걸기',shroud:'수의로 천 문양 감싸기',crown:'왕관으로 보석 문양 비추기'}[seal.secret]):'보물이 새겨진 벽 살피기'};
 const id=secretId(s.scene);if(!id)return null;
 if(id==='crown'&&prismBody(s,front))return {...front,kind:'secretPrism',useTool:'sword',label:'검으로 겹유리 수레 밀기'};
 if(id==='staff'){
  const lamp=map.props.find(p=>p.kind==='secretLamp'&&same(p,front));if(lamp)return {...lamp,useTool:'staff',label:'등불에 지팡이 빛 나누기'};
 }
 if(id==='sword'){
  const b=s.secrets.blocks.find(p=>same(p,front));if(b)return {...b,kind:'secretBlock',...(weightSocket(b)>=0?{label:'홈의 고정쇠 살피기'}:{useTool:'sword',label:'검으로 돌추 밀기'})};
  const reset=map.props.find(p=>p.kind==='secretReset'&&near(s.p,p));if(reset)return {...reset,label:seatedWeights(s)?'미완성 돌추 되돌리기':'돌추 되돌리기'};
 }
 const reward=map.props.find(p=>p.kind==='secretReward'&&near(s.p,p));
 if(reward)return {...reward,label:s.upgrades.has(id)?'강화된 보물 문양 살피기':secretSolved(s)?'보물 강화하기':'꺼진 강화 문양 살피기'};
 return null;
}
export function secretInspect(s,obj,notify){
 if(obj.kind==='secretSeal'&&!obj.useTool){notify(s,'갈라진 벽에 보물의 윤곽이 새겨져 있다. 같은 모양의 도구가 반응할 듯하다.');return true;}
 const id=secretId(s.scene);if(!id)return false;
 if(obj.kind==='secretBlock'&&weightSocket(obj)>=0){notify(s,pinnedWeightText(s),2.2);return true;}
 if(obj.kind==='secretReward'){
  if(!secretSolved(s)){notify(s,secretLead(s)[1]);return true;}
  const upgrade=REFINEMENTS[id];
  if(s.upgrades.has(id)){notify(s,upgrade.name+' · '+upgrade.effect);return true;}
  s.upgrades.add(id);s.revision++;mark(s,'treasureUpgrade',obj,{id,life:2.2});s.focus=false;s.buffer=null;
  notify(s,upgrade.name+' · '+upgrade.effect+(id==='staff'?'\n입구로 돌아가는 돌다리가 드러났다.':''),5);
  return true;
 }
 if(obj.kind==='secretReset'){
  if(secretSolved(s)){notify(s,'두 돌추가 홈에 단단히 걸려 있다.');return true;}
  const returning=looseWeightReturns(s);
  if(returning.some(r=>same(s.p,r.to))){notify(s,'돌추가 돌아올 자리에서 한 걸음 비켜서자.');return true;}
  if(!returning.length){notify(s,'미완성 돌추가 이미 처음 받침에 놓여 있다.');return true;}
  for(const r of returning)s.secrets.blocks[r.index]={...r.to};
  s.secretMove=null;s.revision++;mark(s,'push',obj,{face:'up'});notify(s,seatedWeights(s)?'맞춘 돌추는 고정쇠에 남았다. 미완성 돌추만 처음 받침으로 돌아왔다.':'바닥 사슬을 당기자 미완성 돌추가 처음 받침으로 돌아왔다.');return true;
 }
 if(obj.kind==='secretQuiet'){notify(s,'수의를 여미고 이 그늘에서 멈추면 천의 문양이 드러난다.');return true;}
 if(obj.kind==='secretSocket'||obj.kind==='secretLightFont'){notify(s,'물받이의 빛은 가운데 홈을 지난다. 겹유리를 지나면 한 줄기가 위로 갈라진다. 바퀴 선로와 북쪽 보석의 홈을 맞춰 보자.');return true;}
 return obj.kind==='secretBollard';
}
export const eyeFacing=(s,eye)=>['up','right','down','left'][Math.floor((s.clock/eye.period+eye.phase)*4)%4];
export const EYE_SIGHT={reach:4.8,spread:.6,halfWidth:.25};
export function eyeSees(s,eye,hero,map){
 const [dx,dy]=DIRECTIONS[eyeFacing(s,eye)],x=hero.x-eye.x,y=hero.y-eye.y,forward=x*dx+y*dy,side=Math.abs(x*dy-y*dx);
 return forward>0&&forward<=EYE_SIGHT.reach&&side<=forward*EYE_SIGHT.spread+EYE_SIGHT.halfWidth&&!firstCover(eye,hero,p=>map.tiles[p.y]?.[p.x]!=='.'&&!same(p,eye));
}
export function secretTime(s,map,hero,dt,notify){
 const id=secretId(s.scene);if(!id)return;
 if(s.secretMove&&s.clock>=s.secretMove.t+.2)s.secretMove=null;
 if(s.secretPrismMove&&s.clock>=s.secretPrismMove.start+s.secretPrismMove.duration)s.secretPrismMove=null;
 if(id==='shroud'&&!s.upgrades.has(id)){
  const i=SHROUD_ALCOVES.findIndex(p=>same(s.p,p)),still=s.worn&&!s.motion;
  if(still&&i>=0){
   s.secretSafe={...s.p};s.secretCharge+=dt;
   if(!same(s.checkpoint,s.p)){s.checkpoint={...s.p};s.revision++;}
   if(s.secretCharge>=.7&&!(s.secrets.quiet&(1<<i))){s.secrets.quiet|=1<<i;s.revision++;mark(s,'secretQuiet',s.p,{id:'shroud'});notify(s,s.secrets.quiet===7?'세 천 조각이 잠잠해졌다. 북쪽 틈이 열린다.':'움직임이 잦아들자 천의 문양이 남았다.',2.2);}
  }else s.secretCharge=0;
  if(s.clock>=s.secretCaughtUntil&&!(still&&i>=0))for(const eye of SECRET_EYES){
   if(!eyeSees(s,eye,hero,map))continue;
   const from={...hero};s.p={...s.secretSafe};s.motion=null;s.buffer=null;s.turn=null;s.dashLeft=0;s.leap=null;s.worn=false;s.secretCharge=0;s.secretCaughtUntil=s.clock+.85;s.revision++;
   mark(s,'secretCaught',s.p,{from});notify(s,'시야에 닿았다. '+(SHROUD_ALCOVES.some(p=>same(p,s.secretSafe))?'마지막 천 문양으로 돌아왔다.':'입구 계단으로 돌아왔다.'),2);break;
  }
 }
 if(id==='crown'&&!secretSolved(s)){
  const lightGem=(socket,cell)=>{
   if(!(s.secrets.gems&(1<<socket))){s.secrets.gems|=1<<socket;s.revision++;mark(s,'litWindow',cell);
    notify(s,s.secrets.gems===7?'세 보석이 모두 빛난다. 북쪽 문이 열렸다.':socket===0&&!(s.secrets.gems&2)?'동쪽 보석에 빛이 찼다. 겹유리에서 갈라진 볕을 북쪽 보석의 홈에 맞춰 보자.':'보석에 빛이 고였다. 다른 보석의 바닥 홈을 살펴보자.',2.8);}
   if(s.secrets.gems===7){finishReflection(s);s.secretRay=null;s.secretLeafRay=null;}
  };
  const leaf=s.secretLeafRay;
  if(leaf){
   const step=advanceLightRay(leaf,hero,s.face,false,dt),target=CROWN_PRISM.leaf;
   if(Math.abs(leaf.x-target.x)<.26&&leaf.y<=target.y+.04&&leaf.y>=target.y-.65){s.secretLeafRay=null;lightGem(1,target);}
   else if(map.tiles[step.cell.y]?.[step.cell.x]!=='.'||map.props.some(p=>same(p,step.cell)&&p.kind!=='secretSocket')||leaf.life>3){mark(s,'sunDust',leaf);s.secretLeafRay=null;}
  }
  if(secretSolved(s))return;
  if(!s.secretRay&&s.clock>=s.secretNextRay){s.secretRay={...CROWN_TRIAL.source,y:CROWN_TRIAL.source.y-.55,face:'up',turned:false,life:0};s.secretNextRay=s.clock+2.8;mark(s,'sunDrop',CROWN_TRIAL.source);}
  const r=s.secretRay;if(!r)return;
  const step=advanceLightRay(r,hero,s.face,s.focus&&s.equipped==='crown',dt);
  if(step.reflected){mark(s,'returnLight',hero,{face:r.face});return;}
  const split=splitRailRay(r,step.previousX,secretPrismX(s),CROWN_PRISM.y);
  if(split){s.secretLeafRay=split;mark(s,'splitGlass',{x:split.x,y:split.y});}
  const {cell}=step,socket=CROWN_TRIAL.sockets.findIndex(p=>same(p,cell));
  if(r.turned&&socket>=0){
   lightGem(socket,cell);
   s.secretRay=null;return;
  }
  if(map.tiles[cell.y]?.[cell.x]!=='.'||map.props.some(p=>same(p,cell)&&p.kind!=='secretLightFont')||r.life>6){mark(s,'sunDust',cell);s.secretRay=null;}
 }
}
export function secretLead(s){
 const id=secretId(s.scene);if(!id)return null;
 if(id==='sword'){const step=swordTrialStep(s);return [...step.text,step.target.x,step.target.y];}
 const goal={staff:[12,4],bow:[17,3],sword:[12,3],rope:[18,2],shroud:[10,1],crown:[14,3]}[id];
 if(s.upgrades.has(id))return ['강화한 보물로 모험 계속하기','남쪽 계단은 들어왔던 길로 이어진다.','보물 수첩에서 강화 효과를 다시 볼 수 있다.',12,14];
 if(secretSolved(s))return ['깨어난 문양에서 보물 강화하기','북쪽 받침대에 빛이 들어왔다.','받침대 옆에서 조사해 보물을 강화한다.',...goal];
 if(id==='bow'){const step=bowTrialStep(s);return [...step.text,step.target.x,step.target.y];}
 const text={staff:['지팡이 빛으로 세 등불 잇기','꺼진 등불 옆에 끊어진 돌다리가 있다. 지팡이 빛을 나누면 다음 길이 드러난다.','등불 앞에서 도구를 쓴다. 지팡이 불은 켜 둔 채 건넌다.',7,10],rope:['흔들리는 두 발판에 매듭 짓기','움직이는 끝 고리가 반짝일 때 잡아 둑의 고리에 묶는다. 먼저 옆으로 건넌 뒤 북쪽으로 올라간다.','움직이는 고리를 붙들고 둑의 황동 고리에서 다시 도구를 써 묶는다.',7,9],shroud:['세 그늘에서 천의 문양 깨우기','돌눈은 번갈아 방향을 바꾼다. 천 문양이 있는 그늘은 멈춰 숨을 자리다.','수의를 여미고 문양 위에서 잠시 멈춘다. 들키면 마지막 그늘로 돌아간다.',10,10],crown:['겹유리 수레로 세 보석에 볕 나누기','북쪽 보석의 홈이 가로 바퀴 선로까지 내려온다. 겹유리는 빛을 두 갈래로 나눈다.','검으로 수레를 북쪽 보석 아래에 맞춘다. 가운데 홈에서 왕관으로 동쪽에 볕을 보내고, 서쪽 보석도 비춘다.',12,8]}[id];
 if(id==='crown'){
  const x=secretPrism(s);
  if(!(s.secrets.gems&2)&&x!==CROWN_PRISM.leaf.x){
   text[0]='검으로 겹유리 수레를 북쪽 보석의 홈에 맞추기';
   text[2]='왕관을 내리고 수레 옆으로 가. 검으로 수레를 밀어 북쪽 보석에서 내려오는 홈에 맞춰.';
   text[3]=x<CROWN_PRISM.leaf.x?x-1:x+1;text[4]=CROWN_PRISM.y;
  }else{
   const west=!(s.secrets.gems&4);
   text[0]=west?'왕관으로 서쪽 보석에 볕 보내기':'왕관으로 겹유리에 볕 보내기';
   text[2]=west?'가운데 원형 홈에서 왕관을 세우고 서쪽으로 볕을 보내.':'가운데 원형 홈에서 왕관을 세우고 동쪽 겹유리에 볕을 보내.';
  }
 }
 const next=id==='staff'?STAFF_LAMPS.find((p,i)=>!(s.secrets.lamps&(1<<i))):id==='shroud'?SHROUD_ALCOVES.find((p,i)=>!(s.secrets.quiet&(1<<i))):id==='rope'?(s.witch.ties.has('secretWest')?{x:17,y:9}:{x:7,y:9}):null;
 if(next){text[3]=next.x;text[4]=next.y;}
 return text;
}
