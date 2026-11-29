((global)=>{
    'use strict';
    const parts=[
        ['base','Base',380,455,1,[-145,-20,290,43],20],
        ['arm','Arm',465,300,0,[-62,-153,124,288],20],
        ['head','Head / body tube',365,160,3,[-48,-36,93,59],14],
        ['eyepiece','Eyepiece',317,111,6,[-39,-38,69,69],14],
        ['nosepiece','Revolving nosepiece',365,202,4,[-43,-19,86,34],12],
        ['objectives','Objective lenses',365,237,5,[-50,-27,107,61],12],
        ['stage','Stage',350,295,8,[-105,-10,205,25],12],
        ['clips','Stage clips',350,278,9,[-72,-9,138,20],8],
        ['condenser','Condenser',365,325,7,[-33,-17,66,32],10],
        ['diaphragm','Iris diaphragm',365,353,7,[-31,-17,83,32],10],
        ['focus','Coarse & fine focus knobs',465,291,10,[-35,-35,70,70],18],
        ['illuminator','LED illuminator',365,419,2,[-47,-22,94,36],18]
    ].map(([id,name,x,y,layer,bounds,tolerance])=>({id,name,x,y,layer,bounds,tolerance}));
    const item=Object.fromEntries(parts.map(part=>[part.id,part]));
    function clamp(id,p){
        const [x,y,w,h]=item[id].bounds;
        return {x:Math.max(8-x,Math.min(792-x-w,p.x)),y:Math.max(8-y,Math.min(552-y-h,p.y))};
    }
    function restore(value){
        const result={};
        for(const part of parts){const p=value?.[part.id];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))result[part.id]=clamp(part.id,p);}
        return result;
    }
    function isFitted(id,positions){
        const part=item[id],p=positions[id],base=positions.base;
        return !!(part&&p&&base&&Math.hypot(p.x-part.x-base.x+item.base.x,p.y-part.y-base.y+item.base.y)<=part.tolerance);
    }
    function inspect(positions){
        const base=positions.base;
        if(!base)return {passed:false,score:0,total:parts.length};
        const score=parts.filter(part=>isFitted(part.id,positions)).length;
        return {passed:score===parts.length,score,total:parts.length};
    }
    const api={parts,item,clamp,restore,isFitted,inspect};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.MicroscopeModel=api;
})(typeof window==='undefined'?globalThis:window);
