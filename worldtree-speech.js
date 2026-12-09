import {position,activeProp} from './worldtree-journey.js?v=landing249b';
import {SCENES} from './worldtree-journey-world.js?v=landing249b';
import {aidPosition} from './worldtree-relief.js?v=secrets194b';
import {endingLandmarks,actionNoticeZones} from './worldtree-notice-space.js?v=landing249b';

const speakers={겨우살이:['mistletoe'],에르핀:['erpin','royalErpin'],가비아:['gabia'],나이아:['naia'],이프리트:['ifrit'],벨리타:['belita'],포셔:['posher','wardPosher'],메죵:['maison'],사리:['sari'],베루:['veroo'],에슈르:['eshur']};
const residents=new Set(Object.values(speakers).flat());
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,Math.max(lo,hi)));
export function speechLine(text){
 const quote=/^([^“\n]+)“([^”]*)”([\s\S]*)$/.exec(text);
 const name=quote?.[1].trim();
 return speakers[name]?{name,body:quote[2],aside:quote[3].trim()}:null;
}
// Show the existing exchange first, then allow the complete original dialogue
// its original reading duration. Only this presentation record gets a timer;
// world clocks, input, progress and the message itself remain untouched.
export function dialogueRecord(s,text,record=null){
 const same=record?.state===s&&record.notice===s.notice&&record.scene===s.scene;
 const holding=same&&!text&&record.gift&&(record.waiting||s.clock<record.until);
 if(!same||!holding&&record.text!==text){
  const line=speechLine(text),event=s.events.findLast(e=>e.type==='acquire');
  const gift=line&&event&&!event.stowed&&s.clock>=event.t&&s.clock-event.t<2?event:null;
  const duration=Number.isFinite(s.messageUntil)?Math.max(0,s.messageUntil-s.clock):0;
  record={state:s,notice:s.notice,scene:s.scene,text,line,gift,waiting:!!gift,duration,until:s.messageUntil};
 }
 if(record.waiting&&(record.gift.stowed||s.clock-record.gift.t>=2))record={...record,waiting:false,until:s.clock+record.duration};
 return record;
}
// Telepathy can arrive while a small field has no room beside a live tell.
// Keep one scene-local presentation, counting only the time it was readable.
// No story message, heard flag, input or simulation clock is extended.
export function telepathyRecord(s,dialogue,previous=null){
 if(previous?.state!==s||previous.scene!==s.scene)previous=null;
 if(dialogue.line&&dialogue.line.name!=='겨우살이')return null;
 if(dialogue.line&&previous?.notice!==dialogue.notice){
  return {state:s,scene:s.scene,notice:dialogue.notice,line:dialogue.line,remaining:dialogue.duration,at:s.clock,shown:false};
 }
 if(!previous)return null;
 return {...previous,remaining:Math.max(0,previous.remaining-(previous.shown?Math.max(0,s.clock-previous.at):0)),at:s.clock,shown:false};
}
// Feet and whole-cell height match the field renderer, including the moving cart.
const standingActor=prop=>({x:prop.x+.5,foot:prop.y+27/32,height:(prop.kind==='erpin'?44:47)*59/64/32,remote:false});
export function speechActor(s,line){
 const kinds=speakers[line.name],prop=kinds&&SCENES[s.scene].props.find(o=>kinds.includes(o.kind)&&activeProp(s,o));
 if(prop)return standingActor(prop);
 const cart=line.name==='포셔'&&aidPosition(s);
 if(cart){
  const [dx,dy]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[cart.face];
  return {x:cart.x+.5+(-dx*10+(dx===0?-6:0))/32,foot:cart.y+.72+(-dy*9-1)/32,height:46*59/64/32,remote:false};
 }
 if(line.name!=='겨우살이')return null;
 const p=position(s);
 return {x:p.x+.5,foot:p.y+.84,height:1.36,remote:true};
}
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
export function bubblePosition(actor,size,bounds,obstacles,previous){
 const {w,h}=size,{x,top,bottom}=actor,gap=13,mid=(top+bottom)/2;
 const candidates=[
  {side:'above',x:x-w/2,y:top-h-gap},
  {side:'below',x:x-w/2,y:bottom+gap},
  {side:'left',x:x-actor.half-w-gap,y:mid-h/2},
  {side:'right',x:x+actor.half+gap,y:mid-h/2}
 ];
 const body={x:x-actor.half,y:top,w:actor.half*2,h:bottom-top};
 let best,bestBlocked=Infinity;
 function consider(startX,startY,c,index,strict=false){
  const rect={x:clamp(startX,0,bounds.w-w),y:clamp(startY,0,bounds.h-h),w,h};
  if(strict&&!(c.side==='above'?rect.y+h<=top-gap:c.side==='below'?rect.y>=bottom+gap:c.side==='left'?rect.x+w<=x-actor.half-gap:rect.x>=x+actor.half+gap))return;
  const displacement=Math.abs(rect.x-c.x)+Math.abs(rect.y-c.y);
  const blocked=overlap(rect,body)*12+obstacles.reduce((sum,o)=>sum+overlap(rect,o)*(o.weight??10),0);
  const score=blocked+displacement*.8+index*16-(c.side===previous?10:0);
  if(!best||blocked===0&&bestBlocked>0||(blocked===0)===(bestBlocked===0)&&score<best.score){best={...rect,side:c.side,score};bestBlocked=blocked;}
 }
 for(const [index,c] of candidates.entries()){
  // Moving sideways lets an upper bubble clear the health/equipment corner.
  const xs=index<2?[c.x,0,bounds.w-w]:[c.x];
  for(const startX of xs){
   consider(startX,c.y,c,index);
  }
 }
 if(bestBlocked>0){
  // A nearby character can leave a free band between their head and the HUD.
  // Try obstacle edges on both axes only when the ordinary sides are blocked.
  for(const [index,c] of candidates.entries()){
   const xs=[c.x,0,bounds.w-w],ys=[c.y,0,bounds.h-h];
   for(const o of obstacles){
    xs.push(o.x-w-gap,o.x+o.w+gap);
    ys.push(o.y-h-gap,o.y+o.h+gap);
   }
   for(const xx of xs)for(const yy of ys)consider(xx,yy,c,index,true);
  }
 }
 best.blocked=bestBlocked;
 best.tail=best.side==='above'||best.side==='below'?clamp(x-best.x,18,w-18):clamp(mid-best.y,18,h-18);
 return best;
}

export function fitBubble(actor,size,bounds,obstacles,measure,previous){
 const original=bubblePosition(actor,size,bounds,obstacles,previous);
 if(original.blocked===0)return original;
 // Reflow into a real side/gap before accepting overlap on a short screen.
 // The caller measures the full text at each width; font size stays unchanged.
 const gap=13,widths=new Set(),fixed=obstacles.filter(o=>o.fixed);
 const add=w=>{w=Math.floor(w);if(w>=160&&w<size.w)widths.add(w);};
 add(actor.x-actor.half-gap);add(bounds.w-actor.x-actor.half-gap);
 for(const a of fixed)for(const b of fixed)if(a.x+a.w<b.x)add(b.x-a.x-a.w-gap*2);
 for(let w=size.w-24;w>=160;w-=24)add(w);
 for(const width of [...widths].sort((a,b)=>b-a)){
  const at=bubblePosition(actor,measure(width),bounds,obstacles,previous);
  if(at.blocked===0)return {...at,maxWidth:width};
 }
 return original;
}

export function speechBubbles(element,field,blockers){
 const layer=element.parentElement,name=element.querySelector('[data-speaker]'),voice=element.querySelector('[data-voice]'),body=element.querySelector('[data-line]');
 let record,line,transmission,dirty=true,resetWidth=true,layout,side,transform='',tail='';
 const observer=new ResizeObserver(entries=>{dirty=true;if(entries.some(e=>e.target!==element))resetWidth=true;});
 for(const target of [element,layer,...blockers])observer.observe(target);
 function say(s,text,paused){
  const next=dialogueRecord(s,text,record);
  transmission=telepathyRecord(s,next,transmission);
  // The current action card takes precedence over a queued transmission.
  const nextLine=next.line?.name==='겨우살이'||!next.line&&!text?
   transmission?.remaining>0?transmission.line:null:next.line;
  if(!record||record.state!==next.state||record.scene!==next.scene||line!==nextLine){
   line=nextLine;side=null;
   name.textContent=line?.name??'';body.textContent=line?.body??'';dirty=true;resetWidth=true;
  }
  record=next;element.hidden=!line||paused||record.waiting||record.scene!==s.scene;
 }
 function place(s,view){
  if(element.hidden||!view)return;
  const actor=speechActor(s,line);
  if(!actor){element.style.visibility='hidden';return;}
  const remote=actor.remote?'전음':'';
  if(voice.textContent!==remote){voice.textContent=remote;voice.hidden=!remote;dirty=true;resetWidth=true;}
  if(dirty){
   if(resetWidth){element.style.maxWidth='';resetWidth=false;}
   const area=layer.getBoundingClientRect(),canvas=field.getBoundingClientRect();
   layout={w:area.width,h:area.height,dx:canvas.x-area.x,dy:canvas.y-area.y,fieldW:canvas.width,fieldH:canvas.height,size:{w:element.offsetWidth,h:element.offsetHeight},obstacles:blockers.map(el=>{
    const r=el.getBoundingClientRect();return {x:r.x-area.x,y:r.y-area.y,w:r.width,h:r.height,fixed:true};
   }).filter(r=>r.w&&r.h),measurements:new Map()};dirty=false;
  }
  const project=(x,y)=>({x:x*view.tile+view.offsetX+layout.dx,y:y*view.tile+view.offsetY+layout.dy});
  const head=project(actor.x,actor.foot-actor.height),feet=project(actor.x,actor.foot);
  // A physical voice belongs to its visible speaker. Telepathy follows Butter
  // and remains visible; walking away does not consume or rewrite dialogue.
  const away=!actor.remote&&(head.x+view.tile*.57<layout.dx||head.x-view.tile*.57>layout.dx+layout.fieldW||feet.y<layout.dy||head.y>layout.dy+layout.fieldH);
  if(away){element.style.visibility='hidden';return;}
  const hero=position(s),heroHead=project(hero.x+.5,hero.y-.52);
  const obstacles=[...layout.obstacles,{x:heroHead.x-view.tile*.57,y:heroHead.y,w:view.tile*1.14,h:view.tile*1.4,weight:4}];
  for(const box of [...endingLandmarks(s),...actionNoticeZones(s)]){
   if(box.ring)continue;
   const top=project(box.x,box.y);
   obstacles.push({x:top.x,y:top.y,w:box.w*view.tile,h:box.h*view.tile,weight:12});
  }
  // A hint must not cover the person it asks the player to find. Reserve the
  // other visible residents, while the speaker keeps its existing body bounds.
  const speaking=speakers[line.name]??[];
  for(const prop of SCENES[s.scene].props){
   if(!residents.has(prop.kind)||speaking.includes(prop.kind)||!activeProp(s,prop))continue;
   const other=standingActor(prop),top=project(other.x,other.foot-other.height);
   obstacles.push({x:top.x-view.tile*.57,y:top.y,w:view.tile*1.14,h:other.height*view.tile,weight:12});
  }
  const width=element.style.maxWidth;
  const at=fitBubble({x:head.x,top:head.y,bottom:feet.y,half:view.tile*.57},layout.size,layout,obstacles,max=>{
   if(!layout.measurements.has(max)){
    element.style.maxWidth=max+'px';layout.measurements.set(max,{w:element.offsetWidth,h:element.offsetHeight});
   }
   return layout.measurements.get(max);
  },side);
  const nextWidth=at.maxWidth===undefined?width:at.maxWidth+'px';
  if(element.style.maxWidth!==nextWidth)element.style.maxWidth=nextWidth;
  if(at.maxWidth!==undefined)layout.size={w:at.w,h:at.h};
  const deferred=actor.remote&&at.blocked>0;
  const visibility=deferred?'hidden':'';
  if(element.style.visibility!==visibility)element.style.visibility=visibility;
  if(actor.remote&&transmission)transmission.shown=!deferred;
  if(deferred)return;
  if(side!==at.side){side=at.side;element.dataset.side=side;}
  const move=`translate(${Math.round(at.x)}px,${Math.round(at.y)}px)`,tip=Math.round(at.tail)+'px';
  if(move!==transform){element.style.transform=move;transform=move;}
  if(tip!==tail){element.style.setProperty('--tail',tip);tail=tip;}
  return {x:at.x-layout.dx,y:at.y-layout.dy,w:at.w,h:at.h,gap:16};
 }
 return {say,place};
}
