const {test}=require('node:test'),assert=require('node:assert/strict');
const m=require('../static/educations/curved_mirrors_model.js');
function focused(){const s=m.create();s.placed=Object.keys(m.items);s.rule=100;s.screen=Math.round((s.mirror-m.optics(s).image)*10)/10;s.observation='A small, sharp, inverted tree image.';const o=m.optics(s);s.readings={pole:o.poleReading.toFixed(1),screen:o.screenReading.toFixed(1),estimate:o.distance.toFixed(1),reason:'parallel'};return s;}
test('a finite distant object forms a real image just beyond the concave mirror focus',()=>{
 const s=focused(),o=m.optics(s);assert(o.sharp&&o.canRecord);assert(o.image>20&&o.image<20.2);assert(Math.abs(o.image-1/(1/20-1/3000))<1e-10);
 for(const id of Object.keys(m.objects)){s.object=id;const o=m.optics(s);assert(o.image>20&&o.image<20.2);}
});
test('learner must assemble apparatus and find focus; a rule is not required to see the image',()=>{
 const s=m.create();assert(!m.optics(s).visible);s.placed=['object','mirror','screen'];assert(m.optics(s).visible);assert.match(m.check(s).error,/four apparatus/);
 s.placed.push('rule');assert(!m.optics(s).sharp);s.screen=110;assert(!m.optics(s).inFront);assert.match(m.check(s).error,/in front/);
});
test('focusing and alignment affect the projected image rather than automatically placing the screen',()=>{
 const s=focused();m.move(s,'screen',s.screen-5);assert(m.optics(s).blur>10);assert(!m.optics(s).sharp);
 const aligned=focused();m.move(aligned,'height',20);assert(!m.optics(aligned).visible);m.move(aligned,'height',0);assert(m.optics(aligned).sharp);m.move(aligned,'aim',1.5);assert(!m.optics(aligned).sharp);
});
test('recording checks actual rule readings, subtraction, observation and repeat trials',()=>{
 const s=focused();assert(!m.check(s).error);s.readings.pole='9';assert.match(m.check(s).error,/rule again/);s.readings.pole='0';s.readings.estimate='50';assert.match(m.check(s).error,/subtracting/);
 s.readings.estimate='20.1';s.lastRecorded=s.revision;assert.match(m.check(s).error,/another trial/);m.move(s,'screen',s.screen-1);m.move(s,'screen',s.screen+1);assert(!m.check(s).error);
});
test('nonzero pole readings still give the same estimate and markers must be on the physical scale',()=>{
 const s=focused();m.move(s,'rule',105);const o=m.optics(s);s.readings.pole='5';s.readings.screen=o.screenReading.toFixed(1);assert(!m.check(s).error);
 m.move(s,'rule',95);assert.match(m.check(s).error,/within its scale/);
});
test('saved partial work restores without replacing a learners wrong arrangement',()=>{
 const s=m.create();s.placed=['screen','rule'];s.screen=105;s.prediction='It will be inverted.';s.readings.estimate='42';assert.deepEqual(m.restore(s),s);
 const broken=m.restore({placed:['mirror','bad'],screen:Infinity,mirror:900,revision:-2});assert.deepEqual(broken.placed,['mirror']);assert.equal(broken.mirror,112);assert.equal(broken.screen,65);assert.equal(broken.revision,0);
});
test('mean uses the last three valid trial estimates and never invents missing trials',()=>{
 assert.equal(m.mean([{estimate:20}]),null);assert(Math.abs(m.mean([{estimate:99},{estimate:20.1},{estimate:20},{estimate:20.2}])-20.1)<1e-10);
});
