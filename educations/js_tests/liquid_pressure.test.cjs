const {test}=require('node:test'),assert=require('node:assert/strict'),m=require('../static/educations/liquid_pressure_model.js');
function setup(){const s=m.create();for(const id of Object.keys(m.items))assert.ok(!m.place(s,id).error);s.prediction='A deeper water column gives a stronger jet.';return s;}
function run(s,level,mode='depth'){m.seal(s);m.setMode(s,mode);s.target=level;m.fill(s);m.release(s);m.tick(s,1);s.paused=true;s.observation='Observed a sideways jet at water level '+s.level.toFixed(1)+' cm.';return m.record(s,Math.round(m.values(s).depth));}
test('pressure depends on depth below the surface, not height above the base',()=>{
 assert.equal(m.values({level:40}).depth,30);assert.equal(m.values({level:40}).pressure,2940);
 assert.equal(m.values({level:10}).pressure,0);assert.equal(m.values({level:0}).speed,0);
 assert.ok(m.values({level:40}).speed>m.values({level:20}).speed);
 assert.ok(m.values({level:40}).range>m.values({level:20}).range);
});
test('apparatus, open top and a prediction precede release',()=>{
 const s=m.create();assert.ok(m.place(s,'vessel').error);assert.ok(m.fill(s).error);assert.ok(m.release(s).error);
 for(const id of Object.keys(m.items))m.place(s,id);m.fill(s);assert.ok(m.release(s).error);
 s.prediction='My idea';assert.ok(!m.release(s).error);assert.ok(m.fill(s).error);assert.ok(m.setMode(s,'directions').error);
});
test('flow drains the vessel, weakens the jet and stops at the outlet',()=>{
 const s=setup();m.fill(s);m.release(s);const pressure=m.values(s).pressure;m.tick(s,10);
 assert.ok(s.level<40);assert.ok(m.values(s).pressure<pressure);
 const level=s.level;s.paused=true;m.tick(s,10);assert.equal(s.level,level);
 s.paused=false;for(let i=0;i<600;i++)m.tick(s,60);
 assert.equal(s.level,10);assert.equal(s.paused,true);assert.equal(m.values(s).speed,0);
});
test('two equal holes drain faster without changing pressure at the same depth',()=>{
 const a=setup(),b=setup();m.setMode(b,'directions');for(const s of [a,b]){m.fill(s);m.release(s);}
 assert.equal(m.values(a).pressure,m.values(b).pressure);m.tick(a,10);m.tick(b,10);assert.ok(b.level<a.level);
});
test('recording requires observation, pause and a depth reading from the surface',()=>{
 const s=setup();m.fill(s);m.release(s);assert.ok(m.record(s,30).error);m.tick(s,1);assert.ok(m.record(s,30).error);
 s.paused=true;assert.ok(m.record(s,30).error);s.observation='The jet leaves sideways.';assert.ok(m.record(s,40).error);
 assert.ok(!m.record(s,30).error);assert.ok(m.record(s,30).error);assert.equal(s.trials.length,1);
});
test('a fair depth comparison and a two-sided run unlock the explanation check',()=>{
 const s=setup();assert.ok(m.grade(s).error);assert.ok(!run(s,40).error);assert.ok(!run(s,20).error);
 assert.deepEqual(m.evidence(s),{depth:true,directions:false});assert.ok(m.grade(s).error);
 assert.ok(!run(s,30,'directions').error);assert.ok(m.grade(s).error);
 for(const[id,q]of Object.entries(m.questions))s.answers[id]=q.correct;
 assert.equal(m.grade(s).score,5);assert.equal(m.grade(s).total,5);s.answers.fair='level';assert.equal(m.grade(s).score,4);
});
test('draft recovery retains evidence and recomputes pressure, but tapes holes and pauses',()=>{
 const s=setup();run(s,40);m.seal(s);m.fill(s);m.release(s);s.trials[0].pressure=999999;
 const restored=m.restore(JSON.parse(JSON.stringify(s)));assert.equal(restored.open,false);assert.equal(restored.paused,true);
 assert.equal(restored.prediction,s.prediction);assert.equal(restored.trials.length,1);
 assert.equal(restored.trials[0].pressure,m.calculation(s.trials[0].depthReading).pressure);
 restored.trials[0].observation='Changed';assert.notEqual(s.trials[0].observation,restored.trials[0].observation);
});

test('pressure calculation converts recorded centimetres to metres and uses rho for density',()=>{
 assert.equal(m.calculation(15).pressure,1470);
 assert.ok(Math.abs(m.calculation(16.5).pressure-1617)<1e-9);
 assert.match(m.calculation(16.5).working,/16.5 cm ÷ 100 = 0.165 m/);
 assert.match(m.calculation(16.5).working,/p = hρg = 0.165 × 1000 × 9.8 ≈ 1617 Pa/);
 const s=setup();m.fill(s);m.release(s);m.tick(s,10);s.paused=true;s.observation='The level falls.';
 assert.ok(!m.record(s,30).error);assert.equal(s.trials[0].pressure,2940);
});

test('fifth question grades pressure calculation and preserves earlier saved answers',()=>{
 const s=setup();run(s,40);run(s,20);run(s,30,'directions');
 for(const[id,q]of Object.entries(m.questions))if(id!=='calculation')s.answers[id]=q.correct;
 const restored=m.restore(JSON.parse(JSON.stringify(s)));
 assert.equal(Object.keys(restored.answers).length,4);
 assert.match(m.grade(restored).error,/all 5 questions/);
 restored.answers.calculation='centimetres';assert.equal(m.grade(restored).score,4);
 assert.match(m.grade(restored).feedback,/0.20 × 1000 × 9.8 = 1960 Pa/);
 restored.answers.calculation='correct';assert.equal(m.grade(restored).score,5);
});

test('a fair comparison uses the recorded readings displayed in the notebook',()=>{
 const s=m.create();s.trials=[{mode:'depth',depth:19.6,depthReading:20},{mode:'depth',depth:15.1,depthReading:15}];
 assert.equal(m.evidence(s).depth,true);
 s.trials[1].depthReading=16;assert.equal(m.evidence(s).depth,false);
 delete s.trials[0].depthReading;delete s.trials[1].depthReading;s.trials[0].depth=21;
 assert.equal(m.evidence(s).depth,true,'Earlier trials without a separate reading still use the stored depth.');
});

test('depth readings cannot produce negative pressure or exceed the vessel range',()=>{
 const s=setup();m.fill(s);m.release(s);m.tick(s,1);s.paused=true;s.observation='A weak jet remains.';
 s.level=10.1;assert.ok(m.record(s,-.2).error);
 s.level=40;assert.ok(m.record(s,30.2).error);
 assert.equal(s.trials.length,0);
 s.trials=[{mode:'depth',level:10.1,depthReading:-.2,observation:'Saved observation'}];
 const restored=m.restore(s);assert.ok(restored.trials[0].pressure>=0);
 assert.equal(restored.trials[0].observation,'Saved observation');
});
