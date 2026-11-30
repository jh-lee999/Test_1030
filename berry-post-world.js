export const T=16;
export const map=[
 '#################################','###.......############........###',
 '##........############.........##','#.........############..........#',
 '#..........##########...........#','#..::::::......##.......:::::...#',
 '#..:....::::...##....::::...:...#','#..:.....::::::::::::::::...:...#',
 '#..:::::::...............::::...#','#.....:....##########.......:...#',
 '#.....:....##########.......:...#','#..::::....##########.......:...#',
 '#..:..::::.##########...:::::...#','#..:.....:.##################::.#',
 '#..:::::::.~~~~~~~~~~~~~~~~~~==##','#.......::=====================##',
 '~~~..===...~~~~~~..~~~~~~~~~~~~~~','~~~~~===~~~~~~~~~~~~~~~~~~~~~~~~~',
 '~~~~~===~~~~~~~~~~~~~~~~~~~~~~~~~','~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
];
export const cols=map[0].length,rows=map.length;
export const homes=[{x:4,y:4},{x:27,y:5}],dock={x:6,y:17};
export const dirs={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
export const buildings=[
 [1,9,4,3,'post'],[22,1,4,3,'warehouse'],[28,3,4,3,'warehouse'],[7,1,3,3,'home'],
 [11,9,4,3,'shop'],[16,9,4,3,'home'],[11,2,4,3,'shop'],[17,2,4,3,'home']
];
export const props=[
 [2,2,'laundry'],[3,2,'laundry'],[5,2,'basket'],[6,3,'basket'],[2,12,'mailbox'],
 [1,12,'pot'],[10,7,'lamp'],[22,8,'lamp'],[24,4,'crate'],[25,4,'crate'],
 [26,3,'barrel'],[29,8,'sacks'],[30,8,'crate'],[16,5,'barrel'],[17,5,'sacks'],
 [11,12,'sacks'],[12,12,'crate'],[4,15,'rope'],[8,16,'rope'],[10,14,'lamp'],[28,12,'pot'],[23,13,'rope']
];
const blocked=new Set(props.map(([x,y])=>x+y*cols));
for(const [x,y,w,h] of buildings)for(let j=0;j<h;j++)for(let i=0;i<w;i++)blocked.add(x+i+(y+j)*cols);
export function tile(x,y){return map[y]?.[x]??'#';}
export function land(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&!['#','~'].includes(tile(x,y))&&!blocked.has(x+y*cols);}
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function route(from,to){
 if(!land(to.x,to.y))return null;
 const index=p=>p.x+p.y*cols,parent=new Map([[index(from),null]]),queue=[from];
 for(const p of queue){
   if(!dist(p,to)){
     const path=[];for(let n=p;parent.get(index(n));n=parent.get(index(n)))path.push(n);
     return path.reverse();
   }
   for(const [dx,dy] of Object.values(dirs)){
     const q={x:p.x+dx,y:p.y+dy},i=index(q);
     if(land(q.x,q.y)&&!parent.has(i)){parent.set(i,p);queue.push(q);}
   }
 }
 return null;
}
export function district(p){
 if(p.y>=14)return p.x<10?'막배 선착장':'해안 산책로';
 if(p.x>=22)return '동쪽 창고가';
 if(p.x>=10)return '생선 장터';
 return p.y<=7?'빨랫마당':'포구 우편국';
}
