// Rebuild with Node and ImageMagick. Offsets are keyed on the original 64px
// puppets. The five pins follow the head, equipment/sides and two feet/hem.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('../assets/worldtree-plush/cast-turns.webp',import.meta.url));
const dest=fileURLToPath(new URL('../assets/worldtree-plush/foe-turns.webp',import.meta.url));
const pixels=execFileSync('convert',[source,'-crop','256x1024+0+0','+repage','-depth','8','rgba:-'],{maxBuffer:2<<20});
const cell=80,columns=12,rows=7*4,width=cell*columns;
const output=Buffer.alloc(width*rows*cell*4);
const still=[0,0,0,0,0,0,0,0,0,0];
const half=(a,b)=>a.map((n,i)=>(n+b[i])/2);
// Pin ellipses, then listen, left and right footfalls, brace, wind-up, contact
// and recoil. Between poses are sampled in the original palette.
const models=[
 { // Masked guard plants its feet and drives its barrel shield forward.
  pins:[[31,22,28,19],[15,44,16,13],[48,44,16,13],[23,55,12,8],[38,56,12,8]],
  listen:[1,-2,-1,0,1,-1,0,0,0,0], left:[2,-1,1,-1,-2,1,-4,-3,2,0],right:[-2,-2,-2,1,1,-1,3,0,-3,-3],
  brace:[-2,3,-1,-1,1,-2,-2,0,2,0],wind:[-5,6,-3,-2,0,-4,-3,0,4,0],
  hit:[5,0,6,-3,7,-3,-1,-3,2,0],hurt:[-4,-3,1,2,4,2,2,-1,1,-2]},
 { // The two rotor nacelles bank in opposite directions; the nose dips to fire.
  pins:[[31,43,22,15],[12,39,16,10],[52,39,16,10],[19,55,12,9],[40,54,12,9]],
  listen:[0,-2,-1,1,1,1,1,-1,-1,-1],left:[1,0,1,-5,-1,4,1,-3,0,2],right:[0,0,-1,4,1,-5,-1,1,1,-3],
  brace:[-1,2,0,-2,0,-2,-2,0,1,0],wind:[3,3,-3,-4,3,-4,-2,-2,2,-2],
  hit:[-3,-3,2,3,-3,4,2,2,-2,2],hurt:[-4,2,-2,5,1,-5,0,3,1,-3]},
 { // The support caster lifts its crooked staff, then plants it on the ground.
  pins:[[34,18,24,25],[10,26,12,26],[53,38,12,14],[25,56,12,8],[40,56,12,8]],
  listen:[-1,-1,-2,-3,1,1,0,0,0,0],left:[1,-1,1,2,-2,-2,-4,-3,2,0],right:[-1,0,-2,-2,2,2,3,0,-3,-3],
  brace:[-1,2,-3,-4,2,-2,-1,0,2,0],wind:[-3,3,-5,-12,4,-5,-2,0,3,0],
  hit:[4,5,8,8,-3,2,-1,0,2,0],hurt:[-3,-3,-3,-4,4,-2,0,1,1,0]},
 { // Blanket corners trail the floating head and fan out on landing.
  pins:[[31,25,25,20],[15,42,16,15],[49,43,16,15],[17,54,16,10],[46,54,16,10]],
  listen:[1,-1,0,1,1,-1,-3,1,2,-2],left:[-1,-2,-2,0,2,1,4,-2,4,2],right:[1,0,2,1,-2,-1,-4,2,-4,-2],
  brace:[0,3,-2,2,2,2,-2,0,2,0],wind:[-2,8,-2,4,2,4,-4,0,4,0],
  hit:[3,-5,1,-2,-2,-1,5,-3,-4,-3],hurt:[-3,-4,-4,1,4,-1,-3,-2,3,1]},
 { // The berserker leads with its axe hand; the rear boot stays planted.
  pins:[[31,21,27,21],[11,45,14,13],[47,39,13,13],[24,56,13,9],[40,56,12,9]],
  listen:[1,-1,-1,-1,-1,0,0,0,0,0],left:[2,-1,-3,3,2,-3,-4,-4,3,0],right:[-2,-2,4,-3,-2,3,3,0,-4,-4],
  brace:[-1,3,-3,-3,2,0,-2,0,2,0],wind:[-5,4,-5,-10,3,2,-4,0,3,0],
  hit:[5,1,10,3,-5,-1,0,-3,4,0],hurt:[-5,-3,-3,3,4,-3,1,0,2,-2]},
 { // Hair and the skull pin lag a quick double step and the fan's shout.
  pins:[[30,20,26,19],[12,36,14,21],[50,32,16,23],[24,55,12,10],[41,55,13,12]],
  listen:[-1,-2,-1,2,2,0,0,0,1,0],left:[2,-3,-3,2,-2,4,-3,-4,2,0],right:[-2,-2,3,3,3,-2,3,0,-3,-3],
  brace:[-2,2,2,1,2,2,-1,0,1,0],wind:[-4,6,1,3,5,1,-3,0,3,0],
  hit:[4,-4,-4,-3,-3,4,2,-3,-1,-3],hurt:[-3,-2,1,4,5,-1,-1,1,0,0]}
];
function bake(row,view,col,pins,offsets){
 const sourceRow=row===6&&col===11?15:row+8;
 const sourceX=view*64;
 const destRow=row*4+view;
 for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
  const px=x-8,py=y-8;let sx=px,sy=py;
  // Inverse-map a continuous deformation so moving sleeves or feet leave no seams.
  for(let pass=0;pass<4;pass++){
   let dx=0,dy=0;
   pins.forEach(([cx,cy,rx,ry],i)=>{
    const qx=(sx-cx)/rx,qy=(sy-cy)/ry;
    const w=Math.max(0,1-(qx*qx+qy*qy)*.55);
    dx+=w*w*offsets[i*2];dy+=w*w*offsets[i*2+1];
   });
   sx=px-dx;sy=py-dy;
  }
  sx=Math.round(sx);sy=Math.round(sy);if(sx<0||sx>=64||sy<0||sy>=64)continue;
  const from=4*((64*sourceRow+sy)*256+sourceX+sx);
  const to=4*((destRow*cell+y)*width+col*cell+x);
  pixels.copy(output,to,from,from+4);
 }
}
function battlePoses(m){
 return [still,m.listen,m.left,half(m.left,m.right),m.right,m.brace,m.wind,half(m.wind,m.hit),m.hit,half(m.hit,m.brace),m.hurt,still];
}
models.forEach((m,row)=>{
 const poses=battlePoses(m);
 for(let view=0;view<4;view++){
  const profile=view===1||view===2,orientation=view===1||view===3?-1:1;
  // Project the same five joints into each painted view. Feet and equipment
  // overlap in profile and reverse their screen order when seen from behind.
  const pins=m.pins.map(([x,y,rx,ry])=>[32+(x-32)*orientation*(profile ? .58 : 1),y,rx*(profile ? .83 : 1),ry]);
  poses.forEach((offset,col)=>{
   const projected=offset.map((v,i)=>i%2?v:v*orientation*(profile ? .84 : 1));
   bake(row,view,col,pins,projected);
  });
 }
});
// Uros floats in a long split robe. The bow and the suspended shards move
// independently of her head and hem, and remain visible in the side views.
const urosPins=[[32,18,14,15],[13,31,11,24],[52,17,10,19],[24,48,13,15],[40,47,14,17]];
const uros={
 listen:[0,-1,-1,-2,1,-2,1,1,-1,2],
 left:[0,-1,-1,0,1,-2,-1,1,1,-1],right:[0,1,1,-2,-1,1,1,-1,-1,2],
 brace:[0,1,1,0,0,-2,-1,0,1,0],wind:[0,2,2,-3,-2,-3,-2,-1,2,-1],
 hit:[0,-1,-2,4,2,3,2,-3,-2,-3],hurt:[0,3,-1,5,1,5,-2,1,2,0]
};
for(let view=0;view<4;view++){
 const side=view===1||view===2,mirror=view===2||view===3?-1:1;
 const pins=urosPins.map(([x,y,rx,ry],i)=>{
  // In profile her face leads, and the braids sweep to the far side.
  if(side&&i===0)x=26;
  return [32+(x-32)*mirror,y,rx,ry];
 });
 const poses=battlePoses(side?{...uros,
  wind:[3,1,3,-2,-1,-3,2,-1,3,-2],hit:[-4,0,-4,2,1,-1,4,-2,5,-2]
 }:uros);
 poses.forEach((offset,col)=>bake(6,view,col,pins,offset.map((v,i)=>i%2?v:v*mirror)));
}
execFileSync('convert',['-size',width+'x'+cell*rows,'-depth','8','rgba:-','-define','webp:lossless=true',dest],{input:output,maxBuffer:8<<20});
