import test from 'node:test';
import assert from 'node:assert/strict';
import {bindTouchControls} from '../worldtree-touch.js';

// Physical pointer events and captures only; no game actors, clocks or saves.
function fixture(t){
 const events=[],held=new Map(),firing=new Set(),captured=new Set(),commands=[],menus=[];
 class Element{
  constructor(rect,command=null){this.rect=rect;this.dataset=command?{command}:{};this.listeners=new Map();this.pointers=new Set();this.properties=new Map();this.style={setProperty:(k,v)=>this.properties.set(k,v),removeProperty:k=>this.properties.delete(k)};this.disabled=false;this.hidden=false;}
  addEventListener(type,fn){const list=this.listeners.get(type)??[];list.push(fn);this.listeners.set(type,list);}
  getBoundingClientRect(){const r=this.rect;return {...r,right:r.left+r.width,bottom:r.top+r.height};}
  setPointerCapture(id){this.pointers.add(id);}
  hasPointerCapture(id){return this.pointers.has(id);}
  releasePointerCapture(id){if(this.pointers.delete(id))this.emit('lostpointercapture',id);}
  contains(el){return el===this||this.children?.includes(el);}
  closest(){return this.dataset.command?this:null;}
  querySelectorAll(){return this.children??[];}
  emit(type,id,x=0,y=0,target=this){const e={type,pointerId:id,button:0,clientX:x,clientY:y,target,preventDefault(){}};for(const fn of this.listeners.get(type)??[])fn(e);if(type==='pointerup'||type==='pointercancel')this.releasePointerCapture(id);}
 }
 const pad=new Element({left:0,top:0,width:100,height:100}),thumb=new Element({left:150,top:0,width:200,height:200});
 const attack=new Element({left:260,top:110,width:44,height:44},'attack'),dash=new Element({left:180,top:110,width:44,height:44},'dash'),use=new Element({left:270,top:40,width:44,height:44},'use');
 thumb.children=[attack,dash,use];const previous=globalThis.document;
 globalThis.document={elementFromPoint(x,y){return thumb.children.find(b=>{const r=b.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;})??thumb;}};
 t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;});
 const controls=bindTouchControls(pad,thumb,{
  direction:(id,face)=>{events.push(['direction',id,face]);held.set(id,face);},
  attack:id=>{events.push(['attack',id]);firing.add(id);},
  action:cmd=>commands.push(cmd),capture:id=>captured.add(id),
  release:(id,cancel)=>{events.push(['release',id,cancel]);held.delete(id);firing.delete(id);captured.delete(id);},
  canChooseTools:()=>true,chooseTools:(...args)=>menus.push(args)
 });
 t.after(()=>controls.reset());
 return {pad,thumb,attack,dash,use,held,firing,captured,commands,menus,events,controls};
}
function pressBoth(f){f.pad.emit('pointerdown',1,94,50);f.thumb.emit('pointerdown',2,282,132,f.attack);}

test('a room handoff retains physical movement and attack but cancels the pending tool menu',async t=>{
 const f=fixture(t);pressBoth(f);f.thumb.emit('pointerdown',3,292,62,f.use);
 assert.equal(f.use.dataset.toolHold,'pending');
 const kept=f.controls.reset({keepHeld:true});
 assert.deepEqual(kept,new Set([1,2]));assert.equal(f.held.get(1),'right');assert.ok(f.firing.has(2));
 assert.ok(f.pad.hasPointerCapture(1));assert.ok(f.thumb.hasPointerCapture(2));assert.equal(f.thumb.hasPointerCapture(3),false);
 assert.equal(f.use.dataset.toolHold,undefined);assert.deepEqual(f.commands,[]);
 await new Promise(resolve=>setTimeout(resolve,280));assert.deepEqual(f.menus,[]);
});

test('a retained finger can stop in the centre, turn and then release without a fresh pointerdown',t=>{
 const f=fixture(t);f.pad.emit('pointerdown',1,94,50);f.controls.reset({keepHeld:true});
 f.pad.emit('pointermove',1,50,50);assert.equal(f.held.has(1),false);assert.ok(f.pad.hasPointerCapture(1));
 f.pad.emit('pointermove',1,50,6);assert.equal(f.held.get(1),'up');assert.equal(f.pad.dataset.direction,'up');
 f.pad.emit('pointerup',1,50,6);assert.equal(f.held.size,0);assert.equal(f.pad.dataset.active,'false');assert.equal(f.pad.hasPointerCapture(1),false);
});

test('a retained attack can cross its gap and switch once to the dash button',t=>{
 const f=fixture(t);pressBoth(f);f.controls.reset({keepHeld:true});
 f.thumb.emit('pointermove',2,240,132);assert.ok(f.firing.has(2));
 f.thumb.emit('pointermove',2,202,132);assert.equal(f.firing.has(2),false);assert.deepEqual(f.commands,['dash']);
 f.thumb.emit('pointerup',2,202,132);assert.deepEqual(f.commands,['dash']);assert.equal(f.dash.dataset.held,'false');
});

test('cancel and lost capture end retained inputs and later pointer moves cannot revive them',t=>{
 const f=fixture(t);pressBoth(f);f.controls.reset({keepHeld:true});
 f.pad.emit('pointercancel',1,94,50);f.thumb.releasePointerCapture(2);
 assert.equal(f.held.size,0);assert.equal(f.firing.size,0);assert.equal(f.captured.size,0);
 const count=f.events.length;f.pad.emit('pointermove',1,6,50);f.thumb.emit('pointermove',2,282,132);assert.equal(f.events.length,count);
});

test('ordinary reset still releases every pointer and pending tool action',t=>{
 const f=fixture(t);pressBoth(f);f.thumb.emit('pointerdown',3,292,62,f.use);f.controls.reset();
 assert.equal(f.held.size,0);assert.equal(f.firing.size,0);assert.equal(f.captured.size,0);assert.equal(f.use.dataset.toolHold,undefined);
 assert.equal(f.pad.hasPointerCapture(1),false);assert.equal(f.thumb.hasPointerCapture(2),false);assert.equal(f.thumb.hasPointerCapture(3),false);assert.deepEqual(f.commands,[]);
});

test('a neutral captured pad also survives a handoff and can resume steering',t=>{
 const f=fixture(t);f.pad.emit('pointerdown',1,50,50);assert.equal(f.held.size,0);
 assert.deepEqual(f.controls.reset({keepHeld:true}),new Set([1]));f.pad.emit('pointermove',1,6,50);assert.equal(f.held.get(1),'left');
});
