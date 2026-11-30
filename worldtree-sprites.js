// One character cell is 32 × 32 native pixels. All rows below are original pixel drawings.
const SIZE=32;
const ink={
 k:'#503e48',o:'#79565a',m:'#a47974',s:'#bd9484',h:'#d5ae98',l:'#ebc6aa',i:'#f9dbb9',
 f:'#ffe8cd',a:'#e5b291',r:'#ed9d9a',p:'#e899a4',b:'#995f73',e:'#373947',u:'#527f9a',
 t:'#94d3d5',w:'#fff4db',g:'#e9b854',y:'#ffdf83',j:'#ae784a',c:'#b4ada0',v:'#88697c',
 d:'#987749',n:'#bd93b4',z:'#d9b5cc',q:'#704c66',A:'#a6a8bb',S:'#636b85'
};
// Warm local outlines leave the cheeks, fringe and sleeves as continuous shapes.
const butterInk = {
  o: '#77544f', s: '#b48678', h: '#d6ab94', l: '#f0cbb0', i: '#ffe2c2',
  f: '#ffebd8', a: '#efc0a6', r: '#f3ac9f', e: '#54434c', u: '#577c90', t: '#88bfcc',
  w: '#fff6e5', c: '#dfccbc', g: '#d6a052', y: '#ffda7c', j: '#a77456',
  p: '#f2b4b6', b: '#cc8d92', d: '#8f6559'
};
const butterHeads = {
  down: [
    '           ooo    oo',
    '         oshllsooooygo',
    '       oshliiiiihgyyygo',
    '     oohllliilllyyygyohso',
    '    ohlllhllllllgygoohllhoo',
    '   ohlllhhllllllllhlllhlggoo',
    '  ohllhohlllllllllhllllhgyyho',
    '  ohhsohlllllhllllhhlllhghlhho',
    '   ooohlllllhslllhaslllhsohhso',
    '    oshlllhhaaahhaffashhsooo',
    '    ohllshaffffaafffffahho',
    '    ohhsfffffffffffffffhho',
    '    ohsafffffffffffffffsho',
    '    ohsafffffffffffffffsho',
    '    oshaffffffffffffffahho',
    '    oshhaffffffffffffahhso',
    '     oshhaaffffffffaahllso',
    '     oshhhsaaaaaaaashllhso',
    '      osso ooosoo oshhso',
    '       oo          oso'
  ],
  left: [
    '             ooo   oo',
    '           oshllsooygo',
    '         oshlliiihgyygo',
    '       oshlllilllgygyohso',
    '      ohlllhllllllogohllhso',
    '     ohlllhlllllllllhllllhso',
    '    ohlllhlllllhyggllhllllhho',
    '    ohllhlllhllgyyyhollllllho',
    '    ohlllhhhaahgygohllllllhho',
    '    oshhhaaffffoohlllhllllhho',
    '     osaffffffffhlllhhllllhho',
    '     oaffffffffhlllhshllllhho',
    '    oafffffffffhllhhshlllhlho',
    '    oafffffffffhllhshlllhhlho',
    '    oafffffffffshhshllllhhsso',
    '     oafffffffahsshllllhhsho',
    '      oaaffffaashhllllhhssho',
    '        osaaashhllllhhsosho',
    '          oooshhhllhsso oo',
    '               osssoo'
  ],
  up: [
    '           ooo    oo',
    '         oshllsooooggo',
    '       oshlliiilllhygo',
    '     oohllliilllllhghllso',
    '    ohlllhllllllllllllllhoo',
    '   ohlllhhlllllllllllhhlggoo',
    '  ohllhohlllllllllllhllhgyyho',
    '  ohhsohlllllllllllhlllhghlhho',
    '   ooohlllllllllllhllllhsohhso',
    '    oshllllllhllllhllllhsooo',
    '    ohlllllllhlllhllllllho',
    '    ohllllllhhlllhllllllho',
    '    ohllllllhlllhllllllhho',
    '    ohlllllhlllhllllllhhho',
    '   ohhlllhhhlllhllllhlhhso',
    '   ohlllhshlllllllhhlhhso',
    '   oshhhshlllllllhhshhhso',
    '    ossoshlllllhhsohhhsso',
    '        oshhhhhsso osso',
    '         osssoo'
  ]
};
const butterCoats = {
  down: [
    '   odwwwdo', '  owwywwywo', '  wcgyccycwo', '   ojyyywgo',
    '   oyjyyygo', '  ogyyjyyygo', '  oyyyyjjygo', '  oggggggjjo',
    '   obppppbo', '    obbbbo'
  ],
  up: [
    '   oscccso', '  ocwwwwcwo', '  wcgwwgycwo', '   oyggyjgo',
    '   ogwwwwgo', '  ogwwwwwcgo', '  owwwwwwwco', '  occcccccco',
    '   obppppbo', '    obbbbo'
  ],
  left: [
    '  oswcdo', ' owwjwwo', ' owcyycwo', '  ojywgo',
    '  oyjygo', ' ogyyjjgo', ' oyyyyygo', ' oggggjjo',
    '  obppbbo', '   obbbo'
  ]
};
const boot = ['daad', 'dwwd', 'dggd', ' odd', 'oddd'];
const profileBoot = [' daao', ' dwwd', ' dggd', ' oddd', 'odddo'];
const sleeve = [' owwo', 'owwwco', 'ocwwco', ' occo', ' offo', '  oa'];
const profileSleeve = ['  owwo',' owwwco',' owwcco','  occo','  offo','   oa'];
const foldedEar = ['  hlllh',' hliillh',' hlllllso','  hllhso','   osso'];
const windupArm = [' oa','offo','oaffo',' occwo','  owwco','   occo'];
const extendedArm = ['      owwo','  ooowwwcco',' offaccwwco','oaffaoocco',' oooo'];
const loweredArm = ['     owwo','    owwwco','   occwco','  ofacco',' offao',' oooo'];
const tail = ['       os', '      ohlo', '    oshllo', '  oshlllso', 'ohlllllhs', 'oshhhhso', '  ossso'];
const purse = [' ddd', 'dgggd', 'dgyd', ' dd'];
const hairBow = [' jg   jj', 'jyygjgyyj', 'jyyygyyyj', ' jygjgyg', '  j   j'];
const faceRow={down:0,left:1,right:2,up:3};
// Columns 0–1 are idle/blink, 2–5 a gait, 6–8 anticipation, strike and follow-through.
const POSES=9;
function motif(c,rows,x,y,colors=ink){
 rows.forEach((row,dy)=>{for(let dx=0;dx<row.length;dx++){
  const color=colors[row[dx]];if(color){c.fillStyle=color;c.fillRect(x+dx,y+dy,1,1);}
 }});
}
function butterPose(c,face,pose) {
  const side = face === 'left' || face === 'right';
  const back = face === 'up';
  const view = side ? 'left' : face;
  const walking = pose >= 2 && pose <= 5;
  const phase = walking ? pose - 2 : 0;
  const stride = walking ? [1, 0, -1, 0][phase] : 0;
  const rise = walking && phase % 2 === 1 ? -1 : 0;
  const attack = pose >= 6;
  const lean = pose === 7 && side ? -1 : 0;
  const headY = 1 + rise + Number(pose === 7);
  const stamp = (rows,x,y) => motif(c,rows,x,y,butterInk);

  c.save();
  if (face === 'right') { c.translate(SIZE,0); c.scale(-1,1); }
  if (!back) stamp(tail,20,18 + Number(stride === -1));

  const foot = side ? profileBoot : boot;
  const tuckLeft = Number(walking && phase === 1);
  const tuckRight = Number(walking && phase === 3);
  stamp(foot,(side ? 13 + 2*stride : 11) + tuckLeft,26 - stride - tuckLeft);
  stamp(foot,(side ? 16 - 2*stride : 17) - tuckRight,26 + stride - tuckRight);

  // One forearm follows the sword through the wind-up, reach and recovery.
  if (!side) stamp(sleeve,back ? 7 : 19,18 + rise - stride);
  stamp(butterCoats[view],side ? 11 : 9,18 + rise);
  if (back) stamp(tail,11,20 + rise);
  if (face === 'down' || face === 'left') stamp(purse,side ? 18 : 19,22 + rise);
  if (!side && !attack) stamp(sleeve,back ? 19 : 7,18 + rise + stride);

  stamp(butterHeads[view],lean,headY);
  if (!back) stamp(hairBow,side ? 14 + lean : 12,headY);
  if (side) {
    stamp(foldedEar,16 + lean,headY + 8);
    if (!attack) stamp(profileSleeve,face === 'left' ? 13 : 14,19 + rise + stride);
  }
  if (!back) {
    const closed = pose === 1;
    const eye = closed ? [' ee', 'e'] : [' ee', 'eut', ' t '];
    const eyeY = headY + (closed ? 12 : 11);
    if (side) {
      stamp(eye,7 + lean,eyeY);
      stamp(['rrr'],8 + lean,headY + 14);
      stamp([' oo','  r'],5 + lean,headY + 15);
    } else {
      stamp(eye,9,eyeY);
      stamp(closed ? ['ee','  e'] : ['ee ', 'ute', ' t '],18,eyeY);
      stamp(['rrr        rrr'],7,headY + 14);
      stamp([' oo','  r'],14,headY + 15);
    }
  }
  if (attack) {
    if (back) { c.translate(SIZE,0); c.scale(-1,1); }
    const shoulder = side ? 15 : 12;
    if (pose === 6) stamp(windupArm,shoulder - 5,16);
    if (pose === 7) stamp(extendedArm,shoulder - 8,20);
    if (pose === 8) stamp(loweredArm,shoulder - 6,21);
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
