// Same order as Butter's approved four-direction sheet.
export const facingColumn={down:0,left:1,right:2,up:3};

export function towards(dx,dy,previous='down'){
 if(!dx&&!dy)return previous;
 const horizontal=dx<0?'left':'right',vertical=dy<0?'up':'down';
 if(dx&&dy&&Math.abs(dx)===Math.abs(dy)&&(previous===horizontal||previous===vertical))return previous;
 return Math.abs(dx)>Math.abs(dy)?horizontal:vertical;
}

// Erpin watches the plaza. Staff farther from the visitor glance between the
// equipment they work at and the aisle, rather than tracking across the room.
const atWork=[
 ['down','left'],['left','up'],['left','right'],['up','down'],
 ['left','up'],['right','down'],['up','left'],['left','right']
];
export function residentMotion(s,p,id){
 const dx=s.p.x-p.x,dy=s.p.y-p.y;
 const [work,glance]=atWork[id],time=s.clock+id*.81;
 const greeting=s.clock-s.greeting;
 const nod=greeting>=0&&greeting<.42;
 const face=nod||Math.abs(dx)+Math.abs(dy)<=3?towards(dx,dy,work):(time%11.4>9.6?glance:work);
 const breathing=time%(2.95+id*.07);
 const pose=nod?2:breathing>.9&&breathing<1.95?1:0;
 return {face,pose};
}
