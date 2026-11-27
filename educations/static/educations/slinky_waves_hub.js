(async()=>{
 const body=document.getElementById('sw-hub-log');if(!body)return;if(window.AcademyStorage)await window.AcademyStorage.ready;
 function render(){const m=window.SlinkyWaves;let rows=[];try{rows=JSON.parse((window.AcademyStorage||localStorage).getItem('grade9-science-slinky-waves-v1')||'[]');}catch(_){}body.replaceChildren();
  const valid=Array.isArray(rows)?rows.filter(r=>r&&m.modes[r.mode]&&typeof r.observation==='string'&&r.answers):[];
  if(!valid.length){const cell=body.insertRow().insertCell();cell.colSpan=4;cell.textContent='Record both wave types in the Slinky waves experiment.';return;}
  for(const r of valid){const row=body.insertRow();[m.modes[r.mode],r.observation,Object.keys(m.choices).map(id=>m.choices[id][r.answers[id]]||'').join(' · '),r.feedback].forEach(text=>row.insertCell().textContent=text||'');}
 }
 for(const b of document.querySelectorAll('[data-g9-view="notebooks"]'))b.addEventListener('click',render);render();
})();
