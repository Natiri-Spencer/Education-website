const {test}=require('node:test'),assert=require('node:assert/strict'),m=require('../static/educations/slinky_waves_model.js');
function setup(mode='transverse'){const s=m.create();s.placed=['spring','marker'];m.choose(s,mode);m.start(s);return s;}
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} != ${b}`);
test('the disturbance is causal and travels right rather than moving the whole spring at once',()=>{
 const s=setup();m.advance(s,1);assert(Math.abs(m.sample(s,40))>1);near(m.sample(s,400),0);const d=m.sample(s,80);m.advance(s,.5);near(m.sample(s,80+m.speed*.5),d,1e-6);
});
test('transverse coils move vertically while longitudinal coils move horizontally',()=>{
 for(const mode of Object.keys(m.modes)){const s=setup(mode);m.advance(s,3);const p=m.point(s,250);assert(Math.abs(p.d)>1);if(mode==='transverse'){near(p.x,250);near(p.y,-p.d);}else{near(p.x,250+p.d);near(p.y,0);}}
});
test('moving crests and troughs are detected on the actual transverse spring',()=>{
 const s=setup();m.advance(s,4.2);const f=m.features(s);assert(f.some(v=>v.type==='crest'&&v.d>5));assert(f.some(v=>v.type==='trough'&&v.d<-5));const crest=f.find(v=>v.type==='crest');m.advance(s,.1);const next=m.features(s).filter(v=>v.type==='crest');assert(next.some(v=>Math.abs(v.x-crest.x-m.speed*.1)<8));
});
test('longitudinal labels correspond to close and spread-out material points',()=>{
 const s=setup('longitudinal');m.advance(s,4.2);const f=m.features(s);assert(f.some(v=>v.type==='compression'&&v.gap<.85));assert(f.some(v=>v.type==='rarefaction'&&v.gap>1.15));
 for(const feature of f){const gap=(m.point(s,feature.x+4).x-m.point(s,feature.x-4).x)/8;near(gap,feature.gap);}
});
test('a marked coil oscillates around its fixed rest position instead of travelling with the wave',()=>{
 for(const mode of Object.keys(m.modes)){const s=setup(mode),positions=[];for(let i=0;i<600;i++){m.advance(s,1/60);positions.push(m.point(s,s.marker));}assert(positions.some(p=>p.d>10)&&positions.some(p=>p.d<-10));assert(positions.every(p=>Math.abs(p.x-s.marker)<=s.amplitude+1e-8&&Math.abs(p.y)<=s.amplitude+1e-8));assert.equal(s.marker,390);}
});
test('a single pulse travels out and leaves the spring at rest without spurious reflection',()=>{
 const s=setup('longitudinal');m.resetWave(s);m.start(s,true);m.advance(s,3);assert(Math.abs(m.sample(s,450))>1);m.advance(s,5);assert.equal(s.drive,'off');for(let x=0;x<=m.length;x+=10)near(m.sample(s,x),0);
});
test('hand speed limiting prevents crossed coils even for a sudden manual gesture',()=>{
 const s=setup('longitudinal');s.drive='manual';s.manual=30;m.advance(s,.5);s.manual=-30;m.advance(s,.5);for(let x=1;x<=m.length;x++)assert(m.point(s,x).x>m.point(s,x-1).x);
});
test('collection and observing both experiments are separate notebook gates',()=>{
 const s=m.create();assert(!m.start(s));assert.match(m.check(s).error,/Place/);s.placed=['spring','marker'];m.start(s);assert.match(m.check(s).error,/reach the middle/);m.advance(s,3);assert(s.seen.transverse);assert(!s.seen.longitudinal);assert.match(m.check(s).error,/own observation/);
 s.responses.transverse={observation:'The coil moves up and down while the crest goes right.',motion:'perpendicular',features:'crests',transfer:'energy'};assert.equal(m.check(s).score,3);s.responses.transverse.transfer='matter';assert.equal(m.check(s).score,2);
 m.choose(s,'longitudinal');assert.match(m.check(s).error,/reach the middle/);m.start(s);m.advance(s,3);s.responses.longitudinal={observation:'Close coils travel but the ring moves back and forth.',motion:'parallel',features:'compressions',transfer:'energy'};assert.equal(m.check(s).score,3);assert.equal(s.responses.transverse.transfer,'matter');
});
test('draft adapters preserve observations but restart animation paused',()=>{
 const s=setup();m.advance(s,3);s.responses.transverse.observation='My saved work';const saved=m.draft(s);assert.equal(saved.history,undefined);const restored=m.restore(JSON.parse(JSON.stringify(saved)));assert.equal(restored.responses.transverse.observation,'My saved work');assert(restored.paused&&restored.seen.transverse);near(restored.time,0);assert.equal(restored.history.length,1);
 const bad=m.restore({placed:['marker','bad'],amplitude:999,frequency:-1,marker:999,mode:'bad'});assert.deepEqual(bad.placed,[]);assert.equal(bad.amplitude,30);assert.equal(bad.frequency,.3);assert.equal(bad.marker,720);
});
