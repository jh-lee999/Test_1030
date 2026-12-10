import {SCENES} from './worldtree-journey-world.js?v=contact264';
import {mapExits,pencilTrip,pencilTo} from './worldtree-atlas.js?v=contact264';
import {BREAD_COST,breadCount,breadCapacity} from './worldtree-journey-forage.js?v=contact264';
import {delivered,flaskStatus} from './worldtree-relief.js?v=secrets194b';
import {restPlaces} from './worldtree-rest.js?v=contact264';
import {maxHealth} from './worldtree-health.js?v=foundry68';

// Existing, visited suppliers only. Planning never purchases or moves Butter.
export function supplyPlaces(s){
 const places=[],count=breadCount(s),capacity=breadCapacity(s);
 const add=(scene,kind,detail)=>{
  if(!s.seen.has(scene))return;
  const object=SCENES[scene].props.find(p=>p.kind===kind);if(object)places.push({...detail,scene,x:object.x,y:object.y});
 };
 if(count<capacity){
  add('hub','breadCart',{id:'cart',name:'에슈르의 빵수레',offer:'우유빵 '+BREAD_COST+'골드'});
  add('bakery','bakeryTill',{id:'pantry',name:'빵집 진열대',offer:'우유빵 '+BREAD_COST+'골드'});
 }
 if(delivered(s)&&flaskStatus(s)!=='full'){
  const empty=flaskStatus(s)==='empty';
  add('dispensary',empty?'still':'wardPosher',{id:'clinic',name:empty?'약방 증류기':'포셔의 비상약',offer:empty?'빈 약병 채우기':'배달한 비상약 받기'});
 }
 // Remember existing free recovery as well as shops. One ready place per
 // visited room is enough; a dry cup or an unseen healer is not a destination.
 if(s.hp<maxHealth(s))for(const scene of s.seen){
  const rest=restPlaces(s,scene).find(place=>place.ready);
  if(rest)places.push({id:'rest-'+scene+'-'+rest.kind,name:rest.name,offer:'체력 회복 · 무료',scene,x:rest.x,y:rest.y});
 }
 return places;
}

function departures(s){
 const choices=new Map();
 for(const exit of mapExits(s,s.scene)){
  if(exit.locked||!exit.known)continue;
  const trip=pencilTrip(s,s.scene,exit.door,exit.locked);if(!trip)continue;
  let distance=trip.path.length-1;
  if(trip.crossing){
   const {from,to}=trip.crossing,landed={...s,p:to,motion:null,leap:null};
   const after=pencilTo(landed,s.scene,exit.door,exit.locked);if(!after)continue;
   distance+=Math.abs(to.x-from.x)+Math.abs(to.y-from.y)+after.length-1;
  }
  const old=choices.get(exit.door.to);
  // Keep the existing room-chain order and stable ties. Only parallel doors
  // to the same next room compete; the owned-tool trip remains unchanged.
  if(!old||distance<old.distance)choices.set(exit.door.to,{exit,trip,distance});
 }
 return choices;
}

export function supplyRoute(s,id){
 const site=supplyPlaces(s).find(p=>p.id===id);if(!site)return null;
 if(site.scene===s.scene){
  const trip=pencilTrip(s,s.scene,site);
  return {site,rooms:[s.scene],exit:null,path:trip?.path??null,...(trip?.crossing?{crossing:trip.crossing}:{})};
 }
 const first=departures(s),queue=[s.scene],previous=new Map([[s.scene,null]]);
 for(const scene of queue){
  const exits=scene===s.scene?[...first.values()].map(choice=>choice.exit):mapExits(s,scene);
  for(const exit of exits){
   const next=exit.door.to;
   if(exit.locked||!exit.known||previous.has(next))continue;
   previous.set(next,scene);queue.push(next);
   if(next===site.scene){
    const rooms=[];for(let p=next;p!==null;p=previous.get(p))rooms.push(p);rooms.reverse();
    const {exit:departure,trip}=first.get(rooms[1]);
    return {site,rooms,exit:departure,path:trip.path,...(trip.crossing?{crossing:trip.crossing}:{})};
   }
  }
 }
 return {site,rooms:null,exit:null,path:null};
}
