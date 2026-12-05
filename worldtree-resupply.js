import {SCENES} from './worldtree-journey-world.js?v=underfoot139';
import {mapExits,pencilRoute,pencilTo} from './worldtree-atlas.js?v=underfoot139';
import {BREAD_COST} from './worldtree-journey-forage.js?v=underfoot139';
import {delivered,flaskStatus} from './worldtree-relief.js?v=clinic137';

// Existing, visited suppliers only. Planning never purchases or moves Butter.
export function supplyPlaces(s){
 const places=[],count=s.purse.bun?(s.purse.spare?2:1):0,capacity=s.archive.stair?2:1;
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
 return places;
}

export function supplyRoute(s,id){
 const site=supplyPlaces(s).find(p=>p.id===id);if(!site)return null;
 if(site.scene===s.scene)return {site,rooms:[s.scene],exit:null,path:pencilTo(s,s.scene,site)};
 const queue=[s.scene],previous=new Map([[s.scene,null]]),via=new Map();
 for(const scene of queue){
  for(const exit of mapExits(s,scene)){
   const next=exit.door.to;
   if(exit.locked||!exit.known||previous.has(next))continue;
   // A known connection cannot guide Butter through a blocked first approach.
   if(scene===s.scene&&!pencilRoute(s,scene,exit))continue;
   previous.set(next,scene);via.set(next,exit);queue.push(next);
   if(next===site.scene){
    const rooms=[];for(let p=next;p!==null;p=previous.get(p))rooms.push(p);rooms.reverse();
    const first=via.get(rooms[1]);return {site,rooms,exit:first,path:pencilRoute(s,s.scene,first)};
   }
  }
 }
 return {site,rooms:null,exit:null,path:null};
}
