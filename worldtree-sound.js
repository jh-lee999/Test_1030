import {scoreFrame} from './worldtree-score.js?v=warden138';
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
   let seed=7831;
   for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;
   }
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
function note(source,filter,amp,length,delay=0){
 const t=ctx.currentTime+delay,gain=ctx.createGain();
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.005);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 source.connect(filter||gain);if(filter)filter.connect(gain);gain.connect(ctx.destination);
 source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();};
 source.start(t);source.stop(t+length);
}
function brush(from,to,amp,length,delay=0){
 const source=ctx.createBufferSource(),band=ctx.createBiquadFilter();source.buffer=noise;
 band.type='bandpass';band.Q.value=.8;
 const start=ctx.currentTime+delay;
 band.frequency.setValueAtTime(from,start);band.frequency.exponentialRampToValueAtTime(to,start+length);
 note(source,band,amp,length,delay);
}
function tone(from,to,amp,length,type,delay=0){
 const t=ctx.currentTime+delay,o=ctx.createOscillator();
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);
 note(o,null,amp,length,delay);
}
// Short attacks leave a quiet recovery beat. Use one cue per committed blow.
export function foeSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind===0){tone(140,65,.14,.11,'triangle');tone(720,395,.065,.075,'sine',.012);}
 else if(kind===1){tone(1160,300,.065,.13,'triangle');tone(1600,850,.032,.085,'sine',.024);}
 else if(kind===2){tone(350,195,.10,.13,'sine');tone(935,855,.048,.18,'sine',.025);brush(1500,430,.12,.065);}
 else if(kind===3){brush(1150,360,.14,.14);tone(127,62,.08,.105,'sine');}
 else if(kind===4){brush(3300,660,.20,.12);tone(185,91,.10,.10,'triangle',.018);}
 else if(kind===5){tone(420,630,.065,.09,'triangle');tone(625,780,.035,.11,'sine',.045);}
 else if(kind==='uros'){brush(920,230,.28,.14);tone(115,42,.18,.14,'triangle');}
 else{
  const notes=[680,305,123,465,175,730],pitch=notes[kind-6];
  if(pitch)tone(pitch,pitch*.53,.067,.085,kind===7||kind===10?'triangle':'sine');
 }
}
export function combatSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='drawSword'){brush(950,1650,.055,.055);tone(165,185,.018,.06,'triangle');return;}
 if(kind==='recover'){tone(720,460,.028,.045,'triangle');brush(2300,1400,.035,.035);return;}
 if(kind==='vault'){brush(1800,3200,.075,.09);tone(280,520,.035,.075,'sine');return;}
 if(kind==='finish'){
  brush(2400,260,.3,.14);tone(160,48,.20,.12,'triangle');
  tone(620,930,.065,.17,'sine',.055);return;
 }
 if(kind==='shield'){tone(1040,520,.09,.16,'triangle');brush(3700,920,.19,.10);return;}
 if(kind==='hurt'){brush(1350,440,.15,.08);tone(235,86,.10,.12,'triangle');return;}
 if(kind==='heal'||kind==='chest'){
  const third=kind==='heal'?660:785;
  tone(523,530,.055,.13,'sine');tone(third,third*1.01,.055,.15,'triangle',.075);tone(1046,1046,.042,.22,'sine',.15);return;
 }
 if(kind==='relic'){
  brush(3400,420,.26,.12);tone(180,49,.17,.21,'triangle');
  tone(988,784,.07,.22,'sine',.045);tone(1397,1175,.05,.28,'sine',.11);return;
 }
 if(kind==='swing'){brush(2100,560,.19,.105);return;}
 if(kind==='defeat'){
  brush(1900,360,.25,.15);tone(145,65,.16,.10,'triangle');
  tone(610,840,.055,.13,'sine',.045);return;
 }
 if(kind==='grass'){brush(4000,1300,.19,.08);return;}
 if(kind==='foliage'){brush(2600,900,.10,.035);return;}
 if(kind==='coin'){tone(940,1420,.09,.105,'sine');return;}
 if(kind==='armor'){tone(1190,690,.105,.12,'triangle');brush(4500,2000,.22,.06);return;}
 if(kind==='thorn'){brush(2600,620,.32,.095);tone(240,105,.13,.065,'triangle');return;}
 brush(3000,400,.32,.095);tone(155,48,.25,.13,'triangle');
 if(kind==='boss')tone(870,320,.12,.15,'sine');
}

let lastTool=-1;
export function toolSound(kind,connected){
 if(!ctx||ctx.state!=='running'||ctx.currentTime-lastTool<.12)return;
 lastTool=ctx.currentTime;
 const gain=connected?1:.58;
 if(kind===1){tone(510,170,.09*gain,.065,'triangle');}
 if(kind===2){brush(1500,3100,.11*gain,.10);if(connected)tone(810,560,.07,.11,'triangle',.09);}
 if(kind===3){brush(1300,310,.16*gain,.10);tone(124,59,.11*gain,.10,'triangle');}
 if(kind===4){brush(920,2200,.10*gain,.11);tone(830,1120,.045*gain,.11,'sine',.05);}
 if(kind===5){brush(650,2100,.20*gain,.14);}
 if(kind===6){tone(784,779,.075*gain,.35,'sine');tone(1568,1550,.032*gain,.27,'sine',.028);}
}

export function slingSound(surface){
 if(!ctx||ctx.state!=='running')return;
 if(surface==='ready'){
  tone(810,1040,.028,.065,'sine');
 }else if(surface==='rebound'){
  brush(1320,360,.11,.075);tone(242,96,.1,.12,'triangle');tone(920,1140,.055,.08,'sine',.02);
 }else if(surface==='release'){
  brush(2300,950,.08,.042);tone(560,165,.080,.07,'triangle');tone(1030,450,.029,.05,'sine',.009);
 }else if(surface==='metal'){
  brush(4200,1800,.09,.035);tone(1150,890,.064,.12,'triangle');tone(1675,1460,.030,.16,'sine',.012);
 }else if(surface==='cloth'){
  brush(1350,290,.12,.075);tone(228,100,.045,.083,'triangle');
 }else if(surface==='water'){
  brush(2200,650,.13,.085);tone(380,710,.050,.052,'sine');tone(680,970,.027,.055,'sine',.055);
 }else if(surface==='wood'){
  brush(1500,550,.13,.050);tone(305,127,.095,.085,'triangle');
 }else if(surface==='stone'){
  brush(2400,850,.11,.052);tone(519,270,.062,.063,'triangle');tone(760,520,.027,.051,'sine',.028);
 }else if(surface==='foe'){
  brush(1950,620,.15,.065);tone(235,82,.13,.112,'triangle');tone(720,420,.037,.075,'sine',.014);
 }else if(surface==='fork'){
  brush(2050,1200,.10,.045);tone(950,560,.048,.11,'triangle');
 }else if(surface==='skewer'){
  brush(920,2500,.14,.11);tone(195,96,.065,.075,'triangle',.08);
 }else if(surface==='earth')brush(980,360,.055,.052);
}

export function ropeSound(action){
 if(!ctx||ctx.state!=='running')return;
 if(action==='knot'){brush(1700,540,.12,.09);tone(240,165,.12,.12,'triangle');tone(680,790,.055,.19,'sine',.05);}
 else if(action==='chime'){tone(1100,1085,.09,.39,'sine');tone(1650,1635,.025,.44,'sine');}
 else{brush(1600,660,.13,.115);if(action==='catch')tone(750,520,.065,.12,'triangle',.065);}
}

export function clothSound(action,index=0){
 if(!ctx||ctx.state!=='running')return;
 if(action==='stitch'||action==='hem'){
  const pitch=[440,523,659][index]||784;brush(1900,700,.075,.09);
  tone(pitch,pitch*.99,.058,.21,'sine');if(action==='hem')tone(880,880,.045,.32,'sine',.085);
 }else if(action==='turnLine'){brush(1150,620,.07,.13);tone(242,310,.038,.11,'triangle');}
 else if(action==='clothStop'){tone(210,113,.063,.10,'triangle');brush(750,330,.08,.095);}
 else if(action==='watchWarn'){tone(355,460,.045,.13,'sine');}
 else if(action==='spotted'){tone(370,246,.07,.22,'triangle');brush(970,270,.15,.2);}
 else if(action==='unbar'){brush(950,360,.16,.14);tone(250,117,.1,.14,'triangle',.035);}
 else if(action==='snag'){tone(170,115,.075,.09,'triangle');}
 else{brush(2300,880,.095,.16);if(action==='threadTake')tone(540,490,.032,.085,'sine',.035);}
}
export function glassSound(action){
 if(!ctx||ctx.state!=='running')return;
 if(action==='glassRoll'){brush(760,335,.04,.29);tone(229,197,.055,.29,'triangle');return;}
 if(action==='glassSeat'){tone(283,242,.045,.08,'triangle');tone(636,620,.030,.09,'sine',.035);return;}
 if(action==='splitGlass'){tone(698,694,.034,.14,'sine');tone(880,888,.032,.17,'sine',.04);return;}
 if(action==='leafGlow'){tone(784,790,.046,.28,'sine');tone(988,987,.030,.22,'sine',.08);return;}
 if(action==='sunReady'){tone(740,765,.033,.15,'sine');return;}
 if(action==='litWindow'){for(const [i,p] of [523,659,784,1046].entries())tone(p,p*.995,.044,.28,'sine',i*.065);return;}
 if(action==='quietCrown'){tone(440,438,.044,.36,'sine');tone(660,660,.032,.4,'sine',.09);return;}
 if(action==='returnLight'){tone(900,1175,.068,.12,'triangle');tone(1568,1580,.036,.19,'sine',.06);return;}
 tone(660,680,.034,.11,'sine');
}

export function rootSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='urosRoot'){brush(410,240,.10,.4);tone(82,115,.08,.37,'triangle');}
 else if(kind==='urosSign'){tone(405,480,.05,.12,'sine');tone(510,420,.042,.19,'sine',.13);}
 else if(kind==='coolArch'){brush(1600,720,.095,.28);tone(405,392,.04,.29,'sine',.12);}
 else if(kind==='urosDown'){
  brush(650,190,.16,.52);
  for(const [i,p] of [294,440,587,740].entries())tone(p,p*.995,.048,.49,'sine',i*.13);
 }
}

export function attuneSound(id){
 if(!ctx||ctx.state!=='running')return;
 const pitches={staff:482,bow:584,sword:329,rope:392,shroud:523,crown:659};
 const pitch=pitches[id];if(!pitch)return;
 if(id==='rope'||id==='shroud')brush(id==='rope'?1300:2200,720,.071,.14);
 tone(pitch,pitch*.986,.046,.22,id==='sword'?'triangle':'sine');
 tone(pitch*1.49,pitch*1.5,.041,.31,'sine',.19);
 if(id!=='staff')tone(pitch*2,pitch*2.005,.038,.39,'sine',.52);
 if(id==='crown')tone(pitches.staff*2,pitches.staff*2,.033,.43,'sine',1.21);
}

export function mineSound(event){
 if(!ctx||ctx.state!=='running')return;
 if(event==='boards'){
  brush(2100,330,.11,.09);tone(205,68,.11,.105,'triangle');
  tone(410,155,.045,.06,'triangle',.055);tone(258,137,.032,.08,'triangle',.13);return;
 }
 if(event==='contact'||event==='bridgeJoin'){
  tone(392,385,.055,.14,'sine');tone(590,584,.04,.21,'sine',.10);
  if(event==='bridgeJoin'){brush(905,390,.067,.23);tone(204,97,.07,.12,'triangle',.36);tone(784,780,.033,.25,'sine',.46);}
  return;
 }
 if(event==='rail'){tone(250,180,.025,.038,'triangle');tone(480,330,.022,.035,'sine',.07);return;}
 if(event==='switch'){tone(435,195,.065,.053,'triangle');tone(680,470,.04,.07,'sine',.05);return;}
 if(event==='roll'){brush(1350,450,.064,.13);tone(220,130,.06,.13,'triangle');return;}
 if(event==='dock'){
  tone(195,113,.06,.12,'triangle');
  tone(160,66,.078,.11,'triangle',.50);tone(470,303,.043,.19,'sine',.52);
  tone(245,122,.046,.11,'triangle',.90);return;
 }
 if(event==='oreFall'){
  for(const [i,p] of [170,285,205,315].entries())tone(p,p*.6,.053,.09,'triangle',i*.073);
  brush(1700,340,.09,.14);return;
 }
 if(event==='oreSpill'){tone(135,64,.08,.12,'triangle');brush(2700,420,.08,.14);return;}
 if(event==='weigh'){
  tone(185,82,.075,.13,'triangle');tone(659,655,.045,.24,'sine',.17);tone(880,876,.04,.32,'sine',.28);return;
 }
 tone(230,91,.075,.095,'triangle');tone(770,590,.042,.13,'sine',.04);
}

export function keepsakeSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='bow'){
  tone(572,642,.030,.32,'sine');
  tone(740,174,.07,.11,'triangle',.47);tone(313,197,.035,.09,'sine',.83);
 }else if(kind==='cups'){
  tone(946,929,.032,.25,'sine');tone(1180,1157,.026,.29,'sine',.16);
 }else if(kind==='needles'){
  for(const delay of [0,.09,.16])tone(395,280,.032,.041,'triangle',delay);
 }
}

export function stoneSound(action){
 if(!ctx||ctx.state!=='running')return;
 if(action==='push'||action==='seat'){
  brush(980,410,.10,.14);tone(138,84,.065,.17,'triangle');
  if(action==='seat'){tone(512,288,.065,.12,'triangle',.18);brush(1580,690,.065,.27,.23);}
 }
 else{tone(150,70,.085,.12,'triangle');brush(1450,570,.08,.11);tone(480,405,.038,.18,'sine',.065);}
}

export function patrolSound(phase){
 if(!ctx||ctx.state!=='running')return;
 if(phase==='seek'){tone(325,420,.055,.10,'sine');tone(385,460,.043,.09,'sine',.13);}
 else if(phase==='lock'){tone(760,760,.045,.074,'triangle');tone(905,905,.035,.10,'sine',.085);}
 else if(phase==='pulse'){tone(365,145,.062,.09,'triangle');brush(1200,470,.065,.07);}
 else if(phase==='earth'){brush(1150,280,.055,.09);tone(160,95,.036,.08,'triangle');}
 else if(phase==='brace'){tone(205,178,.05,.09,'triangle');brush(860,560,.04,.06);}
 else if(phase==='block'){tone(665,390,.07,.12,'triangle');tone(935,620,.04,.07,'sine',.018);}
}

export function phialSound(arrival=false){
 if(!ctx||ctx.state!=='running')return;
 tone(1110,1065,.040,.12,'sine');tone(1480,1420,.030,.14,'sine',.065);
 if(arrival){tone(1760,1690,.035,.19,'sine',.18);brush(1050,450,.16,.06);}
}

export function passSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='cragRoll'){brush(650,140,.62,.09);tone(120,82,.22,.10,'triangle');return;}
 if(kind==='axeWall'||kind==='splitScree'||kind==='cragCrash'){brush(1100,260,.21,.16);tone(155,74,.10,.14,'triangle');return;}
 if(kind==='readyAxe'){brush(960,480,.10,.08);tone(220,150,.06,.14,'triangle',.07);return;}
 const notes={raiseBead:[430,590],looseBead:[690,820],bindBead:[640,730],stealBead:[780,1030],cutBead:[650,360]};
 const p=notes[kind];if(p){tone(p[0],p[1],.045,.14,'sine');tone(p[1],p[1]*.99,.022,.13,'triangle',.075);}
}

export function thornSound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='forkRaise'){tone(140,245,.077,.30,'triangle');tone(515,635,.031,.28,'sine',.06);}
 else if(kind==='forkHurl'){brush(820,2450,.16,.16);tone(407,176,.046,.18,'triangle');}
 else if(kind==='forkLands'){brush(1250,260,.19,.17);tone(125,58,.13,.13,'triangle');tone(741,695,.044,.21,'sine',.025);}
 else{brush(770,1770,.11,.12);tone(340,530,.035,.11,'sine');}
}

export function musicFrame(key,duck=false){scoreFrame(ctx,key,duck);}
export function binderySound(kind){
 if(!ctx||ctx.state!=='running')return;
 if(kind==='bookTap'){brush(1400,290,.075,.055);tone(184,102,.055,.09,'triangle');return;}
 if(kind==='pressTap'){tone(864,743,.06,.13,'sine');tone(1320,1180,.024,.085,'sine');return;}
 if(kind==='shelfBell'||kind==='shelfMoor'){
  tone(kind==='shelfBell'?675:312,kind==='shelfBell'?650:240,.10,.23,'sine');tone(960,895,.043,.29,'sine',.02);return;
 }
 if(kind==='pressFall'){brush(690,145,.105,.08);tone(146,60,.15,.17,'triangle');return;}
 if(kind==='bookShut'||kind==='cutBinding'){
  brush(1800,420,.085,.08);for(const [i,n] of (kind==='bookShut'?[311,392,466,622]:[349,466]).entries())tone(n,n,.066,.30,'sine',i*.085);return;
 }
 if(kind==='pageFan'||kind==='unspool'||kind==='shelfUnroll'){brush(1350,410,.067,.15);tone(290,220,.058,.19,'triangle');return;}
 if(kind==='bookSnag'||kind==='runoff'){tone(498,392,.07,.14,'triangle');tone(590,570,.055,.18,'sine',.065);}
}
