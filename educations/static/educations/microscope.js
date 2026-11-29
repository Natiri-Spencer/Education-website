(async()=>{
    'use strict';
    const get=id=>document.getElementById('micro-'+id),root=get('lab');if(!root)return;
    if(window.AcademyStorage)await window.AcademyStorage.ready;
    const model=window.MicroscopeModel,art=window.MicroscopeArt,books=window.Grade7Notebooks;
    const key='grade7-microscope-build-v1',bookKey='grade7-microscope-notebook-v1',board=get('board');
    let storage,draft={};try{storage=window.AcademyStorage||localStorage;draft=JSON.parse(storage.getItem(key)||'{}')||{};}catch(_){}
    let positions=model.restore(draft.positions),selected=null,report=draft.checked?model.inspect(positions):null,light=false,moving=null;
    const history=[],buttons=new Map();
    const procedureStates=new Map();
    for(const part of model.parts){
        const step=document.createElement('li');step.dataset.microProcedurePart=part.id;
        const instruction=document.createElement('span');instruction.textContent='Drag '+part.name+' from the Parts tray onto the bench. Listen for a click when it fits.';
        const placement=document.createElement('small');placement.textContent='In tray';
        step.append(instruction,placement);get('build-steps').append(step);procedureStates.set(part.id,placement);
    }
    const ghost=document.createElement('span');ghost.className='micro-ghost';ghost.hidden=true;root.append(ghost);
    for(const id of ['observation','explanation']){
        get(id).value=typeof draft[id]==='string'?draft[id].slice(0,1200):'';
        get(id).oninput=()=>{persist();get('save-status').textContent='';};
    }
    function persist(){try{storage.setItem(key,JSON.stringify({positions,checked:!!report,observation:get('observation').value,explanation:get('explanation').value}));}catch(_){get('storage').textContent='Device saving is unavailable. Keep this page open to retain your build.';}}
    function message(text){get('feedback').textContent=text;}
    let audio;
    function clickSound(){
        try{
            const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
            audio=audio||new Audio();
            // Resume during the placement gesture; audio failures must not interrupt assembly.
            if(audio.state==='suspended')audio.resume().catch(()=>{});
            const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
            oscillator.type='triangle';oscillator.frequency.setValueAtTime(1600,now);oscillator.frequency.exponentialRampToValueAtTime(400,now+.035);
            gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.25,now+.002);gain.gain.exponentialRampToValueAtTime(.0001,now+.055);
            oscillator.connect(gain);gain.connect(audio.destination);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start(now);oscillator.stop(now+.06);
        }catch(_){}
    }
    function placementFeedback(id,wasFitted){
        const name=model.item[id].name;
        if(model.isFitted(id,positions)){
            if(!wasFitted)clickSound();
            message(id==='base'?'Base positioned. Fit the other parts relative to it.':name+' correctly fitted.');
        }else message(positions.base?name+' is not correctly fitted yet. Adjust its position until you hear a click.':'Place the base first, then fit '+name.toLowerCase()+' relative to it.');
    }
    function snapshot(){history.push(JSON.stringify(positions));if(history.length>40)history.shift();}
    function edited(){report=null;light=false;get('save-status').textContent='';}
    function coords(event){const p=board.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(board.getScreenCTM().inverse());}
    function place(id,p){const wasFitted=model.isFitted(id,positions);snapshot();positions[id]=model.clamp(id,p);selected=id;edited();persist();render();placementFeedback(id,wasFitted);}
    function nudge(dx,dy){if(!selected||!positions[selected])return;const wasFitted=model.isFitted(selected,positions);snapshot();const p=positions[selected];positions[selected]=model.clamp(selected,{x:p.x+dx,y:p.y+dy});edited();persist();render();placementFeedback(selected,wasFitted);}
    function render(){
        const count=Object.keys(positions).length;
        for(const [id,label] of procedureStates){const fitted=model.isFitted(id,positions);label.textContent=fitted?(id==='base'?'Base positioned':'Correctly fitted'):(positions[id]?'Adjust position':'In tray');label.dataset.placed=String(fitted);}
        get('count').textContent=model.inspect(positions).score+' / '+model.parts.length+' parts fitted ('+count+' placed)';get('remaining').textContent=model.parts.length-count+' available';
        get('selected').textContent=selected?model.item[selected].name+' selected. Choose a bench position or move the part.':'Choose a part to place or move.';
        get('selection').value=selected||'';
        for(const [id,button] of buttons){button.disabled=!!positions[id];button.setAttribute('aria-pressed',String(id===selected));}
        get('check').disabled=count!==model.parts.length;
        get('return').disabled=!selected||!positions[selected];get('undo').disabled=!history.length;
        for(const button of root.querySelectorAll('[data-micro-move]'))button.disabled=!selected||!positions[selected];
        get('light').disabled=!report?.passed;get('light').textContent=light?'Hide light path':'Trace the light path';
        const order=model.parts.filter(part=>positions[part.id]).sort((a,b)=>a.layer-b.layer);
        if(selected&&positions[selected]){const index=order.findIndex(p=>p.id===selected);order.push(...order.splice(index,1));}
        let content=art.defs('micro-work')+'<ellipse cx="400" cy="516" rx="260" ry="11" fill="#8eafbd" opacity=".12"/>';
        for(const part of order){
            const p=positions[part.id],[x,y,w,h]=part.bounds;
            content+='<g data-micro-part="'+part.id+'" transform="translate('+p.x+' '+p.y+')">';
            // Hit areas follow the part itself and never reveal a destination.
            content+='<rect x="'+(x-3)+'" y="'+(y-3)+'" width="'+(w+6)+'" height="'+(h+6)+'" rx="7" fill="transparent"/>';
            content+=art.draw(part.id,'micro-work');
            if(selected===part.id)content+='<rect x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" rx="8" fill="none" stroke="#2a8679" stroke-width="1.5" stroke-dasharray="4 4" pointer-events="none"/>';
            content+='</g>';
        }
        if(model.isFitted('arm',positions)&&!model.isFitted('stage',positions)){
            const arm=positions.arm,stage=model.item.stage;
            const x=stage.x+positions.base.x-model.item.base.x-arm.x,y=stage.y+positions.base.y-model.item.base.y-arm.y;
            const labelX=Math.min(86,792-arm.x-142);
            // Match the fitting check even when the arm is slightly off-centre within its tolerance.
            content+='<g data-micro-stage-guide="true" transform="translate('+arm.x+' '+arm.y+')" pointer-events="none" role="img" aria-label="Stage mounting point on the arm. Align the right edge of the stage with the marked bracket.">';
            content+='<path d="M'+(x-100)+' '+(y+5)+'H'+(x+100)+'" fill="none" stroke="#fff" stroke-width="7"/>';
            content+='<path d="M'+(x-100)+' '+(y+5)+'H'+(x+100)+'" fill="none" stroke="#a54d00" stroke-width="3" stroke-dasharray="7 5"/>';
            content+='<path d="M'+(x+100)+' '+(y-7)+'V'+(y+17)+'H35" fill="none" stroke="#fff" stroke-width="8"/>';
            content+='<path d="M'+(x+100)+' '+(y-7)+'V'+(y+17)+'H35" fill="none" stroke="#a54d00" stroke-width="4"/>';
            content+='<path d="M35 '+(y+17)+'L'+labelX+' 49" fill="none" stroke="#a54d00" stroke-width="2"/>';
            content+='<rect x="'+labelX+'" y="34" width="142" height="49" rx="7" fill="#fff6dd" stroke="#a54d00" stroke-width="1.5"/>';
            content+='<text x="'+(labelX+10)+'" y="53" fill="#713600" font-family="system-ui,sans-serif" font-size="12" font-weight="700">Fit stage here</text><text x="'+(labelX+10)+'" y="71" fill="#713600" font-family="system-ui,sans-serif" font-size="10">Align its right edge</text></g>';
        }
        if(light&&report?.passed){const dx=positions.base.x-model.item.base.x,dy=positions.base.y-model.item.base.y;content+='<g transform="translate('+dx+' '+dy+')"><path class="micro-light-trace" d="M365 404V197L317 111"/></g>';}
        board.innerHTML=content;
        if(report)message(report.passed?'Model assembled successfully: 12 / 12 parts fitted. You can now trace the light path and record your observations.':'Practice check: '+report.score+' / '+report.total+' parts fitted. Review your arrangement, revise it and check again.');
    }
    for(const part of [...model.parts].sort((a,b)=>a.name.localeCompare(b.name))){
        const option=document.createElement('option');option.value=part.id;option.textContent=part.name;get('selection').append(option);
        const button=document.createElement('button');button.type='button';button.draggable=true;button.dataset.microItem=part.id;
        button.innerHTML=art.preview(part.id);const label=document.createElement('span');label.textContent=part.name;button.append(label);
        button.onclick=()=>{selected=part.id;render();};button.ondragstart=event=>{selected=part.id;event.dataTransfer.setData('text/plain','micro:'+part.id);};
        let touch=null,moved=false,suppress=0;
        button.addEventListener('click',event=>{if(performance.now()<suppress){event.preventDefault();event.stopImmediatePropagation();}},true);
        button.onpointerdown=event=>{if(event.pointerType!=='touch')return;touch={x:event.clientX,y:event.clientY};moved=false;button.setPointerCapture(event.pointerId);};
        button.onpointermove=event=>{if(!touch)return;moved||=Math.hypot(event.clientX-touch.x,event.clientY-touch.y)>8;if(moved){ghost.hidden=false;ghost.textContent=part.name;ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';}};
        button.onpointerup=event=>{if(!touch)return;touch=null;ghost.hidden=true;if(!moved)return;suppress=performance.now()+450;const b=board.getBoundingClientRect();if(event.clientX>=b.left&&event.clientX<=b.right&&event.clientY>=b.top&&event.clientY<=b.bottom)place(part.id,coords(event));};
        button.onpointercancel=()=>{touch=null;ghost.hidden=true;};buttons.set(part.id,button);get('parts').append(button);
    }
    board.ondragover=event=>event.preventDefault();board.ondrop=event=>{event.preventDefault();const data=event.dataTransfer.getData('text/plain');if(data.startsWith('micro:')&&model.item[data.slice(6)])place(data.slice(6),coords(event));};
    board.onpointerdown=event=>{
        const group=event.target.closest('[data-micro-part]'),p=coords(event);
        if(selected&&!positions[selected]){place(selected,p);return;}
        if(group){selected=group.dataset.microPart;moving={id:selected,wasFitted:model.isFitted(selected,positions),x:p.x-positions[selected].x,y:p.y-positions[selected].y,startX:event.clientX,startY:event.clientY,changed:false};board.setPointerCapture(event.pointerId);board.focus({preventScroll:true});render();}
        else if(selected){place(selected,p);}
    };
    board.onpointermove=event=>{
        if(!moving)return;
        if(!moving.changed&&Math.hypot(event.clientX-moving.startX,event.clientY-moving.startY)<3)return;
        if(!moving.changed){snapshot();moving.changed=true;edited();}
        const p=coords(event);positions[moving.id]=model.clamp(moving.id,{x:p.x-moving.x,y:p.y-moving.y});render();
    };
    function finishMove(){if(moving?.changed){persist();placementFeedback(moving.id,moving.wasFitted);}moving=null;}
    board.onpointerup=finishMove;board.onpointercancel=finishMove;
    board.onkeydown=event=>{
        const arrows={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};
        if(arrows[event.key]){event.preventDefault();nudge(...arrows[event.key]);}
        else if((event.key==='Enter'||event.key===' ')&&selected){event.preventDefault();if(!positions[selected])place(selected,{x:400,y:280});}
    };
    get('selection').onchange=()=>{selected=get('selection').value||null;render();};
    for(const button of root.querySelectorAll('[data-micro-move]'))button.onclick=()=>nudge(...button.dataset.microMove.split(',').map(Number));
    get('return').onclick=()=>{if(!selected||!positions[selected])return;snapshot();delete positions[selected];edited();persist();render();message('Part returned to the tray.');};
    get('undo').onclick=()=>{if(!history.length)return;positions=JSON.parse(history.pop());edited();persist();render();message('Last change undone.');};
    get('reset').onclick=()=>{if(!confirm('Restart this build? Your saved notebook entries will be kept.'))return;snapshot();positions={};selected=null;edited();persist();render();message('A fresh bench. Build your model independently.');};
    get('check').onclick=()=>{if(Object.keys(positions).length!==model.parts.length)return;report=model.inspect(positions);light=false;persist();render();};
    get('light').onclick=()=>{if(!report?.passed)return;light=!light;selected=null;render();if(light)message('Light travels from the illuminator through the diaphragm and condenser, through a specimen slide when placed on the stage, into the objective and through the head to the eyepiece. This is a simplified light-path model.');};
    get('zoom').onchange=()=>{board.style.width=Number(get('zoom').value)*100+'%';};
    function notebook(){const book=books.catalogue.find(b=>b.id==='microscope');books.render(get('log'),books.rows(book),3);}
    get('save').onclick=()=>{
        if(!report?.passed){get('save-status').textContent='Complete and check your model before recording the practical.';return;}
        if(!get('observation').value.trim()||!get('explanation').value.trim()){get('save-status').textContent='Complete your observation and explanation before saving.';return;}
        const rows=books.load(bookKey);rows.push({stage:'Microscope assembly',answer:'My observation: '+get('observation').value+'\nMy explanation: '+get('explanation').value,mark:'Practice check: 12 / 12 parts fitted. Explanation for teacher review.'});
        get('save-status').textContent=books.save(bookKey,rows)?'Saved to your Grade 7 practical notebook.':'Save failed. Keep this page open and retry.';notebook();
    };
    render();notebook();
})();
