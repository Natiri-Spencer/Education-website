const{test}=require('node:test'),assert=require('node:assert/strict'),m=require('../static/educations/solid_pressure_model.js');
function setup(){const s=m.create();for(const[id,target]of [['tray','bench'],['block','tray'],['ruler','bench'],['leveller','bench']])assert.ok(!m.place(s,id,target).error);return s;}
function measureFace(s){assert.ok(!m.measure(s).error);const f=m.faces[s.face],g=m.geometry(s);if(s.measurement.ruler.angle!==0)m.rotateRuler(s);m.moveRuler(s,g.left,g.top);assert.ok(!m.recordDimension(s,'length',f.length).error);m.rotateRuler(s);m.moveRuler(s,g.left+g.width,g.top);assert.ok(!m.recordDimension(s,'width',f.width).error);assert.ok(!m.confirmArea(s,f.length*f.width).error);}
function trial(s,face){assert.ok(!m.orient(s,face).error);measureFace(s);assert.ok(!m.lower(s).error);assert.ok(!m.lift(s).error);assert.ok(!m.record(s).error);}
test('pressure uses force and contact area in square metres',()=>{assert.deepEqual([m.values('broad',0).areaCm2,m.values('medium',0).areaCm2,m.values('small',0).areaCm2],[200,100,50]);assert.equal(m.values('broad',0).pressure,500);assert.equal(m.values('small',0).pressure,2000);assert.equal(m.values('small',2).pressure,6000);});
test('same force and smaller area give greater pressure and a deeper qualitative impression',()=>{const a=m.values('broad',0),b=m.values('small',0);assert.equal(a.force,b.force);assert.ok(b.pressure>a.pressure);assert.ok(b.depth>a.depth);});
test('same area and added load give greater pressure',()=>{const a=m.values('medium',0),b=m.values('medium',1);assert.equal(a.areaCm2,b.areaCm2);assert.equal(b.force,20);assert.equal(b.pressure,2*a.pressure);});
test('apparatus order and load placement match the procedure',()=>{const s=m.create();assert.ok(m.place(s,'block','tray').error);assert.ok(m.place(s,'load1','block').error);m.place(s,'tray','bench');assert.ok(m.place(s,'block','bench').error);m.place(s,'block','tray');assert.ok(m.place(s,'load1','bench').error);assert.ok(!m.place(s,'load1','block').error);m.place(s,'load1','block');assert.equal(s.loads.length,1);});
test('measure, lower, lift, record and level have consistent gates',()=>{const s=setup();assert.ok(m.lower(s).error);measureFace(s);m.lower(s);assert.ok(m.orient(s,'small').error);assert.ok(m.place(s,'load1','block').error);assert.ok(m.level(s).error);assert.ok(m.record(s).error);m.lift(s);assert.ok(m.level(s).error);s.observation='A shallow mark';m.record(s);assert.ok(m.record(s).error);assert.ok(!m.level(s).error);assert.equal(s.fresh,true);assert.equal(s.last,null);assert.equal(s.trials[0].observation,'A shallow mark');m.orient(s,'small');assert.equal(s.measured,null);});
test('loads return to the shelf only between trials',()=>{const s=setup();m.place(s,'load1','block');assert.ok(!m.removeLoad(s,'load1').error);assert.ok(!s.collected.includes('load1'));m.place(s,'load1','block');measureFace(s);m.lower(s);assert.ok(m.removeLoad(s,'load1').error);});
test('two different variables changed together are not a fair comparison',()=>{assert.deepEqual(m.comparisons([m.values('broad',0),m.values('small',1)]),{area:false,force:false});});
test('three fair trials support five-question practice and preserve previous readings',()=>{const s=setup();assert.ok(m.grade(s).error);trial(s,'broad');m.level(s);trial(s,'small');m.level(s);m.place(s,'load1','block');trial(s,'small');assert.deepEqual(m.comparisons(s.trials),{area:true,force:true});assert.deepEqual(s.trials.map(t=>t.pressure),[500,2000,4000]);assert.ok(m.grade(s).error);for(const[id,q]of Object.entries(m.questions))s.answers[id]=q.correct;assert.equal(m.grade(s).score,5);s.answers.area='broad';assert.equal(m.grade(s).score,4);});
test('restoring recomputes readings and isolates mutable trials',()=>{const s=setup();trial(s,'broad');const raw=JSON.parse(JSON.stringify(s));raw.trials[0].pressure=999;raw.last.depth=999;const copy=m.restore(raw);assert.equal(copy.trials[0].pressure,500);assert.equal(copy.last.depth,12);assert.equal(copy.last.recorded,true);copy.trials[0].observation='Changed';assert.notEqual(copy.trials[0].observation,s.trials[0].observation);assert.equal(m.restore({collected:['block','load1'],loads:['load1']}).collected.length,0);});
test('opening the ruler does not automatically measure the face or permit a trial',()=>{const s=setup();m.measure(s);assert.equal(s.measurementOpen,true);assert.equal(s.measured,null);assert.deepEqual(s.measurement.readings,{length:null,width:null});assert.ok(m.lower(s).error);assert.ok(m.confirmArea(s,200).error);});
test('ruler must start at zero and follow the correct edge before readings are accepted',()=>{const s=setup();m.measure(s);assert.ok(m.recordDimension(s,'length',20).error);const g=m.geometry(s);m.moveRuler(s,g.left+15,g.top);assert.ok(m.recordDimension(s,'length',20).error);m.moveRuler(s,g.left+4,g.top-3);assert.deepEqual(s.measurement.ruler,{x:g.left,y:g.top,angle:0});assert.ok(m.recordDimension(s,'length',19).error);assert.ok(!m.recordDimension(s,'length',20).error);assert.ok(m.recordDimension(s,'width',10).error);m.rotateRuler(s);m.moveRuler(s,g.left+g.width,g.top);assert.ok(!m.recordDimension(s,'width',10).error);assert.ok(m.confirmArea(s,30).error);assert.ok(!m.confirmArea(s,200).error);assert.equal(s.measured,'broad');assert.equal(s.measurementOpen,false);});
test('all three faces require the correct measured dimensions and multiplication',()=>{for(const[face,length,width,area]of [['broad',20,10,200],['medium',20,5,100],['small',10,5,50]]){const s=setup();m.orient(s,face);measureFace(s);assert.equal(s.measurement.readings.length,length);assert.equal(s.measurement.readings.width,width);assert.equal(s.measurement.area,area);m.level(s);m.orient(s,face==='small'?'broad':'small');assert.equal(s.measured,null);assert.equal(s.measurement.readings.length,null);}});
test('ruler position, pending entries and confirmed measurements survive recovery',()=>{const s=setup();m.measure(s);m.moveRuler(s,300,220);s.measurement.entries.length='18';let copy=m.restore(JSON.parse(JSON.stringify(s)));assert.equal(copy.measurementOpen,true);assert.deepEqual(copy.measurement.ruler,s.measurement.ruler);assert.equal(copy.measurement.entries.length,'18');measureFace(s);copy=m.restore(JSON.parse(JSON.stringify(s)));assert.equal(copy.measured,'broad');assert.equal(copy.measurement.area,200);});
test('legacy verified areas and old trial data remain usable after the ruler upgrade',()=>{const s=setup();delete s.measurement;delete s.measurementOpen;s.measured='broad';const restored=m.restore(s);assert.equal(restored.measured,'broad');assert.deepEqual(restored.measurement.readings,{length:20,width:10});assert.equal(m.restore(restored).measured,'broad');assert.ok(!m.lower(restored).error);});

test('a length read with correct alignment remains recordable after measuring the width',()=>{
 const s=setup();m.measure(s);const g=m.geometry(s);
 m.moveRuler(s,g.left,g.top);s.measurement.entries.length='20';
 m.rotateRuler(s);m.moveRuler(s,g.left+g.width,g.top);
 assert.equal(m.canRecordDimension(s,'length'),true);
 assert.ok(!m.recordDimension(s,'length',20).error);
 assert.ok(!m.recordDimension(s,'width',10).error);
 assert.ok(!m.confirmArea(s,200).error);
 assert.equal(s.measured,'broad');
});

test('retained alignment survives a draft reload but rejects wrong readings and resets for another face',()=>{
 const s=setup();m.measure(s);const g=m.geometry(s);
 m.moveRuler(s,g.left,g.top);s.measurement.entries.length='20';
 m.rotateRuler(s);m.moveRuler(s,g.left+g.width,g.top);
 const restored=m.restore(JSON.parse(JSON.stringify(s)));
 assert.equal(m.canRecordDimension(restored,'length'),true);
 assert.ok(m.recordDimension(restored,'length',19).error);
 assert.ok(!m.recordDimension(restored,'length',20).error);
 m.orient(restored,'small');m.measure(restored);
 assert.equal(m.canRecordDimension(restored,'length'),false);
 assert.ok(m.recordDimension(restored,'length',10).error);
});

test('rotation alone never supplies evidence that an edge has been measured',()=>{
 const s=setup();m.measure(s);m.rotateRuler(s);
 assert.equal(m.canRecordDimension(s,'length'),false);
 assert.ok(m.recordDimension(s,'length',20).error);
 assert.equal(m.canRecordDimension(s,'width'),false);
});
