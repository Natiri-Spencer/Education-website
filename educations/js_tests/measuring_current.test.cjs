const {test}=require('node:test'),assert=require('node:assert/strict');
const m=require('../static/educations/measuring_current_model.js');
function setup(){return {...m.create(),wireSupply:true,positions:{battery:{x:180,y:200},ammeter:{x:650,y:320},switch:{x:450,y:140}}};}
test('learner can build either component order and reverse the ammeter polarity',()=>{
 for(const pairs of [
  [['battery+','ammeter+'],['ammeter-','switch+'],['switch-','battery-']],
  [['battery+','switch-'],['switch+','ammeter+'],['ammeter-','battery-']],
  [['battery+','ammeter-'],['ammeter+','switch+'],['switch-','battery-']]
 ]){
  const s=setup();for(const pair of pairs)assert(m.connect(s,...pair));
  assert.deepEqual(m.measure(s),{valid:false,current:0});s.closed=true;
  assert.equal(m.measure(s).valid,true);assert.equal(Math.abs(m.measure(s).current),.2);
  if(pairs[0][1]==='ammeter-')assert.equal(m.measure(s).current,-.2);
 }
});
test('missing equipment, incomplete circuits, bypasses and duplicated terminals cannot give a successful measurement',()=>{
 const s=setup();assert(!m.connect({...s,wireSupply:false},'battery+','ammeter+'));
 assert(!m.connect(s,'battery+','battery+'));assert(!m.connect(s,'other+','battery-'));
 assert(m.connect(s,'battery+','battery-'));assert(!m.connect(s,'battery+','ammeter+'));
 assert(m.connect(s,'ammeter+','ammeter-'));assert(m.connect(s,'switch+','switch-'));
 s.closed=true;assert.equal(m.measure(s).valid,false);assert(!m.connect(s,'battery+','switch+'));
 assert.equal(m.measure({...setup(),closed:true,wires:[['battery+','ammeter+']]}).valid,false);
});
test('recovery preserves arrangement and answers but always opens the switch',()=>{
 const s=setup();m.connect(s,'battery+','ammeter+');s.closed=true;s.answers={reading:'0.20',definition:'charge',unit:'ampere'};
 const recovered=m.restore(s);assert.equal(recovered.closed,false);assert.deepEqual(recovered.positions,s.positions);assert.deepEqual(recovered.wires,s.wires);assert.deepEqual(recovered.answers,s.answers);
 assert.deepEqual(m.restore({positions:{battery:{x:Infinity,y:10}},wires:[null,['bad','bad']]}).positions,{});
});
test('notebook marks the measured reading, definition and SI unit separately',()=>{
 assert.equal(m.assess({},.2).complete,false);
 assert.equal(m.assess({reading:'0.20',definition:'charge',unit:'ampere'},.2).score,3);
 assert.equal(m.assess({reading:'0.02',definition:'charge',unit:'volt'},.2).score,1);
 assert.equal(m.assess({reading:'-0.20',definition:'charge',unit:'ampere'},-.2).score,3);
});


test('four distinct leads keep their colours and return to supply when disconnected',()=>{
 const s=setup();
 assert(m.connect(s,'battery+','ammeter+',3));
 assert(!m.connect(s,'ammeter-','switch+',3));
 assert(m.connect(s,'ammeter-','switch+',1));
 assert(m.connect(s,'switch-','battery-',0));
 assert.deepEqual(s.leadIds,[3,1,0]);
 assert.deepEqual(m.restore(s).leadIds,[3,1,0]);
 s.wires.splice(0,1);s.leadIds.splice(0,1);
 assert(m.connect(s,'battery+','ammeter+',3));
 assert.deepEqual(s.leadIds,[1,0,3]);
 const legacy={...setup(),wires:[['battery+','ammeter+']]};delete legacy.leadIds;
 assert.deepEqual(m.restore(legacy).leadIds,[0]);
});


test('charge animation follows the completed external circuit from battery plus to minus',()=>{
 const s=setup();
 m.connect(s,'switch+','ammeter-',2);
 m.connect(s,'battery-','switch-',1);
 m.connect(s,'battery+','ammeter+',3);
 assert.deepEqual(m.chargeRoute(s),[]);
 s.closed=true;
 assert.deepEqual(m.chargeRoute(s),[
  {index:2,from:'battery+',to:'ammeter+',forward:true},
  {index:0,from:'ammeter-',to:'switch+',forward:false},
  {index:1,from:'switch-',to:'battery-',forward:false}
 ]);
 s.wires.pop();assert.deepEqual(m.chargeRoute(s),[]);
});
