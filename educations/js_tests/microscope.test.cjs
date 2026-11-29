const {test}=require('node:test'),assert=require('node:assert/strict');
const m=require('../static/educations/microscope_model.js');
const complete=(dx=0,dy=0)=>Object.fromEntries(m.parts.map(p=>[p.id,{x:p.x+dx,y:p.y+dy}]));
test('individual fits use the base reference and the same tolerances as the final check',()=>{
 assert.equal(m.isFitted('arm',{arm:{x:465,y:300}}),false);
 for(const [dx,dy] of [[0,0],[90,25],[-60,-20]]){
  const positions=complete(dx,dy);
  for(const part of m.parts){
   assert.equal(m.isFitted(part.id,positions),true);
   if(part.id==='base')continue;
   positions[part.id].x+=part.tolerance;
   assert.equal(m.isFitted(part.id,positions),true);
   positions[part.id].x+=.1;
   assert.equal(m.isFitted(part.id,positions),false);
   assert.equal(m.inspect(positions).score,11);
   positions[part.id]={x:part.x+dx,y:part.y+dy};
  }
  positions.base.x+=100;
  assert.equal(m.isFitted('arm',positions),false);
 }
});
test('all twelve separately modelled microscope parts fit without a fixed bench destination',()=>{
 assert.equal(m.parts.length,12);assert.equal(new Set(m.parts.map(p=>p.id)).size,12);
 for(const [x,y] of [[0,0],[90,25],[-60,-20]])assert.deepEqual(m.inspect(complete(x,y)),{passed:true,score:12,total:12});
});
test('missing and misplaced parts fail checking without returning placement hints',()=>{
 assert.deepEqual(m.inspect({}),{passed:false,score:0,total:12});
 const positions=complete();delete positions.eyepiece;
 assert.deepEqual(m.inspect(positions),{passed:false,score:11,total:12});
 positions.eyepiece={x:650,y:420};assert.equal(m.inspect(positions).passed,false);
 [positions.stage,positions.clips]=[positions.clips,positions.stage];assert(m.inspect(positions).score<11);
 assert(!('hint' in m));assert(!('destination' in m.inspect(positions)));
});
test('recovery preserves learner mistakes, rejects malformed positions and keeps parts reachable',()=>{
 const positions=complete();positions.eyepiece={x:600,y:400};
 assert.deepEqual(m.restore(positions),positions);assert.deepEqual(m.restore({head:{x:NaN,y:20},base:null}),{});
 for(const part of m.parts){
  const [x,y,w,h]=part.bounds;
  for(const point of [{x:-900,y:-900},{x:1900,y:1900}]){
   const p=m.clamp(part.id,point);assert(p.x+x>=8&&p.y+y>=8&&p.x+x+w<=792&&p.y+y+h<=552);
  }
 }
});
