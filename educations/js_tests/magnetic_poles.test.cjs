const {test}=require('node:test'),assert=require('node:assert/strict');
const model=require('../static/educations/magnetic_poles_model.js');
test('settled filings cluster more densely in equal areas around both poles than the centre',()=>{
 const p=model.particles();
 const count=x=>p.filter(v=>Math.hypot(v.x-x,v.y)<35).length;
 assert(count(-85)>count(0)*2);assert(count(85)>count(0)*2);
 assert(p.every(v=>Number.isFinite(v.angle)));
 assert.deepEqual(p,model.particles());
});
test('all apparatus is needed before sprinkling and observation checks target both ends',()=>{
 assert(!model.ready({placed:['paper','magnet']}));
 assert(model.ready({placed:['paper','magnet','filings']}));
 assert.match(model.assess('ends'),/1\/1/);assert.match(model.assess('middle'),/0\/1/);
});
test('paper is placed before the filings and the magnet is added last',()=>{
 const state={placed:[],prediction:'ends'};
 assert.match(model.placementIssue(state,'magnet'),/paper first/);
 assert.match(model.placementIssue(state,'filings'),/paper.*first/);
 assert.equal(model.placementIssue(state,'paper'),'');
 state.placed.push('paper');
 assert.match(model.placementIssue(state,'magnet'),/filings/);
 assert.equal(model.placementIssue(state,'filings'),'');
 state.placed.push('filings');
 assert.equal(model.placementIssue(state,'magnet'),'');
 state.prediction='';
 assert.match(model.placementIssue(state,'magnet'),/prediction/);
});
