(async()=>{
 const body=document.getElementById('cm-hub-log');if(!body)return;
 if(window.AcademyStorage)await window.AcademyStorage.ready;
 function render(){
  let rows=[];try{rows=JSON.parse((window.AcademyStorage||localStorage).getItem('grade9-science-curved-mirrors-v1')||'[]');}catch(_){}
  body.replaceChildren();
  if(!Array.isArray(rows)||!rows.length){const cell=body.insertRow().insertCell();cell.colSpan=4;cell.textContent='Complete a Curved mirrors investigation to see your trials here.';return;}
  rows.filter(r=>r&&Number.isFinite(r.estimate)).forEach((r,i)=>{const row=body.insertRow();[String(i+1)+' · '+r.object,r.estimate.toFixed(1)+' cm',r.observation,r.feedback].forEach(text=>row.insertCell().textContent=text);});
 }
 function images(convex=false){
  const body=document.getElementById(convex?'cv-hub-log':'ci-hub-log'),model=convex?window.ConvexImages:window.ConcaveImages;if(!body||!model)return;
  let rows=[];try{rows=JSON.parse((window.AcademyStorage||localStorage).getItem('grade9-science-'+(convex?'convex':'concave')+'-images-v1')||'[]');}catch(_){}
  body.replaceChildren();
  const valid=Array.isArray(rows)?rows.filter(r=>r&&model.cases.some(c=>c.id===r.case)&&typeof r.observation==='string'&&r.answers):[];
  if(!valid.length){const cell=body.insertRow().insertCell();cell.colSpan=4;cell.textContent='Record your observations in the '+(convex?'convex':'concave')+'-mirror image formation experiment.';return;}
  for(const r of valid){const row=body.insertRow();[model.cases.find(c=>c.id===r.case).label,r.observation,Object.keys(model.choices).map(id=>model.choices[id][r.answers[id]]||'').join(' · '),r.feedback].forEach(text=>row.insertCell().textContent=text||'');}
 }
 for(const button of document.querySelectorAll('[data-g9-view="notebooks"]'))button.addEventListener('click',()=>{render();images();images(true);});
 render();images();images(true);
})();
