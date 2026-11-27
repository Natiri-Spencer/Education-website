(()=>{
 'use strict';
 const convex=document.getElementById('ci-lab')?.dataset.mirror==='convex',model=convex?window.ConvexImages:window.ConcaveImages,x=cm=>60+cm*7;
 function defs(p){return `<defs><linearGradient id="${p}-metal"><stop stop-color="#607d8f"/><stop offset=".4" stop-color="#e8f3f6"/><stop offset="1" stop-color="#7596a8"/></linearGradient><linearGradient id="${p}-glass"><stop stop-color="#a4d5e4"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#8bbcd0"/></linearGradient><linearGradient id="${p}-wax"><stop stop-color="#b9cad0"/><stop offset=".45" stop-color="#fffcec"/><stop offset="1" stop-color="#d9d5bf"/></linearGradient><radialGradient id="${p}-flame"><stop stop-color="#fffbd0"/><stop offset=".45" stop-color="#ffce59"/><stop offset="1" stop-color="#df7c38"/></radialGradient><radialGradient id="${p}-halo"><stop stop-color="#f5d980" stop-opacity=".35"/><stop offset="1" stop-color="#f5d980" stop-opacity="0"/></radialGradient><filter id="${p}-shadow" x="-60%" y="-50%" width="220%" height="200%"><feDropShadow dy="4" stdDeviation="3" flood-color="#153b53" flood-opacity=".23"/></filter><marker id="${p}-ray-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L9 5L0 9" fill="none" stroke="#d29d32" stroke-width="2"/></marker></defs>`;}
 function stand(p){return '<path d="M0 0V159" stroke="#9db6c3" stroke-width="6"/><path d="M-34 159H34V167H-34Z" fill="#325a70" stroke="#678b9d"/>';}
 function mirror(p){return `<g transform="scale(${convex?-1:1} 1)" filter="url(#${p}-shadow)">${stand(p)}<path d="M-16-74Q30 0-16 74L-5 77Q44 0-5-77Z" fill="#315d76" stroke="#91b5c5" stroke-width="2"/><path d="M-16-73Q16 0-16 73" stroke="url(#${p}-glass)" stroke-width="7" fill="none"/><circle r="4" fill="#dfba6a"/></g>`;}
 function screen(p){return `<g filter="url(#${p}-shadow)">${stand(p)}<path d="M-44-85L8-74V94L-44 82Z" fill="#fcffff" stroke="#719aaa" stroke-width="3"/><path d="M-39-79L3-69V88L-39 77Z" fill="#eff7f8"/><circle cy="115" r="8" fill="#436f82" stroke="#c0d4dd"/></g>`;}
 function slit(p,lit){return `<g filter="url(#${p}-shadow)">${stand(p)}<rect x="-32" y="-71" width="64" height="115" rx="6" fill="#1f4a60" stroke="#7fa8b9" stroke-width="2"/><path d="M-3 0V-22H-11L0-35 11-22H3V0Z" fill="${lit?'#ffdb78':'#bfdae5'}" stroke="${lit?'#fff2ad':'#e5f2f6'}" stroke-width="1.5"/><path d="M-25 34H25" stroke="#4a7b8e"/></g>`;}
 function candle(p,lit){return `<g filter="url(#${p}-shadow)"><ellipse cy="153" rx="32" ry="9" fill="#31576b"/><path d="M-24 147H24V154H-24Z" fill="#6e8c9a"/><rect x="-15" y="-1" width="30" height="145" rx="5" fill="url(#${p}-wax)" stroke="#b0b6ac"/><ellipse cy="-1" rx="15" ry="4" fill="#f4eedc"/><path d="M0 0V-12" stroke="#3b342c" stroke-width="2"/>${lit?`<ellipse cy="-24" rx="38" ry="55" fill="url(#${p}-halo)"/><path d="M0-57C-5-41-14-35-11-24Q-8-9 0-12Q13-12 11-29Q10-43 0-57Z" fill="url(#${p}-flame)"/><path d="M0-31Q-7-19 0-13Q7-17 0-31" fill="#fff6b6"/>`:''}</g>`;}
 function arrow(px,base,height,color,dashed=false){if(Math.abs(height)<2)return `<circle cx="${px}" cy="${base}" r="3" fill="${color}"/>`;const tip=base-height,sign=Math.sign(height);return `<path d="M${px} ${base}V${tip}M${px-7} ${tip+sign*11}L${px} ${tip}L${px+7} ${tip+sign*11}" fill="none" stroke="${color}" stroke-width="4" ${dashed?'stroke-dasharray="5 4"':''}/>`;}
 function icon(id){const p='ci-icon-'+id,shape=id==='mirror'?mirror(p):id==='screen'?screen(p):id==='slit'?slit(p,true):candle(p,true);return `<svg viewBox="0 0 170 170" aria-hidden="true">${defs(p)}<g transform="translate(85 63) scale(.55)">${shape}</g></svg>`;}
 function rays(s,o){
  if(!s.rays||!o.illuminated)return '';
  const p=x(s.pole),axis=230,top=195,left=75;let out='<g pointer-events="none" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.8">';
  if(s.infinity){
   out+=`<path d="M${left} 195H${p}M${left} 265H${p}" stroke="#d29d32"/>`;
   out+=`<path d="M${p} 195L${left} ${195+(convex?-1:1)*(p-left)/4}M${p} 265L${left} ${265-(convex?-1:1)*(p-left)/4}" stroke="#2f8c92"/>`;
   if(convex){const ix=x(s.pole+20);out+=`<path d="M${p} 195L${ix} 230M${p} 265L${ix} 230" stroke="#a979a3" stroke-dasharray="6 5"/>`;}
  }else{
   const ox=x(s.slit),end1=top+(convex?-1:1)*(p-left)/4,end2=axis+35*(p-left)/(7*o.u);
   out+=`<path d="M${ox} ${top}H${p}M${ox} ${top}L${p} ${axis}" stroke="#d29d32"/>`;
   out+=`<path d="M${p} ${top}L${left} ${end1}M${p} ${axis}L${left} ${end2}" stroke="#2f8c92"/>`;
   if(o.virtual){const ix=x(s.pole-o.v),iy=axis-35*o.m;out+=`<path d="M${p} ${top}L${ix} ${iy}M${p} ${axis}L${ix} ${iy}" stroke="#a979a3" stroke-dasharray="6 5"/>`;}
  }
  if(o.v!==null){out+=arrow(x(s.pole-o.v),axis,35*o.m,o.virtual?'#aa6f9f':'#278d91',o.virtual);}
  out+='</g>';return out;
 }
 function board(svg,s,selected){
  const p='ci-scene',o=model.optics(s),has=id=>s.placed.includes(id),pole=x(s.pole),f=x(s.pole+(convex?20:-20)),c=x(s.pole+(convex?40:-40));
  let out=defs(p)+`<defs><filter id="ci-screen-blur"><feGaussianBlur stdDeviation="${o.blur/6}"/></filter></defs><rect width="1120" height="560" fill="#e7f0f4"/><path d="M0 370H1120V560H0Z" fill="#d3e1e8"/><path d="M35 399H1085V418H35Z" fill="#7f9ba9"/><path d="M35 399H1085" stroke="#bed4dd" stroke-width="4"/>`;
  if(convex&&has('mirror'))out+=`<rect x="${pole}" y="0" width="${1120-pole}" height="370" fill="#eee9f5" opacity=".6"/><text x="${(pole+1120)/2}" y="75" text-anchor="middle" fill="#7a668c" font-family="system-ui" font-size="10" letter-spacing="1">BEHIND THE MIRROR</text>`;
  if(!s.placed.length)out+='<text x="560" y="170" text-anchor="middle" fill="#557e91" font-family="system-ui" font-size="21">Build your mirror investigation</text>';
  out+=`<path d="M45 230H1080" stroke="#88a6b6" stroke-width="1" stroke-dasharray="6 7"/><text x="45" y="253" fill="#698999" font-family="system-ui" font-size="10">PRINCIPAL AXIS</text>`;
  if(has('mirror'))out+=`<g data-ci-part="mirror" tabindex="0" role="button" aria-label="${convex?'Convex':'Concave'} mirror, pole P. Drag or use arrow keys to move."><g transform="translate(${pole} 230)">${mirror(p)}</g></g>`;
  if(has('candle'))out+=`<g data-ci-part="candle" tabindex="0" role="button" aria-label="Candle. Use Light candle to illuminate the slit."><g transform="translate(${s.infinity?115:x(s.candle)} 233)">${candle(p,s.lit)}</g></g>`;
  if(has('slit'))out+=`<g data-ci-part="slit" tabindex="0" role="button" aria-label="Object slit. Drag or use arrow keys to position it."><g transform="translate(${s.infinity?182:x(s.slit)} 230)">${slit(p,o.illuminated)}</g></g>`;
  if(s.infinity&&has('slit'))out+='<path d="M235 195H270m12-9-6 18m17-18-6 18m9-9h40" stroke="#7ea2b2" stroke-width="2" fill="none"/><text x="160" y="105" text-anchor="middle" fill="#4e7a90" font-family="system-ui" font-size="12">Source at ∞ · distance off-scale</text>';
  if(has('screen')){
   const sx=x(s.screen);out+=`<g data-ci-part="screen" tabindex="0" role="button" aria-label="White screen. Move to search for a sharp image."><g transform="translate(${sx} 230)">${screen(p)}`;
   if(o.illuminated&&o.real&&o.screenDistance>0)out+=`<g filter="url(#ci-screen-blur)" opacity="${Math.max(.08,1-o.error/30)}">${arrow(-19,0,Math.max(-70,Math.min(70,35*o.m)),'#bd8b2a')}</g>`;
   out+='</g></g>';
  }
  out+=rays(s,o);
  if(has('mirror'))for(const [px,title,meaning]of [[c,'C','centre'],[f,'F','focus'],[pole,'P','pole']])out+=`<path d="M${px} 222V238M${px} 425V440" stroke="#2a6f78" stroke-width="2"/><circle cx="${px}" cy="230" r="3" fill="#2a6f78"/><text x="${px}" y="462" text-anchor="middle" font-family="system-ui" font-size="17" font-weight="700" fill="#265d73">${title}</text><text x="${px}" y="479" text-anchor="middle" font-family="system-ui" font-size="10" fill="#668493">${meaning}</text>`;
  if(convex&&has('mirror'))for(const distance of [20,40])out+=`<path d="M${x(s.pole-distance)} 425V440" stroke="#668493"/><text x="${x(s.pole-distance)}" y="462" text-anchor="middle" font-family="system-ui" font-size="12" fill="#456779">${distance} cm</text><text x="${x(s.pole-distance)}" y="479" text-anchor="middle" font-family="system-ui" font-size="10" fill="#668493">object guide</text>`;
  out+='<text x="42" y="533" fill="#5e7d8d" font-family="system-ui" font-size="10" letter-spacing="1.8">OPTICAL BENCH · P IS THE MIRROR POLE</text>';
  if(s.rays)out+='<text x="1080" y="30" text-anchor="end" fill="#557488" font-family="system-ui" font-size="11">Gold: incident · teal: reflected · dashed purple: backward extensions</text>';
  if(selected)out+=`<text x="1080" y="550" text-anchor="end" fill="#2d796f" font-family="system-ui" font-size="11">Selected: ${model.items[selected]}</text>`;
  svg.innerHTML=out;
 }
 function image(svg,s){
  const o=model.optics(s),looking=s.view==='mirror'&&o.virtual,visible=o.illuminated&&(looking||o.real&&s.placed.includes('screen')&&o.screenDistance>0);
  let out='<defs><filter id="ci-preview-blur"><feGaussianBlur stdDeviation="'+(looking?0:o.blur)+'"/></filter><clipPath id="ci-preview-clip"><rect x="17" y="17" width="246" height="226" rx="9"/></clipPath></defs>';
  out+=`<rect x="8" y="8" width="264" height="244" rx="${looking?40:12}" fill="${looking?'#dceef5':'#fff'}" stroke="${looking?'#80a8bf':'#afcad6'}" stroke-width="${looking?8:3}"/><path d="M25 125H255M140 24V235" stroke="#d3e3e9" stroke-dasharray="4 6"/>`;
  if(visible){const h=s.infinity?(convex?0:-2):Math.max(-170,Math.min(170,45*o.m));out+='<g clip-path="url(#ci-preview-clip)" filter="url(#ci-preview-blur)" opacity="'+(looking?1:Math.max(.1,1-o.error/35))+'">'+arrow(140,125,h,looking?'#b8799d':'#c5902e')+'</g>';}
  else out+='<text x="140" y="132" text-anchor="middle" font-family="system-ui" font-size="12" fill="#809aa9">No sharp screen image</text>';
  if(looking)out+='<text x="140" y="232" text-anchor="middle" font-family="system-ui" font-size="10" fill="#5b7e91">LOOKING INTO THE MIRROR</text>';
  svg.innerHTML=out;
 }
 window.ConcaveImagesArt={icon,board,image,x};
})();
