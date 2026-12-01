import {WIDTH,HEIGHT} from './worldtree-world.js?v=hearth2';
import {artSurface} from './worldtree-pixels.js?v=hearth2';

const colors={
 chapel:['#e5d6ab','#c5b692','#76937a','#486d59','#f1d29b'],
 post:['#dcba88','#ad8a65','#af7369','#73514e','#edcb8e'],
 sugar:['#edd2b1','#d9b99d','#94ad88','#688c76','#f4c0aa'],
 rail:['#b8cbc0','#94aaa3','#649e9f','#3f6575','#e3c887'],
 mine:['#c6ae96','#ab937d','#ac755a','#754f50','#e5b86c'],
 glass:['#cbb8c8','#b19eaf','#9782ad','#645975','#dbc1de'],
 coast:['#dac599','#baa67d','#879c91','#567b73','#d6ae72']
};
export function interiorSurface(map,sheet){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d');
 const {theme}=map.building,[floor,grout,accent,deep,gold]=colors[theme];
 const left=8*16,top=5*16,w=9*16,h=7*16,bottom=top+h,door=map.door.x*16;
 const rect=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height);};
 // Cutaway room shell, raised wall and a real gap in the southern wall.
 rect(0,0,WIDTH*16,HEIGHT*16,'#353339');
 rect(left-4,top-20,w+8,h+27,'#231f2a');
 rect(left-3,top-20,w+6,19,deep);rect(left,top-18,w,15,accent);
 for(let x=left+3;x<left+w;x+=8)rect(x,top-16,1,11,'#fff1c529');
 for(const dx of [12,67,121]){
  rect(left+dx,top-17,12,12,gold);rect(left+dx+1,top-16,10,10,deep);
  rect(left+dx+2,top-15,8,8,'#c1ded1');rect(left+dx+5,top-15,1,9,gold);rect(left+dx+2,top-11,8,1,gold);
 }
 rect(left-2,top-3,w+4,3,gold);rect(left,top,w,h,grout);
 const wood=['post','coast'].includes(theme),step=wood?6:8,span=wood?22:12;
 for(let row=0;row*step<h;row++){
  for(let col=-1;col*span<w;col++){
   const x=col*span+(row%2)*Math.floor(span/2),a=Math.max(0,x),b=Math.min(w,x+span-1);
   if(b<=a)continue;
   rect(left+a,top+row*step,b-a,Math.min(step-.6,h-row*step),floor);
   if(wood&&(row+col)%3===0)rect(left+a+1,top+row*step+2,Math.max(1,b-a-4),.5,'#af8a6766');
  }
 }
 // Woven runner to the doorway, with an embroidered centre stripe and tassels.
 const runnerX=door-4,runnerY=top+45,runnerW=24;
 rect(runnerX,runnerY,runnerW,bottom-runnerY,deep);
 rect(runnerX+1,runnerY,runnerW-2,bottom-runnerY,accent);
 for(const dx of [2,runnerW-3])rect(runnerX+dx,runnerY+1,.8,bottom-runnerY-1,gold);
 for(let y=runnerY+5;y<bottom-3;y+=12){
  for(const [offset,width] of [[0,1],[1,3],[2,5],[3,3],[4,1]])rect(door+8-width/2,y+offset,width,1,gold);
 }
 for(const x of [left-3,left+w])rect(x,top-2,3,h+6,deep);
 rect(left-3,bottom,door-left+3,4,deep);rect(door+16,bottom,left+w-door-13,4,deep);
 rect(door,bottom,16,5,gold);rect(door+1,bottom+2,14,1,grout);
 for(const item of [...map.furnishings].sort((a,b)=>a.y-b.y)){
  const x=(item.left+item.width/2)*16,y=(item.y+1)*16-1,size=item.width*14;
  c.drawImage(sheet,item.image%4*96,Math.floor(item.image/4)*96,96,96,Math.round(x-size/2),y-size,size,size);
 }
 return cv;
}
