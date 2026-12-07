import {freightPhase,freightLift,returningFreight,FREIGHT_PAY,cartPosition} from './worldtree-mine.js?v=overhead186';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {YARD,SCENES} from './worldtree-journey-world.js?v=overhead186';
import {hopperEnvelope,turnoutEnvelope,loadingView} from './worldtree-freight-geometry.js?v=overhead186';

const note=(title,observe,detail,p)=>({title,observe,detail,x:p.x,y:p.y});
export function freightTask(s){
 const phase=freightPhase(s);if(!phase)return null;
 const lower=s.rig.track==='receiving';
 if(phase==='done'&&freightLift(s)<1)return note('지상 승강기의 철창 살피기','광석의 무게로 하역판이 내려가며 철창을 끌어올리고 있어.',
  '운반 수당 '+FREIGHT_PAY+'골드를 챙겼어. 왼쪽 승강기의 철창이 올라가면 지상 화물 수로로 나갈 수 있어.',SCENES.cache.exits.find(e=>e.freight));
 if(phase==='done')return note('광석으로 열린 지상 승강기 살피기','하역판이 내려가고 서쪽 승강기의 등이 켜졌어.',
  '운반 수당 '+FREIGHT_PAY+'골드를 챙겼어. 왼쪽 승강기를 타면 지상 화물 수로로 나갈 수 있어.',SCENES.cache.exits.find(e=>e.freight));
 if(phase==='ready')return note('빈 광차를 광석통에 보내기','돌을 내려놓은 빈 광차가 하역장에 남았어.',
  '하역대에서 광차를 밀어. 앞바퀴가 분기에 닿기 전에 선로를 위쪽 광석통으로 돌릴 수 있어.',YARD.dock);
 if(phase==='dispatch')return note(lower?'빈 광차 앞 선로를 광석통으로 돌리기':'광석통으로 향하는 빈 광차 살피기',
  '아직 돌을 싣지 않은 차가 분기점으로 가고 있어.',lower?'전환기로 위쪽 광석통 선로에 붙여.':'위쪽으로 들어간 차가 광석을 받으면, 돌아올 길을 아래 하역장 쪽으로 맞춰.',YARD.lever);
 if(phase==='collect')return note('광석통에 붙는 빈 광차 살피기','빈 차가 분기를 지나 위쪽 통 아래로 들어갔어.',
  lower?'아래쪽 선로가 돌아올 차를 기다리고 있어. 광석이 쏟아지는지 살펴봐.':'광석이 쏟아지면 차가 돌아와. 돌아올 선로를 아래 하역장에 붙일 수 있어.',YARD.lever);
 if(phase==='loading'||phase==='filled')return note(lower?'하역대로 돌아오는 광석 광차 살피기':'광석 광차를 하역장으로 돌리기',
  '통에서 떨어진 광석이 차에 실렸어.',lower?'아래쪽 레일이 하역대에 이어져 있어. 실은 차가 저울을 누를 거야.':'돌아온 앞바퀴가 분기를 밟기 전에 전환기를 아래 하역장 쪽으로 돌려.',YARD.lever);
 if(phase==='delivery')return note('하역판에 들어오는 광석 광차 살피기','실은 차가 아래 작업대에 다가가고 있어.',
  '광석이 저울을 누르면 서쪽 승강기가 올라와.',YARD.dock);
 if(returningFreight(phase))return note(phase==='miss'?'완충기로 가는 광차 살피기':'하역대로 돌아오는 빈 광차 기다리기',
  phase==='miss'?'광차가 이미 분기를 지나 완충기 쪽으로 들어갔어.':'완충기에서 나온 빈 차가 하역대로 돌아가고 있어.',
  '이 차의 방향은 이미 정해졌어. 하역대에 멎으면 다시 밀 수 있어. 다음에는 위쪽 통에서 싣고 아래쪽으로 돌려.',YARD.dock);
 return null;
}
export function freightActionLabel(s,o){
 const phase=freightPhase(s);if(!phase)return null;
 if(o.kind==='lever')return s.rig.track==='receiving'?'광석통 쪽으로 선로 돌리기':'하역장 쪽으로 선로 돌리기';
 if(o.kind!=='dock')return null;
 if(phase==='ready')return '빈 광차 밀어 보내기';
 if(phase==='done')return '내려간 하역판 살피기';
 if(phase==='miss')return '완충기로 가는 광차 살피기';
 if(returningFreight(phase))return '돌아오는 빈 광차 살피기';
 return s.cart.loaded?'운반 중인 광석 광차 살피기':'운반 중인 빈 광차 살피기';
}
export function freightNoticeZones(s){
 if(!freightPhase(s))return [];
 const zones=[],truck=p=>zones.push({x:p.x-.65,y:p.y-.8,w:2.3,h:2.7,gap:6});
 if(s.cart?.phase||s.cartRest&&s.clock-s.cartRest.time<.7){
  truck(cartPosition(s));
  const lever=turnoutEnvelope();
  zones.push({x:lever.left,y:lever.top,w:lever.right-lever.left,h:lever.bottom-lever.top,gap:6},
   {x:11.7,y:5.6,w:2.2,h:2,gap:6});
 }
 // Notices keep the existing generous padding above the machine as well as
 // its opaque cell; camera fitting uses the measured silhouette below.
 if(loadingView(s))zones.push({x:15.4,y:2.1,w:2.6,h:3.1,gap:6});
 const spill=s.events.findLast(e=>e.type==='oreSpill'&&s.clock-e.t<.65);
 if(spill)truck(spill.at);
 return zones;
}
export function freightComposition(s,p){
 // The first loaded cart also needs its real body inside the safe view.
 // Its route predates the later freight job and has no freight phase yet.
 if(s.scene!=='cache'||!s.cart&&!(s.cartRest&&s.clock-s.cartRest.time<.7))return null;
 const cart=cartPosition(s),size=55;
 // Alpha >=64 bounds [11,41,85,89] of the unchanged bucket cell. The rack
 // places that 55px cell at cart center +(-27,-39); allow its 1–2px settling.
 const x=(cart.x+.5)*32-27,y=(cart.y+.5)*32-39;
 const landmarks=[butterBounds(p),
  {id:'cart',left:(x+11/96*size-2)/32,top:(y+41/96*size-2)/32,right:(x+85/96*size+2)/32,bottom:(y+89/96*size+2)/32}];
 if(s.cart&&!s.cart.phase)landmarks.push(turnoutEnvelope());
 // Show the cause of loading and the control the player must return to.
 // Plan while the upper route is committed; do not wait for stones to fall.
 if(loadingView(s))landmarks.push(hopperEnvelope(),turnoutEnvelope());
 const spill=s.events.findLast(e=>e.type==='oreSpill'&&s.clock-e.t<.65);
 if(s.cart?.phase==='miss'||s.cart?.phase==='buffer'||spill)landmarks.push({id:'buffer-load',left:7.6,top:7.1,right:9.4,bottom:8.8});
 return {id:'freight-cart',landmarks};
}
