(async () => {
    'use strict';
    const app=document.getElementById('g9-bearing-lab');
    if(!app)return;
    if(window.AcademyStorage)await window.AcademyStorage.ready;
    const M=window.Grade9Bearings,el=id=>document.getElementById('bearing-'+id),paper=el('paper');
    const storage=window.AcademyStorage||window.localStorage,key='grade9-scale-bearings-v1';
    const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const round=value=>Number(value.toFixed(2)).toString();
    let state=M.initial(),history=[],mode='plot',drag=null;
    try{state=M.restore(JSON.parse(storage.getItem(key)||'null'));}catch{}
    el('notes').value=state.notes;el('scale').value=String(state.scale);
    const selected=()=>({a:state.points.find(p=>p.label===state.from),b:state.points.find(p=>p.label===state.to)});
    const status=text=>{el('status').textContent=text;};
    function remember(){history.push(JSON.stringify(state));if(history.length>30)history.shift();}
    function save(manual=false){
        state.notes=el('notes').value;
        try{storage.setItem(key,JSON.stringify(state));el('save-status').textContent=manual?'Drawing and notebook saved for this browser/account.':'Drawing saved.';}
        catch{el('save-status').textContent='Saving is unavailable. Download your drawing and notebook to keep a copy.';}
    }
    function options(){
        if(!state.points.some(p=>p.label===state.from))state.from=state.points[0]?.label||'';
        if(!state.points.some(p=>p.label===state.to&&p.label!==state.from))state.to=state.points.find(p=>p.label!==state.from)?.label||'';
        el('from').innerHTML=state.points.map(p=>`<option value="${p.label}">${p.label}</option>`).join('')||'<option value="">Plot your first point</option>';el('from').value=state.from;
        el('to').innerHTML=state.points.filter(p=>p.label!==state.from).map(p=>`<option value="${p.label}">${p.label}</option>`).join('')||'<option value="">Plot a point first</option>';el('to').value=state.to;
    }
    function clearAnswers(){el('true').value='';el('compass').value='';el('feedback').textContent='';}
    function invalidate(label){state.records=state.records.filter(r=>r.from!==label&&r.to!==label);}
    const radial=(x,y,r,degrees)=>({x:x+r*Math.sin(degrees*Math.PI/180),y:y-r*Math.cos(degrees*Math.PI/180)});
    const line=(a,b,colour='#446b80',extra='')=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${colour}" stroke-width="2" ${extra}/>`;
    function instruments(){
        const t=state.tool,reading=M.normalize(t.ray-t.zero);let svg='';
        if(el('show-ruler').checked){
            let ticks='';for(let i=0;i<=100;i++){const x=i*4;ticks+=`<path d="M${x} 0 v${i%10===0?18:i%5===0?12:7}" stroke="#84652f" stroke-width=".8"/>`;if(i%10===0)ticks+=`<text x="${x+2}" y="31" font-size="11">${i/10}</text>`;}
            svg+=`<g transform="translate(${t.x} ${t.y}) rotate(${t.ray-90})" pointer-events="none"><rect x="0" y="0" width="405" height="40" fill="#ffe4a0" fill-opacity=".5" stroke="#ba9751"/>${ticks}<text x="375" y="33" font-size="10">cm</text></g>`;
        }
        if(!el('show-protractor').checked)return svg;
        svg+=`<g><circle cx="${t.x}" cy="${t.y}" r="148" fill="#77caec" fill-opacity=".13" stroke="#257a9c" stroke-width="2" pointer-events="stroke" data-action="centre"/>`;
        for(let d=0;d<360;d++){
            const outer=radial(t.x,t.y,148,d+t.zero),inner=radial(t.x,t.y,d%10===0?134:d%5===0?139:144,d+t.zero);
            svg+=line(outer,inner,'#317c9b','pointer-events="none"');
            if(d%10===0){const p=radial(t.x,t.y,120,d+t.zero);svg+=`<text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="${d%90===0?15:11}" font-weight="${d%90===0?700:400}" pointer-events="none">${String(d).padStart(3,'0')}</text>`;}
            if(d%5===0)svg+=line(radial(t.x,t.y,102,d+t.zero),radial(t.x,t.y,97,d+t.zero),'#36825f','pointer-events="none"');
            if(d%15===0){const p=radial(t.x,t.y,84,d+t.zero);svg+=`<text x="${p.x}" y="${p.y+3}" text-anchor="middle" font-size="10" style="fill:#226843" pointer-events="none">${M.quadrantAngle(d)}</text>`;}
        }
        const zero=radial(t.x,t.y,148,t.zero),ray=radial(t.x,t.y,139,t.ray),rayEnd=radial(t.x,t.y,330,t.ray);
        svg+=line(t,zero,'#176d9e','stroke-dasharray="6 4" pointer-events="none"')+line(t,rayEnd,'#d96a17','pointer-events="none"');
        if(reading>.05){const a=radial(t.x,t.y,64,t.zero),b=radial(t.x,t.y,64,t.ray);svg+=`<path d="M${a.x} ${a.y} A64 64 0 ${reading>180?1:0} 1 ${b.x} ${b.y}" fill="none" stroke="#d96a17" stroke-width="3" pointer-events="none"/>`;}
        svg+=`<circle cx="${zero.x}" cy="${zero.y}" r="9" fill="#176d9e" stroke="white" stroke-width="2" data-action="zero"/><circle cx="${ray.x}" cy="${ray.y}" r="11" fill="#ef8b28" stroke="white" stroke-width="2" data-action="ray"/><circle cx="${t.x}" cy="${t.y}" r="11" fill="#176d9e" fill-opacity=".75" stroke="white" stroke-width="2" data-action="centre"/><path d="M${t.x-6} ${t.y} h12 M${t.x} ${t.y-6} v12" stroke="white" pointer-events="none"/></g>`;
        return svg;
    }
    function render(){
        const {a,b}=selected();
        let svg='<defs><pattern id="bearing-grid" x="450" y="330" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke="#dae7ee" stroke-width="1"/></pattern><clipPath id="bearing-paper-clip"><rect width="900" height="640"/></clipPath></defs><rect width="900" height="640" fill="white"/><rect width="900" height="640" fill="url(#bearing-grid)"/><g clip-path="url(#bearing-paper-clip)">';
        state.lines.forEach(pair=>{const p=state.points.find(v=>v.label===pair[0]),q=state.points.find(v=>v.label===pair[1]);if(p&&q)svg+=line(M.toPaper(p,state.scale),M.toPaper(q,state.scale),'#285f79');});
        if(a){const p=M.toPaper(a,state.scale),north={x:p.x,y:Math.max(25,p.y-230)};svg+=line({x:p.x,y:Math.min(620,p.y+65)},north,'#557b8e','stroke-dasharray="7 5" pointer-events="none"')+`<path d="M${north.x-5} ${north.y+10} L${north.x} ${north.y} L${north.x+5} ${north.y+10}" fill="none" stroke="#335c72"/><text x="${north.x+10}" y="${north.y+8}" font-size="17" font-weight="700">N</text>`;if(b)svg+=line(p,M.toPaper(b,state.scale),'#c26925','stroke-dasharray="5 5" pointer-events="none"');}
        state.points.forEach(p=>{const q=M.toPaper(p,state.scale);svg+=`<g data-point="${p.label}"><circle cx="${q.x}" cy="${q.y}" r="6" fill="${p.label===state.from?'#176d9e':'#703e87'}" stroke="white" stroke-width="2"/><text x="${q.x+10}" y="${q.y-10}" font-size="19" font-weight="700">${p.label}</text></g>`;});
        svg+='<g transform="translate(64 65)" pointer-events="none"><path d="M0 -25 V25 M-25 0 H25 M-5 -18 L0 -25 L5 -18" fill="none" stroke="#2e6682" stroke-width="2"/><text x="0" y="-32" text-anchor="middle" font-size="13" font-weight="700">N</text><text x="33" y="4" font-size="13">E</text><text x="0" y="42" text-anchor="middle" font-size="13">S</text><text x="-46" y="4" font-size="13">W</text></g>';
        svg+=instruments()+'</g><rect x="12" y="606" width="340" height="25" rx="4" fill="white" fill-opacity=".95"/><text x="20" y="624" font-size="14">N ↑ · 1 square = 1 drawing cm · 1 cm = '+state.scale+' km</text>';
        paper.innerHTML=svg;
        for(const id of ['zero','ray'])if(document.activeElement!==el(id))el(id).value=round(state.tool[id]);
        const reading=M.normalize(Math.round(M.normalize(state.tool.ray-state.tool.zero)*10)/10);
        el('reading').textContent=el('show-protractor').checked?reading.toFixed(1).padStart(5,'0')+'°':'—';
        const ready=a&&M.aligned(state.tool,M.toPaper(a,state.scale));
        el('alignment').textContent=state.points.length<3?'Plot at least three locations. Then choose which direction you want to measure.':ready?'Centre and north alignment are correct. Aim the orange ray at TO.':'Centre the blue cross on FROM and align the blue 0° mark with north.';
        el('pair-label').textContent=b?`${state.from} → ${state.to}`:'a selected direction';
        el('scale-description').textContent=`Scale: 1 drawing cm represents ${state.scale} km (1:${(state.scale*100000).toLocaleString('en-GB')}). Ground locations stay fixed when scale changes.`;
        el('point-rows').innerHTML=state.points.map(p=>`<tr><th scope="row">${p.label}</th><td>${round(p.east)}</td><td>${round(p.north)}</td></tr>`).join('');
        el('record-rows').innerHTML=state.records.map(r=>{const p=state.points.find(p=>p.label===r.from),q=state.points.find(p=>p.label===r.to),km=M.distance(p,q);return `<tr><th scope="row">${r.from} → ${r.to}</th><td>${M.trueText(r.trueBearing)}</td><td>${esc(r.compassBearing)}</td><td>${round(km)} km</td><td>${round(km/r.scale)} cm (1 cm = ${r.scale} km)</td></tr>`;}).join('')||'<tr><td colspan="5">No measurements yet. Use the protractor, then check and record your answers.</td></tr>';
        const total=M.pairs(state.points).length;
        el('progress').textContent=`${state.points.length} locations of your own plotted. ${state.records.length} of ${total} possible directions recorded.${state.points.length<3?' Plot at least three locations of your choice.':''}`;
    }
    function addPoint(point){
        if(!M.inside(M.toPaper(point,state.scale))){status('That point is outside the paper. Choose a shorter drawing length.');return;}
        if(state.points.length>=8){status('This drawing supports eight locations. Undo a point or start a new drawing.');return;}
        if(state.points.some(p=>M.distance(p,point)/state.scale<.2)){status('Choose a location farther from an existing point. Bearings need distinct locations.');return;}
        remember();const label='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').find(v=>!state.points.some(p=>p.label===v));
        state.points.push({label,...point});state.to=label;options();clearAnswers();render();save();status(state.points.length<3?`${label} plotted. Add ${3-state.points.length} more location(s) of your choice.`:`${label} plotted. Choose which FROM and TO locations you want to join and measure.`);
    }
    function eventPoint(event){const point=paper.createSVGPoint();point.x=event.clientX;point.y=event.clientY;return point.matrixTransform(paper.getScreenCTM().inverse());}
    function constrain(p){return {x:Math.max(24,Math.min(876,p.x)),y:Math.max(24,Math.min(600,p.y))};}
    paper.addEventListener('pointerdown',event=>{
        if(event.button!==undefined&&event.button!==0)return;
        const p=eventPoint(event),action=event.target.closest('[data-action]')?.dataset.action,label=event.target.closest('[data-point]')?.dataset.point;
        if(action)drag={kind:action,dx:p.x-state.tool.x,dy:p.y-state.tool.y};
        else if(mode==='move'&&label){drag={kind:'point',label,before:JSON.stringify(state)};}
        else if(mode==='plot'){addPoint(M.fromPaper(constrain(p),state.scale));return;}
        else if(label&&label!==state.from){state.to=label;options();clearAnswers();render();return;}
        if(drag){event.preventDefault();paper.focus({preventScroll:true});paper.setPointerCapture(event.pointerId);}
    });
    paper.addEventListener('pointermove',event=>{
        if(!drag)return;const p=eventPoint(event);
        if(drag.kind==='centre'){Object.assign(state.tool,constrain({x:p.x-drag.dx,y:p.y-drag.dy}));}
        else if(drag.kind==='ray'||drag.kind==='zero')state.tool[drag.kind]=M.normalize(Math.atan2(p.x-state.tool.x,state.tool.y-p.y)*180/Math.PI);
        else if(drag.kind==='point'){
            const next=M.fromPaper(constrain(p),state.scale),point=state.points.find(v=>v.label===drag.label);
            if(state.points.every(q=>q===point||M.distance(q,next)/state.scale>=.2)){Object.assign(point,next);invalidate(point.label);clearAnswers();}
        }
        render();
    });
    function finishDrag(){
        if(!drag)return;
        if(drag.kind==='centre'){const p=state.points.map(p=>M.toPaper(p,state.scale)).find(p=>Math.hypot(p.x-state.tool.x,p.y-state.tool.y)<12);if(p){state.tool.x=p.x;state.tool.y=p.y;}}
        if(drag.kind==='point'){history.push(drag.before);status('Location moved. Bearings involving this point must be measured again.');}
        drag=null;render();save();
    }
    paper.addEventListener('pointerup',finishDrag);paper.addEventListener('pointercancel',finishDrag);
    app.querySelectorAll('[data-bearing-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.bearingMode;if(mode==='measure'){el('show-protractor').checked=true;render();}app.querySelectorAll('[data-bearing-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));status(mode==='plot'?'Choose your own location and click the paper to plot it.':mode==='move'?'Drag any point to reposition it. Hide the protractor if it covers a point.':'Choose your FROM and TO locations, position the protractor and measure the direction yourself.');}));
    el('plot-coordinate').addEventListener('click',()=>{const east=el('plot-east').value,north=el('plot-north').value;if(east.trim()===''||north.trim()===''||!Number.isFinite(Number(east))||!Number.isFinite(Number(north))){status('Choose both drawing coordinates for your point. You can use 0 for a coordinate.');return;}addPoint({east:Number(east)*state.scale,north:Number(north)*state.scale});});
    el('plot-ray').addEventListener('click',()=>{
        const {a}=selected(),cm=Number(el('length').value);
        if(!a||!el('show-protractor').checked||!M.aligned(state.tool,M.toPaper(a,state.scale))){status('Plot a starting point first. Show the protractor, centre it on FROM and align its zero with north.');return;}
        if(!Number.isFinite(cm)||cm<.25||cm>15){status('Choose a drawing length from 0.25 to 15 cm.');return;}
        addPoint(M.project(a,cm*state.scale,state.tool.ray));
    });
    for(const id of ['from','to'])el(id).addEventListener('change',()=>{state[id]=el(id).value;options();clearAnswers();render();save();});
    el('centre').addEventListener('click',()=>{const {a}=selected();if(a){app.querySelector('[data-bearing-mode="measure"]').click();Object.assign(state.tool,M.toPaper(a,state.scale));render();save();status(`Protractor centred at ${a.label}. Align zero with north, then aim its orange ray yourself.`);}else status('Plot your first location and select it as FROM.');});
    el('north').addEventListener('click',()=>{state.tool.zero=0;render();save();});
    for(const id of ['ray','zero'])el(id).addEventListener('input',()=>{const value=Number(el(id).value);if(el(id).value!==''&&Number.isFinite(value)&&value>=0&&value<360){state.tool[id]=value;render();save();}});
    for(const id of ['show-protractor','show-ruler'])el(id).addEventListener('change',render);
    el('scale').addEventListener('change',()=>{const next=Number(el('scale').value);if(state.points.some(p=>!M.inside(M.toPaper(p,next)))){el('scale').value=String(state.scale);status('This drawing will not fit at that scale. Keep the current scale or move the outer points closer to the paper centre.');return;}state.scale=next;render();save();status('Scale changed. Your ground locations and bearings are unchanged; drawing lengths have changed. Reposition your protractor before measuring.');});
    el('join').addEventListener('click',()=>{const {a,b}=selected();if(!a||!b){status('Plot another location and select two different points.');return;}if(!state.lines.some(p=>p.includes(a.label)&&p.includes(b.label))){remember();state.lines.push([a.label,b.label]);}render();save();status(`Line ${a.label}${b.label} drawn. Measure at ${a.label}, towards ${b.label}.`);});
    el('check').addEventListener('click',()=>{
        if(state.points.length<3){el('feedback').textContent='Plot at least three locations of your own before recording their bearings.';return;}
        const {a,b}=selected();if(!a||!b){el('feedback').textContent='Plot a point and select a direction first.';return;}
        if(!el('show-protractor').checked||!M.aligned(state.tool,M.toPaper(a,state.scale))){el('feedback').textContent='Show the protractor, centre it on FROM and align zero with north.';return;}
        if(M.difference(state.tool.ray,M.bearing(a,b))>2){el('feedback').textContent='Aim the orange measuring ray at TO before recording. Use the protractor to measure the line.';return;}
        const result=M.check(state.points,state.from,state.to,el('true').value.trim(),el('compass').value);
        if(!result.ok){el('feedback').textContent=result.message;return;}
        state.records=state.records.filter(r=>r.from!==state.from||r.to!==state.to);state.records.push({from:state.from,to:state.to,trueBearing:result.trueBearing,compassBearing:result.compassBearing,scale:state.scale});
        render();save();el('feedback').textContent=`Correct: ${state.from} → ${state.to} is ${M.trueText(result.expected)}, or ${M.compass(result.expected)}. Ground distance ${round(result.distance)} km; drawing length ${round(result.distance/state.scale)} cm.`;
    });
    el('next').addEventListener('click',()=>{const pair=M.pairs(state.points).find(p=>!state.records.some(r=>r.from===p.from&&r.to===p.to));if(!pair){status(state.points.length<2?'Plot another point first.':'Every plotted direction has been measured. Compare the back bearings in your notebook.');return;}state.from=pair.from;state.to=pair.to;options();clearAnswers();render();status(`Next: ${pair.from} → ${pair.to}. Move the protractor to the correct starting point.`);});
    el('undo').addEventListener('click',()=>{if(!history.length){status('No drawing action to undo.');return;}state=M.restore(JSON.parse(history.pop()));el('scale').value=String(state.scale);options();clearAnswers();render();save();});
    el('reset').addEventListener('click',()=>{if(!window.confirm('Start a new drawing and remove its saved point measurements?'))return;state=M.initial();history=[];el('notes').value='';el('scale').value='1';for(const id of ['length','plot-east','plot-north'])el(id).value='';el('show-protractor').checked=false;el('show-ruler').checked=false;options();clearAnswers();render();save();app.querySelector('[data-bearing-mode="plot"]').click();status('Blank paper ready. Choose your own scale and plot at least three locations.');});
    el('save').addEventListener('click',()=>save(true));el('notes').addEventListener('change',()=>save(true));
    function download(blob,filename){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    el('download-drawing').addEventListener('click',()=>download(new Blob([paper.outerHTML],{type:'image/svg+xml'}),'grade9-scale-drawing.svg'));
    el('download-notebook').addEventListener('click',()=>window.NotebookPDF.downloadSections('Grade 9: Scale drawing and bearings',[
        {title:'My located points',prompt:`Current drawing scale: 1 cm = ${state.scale} km. North is upwards.`,rows:[['Point','Easting (km)','Northing (km)'],...state.points.map(p=>[p.label,round(p.east),round(p.north)])]},
        {title:'My measured directions',rows:[['FROM → TO','True bearing','Compass bearing','Ground distance','Drawing distance / scale'],...state.records.map(r=>{const km=M.distance(state.points.find(p=>p.label===r.from),state.points.find(p=>p.label===r.to));return [r.from+' → '+r.to,M.trueText(r.trueBearing),r.compassBearing,round(km)+' km',round(km/r.scale)+` cm; 1 cm = ${r.scale} km`];})],reflection:el('notes').value}
    ],'grade9-scale-drawing-notebook.pdf'));
    el('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement===app)await document.exitFullscreen();else if(app.requestFullscreen)await app.requestFullscreen();else status('Your browser does not support full screen. Use its zoom controls.');}catch{status('Full screen is unavailable. You can keep using the drawing here.');}});
    const tabs=Array.from(app.querySelectorAll('[data-bearing-tab]'));
    function tab(id){tabs.forEach(button=>{const active=button.dataset.bearingTab===id;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;el('panel-'+button.dataset.bearingTab).hidden=!active;});if(id==='post'){const {a,b}=selected();el('post-question').textContent=a&&b?`Your selected direction is ${a.label} → ${b.label}. What is the back bearing, from ${b.label} to ${a.label}, in your own drawing?`:'Plot at least three locations and choose a direction in your experiment first.';}}
    tabs.forEach((button,index)=>{button.addEventListener('click',()=>tab(button.dataset.bearingTab));button.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tab(tabs[next].dataset.bearingTab);tabs[next].focus();});});
    el('pre-check').addEventListener('click',()=>{el('pre-feedback').textContent=el('pre-answer').value==='north-clockwise'?'Correct. The starting point and clockwise direction both matter.':'Choose clockwise from north at the starting point.';});
    el('post-check').addEventListener('click',()=>{const {a,b}=selected();if(state.points.length<3||!a||!b){el('post-feedback').textContent='Return to your experiment, plot at least three locations and choose a direction.';return;}const result=M.check(state.points,b.label,a.label,el('post-true').value.trim(),el('post-compass').value);el('post-feedback').textContent=result.ok?`Correct. In your drawing, ${b.label} → ${a.label} is ${M.trueText(result.expected)}, or ${M.compass(result.expected)}. Compare it with your forward measurement.`:result.message;});
    options();render();
    if(state.points.length>1)status('Saved drawing restored. Choose FROM and TO to continue your measurements.');
})();
