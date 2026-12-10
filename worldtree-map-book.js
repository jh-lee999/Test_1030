import {ATLAS,SCENES} from './worldtree-journey-world.js?v=contact264';
import {mapExits,pencilRoute,pencilTrip,drawLocalMap} from './worldtree-atlas.js?v=contact264';
import {slabLineTo} from './worldtree-cave.js?v=voices189';
import {regionMap} from './worldtree-region-map.js?v=contact264';
import {restPlaces} from './worldtree-rest.js?v=contact264';
import {supplyPlaces,supplyRoute} from './worldtree-resupply.js?v=contact264';

const regions=new Map(ATLAS.map(([id,name])=>[id,name]));
const crossingText=(crossing,path,end)=>(path.length>1?'점선을 따라 금색 턱에 선 뒤 ':'여기서 ')+
 ({left:'왼쪽',right:'오른쪽',up:'위쪽',down:'아래쪽'}[crossing.face])+'으로 활을 써서 건너자. 건넌 뒤 '+end+' 길이 이어진다.';
export function mapBook(panel,drawWorld){
 const el=id=>panel.querySelector('#'+id);
 const local=el('localSheet'),world=el('worldSheet'),region=el('regionSheet'),select=el('mapRoom'),suppliers=el('supplyPlaces'),canvas=el('localChart');
 const connections=regionMap(panel,showLocal);
 let state,art,place,view='local',selected=0,marks=[],pinned=null,supplyId=null,suppliesOpen=false;
 function focusChart(control=null){
  const chart=canvas.getBoundingClientRect(),viewport=panel.getBoundingClientRect();
  const description=el('routeDetail'),detail=description.getBoundingClientRect(),bottom=Math.max(chart.bottom,detail.bottom),top=Math.min(chart.top,detail.top);
  if(!description.hidden&&bottom-top<=viewport.height){
   if(bottom>viewport.bottom)panel.scrollTop+=bottom-viewport.bottom;
   else if(top<viewport.top)panel.scrollTop-=viewport.top-top;
  }else if(chart.top<viewport.top||chart.bottom>viewport.bottom)panel.scrollTop+=chart.top-viewport.top;
  if(control){
   const box=control.getBoundingClientRect();
   (box.top>=viewport.top&&box.bottom<=viewport.bottom?control:canvas).focus({preventScroll:true});
  }
 }
 function showLocal(id,focus=false){
  if(!state.seen.has(id))return;
  supplyId=null;suppliesOpen=false;
  place=id;selected=0;pinned=null;view='local';draw();panel.scrollTop=0;
  if(focus)select.focus({preventScroll:true});
 }
 function showWorld(){view='world';draw();panel.scrollTop=0;}
 function choose(id,focus=false){
  supplyId=null;selected=id;pinned=null;drawPlace();
  focusChart(focus?el('passages').querySelector('[data-exit="'+id+'"]'):null);
 }
 function chooseRest(key){
  const rest=restPlaces(state,place).find(p=>p.key===key);if(!rest)return;
  supplyId=null;
  selected=0;pinned={...rest,rest:true,side:true,title:rest.name+(rest.ready?' · 체력 회복':' · 물이 말라 있음')};drawPlace();
  focusChart();canvas.focus({preventScroll:true});
 }
 function chooseSupply(id,focus=true){
  if(!supplyPlaces(state).some(site=>site.id===id))return;
  supplyId=id;suppliesOpen=true;place=state.scene;view='local';selected=0;pinned=null;draw();
  if(focus){focusChart();canvas.focus({preventScroll:true});}
 }
 function drawPlace(){
  select.value=place;el('returnToButter').hidden=place===state.scene;
  const guide=place===state.scene&&supplyId?supplyRoute(state,supplyId):null;
  local.dataset.supply=String(!!guide);
  el('passages').hidden=!!guide;
  if(supplyId&&!guide)supplyId=null;
  if(guide){
   selected=guide.exit?.id??0;
   const target=guide.crossing?.from??guide.exit?.door??(guide.rooms?guide.site:null);
   pinned=target?{...target,side:true,supply:true,title:guide.site.name+' · '+guide.site.offer}:null;
  }
  el('mapSupplies').hidden=!suppliesOpen;
  const prompt=document.createElement('option');prompt.value='';prompt.textContent='보충 장소 선택';prompt.disabled=true;
  suppliers.replaceChildren(prompt,...supplyPlaces(state).map(site=>{
   const option=document.createElement('option');option.value=site.id;
   option.textContent=site.name+' · '+site.offer;return option;
  }));
  suppliers.value=supplyId??'';
  el('clearSupply').hidden=!supplyId;
  const exits=mapExits(state,place),chosen=exits.find(e=>e.id===selected);
  const slide=pinned&&place===state.scene&&slabLineTo(state,pinned);
  const walking=!guide&&!slide&&!pinned?pencilRoute(state,place,chosen):null;
  // Use the same owned-tool route as resupply. Keep special sluice/slab and
  // locked-door approaches; an ordinary open exit can require the Bow too.
  const trip=guide||slide?null:pinned?pencilTrip(state,place,pinned):
   !walking&&chosen&&!chosen.locked&&!chosen.sluice?pencilTrip(state,place,chosen.door,false):null;
  const route=guide?guide.path:slide?[slide.from,...slide.cells]:trip?.path??walking,crossing=guide?.crossing??trip?.crossing;
  marks=drawLocalMap(canvas,state,place,exits,selected,route,art,pinned,!!slide,crossing);
  el('localLegend').textContent=place===state.scene?'붉은 화살은 버터 · 번호를 누르면 출입구까지의 길이 보인다.':'번호는 이곳의 출입구 · 가 본 곳의 지도를 이어서 펼 수 있다.';
  if(pinned)el('localLegend').textContent=pinned.rest?'하트는 선택한 회복 자리 · 붉은 화살은 버터':'깃발은 '+(pinned.side?'곁에서 할 일':'이번 목적지')+' · 붉은 화살은 버터';
  if(guide)el('localLegend').textContent=(guide.exit?'깃발은 보충하러 갈 출입구':'깃발은 선택한 보충 장소')+' · 붉은 화살은 버터';
  if(crossing)el('localLegend').textContent='점선은 걸어갈 길 · 금색 화살은 활로 건널 구간 · 붉은 화살은 버터';
  const rests=restPlaces(state,place);
  if(rests.length&&!pinned?.rest)el('localLegend').textContent+=' · 하트는 회복 자리';
  el('mapRest').hidden=!!guide||!rests.length;
  el('restPlaces').replaceChildren(...rests.map(rest=>{
   const b=document.createElement('button');b.type='button';b.dataset.rest=rest.key;
   b.textContent='♥ '+rest.name+(rest.ready?'':' · 물 없음');b.setAttribute('aria-pressed',String(pinned?.key===rest.key));b.onclick=()=>chooseRest(rest.key);return b;
  }));
  canvas.setAttribute('aria-label',SCENES[place].name+' 지도 · 출입구 '+exits.length+'개'+(place===state.scene?' · 버터가 있는 곳':''));
  el('passages').replaceChildren(...exits.map(exit=>{
   const b=document.createElement('button'),n=document.createElement('span'),text=document.createElement('span');
   b.type='button';b.dataset.exit=exit.id;b.dataset.closed=String(exit.locked);b.setAttribute('aria-pressed',String(exit.id===selected));
   n.className='inkNumber';n.textContent=exit.id;text.textContent=exit.known?exit.name:exit.direction+' · '+exit.name;
   const status=exit.locked?'잠김':exit.known?'가 본 길':'처음 가는 길';
   b.setAttribute('aria-label',exit.id+'번 '+exit.direction+' '+exit.name+' · '+status);
   b.append(n,text);
   if(exit.locked&&exit.known){const closed=document.createElement('small');closed.textContent='잠김';b.append(closed);}
   b.onclick=()=>choose(exit.id,true);return b;
  }));
  el('routeDetail').hidden=!chosen&&!pinned&&!guide;
  if(guide){
   const detail=crossing?crossingText(crossing,route,'보충할 곳으로'):
    !guide.rooms?'가 본 열린 길로는 아직 이곳과 이어지지 않는다. 가까운 장치나 다른 출입구를 살펴보자.':
    guide.exit?guide.exit.direction+' 출입구를 지나 '+SCENES[guide.exit.door.to].name+' 쪽으로 가자.':
    !route?'지금 선 자리에서 걸어갈 길이 끊겨 있다. 가까운 장치를 살펴보자.':
    route.length<2?'바로 곁에서 조사해 보충할 수 있다.':'점선을 따라가 곁에서 조사해 보충할 수 있다.';
   el('routeInk').textContent=guide.site.name+' · '+guide.site.offer+' · '+detail;el('nextMap').hidden=true;return;
  }
  if(pinned){
   if(pinned.rest&&place!==state.scene){el('routeInk').textContent=pinned.title+' · '+(pinned.ready?'가 본 장소의 회복 자리다. 이곳에 돌아와 곁에서 조사하면 쉴 수 있다.':'벽감으로 물이 돌아와야 마실 수 있다.');el('nextMap').hidden=true;return;}
   const pathText=slide?'두 줄은 돌판이 미끄러질 자국이다. 깃발 쪽을 보고 활을 쓰면 바위 앞에서 멈춘다.':crossing?crossingText(crossing,route,'목적지로'):!route?'지금 선 자리에서 걸어갈 길이 끊겨 있다. 가까운 장치를 살펴보자.':route.length<2?'버터가 이미 이 자리나 바로 옆에 있다.':'점선을 따라가면 목적지나 바로 옆에 닿는다.';
   el('routeInk').textContent=pinned.title+' · '+pathText;el('nextMap').hidden=true;return;
  }
  if(!chosen)return;
  const d=el('routeInk'),walk=place===state.scene;
  if(chosen.sluice)d.textContent=walk&&route?'돌추를 받침에 밀면 점선 너머의 수문이 열린다.':'출입구로 가는 길에 수문이 내려와 있다.';
  else if(!walk)d.textContent=chosen.direction+' 출입구 · '+(chosen.locked?'잠겨 있다.':chosen.known?'걸어 본 길이다.':'아직 걸어 보지 않았다.');
  else if(state.glide)d.textContent='돌판이 멎으면 거기서 걸어갈 길을 볼 수 있다.';
  else if(crossing)d.textContent=crossingText(crossing,route,chosen.direction+' 출입구로');
  else if(!route)d.textContent=chosen.direction+' 출입구 · 지금 선 자리에서 걸어서 닿는 길이 끊겨 있다.';
  else if(chosen.locked)d.textContent=route.length>1?'점선을 따라가면 잠긴 출입구 앞에 닿는다.':'바로 옆에 잠긴 출입구가 있다.';
  else d.textContent=route.length<=2?'바로 옆 출입구다.':chosen.direction+' 출입구까지 걸어가는 길을 점선으로 그렸다.';
  const next=el('nextMap');next.hidden=!chosen.known;
  if(chosen.known){next.textContent=SCENES[chosen.door.to].name+' 지도 보기';next.onclick=()=>{showLocal(chosen.door.to);select.focus({preventScroll:true});};}
 }
 function draw(){
  local.hidden=view!=='local';world.hidden=view!=='world';region.hidden=view!=='region';
  el('localView').setAttribute('aria-pressed',String(!local.hidden));el('worldView').setAttribute('aria-pressed',String(!world.hidden));
  el('regionView').setAttribute('aria-pressed',String(!region.hidden));
  if(!region.hidden){connections.show();return;}
  if(!local.hidden){drawPlace();return;}
  drawWorld(el('chart'),state,art);
  const known=new Map();
  for(const id of state.seen){const region=SCENES[id].region;if(!known.has(region)||id===state.scene)known.set(region,id);}
  el('charted').replaceChildren(...[...known].map(([region,id])=>{
   const b=document.createElement('button');b.textContent=regions.get(region)||SCENES[id].name;b.onclick=()=>{showLocal(id);select.focus({preventScroll:true});};return b;
  }));
 }
 el('localView').onclick=()=>{view='local';draw();panel.scrollTop=0;};el('worldView').onclick=showWorld;
 el('regionView').onclick=()=>{view='region';draw();panel.scrollTop=0;};
 el('returnToButter').onclick=()=>{showLocal(state.scene);select.focus({preventScroll:true});};
 el('clearSupply').onclick=()=>{supplyId=null;suppliesOpen=false;selected=0;pinned=null;drawPlace();panel.scrollTop=0;el('localView').focus({preventScroll:true});};
 select.onchange=()=>showLocal(select.value);
 suppliers.onchange=()=>chooseSupply(suppliers.value);
 canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;
  const mark=marks.reduce((near,v)=>{const d=Math.hypot(x-v.x,y-v.y);return d<near.d?{...v,d}:near;},{d:15});
  if(mark.id)choose(mark.id);
  else if(mark.rest)chooseRest(mark.rest);
 };
 return {
  begin(s,images){
   state=s;art=images;place=s.scene;selected=0;view='local';marks=[];pinned=null;panel.scrollTop=0;connections.begin(s);
   if(!supplyPlaces(s).some(site=>site.id===supplyId))supplyId=null;
   suppliesOpen=!!supplyId;
   select.replaceChildren(...[...s.seen].map(id=>{
    const option=document.createElement('option');option.value=id;option.textContent=SCENES[id].name+(id===s.scene?' · 버터':'');return option;
   }));
   select.disabled=s.seen.size<2;select.value=place;
  },
  show:draw,
  supplies(){suppliesOpen=true;place=state.scene;view='local';selected=0;pinned=null;draw();panel.scrollTop=0;if(supplyId)focusChart();suppliers.focus({preventScroll:true});},
  pin(task,side=false){
   if(!task)return;supplyId=null;suppliesOpen=false;place=state.scene;selected=0;view='local';pinned={...task,side};
   draw();panel.scrollTop=0;
   focusChart();
  },
  turnRoom(direction){
   if(view==='region')return connections.turn(direction);
   if(view==='local'&&document.activeElement===suppliers){
    const options=[...suppliers.options].filter(option=>option.value),i=options.findIndex(option=>option.value===supplyId);
    if(options.length)chooseSupply(options[i<0?(direction>0?0:options.length-1):(i+direction+options.length)%options.length].value,false);
    return true;
   }
   if(document.activeElement!==select||select.disabled||view!=='local')return false;
   const options=[...select.options],i=options.findIndex(option=>option.value===place);
   showLocal(options[(i+direction+options.length)%options.length].value);return true;
  },
  confirmSupply(){
   if(view!=='local'||document.activeElement!==suppliers)return false;
   const id=suppliers.value||supplyPlaces(state)[0]?.id;if(id)chooseSupply(id);
   return true;
  }
 };
}
