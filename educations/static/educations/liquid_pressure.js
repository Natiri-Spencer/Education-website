(async()=>{
 'use strict';const $=id=>document.getElementById('lp-'+id),root=$('app');if(!root)return;
 const playbackRate=30; // Accelerate model time so drainage is visible in a classroom demonstration.
 if(window.AcademyStorage)await window.AcademyStorage.ready;
 const m=window.LiquidPressure,art=window.LiquidPressureArt,key='grade8-liquid-pressure-v1';let storage,s,selected=null,drag=null,ghost=null,last=0,drawn=0,saved=0;
 try{storage=window.AcademyStorage||localStorage;s=m.restore(JSON.parse(storage.getItem(key+'-draft')||'null'));}catch(_){}s??=m.create();
 const buttons=new Map(),fields=new Map();$('prediction').value=s.prediction;$('observation').value=s.observation;
 $('still').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function persist(){try{storage.setItem(key+'-draft',JSON.stringify(s));$('saving').textContent='Draft, observations and answers saved on this device.';}catch(_){$('saving').textContent='Device saving is unavailable. Keep this page open and download your PDF notebook.';}}
 function tell(r){$('status').textContent=r.error||r.message||'';$('status').classList.toggle('lp-error',!!r.error);}
 function act(r){$('record-feedback').textContent='';$('depth').setAttribute('aria-invalid','false');render();tell(r);persist();}
 function live(){const level=s.level.toFixed(1);$('live').textContent=s.level>0?'Water level: '+level+' cm above base. Hole height: 10 cm above base. '+(s.open?(s.paused?'Paused for a reading.':'Observe, then pause to read.'):'Remove the tape to test.'): 'Fill the vessel to your chosen mark.';}
 function recordingHint(){
  if(s.recordedRun===s.run)return 'This run is recorded. Replace the tape and refill for your next comparison.';
  if(!Object.keys(m.items).every(id=>s.collected.includes(id)))return 'Place all four apparatus items on the bench before starting a run.';
  if(s.level<=10)return 'Fill the vessel above the hole before starting a run.';
  if(!s.prediction.trim())return 'Write your prediction above the bench, then remove the tape.';
  if(!s.open)return 'The holes are taped. Select Remove tape above the notebook, observe the jet, then pause to record. Restored drafts reopen with the holes taped.';
  if(s.observed<.5)return 'Observe the jet before recording. In step mode, select Step 10 s.';
  if(!s.paused)return 'Select Pause and read above the notebook to hold the water level steady before recording.';
  return 'Water level: '+s.level.toFixed(1)+' cm above the base. Subtract the 10 cm hole height and round to the nearest centimetre. Enter your depth reading and observation, then record.';
 }
 function updateRecording(){
  $('record').disabled=s.recordedRun===s.run;
  $('record-hint').textContent=recordingHint();
 }
 function draw(){ $('board').innerHTML=art.board(s);live();updateRecording();}
 function render(){
  $('mode').value=s.mode;$('level').value=s.target;$('mode').disabled=s.open;$('level').disabled=s.open;
  $('fill').disabled=s.open||!['vessel','jug','tray'].every(id=>s.collected.includes(id));$('release').disabled=s.open||s.level<=10;
  $('pause').disabled=!s.open||s.level<=10||$('still').checked;$('pause').textContent=s.paused?'Resume flow':'Pause and read';$('seal').disabled=!s.open;$('step').disabled=!s.open||s.level<=10;
  updateRecording();
  for(const[id,b]of buttons){b.disabled=s.collected.includes(id);b.setAttribute('aria-pressed',String(selected===id));}
  $('place').disabled=!selected;$('selected').textContent=selected?m.items[selected]+' selected. Place it on the bench.':'Drag apparatus, or select an item and choose Place selected apparatus.';
  const rows=$('trials');rows.replaceChildren();for(const t of s.trials){const row=rows.insertRow();[t.id+' · '+(t.mode==='depth'?'one fixed hole':'both sides'),t.depthReading,t.observation,m.calculation(Number.isFinite(t.depthReading)?t.depthReading:t.depth).working].forEach(v=>row.insertCell().textContent=v);}
  if(!s.trials.length){const cell=rows.insertRow().insertCell();cell.colSpan=4;cell.textContent='No runs recorded yet.';}
  const e=m.evidence(s);$('evidence').textContent='Depth comparison: '+(e.depth?'recorded':'record two different depths')+'. Both sides: '+(e.directions?'recorded':'record one run')+'.';
  $('checks').replaceChildren(...s.checks.map((c,i)=>{const detail=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Saved check '+(i+1)+': '+c.feedback;detail.append(summary);for(const[id,q]of Object.entries(m.questions)){const p=document.createElement('p');p.textContent=q.label+' '+(q.options[c.answers?.[id]]||'Answer not stored in this earlier check.');detail.append(p);}return detail;}));
  draw();
 }
 function place(){const r=m.place(s,selected);if(!r.error)selected=null;act(r);}
 for(const[id,name]of Object.entries(m.items)){
  const b=document.createElement('button');b.type='button';b.dataset.lpItem=id;b.innerHTML=art.icon(id);const label=document.createElement('span');label.textContent=name;b.append(label);b.onclick=()=>{selected=id;render();tell({message:name+' selected. Place it on the bench.'});};buttons.set(id,b);$('shelf').append(b);
 }
 for(const[id,q]of Object.entries(m.questions)){
  const f=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=q.label;f.append(legend);
  for(const[value,text]of Object.entries(q.options)){const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='lp-answer-'+id;input.value=value;input.checked=s.answers[id]===value;input.onchange=()=>{s.answers[id]=value;if($('feedback').textContent){$('feedback').textContent='Answers changed and saved. Select Record & check answers to check them again.';$('feedback').classList.toggle('lp-error',false);}persist();};label.append(input,document.createTextNode(text));f.append(label);fields.set(id+':'+value,input);}$('questions').append(f);
 }
 for(const id of ['prediction','observation'])$(id).oninput=e=>{s[id]=e.target.value;$('record-feedback').textContent='';updateRecording();persist();};
 $('depth').oninput=()=>{$('depth').setAttribute('aria-invalid','false');$('record-feedback').textContent='';};
 $('mode').onchange=e=>act(m.setMode(s,e.target.value));$('level').onchange=e=>{s.target=Number(e.target.value);persist();tell({message:'Mark selected. Choose Fill to mark to change the water level.'});};
 $('place').onclick=place;$('fill').onclick=()=>{act(m.fill(s));$('depth').value='';};
 $('release').onclick=()=>{const r=m.release(s);if(!r.error&&$('still').checked)s.paused=true;act(r);};
 $('seal').onclick=()=>act(m.seal(s));$('pause').onclick=()=>{if($('still').checked){act({message:'Step mode is enabled. Use Step 10 s, or turn off step mode to resume continuous flow.'});return;}s.paused=!s.paused;act({message:s.paused?'Paused. Read the scale and record your observation.':'Flow resumed. Watch the changing water level and jet.'});};
 $('step').onclick=()=>{s.paused=false;m.tick(s,10);s.paused=true;act({message:'Advanced 10 seconds, then paused. Read the scale again.'});};
 $('still').onchange=()=>{if($('still').checked)s.paused=true;render();persist();};
 $('record').onclick=()=>{
  const r=m.record(s,$('depth').value);
  act(r);
  const feedback=$('record-feedback');feedback.textContent=r.error||r.message;
  feedback.classList.toggle('lp-error',!!r.error);
  const depthError=!!r.error&&r.error.startsWith('Depth =');
  $('depth').setAttribute('aria-invalid',String(depthError));
  if(depthError)feedback.textContent+=' Current water level: '+s.level.toFixed(1)+' cm above the base; subtract 10 cm and round to the nearest centimetre.';
  if(r.error&&(!s.open||!s.paused||s.observed<.5))feedback.textContent=recordingHint();
 };
 $('check').onclick=()=>{
  const r=m.grade(s),feedback=$('feedback');
  feedback.textContent=r.error||r.feedback;feedback.classList.toggle('lp-error',!!r.error);
  if(r.error){tell(r);return;}
  const previous=s.checks.at(-1);
  if(JSON.stringify(previous?.answers)!==JSON.stringify(s.answers))s.checks.push({feedback:r.feedback,answers:{...s.answers},prediction:s.prediction});
  act({message:'Answers checked and recorded. Read the feedback beside the check button.'});
 };
 $('reset').onclick=()=>{const previous=s;s=m.create();for(const id of ['trials','checks','answers','prediction','observation'])s[id]=previous[id];selected=null;$('depth').value='';act({message:'Apparatus reset. Your notebook and answers are kept.'});};
 $('download').onclick=()=>{
  const trialRows=[['Setup / water level','My depth reading (cm)','My observation','Calculated water pressure (Pa)'],...s.trials.map(t=>[(t.mode==='depth'?'Same fixed hole':'Both sides')+' · '+t.level.toFixed(1)+' cm',t.depthReading,t.observation,m.calculation(Number.isFinite(t.depthReading)?t.depthReading:t.depth).working])];
  const answers=[['Question','My answer'],...Object.entries(m.questions).map(([id,q])=>[q.label,q.options[s.answers[id]]||'Not answered.'])];
  const sections=[{title:'Prediction and observations',prompt:'My prediction: '+s.prediction,rows:trialRows,reflection:s.observation},{title:'Calculating water pressure',prompt:'p = hρg. h is depth below the surface in metres; ρ is water density (1000 kg/m³); g = 9.8 N/kg. Divide centimetres by 100 before substituting. Pressure is in pascals (Pa). Calculations use your recorded depth reading.',rows:[['Example depth','Substitution and answer'],['15 cm',m.calculation(15).working]]},{title:'My current explanations',rows:answers}];
  s.checks.forEach((c,i)=>sections.push({title:'Saved check '+(i+1),prompt:c.prediction||'',rows:[['Question','My recorded answer'],...Object.entries(m.questions).map(([id,q])=>[q.label,q.options[c.answers?.[id]]||'Not stored in this earlier check.'])],reflection:c.feedback}));
  return window.NotebookPDF.downloadSections('Grade 8 - Pressure in liquids',sections,'grade-8-liquid-pressure-notebook.pdf');
 };
 $('board').onclick=()=>{if(selected)place();};$('board').onkeydown=e=>{if(selected&&(e.key==='Enter'||e.key===' ')){e.preventDefault();place();}};
 root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-lp-item]');if(!b||b.disabled||e.button!==0)return;drag={id:b.dataset.lpItem,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};b.setPointerCapture(e.pointerId);});
 root.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.moved=true;if(!ghost){ghost=document.createElement('div');ghost.className='lp-drag-ghost';ghost.textContent=m.items[drag.id];document.body.append(ghost);}ghost.style.left=e.clientX+12+'px';ghost.style.top=e.clientY+12+'px';e.preventDefault();}});
 root.addEventListener('pointerup',e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;ghost?.remove();ghost=null;if(!d.moved)return;const rect=$('board').getBoundingClientRect();if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom){selected=d.id;place();}else tell({error:'Drop apparatus on the workbench, or use Place selected apparatus.'});});
 root.addEventListener('pointercancel',()=>{drag=null;ghost?.remove();ghost=null;});
 function frame(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(s.open&&!s.paused&&!document.hidden){m.tick(s,dt*playbackRate);if(now-drawn>50){draw();drawn=now;}if(now-saved>5000){persist();saved=now;}if(s.paused)render();}requestAnimationFrame(frame);}
 render();persist();root.setAttribute('aria-busy','false');root.dataset.ready='true';requestAnimationFrame(frame);
})();
