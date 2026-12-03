(async()=>{
 const body=document.getElementById('lp-hub-log');if(!body)return;if(window.AcademyStorage)await window.AcademyStorage.ready;
 function render(){body.replaceChildren();let draft={};try{draft=JSON.parse((window.AcademyStorage||localStorage).getItem('grade8-liquid-pressure-v1-draft')||'{}')||{};}catch(_){}
  for(const t of Array.isArray(draft.trials)?draft.trials:[]){if(!t||typeof t.observation!=='string'||!Number.isFinite(t.depth)||t.depth<0||t.depth>30)continue;const depth=Number.isFinite(t.depthReading)&&t.depthReading>=0&&t.depthReading<=30&&Math.abs(t.depthReading-t.depth)<=.51?t.depthReading:t.depth,h=depth/100,row=body.insertRow();[(t.mode==='directions'?'Both sides':'Same fixed hole')+' · depth '+depth.toFixed(1)+' cm',t.observation,'h = '+Number(depth.toFixed(3))+' ÷ 100 = '+Number(h.toFixed(5))+' m; p = hρg = '+Number(h.toFixed(5))+' × 1000 × 9.8 ≈ '+Math.round(h*1000*9.8)+' Pa'].forEach(v=>row.insertCell().textContent=v);}
  for(const check of Array.isArray(draft.checks)?draft.checks:[]){if(typeof check?.feedback!=='string')continue;const row=body.insertRow();['Investigation check',draft.prediction||'',check.feedback].forEach(v=>row.insertCell().textContent=v);}
  if(!body.rows.length){const cell=body.insertRow().insertCell();cell.colSpan=3;cell.textContent='Compare two water depths, investigate both sides, and record your evidence.';}
 }
 document.getElementById('g8-notebooks')?.addEventListener('click',render);render();
})();
