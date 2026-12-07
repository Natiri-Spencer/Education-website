/* Coordinates are ground kilometres: east and north are positive. */
((root) => {
    'use strict';
    const PAPER = {width:900, height:640, x:450, y:330, cm:40, margin:24};
    const normalize = value => ((value % 360) + 360) % 360;
    const difference = (a,b) => Math.abs(((a-b+540)%360+360)%360-180);
    const distance = (a,b) => Math.hypot(b.east-a.east,b.north-a.north);
    function quadrantAngle(value){const angle=normalize(value);return angle<=90?angle:angle<=180?180-angle:angle<=270?angle-180:360-angle;}
    function bearing(a,b) {
        if(distance(a,b)<1e-9) throw Error('Choose two different locations.');
        return normalize(Math.atan2(b.east-a.east,b.north-a.north)*180/Math.PI);
    }
    function project(origin, km, degrees) {
        const angle=degrees*Math.PI/180;
        return {east:origin.east+km*Math.sin(angle),north:origin.north+km*Math.cos(angle)};
    }
    function trueText(value) {return String(normalize(Math.round(value))).padStart(3,'0')+'°';}
    function compass(value) {
        const angle=normalize(Math.round(value));
        if(angle%90===0)return ['N','E','S','W'][angle/90];
        if(angle<90)return `N${angle}°E`;
        if(angle<180)return `S${180-angle}°E`;
        if(angle<270)return `S${angle-180}°W`;
        return `N${360-angle}°W`;
    }
    function parseCompass(text) {
        const value=String(text).trim().toUpperCase();
        if(['N','E','S','W'].includes(value))return ['N','E','S','W'].indexOf(value)*90;
        const match=/^([NS])\s*(\d+(?:\.\d+)?)\s*°?\s*([EW])$/.exec(value);
        if(!match||Number(match[2])>90)return null;
        const angle=Number(match[2]);
        return normalize(match[1]==='N'?(match[3]==='E'?angle:-angle):(match[3]==='E'?180-angle:180+angle));
    }
    function toPaper(point,scale=1) {return {x:PAPER.x+point.east/scale*PAPER.cm,y:PAPER.y-point.north/scale*PAPER.cm};}
    function fromPaper(point,scale=1) {return {east:(point.x-PAPER.x)/PAPER.cm*scale,north:(PAPER.y-point.y)/PAPER.cm*scale};}
    function inside(point) {return point.x>=PAPER.margin&&point.x<=PAPER.width-PAPER.margin&&point.y>=PAPER.margin&&point.y<=PAPER.height-PAPER.margin;}
    function pairs(points) {return points.flatMap(a=>points.filter(b=>b.label!==a.label).map(b=>({from:a.label,to:b.label})));}
    function check(points,from,to,trueAnswer,compassAnswer) {
        const a=points.find(p=>p.label===from),b=points.find(p=>p.label===to);
        if(!a||!b||a.label===b.label)return {ok:false,message:'Choose two different plotted points.'};
        if(!/^\d{3}$/.test(String(trueAnswer))||Number(trueAnswer)>=360)return {ok:false,message:'Write true bearing with three digits, from 000 to 359; for example 045.'};
        const quadrant=parseCompass(compassAnswer);
        if(quadrant===null)return {ok:false,message:'Use a compass bearing such as N45E or S30W, or a cardinal direction N, E, S or W. The angle must be 0–90°.'};
        const expected=bearing(a,b);
        if(difference(Number(trueAnswer),expected)>2)return {ok:false,message:'Recheck your clockwise measurement from north at the FROM point.'};
        if(difference(quadrant,expected)>2)return {ok:false,message:'Recheck the compass quadrant. Start at N or S and turn through the smaller angle towards E or W.'};
        return {ok:true,from,to,trueBearing:Number(trueAnswer),compassBearing:String(compassAnswer).trim().toUpperCase(),expected,distance:distance(a,b)};
    }
    function aligned(tool,origin) {return Math.hypot(tool.x-origin.x,tool.y-origin.y)<=4&&difference(tool.zero,0)<=1;}
    function initial() {return {version:1,scale:1,points:[],lines:[],records:[],from:'',to:'',tool:{x:PAPER.x,y:PAPER.y,zero:0,ray:0},notes:''};}
    function restore(raw) {
        const state=initial();
        if(!raw||raw.version!==1||![1,2].includes(raw.scale)||!Array.isArray(raw.points)||raw.points.length>8)return state;
        const labels=new Set();
        for(const p of raw.points){
            if(!p||!/^[A-Z]$/.test(p.label)||labels.has(p.label)||!Number.isFinite(p.east)||!Number.isFinite(p.north)||!inside(toPaper(p,raw.scale)))return initial();
            labels.add(p.label);
        }
        if(raw.points.some((p,i)=>raw.points.slice(i+1).some(q=>distance(p,q)<.01)))return state;
        state.scale=raw.scale;
        state.points=raw.points.map(p=>({label:p.label,east:p.east,north:p.north}));
        state.lines=(Array.isArray(raw.lines)?raw.lines:[]).filter(l=>Array.isArray(l)&&l.length===2&&l[0]!==l[1]&&l.every(p=>labels.has(p))).slice(0,28);
        state.from=labels.has(raw.from)?raw.from:(state.points[0]?.label||'');
        state.to=labels.has(raw.to)&&raw.to!==state.from?raw.to:(state.points.find(p=>p.label!==state.from)?.label||'');
        state.notes=typeof raw.notes==='string'?raw.notes.slice(0,4000):'';
        if(raw.tool&&['x','y','zero','ray'].every(k=>Number.isFinite(raw.tool[k]))&&inside(raw.tool))state.tool={x:raw.tool.x,y:raw.tool.y,zero:normalize(raw.tool.zero),ray:normalize(raw.tool.ray)};
        state.records=(Array.isArray(raw.records)?raw.records:[]).filter(r=>r&&check(state.points,r.from,r.to,String(r.trueBearing).padStart(3,'0'),r.compassBearing).ok).slice(0,56).map(r=>({from:r.from,to:r.to,trueBearing:Number(r.trueBearing),compassBearing:String(r.compassBearing).slice(0,20),scale:[1,2].includes(r.scale)?r.scale:state.scale}));
        return state;
    }
    const api={PAPER,normalize,difference,distance,quadrantAngle,bearing,project,trueText,compass,parseCompass,toPaper,fromPaper,inside,pairs,check,aligned,initial,restore};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Grade9Bearings=api;
})(typeof window!=='undefined'?window:globalThis);
