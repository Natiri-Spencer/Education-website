((global)=>{
 'use strict';
 const items={object:'Distant object',mirror:'Concave mirror',screen:'White screen',rule:'Metre rule'};
 const objects={tree:{name:'Tree',distance:3000},building:{name:'Building',distance:6000},sign:{name:'School sign',distance:10000}};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function create(){return {version:1,placed:[],mirror:100,screen:65,rule:95,height:0,aim:0,object:'tree',revision:0,lastRecorded:-1,prediction:'',observation:'',readings:{pole:'',screen:'',estimate:'',reason:''}};}
 function move(state,id,value){
  const ranges={mirror:[55,112],screen:[5,112],rule:[55,118],height:[-20,20],aim:[-1.5,1.5]};
  if(!ranges[id]||!Number.isFinite(value))return false;
  const next=Math.round(clamp(value,...ranges[id])*10)/10;
  if(state[id]===next)return false;state[id]=next;state.revision++;return true;
 }
 function optics(state){
  // Paraxial concave-mirror equation, with all distances in centimetres.
  const focal=20,u=objects[state.object]?.distance||3000;
  const image=u*focal/(u-focal),distance=state.mirror-state.screen;
  const imageHeight=Math.tan(2*state.aim*Math.PI/180)*image*10;
  const error=Math.abs(distance-image),offset=imageHeight-state.height;
  const complete=Object.keys(items).every(id=>state.placed.includes(id));
  const inFront=distance>0,visible=['object','mirror','screen'].every(id=>state.placed.includes(id))&&inFront&&Math.abs(offset)<16;
  const sharp=visible&&error<=.4&&Math.abs(offset)<=1.5;
  const poleReading=state.rule-state.mirror,screenReading=state.rule-state.screen;
  const onScale=poleReading>=-.001&&screenReading>=0&&poleReading<=100&&screenReading<=100;
  return {complete,inFront,visible,sharp,image,distance,offset,error,poleReading,screenReading,onScale,blur:Math.min(20,error*4),canRecord:complete&&sharp&&onScale};
 }
 function check(state){
  const o=optics(state),r=state.readings;
  if(!o.complete)return {error:'Bring all four apparatus from the shelf before recording.'};
  if(!o.inFront)return {error:'Place the screen in front of the reflecting face of the mirror.'};
  if(!o.sharp)return {error:'Adjust the screen until the image is sharp and centred before taking a reading.'};
  if(!o.onScale)return {error:'Slide the metre rule so both the mirror pole and screen lie within its scale.'};
  if(state.lastRecorded===state.revision)return {error:'For another trial, move the screen away and refocus it, or choose another distant object.'};
  if(!state.observation.trim())return {error:'Write your observation of the image before recording.'};
  const values=['pole','screen','estimate'].map(id=>r[id]===''?NaN:Number(r[id]));
  if(values.some(v=>!Number.isFinite(v)||v<0))return {error:'Enter all three readings as non-negative numbers in centimetres.'};
  const [pole,screen,estimate]=values;
  if(Math.abs(pole-o.poleReading)>.25||Math.abs(screen-o.screenReading)>.25)return {error:'Read the mirror-pole and screen markers on the metre rule again. Use the magnified scales if needed.'};
  if(Math.abs(estimate-Math.abs(screen-pole))>.15)return {error:'Estimate the focal length by subtracting the smaller rule reading from the larger one.'};
  if(!r.reason)return {error:'Choose why a distant object is used.'};
  return {values,reasonCorrect:r.reason==='parallel',feedback:r.reason==='parallel'?'Practice check: readings consistent. A distant object sends approximately parallel rays, so the sharp image is near the focus.':'Practice check: readings consistent. Review your explanation: rays from a distant object are approximately parallel.'};
 }
 function restore(raw){
  const s=create();if(!raw||typeof raw!=='object')return s;
  s.placed=Object.keys(items).filter(id=>Array.isArray(raw.placed)&&raw.placed.includes(id));
  for(const id of ['mirror','screen','rule','height','aim'])if(Number.isFinite(raw[id]))move(s,id,raw[id]);
  if(objects[raw.object])s.object=raw.object;
  s.revision=Number.isSafeInteger(raw.revision)&&raw.revision>=0?raw.revision:0;
  s.lastRecorded=Number.isSafeInteger(raw.lastRecorded)?Math.min(s.revision,raw.lastRecorded):-1;
  for(const id of ['prediction','observation'])if(typeof raw[id]==='string')s[id]=raw[id].slice(0,1200);
  for(const id of Object.keys(s.readings))if(typeof raw.readings?.[id]==='string')s.readings[id]=raw.readings[id].slice(0,100);
  return s;
 }
 function mean(records){const values=records.slice(-3).map(r=>r.estimate).filter(Number.isFinite);return values.length===3?values.reduce((a,b)=>a+b,0)/3:null;}
 const api={items,objects,create,move,optics,check,restore,mean};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.CurvedMirrors=api;
})(typeof window==='undefined'?globalThis:window);
