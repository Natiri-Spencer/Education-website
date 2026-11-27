(async()=>{
    'use strict';
    const root=document.getElementById('measuring-current-lab'),open=document.getElementById('open-measuring-current');
    if(!root||!open)return;
    if(window.AcademyStorage)await window.AcademyStorage.ready;
    const model=window.MeasuringCurrent,art=window.Grade7ElectricalApparatus,books=window.Grade7Notebooks;
    const get=id=>document.getElementById('mc-'+id),bench=get('bench'),key='grade7-measuring-current-build-v1',bookKey='grade7-measuring-current-notebook-v1';
    let storage,state,selected=null,terminal=null,selectedLead=null,oldOverflow='',openingFocus=null;
    try{storage=window.AcademyStorage||localStorage;state=model.restore(JSON.parse(storage.getItem(key)||'null'));}catch(_){state=model.create();}
    const devices=new Map(),shelf=new Map();
    const ghost=document.createElement('span');ghost.className='mc-ghost';ghost.hidden=true;root.append(ghost);
    const tray=document.createElement('div');tray.className='mc-apparatus mc-wire-tray';tray.setAttribute('aria-label','Unused connecting wires');get('equipment').append(tray);
    const leadColors=['#ee9b66','#6ac6db','#c3da85','#d7a1e9'];
    const leadButtons=[];
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
    get('pause-flow').checked=reducedMotion.matches;
    get('pause-flow').onchange=()=>wires();
    reducedMotion.addEventListener('change',event=>{if(event.matches)get('pause-flow').checked=true;wires();});
    document.addEventListener('visibilitychange',()=>{if(!root.hidden)wires();});
    const status=text=>get('status').textContent=text;
    function persist(){try{storage.setItem(key,JSON.stringify(state));}catch(_){status('Changes remain in this tab. Browser saving is unavailable.');}}
    function battery(){return '<g><rect x="-73" y="-40" width="146" height="99" rx="10" fill="#344c5c" stroke="#8eabbc"/><rect x="-60" y="-30" width="120" height="53" rx="6" fill="#193745" stroke="#617e8e"/><text x="0" y="-7" text-anchor="middle" fill="#d6edf3" font-size="17">3 V BATTERY</text><text x="0" y="10" text-anchor="middle" fill="#9cc2d0" font-size="8">PROTECTED TRAINING MODULE</text><circle cx="-58" cy="30" r="8" fill="#d45c4f" stroke="#ecb19c"/><circle cx="58" cy="30" r="8" fill="#334955" stroke="#9cb5c1"/><text x="-58" y="34" text-anchor="middle" fill="white" font-size="12">+</text><text x="58" y="34" text-anchor="middle" fill="white" font-size="12">−</text></g>';}
    function picture(id,prefix){
        const reading=model.measure(state).current;
        return '<svg viewBox="-90 -75 180 150" aria-hidden="true">'+art.defs(prefix)+(id==='battery'?battery():art.render(id,prefix,{closed:state.closed,value:reading}))+'</svg>';
    }
    function point(event){const r=bench.getBoundingClientRect();return {x:(event.clientX-r.left)*900/r.width,y:(event.clientY-r.top)*520/r.height};}
    function position(id,p){state.positions[id]={x:Math.max(90,Math.min(810,p.x)),y:Math.max(90,Math.min(430,p.y))};}
    function place(id,p){
        if(state.closed){status('Open the switch before changing your setup.');return;}
        if(id==='wires'){state.wireSupply=true;state.wirePoint={x:Math.max(90,Math.min(810,p.x)),y:Math.max(90,Math.min(430,p.y))};status('Four connecting wires are ready. Select a numbered wire, then its two terminals.');}
        else{position(id,p);status(model.items[id]+' placed on the bench.');}
        selected=null;persist();render();
    }
    function join(id){
        if(state.closed){status('Open the switch before changing connections.');return;}
        if(!state.wireSupply){status('Bring connecting wires from the shelf before wiring.');return;}
        if(!terminal){terminal=id;status('First terminal selected. Select the other end of your wire.');render();return;}
        if(terminal===id){terminal=null;render();return;}
        const connected=model.connect(state,terminal,id,selectedLead);terminal=null;if(connected)selectedLead=null;
        status(connected?'Connection added.':'That connection could not be added. Remove an existing wire if you want to change it.');
        persist();render();
    }
    function terminalAt(x,y){
        const direct=document.elementFromPoint(x,y)?.closest('[data-mc-terminal]');
        if(direct)return direct.dataset.mcTerminal;
        // A forgiving hit area helps fingers land on the visible sockets.
        let nearest=null,distance=24;
        for(const post of root.querySelectorAll('[data-mc-terminal]')){
            if(post.disabled||!post.getClientRects().length)continue;
            const r=post.getBoundingClientRect(),d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);
            if(d<distance){distance=d;nearest=post.dataset.mcTerminal;}
        }
        return nearest;
    }
    function preview(id,event){
        let line=get('draft');
        if(!line){line=document.createElementNS('http://www.w3.org/2000/svg','path');line.id='mc-draft';line.setAttribute('fill','none');line.setAttribute('stroke-width','4');line.setAttribute('stroke-dasharray','7 5');get('leads').append(line);}
        const post=root.querySelector('[data-mc-terminal="'+id+'"]'),r=post.getBoundingClientRect(),b=bench.getBoundingClientRect(),end=point(event);
        const x=(r.left+r.width/2-b.left)*900/b.width,y=(r.top+r.height/2-b.top)*520/b.height;
        line.setAttribute('stroke',leadColors[selectedLead??[0,1,2,3].find(n=>!state.leadIds.includes(n))]||'#f8cd77');
        line.setAttribute('d','M'+x+' '+y+' Q'+((x+end.x)/2)+' '+(Math.max(y,end.y)+35)+' '+end.x+' '+end.y);
    }
    function wires(){
        const r=bench.getBoundingClientRect();
        if(!r.width||!r.height)return;
        get('leads').replaceChildren();
        const route=model.chargeRoute(state),flow=route.length>0,paused=get('pause-flow').checked||document.hidden;
        root.dataset.chargeFlow=flow?(paused?'paused':'running'):'off';
        get('flow-status').textContent=flow?(paused?'Current is flowing; animation paused.':'Charge flowing · conventional current direction'):state.closed?'No complete circuit — no charge flow.':'Switch open — no current.';
        for(const [index,pair] of state.wires.entries()){
            const points=pair.map(id=>{
                const rect=root.querySelector('[data-mc-terminal="'+id+'"]').getBoundingClientRect();
                return {x:(rect.left+rect.width/2-r.left)*900/r.width,y:(rect.top+rect.height/2-r.top)*520/r.height};
            });
            const [a,b]=points,d='M'+a.x+' '+a.y+' C'+a.x+' '+(a.y+70)+' '+b.x+' '+(b.y+70)+' '+b.x+' '+b.y;
            for(const [width,color] of [[7,'#091a28'],[4,leadColors[state.leadIds[index]]]]){
                const path=document.createElementNS('http://www.w3.org/2000/svg','path');
                path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',color);path.setAttribute('stroke-width',width);get('leads').append(path);
            }
            const direction=route.find(part=>part.index===index);
            if(direction){
                const markers=document.createElementNS('http://www.w3.org/2000/svg','path');
                markers.setAttribute('d',d);markers.setAttribute('class','mc-charge-markers');
                markers.setAttribute('pathLength','240');markers.dataset.from=direction.from;markers.dataset.to=direction.to;
                markers.style.animationDirection=direction.forward?'normal':'reverse';
                markers.style.animationPlayState=paused?'paused':'running';get('leads').append(markers);
            }
        }
    }
    function render(){
        const reading=model.measure(state);
        tray.hidden=!state.wireSupply||state.wires.length>=3;
        tray.style.left=state.wirePoint.x/9+'%';tray.style.top=state.wirePoint.y/5.2+'%';
        tray.innerHTML='<svg viewBox="0 0 180 150" aria-hidden="true">'+[0,1,2,3].filter(id=>!state.leadIds.includes(id)).map((id,i)=>'<path d="M24 '+(25+i*26)+' C70 '+(5+i*26)+' 110 '+(45+i*26)+' 150 '+(25+i*26)+'" stroke="'+leadColors[id]+'" stroke-width="6" fill="none"/><rect x="15" y="'+(20+i*26)+'" width="16" height="10" rx="3" fill="'+leadColors[id]+'"/><rect x="145" y="'+(20+i*26)+'" width="16" height="10" rx="3" fill="'+leadColors[id]+'"/>').join('')+'</svg><span class="mc-device-name">Unused leads</span>';
        get('lead-count').textContent=state.wireSupply?(4-state.wires.length)+' of 4 available':'4 leads on the shelf';
        leadButtons.forEach((button,id)=>{
            button.disabled=!state.wireSupply||state.closed||state.leadIds.includes(id);
            button.setAttribute('aria-pressed',String(selectedLead===id));
            button.querySelector('span').textContent='Wire '+(id+1)+(state.leadIds.includes(id)?' · Connected':'');
        });
        for(const [id,button] of shelf){button.disabled=state.closed||(id==='wires'?state.wireSupply:!!state.positions[id]);button.setAttribute('aria-pressed',String(selected===id));}
        for(const [id,device] of devices){
            const p=state.positions[id];device.hidden=!p;if(!p)continue;
            device.style.left=p.x/9+'%';device.style.top=p.y/5.2+'%';
            device.querySelector('.mc-picture').innerHTML=picture(id,'mc-bench-'+id);
            if(id==='switch'){
                const power=device.querySelector('.mc-device-power');
                power.textContent=state.closed?'ON':'OFF';
                power.setAttribute('aria-pressed',String(state.closed));
                power.setAttribute('aria-label',state.closed?'Open switch, turn circuit off':'Close switch, turn circuit on');
            }
            for(const post of device.querySelectorAll('[data-mc-terminal]')){post.setAttribute('aria-pressed',String(post.dataset.mcTerminal===terminal));post.disabled=state.closed;}
        }
        get('selection').textContent=selected?model.items[selected]+' selected. Choose a bench position.':state.wireSupply?'Choose a numbered wire below the bench, or drag between two terminals.':'No apparatus selected.';
        get('toggle').textContent=state.closed?'ON · Open switch / turn OFF':'OFF · Close switch / turn ON';get('toggle').setAttribute('aria-pressed',String(state.closed));
        get('toggle').disabled=!state.positions.switch;
        get('state').textContent=state.closed?'Switch closed':'Switch open';
        get('clear').disabled=state.closed||!state.wires.length;
        get('record').disabled=!reading.valid;
        get('wire-list').replaceChildren();
        state.wires.forEach((pair,index)=>{
            const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent='Wire '+(state.leadIds[index]+1)+': '+pair.join(' ↔ ')+' · Remove';button.disabled=state.closed;
            button.onclick=()=>{state.wires.splice(index,1);state.leadIds.splice(index,1);terminal=null;selectedLead=null;persist();render();};li.append(button);get('wire-list').append(li);
        });
        wires();
    }
    function notebook(){const book=books.catalogue.find(b=>b.id==='measuring-current');books.render(get('log'),books.rows(book),3);}
    for(const id of ['battery','ammeter','switch']){
        const device=document.createElement('div');device.className='mc-apparatus';device.dataset.mcDevice=id;device.tabIndex=0;device.setAttribute('role','group');device.setAttribute('aria-label',model.items[id]+'. Use arrow keys to move.');
        const drawing=document.createElement('div');drawing.className='mc-picture';device.append(drawing);
        const name=document.createElement('span');name.className='mc-device-name';name.textContent=model.items[id];device.append(name);
        model.offsets[id].forEach(([x,y],index)=>{
            const post=document.createElement('button'),tag=id+(index===0?'+':'-');post.type='button';post.className='mc-terminal';post.dataset.mcTerminal=tag;
            post.style.left=(90+x)/1.8+'%';post.style.top=(75+y)/1.5+'%';post.textContent=index===0?'+':'−';post.setAttribute('aria-label',model.items[id]+' terminal '+(index===0?'plus':'minus'));
            let start=null,moved=false,suppress=0;
            post.onpointerdown=event=>{if(state.closed)return;event.stopPropagation();start={x:event.clientX,y:event.clientY};moved=false;post.setPointerCapture(event.pointerId);};
            post.onpointermove=event=>{if(start&&Math.hypot(event.clientX-start.x,event.clientY-start.y)>8){moved=true;preview(tag,event);}};
            post.onpointerup=event=>{if(!start)return;start=null;if(!moved)return;suppress=performance.now()+400;get('draft')?.remove();const end=terminalAt(event.clientX,event.clientY);if(end){terminal=tag;join(end);}};
            post.onpointercancel=()=>{start=null;get('draft')?.remove();};post.onclick=event=>{event.stopPropagation();if(performance.now()>suppress)join(tag);};device.append(post);
        });
        if(id==='switch'){
            const power=document.createElement('button');power.type='button';power.className='mc-device-power';power.onclick=event=>{event.stopPropagation();toggle();};device.append(power);
        }
        let moving=null;
        device.onpointerdown=event=>{
            if(event.target.closest('button')||state.closed)return;
            event.preventDefault();const p=point(event);moving={x:p.x-state.positions[id].x,y:p.y-state.positions[id].y};device.setPointerCapture(event.pointerId);device.focus({preventScroll:true});
        };
        device.onpointermove=event=>{if(!moving)return;const p=point(event);position(id,{x:p.x-moving.x,y:p.y-moving.y});render();};
        device.onpointerup=()=>{if(moving){moving=null;persist();}};device.onpointercancel=()=>{moving=null;persist();};
        device.onkeydown=event=>{if(event.target!==device||state.closed)return;const deltas={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};const d=deltas[event.key];if(d){event.preventDefault();const p=state.positions[id];position(id,{x:p.x+d[0],y:p.y+d[1]});persist();render();}};
        devices.set(id,device);get('equipment').append(device);
    }
    for(const [id,name] of Object.entries(model.items)){
        const button=document.createElement('button');button.type='button';button.draggable=true;button.dataset.mcItem=id;button.innerHTML=picture(id,'mc-shelf-'+id);const text=document.createElement('span');text.textContent=id==='wires'?'Connecting wires · 4 leads':name;button.append(text);
        button.onclick=()=>{selected=id;render();};button.ondragstart=event=>{selected=id;event.dataTransfer.setData('text/plain','mc:'+id);};
        let start=null,moved=false,suppress=0;
        button.addEventListener('click',event=>{if(performance.now()<suppress){event.preventDefault();event.stopImmediatePropagation();}},true);
        button.onpointerdown=event=>{if(event.pointerType!=='touch')return;start={x:event.clientX,y:event.clientY};moved=false;button.setPointerCapture(event.pointerId);};
        button.onpointermove=event=>{if(!start)return;moved||=Math.hypot(event.clientX-start.x,event.clientY-start.y)>8;if(moved){ghost.hidden=false;ghost.textContent=name;ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';}};
        button.onpointerup=event=>{if(!start)return;start=null;ghost.hidden=true;if(!moved)return;suppress=performance.now()+400;const r=bench.getBoundingClientRect();if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)place(id,point(event));};
        button.onpointercancel=()=>{start=null;ghost.hidden=true;};shelf.set(id,button);get('shelf-items').append(button);
    }
    for(let id=0;id<4;id++){
        const button=document.createElement('button');button.type='button';button.dataset.mcLead=String(id);
        button.innerHTML='<svg viewBox="0 0 100 34" aria-hidden="true"><path d="M12 15 C40 0 60 30 88 15" fill="none" stroke="'+leadColors[id]+'" stroke-width="4"/><rect x="4" y="10" width="15" height="10" rx="3" fill="'+leadColors[id]+'"/><rect x="81" y="10" width="15" height="10" rx="3" fill="'+leadColors[id]+'"/></svg><span></span>';
        button.onclick=()=>{selectedLead=id;selected=null;terminal=null;status('Wire '+(id+1)+' selected. Select its first terminal, then its second terminal.');render();};
        get('wire-choices').append(button);leadButtons.push(button);
    }
    bench.ondragover=event=>event.preventDefault();bench.ondrop=event=>{event.preventDefault();const data=event.dataTransfer.getData('text/plain');if(data.startsWith('mc:')&&model.items[data.slice(3)])place(data.slice(3),point(event));};
    bench.onclick=event=>{if(selected&&!event.target.closest('.mc-apparatus'))place(selected,point(event));};
    bench.onkeydown=event=>{if(event.target===bench&&selected&&(event.key==='Enter'||event.key===' ')){event.preventDefault();place(selected,{x:450,y:260});}};
    function toggle(){state.closed=!state.closed;terminal=null;const reading=model.measure(state);selectedLead=null;status(!state.closed?'Switch opened.':reading.valid?'Switch closed. Observe the ammeter and record your answers.':'Switch closed. The meter reads zero. Open the switch and review your arrangement.');persist();render();}
    get('toggle').onclick=toggle;
    get('clear').onclick=()=>{if(state.closed)return;state.wires=[];state.leadIds=[];terminal=null;selectedLead=null;persist();render();};
    get('reset').onclick=()=>{if(!confirm('Clear the bench? Saved notebook records will be kept.'))return;state=model.create();selected=null;terminal=null;selectedLead=null;for(const id of ['reading','definition','unit'])get(id).value='';get('mark').textContent='';status('The bench is ready for your investigation.');persist();render();};
    for(const id of ['reading','definition','unit']){get(id).value=state.answers[id]||'';get(id).onchange=()=>{state.answers[id]=get(id).value;get('mark').textContent='';persist();};}
    get('record').onclick=()=>{
        const measurement=model.measure(state),result=model.assess(state.answers,measurement.current);
        if(!measurement.valid||!result.complete){get('mark').textContent='Complete your measurement and select an answer for all three questions.';return;}
        const answer=['reading','definition','unit'].map(id=>get(id).previousElementSibling.textContent+' '+get(id).selectedOptions[0].textContent).join('\n');
        const mark='Practice check '+result.score+'/3. Reading: '+measurement.current.toFixed(2)+' A. Current is the rate of flow of electric charge. Its SI unit is the ampere (A).';
        const entries=books.load(bookKey);entries.push({stage:'Measuring current',answer,mark});
        get('mark').textContent=books.save(bookKey,entries)?mark:'Save failed. Keep this page open and try again.';notebook();
    };
    open.onclick=()=>{openingFocus=document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';root.hidden=false;render();get('back').focus();};
    function close(){root.hidden=true;document.body.style.overflow=oldOverflow;openingFocus?.focus();persist();}
    get('back').onclick=close;
    root.onkeydown=event=>{
        if(event.key==='Escape'){event.preventDefault();close();}
        if(event.key==='Tab'){
            const controls=[...root.querySelectorAll('button,select,[tabindex="0"],summary')].filter(e=>!e.disabled&&e.getClientRects().length);
            const first=controls[0],last=controls.at(-1);
            if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
            else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
        }
    };
    new ResizeObserver(()=>{if(!root.hidden)wires();}).observe(bench);
    render();notebook();
})();
