// Maps and collision share one tile vocabulary. Coordinates are derived from landmarks.
export const T=24,W=432,H=264;
export const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const rooms={
 valley:{name:'이슬종 골짜기',layout:[
 '################################',
 '#####..######~~#################',
 '###....####..~~~..###..####...##',
 '##....::...mm~~~..::....###...##',
 '##...S:::::mm~~~~.:::.E..#....##',
 '##....:...:D.~~~~...::::..:::..#',
 '###^I^^^v^^^^~~~~..##..::::.::.##',
 '####..:::.###.~~~..##..::...::.##',
 '##hHh..::::...~~~.::G::::..##..#',
 '##hHh....::::.~~~.::::.##..##..#',
 '#...::::::::::JJJL::::.##...::.##',
 '#....::..::##.~~~.::....::..::.##',
 '##..::...::.##~~~..###.T.::::..#',
 '##..::...::...~~~..###..::.....#',
 '###...:::::..zzzz~~..:::..##...#',
 '###....###..~~~Q~~~~..:::..C..##',
 '#####..###.~~~~~.~~~~....##...##',
 '################################']},
 pump:{name:'물레방앗간 · 뿌리 수로',layout:[
 '#####################',
 '####....######....###',
 '##...:..#..~~...W...#',
 '#...P::....~~.##...E#',
 '#..:::.....~~.##..::#',
 '#...:..#...~~.....::#',
 '#.D.:..#...BB::::::.#',
 '#...::....:~~.....###',
 '###.......:~~...#####',
 '#####################']},
 vault:{name:'달이슬 석실',layout:[
 '#################',
 '##...####F#######',
 '#....####~#######',
 '#....####~#######',
 '#..A~~~~~M~~~~..#',
 '#.#~####..~~~...#',
 '#.#~#....:VVV.K.#',
 '#..:....::~~~...#',
 '#.C:....::~~~~..#',
 '#################']}
};
for(const room of Object.values(rooms)){
  room.width=Math.max(...room.layout.map(row=>row.length));room.height=room.layout.length;
}
export function tile(area,x,y){return rooms[area].layout[y]?.[x]??'#';}
export function find(area,char){
  for(const [y,row] of rooms[area].layout.entries()){
    const x=row.indexOf(char);if(x>=0)return {x,y};
  }
}
export const seedStart={x:5,y:6};
export const start={area:'valley',x:12,y:10,tiny:false,seed:{...seedStart},leaves:false,drained:false,shortcut:false,mirror:false,fallen:false,carrying:false,done:false,pearl:false};
// High water backs up into the southeast basin. The mill releases it into the lower river.
const basin=[[23,26],[21,28],[20,29],[20,28]];
export function flooded(s,x,y){
 const span=basin[y-13];
 return s.area==='valley'&&!s.drained&&span&&x>=span[0]&&x<=span[1]&&tile('valley',x,y)!=='#';
}
export function open(s,x,y){
  if(flooded(s,x,y))return false;
  const t=tile(s.area,x,y);
  if('^#~STGmHhWMF'.includes(t))return false;
  if(t==='A')return false;
  if(t==='V')return s.fallen;
  if(t==='B')return s.leaves;
  if(t==='J')return s.shortcut;
  if(t==='z')return s.drained;
  return true;
}

export function canStep(s,x,y,nx,ny){
  if(!open(s,nx,ny))return false;
  // The notch in the mill terrace drops south. The stone stairs work in both directions.
  if(tile(s.area,nx,ny)==='v'||tile(s.area,x,y)==='v')return nx===x&&ny>y;
  return true;
}
