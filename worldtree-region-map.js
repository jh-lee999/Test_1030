import {SCENES} from './worldtree-journey-world.js?v=weights218';
import {mapExits} from './worldtree-atlas.js?v=suspension231';

// This is a connection diagram, not a second geographical world map. Positions
// keep the regional loops legible; every line below comes from an actual exit.
export const MAP_AREAS=[
 {id:'erphien',name:'에르피엔과 성벽길',rooms:[
  ['witch','마녀 왕국 입구',18,50],['hub','에르피엔 외곽',50,50],['bakery','베이커리',50,20],['southwall','남쪽 성벽길',50,82],['secretBow','바람의 시험길',82,82]]},
 {id:'monatium',name:'모나티엄 주변',rooms:[
  ['millRace','물레 여울',18,50],['works','발굴 공사장',50,50],['freightCut','화물 수로',50,20],['switchyard','검수 선로',82,35]]},
 {id:'excavation',name:'모나티엄 발굴 유적',rooms:[
  ['entry','시간문 앞',18,20],['cache','광차 분기장',50,20],['netiCave','묻힌 옛집',82,20],
  ['netiHut','옛집 안방',82,48],['netiStore','안방 뒤 창고',82,78],['gallery','끊어진 정비교',50,78],['serviceHall','봉쇄된 정비실',18,50],['secretStaff','묻힌 등불방',50,48]]},
 {id:'spirit',name:'정령산과 정령호수',rooms:[
  ['hearth','이프리트의 보금자리',18,15],['basaltRun','뜨거운 돌밭',18,37],['gabiaHall','가비아의 동굴',18,61],
  ['lake','물안개 선착장',50,84],['falls','두 여울',82,84],['foot','버드나무 고개',82,61],['highpass','무너진 돌길',82,37],['secretSword','불꽃의 돌추방',82,15]]},
 {id:'belitien',name:'벨리티엔과 마녀 왕궁',rooms:[
  ['refuge','입구 아래 피난처',18,84],['dispensary','임시 약방',18,62],['ashmarket','재의 골목',50,84],['stackroom','무너진 서가',50,62],
  ['archiveHall','빗물 회랑',50,40],['rainStacks','수침 서고',18,18],['letterpress','활판 제본실',50,18],
  ['firstLeaf','금서 열람실',82,40],['witchCourt','마녀 왕궁',82,62],['belfry','흔들리는 종각',82,84],['secretRope','두 매듭의 방',94,67]],
  bends:{'firstLeaf~refuge':[[96,40],[96,96],[4,96],[4,84]]}},
 {id:'marsh',name:'유령 늪과 돌아오는 둑길',rooms:[
  ['fenroad','등불 나루',18,82],['reedgate','떠내려온 나무길',50,82],['watchmere','안개 방죽',50,55],
  ['dyeYard','염색 마당',50,30],['loomhouse','세 유령의 재봉소',82,15],['hedgepath','왕궁 뒤 둑길',82,55],['secretShroud','고요한 안감방',82,82]]},
 {id:'palace',name:'요정 왕궁',rooms:[
  ['palaceGarden','오래된 나무 안뜰',50,78],['throneHall','에르핀의 알현실',18,25],['sunPorch','채광 회랑',82,25],['secretCrown','세 빛의 보석방',82,55]]},
 {id:'roots',name:'세계수 교단과 뿌리',rooms:[
  ['nave','큰 예배당',18,20],['rootCellar','막힌 수로',50,20],['rootLift','뿌리 잔교',82,40],['emberway','재가 내리는 길',82,75],['heartwell','세계수의 방',18,75]],
  bends:{'emberway~nave':[[94,75],[94,7],[18,7]]}}
];
const pair=(a,b)=>[a,b].sort().join('~');
export const areaFor=id=>MAP_AREAS.find(area=>area.rooms.some(([room])=>room===id));
export const visitedAreas=s=>MAP_AREAS.filter(area=>area.rooms.some(([id])=>s.seen.has(id)));
export function regionSnapshot(s,id){
 const area=MAP_AREAS.find(area=>area.id===id);if(!area)return null;
 const rooms=area.rooms.filter(([room])=>s.seen.has(room)).map(([room,label,x,y])=>({id:room,label,x,y,current:room===s.scene}));
 const inside=new Set(rooms.map(room=>room.id)),links=new Map(),outside=[];
 for(const room of rooms)for(const passage of mapExits(s,room.id)){
  const to=passage.door.to;if(!s.seen.has(to))continue;
  const path={...passage,from:room.id,to};
  if(!inside.has(to)){outside.push(path);continue;}
  const key=pair(room.id,to),link=links.get(key)??{id:key,from:room.id,to,passages:[]};
  link.passages.push(path);links.set(key,link);
 }
 for(const link of links.values()){
  const open=link.passages.filter(p=>!p.locked).length;
  link.state=!open?'closed':open===link.passages.length?'open':'partial';
  const bend=area.bends?.[link.id];
  // Authored bends are listed from the lexically first endpoint.
  link.bend=bend&&(link.from===link.id.split('~')[0]?bend:[...bend].reverse());
 }
 return {area,rooms,links:[...links.values()],outside};
}

export function regionMap(panel,openRoom){
 const el=id=>panel.querySelector('#'+id),select=el('mapArea'),diagram=el('regionDiagram'),detail=el('regionDetail');
 let state,area,selected;
 function drawDetail(snapshot){
  const room=snapshot.rooms.find(room=>room.id===selected);if(!room)return;
  const heading=document.createElement('h3');heading.textContent=SCENES[room.id].name+(room.current?' · 버터가 있는 곳':'');
  const local=document.createElement('button');local.type='button';local.id='regionLocal';local.textContent='이곳 주변 지도 열기';local.onclick=()=>openRoom(room.id,true);
  const list=document.createElement('ul');list.className='roomConnections';list.setAttribute('aria-label','가 본 곳으로 이어지는 출입구');
  for(const passage of mapExits(state,room.id).filter(p=>p.known)){
   const li=document.createElement('li'),text=document.createElement('span'),go=document.createElement('button');
   const other=areaFor(passage.door.to),outside=other.id!==area;
   text.textContent=passage.direction+' · '+(passage.locked?'잠김':'열림')+(outside?' · '+other.name:'');
   go.type='button';go.textContent=SCENES[passage.door.to].name;go.onclick=()=>{
    if(outside){area=other.id;select.value=area;}
    selected=passage.door.to;draw(true);
   };
   li.append(text,go);list.append(li);
  }
  if(!list.children.length){const li=document.createElement('li');li.textContent='아직 이곳과 이어진 다른 장소를 방문하지 않았다.';list.append(li);}
  detail.replaceChildren(heading,local,list);
 }
 function draw(focus=false){
  const snapshot=regionSnapshot(state,area);if(!snapshot)return;
  if(!snapshot.rooms.some(room=>room.id===selected))selected=snapshot.rooms.find(room=>room.current)?.id??snapshot.rooms[0]?.id;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 400 400');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  for(const link of snapshot.links){
   const a=snapshot.rooms.find(room=>room.id===link.from),b=snapshot.rooms.find(room=>room.id===link.to);
   const path=document.createElementNS(svg.namespaceURI,'polyline');path.setAttribute('points',[[a.x,a.y],...(link.bend??[]),[b.x,b.y]].map(([x,y])=>x*4+','+y*4).join(' '));
   path.dataset.state=link.state;svg.append(path);
  }
  const nodes=snapshot.rooms.map(room=>{
   const button=document.createElement('button'),label=document.createElement('span');button.type='button';button.dataset.room=room.id;
   button.style.left=room.x+'%';button.style.top=room.y+'%';button.setAttribute('aria-pressed',String(room.id===selected));button.setAttribute('aria-controls','regionDetail');
   button.setAttribute('aria-label',SCENES[room.id].name+(room.current?' · 버터가 있는 곳':''));
   if(room.current){button.setAttribute('aria-current','location');const mark=document.createElement('small');mark.textContent='▼ 버터';button.append(mark);}
   label.textContent=room.label;button.append(label);button.onclick=()=>{selected=room.id;draw(true);};return button;
  });
  diagram.replaceChildren(svg,...nodes);diagram.setAttribute('aria-label',snapshot.area.name+' · 가 본 장소 '+nodes.length+'곳의 연결');
  el('regionLegend').textContent='초록 실선은 열린 길 · 붉은 점선은 잠긴 길 · 황토색은 일부 출입구가 잠긴 길. 거리와 방향을 생략한 연결도다.';
  drawDetail(snapshot);
  if(focus)diagram.querySelector('[data-room="'+selected+'"]')?.focus({preventScroll:true});
 }
 select.onchange=()=>{area=select.value;selected=null;draw();};
 return {
  begin(s){
   state=s;area=areaFor(s.scene).id;selected=s.scene;
   select.replaceChildren(...visitedAreas(s).map(area=>{const option=document.createElement('option');option.value=area.id;option.textContent=area.name;return option;}));
   select.value=area;select.disabled=select.options.length<2;
  },
  show:draw,
  turn(direction){
   if(document.activeElement!==select||select.disabled)return false;
   select.selectedIndex=(select.selectedIndex+direction+select.options.length)%select.options.length;select.onchange();return true;
  }
 };
}
