const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../static/educations/grade9_bearings_model.js');
const O={label:'O',east:0,north:0};
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} differs from ${b}`);

test('a new learner gets blank paper without any predefined location',()=>{
 assert.deepEqual(M.initial().points,[]);assert.equal(M.initial().from,'');assert.equal(M.initial().to,'');
});

test('true bearings start at north and increase clockwise through all quadrants',()=>{
 for(const [east,north,angle] of [[0,1,0],[1,1,45],[1,0,90],[1,-1,135],[0,-1,180],[-1,-1,225],[-1,0,270],[-1,1,315]])close(M.bearing(O,{east,north}),angle);
 assert.throws(()=>M.bearing(O,O),/different locations/);
});
test('every whole-degree compass bearing round-trips to the correct true bearing',()=>{
 for(let angle=0;angle<360;angle++)close(M.parseCompass(M.compass(angle)),angle);
 assert.equal(M.compass(300),'N60°W');assert.equal(M.compass(135),'S45°E');
 assert.equal(M.trueText(359.7),'000°');assert.equal(M.trueText(5),'005°');
});
test('the protractor inner scale measures the angle from north or south in each quadrant',()=>{
 for(const [trueBearing,inner] of [[0,0],[45,45],[90,90],[135,45],[180,0],[225,45],[270,90],[300,60],[315,45]])close(M.quadrantAngle(trueBearing),inner);
});
test('compass input accepts quadrant notation and rejects invalid angles and notation',()=>{
 close(M.parseCompass(' s 30 ° w '),210);close(M.parseCompass('n45e'),45);close(M.parseCompass('W'),270);
 for(const input of ['N91E','E45N','N-5W','NE','NInfinityE','<script>'])assert.equal(M.parseCompass(input),null);
});
test('the learner can locate A, B and C from bearing and distance',()=>{
 const chosen=[{label:'A',distance:6,bearing:45},{label:'B',distance:4,bearing:135},{label:'C',distance:5,bearing:300}];
 const points=[O,...chosen.map(task=>({label:task.label,...M.project(O,task.distance,task.bearing)}))];
 assert.equal(points.length,4);assert.equal(M.pairs(points).length,12);
 for(const task of chosen){const p=points.find(p=>p.label===task.label);close(M.distance(O,p),task.distance);close(M.bearing(O,p),task.bearing);assert(M.inside(M.toPaper(p,1)));}
 for(const pair of M.pairs(points)){
  const a=points.find(p=>p.label===pair.from),b=points.find(p=>p.label===pair.to),angle=M.bearing(a,b);
  assert(M.check(points,a.label,b.label,M.trueText(angle).replace('°',''),M.compass(angle)).ok);
  close(M.difference(M.bearing(b,a),angle),180);
 }
});
test('scale converts ground kilometres to drawing centimetres and preserves direction',()=>{
 const point=M.project(O,6,45),a=M.toPaper(point,1),b=M.toPaper(point,2);
 close(Math.hypot(a.x-M.PAPER.x,a.y-M.PAPER.y)/M.PAPER.cm,6);
 close(Math.hypot(b.x-M.PAPER.x,b.y-M.PAPER.y)/M.PAPER.cm,3);
 for(const scale of [1,2]){const recovered=M.fromPaper(M.toPaper(point,scale),scale);close(recovered.east,point.east);close(recovered.north,point.north);close(M.bearing(O,recovered),45);}
});
test('grading requires three-digit true bearings and the correct compass quadrant',()=>{
 const points=[O,{label:'A',east:1,north:1}];
 assert(M.check(points,'O','A','045','N45E').ok);
 assert(!M.check(points,'O','A','45','N45E').ok);
 assert(!M.check(points,'O','A','360','N45E').ok);
 assert(!M.check(points,'O','A','045','N45W').ok);
 assert(!M.check(points,'O','O','000','N').ok);
 assert(M.check(points,'A','O','225','S45W').ok);
});
test('north readings are circular and tolerate a whole-degree reading across zero',()=>{
 const points=[O,{label:'A',...M.project(O,5,359.5)}];
 assert(M.check(points,'O','A','000','N').ok);
 close(M.difference(359,1),2);close(M.normalize(-45),315);
});
test('protractor alignment requires both the correct centre and north baseline',()=>{
 const origin=M.toPaper(O);
 assert(M.aligned({...origin,zero:0},origin));
 assert(!M.aligned({x:origin.x+20,y:origin.y,zero:0},origin));
 assert(!M.aligned({...origin,zero:90},origin));
 assert(M.aligned({...origin,zero:359.5},origin));
});
test('saved drawings restore locations, measured bearings, lines and private notes',()=>{
 const state=M.initial();state.points.push(O,{label:'A',east:1,north:1});state.lines=[['O','A']];state.from='O';state.to='A';state.notes='I measured from north.';
 state.records=[{from:'O',to:'A',trueBearing:45,compassBearing:'N45E',scale:1}];
 const restored=M.restore(JSON.parse(JSON.stringify(state)));
 assert.deepEqual(restored,state);
});
test('invalid or coincident saved locations and forged answers are rejected',()=>{
 for(const point of [{label:'O',east:1,north:1},{label:'A',east:0,north:0},{label:'<img>',east:1,north:1},{label:'A',east:NaN,north:1}]){
  const state=M.initial();state.points.push(O,point);assert.deepEqual(M.restore(state),M.initial());
 }
 const state=M.initial();state.points.push(O,{label:'A',east:1,north:1});state.records=[{from:'O',to:'A',trueBearing:315,compassBearing:'N45W'}];
 assert.equal(M.restore(state).records.length,0);
});
