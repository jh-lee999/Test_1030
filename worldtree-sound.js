// Short synthesized cues keep timing independent of downloaded audio.
let ctx,noise;
export function unlockSound(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 try{
  if(!ctx){
   ctx=new Audio();
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.15),ctx.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
function note(source,filter,amp,length){
 const t=ctx.currentTime,gain=ctx.createGain();
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.005);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 source.connect(filter||gain);if(filter)filter.connect(gain);gain.connect(ctx.destination);
 source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();};
 source.start(t);source.stop(t+length);
}
function brush(from,to,amp,length){
 const source=ctx.createBufferSource(),band=ctx.createBiquadFilter();source.buffer=noise;
 band.type='bandpass';band.Q.value=.8;
 band.frequency.setValueAtTime(from,ctx.currentTime);band.frequency.exponentialRampToValueAtTime(to,ctx.currentTime+length);
 note(source,band,amp,length);
}
function tone(from,to,amp,length,type){
 const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(from,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(to,ctx.currentTime+length);
 note(o,null,amp,length);
}
export function combatSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='swing'){brush(2100,560,.19,.105);return;}
 if(kind==='grass'){brush(4000,1300,.19,.08);return;}
 if(kind==='coin'){tone(940,1420,.09,.105,'sine');return;}
 if(kind==='armor'){tone(1190,690,.105,.12,'triangle');brush(4500,2000,.22,.06);return;}
 if(kind==='thorn'){brush(2600,620,.32,.095);tone(240,105,.13,.065,'triangle');return;}
 brush(3000,400,.32,.095);tone(155,48,.25,.13,'triangle');
 if(kind==='boss'||kind==='relic')tone(870,320,.12,.15,'sine');
}
