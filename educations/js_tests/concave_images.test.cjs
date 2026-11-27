const {test}=require('node:test'),assert=require('node:assert/strict');
const model=require('../static/educations/concave_images_model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function setup(id,u){const s=model.create();s.placed=Object.keys(model.items);s.lit=true;model.choose(s,id);if(id!=='infinity')model.move(s,'slit',s.pole-u);return s;}
const cases=[['infinity',60,20,0,'F','real','inverted','point'],['beyond',60,30,-.5,'between','real','inverted','smaller'],['atC',40,40,-1,'C','real','inverted','same'],['between',30,60,-2,'beyond','real','inverted','larger'],['atF',20,null,null,'infinity','none','none','none'],['inside',10,-20,2,'behind','virtual','upright','larger']];
for(const[id,u,v,m,location,nature,orientation,size]of cases)test('correct geometry and independent notebook for '+id,()=>{
 const s=setup(id,u),o=model.optics(s);assert.equal(o.actual,id);assert.equal(o.v,v);assert.equal(o.m,m);assert.deepEqual(o.expected,{location,nature,orientation,size});
 if(o.real){model.move(s,'screen',s.pole-v);assert(model.optics(s).focused);}
 else{model.move(s,'screen',20);model.move(s,'screen',70);assert(!model.optics(s).focused);if(o.virtual)s.looked[id]=true;}
 s.responses[id]={observation:'My independent observation',location,nature,orientation,size};assert.equal(model.check(s).score,4);
 s.responses[id].size=size==='larger'?'same':'larger';assert.equal(model.check(s).score,3);assert.match(model.check(s).feedback,/Practice check 3\/4/);
});
test('virtual and focus cases never project onto any screen position',()=>{
 for(const[id,u]of [['inside',10],['atF',20]]){const s=setup(id,u);for(let screen=5;screen<=135;screen++){model.move(s,'screen',screen);const o=model.optics(s);assert(!o.focused&&!o.real);}}
});
test('learner must assemble, light, position, focus and observe before recording',()=>{
 const s=model.create();assert.match(model.check(s).error,/Collect/);s.placed=Object.keys(model.items);assert.match(model.check(s).error,/Light/);s.lit=true;s.candle=50;assert.match(model.check(s).error,/behind/);s.candle=32;
 model.choose(s,'atC');assert.match(model.check(s).error,/object-position case/);model.move(s,'slit',60);assert.match(model.check(s).error,/sharp/);model.move(s,'screen',60);assert.match(model.check(s).error,/observation/);s.responses.atC.observation='I saw an image';assert.match(model.check(s).error,/Select an answer/);
});
test('no-image conclusions require screen exploration and virtual viewing',()=>{
 const s=setup('inside',10);assert.match(model.check(s).error,/15 cm/);model.move(s,'screen',30);assert.match(model.check(s).error,/Look into mirror/);s.looked.inside=true;assert.match(model.check(s).error,/observation/);
});
test('selecting a finite case never assembles or positions the learner apparatus',()=>{
 const s=model.create();for(const c of model.cases){const old=[s.pole,s.slit,s.candle,s.screen];model.choose(s,c.id);assert.deepEqual([s.pole,s.slit,s.candle,s.screen],old);assert.deepEqual(s.placed,[]);}
});
test('linked source follows slit; physical movement is clamped and C/F snap is exact',()=>{
 const s=setup('atC',40);near(s.candle,52);model.move(s,'slit',79.8);near(model.optics(s).u,20);near(s.candle,72);s.linked=false;model.move(s,'slit',90);near(s.candle,72);model.move(s,'mirror',75);assert(s.pole>s.slit);model.move(s,'screen',999);assert.equal(s.screen,135);model.move(s,'screen',NaN);assert.equal(s.screen,135);
});
test('draft restoration preserves all six observations and rejects corrupt apparatus',()=>{
 const s=setup('inside',10);for(const c of model.cases){model.choose(s,c.id);s.responses[c.id].observation=c.label;}const restored=model.restore(JSON.parse(JSON.stringify(s)));for(const c of model.cases)assert.equal(restored.responses[c.id].observation,c.label);
 const bad=model.restore({pole:-100,slit:999,screen:999,placed:['bogus','mirror'],responses:{atC:{observation:'<script>text</script>'}},case:'bogus'});assert.equal(bad.pole,75);assert.equal(bad.screen,135);assert.deepEqual(bad.placed,['mirror']);assert.equal(bad.case,'beyond');
});
