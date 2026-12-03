// Ordinary bakery cloth, separate from the six treasure icons.
export function warmWrap(c,x,y,size=32){
 const k=size/32;c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);
 c.lineJoin='round';c.lineWidth=1.5;c.strokeStyle='#78644f';
 const part=(points,fill)=>{c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();c.stroke();};
 part([[-13,-11],[10,-12],[14,4],[5,11],[-11,9],[-15,-2]],'#bec5a0');
 part([[-13,-11],[-1,-3],[10,-12],[7,4],[-2,8],[-11,9]],'#e9ddbc');
 part([[-15,-2],[-2,3],[14,4],[5,11],[-11,9]],'#a6b38f');
 part([[-1,-3],[4,-5],[8,-1],[3,3],[-2,2]],'#d4ae80');
 part([[-2,1],[-8,-1],[-7,5],[-1,3],[5,6],[8,2],[3,1]],'#ead1a4');
 c.fillStyle='#f6e9ca';c.fillRect(-9,-8,3,2);c.restore();
}
