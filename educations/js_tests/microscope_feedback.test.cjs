const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const model=require('../static/educations/microscope_model.js');
const source=fs.readFileSync(require.resolve('../static/educations/microscope.js'),'utf8');

async function lab({audio=true,draft={}}={}){
 const elements=new Map();
 function element(){return {value:'',textContent:'',dataset:{},style:{},children:[],append(...children){this.children.push(...children);},setAttribute(){},addEventListener(){},querySelectorAll(){return [];},setPointerCapture(){},focus(){}};}
 const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
 const board=get('micro-board');board.createSVGPoint=()=>({matrixTransform(){return {x:this.x,y:this.y};}});board.getScreenCTM=()=>({inverse(){return {};}});
 let clicks=0;
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
 class AudioContext{
  constructor(){this.currentTime=0;this.state='suspended';}
  resume(){this.state='running';return Promise.resolve();}
  createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){clicks++;},stop(){this.onended();}};}
  createGain(){return {gain:param,connect(){},disconnect(){}};}
 }
 const window={MicroscopeModel:model,MicroscopeArt:{defs:()=>'',draw:()=>'',preview:()=>''},Grade7Notebooks:{catalogue:[{id:'microscope'}],rows:()=>[],render(){}},...(audio?{AudioContext}:{})};
 await vm.runInNewContext(source,{window,document:{getElementById:get,createElement:element},localStorage:{getItem:()=>JSON.stringify(draft),setItem(){}},performance:{now:()=>0}});
 const select=id=>{get('micro-selection').value=id;get('micro-selection').onchange();};
 const drop=(id,x,y)=>board.ondrop({preventDefault(){},dataTransfer:{getData:()=>`micro:${id}`},clientX:x,clientY:y});
 const nudge=key=>board.onkeydown({key,preventDefault(){}});
 const drag=(id,x,y)=>{
  select(id);board.onpointerdown({target:{closest:()=>({dataset:{microPart:id}})},clientX:x,clientY:y,pointerId:1});
  return (x,y)=>{board.onpointermove({clientX:x,clientY:y});board.onpointerup();};
 };
 return {get,drop,select,nudge,drag,clicks:()=>clicks};
}

test('correct placement clicks once; mistakes stay adjustable and never count as fitted',async()=>{
 const l=await lab();
 l.drop('arm',465,300);assert.equal(l.clicks(),0);assert.match(l.get('micro-feedback').textContent,/base first/);
 l.drop('base',380,455);assert.equal(l.clicks(),1);
 l.drop('eyepiece',650,420);assert.equal(l.clicks(),1);assert.match(l.get('micro-feedback').textContent,/not correctly fitted/);
 l.drop('eyepiece',317,111);assert.equal(l.clicks(),2);assert.match(l.get('micro-feedback').textContent,/correctly fitted/);
 l.drop('eyepiece',318,111);assert.equal(l.clicks(),2);
 assert.match(l.get('micro-count').textContent,/3 \/ 12 parts fitted/);
});

test('keyboard moves and dragging a placed part click when it enters the fitting tolerance',async()=>{
 const l=await lab();l.drop('base',380,455);l.drop('eyepiece',337,111);
 l.nudge('ArrowLeft');assert.equal(l.clicks(),1);
 l.nudge('ArrowLeft');assert.equal(l.clicks(),2);
 l.nudge('ArrowLeft');assert.equal(l.clicks(),2);
 l.drop('arm',600,300);const finish=l.drag('arm',600,300);finish(465,300);
 assert.equal(l.clicks(),3);assert.match(l.get('micro-feedback').textContent,/Arm correctly fitted/);
});

test('restoring, undoing and rendering do not replay sounds; audio is optional',async()=>{
 const l=await lab({draft:{positions:{base:{x:380,y:455},arm:{x:465,y:300}}}});
 assert.equal(l.clicks(),0);l.select('arm');assert.equal(l.clicks(),0);
 l.drop('eyepiece',317,111);assert.equal(l.clicks(),1);
 l.get('micro-undo').onclick();assert.equal(l.clicks(),1);
 const silent=await lab({audio:false});silent.drop('base',380,455);silent.drop('arm',465,300);
 assert.match(silent.get('micro-feedback').textContent,/correctly fitted/);
});
