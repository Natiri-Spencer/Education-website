(async()=>{
    'use strict';
    const root=document.getElementById('simple-distillation-activity');
    if(!root)return;
    if(window.AcademyStorage)await window.AcademyStorage.ready;
    const model=window.SimpleDistillation,art=window.SimpleDistillationArt,books=window.Grade7Notebooks;
    const app=document.getElementById('mixture-lab-app'),get=id=>document.getElementById('sd-'+id);
    const key='grade7-separation-notebook-v1-simple-distillation';
    let storage,raw;
    try{storage=window.AcademyStorage||localStorage;raw=JSON.parse(storage.getItem('grade7-simple-distillation-build-v1')||'null');}catch(_){}
    let state=model.restore(raw),selected=null,frame=null,last=null,running=false,transition=false,phase=1;
    const canvas=get('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
    get('still').checked=reduced.matches;
    const ghost=document.createElement('span');ghost.className='sd-ghost';ghost.hidden=true;root.append(ghost);
    const names={...model.items,inlet:'Supply hose',outlet:'Drain hose'};
    const buttons=new Map();
    const benchTools=new Map();
    const procedure=document.createElement('ol');
    procedure.id='sd-procedure';
    const before=document.createElement('li');
    before.textContent='Before starting: write your prediction above the bench. Follow the highlighted step. Drag new equipment from the shelf; use the bench handles to move equipment already placed.';
    before.className='sd-procedure-help';before.value=0;
    procedure.append(before);
    app.querySelector('.mixture-method-nav').before(procedure);
    for(const step of model.steps){
        const entry=document.createElement('li');entry.textContent=step.instruction;entry.dataset.sdStep=String(model.steps.indexOf(step));procedure.append(entry);
    }

    const finish=document.createElement('li');
    finish.className='sd-procedure-help';
    finish.textContent='After lighting: watch the temperature and drops collecting. You may pause and resume heating. Once at least 5 mL has collected, select “Switch off and cool”. Complete My practical notebook, answer the four multiple-choice questions, then select “Record & check”.';
    procedure.append(finish);

    function persist(){
        try{storage.setItem('grade7-simple-distillation-build-v1',JSON.stringify(state));}
        catch(_){get('mark').textContent='Saving is unavailable. Keep this tab open to retain your work.';}
    }
    for(const name of ['prediction','observation','explanation']){
        get(name).value=state[name];get(name).oninput=()=>{state[name]=get(name).value;persist();};
    }
    for(const question of model.questions){
        const label=document.createElement('label');label.htmlFor='sd-answer-'+question.id;label.textContent=question.prompt;
        const select=document.createElement('select');select.id=label.htmlFor;
        select.append(new Option('Choose an answer...', ''));
        for(const [value,text] of question.choices)select.append(new Option(text,value));
        select.value=state.answers[question.id]||'';
        select.onchange=()=>{state.answers[question.id]=select.value;persist();get('mark').textContent='';};
        get('questions').append(label,select);
    }
    get('prediction').disabled=false;
    get('volume').value=state.volume;
    get('volume').onchange=()=>{state.volume=Number(get('volume').value);persist();};
    function message(text){get('feedback').textContent=text;}
    function notebook(){
        const book=books.catalogue.find(book=>book.id==='simple-distillation');
        books.render(get('log'),books.rows(book),3);
    }
    function render(){
        root.dataset.assembled=String(state.stage===model.steps.length);
        root.dataset.selected=String(Boolean(selected));
        art.scene(canvas,{...state,burning:running},phase,selected);
        [...procedure.children].forEach(entry=>{entry.classList.toggle('sd-current',entry.dataset.sdStep===String(state.stage));});
        for(const [id,button] of benchTools){
            const visible=(id==='cylinder'&&state.stage===3)||(id==='spatula'&&state.stage===6)||(id==='beaker'&&state.stage===10);
            if(button.hidden===visible)button.hidden=!visible;
            button.disabled=transition||running;
            button.setAttribute('aria-pressed',String(id===selected));
        }
        get('selected').textContent=selected?'Selected '+names[selected]+'. Choose a receiving point on the bench.':'Choose new apparatus from the shelf, or move a prepared item using its bench handle.';
        const step=model.steps[state.stage];
        if(!transition&&!running)message(selected==='inlet'?'Supply hose selected. Choose the LOWER cooling port on the condenser.':selected==='outlet'?'Drain hose selected. Choose the UPPER cooling port on the condenser.':step?step.instruction:state.cooled?'The apparatus has cooled. Record your observation and answer the notebook questions.':state.progress===1?'Heating stopped at 20 mL of distillate. Cool the apparatus before recording.':'Apparatus assembled. Resume heating when ready.');
        for(const [id,stage] of [['inlet',16],['outlet',17]]){
            get(id).disabled=transition||state.stage!==stage;
            get(id).setAttribute('aria-pressed',String(selected===id));
        }
        for(const [id,button] of buttons){
            button.setAttribute('aria-pressed',String(id===selected));
            button.disabled=transition;
        }
        for(const button of get('targets').children){
            button.classList.toggle('sd-next',step?.target===button.dataset.sdTarget);
        }
        get('volume').disabled=state.stage>=3||transition;
        get('pause').disabled=state.stage!==model.steps.length||state.cooled||state.progress===1||transition;
        get('pause').textContent=running?'Pause heating':'Resume heating';
        get('stop').disabled=state.stage!==model.steps.length||state.progress<.25||state.cooled||transition;
        get('record').disabled=!state.cooled;
        get('reading').textContent=state.stage===model.steps.length?'Measured water '+state.volume+' mL · Distillate '+(state.progress*20).toFixed(1)+' mL · Liquid remaining '+(state.volume-state.progress*20).toFixed(1)+' mL':'Read each instruction and choose the apparatus yourself.';
        if(state.stage===model.steps.length){
            get('observe').textContent=state.cooled?'Water has collected in the receiver. Salt remains dissolved in the liquid left in the cooled distilling flask.':
                state.progress>.15?'Water vapour passes through the inner condenser tube and cools into liquid drops. Water collects in the conical flask while salt stays in the distilling flask.':
                running?'The solution is warming. Watch the thermometer and look for the first drops in the receiver.':'Heating is paused. Resume when ready to observe condensation.';
        }
    }
    function pause(){
        running=false;if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;
    }
    function tick(now){
        if(!running)return;
        if(last===null)last=now;
        state.progress=Math.min(1,state.progress+(now-last)/15000);last=now;
        render();
        if(state.progress===1){pause();persist();render();get('observe').textContent='Clear, colourless water has collected. Salt remains in the concentrated solution in the distilling flask. The flask still contains liquid.';}
        else frame=requestAnimationFrame(tick);
    }
    function heat(){
        if(root.hidden||app.hidden||document.getElementById('simulation-view').hidden||state.stage!==model.steps.length||state.cooled||state.progress>=1)return;
        running=true;last=null;render();frame=requestAnimationFrame(tick);
    }
    function animateAction(done, waterFill=false){
        if(reduced.matches||get('still').checked){phase=1;transition=false;done();return;}
        transition=true;const started=performance.now();
        function draw(now){
            phase=Math.min(1,(now-started)/(waterFill?1800:1200));render();
            if(phase<1)requestAnimationFrame(draw);
            else{transition=false;done();}
        }
        requestAnimationFrame(draw);
    }
    function use(item,target){
        if(running||transition){message('Wait for the current movement, or pause heating.');return;}
        if(!state.prediction.trim()){message('Write a prediction before starting your experiment.');get('prediction').focus();return;}
        const result=model.advance(state,item,target);
        if(result.error){message(result.error);return;}
        state=result.state;selected=null;phase=0;transition=true;persist();render();
        get('observe').textContent=result.observation;
        animateAction(async()=>{
            if(item==='water'){
                transition=true;render();
                await returnWaterBottle();
                transition=false;
                get('observe').textContent=state.volume+' mL of water is in the measuring cylinder. The distilled-water bottle has returned to the shelf.';
            }
            render();
            if(state.stage===model.steps.length)heat();
        },item==='water');
    }
    async function returnWaterBottle(){
        if(reduced.matches||get('still').checked)return;
        const bottle=document.createElement('div');
        bottle.className='sd-water-return';
        const icon=document.createElement('canvas');
        icon.width=200;icon.height=160;art.icon(icon,'water');
        bottle.append(icon);
        root.append(bottle);
        const bench=canvas.getBoundingClientRect();
        const shelf=buttons.get('water').getBoundingClientRect();
        const from={x:bench.left+100/900*bench.width,y:bench.top+310/550*bench.height};
        bottle.style.left=from.x+'px';bottle.style.top=from.y+'px';
        message('Cylinder filled to '+state.volume+' mL. Returning distilled water to the shelf.');
        try{
            await bottle.animate([
                {transform:'translate(-50%,-50%)',opacity:1},
                {transform:'translate(calc(-50% + '+(shelf.left+shelf.width/2-from.x)+'px),calc(-50% + '+(shelf.top+shelf.height/2-from.y)+'px))',opacity:1}
            ],{duration:650,easing:'ease-in-out'}).finished;
        }finally{bottle.remove();}
    }
    function targetFromPosition(x,y){
        const bounds=canvas.getBoundingClientRect();
        if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom)return null;
        return model.targetAt((x-bounds.left)*900/bounds.width,(y-bounds.top)*550/bounds.height);
    }
    function bindTool(button,id){
        const name=names[id];
        button.onclick=()=>{selected=id;render();};
        button.ondragstart=event=>{selected=id;event.dataTransfer.setData('text/plain','sd:'+id);event.dataTransfer.effectAllowed='move';};
        let touch=null,suppressUntil=0;
        button.addEventListener('click',event=>{if(event.detail&&performance.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},true);
        button.onpointerdown=event=>{if(event.pointerType!=='touch')return;selected=id;render();touch={x:event.clientX,y:event.clientY,moved:false};button.setPointerCapture(event.pointerId);};
        button.onpointermove=event=>{
            if(!touch)return;
            touch.moved||=Math.hypot(event.clientX-touch.x,event.clientY-touch.y)>8;
            if(touch.moved){ghost.hidden=false;ghost.textContent=name;ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';}
        };
        button.onpointerup=event=>{
            if(!touch)return;const moved=touch.moved;touch=null;ghost.hidden=true;
            if(moved){suppressUntil=performance.now()+350;const control=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-sd-target]');const target=control?.dataset.sdTarget||targetFromPosition(event.clientX,event.clientY);if(target)use(id,target);else message('Drop onto a labelled receiving point, or select the apparatus and tap that point.');}
        };
        button.onpointercancel=()=>{touch=null;ghost.hidden=true;};
    }
    for(const [id,name] of Object.entries(model.items)){
        const button=document.createElement('button');button.type='button';button.draggable=true;button.dataset.sdItem=id;
        const icon=document.createElement('canvas');icon.width=200;icon.height=160;icon.setAttribute('aria-hidden','true');art.icon(icon,id);
        const title=document.createElement('span');title.textContent=name;button.append(icon,title);
        bindTool(button,id);
        buttons.set(id,button);get('items').append(button);
    }
    for(const [id,x,y,title] of [
        ['cylinder',100,390,'Move filled cylinder'],
        ['spatula',206,110,'Move loaded spatula'],
        ['beaker',120,220,'Move mixing beaker']
    ]){
        const button=document.createElement('button');
        button.type='button';button.draggable=true;button.hidden=true;
        button.className='sd-bench-tool';button.dataset.sdBenchItem=id;
        button.textContent=title;button.style.left=x/9+'%';button.style.top=y/5.5+'%';
        bindTool(button,id);benchTools.set(id,button);get('targets').append(button);
    }
    for(const target of model.targets){
        const button=document.createElement('button');button.type='button';button.dataset.sdTarget=target.id;
        button.textContent=target.name;button.style.left=target.x/9+'%';button.style.top=target.y/5.5+'%';
        button.onclick=()=>selected?use(selected,target.id):message('Select a shelf item or cooling hose, then choose its receiving point.');
        button.ondragover=event=>event.preventDefault();
        button.ondrop=event=>{event.preventDefault();event.stopPropagation();const data=event.dataTransfer.getData('text/plain');if(data.startsWith('sd:'))use(data.slice(3),target.id);};
        get('targets').append(button);
    }
    canvas.ondragover=event=>event.preventDefault();
    canvas.ondrop=event=>{
        event.preventDefault();
        const data=event.dataTransfer.getData('text/plain');
        const target=targetFromPosition(event.clientX,event.clientY);
        if(data.startsWith('sd:')&&target)use(data.slice(3),target);
        else message('Drop onto the receiving glassware or its labelled control.');
    };
    canvas.onclick=event=>{
        const target=targetFromPosition(event.clientX,event.clientY);
        if(selected&&target)use(selected,target);
    };
    for(const id of ['inlet','outlet'])get(id).onclick=()=>{
        if(get(id).disabled)return;
        selected=id;render();
        const port=get('targets').querySelector('[data-sd-target="'+(id==='inlet'?'lower':'upper')+'"]');
        port.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        port.focus({preventScroll:true});
    };
    get('pause').onclick=()=>{if(running){pause();persist();render();}else heat();};
    get('stop').onclick=()=>{
        if(get('stop').disabled)return;
        pause();transition=true;message('Flame switched off. Allow the glass to cool while cooling water continues to flow.');
        setTimeout(()=>{state.cooled=true;transition=false;persist();render();get('observe').textContent='The apparatus is cool. Water is in the receiver, and salt remains dissolved in the liquid left in the distilling flask.';},reduced.matches?0:2000);
    };
    get('reset').onclick=()=>{
        if(transition)return;
        if(!confirm('Clear this setup? Saved notebook records will be kept.'))return;
        pause();state=model.create();selected=null;phase=1;
        for(const name of ['prediction','observation','explanation'])get(name).value='';
        get('volume').value=50;for(const question of model.questions)get('answer-'+question.id).value='';get('mark').textContent='';persist();render();
    };
    get('record').onclick=()=>{
        const result=model.assess(state.answers);
        if(!state.cooled||!state.observation.trim()||!result.complete){get('mark').textContent='Cool the apparatus, write your observation and select an answer for all four questions.';return;}
        const feedback=model.questions.map(question=>{
            const choice=question.choices.find(([value])=>value===state.answers[question.id]);
            const correct=question.choices.find(([value])=>value===question.correct);
            return {answer:question.prompt+' '+choice[1],feedback:(state.answers[question.id]===question.correct?'Correct. ':'Review: ')+correct[1]+'.'};
        });
        const mark='Practice check '+result.score+'/4. '+feedback.map(row=>row.feedback).join(' ');
        const entries=books.load(key);
        entries.push({stage:'Simple distillation · '+(state.progress*20).toFixed(1)+' mL collected',answer:'Prediction: '+state.prediction+'\nMy observation: '+state.observation+'\n'+feedback.map(row=>row.answer).join('\n')+(state.explanation?'\nAdditional notes: '+state.explanation:''),mark});
        get('mark').textContent=books.save(key,entries)?mark+' Your observation is saved for teacher review.':'Save failed. Keep this tab open and try again.';
        notebook();
    };
    function activate(){
        const active=app.dataset.activeMethod==='simple-distillation';
        if(root.hidden===active)root.hidden=!active;
        if(procedure.hidden===active)procedure.hidden=!active;
        const flag=String(active);
        if(app.dataset.simpleDistillation!==flag)app.dataset.simpleDistillation=flag;
        if(!active||app.hidden||document.getElementById('simulation-view').hidden){pause();persist();return;}
        render();
    }
    new MutationObserver(activate).observe(document.getElementById('simulation-view'),{subtree:true,attributes:true,attributeFilter:['data-active-method','hidden']});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();persist();render();}});
    notebook();render();activate();
})();
