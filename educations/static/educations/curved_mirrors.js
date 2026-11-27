(async()=>{
 'use strict';
 const get=id=>document.getElementById('cm-'+id);if(!get('lab'))return;
 if(window.AcademyStorage)await window.AcademyStorage.ready;
 const model=window.CurvedMirrors,art=window.CurvedMirrorsArt,board=get('board'),key='grade9-science-curved-mirrors-v1',draftKey=key+'-draft';
 let storage,state,records=[];try{storage=window.AcademyStorage||localStorage;state=model.restore(JSON.parse(storage.getItem(draftKey)||'null'));const raw=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(raw))records=raw.filter(r=>r&&Number.isFinite(r.estimate)&&Number.isFinite(r.pole)&&Number.isFinite(r.screen));}catch(_){}
 state??=model.create();let selected=null,drag=null;
 const ghost=document.createElement('span');ghost.className='cm-ghost';ghost.hidden=true;get('lab').append(ghost);
 const preview=document.querySelector('.cm-view'),previewHome=preview.parentElement,smallView=matchMedia('(max-width:1200px)');
 function positionPreview(){if(smallView.matches)get('status').after(preview);else previewHome.append(preview);}
 smallView.addEventListener('change',positionPreview);positionPreview();
 const buttons=new Map(),fieldIds={pole:'pole',screen:'screen-reading',estimate:'estimate',reason:'reason'};
 function persist(){try{storage.setItem(draftKey,JSON.stringify(state));get('save-status').textContent='';return true;}catch(_){get('save-status').textContent='Device saving is unavailable. Keep this tab open and download your notebook.';return false;}}
 function point(event){const p=board.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(board.getScreenCTM().inverse());}
 function world(event){return (point(event).x-80)/8;}
 function reveal(id){if(!['mirror','screen','rule'].includes(id))return;const bench=get('bench'),width=board.getBoundingClientRect().width;if(width>bench.clientWidth)bench.scrollTo({left:art.px(state[id])*width/1120-bench.clientWidth/2,behavior:'instant'});}
 function render(){
  const o=model.optics(state);art.board(board,state,selected);art.image(get('image'),state);
  for(const [id,button]of buttons){button.disabled=state.placed.includes(id);button.setAttribute('aria-pressed',String(selected===id));}
  get('selected').textContent=selected?model.items[selected]+' selected. Place or adjust it on the bench.':'Choose apparatus from the shelf.';
  get('object').disabled=!state.placed.includes('object');get('height').disabled=!state.placed.includes('screen');get('aim').disabled=!state.placed.includes('mirror');
  for(const button of document.querySelectorAll('[data-cm-step]'))button.disabled=!state.placed.includes(get('tool').value);
  get('mean').disabled=records.length<3;get('download').disabled=!records.length;
  get('height').value=state.height;get('aim').value=state.aim;
  get('height').setAttribute('aria-valuetext',state.height+' millimetres');get('aim').setAttribute('aria-valuetext',state.aim+' degrees');
  let message=!o.complete?'Collect and arrange the four apparatus. Focus the image by moving the screen.':!o.inFront?'The screen is behind the mirror. Move it to the reflecting side.':!o.visible?'The reflected image misses the screen. Adjust screen height or mirror aim.':o.sharp?'The image is sharp and inverted. Read the metre rule at the pole and screen marker.':'The image is blurred. Move the screen slowly and compare its sharpness.';
  if(o.sharp&&!o.onScale)message+=' Slide the rule so both markers lie within its scale.';
  get('status').textContent=message;get('image-status').textContent=o.sharp?'Sharp image · real and inverted':o.visible?'Image blurred · compare positions':o.inFront?'No projected image on the screen yet.':'Move the screen in front of the mirror.';
  art.scale(get('pole-scale'),o.poleReading,state.placed.includes('rule')&&state.placed.includes('mirror'));
  art.scale(get('screen-scale'),o.screenReading,state.placed.includes('rule')&&state.placed.includes('screen'));
  // Text descriptions make the physical scale usable without relying on the SVG.
  get('pole-scale').setAttribute('aria-label','Metre-rule marker at '+o.poleReading.toFixed(1)+' centimetres at the mirror pole.');
  get('screen-scale').setAttribute('aria-label','Metre-rule marker at '+o.screenReading.toFixed(1)+' centimetres at the screen.');
 }
 function update(id,value){if(model.move(state,id,value)){persist();get('feedback').textContent='';}render();}
 function place(id,x){if(!model.items[id])return;if(!state.placed.includes(id)){state.placed.push(id);state.revision++;}if(id!=='object')model.move(state,id,x);selected=id;if(id!=='object')get('tool').value=id;persist();render();reveal(id);}
 function log(){
  const body=get('log');body.replaceChildren();if(!records.length){const cell=body.insertRow().insertCell();cell.colSpan=5;cell.textContent='Your measured trials will appear here.';return;}
  records.forEach((r,i)=>{const row=body.insertRow();[String(i+1)+' · '+r.object,r.pole.toFixed(1),r.screen.toFixed(1),r.estimate.toFixed(1),r.observation+'\n'+r.feedback].forEach(text=>row.insertCell().textContent=text);});
 }
 for(const id of ['prediction','observation']){get(id).value=state[id];get(id).oninput=()=>{state[id]=get(id).value;persist();};}
 for(const [id,elementId]of Object.entries(fieldIds)){get(elementId).value=state.readings[id];get(elementId).oninput=()=>{state.readings[id]=get(elementId).value;persist();get('feedback').textContent='';};}
 get('object').value=state.object;get('object').onchange=()=>{state.object=get('object').value;state.revision++;persist();render();};
 for(const [id,title]of Object.entries(model.items)){
  const button=document.createElement('button');button.type='button';button.draggable=true;button.dataset.cmItem=id;button.innerHTML=art.icon(id);const label=document.createElement('span');label.textContent=title;button.append(label);
  button.onclick=e=>{if(e?.detail&&Date.now()<button.suppress)return;selected=id;render();};
  button.ondragstart=e=>{e.dataTransfer.setData('text/plain','cm:'+id);};
  let start=null,moved=false;
  button.onpointerdown=e=>{if(e.pointerType!=='touch')return;start={x:e.clientX,y:e.clientY};moved=false;button.setPointerCapture(e.pointerId);};
  button.onpointermove=e=>{if(!start)return;moved||=Math.hypot(e.clientX-start.x,e.clientY-start.y)>8;if(moved){ghost.hidden=false;ghost.textContent=title;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}};
  button.onpointerup=e=>{if(!start)return;start=null;ghost.hidden=true;if(!moved)return;button.suppress=Date.now()+400;const bounds=get('bench').getBoundingClientRect();if(e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom)place(id,world(e));};
  button.onpointercancel=()=>{start=null;ghost.hidden=true;};buttons.set(id,button);get('items').append(button);
 }
 board.ondragover=e=>e.preventDefault();board.ondrop=e=>{e.preventDefault();const data=e.dataTransfer.getData('text/plain');if(data.startsWith('cm:'))place(data.slice(3),world(e));};
 board.onpointerdown=e=>{
  const group=e.target.closest('[data-cm-part]');
  if(group){selected=group.dataset.cmPart;if(selected!=='object'){get('tool').value=selected;drag={id:selected,start:world(e),origin:state[selected]};board.setPointerCapture(e.pointerId);}render();board.focus({preventScroll:true});}
  else if(selected&&!state.placed.includes(selected))place(selected,world(e));
 };
 board.onpointermove=e=>{if(!drag)return;model.move(state,drag.id,drag.origin+world(e)-drag.start);render();};
 board.onpointerup=()=>{if(drag)persist();drag=null;};board.onpointercancel=()=>{if(drag)persist();drag=null;};
 board.onkeydown=e=>{
  const part=e.target.closest?.('[data-cm-part]');if(part)selected=part.dataset.cmPart;
  if((e.key==='Enter'||e.key===' ')&&selected&&!state.placed.includes(selected)){e.preventDefault();place(selected,selected==='mirror'?100:selected==='rule'?95:65);}
  else if(['ArrowLeft','ArrowRight'].includes(e.key)&&selected!=='object'&&state.placed.includes(selected)){e.preventDefault();update(selected,state[selected]+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:.1));reveal(selected);board.focus({preventScroll:true});}
 };
 get('tool').onchange=()=>{selected=get('tool').value;render();reveal(selected);};
 for(const button of document.querySelectorAll('[data-cm-step]'))button.onclick=()=>{const id=get('tool').value;if(!state.placed.includes(id))return;selected=id;update(id,state[id]+Number(button.dataset.cmStep));reveal(id);};
 for(const id of ['height','aim'])get(id).oninput=()=>update(id,Number(get(id).value));
 get('magnify').onclick=()=>{const panel=get('rule-views');panel.hidden=!panel.hidden;get('magnify').setAttribute('aria-expanded',String(!panel.hidden));get('magnify').textContent=panel.hidden?'Magnify rule readings':'Hide magnified readings';};
 get('record').onclick=()=>{
  const result=model.check(state);if(result.error){get('feedback').textContent=result.error;return;}
  const [pole,screen,estimate]=result.values;
  const record={version:1,object:model.objects[state.object].name,pole,screen,estimate,observation:state.observation,prediction:state.prediction,reason:state.readings.reason,feedback:result.feedback};
  records.push(record);let saved=false;try{storage.setItem(key,JSON.stringify(records));saved=true;}catch(_){}
  state.lastRecorded=state.revision;persist();log();render();get('feedback').textContent=result.feedback;
  get('save-status').textContent=saved?'Trial saved. Refocus for the next trial.':'The trial is kept in this tab only. Download the notebook before leaving.';
 };
 get('mean').onclick=()=>{const value=model.mean(records);get('mean-result').textContent=value===null?'Record three trials before calculating the mean.':'Mean estimated focal length of the last three trials: '+value.toFixed(1)+' cm. A distant-object image forms close to the focus, so this is an estimate.';};
 get('download').onclick=()=>{
  const safe=value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
  const rows=[['Trial','Object','Mirror pole (cm)','Screen (cm)','Estimated focal length (cm)','Prediction','Observation','Explanation choice','Practice feedback'],...records.map((r,i)=>[i+1,r.object,r.pole,r.screen,r.estimate,r.prediction,r.observation,r.reason,r.feedback])];
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='grade-9-curved-mirrors-notebook.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 get('reset').onclick=()=>{if(!confirm('Reset the apparatus? Recorded notebook trials will be kept.'))return;state=model.create();selected=null;drag=null;for(const id of ['prediction','observation'])get(id).value='';for(const elementId of Object.values(fieldIds))get(elementId).value='';get('object').value=state.object;get('feedback').textContent='';get('mean-result').textContent='';persist();render();};
 log();render();
})();
