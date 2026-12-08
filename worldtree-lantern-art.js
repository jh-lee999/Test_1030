import {DARK_ROOMS,lanternRadius,lanternLit,lampLit,lightPolygon} from './worldtree-lantern.js?v=lantern217';
const T=32,W=800,H=544;
function pool(c,map,at,r,strength,occlude=true){
 c.save();
 if(occlude){
  const outline=lightPolygon(map,at,r);c.beginPath();
  outline.forEach((p,i)=>i?c.lineTo(p.x*T,p.y*T):c.moveTo(p.x*T,p.y*T));c.closePath();c.clip();
 }
 const x=at.x*T,y=at.y*T,radius=r*T,g=c.createRadialGradient(x,y,radius*.12,x,y,radius);
 g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(.48,'rgba(0,0,0,'+(strength*.95)+')');
 g.addColorStop(.75,'rgba(0,0,0,'+(strength*.56)+')');g.addColorStop(1,'rgba(0,0,0,0)');
 c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);c.restore();
}
export function lanternFixtures(c,s,quiet){
 const room=DARK_ROOMS[s.scene];if(!room)return [];
 // The entrance pool lights the existing stair; it has no standing sconce.
 return room.lamps.filter(lamp=>lamp.fixture!==false).map(lamp=>({y:Math.floor(lamp.y)+.01,paint:()=>{
  const x=Math.round(lamp.x*T),y=Math.round(lamp.y*T)-18;
  c.fillStyle='#534a47';c.fillRect(x-4,y-3,8,13);c.fillRect(x-6,y+10,12,3);
  c.fillStyle='#a68a60';c.fillRect(x-3,y-2,6,10);c.fillRect(x-5,y-4,10,2);
  const on=lampLit(s,lamp);
  c.fillStyle=on?'#ffe4a0':'#726a5b';c.fillRect(x-2,y,4,6);
  if(on){
   c.fillStyle='#fff2c9';c.fillRect(x-1,y,2,4);
   const spark=s.events.findLast(e=>e.type==='lampLit'&&e.id===lamp.id),age=spark?s.clock-spark.t:Infinity;
   if(!quiet&&age<.9){
    c.save();c.globalAlpha=1-age/.9;c.fillStyle='#ffe4a0';
    for(let i=0;i<3;i++)c.fillRect(x+(i-1)*(3+age*5),y-3-age*(9+i*3),2,2);
    c.restore();
   }
  }
 }}));
}
export function lanternLighting(){
 const base=document.createElement('canvas'),mask=document.createElement('canvas');
 base.width=mask.width=W;base.height=mask.height=H;
 const fixed=base.getContext('2d'),shade=mask.getContext('2d');
 let scene=null,stamp=null,terrain=null,state=null,brightness=0,lastClock=0,maskAt=null,maskLight=-1;
 return function draw(c,s,map,p,quiet){
  const room=DARK_ROOMS[s.scene];if(!room)return;
  const lamps=room.lamps.map(lamp=>lampLit(s,lamp)?1:0).join('')+':'+lanternRadius(s);
  if(scene!==s.scene||stamp!==lamps||terrain!==map){
   scene=s.scene;stamp=lamps;terrain=map;maskAt=null;fixed.clearRect(0,0,W,H);fixed.fillStyle='rgba(13,20,31,.97)';fixed.fillRect(0,0,W,H);
   for(const lamp of room.lamps)if(lampLit(s,lamp))pool(fixed,map,lamp,lamp.r,.94,room.occlude!==false);
  }
  const on=lanternLit(s)?1:0;
  if(state!==s){state=s;brightness=on;lastClock=s.clock;}
  const elapsed=Math.max(0,Math.min(.1,s.clock-lastClock));lastClock=s.clock;
  brightness=quiet?on:brightness+Math.max(-elapsed*5,Math.min(elapsed*5,on-brightness));
  const at={x:p.x+.5,y:p.y+.45};
  // The light has no time animation once its fade settles. Reuse the complete
  // mask while standing; moving, fading or lighting a fixture rebuilds it at
  // the exact original position and brightness, without rounding the light.
  if(!maskAt||maskAt.x!==at.x||maskAt.y!==at.y||maskLight!==brightness){
   shade.clearRect(0,0,W,H);shade.drawImage(base,0,0);
   // Even with the lamp off, Butter and the immediate footing remain legible.
   pool(shade,map,at,1.28,.6+brightness*.36,false);
   if(brightness>0)pool(shade,map,at,lanternRadius(s),.99*brightness,room.occlude!==false);
   maskAt=at;maskLight=brightness;
  }
  c.drawImage(mask,0,0);
 };
}
