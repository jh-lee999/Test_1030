import {polygon,stroke,rect} from './worldtree-fieldcraft-art.js?v=openways51';

// The lower lid stays on the same ground point the patrol has chosen to hit.
const dark='#555963',mint='#93ddc3',cream='#fff0c2',rose='#dd96a0';
export function gazeOnGround(c,s,quiet){
 const mark=s.gaze;if(!mark)return;
 const age=s.clock-mark.since,left=mark.until-s.clock;
 const x=Math.round((mark.at.x+.5)*32),y=Math.round((mark.at.y+.88)*32);
 c.save();c.globalAlpha=Math.min(1,Math.max(.25,left*3));
 if(age<.23&&!quiet){
  const ox=(mark.from.x+.5)*32,oy=(mark.from.y+.88)*32-22;
  const u=Math.min(1,age/.16);
  for(let i=0;i<4;i++){
   const v=Math.max(0,u-i*.080),px=ox+(x-ox)*v,py=oy+(y-oy)*v-Math.sin(v*Math.PI)*8;
   rect(c,px-1,py-1,i?2:4,i?2:3,i%2?rose:mint);
  }
 }
 const iris=quiet?4:Math.max(1,Math.round(4*Math.min(1,age*8,left*4)));
 polygon(c,[[x-12,y],[x-6,y-iris],[x,y-iris-1],[x+6,y-iris],[x+12,y],[x+6,y+iris],[x,y+iris+1],[x-6,y+iris]],dark);
 stroke(c,[[x-11,y],[x-6,y-iris],[x,y-iris-1],[x+6,y-iris],[x+11,y]],mint,2);
 stroke(c,[[x-10,y+1],[x-5,y+iris],[x+3,y+iris],[x+10,y+1]],rose,2);
 rect(c,x-1,y-iris+1,3,iris*2-1,cream);rect(c,x+1,y-iris,2,2,'#ffffff');
 if(age<.38&&!quiet){
  const r=11+age*39;c.globalAlpha*=1-age/.38;c.strokeStyle=mint;c.lineWidth=2;
  c.beginPath();c.ellipse(x,y,r,r*.42,0,0,2*Math.PI);c.stroke();
 }
 c.restore();
}
export function gazeNoticed(c,e,at,s){
 if(!e.hp||!s.gaze)return;
 const chose=e.gazeAim&&e.gazeAim.x===s.gaze.at.x&&e.gazeAim.y===s.gaze.at.y&&['wind','strike'].includes(e.phase);
 if(!chose&&(!s.gaze.listeners.has(e.id)||s.clock-s.gaze.since>.58))return;
 const x=Math.round((at.x+.5)*32+12),y=Math.round((at.y+.85)*32-(e.kind==='drone'?37:29));
 polygon(c,[[x-3,y],[x,y-4],[x+3,y],[x,y+3]],mint,dark);rect(c,x,y-1,1,2,cream);
}
