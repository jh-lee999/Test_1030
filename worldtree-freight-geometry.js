import {YARD} from './worldtree-journey-world.js?v=secrets194b';

const T=32,cell=96,scale=.78;
// Unchanged hopper source cell: alpha >=64 bounds [8,19,88,89].
// Rendering and framing share its rounded placement and the real ore outlet.
export function hopperFrame(){
 const [x,y]=YARD.siding.at(-1),cx=(x+.5)*T,cy=(y+.5)*T;
 return {cx,cy,x:cx+4,foot:cy-6,scale,size:Math.round(cell*scale),
  left:Math.round(cx+4-48*scale),top:Math.round(cy-6-85*scale)};
}
export function hopperEnvelope(){
 const f=hopperFrame();
 return {id:'ore-hopper',left:(f.left+8/cell*f.size)/T,right:(f.left+88/cell*f.size)/T,
  top:(f.top+19/cell*f.size)/T,bottom:Math.max(f.top+89/cell*f.size,f.cy+3)/T};
}
export function turnoutEnvelope(){
 return {id:'freight-turnout',left:YARD.lever.x-.65,right:YARD.lever.x+1.35,
  top:YARD.lever.y-1.1,bottom:YARD.lever.y+1};
}
export function loadingView(s){
 const phase=s.cart?.phase;
 return phase==='dispatch'&&s.rig.track==='siding'||['collect','loading','filled'].includes(phase);
}
