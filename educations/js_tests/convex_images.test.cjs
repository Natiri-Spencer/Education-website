const {test}=require('node:test'),assert=require('node:assert/strict');
const concave=require('../static/educations/concave_images_model.js'),model=concave.convexModel;
function setup(id,u){const s=model.create();s.placed=Object.keys(model.items);s.lit=true;model.choose(s,id);if(id!=='infinity')model.move(s,'slit',s.pole-u);return s;}
for(const[id,u,v,m]of [['infinity',60,-20,0],['beyond',60,-15,.25],['atC',40,-40/3,1/3],['between',30,-12,.4],['atF',20,-10,.5],['inside',10,-20/3,2/3]])test('convex '+id+' gives the correct virtual image and notebook feedback',()=>{
 const s=setup(id,u),o=model.optics(s);assert.equal(o.actual,id);assert(Math.abs(o.v-v)<1e-10);assert(Math.abs(o.m-m)<1e-10);assert(o.virtual&&!o.real&&!o.focused);assert.deepEqual(o.expected,{location:id==='infinity'?'F':'betweenPF',nature:'virtual',orientation:'upright',size:id==='infinity'?'point':'smaller'});
 for(let screen=5;screen<=135;screen+=5){model.move(s,'screen',screen);assert(!model.optics(s).focused);}
 assert.match(model.check(s).error,/Look into mirror/);s.looked[id]=true;s.responses[id]={observation:'My observation of the convex image',...o.expected};assert.equal(model.check(s).score,4);s.responses[id].orientation='inverted';assert.equal(model.check(s).score,3);
});
test('moving a finite object closer increases the convex image size while keeping it diminished',()=>{
 let previous=0;for(const u of [90,60,40,30,20,10,1]){const o=model.optics(setup('inside',u));assert(o.m>previous&&o.m<1);assert(o.v>-20&&o.v<0);previous=o.m;}
});
test('convex object guides are not mislabelled as real F and C in front of the mirror',()=>{
 assert(model.items.mirror==='Convex mirror');assert.equal(model.cases.length,6);assert.match(model.cases.find(c=>c.id==='atF').label,/20 cm/);assert.match(model.cases.find(c=>c.id==='atC').label,/40 cm/);assert.match(model.choices.location.betweenPF,/behind/);
});
test('convex setup still requires collection, illumination, positioning and screen exploration',()=>{
 const s=model.create();assert.match(model.check(s).error,/Collect/);s.placed=Object.keys(model.items);assert.match(model.check(s).error,/Light/);s.lit=true;model.choose(s,'atF');assert.match(model.check(s).error,/20 cm and 40 cm guides/);model.move(s,'slit',80);assert.match(model.check(s).error,/15 cm/);
});
test('shared controls preserve concave physics and keep both notebook drafts independent',()=>{
 const a=concave.create(),b=model.create();a.placed=Object.keys(concave.items);b.placed=Object.keys(model.items);a.lit=b.lit=true;assert.equal(concave.optics(a).v,30);assert.equal(model.optics(b).v,-15);model.choose(b,'inside');b.responses.inside.observation='Convex note';const restored=model.restore(JSON.parse(JSON.stringify(b)));assert.equal(restored.responses.inside.observation,'Convex note');assert.equal(a.responses.inside,undefined);assert.equal(model.optics(restored).expected.size,'smaller');
});
