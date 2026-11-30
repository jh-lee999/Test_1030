import {T,map,cols,rows,tile,buildings,props,homes,dock} from './berry-post-world.js';
import {BUTTER_ORIGINAL} from './assets/butter-original36/atlas.js';
import {display} from './berry-post-engine.js';

function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function dots(c,x,y,color){rect(c,x-2,y,5,1,color);rect(c,x-1,y-1,3,3,color);}
function sprite(c,img,x,y,w,h,dx,dy,dw=w,dh=h){
 c.drawImage(img,x*T,y*T,w*T,h*T,Math.round(dx),Math.round(dy),dw*T,dh*T);
}
function noise(x,y){let n=Math.imul(x+97,1597334677)^Math.imul(y+37,3812015801);return (n>>>0)/4294967296;}
async function load(url){const im=new Image();im.src=url;await im.decode();return im;}
export async function prepare(){
 const [sheet,animals,poster,keeper]=await Promise.all([load('assets/berry-post/harbor.png'),load('assets/berry-post/animals.png'),load('assets/butter-original36/poster.png'),load('assets/berry-post/keeper.png')]);
 const art={sheet,animals,poster,keeper,frames:{}};
 for(const k of ['walk','idle','shoot'])load(BUTTER_ORIGINAL.clips[k].image).then(im=>art.frames[k]=im).catch(()=>{});
 art.scenery=scenery(sheet);return art;
}
const propArt={laundry:[8,4,1,1],basket:[11,8,1,1],mailbox:[10,5,1,1],pot:[0,6,1,1],crate:[2,6,1,1],barrel:[17,8,1,1],sacks:[14,8,1,1],rope:[4,7,1,1]};
function lamp(c,x,y){
 rect(c,x+7,y-4,2,19,'#665442');rect(c,x+4,y-7,8,8,'#594c40');rect(c,x+5,y-6,6,5,'#ffc86a');rect(c,x+3,y-8,10,2,'#715342');rect(c,x+6,y-10,4,2,'#705545');
}
function scenery(sheet){
 const ground=document.createElement('canvas');ground.width=cols*T;ground.height=rows*T;
 const c=ground.getContext('2d');c.imageSmoothingEnabled=false;
 const items=[];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const t=tile(x,y),px=x*T,py=y*T,n=noise(x,y);
   const sea=t==='~'||t==='=';
   rect(c,px,py,T,T,sea?'#6296a1':t===':'?'#f4c88d':'#edc18a');
   if(sea){
     if(tile(x,y-1)!=='~'&&tile(x,y-1)!=='='){
       rect(c,px,py,T,3,'#977851');rect(c,px,py+3,T,2,'#c4c19a');rect(c,px,py+5,T,1,'#acced0');
     }
     if(t==='=')sprite(c,sheet,25,8,1,1,px,py);
   }else if(t==='#'){
     rect(c,px,py,T,T,'#83995f');
     if(y===13&&x>=21&&x<=28){items.push({y:py+14,draw:c=>sprite(c,sheet,x%3===0?2:17,x%3===0?6:8,1,1,px,py)});}
     else if(!buildings.some(([bx,by,bw,bh])=>x>=bx&&x<bx+bw&&y>=by&&y<by+bh)){
       const big=y%2===0&&x%2===0&&tile(x+1,y)==='#'&&tile(x,y+1)==='#'&&tile(x+1,y+1)==='#';
       if(big)items.push({y:(y+2)*T-1,draw:c=>sprite(c,sheet,n>.5?0:6,10,2,2,px,py)});
       else items.push({y:py+13,draw:c=>sprite(c,sheet,n>.35?0:6,10,2,2,px-2,py-3,1.25,1.25)});
     }
   }else{
     if(x<10&&y<7&&t!==':'){
       sprite(c,sheet,22,11,1,1,px,py);
       if(n>.74)sprite(c,sheet,1,8,1,1,px,py);
     }else {
       if(t===':'&&y>=7&&y<=8){
         rect(c,px,py+14,16,1,'#e4b782');rect(c,px+(y%2?4:11),py+3,1,11,'#eac08a');
       }
       for(let j=0;j<3;j++)rect(c,px+2+noise(x*j+3,y)*11,py+3+noise(y*j+8,x)*10,2,1,n>.5?'#dcb079':'#f8d39d');
     }
   }
 }
 for(const [bx,by,w,h,type] of buildings){
   const dx=bx*T,dy=by*T,src={post:12,warehouse:4,home:0,shop:8}[type];
   items.push({y:(by+h)*T-1,draw:c=>{
     rect(c,dx+4,dy+h*T-2,w*T-2,5,'#ba9268');sprite(c,sheet,src,0,4,3,dx,dy,w,h);
     if(type==='post'){rect(c,dx+w*T-18,dy+h*T-17,13,9,'#6d5346');envelope(c,dx+w*T-16,dy+h*T-15,9);}
     if(type==='shop'){for(let k=0;k<w*4;k++){rect(c,dx+k*4,dy+27,4,6,k%2?'#efe1ae':'#648e89');rect(c,dx+k*4,dy+32,4,2,k%2?'#d7be8e':'#557873');}}
   }});
 }
 for(const [x,y,kind] of props){
   const a=propArt[kind];items.push({y:(y+1)*T-2,draw:c=>a?sprite(c,sheet,...a,x*T,y*T):lamp(c,x*T,y*T)});
 }
 for(const h of homes){const x=h.x*T,y=h.y*T;rect(c,x+2,y+11,12,3,'#ac8056');rect(c,x+3,y+9,10,3,'#ddaf77');}
 for(const x of [5,7])for(const y of [16,18]){rect(c,x*T+1,y*T,3,11,'#735e4f');rect(c,x*T,y*T-1,5,3,'#b59a72');}
 // Two timber noticeboards name the branches from the post office.
 for(const [x,y,label] of [[6,8,'빨랫마당 ↑'],[18,6,'장터'],[8,15,'← 선착장']]){
   const a=x*T,b=y*T;items.push({y:b+4,draw:c=>{
     c.font='5px sans-serif';c.textAlign='center';const width=Math.ceil(c.measureText(label).width)+5;
     rect(c,a,b-3,2,7,'#7e5940');rect(c,a-width/2,b-8,width,7,'#72533e');c.fillStyle='#ffebbd';c.fillText(label,a,b-3);
   }});
 }
 // The market strings pennants between the two shopfronts; their shadow falls across the cobbles.
 for(const [ax,ay,length] of [[11*T,7*T-5,8*T],[4*T,13*T-6,4*T]]){
   items.push({y:ay,draw:c=>{
     for(let i=0;i<length;i++){const y=ay+Math.round(3*Math.sin(i*Math.PI/length));rect(c,ax+i,y,1,1,'#977951');
       if(i>4&&i<length-6&&i%12===0){const color=['#bd6c54','#f2d68d','#739c90'][(i/12)%3];for(let j=0;j<4;j++)rect(c,ax+i+j,y+1+j,7-j*2,1,color);}
     }
   }});
 }
 // Racks and drying nets sit against the fish-market stalls.
 for(const [x,y] of [[12,12],[17,12],[25,3]]){
   items.push({y:y*T+14,draw:c=>{
     sprite(c,sheet,14,5,2,1,x*T,y*T);
     for(let i=0;i<3;i++){const a=x*T+4+i*8,b=y*T+9;rect(c,a,b,5,2,'#b2c7bf');rect(c,a+4,b-1,2,3,'#68959b');rect(c,a,b,1,1,'#384e52');}
   }});
 }
 // Stationary dockside bollards and pennants make the return destination visible from the street.
 items.push({y:16*T-1,draw:c=>{for(const x of [5,7]){rect(c,x*T,15*T+1,2,16,'#6d5949');rect(c,x*T+2,15*T+1,8,4,'#ba5a4a');rect(c,x*T+2,15*T+5,5,2,'#ba5a4a');}}});
 items.sort((a,b)=>a.y-b.y);return {ground,items};
}
function envelope(c,x,y,w){rect(c,x,y,w,5,'#fff0c2');rect(c,x+1,y+1,2,1,'#b09574');rect(c,x+w-3,y+1,2,1,'#b09574');rect(c,x+w/2,y+2,1,1,'#b68665');}
function bird(c,x,y,id,clock,moving){
 const body=id?'#b9d6da':'#f6d48c',light=id?'#ecf1dd':'#ffecaf',ink='#524b49';
 const bob=moving?Math.abs(Math.sin(clock*14))*2:Math.sin(clock*3+id)*.6;
 y=Math.round(y-bob);x=Math.round(x);
 rect(c,x-4,y,2,2,'#bc844f');rect(c,x+2,y,2,2,'#bc844f');rect(c,x-6,y-7,12,6,ink);rect(c,x-4,y-10,8,10,ink);
 rect(c,x-5,y-7,10,5,body);rect(c,x-3,y-9,6,8,light);rect(c,x-4,y-7,2,2,'#332f35');rect(c,x-7,y-5,3,2,'#e2a256');rect(c,x+4,y-6,3,3,body);
 rect(c,x+1,y-4,5,4,'#986047');rect(c,x+2,y-4,3,2,'#f5dea4');
}
function signal(c,x,y,char){
 rect(c,x-3,y-8,7,8,'#fff1c8');rect(c,x-2,y,2,2,'#fff1c8');c.fillStyle='#78493c';c.font='bold 7px monospace';c.textAlign='center';c.fillText(char,x+.5,y-1);
}
function berry(c,x,y){
 dots(c,x,y,'#a24249');rect(c,x-1,y-2,2,1,'#f8a18a');rect(c,x,y-4,3,2,'#5e8858');
}
export function draw(field,g,art){
 const ctx=field.getContext('2d'),w=matchMedia('(max-width:530px)').matches?235:310,h=matchMedia('(max-width:530px)').matches?170:179;
 const dp=display(g.player),px=dp.x*T+8,py=dp.y*T+12;
 const cx=Math.round(Math.max(0,Math.min(cols*T-w,px-w*.49))),cy=Math.round(Math.max(0,Math.min(rows*T-h,py-h*.40)));
 ctx.setTransform(field.width/w,0,0,field.height/h,0,0);ctx.imageSmoothingEnabled=false;
 ctx.save();ctx.translate(-cx,-cy);ctx.drawImage(art.scenery.ground,0,0);
 for(let y=Math.floor(cy/T);y<Math.min(rows,(cy+h)/T);y++)for(let x=Math.floor(cx/T);x<Math.min(cols,(cx+w)/T);x++){
   if(tile(x,y)==='~'){const phase=(g.clock*.45+noise(x,y))%1;if(phase<.6)rect(ctx,x*T+2+phase*4,y*T+7,3+Math.sin(phase*5)*4,1,'#9cc2bf');}
 }
 const shipX=8*T+3+g.depart*19,shipY=17*T+Math.round(Math.sin(g.clock*2));
 rect(ctx,shipX+25,shipY-15,2,22,'#795b47');rect(ctx,shipX+27,shipY-15,10,4,'#ac554a');
 ctx.drawImage(art.keeper,0,0,16,16,Math.round(shipX+21),shipY-8,16,16);
 sprite(ctx,art.sheet,26,10,2,1,shipX,shipY,2.6,1.3);
 for(const b of g.birds.filter(v=>v.mood==='aboard')){
   const t=1-(b.boardTime||0)/.55,p=display(b);
   const x=(1-t)*(p.x*T+8)+t*(shipX+10+b.id*12),y=(1-t)*(p.y*T+12)+t*(shipY+9)-Math.sin(Math.PI*t)*15;
   bird(ctx,x,y,b.id,g.clock,false);
 }
 if(g.fruit)berry(ctx,g.fruit.x*T+8,g.fruit.y*T+9);
 const actors=[];
 for(const b of g.birds.filter(v=>v.mood!=='aboard')){
   const p=display(b),x=p.x*T+8,y=p.y*T+12;
   actors.push({y,draw:c=>{bird(c,x,y,b.id,g.clock,b.travel>0);if(b.mood==='return')signal(c,x,y-12,'!');else if(g.whistle>.28&&b.mood==='follow')signal(c,x,y-12,'♪');}});
 }
 const hog=display(g.hog),hx=hog.x*T+8,hy=hog.y*T+12;
 actors.push({y:hy,draw:c=>{c.save();c.translate(hx,hy);c.scale(-g.hog.face,1);const jump=g.hog.travel?Math.abs(Math.sin(g.clock*13))*1.5:0;c.drawImage(art.animals,73,0,16,13,-10,-15-jump,20,16);c.restore();if(g.fruit?.noticed)signal(c,hx,hy-16,'♥');else if(g.hog.alert)signal(c,hx,hy-16,'!');}});
 actors.push({y:py,draw:c=>{
   const name=g.flight&&art.frames.shoot?'shoot':g.player.travel&&art.frames.walk?'walk':'idle',clip=BUTTER_ORIGINAL.clips[name];
   const fraction=name==='shoot'?g.flight.time/.30:(g.clock%clip.duration)/clip.duration;
   const f=Math.min(clip.frames-1,Math.floor(fraction*clip.frames)),scale=.195;
   c.fillStyle='#775c444d';c.beginPath();c.ellipse(px,py+1,5.2,2,0,0,Math.PI*2);c.fill();c.save();c.translate(px,py);c.scale(g.player.face*scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   if(art.frames[name])c.drawImage(art.frames[name],f%clip.columns*clip.width,Math.floor(f/clip.columns)*clip.height,clip.width,clip.height,-clip.origin[0],-clip.origin[1],clip.width,clip.height);
   else c.drawImage(art.poster,-74,-141);c.restore();
 }});
 if(g.whistle>0){ctx.strokeStyle='rgba(255,246,196,'+g.whistle+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(px,py,3+(1-g.whistle/.65)*43,2+(1-g.whistle/.65)*22,0,0,Math.PI*2);ctx.stroke();}
 const visible=art.scenery.items.filter(o=>o.y>=cy-8&&o.y<=cy+h+55);
 for(const o of visible.concat(actors).sort((a,b)=>a.y-b.y))o.draw(ctx);
 if(g.flight){const k=g.flight.time/.30,a=g.flight.from,b=g.flight.to;berry(ctx,(a.x+(b.x-a.x)*k)*T+8,(a.y+(b.y-a.y)*k)*T+9-12*(1-k)-Math.sin(k*Math.PI)*15);}
 ctx.restore();return {w,h,cx,cy};
}
