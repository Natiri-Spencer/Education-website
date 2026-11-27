((root)=>{
    'use strict';
    const items={
        salt:'Common salt',water:'Distilled water',thermometer:'Thermometer',
        cylinder:'Measuring cylinder',stand:'Retort stand with clamps and heatproof support',
        beaker:'Beaker',condenser:'Liebig condenser with cooling hoses',
        receiver:'Conical flask',flask:'Distilling flask with boiling chips',
        delivery:'Delivery tube',spatula:'Spatula',burner:'Bunsen burner',
        rod:'Stirring rod',lighter:'Safety lighter'
    };
    const steps=[
        ['beaker','prep','Place the beaker in the preparation area.','The empty beaker is ready for mixing.'],
        ['cylinder','measure','Place the measuring cylinder at the measuring point.','Read the scale at eye level.'],
        ['water','measure','Choose 50–80 mL, then drag distilled water from the shelf onto the measuring cylinder. The bottle returns automatically.','Water fills the measuring cylinder to your chosen volume. The bottle returns automatically to the shelf.'],
        ['cylinder','prep','Drag the filled measuring cylinder from the bench onto the mixing beaker to pour the water.','The measured water is now in the beaker.'],
        ['spatula','tools','Put the spatula in the loading area.','The spatula is ready to collect salt.'],
        ['salt','tools','Drag the salt onto the spatula to load one small scoop.','A small scoop of salt is on the spatula.'],
        ['spatula','prep','Drag the loaded spatula from the bench onto the mixing beaker to add the salt.','White salt grains are visible in the water.'],
        ['rod','prep','Drag the stirring rod into the beaker to stir and dissolve the salt.','Stirring spreads the dissolved salt through a clear, colourless solution.'],
        ['stand','support','Place the retort stand and its heatproof support.','Clamps will support the flask and condenser.'],
        ['flask','heat','Clamp the distilling flask above the heating position.','Boiling chips in the flask help it boil smoothly.'],
        ['beaker','heat','Drag the mixing beaker from the bench onto the distilling flask to pour the salt solution.','The distilling flask is less than half full.'],
        ['thermometer','neck','Fit the thermometer with its bulb level with the side arm.','The thermometer will measure vapour temperature at the outlet.'],
        ['condenser','cool','Clamp the Liebig condenser so it slopes down towards the receiver.','The outer cooling jacket is separate from the inner vapour tube.'],
        ['delivery','vapour','Connect the side arm to the inner tube of the condenser.','Vapour now has a continuous path to the condenser.'],
        ['receiver','collect','Position the conical flask under the open condenser outlet.','The receiving flask stays open to the air.'],
        ['burner','flame','Place the unlit Bunsen burner under the supported flask.','The burner is in place with the flame off.'],
        ['inlet','lower','Select “Connect supply hose” below the bench, then choose the LOWER cooling port.','Cooling water enters at the lower end, filling the jacket.'],
        ['outlet','upper','Select “Connect drain hose” below the bench, then choose the UPPER cooling port.','Cooling water flows uphill through the jacket and leaves at the upper port.'],
        ['lighter','flame','Use the lighter at the burner to start gentle heating.','The blue flame warms the salt solution.'],
    ].map(([item,target,instruction,observation])=>({item,target,instruction,observation}));
    const targets=[
        ['prep',120,250,'Mixing beaker'],['measure',100,510,'Measuring cylinder'],
        ['tools',206,165,'Spatula loading'],['support',264,344,'Retort stand'],
        ['heat',333,312,'Distilling flask'],['neck',333,133,'Thermometer position'],
        ['cool',563,231,'Condenser clamp'],['vapour',426,194,'Vapour connection'],
        ['collect',759,410,'Receiving flask'],['flame',333,467,'Burner position'],
        ['lower',629,289,'Lower cooling port'],['upper',501,171,'Upper cooling port']
    ].map(([id,x,y,name])=>({id,x,y,name}));
    // Object bounds let learners drop onto the glassware itself, including its mouth.
    const receivers = [
        {id:'measure',x:65,y:330,width:75,height:152},
        {id:'prep',x:70,y:180,width:100,height:120},
        {id:'tools',x:176,y:100,width:60,height:100},
        {id:'heat',x:270,y:225,width:125,height:155},
        {id:'neck',x:310,y:85,width:45,height:140},
        {id:'cool',x:455,y:195,width:220,height:85},
        {id:'collect',x:705,y:335,width:110,height:130},
        {id:'flame',x:300,y:410,width:65,height:80},
    ];
    function targetAt(x,y) {
        // Cooling connectors must win over the condenser's larger glass-body area.
        const port=targets.find(point=>['lower','upper'].includes(point.id)&&Math.hypot(point.x-x,point.y-y)<=24);
        if(port)return port.id;
        const receiver=receivers.find(area=>x>=area.x&&x<=area.x+area.width&&y>=area.y&&y<=area.y+area.height);
        if(receiver)return receiver.id;
        const nearest=targets.find(point=>Math.hypot(point.x-x,point.y-y)<=24);
        return nearest?.id||null;
    }
    function cylinderFill(state, phase=1) {
        if(state.stage!==3)return 0;
        return state.volume/100*Math.min(1,Math.max(0,phase)/.7);
    }
    const questions=[
        {id:'thermometer',prompt:'What is the function of the thermometer in this setup?',correct:'vapour',choices:[['solution','To stir the salt solution'],['vapour','To measure the temperature of the water vapour leaving the flask'],['cool','To cool the water vapour']]},
        {id:'condenser',prompt:'What is the function of the Liebig condenser?',correct:'condense',choices:[['salt','To filter salt out of the solution'],['heat','To heat the salt solution'],['condense','To cool water vapour so that it condenses into liquid water']]},
        {id:'burner',prompt:'What is the function of the Bunsen burner?',correct:'heat',choices:[['heat','To heat the salt solution so that water evaporates'],['measure','To measure the volume of the water'],['cool','To cool the receiving flask']]},
        {id:'application',prompt:'Which is a real-life application of simple distillation?',correct:'freshwater',choices:[['sand','Separating sand from water using filter paper'],['freshwater','Obtaining fresh water from salty water by evaporation and condensation'],['stones','Separating stones from rice by hand']]}
    ];
    function assess(answers){
        return {complete:questions.every(q=>q.choices.some(([value])=>value===answers?.[q.id])),score:questions.filter(q=>answers?.[q.id]===q.correct).length};
    }
    function create(){return {stage:0,volume:50,progress:0,cooled:false,prediction:'',note:'',observation:'',explanation:'',answers:{}};}
    function validate(state,item,target){
        const step=steps[state.stage];
        if(!step)return 'The apparatus is assembled. Observe the distillation, then switch off the burner.';
        if(step.item!==item||step.target!==target)return step.instruction;
        if(item==='water'&&(!Number.isFinite(state.volume)||state.volume<50||state.volume>80))return 'Choose between 50 and 80 mL of water.';
        return '';
    }
    function advance(state,item,target){
        const error=validate(state,item,target);
        if(error)return {error};
        return {state:{...state,stage:state.stage+1},observation:steps[state.stage].observation};
    }
    function restore(raw){
        const state={...create()};
        if(!raw||typeof raw!=='object')return state;
        state.stage=Number.isInteger(raw.stage)?Math.max(0,Math.min(steps.length,raw.stage)):0;
        state.volume=Number.isFinite(raw.volume)?Math.max(50,Math.min(80,raw.volume)):50;
        state.progress=state.stage===steps.length&&Number.isFinite(raw.progress)?Math.max(0,Math.min(1,raw.progress)):0;
        state.cooled=state.progress>=.25&&raw.cooled===true;
        for(const key of ['prediction','note','observation','explanation'])state[key]=typeof raw[key]==='string'?raw[key].slice(0,1200):'';
        for(const question of questions){
            if(question.choices.some(([value])=>value===raw.answers?.[question.id]))state.answers[question.id]=raw.answers[question.id];
        }
        return state;
    }
    const api={items,steps,targets,targetAt,cylinderFill,questions,assess,create,validate,advance,restore};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.SimpleDistillation=api;
})(typeof window==='undefined'?globalThis:window);
