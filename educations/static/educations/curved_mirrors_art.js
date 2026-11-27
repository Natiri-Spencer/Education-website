(()=>{
 'use strict';
 const model=window.CurvedMirrors,px=cm=>80+cm*8;
 const defs=p=>`<defs><linearGradient id="${p}-metal"><stop stop-color="#668292"/><stop offset=".4" stop-color="#e8f3f6"/><stop offset=".65" stop-color="#aec3ce"/><stop offset="1" stop-color="#5c778a"/></linearGradient><linearGradient id="${p}-glass"><stop stop-color="#caedf6"/><stop offset=".35" stop-color="#fcffff"/><stop offset=".7" stop-color="#81bdcf"/><stop offset="1" stop-color="#dcecf4"/></linearGradient><linearGradient id="${p}-rule" x2="0" y2="1"><stop stop-color="#f5d89c"/><stop offset="1" stop-color="#c49350"/></linearGradient><filter id="${p}-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dy="4" stdDeviation="3" flood-color="#102f45" flood-opacity=".22"/></filter></defs>`;
 function target(kind){
  if(kind==='building')return '<rect x="-42" y="-37" width="84" height="77" rx="3" fill="#ddcba8" stroke="#527c8d" stroke-width="2"/><path d="M-47-37L0-53 47-37Z" fill="#386277"/>'+[-24,0,24].flatMap(x=>[-17,8].map(y=>`<rect x="${x-6}" y="${y-8}" width="12" height="15" fill="#527f94"/>`)).join('')+'<rect x="-9" y="20" width="18" height="20" fill="#46718b"/>';
  if(kind==='sign')return '<path d="M-27-3V48M27-3V48" stroke="#7799aa" stroke-width="5"/><rect x="-49" y="-35" width="98" height="46" rx="5" fill="#356e7e" stroke="#d7edf2" stroke-width="3"/><text x="0" y="-6" text-anchor="middle" fill="#fff" font-family="system-ui" font-weight="700" font-size="14">SCHOOL</text>';
  return '<path d="M-5 13L-8 47H9L5 12" fill="#8b6544"/><path d="M-1 25L-21 10M2 19L21 5" stroke="#8b6544" stroke-width="5"/><path d="M0-51L-31-13H-17L-43 17H43L17-13H31Z" fill="#377c68" stroke="#245e50" stroke-width="2"/><path d="M0-40L-10-18M12-3L24 11" stroke="#84b49a" stroke-width="3"/>';
 }
 function mirror(p){return `<g filter="url(#${p}-shadow)"><rect x="-44" y="131" width="88" height="10" rx="4" fill="#2c5168"/><path d="M0 132V-5" stroke="#95afbd" stroke-width="7"/><circle cy="-2" r="12" fill="#385f73" stroke="#a1c7d6"/><path d="M-15-69Q25 0-15 69L-4 71Q38 0-4-71Z" fill="#426b81" stroke="#90b5c7" stroke-width="2"/><path d="M-15-68Q15 0-15 68" fill="none" stroke="url(#${p}-glass)" stroke-width="7"/><circle r="3" fill="#eab861"/></g>`;}
 function screen(p,offset=0){return `<g filter="url(#${p}-shadow)"><rect x="-44" y="131" width="88" height="10" rx="4" fill="#2c5168"/><path d="M0 131V14" stroke="#95afbd" stroke-width="7"/><g transform="translate(0 ${offset})"><path d="M-46-63L7-53V65L-46 55Z" fill="#fcffff" stroke="#7198aa" stroke-width="3"/><path d="M-43-59L3-50V61L-43 52Z" fill="#ecf6f7"/></g><circle cy="85" r="8" fill="#436c7f" stroke="#a8c4ce"/></g>`;}
 function ticks(zero,scale=8,min=0,max=100,y=0){
  let s='';for(let i=Math.ceil(min*10);i<=Math.floor(max*10);i++){
   const cm=i/10,x=zero-cm*scale,major=i%10===0,half=i%5===0,labelled=scale<3?i%200===0:scale<15?i%50===0:major;
   if(scale<15&&!major||scale<3&&i%50!==0)continue;
   s+=`<path d="M${x} ${y}v${scale<15?(labelled?20:12):major?20:half?13:8}" stroke="#5d452b" stroke-width="${major?1.1:.7}"/>`;
   if(labelled)s+=`<text x="${x}" y="${y+34}" font-family="system-ui" font-size="${scale<15?9:12}" text-anchor="middle" fill="#4b3623">${cm}</text>`;
  }return s;
 }
 function icon(id){const p='cm-icon-'+id;let draw=id==='mirror'?`<g transform="translate(85 68) scale(.6)">${mirror(p)}</g>`:id==='screen'?`<g transform="translate(86 68) scale(.6)">${screen(p)}</g>`:id==='rule'?`<g transform="translate(8 60)"><rect width="154" height="31" rx="3" fill="url(#${p}-rule)" stroke="#b8955c"/>${ticks(145,1.4,0,100,0)}</g>`:`<rect x="8" y="15" width="154" height="127" rx="12" fill="#e3f0f2"/><g transform="translate(85 80) scale(.9)">${target('tree')}</g>`;return `<svg viewBox="0 0 170 170" aria-hidden="true">${defs(p)}${draw}</svg>`;}
 function board(svg,state,selected){
  const o=model.optics(state),p='cm-scene',has=id=>state.placed.includes(id),mx=px(state.mirror),sx=px(state.screen),zero=px(state.rule);
  let s=defs(p)+'<defs><filter id="cm-projection"><feGaussianBlur stdDeviation="'+o.blur/4+'"/></filter></defs>';
  s+='<rect width="1120" height="560" fill="#e7f0f4"/><path d="M0 360H1120V560H0Z" fill="#d3e1e8"/><path d="M40 405H1080V422H40Z" fill="#7897a7"/><path d="M40 405H1080" stroke="#b9d0da" stroke-width="4"/><text x="48" y="537" font-family="system-ui" font-size="11" letter-spacing="2" fill="#56778a">OPTICAL BENCH · SIDE VIEW</text>';
  if(!state.placed.length)s+='<text x="560" y="250" text-anchor="middle" font-family="system-ui" font-size="23" fill="#41677b">Build your optical bench</text><text x="560" y="278" text-anchor="middle" font-family="system-ui" font-size="14" fill="#668799">Drag apparatus here, then adjust and investigate.</text>';
  if(has('object'))s+=`<g data-cm-part="object" tabindex="0" role="button" aria-label="Distant object. Choose a target using the distant-object selector."><rect x="35" y="34" width="205" height="180" rx="16" fill="#f6fbfc" stroke="#9fbfcf"/><path d="M45 186H230" stroke="#bad3c9" stroke-width="5"/><g transform="translate(135 126) scale(.85)">${target(state.object)}</g><text x="137" y="59" text-anchor="middle" font-family="system-ui" font-size="11" fill="#476d80">DISTANT OBJECT</text><text x="137" y="202" text-anchor="middle" font-family="system-ui" font-size="11" fill="#476d80">${model.objects[state.object].name} · distance compressed</text><path d="M252 140h45m8-7-5 14m12-14-5 14m12-14-5 14m8-7h45" fill="none" stroke="#84a8b8" stroke-width="2"/></g>`;
  if(has('rule'))s+=`<g data-cm-part="rule" tabindex="0" role="button" aria-label="Metre rule. Drag or use arrow keys to slide it."><rect x="${zero-800}" y="450" width="800" height="46" rx="4" fill="url(#${p}-rule)" stroke="#a9844c" stroke-width="2"/>${ticks(zero,8,0,100,451)}<text x="${zero-47}" y="491" font-family="system-ui" font-size="9" fill="#5b442b">cm</text></g>`;
  if(has('screen')){
   const cy=262;
   s+=`<g data-cm-part="screen" tabindex="0" role="button" aria-label="White screen. Drag or use arrow keys to focus."><g transform="translate(${sx} ${cy})">${screen(p,-state.height*.8)}`;
   if(o.visible)s+=`<g transform="translate(-21 ${-state.height*.8+o.offset*.7}) rotate(180) scale(.24)" opacity="${Math.max(.15,1-o.error/30)}" filter="url(#cm-projection)">${target(state.object)}</g>`;
   s+=`</g><path d="M${sx} 413V450" stroke="#2d7d82" stroke-dasharray="4 4"/><path d="M${sx-5} 444L${sx} 451L${sx+5} 444" fill="#2d7d82"/><text x="${sx}" y="436" text-anchor="middle" font-family="system-ui" font-size="11" fill="#365f70">Screen marker</text></g>`;
  }
  if(has('mirror'))s+=`<g data-cm-part="mirror" tabindex="0" role="button" aria-label="Concave mirror. Drag or use arrow keys to move it."><g transform="translate(${mx} 262)">${mirror(p)}</g><path d="M${mx} 270V450" stroke="#b18026" stroke-dasharray="4 4"/><path d="M${mx-5} 444L${mx} 451L${mx+5} 444" fill="#b18026"/><text x="${mx+20}" y="436" font-family="system-ui" font-size="11" fill="#755b2c">Mirror pole</text></g>`;
  if(selected&&has(selected))s+=`<text x="1080" y="35" text-anchor="end" font-family="system-ui" font-size="12" fill="#246c70">Selected: ${model.items[selected]}</text>`;
  svg.innerHTML=s;
 }
 function image(svg,state){
  const o=model.optics(state);let s='<defs><filter id="cm-focus"><feGaussianBlur stdDeviation="'+o.blur+'"/></filter><clipPath id="cm-image-clip"><rect x="16" y="16" width="248" height="218" rx="9"/></clipPath></defs><rect x="8" y="8" width="264" height="234" rx="13" fill="#fff" stroke="#a3c2d0" stroke-width="3"/><path d="M20 125H260M140 20V230" stroke="#dce9ed" stroke-dasharray="3 7"/>';
  if(o.visible)s+=`<g clip-path="url(#cm-image-clip)"><g transform="translate(140 ${125+o.offset*5}) rotate(180) scale(1.4)" opacity="${Math.max(.2,1-o.error/35)}" filter="url(#cm-focus)">${target(state.object)}</g></g>`;
  else s+='<text x="140" y="130" text-anchor="middle" font-family="system-ui" font-size="12" fill="#7c9baa">No projected image</text>';
  svg.innerHTML=s;
 }
 function scale(svg,reading,available){
  if(!available){svg.innerHTML='<text x="180" y="65" text-anchor="middle" fill="#688696" font-family="system-ui" font-size="13">Place the metre rule and apparatus first.</text>';return;}
  if(reading<0||reading>100){svg.innerHTML='<text x="180" y="65" text-anchor="middle" fill="#688696" font-family="system-ui" font-size="13">Marker outside rule. Slide the rule.</text>';return;}
  const min=Math.max(0,Math.floor(reading)-2),max=Math.min(100,Math.ceil(reading)+2),zero=180+reading*65;
  svg.innerHTML='<rect x="1" y="25" width="358" height="78" rx="6" fill="#efd399" stroke="#b49260"/>'+ticks(zero,65,min,max,28)+'<path d="M180 7V90" stroke="#286c78" stroke-width="2"/><path d="M172 8L180 21L188 8" fill="#286c78"/><text x="330" y="90" font-family="system-ui" font-size="11" fill="#6a512f">cm</text>';
 }
 window.CurvedMirrorsArt={board,image,scale,icon,px};
})();
