import {rect,stroke,polygon,sample,banks,bankRim,sideDoor,craft} from './worldtree-fieldcraft-art.js?v=openways51';
import {compassDoor,compassOpening} from './worldtree-neti.js?v=magnet56';

const T=32,ink='#554846',beam='#82634e',honey='#cfaa78';
const timber={floor:'#ad916f',edge:'#534c4a',stone:'#9b7b5f',shade:'#423e3d',light:'#c8a578'};
function oval(c,x,y,rx,ry,fill,outline){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 if(outline){c.strokeStyle=outline;c.lineWidth=1;c.stroke();}
}
const floor=(map,x,y)=>map.tiles[y]?.[x]==='.';
function cave(c,map){
 rect(c,0,0,800,544,'#444846');
 // Long seams and rounded ledges run through the same cavern as the house.
 for(let row=0;row<12;row++){
  const ridge=[],yy=row*43-8;
  for(let x=-36;x<=840;x+=39){
   const n=sample(x,row);ridge.push([x,yy+(n%22)],[x+18,yy+(n%22)-2]);
  }
  polygon(c,[...ridge,[841,555],[-38,555]],['#454c4a','#4d5450','#515951','#4a514c'][row%4]);
  stroke(c,ridge,'#60685c',3);
  for(let x=row%3*46-38;x<832;x+=122){
   const n=sample(x,row);stroke(c,[[x,yy+9],[x+3,yy+18],[x-4,yy+23],[x-3,yy+33]],'#424a47',2);
   stroke(c,[[x+13,yy+25],[x+28,yy+24],[x+44,yy+27]],'#555e55');
   if(n%2===0)stroke(c,[[x+32,yy+12],[x+53,yy+14],[x+67,yy+11]],'#657063');
  }
 }
 const shape=banks(c,map,(x,y)=>floor(map,x,y),{dark:'#534e44',rock:'#8b8168',lip:'#b3a582'},10);
 c.save();c.clip(shape.clip);rect(c,0,0,800,544,'#a39d81');
 for(let y=8;y<544;y+=17)for(let x=3;x<800;x+=22){
  const n=sample(x,y),xx=x+n%10,yy=y+(n>>>6)%8;
  if(n%4!==0)continue;
  polygon(c,[[xx-5,yy],[xx-2,yy-3],[xx+3,yy-3],[xx+6,yy-1],[xx+5,yy+1],[xx,yy+2]],'#979378');
  rect(c,xx-2,yy-3,4,1,'#b7b093');
 }
 // Shallow rings of mineral deposits and little scatter at the edges.
 for(const [xx,yy,w] of [[200,275,43],[316,365,47],[531,326,38],[592,221,34],[377,254,23]]){
  for(let i=0;i<3;i++)stroke(c,[[xx-w+i*7,yy+i*4],[xx-9+i*5,yy-4+i*4],[xx+14,yy-3+i*3],[xx+w,yy+1+i*3]],i===1?'#b1aa8e':'#97947b');
 }
 const trail=[[108,333],[174,333],[231,327],[278,318],[319,312],[357,303],[399,290],[429,270],[432,251]];
 for(const [color,width] of [['#979279',43],['#baae8e',39],['#c0b395',28]])stroke(c,trail,color,width);
 for(const [x,y] of [[166,331],[203,329],[251,323],[287,317],[321,310],[365,300],[399,286]]){
  stroke(c,[[x-5,y+2],[x-2,y+3],[x+1,y+2]],'#a7997c');stroke(c,[[x+7,y-4],[x+10,y-3]],'#a7997c');
 }
 c.restore();bankRim(c,shape,'#c4b996');
 const boundary=shape.edges.filter(edge=>edge.side===0);
 for(const [i,edge] of boundary.entries()){
  const [a,b]=edge.pts[2],n=sample(i,29);
  if(n%3===0||a>355&&a<506)continue;
  for(let j=0;j<3;j++){
   const cx=a-7+j*9,h=3+(n>>>(j*3))%7;
   polygon(c,[[cx-8,b+1],[cx-7,b-h+2],[cx-2,b-h-1],[cx+3,b-h],[cx+7,b-3],[cx+8,b],[cx+3,b+2]],j===1?'#828370':'#95947d','#686e5f');
   stroke(c,[[cx-6,b-h+2],[cx-2,b-h],[cx+2,b-h+1]],'#b2aa8c');
  }
 }
}
function logWall(c,x,y,n){
 rect(c,x,y-36,T,37,ink);
 for(let j=0;j<4;j++){
  const yy=y-34+j*8;rect(c,x,yy,32,7,['#987658','#a07b5b','#927055'][(n+j)%3]);
  rect(c,x,yy+1,32,1,'#b6906a');rect(c,x,yy+6,32,1,'#795e4e');
 }
 if(n%3===0){rect(c,x,y-37,5,37,'#6f584c');rect(c,x+1,y-37,2,36,'#b08b64');}
 rect(c,x,y-3,32,4,'#685549');
}
function windowPane(c,x,y){
 rect(c,x-12,y-12,25,26,ink);rect(c,x-10,y-10,21,21,'#a9b6a0');rect(c,x-8,y-9,7,8,'#ebd9a6');
 rect(c,x+2,y-9,7,8,'#d8cfaa');rect(c,x-8,y+2,7,6,'#c1c7a6');
 rect(c,x-1,y-10,2,21,'#8e7659');rect(c,x-10,y,21,2,'#8e7659');rect(c,x-14,y+11,29,3,'#c49f73');
}
function interior(c,map){
 const store=map.id==='netiStore';
 rect(c,0,0,800,544,'#3f393b');
 const clip=new Path2D();
 map.tiles.forEach((row,y)=>row.forEach((_,x)=>{if(floor(map,x,y))clip.rect(x*T,y*T,T,T);}));
 c.save();c.translate(0,6);c.fillStyle='#655246';c.fill(clip);c.restore();
 c.save();c.clip(clip);rect(c,0,0,800,544,store?'#977f64':'#ad8a6a');
 const planks=store?['#a38a6d','#ab9272','#a68d70','#a48e70']:['#bb9879','#bb9b7c','#c3a17e','#bd9a77'];
 for(let row=9;row<37;row++)for(let col=0;col<14;col++){
  const start=(row*17)%52,n=sample(row,col),x=col*55+start,y=row*13;
  rect(c,x,y,54,12,planks[n%4]);rect(c,x+1,y,52,1,store?'#c0a47b':'#d2b08b');
  if(n%2===0)stroke(c,[[x+8,y+8],[x+16,y+7],[x+24,y+8],[x+32,y+7]],store?'#9b866a':'#b18e6f');
  if(n%5===0){oval(c,x+38,y+5,3,1,store?'#927b63':'#aa886a');rect(c,x+2,y+4,1,1,'#967962');}
 }
 if(!store){
  const x=9*T-8,y=9*T+2;
  rect(c,x,y,110,39,'#9e806e');rect(c,x+1,y-1,108,37,'#9a7e8b');rect(c,x+5,y+3,100,29,'#bc9ca0');rect(c,x+7,y+5,96,25,'#a68a95');
  for(let k=0;k<9;k++)stroke(c,[[x+9+k*10,y+17],[x+13+k*10,y+14],[x+17+k*10,y+17],[x+13+k*10,y+20],[x+9+k*10,y+17]],'#c6aaa4');
 }
 c.restore();
 map.tiles.forEach((row,y)=>row.forEach((_,x)=>{
  if(floor(map,x,y)&&!floor(map,x,y-1))logWall(c,x*T,y*T,sample(x,y));
  if(floor(map,x,y)&&!floor(map,x-1,y))rect(c,x*T,y*T,3,T,'#715b4c');
  if(floor(map,x,y)&&!floor(map,x+1,y))rect(c,(x+1)*T-3,y*T,3,T,'#715b4c');
 }));
 if(store){
  // Long wall rack: the less remarkable finds stay here after taking the bow.
  wallShelf(c,9.35*T,6*T-7,74);wallShelf(c,14.1*T,6*T-11,55);
  const x=10.5*T;rect(c,x-16,6*T-24,37,4,'#6b564c');rect(c,x+1,6*T-19,3,13,'#a4916e');stroke(c,[[x+3,6*T-7],[x+9,6*T-12]],honey,2);
 }else{
  windowPane(c,10*T,7*T-19);wallShelf(c,7.5*T,7*T-12,49);
  // The fan and red-wheeled toy truck echo the ordinary house above the exhibit.
  const x=12.2*T,y=6*T-5;rect(c,x-11,y-2,22,3,beam);rect(c,x-3,y-8,4,7,'#b7b7a5');
  oval(c,x,y-15,7,7,'#d7d1b3','#796c5c');
  for(const t of [0,2.1,4.2])stroke(c,[[x,y-15],[x+5*Math.cos(t),y-15+5*Math.sin(t)]],'#899a92',2);
  oval(c,x,y-15,1.7,1.7,'#e7d0a2');
  rect(c,11*T+3,7*T-9,18,3,'#745b49');rect(c,11*T+4,7*T-15,15,6,'#859c99');rect(c,11*T+12,7*T-19,6,5,'#a6bab2');
  for(const xx of [11*T+7,11*T+17])oval(c,xx,7*T-8,2.4,2.4,'#ab6257',ink);
 }
}
export function netiFloor(c,map){
 if(map.id==='netiCave'){
  cave(c,map);const door=map.exits.find(e=>e.to==='netiHut');
  hut(c,(door.x+.5)*T,(door.y+.6)*T+6);return true;
 }
 if(map.id==='netiHut'||map.id==='netiStore'){interior(c,map);return true;}
 return false;
}
function wallShelf(c,x,y,w){
 rect(c,x-w/2,y,w,4,'#6f564a');rect(c,x-w/2,y-1,w,2,'#c29c72');
 for(let i=0;i<3;i++){
  const xx=x-w*.35+i*11;
  if(i===1){rect(c,xx,y-10,6,9,'#9c7871');rect(c,xx+1,y-8,4,2,'#d6b38b');}
  else{oval(c,xx,y-4,4+i,4+i,i?'#a7aa8b':'#8ca59c',ink);rect(c,xx-2,y-10-i,4,4,'#d1b685');}
 }
 rect(c,x+w*.16,y-5,w*.21,3,'#858478');rect(c,x+w*.19,y-8,w*.18,3,'#c1ae8d');
}
function pillar(c,x,y){
 // Neti's excavation is held up by rounded, pale columns reaching the surface.
 oval(c,x+4,y,18,5,'#898574');
 polygon(c,[[x-14,y-3],[x-12,y-15],[x-13,y-62],[x-12,y-87],[x-8,y-91],[x+7,y-92],[x+13,y-88],[x+12,y-54],[x+13,y-15],[x+15,y-4],[x+10,y],[x-4,y+2]],'#a49983','#6a6b60');
 polygon(c,[[x-8,y-4],[x-9,y-62],[x-8,y-87],[x-1,y-90],[x+6,y-88],[x+4,y-62],[x+5,y-32],[x+2,y-5]],'#c5b79a');
 polygon(c,[[x+7,y-4],[x+7,y-59],[x+9,y-88],[x+12,y-86],[x+10,y-49],[x+13,y-10]],'#948c79');
 stroke(c,[[x-10,y-69],[x-5,y-65],[x-6,y-57],[x-1,y-54]],'#a79780');
 stroke(c,[[x+3,y-18],[x+6,y-23],[x+8,y-23]],'#978c78');
 stroke(c,[[x-11,y-3],[x-3,y-1],[x+7,y-2]],'#d2c4a5',2);
 oval(c,x,y-88,12,3.1,'#aa9c82','#7d796a');stroke(c,[[x-10,y-87],[x-4,y-88],[x+4,y-88]],'#c8b99b');
}
function hut(c,x,y){
 c.save();c.translate(x,y);
 oval(c,1,1,56,9,'#8c8670');
 // The event illustration shows an ivory gable and a tied straw ridge.
 polygon(c,[[-46,-46],[-39,-55],[0,-82],[42,-56],[47,-46],[46,-1],[31,3],[-37,3],[-46,0]],'#d7c6a1','#736553');
 polygon(c,[[28,-60],[46,-47],[46,0],[30,2]],'#b4a184');
 polygon(c,[[-45,-45],[0,-83],[43,-49],[41,-43],[-1,-70],[-42,-38]],'#ad987c');
 for(const xx of [-42,-24,22,42]){
  const top=xx===-42||xx===42?-43:-22;
  rect(c,xx-1,top,3,-top,'#a88d70');rect(c,xx,top+1,1,-top-3,'#c3ab88');
 }
 for(const [bx,by] of [[-40,-9],[-36,-16],[32,-13],[36,-27],[-22,-35]])stroke(c,[[bx,by],[bx+3,by-2],[bx+6,by-1]],'#bbab8d');
 polygon(c,[[-56,-46],[-51,-80],[-19,-108],[-6,-115],[6,-115],[19,-107],[50,-80],[57,-46],[49,-42],[25,-61],[0,-78],[-22,-63],[-48,-41]],'#a58c62','#695b4c');
 polygon(c,[[-51,-48],[-47,-78],[-14,-104],[-3,-110],[-4,-84],[-24,-69]],'#c1a576');
 polygon(c,[[3,-108],[15,-102],[45,-77],[49,-49],[24,-66],[4,-82]],'#af9469');
 for(let i=0;i<74;i++){
  const n=sample(i,39),side=i%2?1:-1,dist=4+n%43,xx=side*dist,yy=-107+dist*.7+(n>>>9)%20;
  const len=5+(n>>>17)%11;
  stroke(c,[[xx,yy],[xx+side*2,yy+len*.6],[xx+side*3,yy+len]],['#ae946a','#cfb482','#95805e','#be9f71'][(n>>>5)%4]);
 }
 for(let i=0;i<26;i++){
  const xx=-52+i*4.15,yy=-77+Math.abs(xx)*.67,n=sample(i,7);
  stroke(c,[[xx,yy-7],[xx+i%2,yy],[xx+1,yy+2+(n%3)]],i%3?'#ad9169':'#c4a674',2);
 }
 polygon(c,[[-4,-112],[-8,-119],[-5,-121],[0,-117],[3,-122],[7,-120],[5,-112],[2,-109]],'#bda477',ink);
 stroke(c,[[-5,-113],[4,-113]],'#836950',2);stroke(c,[[0,-109],[-1,-94],[1,-82]],'#927c59',3);
 rect(c,-14,-29,29,32,'#80694f');rect(c,-11,-26,23,28,'#403e38');rect(c,-11,-27,3,27,'#635745');
 rect(c,-15,-31,31,4,'#b0956d');rect(c,-16,2,33,4,'#c7b38c');rect(c,-18,6,37,3,'#a89779');
 rect(c,21,-19,6,9,'#765c47');rect(c,22,-18,4,6,'#f0d994');stroke(c,[[20,-20],[24,-23],[28,-20]],ink);
 c.restore();
}
function doorFrame(c,x,y,amount){
 rect(c,x-19,y-36,39,40,'#644e43');rect(c,x-15,y-33,31,35,'#343b37');
 c.save();c.beginPath();c.rect(x-15,y-32,30,35);c.clip();
 const xx=x-15+Math.round(amount*30);rect(c,xx,y-32,30,35,'#9a7859');
 for(let i=0;i<4;i++){rect(c,xx+i*8,y-31,1,33,'#735b4c');}
 rect(c,xx,y-15,30,3,'#b49366');rect(c,xx+3,y-13,3,4,'#d6b17b');c.restore();
 rect(c,x-20,y-37,41,4,'#c5a175');rect(c,x-17,y+1,35,4,amount===1?'#cfb486':'#a68b69');
}
const directions=[-2.6,.4,2.9,-.86,.23,1.95];
function compass(c,s,x,y){
 const event=s.events.findLast(e=>e.type==='compassUnlock'),age=event?s.clock-event.t:0;
 const turn=s.rig.compass?(event?Math.min(1,age/.57):1):0;
 rect(c,x-18,y-22,37,44,ink);rect(c,x-16,y-20,33,40,'#b09571');rect(c,x-14,y-18,29,36,'#a48867');
 stroke(c,[[x-5,y+4],[x+3,y-5]],'#d8ba8c',2);stroke(c,[[x-4,y-3],[x+2,y+4]],'#866d57');
 for(let i=0;i<6;i++){
  const dx=i%2?10:-10,dy=(Math.floor(i/2)-1)*12,aim=Math.atan2(-dy,-dx);
  const start=directions[i],diff=Math.atan2(Math.sin(aim-start),Math.cos(aim-start));
  const angle=start+diff*turn,ex=Math.cos(angle)*4,ey=Math.sin(angle)*4;
  oval(c,x+dx,y+dy,5.3,5.3,'#e3cba4','#7c6557');
  stroke(c,[[x+dx-ex,y+dy-ey],[x+dx,y+dy]],'#617679',1.8);
  stroke(c,[[x+dx,y+dy],[x+dx+ex,y+dy+ey]],'#a5544f',2);
 }
}
function steps(c,x,y){
 for(let i=0;i<3;i++){rect(c,x-14+i,y-9+i*5,29-i*2,5,['#947a61','#ae9372','#c1a582'][i]);rect(c,x-13+i,y-9+i*5,27-i*2,1,honey);}
}
export function netiDoor(c,s,e,locked){
 const x=(e.x+.5)*T,y=(e.y+.6)*T;
 if(s.scene==='netiCave'&&e.to==='netiHut')return true;
 if(s.scene==='netiHut'&&e.to==='netiStore'){
  doorFrame(c,x,y,compassOpening(s));compass(c,s,x-34,y-22);return true;
 }
 if((s.scene==='cache'&&e.to==='netiCave')||(s.scene==='netiCave'&&e.to==='cache')||(s.scene==='netiStore'&&e.to==='gallery')){
  sideDoor(c,x,y,e.face,locked,timber);return true;
 }
 if(s.scene==='netiHut'||s.scene==='netiStore'||s.scene==='gallery'&&e.to==='netiStore'){steps(c,x,y);return true;}
 return false;
}
function neti(c,s,art,x,y,face,quiet){
 const opening=s.events.findLast(e=>e.type==='compassUnlock'),age=opening?s.clock-opening.t:3;
 oval(c,x,y-1,12,3,'#947962');
 const view=age<1.1?'up':face,row={down:0,left:1,right:2,up:3}[view];
 const frame=!quiet&&s.clock%3.4>3.24?2:Math.floor(s.clock*1.7)%2;
 c.drawImage(art.neti,frame*64,row*64,64,64,x-28,y-52,56,56);
 if(age<1.05){
  const rise=Math.min(1,age/.32,(1.05-age)/.30);
  const tx=x+13-15*rise,ty=y-18-44*rise;
  const trail=[[x+12,y-8],[x+22,y-9],[x+25,y-19],[x+19,ty+11],[tx,ty]];
  stroke(c,trail,'#584a50',4);stroke(c,trail,'#a4655e',2);
  polygon(c,[[tx,ty+4],[tx-4,ty-1],[tx+1,ty-5],[tx+4,ty+1]],'#657c89',ink);
 }
}
function shelf(c,x,y){
 rect(c,x-17,y-24,34,25,ink);rect(c,x-14,y-20,28,15,'#8d6e52');
 rect(c,x-16,y-2,5,5,beam);rect(c,x+11,y-2,5,5,beam);
 rect(c,x-19,y-26,38,6,'#bc976f');rect(c,x-17,y-26,34,2,'#dfbc88');
 rect(c,x-12,y-12,25,2,'#b38a62');
}
export function netiProp(c,s,art,o,x,y,face,quiet,treasure){
 switch(o.kind){
 case 'neti':neti(c,s,art,x,y,face,quiet);break;
 case 'ruinPillar':pillar(c,x,y);break;
 case 'hutBed':craft(c,art,'campCot',x,y,.82);break;
 case 'hutTable':craft(c,art,'nightdesk',x,y,.83);break;
 case 'hutStove':craft(c,art,'stove',x,y,.9);break;
 case 'relicCrate':craft(c,art,'oreCrate',x,y,.8);break;
 case 'relicRack':
  shelf(c,x,y);oval(c,x-7,y-30,5,6,'#78958d',ink);rect(c,x-9,y-37,4,3,'#c5ad81');
  rect(c,x+2,y-32,10,6,'#9e7374');rect(c,x+4,y-34,7,3,'#d0b78b');break;
 case 'bowShelf':
  shelf(c,x,y);rect(c,x-11,y-26,25,4,'#a08691');
  if(!s.owned.includes('bow')){
   treasure(c,art,'bow',x,y-25,32);
   const phase=s.clock%2.7;
   if(!quiet&&phase<.65){const r=1+Math.sin(phase*Math.PI/.65)*3;rect(c,x-12-r,y-44,r*2+1,1,'#fff1b9');rect(c,x-12,y-44-r,1,r*2+1,'#fff1b9');}
  }break;
 default:return false;
 }
 return true;
}

export function drawExcavationMap(c,g,map){
 if(map.id!=='netiCave')return;
 const [x,y]=g.cell(map.exits.find(e=>e.to==='netiHut'));
 const k=Math.min(.32,g.scale/65);
 c.save();c.translate(x,y+1);c.scale(k,k);hut(c,0,0);c.restore();
}
