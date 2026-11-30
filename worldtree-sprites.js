const CELL = 64;
const FOOT_Y = 59;
const faceRow = {down: 0, left: 1, right: 2, up: 3};

export async function loadButter() {
 const atlas = new Image();
 atlas.src = new URL('./assets/worldtree-plush/butter-plush-64.png', import.meta.url).href;
 await atlas.decode();

 const icon = document.createElement('canvas');
 icon.width = icon.height = CELL;
 icon.getContext('2d').drawImage(atlas, 0, 0, CELL, CELL, 0, 0, CELL, CELL);
 document.querySelector('link[rel="icon"]').href = icon.toDataURL();
 return atlas;
}

export function drawButter(c, atlas, x, feet, face, clock, {size = CELL, moving = false, attack = 0, hurt = false} = {}) {
 let pose = Number(clock % 3.8 > 3.65);
 if (moving) pose = 2 + Math.floor(clock * 10) % 4;
 if (attack > 0) pose = attack > .15 ? 6 : attack > .065 ? 7 : 8;

 c.save();
 c.imageSmoothingEnabled = false;
 if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
 c.drawImage(atlas, pose * CELL, (faceRow[face] ?? 0) * CELL, CELL, CELL,
  Math.round(x - size / 2), Math.round(feet - size * FOOT_Y / CELL), size, size);
 c.restore();
}

// The inhabitants use their own 32-pixel cells.
const ink={
 k:'#503e48',o:'#79565a',m:'#a47974',s:'#bd9484',h:'#d5ae98',l:'#ebc6aa',i:'#f9dbb9',
 f:'#ffe8cd',a:'#e5b291',r:'#ed9d9a',p:'#e899a4',b:'#995f73',e:'#373947',u:'#527f9a',
 t:'#94d3d5',w:'#fff4db',g:'#e9b854',y:'#ffdf83',j:'#ae784a',c:'#b4ada0',v:'#88697c',
 d:'#987749',n:'#bd93b4',z:'#d9b5cc',q:'#704c66',A:'#a6a8bb',S:'#636b85'
};
function motif(c,rows,x,y){
 rows.forEach((row,dy)=>{for(let dx=0;dx<row.length;dx++){
  const color=ink[row[dx]];if(color){c.fillStyle=color;c.fillRect(x+dx,y+dy,1,1);}
 }});
}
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
