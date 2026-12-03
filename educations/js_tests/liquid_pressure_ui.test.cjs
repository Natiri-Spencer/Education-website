const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const model=require('../static/educations/liquid_pressure_model.js');
class Element{
 constructor(){this.children=[];this.dataset={};this.value='';this.checked=false;this.disabled=false;this.classList={toggle(){}};}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];}
 setAttribute(name,value){this[name]=value;}
 addEventListener(){}
 insertRow(){const row=new Element();this.children.push(row);return row;}
 insertCell(){const cell=new Element();this.children.push(cell);return cell;}
}
async function app(draft){const elements=new Map(),data=new Map(),downloads=[];let nextFrame,clock=100;
 if(draft)data.set('grade8-liquid-pressure-v1-draft',JSON.stringify(draft));
 const get=id=>{if(!elements.has('lp-'+id))elements.set('lp-'+id,new Element());return elements.get('lp-'+id);};
 const window={LiquidPressure:model,LiquidPressureArt:{board:()=>'<svg></svg>',icon:()=>'<svg></svg>'},AcademyStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},NotebookPDF:{downloadSections:(...args)=>downloads.push(args)}};
 const context={window,document:{getElementById:id=>{get(id.slice(3));return elements.get(id);},createElement:()=>new Element(),createTextNode:text=>({textContent:text}),hidden:false},matchMedia:()=>({matches:false}),requestAnimationFrame:callback=>{nextFrame=callback;return 1;},Math,JSON,Number};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/educations/liquid_pressure_art.js'),'utf8'),context);
 await vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/educations/liquid_pressure.js'),'utf8'),context);
 return {get,data,downloads,advance:milliseconds=>{nextFrame(clock);for(let elapsed=0;elapsed<milliseconds;elapsed+=100){clock+=100;nextFrame(clock);}}};
}
test('learner can assemble, record a depth, download PDF and reset without losing evidence',async()=>{
 const {get,data,downloads}=await app();
 for(const button of get('shelf').children){button.onclick();get('place').onclick();}
 get('prediction').oninput({target:{value:'A deeper water column gives a stronger jet.'}});
 get('fill').onclick();get('release').onclick();get('step').onclick();
 assert.equal(get('record').disabled,false);
 get('observation').oninput({target:{value:'The jet leaves sideways and reaches the tray.'}});get('depth').value='30';get('record').onclick();
 let saved=JSON.parse(data.get('grade8-liquid-pressure-v1-draft'));assert.equal(saved.trials.length,1);
 assert.equal(get('record').disabled,true);get('download').onclick();assert.equal(downloads.length,1);
 assert.equal(downloads[0][2],'grade-8-liquid-pressure-notebook.pdf');
 assert.ok(JSON.stringify(downloads[0]).includes('The jet leaves sideways'));
 assert.match(get('trials').children[0].children[3].textContent,/p = hρg = 0.3 × 1000 × 9.8 ≈ 2940 Pa/);
 assert.ok(JSON.stringify(downloads[0]).includes('p = hρg'));
 assert.ok(JSON.stringify(downloads[0]).includes('20 cm below the water surface'));
 assert.equal(get('questions').children.length,5);
 get('reset').onclick();saved=JSON.parse(data.get('grade8-liquid-pressure-v1-draft'));
 assert.equal(saved.trials.length,1);assert.deepEqual(saved.collected,[]);assert.equal(saved.open,false);
});
test('step mode stops continuous movement but can still collect a valid reading',async()=>{
 const {get,data,advance}=await app();for(const b of get('shelf').children){b.onclick();get('place').onclick();}
 get('prediction').oninput({target:{value:'Water will push sideways.'}});get('still').checked=true;get('fill').onclick();get('release').onclick();
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).paused,true);
 assert.equal(get('record').disabled,false);get('record').onclick();assert.match(get('record-feedback').textContent,/Step 10 s/);
 get('step').onclick();assert.equal(get('record').disabled,false);
 assert.equal(get('pause').disabled,true);
 const pausedBoard=get('board').innerHTML;get('pause').onclick();advance(1000);
 assert.equal(get('board').innerHTML,pausedBoard,'Resume must not animate the vessel while step mode is enabled.');
 get('still').checked=false;get('still').onchange();assert.equal(get('pause').disabled,false);
 get('pause').onclick();advance(1000);assert.notEqual(get('board').innerHTML,pausedBoard);
});

test('restored taped draft explains the next step beside the record button and keeps observations',async()=>{
 const draft=model.create();draft.collected=Object.keys(model.items);draft.level=27;draft.prediction='A lower level gives a weaker jet.';draft.observation='The jet weakened.';
 const {get,data}=await app(draft);
 assert.equal(get('record').disabled,false);
 assert.match(get('record-hint').textContent,/holes are taped/);
 get('depth').value='20';get('record').onclick();
 assert.match(get('record-feedback').textContent,/Remove tape/);
 assert.equal(get('observation').value,draft.observation);
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).trials.length,0);
});

test('incorrect depth is explained at the notebook and can be corrected without losing a run',async()=>{
 const {get,data}=await app();for(const b of get('shelf').children){b.onclick();get('place').onclick();}
 get('prediction').oninput({target:{value:'The jet weakens as the water level falls.'}});
 get('fill').onclick();get('release').onclick();get('step').onclick();
 get('observation').oninput({target:{value:'Water leaves the hole sideways.'}});
 get('depth').value='40';get('record').onclick();
 assert.match(get('record-feedback').textContent,/subtract 10 cm/);
 assert.equal(get('depth')['aria-invalid'],'true');
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).trials.length,0);
 get('depth').value='30';get('depth').oninput();get('record').onclick();
 assert.match(get('record-feedback').textContent,/Run recorded/);
 assert.equal(get('depth')['aria-invalid'],'false');
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).trials.length,1);
 assert.equal(get('record').disabled,true);
});

test('attempting to record while flowing asks the learner to pause beside the button',async()=>{
 const {get,data}=await app();for(const b of get('shelf').children){b.onclick();get('place').onclick();}
 get('prediction').oninput({target:{value:'The jet flows sideways.'}});get('fill').onclick();get('release').onclick();get('step').onclick();get('pause').onclick();get('record').onclick();
 assert.match(get('record-feedback').textContent,/Pause and read/);
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).trials.length,0);
});

test('playback visibly lowers the SVG water surface, weakens the jet and freezes when paused',async()=>{
 const {get,advance}=await app();for(const b of get('shelf').children){b.onclick();get('place').onclick();}
 get('prediction').oninput({target:{value:'The water level will fall.'}});get('fill').onclick();get('release').onclick();
 const surface=()=>Number(get('board').innerHTML.match(/id="lp-water-fill" x="273" y="([^"]+)"/)[1]);
 const start=surface();advance(2000);
 assert.ok(surface()>start+5,'Water should visibly fall by more than 1 cm in two seconds of playback.');
 assert.match(get('board').innerHTML,/Start: 40 cm/);
 assert.match(get('board').innerHTML,/Level dropped/);
 assert.match(get('board').innerHTML,/Time ×30/);
 get('pause').onclick();const paused=get('board').innerHTML;advance(2000);assert.equal(get('board').innerHTML,paused);
 get('pause').onclick();advance(1000);assert.ok(surface()>start+5);
 advance(90000);assert.equal(surface(),330,'Drainage stops at the hole, leaving the water below it.');
 assert.ok(!get('board').innerHTML.includes('stroke="#168cc3"'),'Jet disappears once the water reaches the hole.');
});

function evidenceDraft(){
 const draft=model.create();for(const id of Object.keys(model.items))model.place(draft,id);
 draft.prediction='Water pressure increases with depth.';draft.observation='The deeper water produces a stronger jet.';
 for(const [target,mode]of [[40,'depth'],[20,'depth'],[30,'directions']]){
  model.seal(draft);model.setMode(draft,mode);draft.target=target;model.fill(draft);model.release(draft);model.tick(draft,1);draft.paused=true;model.record(draft,Math.round(model.values(draft).depth));
 }
 return draft;
}
function chooseAnswer(get,id,value){
 const question=get('questions').children[Object.keys(model.questions).indexOf(id)];
 const input=question.children.slice(1).map(label=>label.children[0]).find(input=>input.value===value);
 input.onchange();
}
test('check errors are visible next to answers and preserve selections without recording a false score',async()=>{
 const {get,data}=await app();for(const[id,q]of Object.entries(model.questions))chooseAnswer(get,id,q.correct);
 get('check').onclick();
 assert.match(get('feedback').textContent,/depths at least 5 cm apart/);
 assert.match(get('feedback').textContent,/Both sides/);
 const saved=JSON.parse(data.get('grade8-liquid-pressure-v1-draft'));
 assert.equal(Object.keys(saved.answers).length,5);assert.equal(saved.checks.length,0);
});
test('incomplete quiz identifies unanswered questions beside the check button',async()=>{
 const {get,data}=await app(evidenceDraft());
 for(const[id,q]of Object.entries(model.questions))if(id!=='calculation')chooseAnswer(get,id,q.correct);
 get('check').onclick();assert.match(get('feedback').textContent,/Unanswered: 5/);
 assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).checks.length,0);
});
test('check records a score, avoids duplicate clicks and saves a corrected answer',async()=>{
 const {get,data}=await app(evidenceDraft());for(const[id,q]of Object.entries(model.questions))chooseAnswer(get,id,q.correct);
 chooseAnswer(get,'calculation','centimetres');get('check').onclick();
 assert.match(get('feedback').textContent,/4\/5/);assert.match(get('feedback').textContent,/1960 Pa/);
 get('check').onclick();assert.equal(JSON.parse(data.get('grade8-liquid-pressure-v1-draft')).checks.length,1);
 chooseAnswer(get,'calculation','correct');assert.match(get('feedback').textContent,/Answers changed and saved/);
 get('check').onclick();assert.match(get('feedback').textContent,/5\/5/);
 const saved=JSON.parse(data.get('grade8-liquid-pressure-v1-draft'));assert.equal(saved.checks.length,2);
 assert.equal(saved.checks[1].answers.calculation,'correct');assert.equal(get('checks').children.length,2);
 const restored=await app(saved);assert.equal(restored.get('checks').children.length,2);
});
