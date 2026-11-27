((root)=>{
 'use strict';
 const modes={transverse:'Transverse waves',longitudinal:'Longitudinal waves'},length=780,speed=180;
 const choices={motion:{perpendicular:'At right angles to wave travel',parallel:'Parallel to wave travel',travels:'Travels along the spring with the wave'},features:{crests:'Crests and troughs',compressions:'Compressions and rarefactions',none:'Neither pair'},transfer:{energy:'Energy; coils vibrate about their rest positions',matter:'The coils themselves travel from end to end',neither:'Neither energy nor motion'}};
 const response=()=>({observation:'',motion:'',features:'',transfer:''});
 function create(){return {version:1,mode:'transverse',placed:[],marker:390,amplitude:25,frequency:.6,rate:1,labels:true,paused:false,time:0,history:[{t:0,d:0}],drive:'off',pulseStart:0,manual:0,seen:{transverse:false,longitudinal:false},responses:{transverse:response(),longitudinal:response()}};}
 function resetWave(s){s.time=0;s.history=[{t:0,d:0}];s.drive='off';s.manual=0;}
 function choose(s,mode){if(!modes[mode])return;resetWave(s);s.mode=mode;}
 function start(s,pulse=false){if(!s.placed.includes('spring'))return false;s.drive=pulse?'pulse':'continuous';s.pulseStart=s.time;return true;}
 function sample(s,x,t=s.time){
  const target=t-Math.max(0,Math.min(length,x))/speed,h=s.history;if(target<0||!h.length||target<h[0].t)return 0;
  if(target>=h[h.length-1].t)return h[h.length-1].d;
  let lo=0,hi=h.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(h[mid].t<=target)lo=mid;else hi=mid;}
  const a=h[lo],b=h[hi];return a.d+(b.d-a.d)*(target-a.t)/(b.t-a.t);
 }
 function advance(s,dt){
  if(!s.placed.includes('spring')||!Number.isFinite(dt)||dt<=0)return;
  let remaining=Math.min(dt,10);while(remaining>1e-7){const step=Math.min(remaining,1/60);remaining-=step;s.time+=step;
   const age=s.time-s.pulseStart;let target=s.drive==='manual'?s.manual:s.drive==='continuous'||s.drive==='pulse'?s.amplitude*Math.sin(2*Math.PI*s.frequency*age):0;
   if(s.drive==='pulse'&&age>=1/s.frequency){s.drive='off';target=0;}
   const previous=s.history[s.history.length-1].d,limit=.85*speed*step;
   const d=previous+Math.max(-limit,Math.min(limit,target-previous));s.history.push({t:s.time,d});
   // A bound on hand speed keeps neighbouring material points in order.
   const cut=s.time-length/speed-1;while(s.history.length>2&&s.history[1].t<cut)s.history.shift();
   if(s.placed.includes('marker')&&Math.abs(sample(s,length/2))>2)s.seen[s.mode]=true;
  }
 }
 function point(s,x){const d=sample(s,x);return {x:x+(s.mode==='longitudinal'?d:0),y:s.mode==='transverse'?-d:0,d};}
 function features(s){
  const list=[],dx=4;for(let x=40;x<length-40;x+=dx){const a=sample(s,x-dx),b=sample(s,x),c=sample(s,x+dx);
   if(s.mode==='transverse'){
    if(b>5&&b>=a&&b>c)list.push({type:'crest',x,d:b});
    if(b<-5&&b<=a&&b<c)list.push({type:'trough',x,d:b});
   }else{
    const gap=z=>1+(sample(s,z+dx)-sample(s,z-dx))/(2*dx),ga=gap(x-dx),gb=gap(x),gc=gap(x+dx);
    if(gb<.85&&gb<=ga&&gb<gc)list.push({type:'compression',x,d:b,gap:gb});
    if(gb>1.15&&gb>=ga&&gb>gc)list.push({type:'rarefaction',x,d:b,gap:gb});
   }
  }
  // One clear label for each feature, away from the driving handle.
  const types=s.mode==='transverse'?['crest','trough']:['compression','rarefaction'];
  return types.map(type=>list.filter(v=>v.type===type).sort((a,b)=>b.x-a.x)[0]).filter(Boolean);
 }
 function check(s){
  if(!s.placed.includes('spring')||!s.placed.includes('marker'))return {error:'Place the slinky spring and the coloured coil marker on the bench first.'};
  if(!s.seen[s.mode])return {error:'Generate a wave and let it reach the middle of the spring. Watch the coloured coil before recording.'};
  const r=s.responses[s.mode];if(!r.observation.trim())return {error:'Write your own observation of the coils and the travelling wave.'};
  if(Object.keys(choices).some(id=>!choices[id][r[id]]))return {error:'Select an answer for all three questions.'};
  const expected={motion:s.mode==='transverse'?'perpendicular':'parallel',features:s.mode==='transverse'?'crests':'compressions',transfer:'energy'},score=Object.keys(expected).filter(id=>r[id]===expected[id]).length;
  return {score,feedback:'Practice check '+score+'/3. '+Object.entries(expected).map(([id,value])=>choices[id][value]).join(' · ')+'.'};
 }
 function restore(raw){const s=create();if(!raw||typeof raw!=='object')return s;
  if(modes[raw.mode])s.mode=raw.mode;s.placed=['spring','marker'].filter(id=>Array.isArray(raw.placed)&&raw.placed.includes(id));if(!s.placed.includes('spring'))s.placed=[];
  const clamp=(v,a,b,f)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):f;
  s.marker=clamp(raw.marker,60,length-60,390);s.amplitude=clamp(raw.amplitude,10,30,25);s.frequency=clamp(raw.frequency,.3,.8,.6);s.rate=[.5,1].includes(raw.rate)?raw.rate:1;s.labels=raw.labels!==false;s.paused=true;
  for(const mode of Object.keys(modes)){s.seen[mode]=raw.seen?.[mode]===true;for(const id of Object.keys(response()))if(typeof raw.responses?.[mode]?.[id]==='string')s.responses[mode][id]=raw.responses[mode][id].slice(0,id==='observation'?1200:100);}
  return s;
 }
 function draft(s){return {version:1,mode:s.mode,placed:s.placed,marker:s.marker,amplitude:s.amplitude,frequency:s.frequency,rate:s.rate,labels:s.labels,seen:s.seen,responses:s.responses};}
 const api={modes,length,speed,choices,response,create,resetWave,choose,start,sample,advance,point,features,check,restore,draft};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SlinkyWaves=api;
})(typeof window==='undefined'?globalThis:window);
