(async()=>{
 const body=document.getElementById('cs-hub-log');if(!body)return;if(window.AcademyStorage)await window.AcademyStorage.ready;
 function render(){const m=window.CopperSulphate;let rows=[];try{rows=JSON.parse((window.AcademyStorage||localStorage).getItem('grade8-science-copper-sulphate-v1')||'[]');}catch(_){}const valid=Array.isArray(rows)?rows.filter(r=>r&&Number.isInteger(r.cycle)&&Object.hasOwn(m.equations,r.answer)):[];body.replaceChildren();if(!valid.length){const cell=body.insertRow().insertCell();cell.colSpan=3;cell.textContent='Complete the blue → white → blue investigation and record its word equation.';return;}for(const r of valid){const row=body.insertRow();[r.cycle,m.equations[r.answer],r.feedback].forEach(text=>row.insertCell().textContent=text||'');}}
 document.getElementById('g8-notebooks')?.addEventListener('click',render);render();
})();
