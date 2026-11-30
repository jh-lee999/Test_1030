// One character cell is 32 × 32 native pixels. All rows below are original pixel drawings.
const SIZE=32;
const ink={
 k:'#503e48',o:'#79565a',m:'#a47974',s:'#bd9484',h:'#d5ae98',l:'#ebc6aa',i:'#f9dbb9',
 f:'#ffe8cd',a:'#e5b291',r:'#ed9d9a',p:'#e899a4',b:'#995f73',e:'#373947',u:'#527f9a',
 t:'#94d3d5',w:'#fff4db',g:'#e9b854',y:'#ffdf83',j:'#ae784a',c:'#b4ada0',v:'#88697c',
 d:'#987749',n:'#bd93b4',z:'#d9b5cc',q:'#704c66',A:'#a6a8bb',S:'#636b85'
};
const heads={
 down:[
 '          oo',
 '       ooshhsoooo',
 '     oshlhhhlllhhso',
 '    oslhhllliilllhhsooo',
 '  ooksllhlllhhllhhshhlso',
 ' olhslllllhlsshhsojsllhso',
 ' ohhjylllslhsahsoygshllso',
 ' oshjghlsalhfflhsahsshhmo',
 '  ososhsaaffffsaffaosssmo',
 '   oshafeewffffeewfaohmo',
 '   ohlafwutffffwutfaohso',
 '   oslarfuuffffuuffahlso',
 '   oslhaarffaffffraohhso',
 '   osllhaaffffffaaoslhso',
 '    oshhmmaaffaaomhlhhso',
 '    osshmmoooooomshhhmo',
 '     osoo         oshmo',
 '                   oo'],
 up:[
 '        ooosoo',
 '      oshhhllhsooo',
 '     oshlliiillllhso',
 '   ooshlllhhllllllhsoo',
 '  ohsohllhhllhhhllhshso',
 ' ollhshlhhllhhllhhsohlso',
 ' oshjjyllllhhllllshgyjhso',
 ' oshgjhhlllhhlllhshgjhso',
 '  osohhllhhlllhhhhsoshmo',
 '   oshllshllshllhhhssmo',
 '   oshlshllshllhhllhsso',
 '   oslhshlshlllhhllhhso',
 '   oslhshhshllshlhhsso',
 '   oshhsshshlhshlhhso',
 '   osshhsshsllshhshso',
 '    omhhmshhlshhsomo',
 '     ommomhsshmo oo',
 '      oo  ommo'],
 left:[
 '        ooo',
 '      oshllhsooo',
 '     olhllillllhsoo',
 '    ohlliiilllhhhhsso',
 '   ohlllhllhhllhhllhso',
 '   ohhslhlsssjjyshlhso',
 '   oshalsahshgjghllhso',
 '   osafffffosojohhllhso',
 '  oaffeeffflhsoshhllhso',
 '  offwutffflhhshlllhhso',
 '  oafuuuffrhhlslllhhhso',
 '   oaaffffrshlshlhshso',
 '    oaafffffoshhshhhso',
 '     ooaaffamshlshshso',
 '       oooooomshhhshso',
 '               osshhmo',
 '                ommmo']
};
const bodies={
 down:['   ojjoo','  owyywwo',' owcyggcwo','  oywyygo',' oygyyyjjo',' oyygygjdo',' obppbbbo','  obbboo'],
 up:['   oooo','  owyywwo',' owgyygcwo','  oygwygo','  ojgggjo',' oypggpjo',' obppppbo','  obbboo'],
 left:['   oooo','  owywwo',' owyygcwo',' oygyyyjo',' oygyyjo',' ojgjjjo',' obpppbo','  obbbo']
};
const legs=['okk','oygo','ocwo','ojjo',' okk'];
const sideLeg=['okk','oygo','owco','ojjo','kkko'];
const earTail=['     oo','   oolho',' oshlllo','ohlllhmo','oslhhmo',' ommmo','  oo'];
const pouch=[' ojjo','ojggjo','ojydjo',' ojjo'];
const sleeve=[' oo','owwo','ocwo','oaa',' ofo','  o'];
const faceRow={down:0,left:1,right:2,up:3};
// Columns 0–1 are idle/blink, 2–5 a gait, 6–8 anticipation, strike and follow-through.
const POSES=9;
function motif(c,rows,x,y,colors=ink){
 rows.forEach((row,dy)=>{for(let dx=0;dx<row.length;dx++){
  const color=colors[row[dx]];if(color){c.fillStyle=color;c.fillRect(x+dx,y+dy,1,1);}
 }});
}
function butterPose(c,face,pose){
 const side=face==='left'||face==='right',back=face==='up',dir=side?'left':face;
 const walking=pose>=2&&pose<=5,phase=walking?pose-2:0;
 const step=walking?[1,0,-1,0][phase]:0,swing=pose>=6,reaching=pose===7;
 const lift=walking&&phase%2===0?1:0,lean=reaching?(side?-1:0):0;
 c.save();
 if(face==='right'){c.translate(SIZE,0);c.scale(-1,1);}
 // A fluffy tail curves away from the centre of the waistband.
 if(!back)motif(c,earTail,side?22:23,18+lift+(phase===2?1:0));
 // The collar meets the jaw, with the long locks falling behind the shoulders.
 const neckX=side?12:13;
 motif(c,[' ommoo',' oshhao',' oaffao','  oawo','  oowo'],neckX-1,14+lift);
 if(side)motif(c,[' ohlhmo',' oshhmo',' oshhmo','  osmo','   oo'],18,15+lift);
 else if(!back){
  motif(c,['oshmo','ohhmo','osmo',' omo','  oo'],7,14+lift);
  motif(c,['oshmo','ohlhmo','oshhmo',' oshmo','  omo','   o'],18,14+lift);
 }
 const passing=walking&&phase%2===1;
 const shoe=side?sideLeg:legs;
  const leftFoot=passing&&phase===1,rightFoot=passing&&phase===3;
 motif(c,shoe,side?14+step:10+Number(leftFoot),26-step-Number(leftFoot));
 motif(c,shoe,side?17-step:17-Number(rightFoot),26+step-Number(rightFoot));
 motif(c,bodies[dir],9,18+lift);
 if(!side)motif(c,sleeve,7-(swing?1:0),19+lift-step);
 motif(c,sleeve,side?(reaching?6:12):19+(reaching?2:0),19+lift+step-(swing?1:0));
 if(!back)motif(c,pouch,side?17:19,22+lift);
 // The two contours meet over the shoulders. A side view keeps just one visible eye.
 const head=heads[dir],hx=(side?2:3)+lean,hy=2+lift-(pose===6?1:0);
 motif(c,head,hx,hy);
 // Honey-coloured ties and folded puppy ears carry the silhouette in profile.
 if(side){
  motif(c,[' jj','ygyj',' jgj',' ohho','olhso','ohlso',' oshso',' oshmo','  omo'],hx+12,hy+4);
 }else{
  motif(c,[' gj','jyg',' jg',' ols',' ohs','  om'],hx+1,hy+5);
  motif(c,[' jg','gyyj',' jgj',' ohho',' olhso',' oshso','  omo'],hx+19,hy+4);
 }
 if(pose===1&&!back){
  for(const [i,row] of head.entries())for(let j=0;j<row.length;j++){
   if(!'ewut'.includes(row[j]))continue;
   c.fillStyle=i===(side?9:10)?ink.o:ink.f;c.fillRect(hx+j,hy+i,1,1);
  }
 }
 if(back)motif(c,earTail,13,19+lift+(phase===2?1:0));
 if(swing){
  // Grip changes height through the slash independently of the planted boot.
  const handX=side?(reaching?5:9):(back?19:6),handY=pose===6?15:pose===7?19:23;
  motif(c,[' oo','owwo',' ocwo','  oao'],handX+1,handY-1);
  motif(c,[' oo','offo',' oao','  o'],handX,handY+1);
 }
 c.restore();
}
let atlas;
function sheet(){
 if(atlas)return atlas;
 atlas=document.createElement('canvas');atlas.width=SIZE*POSES;atlas.height=SIZE*4;
 const c=atlas.getContext('2d');
 for(const [face,row] of Object.entries(faceRow))for(let pose=0;pose<POSES;pose++){
  c.save();c.translate(pose*SIZE,row*SIZE);c.beginPath();c.rect(0,0,SIZE,SIZE);c.clip();
  butterPose(c,face,pose);c.restore();
 }
 return atlas;
}
export function drawButter(c,x,feet,face,clock,{moving=false,attack=0,hurt=false,size=SIZE}={}){
 const blink=clock%3.8>3.65,pose=attack>0?(attack>.15?6:attack>.065?7:8):moving?2+(Math.floor(clock*10)%4):Number(blink);
 c.save();c.imageSmoothingEnabled=false;
 if(hurt&&Math.floor(clock*12)%2)c.globalAlpha=.6;
 c.drawImage(sheet(),pose*SIZE,(faceRow[face]??0)*SIZE,SIZE,SIZE,Math.round(x-size/2),Math.round(feet-size),size,size);
 c.restore();
}
export function setButterIcon(){
 const cv=document.createElement('canvas');cv.width=SIZE;cv.height=SIZE;
 drawButter(cv.getContext('2d'),16,32,'down',0);
 document.querySelector('link[rel="icon"]').href=cv.toDataURL();
}

// Fixed-facing town and sanctuary inhabitants share Butter's outlines and scale.
const erpin=[
 '        j  j  j','       jygjygjyj','       jgyyyggo','      omhhliihmo','    omlhilllllhmo','   omlllhllhlhlhmo',
 '  ohllhssllshlsllho','  ohllsffshffashhho','  ohhafeewffeewahho','  ohlafwpbffwpbfhho',
 '  ohlafrpafffrrfhho','  ohlhafffffffahhho','  oshhmmaaffaamshho','  ohllhsoooooslhhho',
 ' ohllhsowpppwwoshhho',' ohllsoowppywwooshho',' oshlsofwywywyaoshho',' ohllsoowygywooshhho',
 ' ohhhsoowwwywwooshso',' oshhsovvwwwyvoshhso',' ohmsoqnvwyywnqoshmo','  osmoznwwwwwnzoomo',
 '   ooqznwwwywnnzqo','     onzwwwwnzzno','     oonnwwwnnoo','      obbooobbo','      okko  okko'
];
const guard=[
 '      qqqqqqqq','    qqvvvvvvvvqq','  qqvvnnnvvvvvvvqq',' qvnnnvvvvvvqqvvvoq',' qnnnnnvqqqqvvvvvvq',
 ' qvqqqqmmmmmmqqqqvq',' owwwwwwfiillllhhso',' owwwwfffffiilllhso',' owwwokfffaakkkahso',
 ' owwwkkffffakkfahso',' owwwfffffffffaahso',' offfaaoooooaaaahso',' ooooogASSSSgjjjooo',
 ' ojygjgAASASjyygojo',' ojgyyjAAASjjygjgyo',' ojgwyjooojyygjyygo',' ojyjgygyygygjgyjgo',
 ' ojgSgjyyjgyjgySgjo',' oSSSSSjjSSjjSSSSSo',' oAASSSSSSSSSSSASS o',' oooooooooooooooooo',
 '    okko    okko'
];
let locals;
export function drawResident(c,id,x,y,clock){
 if(!locals){
  locals=document.createElement('canvas');locals.width=64;locals.height=32;const a=locals.getContext('2d');
  motif(a,erpin,4,4);motif(a,guard,37,9);
 }
 const guardPose=id==='guard',bob=guardPose&&clock%1.2<.25 ? .5 : 0;
 c.drawImage(locals,guardPose?32:0,0,32,32,Math.round(x-8),Math.round(y-16)-bob,16,16);
}
