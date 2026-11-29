((root)=>{
 'use strict';
 const items={stand:'Stand',clamp:'Clamp',tube1:'Dry test tube 1 · heating',salt:'Blue hydrated copper(II) sulphate · 5 g',beaker:'Beaker · 250 mL',water:'Water · reusable bottle',tube2:'Dry test tube 2 · receiver',delivery:'Right-angled delivery tube with bung',burner:'Bunsen burner'};
 const targets={stand:{x:165,y:410,label:'Stand position'},clamp:{x:420,y:274,label:'Clamp near the tube mouth'},tube1:{x:330,y:250,label:'Heating test tube'},charge:{x:250,y:240,label:'Solid / water into test tube 1'},bath:{x:712,y:445,label:'250 mL beaker / water bath'},receiver:{x:712,y:395,label:'Receiving test tube'},delivery:{x:530,y:276,label:'Delivery connection'},burner:{x:260,y:407,label:'Burner under the closed end'}};
 const steps=['Place the stand on the bench.','Attach the clamp to the stand, near the mouth of the heating tube.','Place dry test tube 1 in the clamp, with its mouth slightly lower than its closed end.','Add the pre-weighed 5 g of blue hydrated copper(II) sulphate to test tube 1.','Place the 250 mL beaker beside the stand.','Drag the water bottle onto the beaker to fill the bath to the 100 mL mark.','Place dry test tube 2 in the cold-water bath; keep its mouth above the bath.','Fit the right-angled delivery tube from test tube 1 to the open receiver.','Place the unlit Bunsen burner beneath the closed end of test tube 1.','Select Light burner and observe the blue solid turn white. Watch water condense in the receiver.','Stop heating once the solid is white. Remove the delivery assembly from the receiver and heating tube.','Select Switch off and cool. The flame must be off before adding water.','Allow test tube 1 to cool.','Drag water onto the cooled white solid in test tube 1 to add a small amount gradually.','Observe the solid change from white back to blue.','To repeat, reconnect the delivery tube, empty the receiver if needed, and select Light burner again.'];
 const equations={reversible:'Hydrated copper(II) sulphate (blue) ⇌ anhydrous copper(II) sulphate (white) + water (colourless)',colours:'Hydrated copper(II) sulphate (white) ⇌ anhydrous copper(II) sulphate (blue) + water (colourless)',oxide:'Hydrated copper(II) sulphate (blue) ⇌ copper(II) oxide (black) + water (colourless)',waterSide:'Hydrated copper(II) sulphate (blue) + water (colourless) ⇌ anhydrous copper(II) sulphate (white)'};
 function create(){return {version:1,placed:[],loaded:false,bath:0,bathPour:0,hydration:1,hot:0,heating:false,adding:false,phase:'setup',whiteThisCycle:false,cycles:0,receiverWater:0,answer:'',time:0};}
 const has=(s,id)=>s.placed.includes(id),structure=['stand','clamp','tube1','beaker','tube2','delivery','burner'];
 function targetAt(x,y,item){
  const inBox=(a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d;
  if(item==='stand'&&inBox(90,170,220,520))return 'stand';
  if(item==='clamp'&&inBox(350,230,475,310))return 'clamp';
  if(item==='tube1'&&inBox(190,180,490,320))return 'tube1';
  if((item==='salt'||item==='water')&&inBox(195,185,490,315))return 'charge';
  if((item==='beaker'||item==='water')&&inBox(620,340,815,570))return 'bath';
  if(item==='tube2'&&inBox(650,320,775,540))return 'receiver';
  if(item==='delivery'&&(inBox(445,235,750,325)||inBox(680,325,750,420)))return 'delivery';
  if(item==='burner'&&inBox(215,330,320,495))return 'burner';return null;
 }
 function setupIssues(s){const issues=structure.filter(id=>!has(s,id)).map(id=>'Place '+items[id]+'.');if(!s.loaded)issues.push('Add the 5 g blue sample to test tube 1.');if(s.bath<99.99)issues.push('Fill the beaker to the 100 mL water-bath mark.');return issues;}
 function place(s,item,target){
  if(!Object.hasOwn(items,item))return {error:'Choose apparatus from the shelf.'};
  const expected={stand:'stand',clamp:'clamp',tube1:'tube1',salt:'charge',beaker:'bath',water:target,tube2:'receiver',delivery:'delivery',burner:'burner'};
  if(!target||expected[item]!==target)return {error:'Choose the correct position for '+items[item]+'. Read the procedure and use the labelled bench positions.'};
  if(item==='water')return water(s,target);
  if(item==='salt'){if(!has(s,'tube1'))return {error:'Place dry test tube 1 in the clamp first.'};if(s.loaded)return {error:'The original 5 g sample is already in the tube. Reuse it when reversing the change.'};s.loaded=true;return {message:'5 g of blue hydrated copper(II) sulphate is in test tube 1.'};}
  if(has(s,item))return {error:'This apparatus is already on the bench.'};
  if(item==='clamp'&&!has(s,'stand'))return {error:'Place the stand before attaching the clamp.'};
  if(item==='tube1'&&(!has(s,'stand')||!has(s,'clamp')))return {error:'Place the stand and clamp before mounting test tube 1.'};
  if(item==='tube2'&&!has(s,'beaker'))return {error:'Place the beaker before positioning the receiving test tube.'};
  if(item==='delivery'&&(!has(s,'tube1')||!has(s,'tube2')))return {error:'Position both test tubes before fitting the delivery tube.'};
  if(item==='delivery'&&s.adding)return {error:'Wait until the water addition has finished before reconnecting.'};
  if(item==='burner'&&!has(s,'tube1'))return {error:'Clamp the heating tube before placing the unlit burner beneath it.'};
  s.placed.push(item);return {message:items[item]+' is in position.'};
 }
 function water(s,target){
  if(target==='bath'){if(!has(s,'beaker'))return {error:'Place the 250 mL beaker first.'};if(s.bath>=100)return {error:'The cooling bath is already filled to the 100 mL mark.'};if(s.bathPour>0)return {error:'The water is still pouring into the beaker.'};s.bathPour=.001;return {message:'Pouring cold water to the 100 mL mark. The bottle returns to the shelf.'};}
  if(target!=='charge')return {error:'Use water in the cooling bath or, after cooling, on the white solid in test tube 1.'};
  if(!s.loaded)return {error:'Add the blue hydrated sample before investigating its changes.'};
  if(s.heating||s.hot>.001)return {error:'Switch off the burner and allow the heating tube to cool before adding water.'};
  if(has(s,'delivery'))return {error:'Remove the bung and delivery tube to open test tube 1 before adding water.'};
  if(s.adding)return {error:'Water is being added gradually. Watch the colour return.'};
  if(s.hydration>=.999)return {error:'The sample is already blue and hydrated. Heat it to produce the white solid first.'};
  s.adding=true;s.phase='rehydrating';return {message:'Adding a small amount of water gradually to the cooled solid.'};
 }
 function heat(s){const issues=setupIssues(s);if(issues.length)return {error:issues.join(' ')};if(s.adding)return {error:'Wait for water addition to finish.'};if(s.hydration<=.001)return {error:'The solid is already white. Switch off, cool, then add water to reverse the change.'};if(s.receiverWater>8)return {error:'Switch off, disconnect and empty the receiver before another heating cycle.'};s.heating=true;s.phase='heating';return {message:'Gentle heating started. Observe the solid and the colourless condensate.'};}
 function disconnect(s){if(!has(s,'delivery'))return {error:'The delivery assembly is already on the shelf.'};s.placed=s.placed.filter(id=>id!=='delivery');return {message:'Delivery tube and bung removed. The heating tube and receiver are open.'};}
 function stop(s){s.heating=false;if(!s.adding)s.phase=s.hot>0?'cooling':s.hydration<1?'cool-white':'blue';return {message:'The flame is off. Allow test tube 1 to cool before adding water.'};}
 function empty(s){if(s.heating||s.hot>0)return {error:'Switch off and cool before handling the receiver.'};if(has(s,'delivery'))return {error:'Disconnect the delivery tube before emptying the receiver.'};s.receiverWater=0;return {message:'The receiver is empty and ready for another cycle.'};}
 function advance(s,dt){if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,30);s.time+=dt;
  if(s.bathPour>0){s.bathPour=Math.min(1,s.bathPour+dt/1.5);s.bath=100*s.bathPour;if(s.bathPour>=1){s.bath=100;s.bathPour=0;}}
  if(s.heating){s.hot=Math.min(1,s.hot+dt/4);const before=s.hydration;s.hydration=Math.max(0,s.hydration-dt/12);if(has(s,'delivery'))s.receiverWater+=1.8*(before-s.hydration);if(s.hydration<=.00001){s.hydration=0;s.whiteThisCycle=true;s.phase='white';}}
  else if(!s.adding){s.hot=Math.max(0,s.hot-dt/5);if(s.hot<.00001){s.hot=0;if(s.phase==='cooling')s.phase=s.hydration<.999?'cool-white':'blue';}}
  if(s.adding){s.hydration=Math.min(1,s.hydration+dt/3.5);s.hot=.2;if(s.hydration>=.99999){s.hydration=1;s.adding=false;s.phase='blue';if(s.whiteThisCycle){s.cycles++;s.whiteThisCycle=false;}}}
 }
 function step(s){if(s.phase==='rehydrating')return 14;if(s.phase==='cooling')return 12;if(s.phase==='cool-white')return has(s,'delivery')?10:13;if(s.phase==='white')return has(s,'delivery')?10:11;if(s.phase==='heating')return 9;if(s.cycles>0&&s.hydration>=.999)return 15;
  const checks=[has(s,'stand'),has(s,'clamp'),has(s,'tube1'),s.loaded,has(s,'beaker'),s.bath>=99.99,has(s,'tube2'),has(s,'delivery'),has(s,'burner')];const i=checks.indexOf(false);return i<0?9:i;
 }
 function colour(s){return [35,126,211].map((blue,i)=>Math.round([239,243,246][i]+s.hydration*(blue-[239,243,246][i])));}
 function grade(s){if(s.cycles<1)return {error:'Complete blue → white → blue with the same sample before recording the word equation.'};if(!Object.hasOwn(equations,s.answer))return {error:'Choose one word equation, including the colours.'};const score=Number(s.answer==='reversible');return {score,feedback:'Practice check '+score+'/1. '+(score?'Correct. ':'Correct equation: ')+equations.reversible+'. Heating drives the change to the right; adding water to the cooled white solid reverses it.'};}
 function restore(raw){const s=create();if(!raw||typeof raw!=='object')return s;s.placed=structure.filter(id=>Array.isArray(raw.placed)&&raw.placed.includes(id));s.loaded=raw.loaded===true&&has(s,'tube1');s.bath=Number.isFinite(raw.bath)?Math.max(0,Math.min(100,raw.bath)):0;s.hydration=s.loaded&&Number.isFinite(raw.hydration)?Math.max(0,Math.min(1,raw.hydration)):1;s.hot=Number.isFinite(raw.hot)?Math.max(0,Math.min(1,raw.hot)):0;s.receiverWater=Number.isFinite(raw.receiverWater)?Math.max(0,Math.min(20,raw.receiverWater)):0;s.cycles=Number.isInteger(raw.cycles)?Math.max(0,raw.cycles):0;s.whiteThisCycle=raw.whiteThisCycle===true||s.loaded&&s.hydration===0;if(Object.hasOwn(equations,raw.answer))s.answer=raw.answer;
  if(s.loaded)s.phase=s.hot>0?'cooling':s.hydration<.999?'cool-white':s.cycles?'blue':'setup';return s;
 }
 const api={items,targets,steps,equations,create,has,targetAt,setupIssues,place,water,heat,disconnect,stop,empty,advance,step,colour,grade,restore};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CopperSulphate=api;
})(typeof window==='undefined'?globalThis:window);
