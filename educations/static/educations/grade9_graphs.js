(() => {
 'use strict';
 const root=document.getElementById('g9-graphs');if(!root)return;
 const $=id=>document.getElementById(id),svgNS='http://www.w3.org/2000/svg',key='natrium-grade9-graphs-v1';
 const slopes=[-3,-2,-1,-.5,0,.5,1,2,3],xValues=[-4,-3,-2,-1,0,1,2,3,4];
 const nice=n=>Number.isInteger(n)?String(n):String(Number(n.toFixed(2)));
 const storage=(()=>{try{return window.localStorage}catch(_){return null}})();
 function read(){try{const value=JSON.parse(storage?.getItem(key)||'{}');return {saved:Array.isArray(value.saved)?value.saved.filter(r=>r&&typeof r==='object').slice(0,40):[],draft:value.draft&&typeof value.draft==='object'?value.draft:{}}}catch(_){return {saved:[],draft:{}}}}
 let book=read();
 function persist(){try{storage?.setItem(key,JSON.stringify(book));return !!storage}catch(_){return false}}
 function optionSelect(select,includeZero=true){slopes.filter(m=>includeZero||m!==0).forEach(m=>{const option=document.createElement('option');option.value=String(m);option.textContent=nice(m);select.append(option)})}
 optionSelect($('gg-m'),false);optionSelect($('gg-mb'),true);$('gg-m').value='2';$('gg-mb').value='-0.5';
 const readDraft=()=>book.draft||{};
 const draft=readDraft();
 if(slopes.map(String).includes(String(draft.m)))$('gg-m').value=String(draft.m);
 if(slopes.map(String).includes(String(draft.mb)))$('gg-mb').value=String(draft.mb);
 ['c','cb'].forEach(id=>{if(Number.isFinite(Number(draft[id])))$( 'gg-'+id).value=String(Math.max(-5,Math.min(5,Number(draft[id]))))});
 $('gg-show-b').checked=draft.showB!==false;
 $('gg-prediction').value=typeof draft.prediction==='string'?draft.prediction:'';
 $('gg-observation').value=typeof draft.observation==='string'?draft.observation:'';
 function equation(m,c){return `y = ${nice(m)}x ${c<0?'− '+nice(-c):'+ '+nice(c)}`}
 function calc(m,c,x){return m*x+c}
 function pointTable(body,m,c,which){body.replaceChildren();xValues.forEach(x=>{const y=calc(m,c,x),row=body.insertRow();[x,nice(y),`(${x}, ${nice(y)})`].forEach(v=>{const cell=row.insertCell();cell.textContent=v});row.dataset.line=which})}
 function el(tag,attrs={},text=''){const node=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));if(text)node.textContent=text;return node}
 function chartLine(svg,m,c,which){const left=62,right=612,top=45,bottom=440,px=x=>left+(x+5)/10*(right-left),py=y=>bottom-(y+20)/40*(bottom-top),pts=[];for(let x=-5;x<=5;x+=.1){const y=calc(m,c,x);if(y>=-20&&y<=20)pts.push(`${pts.length?'L':'M'}${px(x).toFixed(1)},${py(y).toFixed(1)}`)}if(pts.length)svg.append(el('path',{d:pts.join(' '),class:which==='A'?'gg-line-a':'gg-line-b'}));xValues.forEach(x=>{const y=calc(m,c,x);if(y>=-20&&y<=20)svg.append(el('circle',{cx:px(x),cy:py(y),r:4,class:which==='A'?'gg-point-a':'gg-point-b'}))})}
 function draw(m,c,mb,cb,showB){const svg=$('gg-chart');svg.replaceChildren();svg.append(el('title',{},`${equation(m,c)}${showB?` and ${equation(mb,cb)}`:''}`));svg.append(el('desc',{},'Cartesian grid with x from minus five to five and y from minus twenty to twenty. Points are shown at integer x-values.'));
  const left=62,right=612,top=45,bottom=440,px=x=>left+(x+5)/10*(right-left),py=y=>bottom-(y+20)/40*(bottom-top);
  for(let x=-5;x<=5;x++){svg.append(el('line',{x1:px(x),x2:px(x),y1:top,y2:bottom,class:x===0?'gg-axis':'gg-grid'}));svg.append(el('text',{x:px(x),y:bottom+20,'text-anchor':'middle',class:'gg-tick'},x))}
  for(let y=-20;y<=20;y+=5){svg.append(el('line',{x1:left,x2:right,y1:py(y),y2:py(y),class:y===0?'gg-axis':'gg-grid'}));svg.append(el('text',{x:left-9,y:py(y)+4,'text-anchor':'end',class:'gg-tick'},y))}
  svg.append(el('text',{x:right,y:bottom+39,'text-anchor':'end',class:'gg-legend'},'x'));svg.append(el('text',{x:left-34,y:top-9,class:'gg-legend'},'y'));
  chartLine(svg,m,c,'A');svg.append(el('text',{x:left+12,y:top+18,class:'gg-legend'},`A  ${equation(m,c)}`));if(showB){chartLine(svg,mb,cb,'B');svg.append(el('text',{x:left+12,y:top+38,class:'gg-legend'},`B  ${equation(mb,cb)}`))}}
 function relation(m,mb){if(Math.abs(m-mb)<1e-9)return 'parallel';if(Math.abs(m*mb+1)<1e-9)return 'perpendicular';return 'neither'}
 function render(){const m=Number($('gg-m').value),c=Number($('gg-c').value||0),mb=Number($('gg-mb').value),cb=Number($('gg-cb').value||0),showB=$('gg-show-b').checked;
  $('gg-table-b-wrap').hidden=!showB;$('gg-mb').disabled=!showB;$('gg-cb').disabled=!showB;$('gg-relation').disabled=!showB;$('gg-check').disabled=!showB;
  pointTable($('gg-table-a'),m,c,'A');pointTable($('gg-table-b'),mb,cb,'B');draw(m,c,mb,cb,showB);
  $('gg-gradient-summary').textContent=showB?`Line A: ${equation(m,c)} (gradient ${nice(m)}). Line B: ${equation(mb,cb)} (gradient ${nice(mb)}). Compare the gradients.`:`Line A: ${equation(m,c)}. Its gradient is ${nice(m)} and its y-intercept is ${nice(c)}.`;
  if(book.draft){book.draft={...book.draft,m,c,mb,cb,showB,prediction:$('gg-prediction').value,observation:$('gg-observation').value};persist()}
 }
 function renderRecords(){const body=$('gg-records');body.replaceChildren();if(!book.saved.length){const row=body.insertRow(),cell=row.insertCell();cell.colSpan=4;cell.textContent='Your saved investigations will appear here.';return}book.saved.forEach(r=>{const row=body.insertRow();[`${r.eqA}${r.eqB?` · ${r.eqB}`:''}`,`${r.m}${r.mb!==null&&r.mb!==undefined?` / ${r.mb}`:''}`,r.conclusion||'—',r.date||''].forEach(v=>{const cell=row.insertCell();cell.textContent=v})})}
 renderRecords();render();
 ['gg-m','gg-c','gg-mb','gg-cb','gg-show-b'].forEach(id=>$(id).addEventListener('input',render));
 ['gg-prediction','gg-observation'].forEach(id=>$(id).addEventListener('input',()=>{if(book.draft){book.draft={...book.draft,prediction:$('gg-prediction').value,observation:$('gg-observation').value};persist()}}));
 $('gg-check').addEventListener('click',()=>{const chosen=$('gg-relation').value;if(!chosen){$('gg-feedback').textContent='Choose a relationship first.';return}const expected=relation(Number($('gg-m').value),Number($('gg-mb').value));$('gg-feedback').textContent=chosen===expected?`Correct. The gradients are ${nice(Number($('gg-m').value))} and ${nice(Number($('gg-mb').value))}; the lines are ${expected}.`:`Look at both gradients in the tables. Equal gradients mean parallel; gradients with product −1 mean perpendicular.`});
 $('gg-save').addEventListener('click',()=>{const m=Number($('gg-m').value),c=Number($('gg-c').value||0),showB=$('gg-show-b').checked,mb=showB?Number($('gg-mb').value):null,cb=showB?Number($('gg-cb').value||0):null,conclusion=$('gg-observation').value.trim();if(!conclusion){$('gg-save-status').textContent='Write an observation or conclusion before saving.';$('gg-observation').focus();return}book.saved.unshift({eqA:equation(m,c),eqB:showB?equation(mb,cb):'',m,mb,relation:showB?relation(m,mb):'',prediction:$('gg-prediction').value.trim(),conclusion,date:new Date().toLocaleDateString()});book.saved=book.saved.slice(0,40);book.draft={m,c,mb:mb??Number($('gg-mb').value),cb:cb??Number($('gg-cb').value||0),showB,prediction:$('gg-prediction').value,observation:$('gg-observation').value};const ok=persist();renderRecords();$('gg-save-status').textContent=ok?'Investigation saved on this device.':'Storage is unavailable; this investigation is shown until you leave this page.'});
 $('gg-download').addEventListener('click',()=>{const rows=[['Equation A','Equation B','Gradient A','Gradient B','Relationship','Prediction','Observation / conclusion','Date'],...book.saved.map(r=>[r.eqA,r.eqB,r.m,r.mb??'',r.relation||'',r.prediction||'',r.conclusion||'',r.date||''])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='grade-9-graphs-notebook.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 $('gg-reset').addEventListener('click',()=>{$('gg-m').value='2';$('gg-c').value='1';$('gg-mb').value='-0.5';$('gg-cb').value='-2';$('gg-show-b').checked=true;$('gg-relation').value='';$('gg-prediction').value='';$('gg-observation').value='';$('gg-feedback').textContent='';$('gg-save-status').textContent='Graph reset. Saved investigations are kept.';book.draft={};persist();render()});
 const tabs=[...root.querySelectorAll('[role=tab]')],panels=tabs.map(t=>$(t.getAttribute('aria-controls')));function activate(tab){tabs.forEach((item,i)=>{const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;panels[i].hidden=!active});if(tab)tab.focus()}tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activate(tab));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();activate(tabs[next])})});tabs.forEach((tab,i)=>{tab.tabIndex=i===0?0:-1});
})();
