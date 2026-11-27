((root)=>{
 'use strict';
 const items={nucleus:{name:'Nucleus',charge:null},level1:{name:'First energy level',radius:112,charge:null},level2:{name:'Second energy level',radius:188,charge:null},level3:{name:'Third energy level',radius:236,charge:null},level4:{name:'Fourth energy level',radius:278,charge:null},proton:{name:'Proton',symbol:'p⁺',charge:1},neutron:{name:'Neutron',symbol:'n⁰',charge:0},electron:{name:'Electron',symbol:'e⁻',charge:-1}};
 const atoms=Object.fromEntries([
 ['hydrogen','Hydrogen','H',1,1],['helium','Helium','He',2,4],['lithium','Lithium','Li',3,7],['beryllium','Beryllium','Be',4,9],['boron','Boron','B',5,11],['carbon','Carbon','C',6,12],['nitrogen','Nitrogen','N',7,14],['oxygen','Oxygen','O',8,16],['fluorine','Fluorine','F',9,19],['neon','Neon','Ne',10,20],['sodium','Sodium','Na',11,23],['magnesium','Magnesium','Mg',12,24],['aluminium','Aluminium','Al',13,27],['silicon','Silicon','Si',14,28],['phosphorus','Phosphorus','P',15,31],['sulfur','Sulfur','S',16,32],['chlorine','Chlorine','Cl',17,35],['argon','Argon','Ar',18,40],['potassium','Potassium','K',19,39],['calcium','Calcium','Ca',20,40]
 ].map(([id,element,symbol,z,a])=>[id,{name:element+'-'+a,element,symbol,z,a}]));
 const levelIds=['level1','level2','level3','level4'];
 function configuration(z){return [Math.min(2,z),Math.min(8,Math.max(0,z-2)),Math.min(8,Math.max(0,z-10)),Math.max(0,z-18)];}

 const questions={atom:{label:'Define an atom.',correct:'unit',options:{unit:'The smallest unit of an element that retains its chemical identity',molecule:'A group of two or more atoms chemically bonded together',nucleus:'Only the central nucleus of an element',mixture:'Two or more substances mixed together'}},mass:{label:'Define mass number.',correct:'nucleons',options:{protons:'The number of protons only',electrons:'The number of electrons only',nucleons:'The total number of protons and neutrons in the nucleus',all:'The total number of protons, neutrons and electrons'}},atomic:{label:'Define atomic number.',correct:'protons',options:{neutrons:'The number of neutrons in the nucleus',protons:'The number of protons in the nucleus',nucleons:'The total number of protons and neutrons',electrons:'The number of electrons in any atom or ion'}}};
 questions.notation={label:'How are the mass number and atomic number written alongside the element symbol?',correct:'leftAZ',options:{leftAZ:'Mass number upper left; atomic number lower left',leftZA:'Atomic number upper left; mass number lower left',rightAZ:'Both numbers on the right',onlyMass:'Mass number only',onlyAtomic:'Atomic number only'}};
 const create=()=>({version:2,target:'carbon',parts:[],next:1,revision:0,checked:null,answers:{atom:'',mass:'',atomic:'',notation:''},notationTarget:'carbon',note:''});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),core=s=>s.parts.find(p=>p.type==='nucleus'),ring=(s,type)=>s.parts.find(p=>p.type===type),particles=s=>s.parts.filter(p=>['proton','neutron','electron'].includes(p.type));
 function counts(s){const p=s.parts.filter(p=>p.type==='proton').length,n=s.parts.filter(p=>p.type==='neutron').length,e=s.parts.filter(p=>p.type==='electron').length;return {p,n,e,z:p,a:p+n,charge:p-e};}
 function levelOf(s,p){const nucleus=core(s);if(!nucleus)return null;for(const id of levelIds){const r=ring(s,id);if(r&&distance(r,nucleus)<=18&&Math.abs(distance(p,r)-items[id].radius)<=16)return id;}return null;}
 function invalidate(s){s.revision++;s.checked=null;}
 function clamp(p){const pad=p.type==='nucleus'?290:items[p.type].radius||16;return {...p,x:Math.max(pad+10,Math.min(890-pad,p.x)),y:Math.max(pad+10,Math.min(690-pad,p.y))};}
 function snap(s,p){const c=core(s);if(!c||p.type==='nucleus')return p;
  if(p.type.startsWith('level')){if(distance(p,c)<38){p.x=c.x;p.y=c.y;}return p;}
  if(['proton','neutron'].includes(p.type)&&distance(p,c)<=90){const occupied=particles(s).filter(q=>q.id!==p.id&&q.type!=='electron'),spots=[];
   for(let row=-5;row<=5;row++)for(let col=-5;col<=5;col++){const q={x:c.x+col*19+row*9.5,y:c.y+row*16.4545};if(distance(q,c)<=73&&!occupied.some(v=>distance(q,v)<18.5))spots.push(q);}
   spots.sort((a,b)=>distance(a,p)-distance(b,p));if(spots[0]){p.x=spots[0].x;p.y=spots[0].y;}return p;
  }
  if(p.type==='electron'){const candidates=levelIds.map(id=>ring(s,id)).filter(Boolean).filter(r=>distance(r,c)<=18&&Math.abs(distance(p,r)-items[r.type].radius)<27).sort((a,b)=>Math.abs(distance(p,a)-items[a.type].radius)-Math.abs(distance(p,b)-items[b.type].radius));
   const r=candidates[0];if(r){const angle=Math.atan2(p.y-r.y,p.x-r.x),radius=items[r.type].radius,others=particles(s).filter(q=>q.id!==p.id&&q.type==='electron');for(let i=0;i<36;i++){const offset=[0,18,9,27,4.5,22.5,13.5,31.5][i]??i,theta=angle+offset*Math.PI/18,q={x:r.x+radius*Math.cos(theta),y:r.y+radius*Math.sin(theta)};if(!others.some(v=>distance(q,v)<28)){p.x=q.x;p.y=q.y;break;}}}
  }return p;
 }
 function add(s,type,x=450,y=310){if(!Number.isFinite(x)||!Number.isFinite(y))return {error:'Choose a valid position on the bench.'};if(!Object.hasOwn(items,type))return {error:'Choose a model from the shelf.'};if(['nucleus',...levelIds].includes(type)&&s.parts.some(p=>p.type===type))return {error:'That structure is already on the bench.'};if(s.parts.filter(p=>p.type===type).length>=24)return {error:'Return an unused particle to the shelf before adding more.'};const p=snap(s,clamp({id:'part-'+s.next++,type,x,y}));s.parts.push(p);invalidate(s);return {part:p};}
 function move(s,id,x,y,snapping=true){const p=s.parts.find(p=>p.id===id);if(!p||!Number.isFinite(x)||!Number.isFinite(y))return;const old={...p},attached=p.type==='nucleus'?s.parts.filter(q=>q!==p&&(q.type.startsWith('level')?distance(q,p)<=18:q.type==='electron'?!!levelOf(s,q):distance(q,p)<=86)):p.type.startsWith('level')?s.parts.filter(q=>q.type==='electron'&&Math.abs(distance(q,p)-items[p.type].radius)<=16):[];
  Object.assign(p,snapping?snap(s,clamp({...p,x,y})):clamp({...p,x,y}));for(const q of attached){q.x+=p.x-old.x;q.y+=p.y-old.y;}invalidate(s);
 }
 function remove(s,id){if(!s.parts.some(p=>p.id===id))return;s.parts=s.parts.filter(p=>p.id!==id);invalidate(s);}
 function destination(s,type,where){const c=core(s)||{x:450,y:310};if(type==='nucleus'||type.startsWith('level')||where==='nucleus')return {...c};const radius=items[where]?.radius||112;return {x:c.x+radius,y:c.y};}
 function inspect(s){const c=core(s),target=atoms[s.target],n=counts(s),issues=[];
  if(!c)issues.push('Place a nucleus at the centre of your atom.');
  const expected=configuration(target.z);for(let i=0;i<4;i++)if(expected[i]&&!ring(s,levelIds[i]))issues.push('Add energy level '+(i+1)+' around the nucleus.');
  if(c){for(const r of s.parts.filter(p=>p.type.startsWith('level')))if(distance(r,c)>18)issues.push(items[r.type].name+' must be centred on the nucleus.');
   if(particles(s).some(p=>p.type!=='electron'&&distance(p,c)>86))issues.push('Place every proton and neutron inside the nucleus.');
   const nucleons=particles(s).filter(p=>p.type!=='electron');if(nucleons.some((p,i)=>nucleons.slice(i+1).some(q=>distance(p,q)<15.5)))issues.push('Spread the protons and neutrons so their charge symbols can be seen.');
   if(particles(s).some(p=>p.type==='electron'&&!levelOf(s,p)))issues.push('Place electrons on the energy levels outside the nucleus.');
  }
  if(n.p!==target.z)issues.push(target.name+' needs '+target.z+' protons to have atomic number '+target.z+'.');
  if(n.n!==target.a-target.z)issues.push('For '+target.name+', neutrons = mass number − atomic number = '+(target.a-target.z)+'.');
  if(n.e!==target.z)issues.push('A neutral atom needs the same number of electrons as protons.');
  const levels=levelIds.map(id=>particles(s).filter(p=>p.type==='electron'&&levelOf(s,p)===id).length);
  if(n.e===target.z&&levels.some((n,i)=>n!==expected[i]))issues.push('The ground-state arrangement for '+target.name+' is '+expected.filter(n=>n>0).join(', ')+'. For the first 20 elements, the fourth level starts at potassium.');
  return {passed:issues.length===0,issues,counts:n,levels};
 }
 function check(s){const result=inspect(s);s.checked=result.passed?s.revision:null;return result;}
 function notationOptions(id){return ['leftAZ',atoms[id].a===atoms[id].z?'onlyAtomic':'leftZA','rightAZ','onlyMass'];}
 function notationParts(id,value){const a=atoms[id];if(!a||!Object.hasOwn(questions.notation.options,value))return null;return {symbol:a.symbol,side:value==='rightAZ'?'right':'left',top:value==='onlyAtomic'?null:value==='leftZA'?a.z:a.a,bottom:value==='onlyMass'?null:value==='leftZA'?a.a:a.z};}
 function notationText(id,value){const p=notationParts(id,value);if(!p)return 'Not recorded in earlier workbook';const chars=(n,digits)=>n===null?'':String(n).split('').map(v=>digits[Number(v)]).join(''),numbers=chars(p.top,'⁰¹²³⁴⁵⁶⁷⁸⁹')+chars(p.bottom,'₀₁₂₃₄₅₆₇₈₉');return p.side==='left'?numbers+p.symbol:p.symbol+numbers;}
 function answerText(record,id){return id==='notation'?(Object.hasOwn(atoms,record.notationTarget||record.target)?atoms[record.notationTarget||record.target].name+': ':'')+notationText(record.notationTarget||record.target,record.answers[id]):questions[id].options[record.answers[id]]||'';}
 function notationCheck(id,value){if(!Object.hasOwn(atoms,id)||!notationOptions(id).includes(value))return {error:'Choose a symbol arrangement first.'};return {correct:value==='leftAZ',feedback:(value==='leftAZ'?'Correct. ':'Try again. ')+notationText(id,'leftAZ')+' has mass number '+atoms[id].a+' as the upper-left superscript and atomic number '+atoms[id].z+' as the lower-left subscript.'};}
 function grade(s){if(s.checked!==s.revision||!inspect(s).passed)return {error:'Finish building your target atom and select Check my atom before recording the workbook.'};if(Object.entries(questions).some(([id,q])=>id==='notation'?!notationOptions(s.notationTarget).includes(s.answers[id]):!Object.hasOwn(q.options,s.answers[id])))return {error:'Answer all four workbook questions.'};const score=Object.entries(questions).filter(([id,q])=>s.answers[id]===q.correct).length;return {score,feedback:'Practice check '+score+'/4. '+Object.values(questions).slice(0,3).map(q=>q.label+' '+q.options[q.correct]+'.').join(' ')+' Symbol: '+notationCheck(s.notationTarget,'leftAZ').feedback};}

 function restore(raw){const s=create();if(!raw||typeof raw!=='object')return s;if(Object.hasOwn(atoms,raw.target))s.target=raw.target;
  const parts=Array.isArray(raw.parts)?raw.parts.slice(0,77):[],origin=parts.find(p=>p?.type==='nucleus'&&Number.isFinite(p.x)&&Number.isFinite(p.y)),adjusted=origin?clamp(origin):null,dx=origin?adjusted.x-origin.x:0,dy=origin?adjusted.y-origin.y:0;
  // Move an older assembled model together when fitting the larger four-level bench.
  for(const p of parts){if(!p||!Object.hasOwn(items,p.type)||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;if(['nucleus',...levelIds].includes(p.type)&&s.parts.some(q=>q.type===p.type)||s.parts.filter(q=>q.type===p.type).length>=24)continue;s.parts.push(clamp({id:'part-'+s.next++,type:p.type,x:p.x+dx,y:p.y+dy}));}
  s.notationTarget=Object.hasOwn(atoms,raw.notationTarget)?raw.notationTarget:s.target;
  for(const id of Object.keys(questions))if(typeof raw.answers?.[id]==='string')s.answers[id]=raw.answers[id].slice(0,40);if(typeof raw.note==='string')s.note=raw.note.slice(0,1200);return s;
 }
 const api={items,atoms,questions,levelIds,configuration,notationOptions,notationParts,notationText,notationCheck,answerText,create,counts,core,ring,levelOf,add,move,remove,destination,inspect,check,grade,restore};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtomBuilder=api;
})(typeof window==='undefined'?globalThis:window);
