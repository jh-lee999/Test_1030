// Shared circle entry for two moving bodies. Geometry only: no simulation,
// damage, clocks or RNG. Existing dash/bead contacts keep inclusive edges;
// an enemy body needs a real overlap instead of a tangent to its old path.
export function discEntry(a,b,radius,strict=false){
 const x=a.x,y=a.y,dx=b.x-x,dy=b.y-y,c=x*x+y*y-radius*radius;
 if(c<0||!strict&&c===0)return 0;
 const length=dx*dx+dy*dy,projection=x*dx+y*dy,det=projection*projection-length*c;
 if(length<1e-12||det<0||strict&&det===0)return Infinity;
 const u=(-projection-Math.sqrt(det))/length;
 return u>=0&&(strict?u<1:u<=1)?u:Infinity;
}
export function movingContact(a,b,p,q,radius,strict=false){
 const u=discEntry({x:a.x-p.x,y:a.y-p.y},{x:b.x-q.x,y:b.y-q.y},radius,strict);
 if(!Number.isFinite(u))return null;
 return {u,hero:{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u},foe:{x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u}};
}
