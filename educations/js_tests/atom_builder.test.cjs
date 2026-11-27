const {test}=require('node:test'),assert=require('node:assert/strict'),m=require('../static/educations/atom_builder_model.js');
function build(target){const s=m.create();s.target=target;s.notationTarget=target;const a=m.atoms[target],config=m.configuration(a.z);m.add(s,'nucleus',450,310);for(let i=0;i<4;i++)if(config[i])m.add(s,m.levelIds[i],450,310);for(let i=0;i<a.z;i++)m.add(s,'proton',450,310);for(let i=0;i<a.a-a.z;i++)m.add(s,'neutron',450,310);for(let level=0;level<4;level++)for(let i=0;i<config[level];i++){const p=m.destination(s,'electron',m.levelIds[level]);m.add(s,'electron',p.x,p.y);}return s;}
for(const target of Object.keys(m.atoms))test('learner can assemble '+m.atoms[target].name+' with correct charges and energy levels',()=>{
 const s=build(target),a=m.atoms[target],result=m.check(s);assert(result.passed,result.issues.join('\n'));assert.deepEqual(m.counts(s),{p:a.z,n:a.a-a.z,e:a.z,z:a.z,a:a.a,charge:0});assert.deepEqual(result.levels,m.configuration(a.z));
});
test('wrong particle positions, shell alignment and electron distribution receive feedback',()=>{
 let s=build('carbon');m.move(s,s.parts.find(p=>p.type==='proton').id,70,60);assert(m.inspect(s).issues.some(t=>t.includes('inside the nucleus')));
 s=build('carbon');m.move(s,s.parts.find(p=>p.type==='level2').id,650,400);assert(m.inspect(s).issues.some(t=>t.includes('centred')));
 s=build('carbon');const e=s.parts.find(p=>p.type==='electron'&&m.levelOf(s,p)==='level2');m.move(s,e.id,562,310);assert(m.inspect(s).issues.some(t=>t.includes('ground-state')));
 s=build('carbon');m.add(s,'electron',638,310);assert.equal(m.counts(s).charge,-1);assert(m.inspect(s).issues.some(t=>t.includes('neutral atom')));
});
test('mass number counts nucleons, including a hydrogen isotope with no neutrons',()=>{
 const s=build('hydrogen');assert.equal(m.counts(s).a,1);assert.equal(m.counts(s).n,0);m.add(s,'neutron',450,310);assert.equal(m.counts(s).a,2);assert.equal(m.counts(s).z,1);assert(m.inspect(s).issues.some(t=>t.includes('neutrons')));
});
test('definition workbook requires a checked assembly and gives precise practice corrections',()=>{
 const s=build('carbon');assert.match(m.grade(s).error,/Check my atom/);m.check(s);assert.match(m.grade(s).error,/four workbook/);s.answers={atom:'unit',mass:'nucleons',atomic:'protons',notation:'leftAZ'};assert.equal(m.grade(s).score,4);s.answers.mass='all';assert.equal(m.grade(s).score,3);assert.match(m.grade(s).feedback,/protons and neutrons in the nucleus/);m.remove(s,s.parts.find(p=>p.type==='electron').id);assert.match(m.grade(s).error,/Check my atom/);
});
test('moving a nucleus keeps its assembled structures and particles together',()=>{
 const s=build('oxygen');m.check(s);const old=s.parts.map(p=>({...p}));m.move(s,m.core(s).id,480,330);assert(m.inspect(s).passed);for(let i=0;i<old.length;i++){assert.equal(s.parts[i].x,old[i].x+30);assert.equal(s.parts[i].y,old[i].y+20);}assert.equal(s.checked,null);
});
test('fine keyboard adjustments do not snap back, and invalid particles cannot be added',()=>{
 const s=build('helium'),p=s.parts.find(p=>p.type==='proton'),x=p.x;m.move(s,p.id,x+2,p.y,false);assert.equal(p.x,x+2);assert(m.add(s,'constructor',20,20).error);assert(m.add(s,'electron',NaN,30).error);assert(m.add(s,'nucleus',450,310).error);
});
test('restore preserves the learner model and answers but requires checking it again',()=>{
 const s=build('calcium');m.check(s);s.answers={atom:'unit',mass:'nucleons',atomic:'protons',notation:'leftAZ'};s.note='My own explanation';const restored=m.restore(JSON.parse(JSON.stringify(s)));assert(m.inspect(restored).passed);assert.equal(restored.note,s.note);assert.deepEqual(restored.answers,s.answers);assert.equal(restored.checked,null);assert.equal(restored.notationTarget,'calcium');
 const bad=m.restore({target:'constructor',parts:[{type:'electron',x:NaN,y:2},{type:'bogus',x:3,y:3}]});assert.equal(bad.target,'carbon');assert.equal(bad.parts.length,0);
});

test('all first 20 symbols and isotope numbers are available in atomic-number order',()=>{
 assert.deepEqual(Object.values(m.atoms).map(a=>a.symbol),['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca']);assert.deepEqual(Object.values(m.atoms).map(a=>a.z),Array.from({length:20},(_,i)=>i+1));assert.deepEqual(Object.values(m.atoms).map(a=>a.a),[1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40]);assert.deepEqual(m.configuration(19),[2,8,8,1]);assert.deepEqual(m.configuration(20),[2,8,8,2]);
});
for(const [id,a]of Object.entries(m.atoms))test('isotope symbols are unambiguous and correctly graded for '+a.element,()=>{
 const correct=m.notationParts(id,'leftAZ');assert.deepEqual(correct,{symbol:a.symbol,side:'left',top:a.a,bottom:a.z});const choices=m.notationOptions(id);assert.equal(choices.length,4);assert.equal(new Set(choices.map(v=>m.notationText(id,v))).size,4);for(const value of choices)assert.equal(m.notationCheck(id,value).correct,value==='leftAZ');assert.match(m.notationCheck(id,'leftAZ').feedback,/upper-left superscript/);assert.match(m.notationCheck(id,'leftAZ').feedback,/lower-left subscript/);
});
test('old three-question workbooks and drafts retain their original answers',()=>{
 const old={version:1,target:'carbon',answers:{atom:'unit',mass:'nucleons',atomic:'protons'},feedback:'Practice check 3/3.'},restored=m.restore(old);assert.equal(restored.answers.atom,'unit');assert.equal(restored.answers.notation,'');assert.match(m.answerText(old,'notation'),/Not recorded in earlier workbook/);assert.equal(old.feedback,'Practice check 3/3.');
});

test('an earlier model near the old bench edge moves together when restored',()=>{
 const old=build('carbon');old.version=1;for(const part of old.parts){part.x-=200;part.y-=90;}const restored=m.restore(JSON.parse(JSON.stringify(old)));assert(m.inspect(restored).passed);const nucleus=m.core(restored);assert.equal(nucleus.x,300);assert.equal(nucleus.y,300);for(const id of ['level1','level2']){assert.equal(m.ring(restored,id).x,nucleus.x);assert.equal(m.ring(restored,id).y,nucleus.y);}
});
