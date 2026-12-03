((root)=>{
 'use strict';const m=root.LiquidPressure;
 const text=(x,y,value,size=15,fill='#264c60',extra='')=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" fill="${fill}" ${extra}>${value}</text>`;
 function icon(id){let art='';
  if(id==='tray')art='<path d="M10 42L83 24 116 42 43 61Z" fill="#bcd7df" stroke="#497184" stroke-width="2"/><path d="M10 42V59L43 79 116 59V42L43 61Z" fill="#7b9eaf" stroke="#497184" stroke-width="2"/>';
  if(id==='vessel')art='<path d="M36 12V80H88V12" fill="#99d7ef" fill-opacity=".35" stroke="#91b8c8" stroke-width="3"/><path d="M39 30H85V77H39Z" fill="#389dc7" fill-opacity=".55"/><path d="M82 60h14v10H82" fill="#d6b271"/>';
  if(id==='jug')art='<path d="M32 20H83l-5 12V77H32Z" fill="#92d5ed" fill-opacity=".4" stroke="#83b2c5" stroke-width="3"/><path d="M80 32Q111 27 100 60L80 63" fill="none" stroke="#83b2c5" stroke-width="5"/><path d="M36 45H74V73H36Z" fill="#3ca8d0"/>';
  if(id==='ruler')art='<rect x="9" y="36" width="105" height="25" rx="3" fill="#eacf8c" stroke="#9b7937"/>'+Array.from({length:21},(_,i)=>`<path d="M${14+i*4.5} 37v${i%5?7:14}" stroke="#5a4930"/>`).join('');
  return `<svg viewBox="0 0 125 95" aria-hidden="true">${art}</svg>`;
 }
 function jet(x,sign,v,elapsed,dashed=false){if(v.depth<=0)return '';const range=v.range*5,parts=Array.from({length:33},(_,i)=>{const f=i/32;return `${i?'L':'M'}${(x+sign*range*f).toFixed(2)} ${(330+50*f*f).toFixed(2)}`;}).join(' ');return `<path d="${parts}" fill="none" stroke="#168cc3" stroke-width="4" stroke-linecap="round"/><path d="${parts}" fill="none" stroke="#c2f2ff" stroke-width="1.5" stroke-dasharray="3 13" stroke-dashoffset="${-elapsed*25}"/>`;}
 function board(s){const has=id=>s.collected.includes(id),v=m.values(s),surface=380-s.level*5;let art='<rect width="900" height="500" fill="#eaf1f3"/><path d="M30 426H870" stroke="#728e9e" stroke-width="4"/>';
  if(has('tray'))art+='<path d="M35 380H865L847 426H52Z" fill="#b5d0da" stroke="#51798c" stroke-width="3"/><path d="M43 390H857" stroke="#e4f6fa" stroke-width="3"/>'+text(715,417,'Collecting tray',15);
  else art+=text(450,415,'Place the collecting tray first',20,'#527286','text-anchor="middle"');
  if(has('vessel')){
   art+='<defs><clipPath id="lp-water-clip"><path d="M273 125V375H417V125Z"/></clipPath><linearGradient id="lp-glass"><stop stop-color="#b0d4e3" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#8fbacc" stop-opacity=".3"/></linearGradient></defs><path d="M270 125V380H420V125" fill="url(#lp-glass)" stroke="#547f93" stroke-width="3"/>';
   if(s.level>0)art+=`<g clip-path="url(#lp-water-clip)"><rect id="lp-water-fill" x="273" y="${surface}" width="144" height="${s.level*5}" fill="#5bb4d5" fill-opacity=".65"/><path d="M274 ${surface}Q309 ${surface-3}345 ${surface}T416 ${surface}" stroke="#168bb6" stroke-width="2" fill="none"/></g>`;
   if(s.elapsed>0&&s.target>s.level){
    const initialSurface=380-s.target*5,drop=s.target-s.level;
    art+=`<path d="M275 ${initialSurface}H415" stroke="#637c89" stroke-dasharray="6 4" stroke-width="1.5"/>`;
    art+=text(445,initialSurface-7,'Start: '+s.target+' cm',13,'#526d7b');
    art+=text(480,65,'Level dropped '+drop.toFixed(1)+' cm',17,'#22566a');
    if(drop>2)art+=`<path d="M292 ${initialSurface+3}V${surface-3}m-5-7 5 7 5-7" stroke="#176e75" stroke-width="2" fill="none"/>`;
   }
   art+=text(345,92,'Open to air',17,'#264c60','text-anchor="middle"')+'<path d="M345 99V119m-5-7 5 7 5-7" stroke="#52798c" fill="none"/>';
   for(const [x,side]of [[420,'right'],[270,'left']]){
    const active=side==='right'||s.mode==='directions';
    art+=`<circle cx="${x}" cy="330" r="3.5" fill="#234b61"/>`;
    if(!s.open||!active)art+=`<path d="M${x-11} 322h22v16h-22Z" fill="#d7b573" stroke="#9f803f"/>`;
    else if(v.depth>0)art+=jet(x,side==='right'?1:-1,v,s.elapsed);
   }
   art+=text(625,290,'Same outlet',16)+text(625,310,'10 cm above base',14)+'<path d="M613 300L573 300 428 330" fill="none" stroke="#52798c"/>';
   if(s.level>10){art+=`<path d="M385 ${surface}V330" stroke="#176e75" stroke-dasharray="4 4" stroke-width="2"/><path d="M380 ${surface+8}l5-8 5 8M380 322l5 8 5-8" stroke="#176e75" fill="none"/>`+text(390,(surface+330)/2,'Depth',14,'#135f69');}
   art+=text(345,455,s.open?(s.mode==='depth'?'One hole open':'Two equal holes open'):'Holes sealed with tape',17,'#264c60','text-anchor="middle"');
  }else art+=text(345,250,'Place the open vessel',20,'#527286','text-anchor="middle"');
  if(has('ruler')){art+='<rect x="219" y="127" width="30" height="257" rx="3" fill="#efd595" stroke="#9e7e42"/>';
   for(let cm=0;cm<=50;cm++){const y=380-cm*5;art+=`<path d="M248 ${y}h-${cm%10===0?20:cm%5===0?13:7}" stroke="#604f2f"/>`;if(cm%10===0)art+=text(213,y+5,cm,13,'#4c4938','text-anchor="end"');}
   art+=text(231,115,'cm',14,'#4c4938','text-anchor="middle"');
   if(has('vessel')&&s.level>0)art+=`<path d="M195 ${surface}H420" stroke="#317f98" stroke-dasharray="4 5"/>`+text(145,surface-9,s.level.toFixed(1)+' cm',16,'#22566a');
  }
  if(has('jug'))art+='<g transform="translate(735 145) scale(.8)">'+icon('jug').replace('<svg','<svg x="-50" y="-50" width="125" height="95"')+'</g>'+text(750,202,'Water jug',15,'#264c60','text-anchor="middle"');
  art+=text(36,34,s.paused?'PAUSED · inspect and record':'OBSERVING · water level falls as water leaves',16,'#315c70');
  if(s.open)art+=text(864,34,'Time ×30 · '+Math.round(s.elapsed)+' s simulated',13,'#526d7b','text-anchor="end"');
  return `<svg viewBox="0 0 900 500" role="img" aria-label="Open water vessel; water level ${s.level.toFixed(1)} centimetres, ${s.open?'holes open':'holes taped'}, ${s.mode==='depth'?'right-hand hole':'two holes at the same height'}">${art}</svg>`;
 }
 const api={icon,board};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LiquidPressureArt=api;
})(typeof window==='undefined'?globalThis:window);
