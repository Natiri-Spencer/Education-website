const {test}=require('node:test'),assert=require('node:assert/strict');
const m=require('../static/educations/simple_distillation_model.js');
test('salt water preparation and all connections are learner actions before lighting',()=>{
 let s={...m.create(),prediction:'Water collects.'};
 for(const step of m.steps){
  const wrong=m.advance(s,'lighter','flame');
  if(step.item!=='lighter'){assert(wrong.error);assert.equal(s.progress,0);}
  const result=m.advance(s,step.item,step.target);
  assert(!result.error);s=result.state;
 }
 assert.equal(s.stage,19);assert.equal(s.progress,0);
});
test('wrong cooling port and unmeasured water cannot advance the experiment',()=>{
 const s={...m.create(),stage:16,prediction:'Water'};
 assert.match(m.validate(s,'inlet','upper'),/LOWER/);
 assert.equal(m.advance(s,'inlet','lower').state.stage,17);
 assert.match(m.validate({...s,stage:2,volume:500},'water','measure'),/50 and 80/);
});
test('draft recovery clamps unsafe volumes and preserves valid partial experiments',()=>{
 const s=m.restore({stage:999,volume:500,progress:.5,cooled:true,prediction:'A',observation:'B'});
 assert.equal(s.stage,19);assert.equal(s.volume,80);assert.equal(s.cooled,true);assert.equal(s.observation,'B');
 assert.equal(m.restore({stage:3,progress:1,cooled:true}).cooled,false);
});
test('dropping water on the cylinder glass or mouth resolves to the measuring target',()=>{
 for(const [x,y] of [[100,345],[100,380],[85,445],[115,470]])assert.equal(m.targetAt(x,y),'measure');
 assert.equal(m.targetAt(870,530),null);
});
test('the cylinder fills to the chosen volume and empties after pouring',()=>{
 for(const volume of [50,60,80]){
  const state={...m.create(),stage:3,volume};
  assert.equal(m.cylinderFill(state,0),0);
  assert.equal(m.cylinderFill(state,1),volume/100);
  assert(m.cylinderFill(state,.35)>0&&m.cylinderFill(state,.35)<volume/100);
  assert.equal(m.cylinderFill({...state,stage:4},1),0);
 }
});


test('cooling hose ports match the drawn condenser connectors and override its body',()=>{
 assert.equal(m.targetAt(628,289),'lower');
 assert.equal(m.targetAt(497,171),'upper');
 assert.equal(m.targetAt(501,190),'upper');
 let state={...m.create(),stage:16};
 assert(m.advance(state,'inlet','upper').error);
 state=m.advance(state,'inlet',m.targetAt(628,289)).state;
 assert.equal(state.stage,17);
 assert(m.advance(state,'outlet','lower').error);
 state=m.advance(state,'outlet',m.targetAt(497,171)).state;
 assert.equal(state.stage,18);
});


test('notebook choices require all four answers and mark each apparatus and application',()=>{
 const answers=Object.fromEntries(m.questions.map(q=>[q.id,q.correct]));
 assert.deepEqual(m.assess(answers),{complete:true,score:4});
 assert.deepEqual(m.assess({...answers,condenser:'salt'}),{complete:true,score:3});
 assert.equal(m.assess({...answers,burner:''}).complete,false);
 assert.equal(m.assess({...answers,application:'invented'}).complete,false);
 const restored=m.restore({observation:'My original observation',explanation:'Older saved note',answers});
 assert.equal(restored.observation,'My original observation');
 assert.equal(restored.explanation,'Older saved note');
 assert.deepEqual(restored.answers,answers);
 assert.deepEqual(m.restore({observation:'Old draft'}).answers,{});
});
