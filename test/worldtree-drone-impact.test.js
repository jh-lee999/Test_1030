import assert from 'node:assert/strict';
import test from 'node:test';
import {patrolBody} from '../worldtree-patrol-art.js';
import {foeImpact} from '../worldtree-impact-art.js';

function paint(){
 const trace=[],stars=[],images=[],rects=[],stack=[];let path=[];
 const c={globalAlpha:1,imageSmoothingEnabled:false,fillStyle:'',strokeStyle:'',lineWidth:1,
  save(){stack.push({globalAlpha:this.globalAlpha,fillStyle:this.fillStyle,strokeStyle:this.strokeStyle,lineWidth:this.lineWidth});},restore(){Object.assign(this,stack.pop());},
  beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},closePath(){},
  fill(){trace.push(['fill',this.fillStyle,...path.map(p=>[...p])]);if(this.fillStyle==='#fff1cb')stars.push({x:(Math.min(...path.map(p=>p[0]))+Math.max(...path.map(p=>p[0])))/2,y:(Math.min(...path.map(p=>p[1]))+Math.max(...path.map(p=>p[1])))/2});},
  stroke(){trace.push(['stroke',this.strokeStyle,...path.map(p=>[...p])]);},
  fillRect(...a){rects.push([this.fillStyle,...a]);trace.push(['rect',this.fillStyle,...a]);},
  translate(...a){trace.push(['translate',...a]);},rotate(...a){trace.push(['rotate',...a]);},ellipse(...a){trace.push(['ellipse',...a]);},
  drawImage(...a){images.push({x:a[5],y:a[6],w:a[7],h:a[8]});}
 };return {c,trace,stars,images,rects};
}
const art={patrols:{naturalWidth:768,naturalHeight:1024}};
const at={x:12.17,y:7.33};
const drone=(time,face='down')=>({id:'d',kind:'drone',p:{...at},hp:3,face,phase:'rest',since:time-.3,until:time+.6,hitAt:-5});
function drawnHull(foe,time,quiet){const r=paint();patrolBody(r.c,{clock:time},art,foe,quiet);const f=r.images[0];return {x:f.x+f.w/2,y:f.y+f.h/2};}

test('real melee stars meet the drawn drone hull in every facing and motion setting, using the contact snapshot',()=>{
 for(const quiet of [false,true])for(const t of [0,.017,.34,1.07,2.53,3.5])for(const face of ['up','right','down','left']){
  const f=drone(t,face),event={type:'foeHit',id:'d',cause:'staff',face,at:{...at},t},before=structuredClone({f,event}),body=drawnHull(f,t,quiet),r=paint();
  const later={...f,p:{x:23,y:14}};foeImpact(r.c,event,.06,quiet,[later]);
  assert.equal(r.stars.length,1);assert.ok(Math.abs(r.stars[0].x-body.x)<=.75);assert.ok(Math.abs(r.stars[0].y-body.y)<=.75,'the star belongs to the airborne hull, not the tile below it');
  assert.deepEqual({f,event},before,'rendering cannot move, retime or damage an actor');
 }
});
test('protected-contact sparks use the same event-time hull while keeping their facing offset',()=>{
 for(const quiet of [false,true])for(const face of ['up','right','down','left']){
  const t=1.07,f=drone(t,face),body=drawnHull(f,t,quiet),r=paint(),vector={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face];
  foeImpact(r.c,{type:'recoverContact',id:'d',face,at:{...at},t},.04,quiet,[f]);
  const marks=r.rects.filter(a=>a[0]==='#696672'),center={x:marks.reduce((v,a)=>v+a[1]+1,0)/2,y:marks.reduce((v,a)=>v+a[2]+1,0)/2};
  assert.equal(marks.length,2);assert.ok(Math.abs(center.x-(body.x-vector[0]*7))<=.75);assert.ok(Math.abs(center.y-(body.y-vector[1]*4))<=.75);
 }
});
test('defeat dust and finisher landing effects stay on the floor while hull strikes move upward',()=>{
 const f=drone(1.07),dust=new Set(['#c3b399','#e8d9b6','#f8eccd','#fff0c7']);
 for(const quiet of [false,true]){
  const event={type:'foeDown',id:'d',cause:'staff',face:'right',at:{...at},t:1.07},a=paint(),b=paint();foeImpact(a.c,event,.06,quiet);foeImpact(b.c,event,.06,quiet,[f]);
  assert.deepEqual(a.rects.filter(r=>dust.has(r[0])),b.rects.filter(r=>dust.has(r[0])),'ground dust does not rise with a flying victim');
  const land={...event,type:'finishImpact'},c=paint(),d=paint();foeImpact(c.c,land,.06,quiet);foeImpact(d.c,land,.06,quiet,[f]);assert.deepEqual(c.trace,d.trace);
 }
});
test('other creatures, Uros protected contact and inactive events keep their prior drawing paths',()=>{
 for(const quiet of [false,true])for(const event of [
  {type:'foeHit',cause:'staff'},{type:'foeDown',cause:'collision'},{type:'recoverContact'},{type:'recoverContact',boss:true},{type:'foeHit',cause:'sling'},{type:'unrelated'}
 ]){
  const e={...event,id:'other',face:'up',at:{...at},t:1.07},a=paint(),b=paint();foeImpact(a.c,e,.04,quiet);foeImpact(b.c,e,.04,quiet,[{id:'other',kind:'raccoon'}]);assert.deepEqual(a.trace,b.trace);
 }
 const c=paint(),poison={find(){throw Error('Inactive effects must not inspect actors');}};for(const type of ['foeHit','foeDown','recoverContact','finishImpact'])foeImpact(c.c,{type,id:'d'},2,false,poison);assert.equal(c.trace.length,0);
});
