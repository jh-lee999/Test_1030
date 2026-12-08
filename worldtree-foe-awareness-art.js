// Field punctuation belongs to the actor, never to an NPC speech bubble.
import {BUTTER_WORLD_SIZE} from './worldtree-actor-density.js?v=focus187';
const glyphs={notice:['010','010','010','010','000','010'],search:['111','001','011','010','000','010']};
export const stunActive=(e,clock)=>e.hp>0&&e.phase==='stun'&&Number.isFinite(e.since)&&Number.isFinite(e.until)&&clock>=e.since&&clock<e.until;
export function awarenessMark(c,s,e,p){
 const a=e.awareness;if(!e.hp||!a||stunActive(e,s.clock))return;
 const search=a.searchAt!=null,age=s.clock-(search?a.searchAt:a.noticedAt);
 if(age<0||age>(search ? .75 : .55)||['strike','tumble','gone'].includes(e.phase))return;
 const x=Math.round((p.x+.5)*32-3),y=Math.round((p.y+.85)*32-44),glyph=glyphs[search?'search':'notice'];
 c.save();c.fillStyle='#574d53';
 for(let row=0;row<glyph.length;row++)for(let col=0;col<3;col++)if(glyph[row][col]==='1')c.fillRect(x+col*2-1,y+row*2-1,4,4);
 c.fillStyle=search?'#e7dbc0':'#f3ce91';
 for(let row=0;row<glyph.length;row++)for(let col=0;col<3;col++)if(glyph[row][col]==='1')c.fillRect(x+col*2,y+row*2,2,2);
 c.restore();
}

// Status follows the real stagger window, including a shield break that dealt
// no HP damage. Keep it above whole source bodies; do not invent a hurt pose,
// health display, target lane, bonus damage or additional stun duration.
export function stunMark(c,s,e,p,bodyTop,quiet=false,hero=null){
 if(!stunActive(e,s.clock)||!Number.isFinite(bodyTop))return false;
 const x=(p.x+.5)*32,y=bodyTop-7,angle=quiet?0:(s.clock-e.since)*7;
 c.save();c.lineWidth=1;c.strokeStyle='#756052';c.fillStyle='#f6db94';
 for(let i=0;i<2;i++){
  const turn=angle+i*Math.PI;let xx=Math.round(x+Math.cos(turn)*9),yy=Math.round(y+Math.sin(turn)*2);
  if(hero){
   // In close vertical melee the enemy's head sits behind Butter's face.
   // Move only the small status star outside her whole-body reservation.
   const hx=(hero.x+.5)*32,hy=(hero.y+.88)*32,half=BUTTER_WORLD_SIZE/2,left=hx-half,right=hx+half;
   if(yy+4>hy-BUTTER_WORLD_SIZE&&yy-4<hy+3&&xx+4>left&&xx-4<right){
    yy=Math.round(bodyTop+7+Math.sin(turn)*2);
    if(yy+4>hy-BUTTER_WORLD_SIZE&&yy-4<hy+3)xx=x<=left?left-4:x>=right?right+4:xx<hx?left-4:right+4;
   }
  }
  c.beginPath();
  for(let point=0;point<10;point++){
   const a=point*Math.PI/5-Math.PI/2,r=point%2?1.3:3.1,px=xx+Math.cos(a)*r,py=yy+Math.sin(a)*r;
   if(point)c.lineTo(px,py);else c.moveTo(px,py);
  }
  c.closePath();c.fill();c.stroke();
 }
 c.restore();return true;
}
