((global)=>{
    'use strict';
    const items={battery:'Battery',ammeter:'Ammeter',switch:'Switch',wires:'Connecting wires'};
    const terminals=['battery+','battery-','ammeter+','ammeter-','switch+','switch-'];
    const offsets={battery:[[-58,30],[58,30]],ammeter:[[-44,44],[44,44]],switch:[[-52,30],[52,30]]};
    function create(){return {positions:{},wires:[],leadIds:[],wireSupply:false,wirePoint:{x:740,y:420},closed:false,answers:{}};}
    function connect(state,a,b,leadId=null){
        if(state.closed||!state.wireSupply||a===b||!terminals.includes(a)||!terminals.includes(b))return false;
        if(!state.positions[a.slice(0,-1)]||!state.positions[b.slice(0,-1)])return false;
        if(state.wires.some(w=>w.includes(a)||w.includes(b)))return false;
        if(!Array.isArray(state.leadIds))state.leadIds=state.wires.map((_,i)=>i);
        if(leadId===null)leadId=[0,1,2,3].find(id=>!state.leadIds.includes(id));
        if(!Number.isInteger(leadId)||leadId<0||leadId>3||state.leadIds.includes(leadId))return false;
        state.wires.push([a,b]);state.leadIds.push(leadId);return true;
    }
    function measure(state){
        if(!state.closed)return {valid:false,current:0};
        if(!state.wireSupply||Object.keys(state.positions).length!==3||state.wires.length!==3)return {valid:false,current:0};
        const next={};
        for(const pair of state.wires){
            if(!Array.isArray(pair)||pair.length!==2)return {valid:false,current:0};
            const [a,b]=pair;
            if(!terminals.includes(a)||!terminals.includes(b)||a===b||next[a]||next[b])return {valid:false,current:0};
            next[a]=b;next[b]=a;
        }
        let at='battery+',polarity=0,sawSwitch=false;
        const seen=new Set();
        for(let n=0;n<3;n++){
            const end=next[at];
            if(!end||seen.has(end))return {valid:false,current:0};
            seen.add(end);
            if(end==='battery-')return {valid:!!polarity&&sawSwitch,current:polarity&&sawSwitch?polarity*.2:0};
            if(end.startsWith('battery'))return {valid:false,current:0};
            if(end.startsWith('ammeter'))polarity=end.endsWith('+')?1:-1;
            if(end.startsWith('switch'))sawSwitch=true;
            at=end.slice(0,-1)+(end.endsWith('+')?'-':'+');
        }
        return {valid:false,current:0};
    }
    function restore(raw){
        const state=create();if(!raw||typeof raw!=='object')return state;
        for(const id of ['battery','ammeter','switch']){
            const p=raw.positions?.[id];
            if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))state.positions[id]={x:Math.max(90,Math.min(810,p.x)),y:Math.max(90,Math.min(430,p.y))};
        }
        state.wireSupply=raw.wireSupply===true;
        if(Number.isFinite(raw.wirePoint?.x)&&Number.isFinite(raw.wirePoint?.y))state.wirePoint={x:Math.max(90,Math.min(810,raw.wirePoint.x)),y:Math.max(90,Math.min(430,raw.wirePoint.y))};
        for(const [index,pair] of (Array.isArray(raw.wires)?raw.wires:[]).entries())if(Array.isArray(pair)&&pair.length===2)connect(state,...pair,raw.leadIds?.[index]??null);
        for(const id of ['reading','definition','unit'])if(typeof raw.answers?.[id]==='string')state.answers[id]=raw.answers[id].slice(0,80);
        return state; // Recovered apparatus always has its switch open.
    }
    function chargeRoute(state){
        if(!measure(state).valid)return [];
        const route=[];let at='battery+';
        for(let n=0;n<3;n++){
            const index=state.wires.findIndex(pair=>pair.includes(at));
            const pair=state.wires[index],end=pair[0]===at?pair[1]:pair[0];
            route.push({index,from:at,to:end,forward:pair[0]===at});
            if(end==='battery-')break;
            at=end.slice(0,-1)+(end.endsWith('+')?'-':'+');
        }
        return route;
    }
    function assess(answers,current){
        const correct={reading:current.toFixed(2),definition:'charge',unit:'ampere'};
        return {complete:Object.keys(correct).every(id=>typeof answers[id]==='string'&&answers[id]!==''),score:Object.keys(correct).filter(id=>answers[id]===correct[id]).length,correct};
    }
    const api={items,terminals,offsets,create,connect,measure,restore,assess,chargeRoute};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.MeasuringCurrent=api;
})(typeof window==='undefined'?globalThis:window);
