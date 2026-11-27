(async()=>{
 const body=document.getElementById('ab-hub-log');if(!body)return;if(window.AcademyStorage)await window.AcademyStorage.ready;
 function render(){const m=window.AtomBuilder;let rows=[];try{rows=JSON.parse((window.AcademyStorage||localStorage).getItem('grade8-science-atom-builder-v1')||'[]');}catch(_){}body.replaceChildren();const valid=Array.isArray(rows)?rows.filter(r=>r&&Object.hasOwn(m.atoms,r.target)&&r.answers):[];
  if(!valid.length){const cell=body.insertRow().insertCell();cell.colSpan=3;cell.textContent='Build an atom and record your workbook answers to see them here.';return;}
  for(const r of valid){const row=body.insertRow();[m.atoms[r.target].name,Object.entries(m.questions).map(([id,q])=>q.label+' '+m.answerText(r,id)).join('\n')+(r.note?'\nMy notes: '+r.note:''),r.feedback].forEach(text=>row.insertCell().textContent=text||'');}
 }
 document.getElementById('g8-notebooks')?.addEventListener('click',render);render();
})();
