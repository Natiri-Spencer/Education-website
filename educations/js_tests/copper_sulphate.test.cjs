const {test}=require('node:test'),assert=require('node:assert/strict'),m=require('../static/educations/copper_sulphate_model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function setup(){const s=m.create();for(const[item,target]of [['stand','stand'],['clamp','clamp'],['tube1','tube1'],['salt','charge'],['beaker','bath'],['water','bath']])assert(!m.place(s,item,target).error);m.advance(s,1.5);for(const[item,target]of [['tube2','receiver'],['delivery','delivery'],['burner','burner']])assert(!m.place(s,item,target).error);return s;}
function cycle(s){if(!m.has(s,'delivery'))m.place(s,'delivery','delivery');assert(!m.heat(s).error);m.advance(s,12);assert.equal(s.hydration,0);m.disconnect(s);m.stop(s);m.advance(s,5);assert(!m.water(s,'charge').error);m.advance(s,3.5);}
test('all nine requested shelf items and two distinct test tubes are provided',()=>{
 assert.equal(Object.keys(m.items).length,9);for(const id of ['stand','clamp','tube1','tube2','delivery','beaker','burner','water','salt'])assert(m.items[id]);assert.match(m.items.beaker,/250 mL/);assert.match(m.items.salt,/5 g/);assert.match(m.items.delivery,/Right-angled/);
});
test('the procedure and apparatus drop positions lead to a complete setup',()=>{
 const s=m.create();const destinations={stand:'stand',clamp:'clamp',tube1:'tube1',salt:'charge',beaker:'bath',water:'bath',tube2:'receiver',delivery:'delivery',burner:'burner'};for(const[item,id]of Object.entries(destinations)){const t=m.targets[id];assert.equal(m.targetAt(t.x,t.y,item),id);assert(!m.place(s,item,id).error);if(item==='water')m.advance(s,1.5);}
 assert.deepEqual(m.setupIssues(s),[]);assert.equal(m.step(s),9);assert.equal(s.bath,100);assert(!s.placed.includes('water')&&!s.placed.includes('salt'));assert(m.place(s,'salt','charge').error);
});
test('apparatus and heating prerequisites reject incorrect operations',()=>{
 const s=m.create();assert(m.heat(s).error);assert(m.place(s,'clamp','clamp').error);assert(m.place(s,'tube1','tube1').error);assert(m.place(s,'tube2','receiver').error);assert(m.place(s,'delivery','delivery').error);assert(m.place(s,'salt','charge').error);assert(m.place(s,'water','burner').error);assert(m.place(s,'stand','receiver').error);assert.equal(m.targetAt(260,407,'salt'),null);
 const ready=setup();ready.bath=0;assert.match(m.heat(ready).error,/100 mL/);assert.equal(ready.heating,false);
});
test('gentle heating changes the original blue sample to white and collects colourless water',()=>{
 const s=setup();assert.deepEqual(m.colour(s),[35,126,211]);m.heat(s);m.advance(s,6);near(s.hydration,.5);assert(s.receiverWater>0&&s.receiverWater<1.8);assert(m.colour(s)[0]>35);m.advance(s,6);near(s.receiverWater,1.8);assert.equal(s.phase,'white');assert(s.heating&&s.whiteThisCycle);assert.deepEqual(m.colour(s),[239,243,246]);
});
test('water cannot be added to hot glass, a lit setup or a bunged heating tube',()=>{
 const s=setup();m.heat(s);m.advance(s,12);assert.match(m.water(s,'charge').error,/cool/);m.stop(s);assert.match(m.water(s,'charge').error,/cool/);m.advance(s,5);assert.match(m.water(s,'charge').error,/bung/);m.disconnect(s);assert(!m.water(s,'charge').error);assert(s.adding);
});
test('the same sample reverses from white back to blue and can undergo a second cycle',()=>{
 const s=setup();cycle(s);assert.equal(s.cycles,1);assert.equal(s.hydration,1);assert.equal(s.phase,'blue');assert(s.loaded&&!s.heating);assert(s.hot>0);assert.deepEqual(m.colour(s),[35,126,211]);cycle(s);assert.equal(s.cycles,2);near(s.receiverWater,3.6);assert(m.place(s,'salt','charge').error);
});
test('stopping early still permits rehydration but does not claim a fully observed cycle',()=>{
 const s=setup();m.heat(s);m.advance(s,3);m.stop(s);m.disconnect(s);m.advance(s,5);m.water(s,'charge');m.advance(s,4);assert.equal(s.hydration,1);assert.equal(s.cycles,0);assert.match(m.grade(s).error,/blue → white → blue/);
});
test('the receiver can be emptied safely for repeated experiments',()=>{
 const s=setup();s.receiverWater=9;assert.match(m.heat(s).error,/empty/);assert(m.empty(s).error);m.disconnect(s);assert(!m.empty(s).error);assert.equal(s.receiverWater,0);m.place(s,'delivery','delivery');assert(!m.heat(s).error);assert(m.empty(s).error);
});
test('only the colour-labelled reversible word equation is marked correct',()=>{
 const s=setup();assert.match(m.grade(s).error,/Complete/);cycle(s);assert.match(m.grade(s).error,/Choose/);assert.equal(Object.keys(m.equations).length,4);for(const[id,text]of Object.entries(m.equations)){assert.match(text,/\(blue\)/);assert.match(text,/\(white\)|\(black\)/);assert.match(text,/water \(colourless\)/);s.answer=id;assert.equal(m.grade(s).score,Number(id==='reversible'));}assert.match(m.equations.reversible,/hydrated.*blue.*⇌.*anhydrous.*white.*water/i);
});
test('restoring a mid-heating draft preserves the sample and switches the burner off',()=>{
 const s=setup();m.heat(s);m.advance(s,6);s.answer='reversible';const restored=m.restore(JSON.parse(JSON.stringify(s)));near(restored.hydration,.5);assert(restored.loaded);assert(!restored.heating&&!restored.adding);assert.equal(restored.phase,'cooling');assert.equal(restored.answer,'reversible');assert(restored.hot>0);assert(m.water(restored,'charge').error);
});
test('restored completed work preserves cycle count and rejects invalid values',()=>{
 const s=setup();cycle(s);const restored=m.restore(JSON.parse(JSON.stringify(s)));assert.equal(restored.cycles,1);assert(restored.loaded);const bad=m.restore({placed:['bad','tube1'],loaded:true,bath:999,hydration:-5,hot:NaN,cycles:-3,answer:'constructor'});assert.equal(bad.bath,100);assert.equal(bad.hydration,0);assert.equal(bad.hot,0);assert.equal(bad.cycles,0);assert.equal(bad.answer,'');
});
