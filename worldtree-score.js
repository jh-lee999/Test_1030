import {sluiceStone} from './worldtree-sluice.js?v=sluice82';
// Original short phrases. Pitch values are scale degrees, not sample files.
// Each pair of bars leaves room for the machinery, creatures and dialogue.
const tunes={
 lanes:{beat:.27,root:62,scale:[0,2,4,7,9],bass:[0,3,1,3],tone:'triangle',line:[0,null,2,3,null,2,1,null,0,1,null,3,4,null,3,null,2,null,1,0,null,1,2,null,3,1,null,0,null,null,null,null]},
 rain:{beat:.31,root:62,scale:[0,2,3,5,7,10],bass:[0,3,2,4],tone:'sine',line:[3,null,null,2,0,null,1,null,2,null,4,null,3,null,null,null,1,null,2,3,null,4,null,2,1,null,null,0,null,null,null,null]},
 wheels:{beat:.235,root:57,scale:[0,2,3,5,7,9],bass:[0,2,3,4],tone:'triangle',line:[0,null,3,null,2,1,null,0,4,null,null,3,null,2,3,null,0,1,null,2,3,null,4,null,2,null,1,null,0,null,null,null]},
 springs:{beat:.29,root:65,scale:[0,2,4,7,9,11],bass:[0,1,3,2],tone:'sine',line:[1,3,null,4,null,3,2,null,0,null,2,3,null,1,null,null,2,null,4,5,4,null,2,null,3,1,null,0,null,null,null,null]},
 reeds:{beat:.325,root:60,scale:[0,2,3,7,8,10],bass:[0,2,4,3],tone:'sine',line:[null,3,null,1,null,null,2,null,0,null,null,4,null,3,null,null,2,null,1,null,3,null,2,1,null,0,null,null,null,1,null,null]},
 roots:{beat:.30,root:55,scale:[0,1,3,5,7,10],bass:[0,2,1,3],tone:'triangle',line:[0,null,null,null,1,null,3,null,2,null,null,1,null,null,0,null,3,null,4,null,2,null,null,null,1,null,null,null,0,null,null,null]},
 pages:{beat:.205,root:59,scale:[0,2,3,6,7,10],bass:[0,3,1,4],tone:'triangle',line:[0,null,2,1,null,3,2,null,4,null,1,null,2,3,null,1,0,2,null,4,3,null,2,1,4,null,3,null,1,0,null,null]},
 home:{beat:.30,root:65,scale:[0,2,4,5,7,9],bass:[0,3,1,4],tone:'sine',line:[0,2,null,4,5,null,4,null,3,null,2,1,null,2,null,null,0,null,3,4,null,5,null,2,3,1,null,0,null,null,null,null]}
};
export function scoreFor(s,region){
 if(s.uros||s.compositor?.book||sluiceStone(s)||s.foes?.some(e=>(e.sentry||e.warden)&&e.hp>0))return 'pages';
 if(s.root.defeated)return 'home';
 if(['witch','belitien','witchpalace'].includes(region))return s.archive.clasps===3?'home':'rain';
 if(region==='works'||region==='dig')return 'wheels';
 if(['lake','foot','falls'].includes(region))return 'springs';
 if(region==='marsh')return 'reeds';
 if(['chapel','cellar','root'].includes(region))return 'roots';
 return 'lanes';
}
const pitch=n=>440*2**((n-69)/12);
let band=null,current=null,step=0,next=0,paused=null;
export function hushScore(ctx){
 if(!band)return;
 const old=band,t=ctx.currentTime,beat=tunes[current].beat;
 // The look-ahead may already have queued one beat that has not begun.
 // Retain that beat and its remaining delay when the same theme returns.
 const queued=step>0&&next-beat>t+1e-8;
 paused={key:current,step:step-(queued?1:0),delay:Math.max(0,next-t-(queued?beat:0))};
 band=null;current=null;
 old.out.gain.cancelScheduledValues(t);old.out.gain.setTargetAtTime(.0001,t,.021);
 for(const osc of old.sources)try{osc.stop(t+.09);}catch{}
 setTimeout(()=>old.out.disconnect(),130);
}
function voice(ctx,b,n,at,length,volume,type){
 const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=type;osc.frequency.value=pitch(n);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+length);
 osc.connect(g);g.connect(b.out);b.sources.add(osc);
 osc.onended=()=>{b.sources.delete(osc);osc.disconnect();g.disconnect();};osc.start(at);osc.stop(at+length+.015);
}
export function scoreFrame(ctx,key,duck=false){
 if(!ctx)return;
 if(!key||ctx.state!=='running'){hushScore(ctx);return;}
 const t=ctx.currentTime;
 if(current!==key){
  hushScore(ctx);const out=ctx.createGain();out.gain.value=.0001;out.connect(ctx.destination);
  const resume=paused?.key===key?paused:null;
  band={out,sources:new Set(),duck:null};current=key;
  step=resume?.step??0;next=t+Math.max(.035,resume?.delay??.065);paused=null;
 }
 if(band.duck!==duck){band.duck=duck;band.out.gain.setTargetAtTime(duck ? .33 : .62,t,.11);}
 const m=tunes[current];if(next<t-.18)next=t+.035;
 while(next<t+.11){
  const i=step%32,bar=i>>3,d=m.line[i],h=m.bass[bar],alternate=(step>>5)%2===1;
  if(i%8===0||i%8===5){
   const bass=m.root+m.scale[h]-12+(i%8===5?7:0);
   voice(ctx,band,bass,next,m.beat*(i%8===0?2.7:1.45),.072,'triangle');
  }
  if(d!=null){
   const high=alternate&&bar===2&&i%4===0?12:0;
   voice(ctx,band,m.root+m.scale[d]+12+high,next,m.beat*(i%4===0?1.85:1.15),.060,m.tone);
  }
  if(i===6||i===22)voice(ctx,band,m.root+m.scale[2]+12,next+.035,m.beat*2.2,.028,'sine');
  next+=m.beat;step++;
 }
}
