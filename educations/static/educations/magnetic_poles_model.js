((root) => {
    'use strict';
    function field(x, y) {
        // Two opposite poles approximate the external field of a bar magnet.
        let bx = 0, by = 0;
        for (const [pole, sign] of [[-85,1],[85,-1]]) {
            const dx = x-pole;
            const radius = Math.max(14, Math.hypot(dx,y));
            bx += sign*dx/(radius**3);
            by += sign*y/(radius**3);
        }
        return Math.atan2(by,bx);
    }
    function particles() {
        let seed = 713;
        const random = () => {seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
        const result = [];
        // Short, separated segments suggest chains, with extra density at each pole.
        for(let side of [-1,1]) {
            for(let row=0;row<13;row++) {
                const height=30+row*9;
                for(let i=0;i<22;i++) {
                    const t=i/21;
                    const x=-85+170*t;
                    const y=side*(12+height*Math.sin(Math.PI*t));
                    result.push({x:x+(random()-.5)*4,y:y+(random()-.5)*3});
                }
            }
        }
        for(let side of [-1,1]) for(let i=0;i<80;i++){
            const angle=random()*Math.PI*2;
            const radius=12+random()*32;
            result.push({x:side*85+Math.cos(angle)*radius,y:Math.sin(angle)*radius});
        }
        return result.map(p=>({...p,angle:field(p.x,p.y),sx:-220+random()*440,sy:-145+random()*290,sa:random()*Math.PI}));
    }
    function ready(state) {
        return ['magnet','paper','filings'].every(id=>state.placed.includes(id));
    }
    function placementIssue(state, id) {
        if(!['paper','filings','magnet'].includes(id))return 'Choose apparatus from the shelf.';
        if(!state.prediction)return 'Make a prediction before arranging the apparatus.';
        if(id==='filings'&&!state.placed.includes('paper'))return 'Place the paper on the bench first, then add the iron filings.';
        if(id==='magnet'&&(!state.placed.includes('paper')||!state.placed.includes('filings')))return 'Place the paper first and sprinkle the iron filings before sliding the magnet underneath.';
        return '';
    }
    function assess(answer) {
        return answer==='ends'?'Practice check 1/1. The filings gather most densely near both poles, where the magnetic effect is strongest.':'Practice check 0/1. Compare both ends with the middle. The densest clusters are near the two poles.';
    }
    const api={field,particles,ready,placementIssue,assess};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.MagneticPoles=api;
})(typeof window==='undefined'?globalThis:window);
