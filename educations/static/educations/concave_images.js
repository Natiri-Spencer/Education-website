(async()=>{
 'use strict';
 const get=id=>document.getElementById('ci-'+id);if(!get('lab'))return;
 if(window.AcademyStorage)await window.AcademyStorage.ready;
 const convex=get('lab').dataset.mirror==='convex',model=convex?window.ConvexImages:window.ConcaveImages,art=window.ConcaveImagesArt,board=get('board'),key='grade9-science-'+(convex?'convex':'concave')+'-images-v1';
 let storage,state,records=[];try{storage=window.AcademyStorage||localStorage;state=model.restore(JSON.parse(storage.getItem(key+'-draft')||'null'));const raw=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(raw))records=raw.filter(r=>r&&model.cases.some(c=>c.id===r.case)&&typeof r.observation==='string'&&r.answers&&typeof r.feedback==='string');}catch(_){}
 state??=model.create();state.responses[state.case]??=model.response();let selected=null,drag=null;
 const buttons=new Map(),caseButtons=new Map(),fields=new Map();
 const ghost=document.createElement('span');ghost.className='ci-ghost';ghost.hidden=true;get('lab').append(ghost);
 const preview=document.querySelector('.ci-view'),previewHome=preview.parentElement,smallView=matchMedia('(max-width:1200px)'),phoneView=matchMedia('(max-width:700px)'),shelfHome=previewHome.parentElement;
 function positionPreview(){if(smallView.matches)get('status').after(preview);else previewHome.append(preview);if(phoneView.matches)get('bench').before(previewHome);else shelfHome.append(previewHome);}
 smallView.addEventListener('change',positionPreview);phoneView.addEventListener('change',positionPreview);positionPreview();
 function persist(){try{storage.setItem(key+'-draft',JSON.stringify(state));get('save-status').textContent='Draft saved on this device.';return true;}catch(_){get('save-status').textContent='Device saving failed. Keep this tab open and download your observations.';return false;}}
 function point(e){const p=board.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(board.getScreenCTM().inverse());}
 function world(e){return (point(e).x-60)/7;}
 function current(){return state.responses[state.case]??=model.response();}
 function form(){get('observation').value=current().observation;for(const[id,input]of fields)input.value=current()[id];}
 function reveal(id){const value=id==='mirror'?state.pole:state[id],bench=get('bench'),width=board.getBoundingClientRect().width;if(width>bench.clientWidth)bench.scrollTo({left:art.x(value)*width/1120-bench.clientWidth/2,behavior:'instant'});}
 function render(){
  const o=model.optics(state),has=id=>state.placed.includes(id),looking=state.view==='mirror'&&o.virtual;
  art.board(board,state,selected);art.image(get('image'),state);
  for(const[id,b]of buttons){b.disabled=has(id);b.setAttribute('aria-pressed',String(selected===id));}
  for(const[id,b]of caseButtons)b.setAttribute('aria-pressed',String(state.case===id));
  get('progress').textContent=new Set(records.map(r=>r.case)).size+' of 6 cases recorded · observations are practice, not teacher assessment';
  get('record-title').textContent=model.cases.find(c=>c.id===state.case).label;
  get('selected').textContent=selected?model.items[selected]+' selected. '+(has(selected)?'Drag it, use arrow keys, or use the movement buttons.':'Drag or tap the bench to place it.'):'Choose apparatus from the shelf.';
  get('light').disabled=!has('candle');get('light').textContent=state.lit?'Extinguish candle':'Light candle';get('light').setAttribute('aria-pressed',String(state.lit));
  get('linked').checked=state.linked;get('rays').checked=state.rays;
  get('look').disabled=!(o.virtual&&o.illuminated);get('look').textContent=looking?'Return to screen view':'Look into mirror';get('look').setAttribute('aria-pressed',String(looking));
  get('object-position').disabled=!has('slit')||state.infinity;get('object-position').value=o.u.toFixed(1);get('object-position').max=state.pole-5;
  for(const id of ['at-c','at-f'])get(id).disabled=!has('slit')||state.infinity;
  for(const b of document.querySelectorAll('[data-ci-step]'))b.disabled=!has(get('tool').value);
  get('download').disabled=!records.length;get('infinity-note').hidden=!state.infinity;
  get('distance').textContent=(convex?'F: 20 cm behind P · C: 40 cm behind P · Object distance: ':'F = 20 cm · C = 40 cm · Object distance: ')+(state.infinity?'∞ (ideal limit)':o.u.toFixed(1)+' cm')+' · Screen distance from P: '+o.screenDistance.toFixed(1)+' cm'+(o.screenDistance<0?' (behind mirror)':'');
  let status=!o.complete?'Collect and arrange all four apparatus. Move the slit and screen yourself.':!state.lit?'Light the candle, then move the screen to investigate the image.':!o.aligned?'Move the candle 3–20 cm behind the slit, away from the mirror, to illuminate it.':o.actual!==state.case?'Your slit is not in the selected object region. Move it into that region, or select the case matching your arrangement.':o.focused?'The screen image is sharp. Compare it with the upright arrow slit, then record your observation.':o.virtual?'Search the screen, then compare with the view obtained by looking into the mirror.':o.v===null?'Search several screen positions. Observe whether a sharp image can be caught.':'Move the white screen slowly to search for a sharp image.';
  if(o.real&&o.v>state.pole-5)status+=' The image lies beyond this bench range; move the object farther from F and try again.';
  get('status').textContent=status;
  get('view-title').textContent=looking?'Looking into the mirror':'View on the white screen';
  get('image-status').textContent=!o.illuminated?'No illuminated image yet.':looking?(convex?(state.infinity?'Point-like virtual image at F · ideal distant-source limit':'Apparent image behind the mirror · upright and diminished'):'Apparent image behind the mirror · upright and enlarged'):o.focused?'Sharp screen image':o.real&&has('screen')&&o.screenDistance>0?'Blurred screen image · compare nearby positions':'No image projected onto the white screen.';
  get('view-note').textContent=looking?'Blue frame: eye view of the apparent image. This is not a projection onto a screen.':'White frame: screen projection. A virtual image cannot appear here. Use the optional ray view to explore the paths of light.';
 }
 function update(id,value){model.move(state,id,value);persist();get('feedback').textContent='';render();}
 function place(id,value){if(!model.items[id])return;if(!state.placed.includes(id))state.placed.push(id);if(Number.isFinite(value))model.move(state,id,value);selected=id;get('tool').value=id;persist();render();reveal(id);}
 function log(){const body=get('log');body.replaceChildren();if(!records.length){const cell=body.insertRow().insertCell();cell.colSpan=4;cell.textContent='Your observations for all six positions will appear here.';return;}for(const r of records){const row=body.insertRow();[model.cases.find(c=>c.id===r.case).label,r.observation,Object.keys(model.choices).map(id=>model.choices[id][r.answers[id]]||'').join(' · '),r.feedback].forEach(text=>row.insertCell().textContent=text);}}
 for(const c of model.cases){const b=document.createElement('button');b.type='button';b.dataset.ciCase=c.id;b.textContent=c.label;b.onclick=()=>{model.choose(state,c.id);get('feedback').textContent='';form();persist();render();};get('cases').append(b);caseButtons.set(c.id,b);}
 const questions={location:'Where is the image formed?',nature:'What is its nature?',orientation:'What is its orientation?',size:'How does its size compare with the object?'};
 for(const[id,options]of Object.entries(model.choices)){const label=document.createElement('label'),input=document.createElement('select');input.id='ci-answer-'+id;label.htmlFor=input.id;label.textContent=questions[id];const blank=document.createElement('option');blank.value='';blank.textContent='Choose…';input.append(blank);for(const[value,text]of Object.entries(options)){const option=document.createElement('option');option.value=value;option.textContent=text;input.append(option);}input.onchange=()=>{current()[id]=input.value;persist();};label.append(input);get('questions').append(label);fields.set(id,input);}
 get('observation').oninput=()=>{current().observation=get('observation').value;persist();};
 for(const[id,title]of Object.entries(model.items)){
  const b=document.createElement('button');b.type='button';b.draggable=true;b.dataset.ciItem=id;b.innerHTML=art.icon(id);const label=document.createElement('span');label.textContent=title;b.append(label);get('items').append(b);buttons.set(id,b);
  b.onclick=()=>{selected=id;get('tool').value=id;render();board.focus();};
  b.ondragstart=e=>{selected=id;e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='copy';};
  b.onpointerdown=e=>{if(e.pointerType==='mouse')return;selected=id;drag={id,shelf:true,start:e.clientX,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);};
  b.onpointermove=e=>{if(!drag?.shelf)return;drag.x=e.clientX;drag.y=e.clientY;ghost.textContent=title;ghost.hidden=false;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';};
  b.onpointerup=e=>{if(!drag?.shelf)return;const rect=board.getBoundingClientRect();if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)place(id,world(e));drag=null;ghost.hidden=true;};
  b.onpointercancel=()=>{drag=null;ghost.hidden=true;};
 }
 board.ondragover=e=>e.preventDefault();board.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(!state.placed.includes(id))place(id,world(e));};
 board.onpointerdown=e=>{if(e.button!==0&&e.pointerType==='mouse')return;const part=e.target.closest('[data-ci-part]');if(part){selected=part.dataset.ciPart;get('tool').value=selected;drag={id:selected,start:e.clientX,offset:world(e)-(selected==='mirror'?state.pole:state[selected]),moved:false};board.setPointerCapture(e.pointerId);}else if(selected&&!state.placed.includes(selected))place(selected,world(e));};
 board.onpointermove=e=>{if(!drag||drag.shelf)return;if(Math.abs(e.clientX-drag.start)>2)drag.moved=true;if(drag.moved)update(drag.id,world(e)-drag.offset);};
 board.onpointerup=()=>{if(!drag||drag.shelf)return;const id=drag.id;drag=null;render();board.querySelector('[data-ci-part="'+id+'"]')?.focus();};board.onpointercancel=()=>{drag=null;render();};
 board.onkeydown=e=>{const id=e.target.closest('[data-ci-part]')?.dataset.ciPart||selected;if(!id)return;if(['Enter',' '].includes(e.key)){e.preventDefault();selected=id;get('tool').value=id;if(!state.placed.includes(id))place(id);else render();}else if(['ArrowLeft','ArrowRight'].includes(e.key)&&state.placed.includes(id)){e.preventDefault();selected=id;get('tool').value=id;update(id,(id==='mirror'?state.pole:state[id])+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.1:1));reveal(id);board.querySelector('[data-ci-part="'+id+'"]')?.focus();}else if(e.key==='Delete'&&state.placed.includes(id)){e.preventDefault();state.placed=state.placed.filter(v=>v!==id);if(id==='candle')state.lit=false;persist();render();board.focus();}};
 get('tool').onchange=()=>{selected=get('tool').value;render();};
 for(const b of document.querySelectorAll('[data-ci-step]'))b.onclick=()=>{const id=get('tool').value;selected=id;update(id,(id==='mirror'?state.pole:state[id])+Number(b.dataset.ciStep));reveal(id);};
 get('object-position').onchange=()=>{const input=get('object-position');if(input.value!==''&&input.checkValidity())update('slit',state.pole-Number(input.value));};
 get('at-c').onclick=()=>update('slit',state.pole-40);get('at-f').onclick=()=>update('slit',state.pole-20);
 get('light').onclick=()=>{state.lit=!state.lit;persist();render();};get('linked').onchange=()=>{state.linked=get('linked').checked;persist();render();};get('rays').onchange=()=>{state.rays=get('rays').checked;persist();render();};
 get('look').onclick=()=>{const o=model.optics(state);if(!o.virtual||!o.illuminated)return;state.view=state.view==='mirror'?'screen':'mirror';if(state.view==='mirror')state.looked[state.case]=true;persist();render();};
 get('record').onclick=()=>{const result=model.check(state);if(result.error){get('feedback').textContent=result.error;return;}const o=model.optics(state),r=current(),record={version:1,case:state.case,u:state.infinity?null:o.u,v:o.v,m:o.m,screenDistance:o.screenDistance,observation:r.observation,answers:Object.fromEntries(Object.keys(model.choices).map(id=>[id,r[id]])),score:result.score,feedback:result.feedback};records.push(record);persist();try{storage.setItem(key,JSON.stringify(records));get('feedback').textContent=result.feedback;get('save-status').textContent='Observation saved on this device.';}catch(_){get('feedback').textContent=result.feedback;get('save-status').textContent='Observation is in this tab only. Download it before leaving.';}log();render();};
 get('download').onclick=()=>{const csv=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"',rows=[['Object position','Object distance (cm)','Screen distance from P (cm)','My observation',...Object.keys(model.choices),'Practice feedback'],...records.map(r=>[model.cases.find(c=>c.id===r.case).label,r.u===null?'Infinity':r.u,r.screenDistance,r.observation,...Object.keys(model.choices).map(id=>model.choices[id][r.answers[id]]),r.feedback])];const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=(convex?'convex':'concave')+'-mirror-image-observations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 get('reset').onclick=()=>{if(!confirm('Reset the apparatus and unrecorded answers? Recorded observations will be kept.'))return;state=model.create();state.responses[state.case]=model.response();selected=null;drag=null;get('feedback').textContent='Apparatus reset. Your recorded observations are retained.';form();persist();render();};
 form();log();render();
})();
