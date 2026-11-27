(()=>{
    'use strict';
    function defs(p){return `<defs>
    <linearGradient id="${p}-shell" x2="1" y2=".3"><stop stop-color="#f6fafc"/><stop offset=".5" stop-color="#dce8ef"/><stop offset="1" stop-color="#92aabb"/></linearGradient>
    <linearGradient id="${p}-metal"><stop stop-color="#5e7485"/><stop offset=".3" stop-color="#e8f3f7"/><stop offset=".6" stop-color="#97afbd"/><stop offset="1" stop-color="#435c70"/></linearGradient>
    <linearGradient id="${p}-dark" x2="0" y2="1"><stop stop-color="#365a70"/><stop offset="1" stop-color="#132e41"/></linearGradient>
    <radialGradient id="${p}-lens"><stop stop-color="#b5f4fa"/><stop offset=".5" stop-color="#48a5ba"/><stop offset="1" stop-color="#123a55"/></radialGradient>
    <filter id="${p}-shadow" x="-50%" y="-35%" width="200%" height="180%"><feDropShadow dy="4" stdDeviation="3" flood-color="#071d30" flood-opacity=".22"/></filter>
    </defs>`;}
    function draw(id,p){
        const shell=`url(#${p}-shell)`,metal=`url(#${p}-metal)`,dark=`url(#${p}-dark)`,lens=`url(#${p}-lens)`;
        const start=`<g stroke="#53778b" stroke-width="1.5" stroke-linejoin="round" filter="url(#${p}-shadow)">`,end='</g>';
        const content={
            base:`<path d="M-122-20H101Q125-20 132-3L145 15Q145 23 132 23H-132Q-150 23-145 10L-135-7Q-130-19-122-20Z" fill="${shell}"/><path d="M-140 13H139V22H-138Z" fill="#24485e"/><rect x="-125" y="19" width="24" height="6" rx="3" fill="#132e40"/><rect x="106" y="19" width="24" height="6" rx="3" fill="#132e40"/><circle cx="95" cy="-2" r="9" fill="#1c655e"/><path d="M95-7v6m-4-4a6 6 0 1 0 8 0" fill="none" stroke="#b7ead8"/>`,
            arm:`<path d="M-15 133Q-35 133-28 105L5 22Q39-61 11-98Q-2-116-60-119L-58-151Q36-153 51-105Q74-40 40 44L12 133Z" fill="${shell}"/><path d="M-14 119L19 22Q55-62 28-107" fill="none" stroke="#f9fdff" stroke-width="4"/><path d="M-58-149L-60-119L-37-115L-33-144Z" fill="#31596e"/>`,
            head:`<path d="M-48-21L-30-36L11-5H32Q43-5 43 8V23H-27V8Z" fill="${shell}"/><path d="M-43-18L-30-30L1-7L-12 7Z" fill="${dark}"/><rect x="-21" y="19" width="42" height="7" rx="2" fill="${metal}"/><path d="M-7-2H29" stroke="#faffff" stroke-width="3"/>`,
            eyepiece:`<g transform="rotate(-43)"><rect x="-15" y="-18" width="30" height="56" rx="4" fill="${metal}"/><rect x="-20" y="-33" width="40" height="37" rx="6" fill="${dark}"/><path d="M-20-24H20M-20-17H20M-20-10H20" stroke="#6d8a9c"/><ellipse cy="-33" rx="20" ry="7" fill="#193b50"/><ellipse cy="-33" rx="13" ry="4" fill="${lens}"/></g>`,
            nosepiece:`<path d="M-19-19H19V-8H-19Z" fill="${metal}"/><ellipse cy="-2" rx="43" ry="14" fill="${metal}"/><path d="M-42-2V6Q0 26 42 6V-2Q0 17-42-2" fill="${dark}"/><ellipse cy="-3" rx="14" ry="6" fill="#dbe8ed"/>`,
            objectives:`<g transform="translate(-31,-3) rotate(23)"><rect x="-10" y="-17" width="20" height="35" rx="3" fill="${metal}"/><rect x="-11" y="-7" width="22" height="5" fill="#d47758"/><ellipse cy="18" rx="9" ry="3" fill="${lens}"/></g><g transform="translate(35,-2) rotate(-23)"><rect x="-10" y="-17" width="20" height="39" rx="3" fill="${metal}"/><rect x="-11" y="-6" width="22" height="5" fill="#82b5db"/><ellipse cy="22" rx="9" ry="3" fill="${lens}"/></g><rect x="-12" y="-22" width="24" height="51" rx="3" fill="${metal}"/><rect x="-13" y="-9" width="26" height="6" fill="#e4bd65"/><ellipse cy="29" rx="11" ry="4" fill="${lens}"/>`,
            stage:`<path d="M-104-9H94L100 5H-100Z" fill="#375a6d"/><path d="M-100 5H100V15H-100Z" fill="${dark}"/><ellipse cx="15" cy="-2" rx="16" ry="7" fill="#091e2d" stroke="#7895a5"/><path d="M-90-5H-36M44-5H87" stroke="#658598"/><rect x="67" y="14" width="22" height="8" fill="#496b7f"/>`,
            clips:`<path d="M-66-5H-13V2H-49L-54 8H-65Z" fill="${metal}"/><path d="M62-5H34V2H49L54 8H64Z" fill="${metal}"/><circle cx="-61" cy="-2" r="4" fill="#3b5a6c"/><circle cx="59" cy="-2" r="4" fill="#3b5a6c"/><path d="M-61-4v4M57-2h4" stroke="#c5dbe7"/>`,
            condenser:`<path d="M-29-10H29L23 13H-23Z" fill="${metal}"/><ellipse cy="-10" rx="31" ry="8" fill="${dark}"/><ellipse cy="-11" rx="23" ry="6" fill="${lens}"/><path d="M-25 6H25" stroke="#314e61" stroke-width="3"/>`,
            diaphragm:`<path d="M-21-16H21V-3H-21Z" fill="${metal}"/><ellipse cy="-2" rx="31" ry="8" fill="${metal}"/><path d="M-30-2V6Q0 18 30 6V-2" fill="${dark}"/><ellipse cy="-2" rx="13" ry="4" fill="#102b3e"/><path d="M22 4L48 10" stroke="#cadde7" stroke-width="4"/><circle cx="49" cy="10" r="4" fill="#2b596c"/>`,
            focus:`<circle r="34" fill="${dark}" stroke="#8ca5b4" stroke-width="3"/><circle r="27" fill="none" stroke="#7392a5" stroke-width="6" stroke-dasharray="2 3"/><circle r="18" fill="${metal}"/><circle r="12" fill="#27576a"/><circle r="4" fill="#95d3dc"/><path d="M0-9V-5" stroke="#d7eef2"/>`,
            illuminator:`<path d="M-45 9L-33-15H33L45 9Z" fill="${shell}"/><ellipse cy="-15" rx="34" ry="9" fill="${dark}"/><ellipse cy="-15" rx="26" ry="6" fill="${lens}"/><path d="M-44 10H44V14H-44Z" fill="#31586e"/>`
        };
        return start+(content[id]||'')+end;
    }
    function preview(id){const part=window.MicroscopeModel.item[id],[x,y,w,h]=part.bounds,p='micro-icon-'+id;return `<svg viewBox="${x-9} ${y-9} ${w+18} ${h+18}" aria-hidden="true">${defs(p)}${draw(id,p)}</svg>`;}
    window.MicroscopeArt={defs,draw,preview};
})();
