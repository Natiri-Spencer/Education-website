const {test}=require('node:test');
const assert=require('node:assert/strict');
const {layout,analyze,grade}=require('../static/educations/electrical_model.js');

function circuit(overrides={}) {
    const s={method:'simple',bulbs:'series',cells:'series',current:'main',voltage:'source',closed:true,...overrides};
    const b=layout(s);s.placed=Object.keys(b.parts).concat('wires');s.wires=b.pairs.concat([['v+',b.voltageTarget[0]],['v-',b.voltageTarget[1]]]);return s;
}
const near=(value,expected)=>assert(Math.abs(value-expected)<1e-10,`${value} != ${expected}`);
test('simple circuit closes, lights a bulb, and measures 0.30 A and 3 V',()=>{
    const m=analyze(circuit());assert(m.ready&&m.on&&m.voltageConnected);near(m.current,.3);near(m.volts,3);assert.equal(m.brightness,'bright');
});
test('opening the switch stops current but preserves source voltage',()=>{
    const m=analyze(circuit({closed:false}));assert(m.ready&&!m.on);near(m.current,0);near(m.volts,3);assert.equal(m.brightness,'off');
    near(analyze(circuit({closed:false,voltage:'b1'})).volts,0);
});
test('two series bulbs carry equal current and share the source voltage',()=>{
    for(const voltage of ['b1','b2']){const m=analyze(circuit({method:'bulbs',bulbs:'series',voltage}));near(m.current,.15);near(m.volts,1.5);near(m.bulbCurrent,.15);assert.equal(m.brightness,'dim');near(m.relativePower,.25);}
});
test('parallel bulbs have full source voltage; total current is the branch sum',()=>{
    const total=analyze(circuit({method:'bulbs',bulbs:'parallel',voltage:'b1'}));near(total.current,.6);near(total.volts,3);assert.equal(total.brightness,'bright');
    for(const current of ['b1','b2']){const branch=analyze(circuit({method:'bulbs',bulbs:'parallel',current,voltage:current}));assert(branch.ready);near(branch.current,.3);near(branch.volts,3);near(total.current,2*branch.current);}
});
test('matched parallel cells retain one-cell voltage and load current',()=>{
    const single=analyze(circuit({method:'cells',cells:'single'})),parallel=analyze(circuit({method:'cells',cells:'parallel'})),series=analyze(circuit({method:'cells',cells:'series'}));
    near(single.volts,1.5);near(parallel.volts,1.5);near(series.volts,3);near(single.current,.15);near(parallel.current,.15);near(series.current,.3);assert.equal(parallel.brightness,'dim');assert.equal(series.brightness,'bright');
});
test('an incomplete return wire cannot light a bulb or register current',()=>{
    const s=circuit();s.wires=s.wires.filter(pair=>!pair.includes('b1-'));const m=analyze(s);assert(!m.ready&&!m.on);assert.equal(m.current,null);assert.equal(m.brightness,'off');
});
test('an ammeter connected across the cells is rejected',()=>{
    const s=circuit();s.wires.push(['a+','c1+'],['a-','c2-']);const m=analyze(s);assert(m.fault);assert(!m.on);assert.equal(m.current,null);
});
test('reversed voltmeter probes give a signed voltage without disturbing current',()=>{
    const s=circuit();s.wires=s.wires.filter(pair=>!pair.some(id=>id.startsWith('v')));s.wires.push(['v+','c2-'],['v-','c1+']);const m=analyze(s);assert(m.on&&m.voltageConnected);near(m.volts,-3);near(m.current,.3);
});
test('voltmeter leads must span the selected measurement target',()=>{
    const s=circuit({method:'bulbs',bulbs:'series',voltage:'b1'});s.wires=s.wires.filter(pair=>!pair.some(id=>id.startsWith('v')));s.wires.push(['v+','c1+'],['v-','c2-']);const m=analyze(s);assert(m.on);assert(!m.voltageConnected);near(m.volts,3);
});
test('voltmeter is optional for lighting, and does not change load current',()=>{
    const s=circuit();s.placed=s.placed.filter(id=>id!=='voltmeter');s.wires=s.wires.filter(pair=>!pair.some(id=>id.startsWith('v')));const m=analyze(s);assert(m.on);near(m.current,.3);assert.equal(m.volts,null);
});
test('electrically equivalent junction wiring is accepted',()=>{
    const s=circuit({method:'bulbs',bulbs:'parallel'});s.wires=s.wires.filter(pair=>!(pair.includes('a-')&&pair.includes('b2+')));s.wires.push(['b1+','b2+']);const m=analyze(s);assert(m.on);near(m.current,.6);
});
test('a disconnected spare cell does not block a good one-cell circuit, while crossed cells remain faults',()=>{
    const s=circuit({method:'cells',cells:'parallel'});s.wires=s.wires.filter(pair=>!(pair.includes('c1+')&&pair.includes('c2+')));assert(analyze(s).on);near(analyze(s).board.sourceV,1.5);s.wires.push(['c1+','c2-']);assert(analyze(s).fault);
});
test('notebook grading allows two-decimal readings and gives corrections',()=>{
    const m=analyze(circuit());assert.equal(grade(m,{current:'.30',voltage:'3.00',brightness:'bright'}),'3/3. Correct.');const wrong=grade(m,{current:'.6',voltage:'1.5',brightness:'dim'});assert(wrong.startsWith('0/3.'));assert(wrong.includes('Current: 0.30 A.'));assert(wrong.includes('Voltage: 3.00 V.'));assert(wrong.includes('Brightness: bright.'));
});

test('learner can change component order, reverse non-polarised bulbs and move or rotate apparatus',()=>{
    const s=circuit({method:'bulbs',bulbs:'series',voltage:'b2',positions:{b1:{x:120,y:360},b2:{x:500,y:360},switch:{x:700,y:150}},rotations:{b2:90,c1:180}});
    s.wires=[['c1-','c2+'],['c1+','b2-'],['b2+','s2'],['s1','b1+'],['b1-','a+'],['a-','c2-'],['v+','b2-'],['v-','b2+']];
    const m=analyze(s);assert(m.ready&&m.on);near(m.current,.15);near(m.volts,1.5);assert.equal(m.board.parts.b2.x,500);near(m.board.ports['b2+'].x,462);
});
test('ammeter can go in the return route rather than a preset position',()=>{
    const s=circuit();s.wires=[['c1-','c2+'],['c1+','b1-'],['b1+','s2'],['s1','a+'],['a-','c2-'],['v+','c1+'],['v-','c2-']];
    const m=analyze(s);assert(m.ready&&!m.ammeterReversed);near(m.current,.3);
});
test('physical series or parallel wiring and ammeter branch override challenge choices',()=>{
    const s=circuit({method:'bulbs',bulbs:'series'});s.bulbs='parallel';assert(analyze(s).ready);assert.equal(analyze(s).board.bulbMode,'series');
    const b=circuit({method:'bulbs',bulbs:'parallel',current:'b1'});b.current='b2';assert(analyze(b).ready);assert.equal(analyze(b).board.branch,'b1');
});
test('a load connection to the series-cell midpoint cannot bypass one cell through the switch',()=>{
    const s=circuit();s.wires=[['c1-','c2+'],['c1+','s1'],['s2','c1-'],['c1-','b1+'],['b1-','a+'],['a-','c2-'],['v+','c1+'],['v-','c2-']];
    const m=analyze(s);assert(m.fault&&!m.on);
});
test('explicit inspection checks spacing and meter polarity without prescribing a layout',()=>{
    const {inspect}=require('../static/educations/electrical_model.js');
    const s=circuit({positions:{c1:{x:100,y:150},c2:{x:300,y:150},switch:{x:500,y:150},ammeter:{x:700,y:150},b1:{x:100,y:370},voltmeter:{x:500,y:370}}});
    assert(inspect(s).passed);s.positions.c2={x:100,y:150};assert(inspect(s).warnings.some(s=>s.includes('Leave space')));s.positions.c2={x:300,y:150};s.wires=s.wires.map(pair=>pair.map(id=>id==='a+'?'a-':id==='a-'?'a+':id));assert(inspect(s).warnings.some(s=>s.includes('Reverse the ammeter')));
});

test('all component orders and either bulb orientation give the same series readings',()=>{
    function permutations(a){return a.length?a.flatMap((item,i)=>permutations(a.filter((_,j)=>i!==j)).map(rest=>[item,...rest])):[[]];}
    for(const order of permutations(['switch','ammeter','b1','b2']))for(let flip=0;flip<8;flip++){
        const ports={switch:flip&4?['s2','s1']:['s1','s2'],ammeter:['a+','a-'],b1:flip&1?['b1-','b1+']:['b1+','b1-'],b2:flip&2?['b2-','b2+']:['b2+','b2-']};
        const s=circuit({method:'bulbs',bulbs:'series'});s.wires=[['c1-','c2+']];let last='c1+';for(const id of order){s.wires.push([last,ports[id][0]]);last=ports[id][1];}s.wires.push([last,'c2-'],['v+','c1+'],['v-','c2-']);const m=analyze(s);assert(m.ready&&m.on,order.join(','));near(m.current,.15);near(m.volts,3);
    }
});
test('parallel main ammeter and switch can both be placed in the return path',()=>{
    const s=circuit({method:'bulbs',bulbs:'parallel'});s.wires=[['c1-','c2+'],['c1+','b1+'],['b1+','b2-'],['b1-','b2+'],['b2+','a+'],['a-','s2'],['s1','c2-'],['v+','c1+'],['v-','c2-']];const m=analyze(s);assert(m.ready&&m.on);near(m.current,.6);near(m.volts,3);
});
test('series cell pack may be built in either cell order',()=>{
    const s=circuit();s.wires=[['c2-','c1+'],['c2+','s1'],['s2','a+'],['a-','b1+'],['b1-','c1-'],['v+','c2+'],['v-','c1-']];const m=analyze(s);assert(m.ready&&m.on);near(m.current,.3);near(m.volts,3);
});


test('ten collected wires support every required arrangement',()=>{
 const engine=require('../static/educations/electrical_model.js');
 assert.equal(engine.leads.length,10);

 for(const settings of [{method:'simple'},{method:'bulbs',bulbs:'series'},{method:'bulbs',bulbs:'parallel'},{method:'bulbs',bulbs:'parallel',current:'b1'},{method:'bulbs',bulbs:'parallel',current:'b2'},{method:'cells',cells:'series'},{method:'cells',cells:'parallel'},{method:'cells',cells:'single'}]){
  const s=circuit(settings);s.leadIds=[];s.collectedLeads=engine.leads.map(l=>l.id);
  for(const [a,b] of s.wires){const id=engine.allocateLead(s,a,b);assert(id,JSON.stringify(settings));assert(!s.leadIds.includes(id));s.leadIds.push(id);}
  assert(s.leadIds.filter(id=>id.startsWith('wire-')).length<=10);
  const result=analyze(s);assert(result.ready&&result.on&&result.voltageConnected);
 }
});
test('only collected wires can connect and disconnected wires can be reused',()=>{
 const engine=require('../static/educations/electrical_model.js'),s=circuit();s.leadIds=[];s.collectedLeads=['wire-2','wire-10'];
 assert.equal(engine.allocateLead(s,'c1+','s1','wire-1'),null);
 assert.equal(engine.allocateLead(s,'c1+','s1'),'wire-2');s.leadIds.push('wire-2');
 assert.equal(engine.allocateLead(s,'a+','s1'),'wire-10');s.leadIds.push('wire-10');
 assert.equal(engine.allocateLead(s,'c1+','s1'),null);
 s.leadIds.splice(0,1);assert.equal(engine.allocateLead(s,'c1+','s1'),'wire-2');
});


test('individual loose-wire plugs attach independently without creating a connection early',()=>{
 const engine=require('../static/educations/electrical_model.js'),s=circuit();s.closed=false;s.wires=[];s.leadIds=[];s.collectedLeads=['wire-1'];
 assert.equal(engine.attachEnd(s,'wire-2',0,'c1+'),null);
 assert.deepEqual(engine.attachEnd(s,'wire-1',0,'c1+'),['c1+',null]);assert.equal(s.wires.length,0);
 assert.equal(engine.attachEnd(s,'wire-1',1,'c1+'),null);
 assert.deepEqual(engine.attachEnd(s,'wire-1',1,'s1'),['c1+','s1']);
 s.closed=true;assert.equal(engine.attachEnd(s,'wire-1',0,'c2-'),null);
});


test('one cell lights two actual series or parallel bulbs with no meters',()=>{
 const engine=require('../static/educations/electrical_model.js');
 for(const id of ['c1','c2'])for(const mode of ['series','parallel']){
  const s={method:'bulbs',bulbs:mode==='series'?'parallel':'series',cells:'series',current:'main',voltage:'source',closed:true,placed:[id,'b1','b2','switch','wires'],wires:mode==='series'?[[id+'+','s1'],['s2','b1+'],['b1-','b2+'],['b2-',id+'-']]:[[id+'+','s1'],['s2','b1+'],['b1+','b2+'],['b1-','b2-'],['b2-',id+'-']]};
  const m=engine.analyze(s);assert(m.on);assert(engine.inspect(s).passed);assert.equal(m.board.cellCount,1);assert.equal(m.board.bulbMode,mode);near(m.bulbVoltage,mode==='series'?.75:1.5);assert.equal(m.current,null);assert.equal(m.volts,null);assert(m.bulbs.b1.on&&m.bulbs.b2.on);
  assert.match(engine.grade(m,{current:'0',voltage:'0',brightness:'dim'}),/Connect both meters/);
  s.closed=false;assert(!engine.analyze(s).bulbs.b1.on);
 }
});
test('unused apparatus stays unlit and does not block a complete minimal circuit',()=>{
 const s={method:'bulbs',bulbs:'parallel',cells:'series',current:'main',voltage:'source',closed:true,placed:['c1','c2','b1','b2','switch','ammeter','voltmeter','wires'],wires:[['c1+','s1'],['s2','b2+'],['b2-','c1-']]};
 const m=analyze(s);assert(m.on);assert(m.bulbs.b2.on);assert(!m.bulbs.b1.on);assert.equal(m.current,null);assert.equal(m.board.bulbMode,'single');
 s.wires.pop();assert(!analyze(s).on);
 s.wires.push(['s2','c1-']);assert(analyze(s).fault);assert(!analyze(s).on);
});
