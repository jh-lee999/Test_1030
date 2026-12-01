// Segment entry in a box centred at (0,0). A miss returns Infinity.
export function boxEntry(a,b,rx,ry){
 let near=0,far=1;
 for(const [start,end,r] of [[a.x,b.x,rx],[a.y,b.y,ry]]){
  const delta=end-start;
  if(Math.abs(delta)<1e-8){if(Math.abs(start)>r)return Infinity;continue;}
  const u=(-r-start)/delta,v=(r-start)/delta;
  near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v));
  if(near>far)return Infinity;
 }
 return near;
}
// Resolve both movements over the same part of this tick, up to the stone's planned landing.
export function intercept(s,shot,before,from,to,rx,ry,surface){
 if(!shot||!from||!to)return;
 const finish=Math.min(s.clock,shot.t+shot.flight),start=Math.max(before,shot.t);
 if(finish<=start)return;
 const point=t=>{const u=(t-shot.t)/shot.flight;return {x:shot.from.x+(shot.to.x-shot.from.x)*u,y:shot.from.y+(shot.to.y-shot.from.y)*u};};
 const relative=t=>{
  const p=point(t),v=(t-before)/(s.clock-before);
  return {x:p.x-from.x-(to.x-from.x)*v,y:p.y-from.y-(to.y-from.y)*v};
 };
 const hit=boxEntry(relative(start),relative(finish),rx,ry);
 if(!Number.isFinite(hit))return;
 const t=start+(finish-start)*hit;
 shot.to=point(t);shot.flight=Math.max(.001,t-shot.t);shot.surface=surface;
 if(s.pellet===shot)s.pellet=null;
}
