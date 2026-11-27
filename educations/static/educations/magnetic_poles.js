(async () => {
    'use strict';
    const app=document.getElementById('magnetic-poles-app');
    if(!app)return;
    const el=id=>document.getElementById('mp-'+id);
    const model=window.MagneticPoles;
    if(window.AcademyStorage)await window.AcademyStorage.ready;
    const books=window.Grade7Notebooks;
    const key='grade7-magnetism-poles';
    const draftKey='grade7-magnetism-poles-build-v1';
    let storage, saved={};
    try{storage=window.AcademyStorage||localStorage;saved=JSON.parse(storage.getItem(draftKey)||'{}')||{};}catch(_){}
    const state={
        placed:Array.isArray(saved.placed)?saved.placed.filter(id=>['magnet','paper','filings'].includes(id)):[],
        prediction:['ends','middle','even'].includes(saved.prediction)?saved.prediction:'',
        vertical:saved.vertical===true,
        sprinkled:saved.sprinkled===true,
        progress:0,
        answer:['ends','middle','even'].includes(saved.answer)?saved.answer:'',
        conclusion:typeof saved.conclusion==='string'?saved.conclusion.slice(0,1000):'',
    };
    // Migrate earlier builds while retaining notebook history and learner writing.
    if(!state.placed.includes('paper'))state.placed=[];
    if(!state.placed.includes('filings'))state.placed=state.placed.filter(id=>id!=='magnet');
    state.sprinkled=state.placed.includes('paper')&&state.placed.includes('filings');
    state.progress=model.ready(state)&&saved.complete===true?1:0;
    let selected=null, frame=null, start=null, running=false;
    const names={magnet:'bar magnet',paper:'piece of paper',filings:'iron filings shaker'};
    const ghost=document.createElement('div');
    ghost.className='mp-drag-preview';
    ghost.hidden=true;
    ghost.setAttribute('aria-hidden','true');
    app.append(ghost);
    let suppressClickUntil=0;
    const particles=model.particles();
    const canvas=el('canvas'),ctx=canvas.getContext('2d');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    el('still').checked=reduced.matches;
    el('prediction').disabled=false;
    el('prediction').value=state.prediction;
    el('answer').value=state.answer;
    el('conclusion').value=state.conclusion;

    function persist(){
        try{storage.setItem(draftKey,JSON.stringify({...state,complete:state.progress===1}));}
        catch(_){el('mark').textContent='Device saving unavailable. Keep this tab open to retain your work.';}
    }
    function say(text){el('status').textContent=text;}
    function notebook(){
        const book=books.catalogue.find(book=>book.id==='mag-poles');
        books.render(el('log'),books.rows(book),3);
    }
    function draw(){
        ctx.setTransform(2,0,0,2,0,0);
        ctx.clearRect(0,0,640,380);
        ctx.fillStyle='#132b3d';ctx.fillRect(0,0,640,380);
        if(state.placed.includes('paper')){
            ctx.fillStyle='#080f1766';ctx.fillRect(62,34,520,324);
            ctx.fillStyle='#f6ecd6';ctx.fillRect(58,28,520,324);
        }
        if(state.placed.includes('magnet')){
            ctx.save();ctx.translate(318,190);ctx.rotate(state.vertical?Math.PI/2:0);
            ctx.globalAlpha=state.placed.includes('paper')?.48:1;
            ctx.fillStyle='#d34556';ctx.fillRect(-85,-18,85,36);
            ctx.fillStyle='#286fbf';ctx.fillRect(0,-18,85,36);
            ctx.strokeStyle='#d7e9ff';ctx.lineWidth=2;ctx.strokeRect(-85,-18,170,36);
            ctx.globalAlpha=1;ctx.fillStyle=state.placed.includes('paper')?'#6d4b50':'white';
            ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText('N',-45,6);ctx.fillText('S',45,6);
            ctx.restore();
        }
        if(state.sprinkled){
            ctx.save();ctx.translate(318,190);
            ctx.strokeStyle='#303438';ctx.lineWidth=1.45;ctx.lineCap='round';
            const rotation=state.vertical?Math.PI/2:0;
            for(const p of particles){
                const tx=p.x*Math.cos(rotation)-p.y*Math.sin(rotation);
                const ty=p.x*Math.sin(rotation)+p.y*Math.cos(rotation);
                const t=state.progress;
                const x=p.sx+(tx-p.sx)*t,y=p.sy+(ty-p.sy)*t;
                const target=p.angle+rotation;
                const a=p.sa+Math.atan2(Math.sin(2*(target-p.sa)),Math.cos(2*(target-p.sa)))*.5*t;
                ctx.beginPath();ctx.moveTo(x-Math.cos(a)*2.2,y-Math.sin(a)*2.2);ctx.lineTo(x+Math.cos(a)*2.2,y+Math.sin(a)*2.2);ctx.stroke();
            }
            ctx.restore();
        }
        if(state.placed.includes('filings')){
            ctx.fillStyle='#b0bec5';ctx.fillRect(588,120,34,7);
            ctx.fillStyle='#665c49';ctx.fillRect(590,129,30,50);
            ctx.fillStyle='#eee5cd';ctx.font='12px system-ui';ctx.fillText('Fe',598,157);
        }
        ctx.fillStyle='#bed2e0';ctx.font='13px system-ui';ctx.textAlign='center';
        ctx.fillText(state.placed.includes('magnet')?'Top view · magnet beneath the paper':state.sprinkled?'Iron filings on paper · add the magnet underneath':'Workbench · top view',318,18);
        canvas.setAttribute('aria-label',state.progress===1?'Iron filings form curved chains, with dense clusters near both ends of the magnet.':state.sprinkled?'Iron filings scattered evenly on the paper.':'Workbench. '+state.placed.join(', '));
    }
    function render(){
        const complete=state.progress===1;
        app.querySelectorAll('[data-mp-item]').forEach(button=>{
            button.disabled=state.placed.includes(button.dataset.mpItem)||running;
            button.setAttribute('aria-pressed',String(selected===button.dataset.mpItem));
        });
        app.querySelectorAll('[data-mp-place]').forEach(button=>button.disabled=running||selected!==button.dataset.mpPlace);
        el('selected').textContent=selected?'Drag the '+names[selected]+' onto the workbench, or tap the workbench to place it.':'Drag apparatus onto the workbench, or select an item and tap the bench.';
        el('sprinkle').disabled=!state.sprinkled||running;
        el('tap').disabled=!model.ready(state)||running;
        el('pause').disabled=!running&&!(state.progress>0&&!complete);
        el('pause').textContent=running?'Pause':'Resume';
        el('turn').disabled=running||!complete;
        el('record').disabled=!complete;
        el('answer').disabled=!complete;
        el('prediction').disabled=state.placed.includes('magnet');
        el('observation').textContent=complete?'The filings form curved chains. The clusters near both ends are denser than those near the middle. Both ends are magnetic poles.':running?'Watch the filings move and align. Compare both ends of the magnet with the middle.':state.sprinkled?(state.placed.includes('magnet')?'Animation paused. Resume to see the filings gather most densely at both poles.':'The filings are spread evenly. Slide the bar magnet under the paper to see their distribution change.'):'Place the paper first, then the iron filings, and lastly the bar magnet.';
        el('bench').classList.toggle('mp-drop-ready',Boolean(selected&&!running));
        draw();
        if(selected&&!state.placed.includes(selected)){
            ctx.fillStyle='#b5ed61';
            ctx.font='bold 16px system-ui';
            ctx.textAlign='center';
            ctx.fillText(selected==='paper'?'Drop the paper onto the bench':selected==='magnet'?'Slide the magnet underneath the paper':'Drop here to sprinkle the iron filings on the paper',318,367);
        }
    }
    function place(id){
        if(running||state.placed.includes(id))return;
        const issue=model.placementIssue(state,id);
        if(issue){say(issue);if(!state.prediction)el('prediction').focus();return;}
        state.placed.push(id);selected=null;
        if(id==='filings'){
            state.sprinkled=true;state.progress=0;
            say('Iron filings are now spread evenly on the paper. Slide the bar magnet underneath.');
        }else if(id==='paper'){
            say('Paper placed. Add iron filings from the shelf to sprinkle them onto the paper.');
        }else{
            say('Magnet placed beneath the paper. Watch the filings gather near its two poles.');
        }
        persist();render();
        if(id==='magnet')run();
    }
    function pause(){if(frame!==null)cancelAnimationFrame(frame);frame=null;running=false;start=null;}
    function tick(now){
        if(!running)return;
        if(start===null)start=now;
        const delta=now-start;start=now;
        state.progress=Math.min(1,state.progress+delta/3000);
        render();
        if(state.progress===1){pause();say('Compare both ends with the middle. Record your evidence below.');persist();render();}
        else frame=requestAnimationFrame(tick);
    }
    function run(){
        if(!model.ready(state))return;
        if(el('still').checked||reduced.matches){state.progress=1;say('Settled pattern shown. Compare both ends with the middle.');persist();render();return;}
        running=true;start=null;render();frame=requestAnimationFrame(tick);
    }
    function overCanvas(x,y) {
        const bounds=canvas.getBoundingClientRect();
        return x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom;
    }
    function drop(id,x,y) {
        if(overCanvas(x,y)){
            place(id);
            return;
        }
        const control=document.elementFromPoint(x,y)?.closest('[data-mp-place]');
        if(control?.dataset.mpPlace===id)place(id);
        else say('Drop the '+names[id]+' onto the workbench. It will be arranged in the experiment area.');
    }
    app.querySelectorAll('[data-mp-item]').forEach(button=>{
        const id=button.dataset.mpItem;
        button.onclick=event=>{
            if(event.detail&&performance.now()<suppressClickUntil)return;
            selected=id;render();
        };
        button.ondragstart=event=>{
            if(button.disabled){event.preventDefault();return;}
            selected=id;
            event.dataTransfer.setData('text/plain','mp:'+id);
            event.dataTransfer.effectAllowed='copy';
            render();
        };
        button.ondragend=()=>{el('bench').classList.remove('mp-drag-over');};
        let origin=null;
        button.onpointerdown=event=>{
            if(event.pointerType!=='touch'||button.disabled)return;
            selected=id;render();
            origin={x:event.clientX,y:event.clientY,moved:false};
            button.setPointerCapture(event.pointerId);
        };
        button.onpointermove=event=>{
            if(!origin)return;
            if(Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>8)origin.moved=true;
            if(!origin.moved)return;
            ghost.hidden=false;
            ghost.textContent=names[id];
            ghost.style.left=event.clientX+'px';
            ghost.style.top=event.clientY+'px';
            el('bench').classList.toggle('mp-drag-over',overCanvas(event.clientX,event.clientY));
        };
        button.onpointerup=event=>{
            if(!origin)return;
            const moved=origin.moved;
            origin=null;
            ghost.hidden=true;
            el('bench').classList.remove('mp-drag-over');
            if(moved){
                suppressClickUntil=performance.now()+350;
                drop(id,event.clientX,event.clientY);
            }
        };
        button.onpointercancel=()=>{
            origin=null;ghost.hidden=true;
            el('bench').classList.remove('mp-drag-over');
        };
    });
    el('bench').ondragover=event=>{
        if(!selected)return;
        event.preventDefault();
        event.dataTransfer.dropEffect='copy';
        el('bench').classList.add('mp-drag-over');
    };
    el('bench').ondragleave=event=>{
        if(!el('bench').contains(event.relatedTarget))el('bench').classList.remove('mp-drag-over');
    };
    el('bench').ondrop=event=>{
        event.preventDefault();
        event.stopPropagation();
        el('bench').classList.remove('mp-drag-over');
        const data=event.dataTransfer.getData('text/plain');
        if(!data.startsWith('mp:'))return;
        const id=data.slice(3);
        if(Object.hasOwn(names,id))drop(id,event.clientX,event.clientY);
    };
    function placeSelected(){
        if(selected)place(selected);
        else say('Choose apparatus from the shelf first.');
    }
    canvas.onclick=placeSelected;
    canvas.onkeydown=event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();placeSelected();}
    };
    app.querySelectorAll('[data-mp-place]').forEach(button=>{
        button.onclick=()=>place(button.dataset.mpPlace);
    });
    el('prediction').onchange=()=>{state.prediction=el('prediction').value;persist();render();};
    el('answer').onchange=()=>{state.answer=el('answer').value;persist();};
    el('conclusion').oninput=()=>{state.conclusion=el('conclusion').value;persist();};
    el('sprinkle').onclick=()=>{if(el('sprinkle').disabled)return;state.progress=0;state.answer='';el('answer').value='';say('Filings spread evenly again.');persist();render();if(model.ready(state))run();};
    el('tap').onclick=()=>{if(!model.ready(state)||running)return;if(state.progress===1)state.progress=0;run();};
    el('pause').onclick=()=>{if(running){pause();say('Paused. Inspect the filings, then resume.');persist();render();}else run();};
    const still=()=>{if(running&&(reduced.matches||el('still').checked)){pause();state.progress=1;persist();render();}};
    reduced.addEventListener('change',still);el('still').onchange=still;
    el('turn').onclick=()=>{if(running||state.progress!==1)return;state.vertical=!state.vertical;state.progress=0;state.answer='';el('answer').value='';say('Magnet turned under the paper. Watch the clusters form around its new pole positions.');persist();render();run();};
    el('reset').onclick=()=>{pause();Object.assign(state,{placed:[],sprinkled:false,progress:0,prediction:'',answer:''});selected=null;el('prediction').value='';el('answer').value='';say('Workbench cleared. Your recorded tests are kept.');persist();render();};
    el('record').onclick=()=>{
        if(state.progress!==1||!state.answer||!state.conclusion.trim()){el('mark').textContent='Choose your observation and write a conclusion using the pattern as evidence.';return;}
        const mark=model.assess(state.answer);
        const notes=books.load(key);
        notes.push({test:state.vertical?'Vertical magnet':'Horizontal magnet',answers:'Prediction: '+el('prediction').selectedOptions[0].textContent+'. Observation: '+el('answer').selectedOptions[0].textContent+'. Conclusion: '+state.conclusion.trim(),mark});
        el('mark').textContent=books.save(key,notes)?mark+' Your conclusion is saved for teacher review.':'Saving failed. Keep this tab open and try again.';
        notebook();
    };
    const returnToMagnetism=()=>{
        pause();app.hidden=true;document.getElementById('magnetism-lab-app').hidden=false;
    };
    el('back').onclick=returnToMagnetism;
    el('labs').onclick=()=>{pause();app.hidden=true;document.getElementById('simulation-view').hidden=true;document.getElementById('grade-dashboard').hidden=false;};
    document.getElementById('open-magnetic-poles').onclick=()=>{
        document.getElementById('magnetism-lab-app').hidden=true;app.hidden=false;notebook();render();if(model.ready(state)&&state.progress===0)run();window.scrollTo({top:0});
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();persist();render();}});
    new MutationObserver(()=>{if(app.hidden||document.getElementById('simulation-view').hidden){pause();persist();render();}})
        .observe(document.getElementById('simulation-view'),{subtree:true,attributes:true,attributeFilter:['hidden']});
    document.getElementById('brand-back').addEventListener('click',event=>{
        if(!app.hidden&&!document.getElementById('simulation-view').hidden){event.preventDefault();event.stopImmediatePropagation();returnToMagnetism();}
    },true);
    notebook();render();
})();
