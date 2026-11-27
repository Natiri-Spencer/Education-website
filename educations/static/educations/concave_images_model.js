((global)=>{
 'use strict';
 function makeModel(convex=false){
 const items={mirror:convex?'Convex mirror':'Concave mirror',screen:'White screen',slit:'Object slit',candle:'Candle'};
 const cases=[{id:'infinity',label:'At infinity'},{id:'beyond',label:'Object beyond C'},{id:'atC',label:'Object at C'},{id:'between',label:'Object between C and F'},{id:'atF',label:'Object at F'},{id:'inside',label:'Object between F and P'}];
 if(convex){for(const c of cases){if(c.id!=='infinity')c.label=({beyond:'Object beyond 40 cm',atC:'Object at 40 cm',between:'Object between 20 and 40 cm',atF:'Object at 20 cm',inside:'Object between P and 20 cm'})[c.id];}}
 const choices={location:{F:'At F',between:'Between C and F',C:'At C',beyond:'Beyond C',infinity:'At infinity — no finite screen position',behind:'Behind the mirror'},nature:{real:'Real',virtual:'Virtual',none:'No finite image'},orientation:{inverted:'Inverted',upright:'Upright',none:'No finite image to observe'},size:{point:'Highly diminished / point-like',smaller:'Diminished',same:'Same size',larger:'Enlarged',none:'No finite image size'}};
 if(convex)choices.location={F:'At F, behind the mirror',betweenPF:'Between P and F, behind the mirror',C:'At C, behind the mirror',front:'In front of the mirror',infinity:'At infinity'};
 function response(){return {observation:'',location:'',nature:'',orientation:'',size:''};}
 function create(){return {version:1,placed:[],pole:100,slit:40,candle:32,screen:55,lit:false,linked:true,infinity:false,case:'beyond',rays:false,view:'screen',responses:{},scans:{},looked:{}};}
 function category(u,infinity){return infinity?'infinity':Math.abs(u-40)<.01?'atC':Math.abs(u-20)<.01?'atF':u>40?'beyond':u>20?'between':'inside';}
 function optics(s){
  const u=s.pole-s.slit,actual=category(u,s.infinity),atF=actual==='atF';
  const f=convex?-20:20,v=s.infinity?f:!convex&&atF?null:f*u/(u-f),m=s.infinity?0:v===null?null:-v/u;
  const complete=Object.keys(items).every(id=>s.placed.includes(id));
  const aligned=s.infinity||s.candle<s.slit&&s.slit-s.candle>=3&&s.slit-s.candle<=20;
  const illuminated=s.placed.includes('mirror')&&s.placed.includes('slit')&&s.placed.includes('candle')&&s.lit&&aligned;
  const real=v!==null&&v>0,virtual=v!==null&&v<0,screenDistance=s.pole-s.screen,error=real?Math.abs(screenDistance-v):Infinity;
  const focused=illuminated&&s.placed.includes('screen')&&real&&screenDistance>0&&error<=.5;
  let expected={location:'F',nature:'real',orientation:'inverted',size:'point'};
  if(actual==='beyond')expected={location:'between',nature:'real',orientation:'inverted',size:'smaller'};
  if(actual==='atC')expected={location:'C',nature:'real',orientation:'inverted',size:'same'};
  if(actual==='between')expected={location:'beyond',nature:'real',orientation:'inverted',size:'larger'};
  if(actual==='atF')expected={location:'infinity',nature:'none',orientation:'none',size:'none'};
  if(actual==='inside')expected={location:'behind',nature:'virtual',orientation:'upright',size:'larger'};
  if(convex)expected={location:s.infinity?'F':'betweenPF',nature:'virtual',orientation:'upright',size:s.infinity?'point':'smaller'};
  return {u,v,m,actual,complete,aligned,illuminated,real,virtual,focused,error,blur:real?Math.min(18,error*2):0,screenDistance,expected};
 }
 function choose(s,id){if(!cases.some(c=>c.id===id))return;s.case=id;s.infinity=id==='infinity';s.view='screen';s.scans[id]??={min:s.screen,max:s.screen};s.responses[id]??=response();}
 function move(s,id,value){
  if(!Number.isFinite(value))return;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  if(id==='mirror')id='pole';
  if(id==='slit'){
   value=clamp(value,5,s.pole-1);let u=s.pole-value;
   if(Math.abs(u-20)<=.4)value=s.pole-20;if(Math.abs(u-40)<=.4)value=s.pole-40;
   const delta=value-s.slit;s.slit=Math.round(value*10)/10;s.infinity=false;
   if(s.linked&&s.placed.includes('candle'))s.candle=Math.round(clamp(s.candle+delta,3,s.pole-2)*10)/10;
  }else if(id==='pole'){s.pole=Math.round(clamp(value,Math.max(75,s.slit+1,s.candle+2),110)*10)/10;}
  else if(id==='candle'){s.candle=Math.round(clamp(value,3,s.pole-2)*10)/10;}
  else if(id==='screen'){
   s.screen=Math.round(clamp(value,5,135)*10)/10;
   if(s.lit&&s.placed.includes('screen')){const scan=s.scans[s.case]??={min:s.screen,max:s.screen};scan.min=Math.min(scan.min,s.screen);scan.max=Math.max(scan.max,s.screen);}
  }
  s.view='screen';
 }
 function check(s){
  const o=optics(s),r=s.responses[s.case]||response();
  if(!o.complete)return {error:'Collect the mirror, white screen, object slit and candle first.'};
  if(!s.lit)return {error:'Light the candle to illuminate the object slit.'};
  if(!o.aligned)return {error:'Put the candle behind the slit, on the side away from the mirror, so its light passes through the opening.'};
  if(o.actual!==s.case)return {error:'Move the object slit into the object-position case you selected. '+(convex?'Use the 20 cm and 40 cm guides in front of P; F and C are behind this mirror.':'C is twice as far from P as F.')};
  if(o.real&&!o.focused)return {error:'Move the screen until a sharp image forms before recording this case.'};
  if(!o.real){const scan=s.scans[s.case];if(!scan||scan.max-scan.min<15)return {error:'Explore at least two screen positions 15 cm apart before concluding that no sharp screen image forms.'};}
  if(o.virtual&&!s.looked[s.case])return {error:'Select Look into mirror to observe the apparent image. It cannot be projected on a screen.'};
  if(!r.observation.trim())return {error:'Write your own observation of the image or the result of your screen search.'};
  if(Object.keys(choices).some(id=>!choices[id][r[id]]))return {error:'Select an answer for location, nature, orientation and size.'};
  const score=Object.keys(choices).filter(id=>r[id]===o.expected[id]).length;
  const correction=Object.entries(o.expected).map(([id,value])=>choices[id][value]).join(' · ');
  const note=convex?(s.infinity?' This ideal distant-source limit gives a point-like virtual image at F behind the mirror.':' The image is virtual, upright and diminished for every finite object position in front of a convex mirror.'):o.actual==='atF'?' Reflected rays are parallel at F. The textbook image-at-infinity description is a limit; no finite image can be focused on the screen.':o.actual==='infinity'?' This is the ideal distant-source limit; its image is point-like, with inversion understood as a limiting property.':'';
  return {score,expected:o.expected,feedback:'Practice check '+score+'/4. '+correction+'.'+note};
 }
 function restore(raw){
  const s=create();if(!raw||typeof raw!=='object')return s;
  s.placed=Object.keys(items).filter(id=>Array.isArray(raw.placed)&&raw.placed.includes(id));
  for(const id of ['pole','slit','candle','screen'])if(Number.isFinite(raw[id]))s[id]=raw[id];
  s.pole=Math.max(75,Math.min(110,s.pole));s.slit=Math.max(5,Math.min(s.pole-1,s.slit));s.candle=Math.max(3,Math.min(s.pole-2,s.candle));s.screen=Math.max(5,Math.min(135,s.screen));
  s.lit=raw.lit===true;s.linked=raw.linked!==false;s.rays=raw.rays===true;
  if(cases.some(c=>c.id===raw.case))s.case=raw.case;s.infinity=raw.infinity===true;
  for(const c of cases){const input=raw.responses?.[c.id];if(input&&typeof input==='object'){s.responses[c.id]=response();for(const id of Object.keys(response()))if(typeof input[id]==='string')s.responses[c.id][id]=input[id].slice(0,id==='observation'?1200:100);}
   const scan=raw.scans?.[c.id];if(scan&&Number.isFinite(scan.min)&&Number.isFinite(scan.max)&&scan.min>=5&&scan.max<=135&&scan.min<=scan.max)s.scans[c.id]={min:scan.min,max:scan.max};s.looked[c.id]=raw.looked?.[c.id]===true;}
  s.responses[s.case]??=response();s.scans[s.case]??={min:s.screen,max:s.screen};return s;
 }
 const api={convex,items,cases,choices,response,create,optics,choose,move,check,restore};
 return api;
 }
 const concave=makeModel(),convex=makeModel(true);
 if(typeof module!=='undefined'&&module.exports)module.exports={...concave,convexModel:convex};else{global.ConcaveImages=concave;global.ConvexImages=convex;}
})(typeof window==='undefined'?globalThis:window);
