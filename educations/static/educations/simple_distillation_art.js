(()=>{
    'use strict';
    const glass='#8ed8ee',edge='#daf3ff',liquid='#55bed58c';
    function gradient(ctx,x1,y1,x2,y2,stops){
        const value=ctx.createLinearGradient(x1,y1,x2,y2);
        for(const [offset,color] of stops)value.addColorStop(offset,color);
        return value;
    }
    function tube(ctx,d,width=8,color=glass){
        path(ctx,d,null,'#081c2b',width+3);
        path(ctx,d,null,color,width);
        path(ctx,d,null,'#ecfbff99',Math.max(1,width*.22));
    }
    function pill(ctx,x,y,text,color='#b8dce7'){
        ctx.save();ctx.font='600 10px system-ui';
        const w=ctx.measureText(text).width+20;
        ctx.fillStyle='#102e40';ctx.strokeStyle='#42697a';ctx.lineWidth=1;
        ctx.beginPath();ctx.roundRect(x-w/2,y-13,w,23,7);ctx.fill();ctx.stroke();
        ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,x,y+2);ctx.restore();
    }
    function path(ctx,d,fill,stroke=edge,width=2){
        const p=new Path2D(d);
        if(fill){ctx.fillStyle=fill;ctx.fill(p);}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p);}
    }
    function label(ctx,x,y,text){
        ctx.fillStyle='#e4f3f7';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText(text,x,y);
    }
    function part(ctx,id,x,y,scale=1,fill=0){
        ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
        const draw=(d,f,s,w)=>path(ctx,d,f,s,w);
        if(['beaker','cylinder','receiver','flask'].includes(id)){
            const shapes={
                beaker:'M-35 -55 V32 Q-35 40 -27 40 H27 Q35 40 35 32 V-55 L45 -60 H-40',
                cylinder:'M-16 -75 V48 H16 V-75 M-28 50 H28 V57 H-28Z',
                receiver:'M-11 -65 V-30 L-47 40 Q-50 50 -40 50 H40 Q50 50 47 40 L11 -30 V-65Z',
                flask:'M-14 -75 V-37 C-75 -12 -61 63 0 63 C61 63 75 -12 14 -37 V-75Z'
            };
            const shape=shapes[id];
            draw(shape,gradient(ctx,-50,0,50,0,[[0,'#c4eeff35'],[.25,'#a7e7fa09'],[.8,'#c5f2ff1a'],[1,'#e0faff3d']]));
            ctx.save();ctx.clip(new Path2D(shape));
            if(fill>0){
                const level=(id==='cylinder'?40:43)-fill*75;
                ctx.fillStyle=gradient(ctx,0,level,0,65,[[0,'#8be2f0b8'],[1,'#3293b68c']]);ctx.fillRect(-65,level,130,130);
                draw('M-65 '+level+' Q0 '+(level+3)+' 65 '+level,null,'#c2f7ff',1.4);
            }
            ctx.restore();
            draw(shape,null);
            draw(id==='cylinder'?'M-11 -65 V40':id==='receiver'?'M-7 -52 V-25 L-32 31':id==='flask'?'M-9 -65 V-30 Q-49 -6 -42 22':'M-29 -48 V27',null,'#ffffff66',2.5);
            if(id==='cylinder'||id==='beaker'){
                for(let n=0;n<5;n++){
                    const yy=25-n*15;
                    draw('M0 '+yy+' H12',null,edge,1);
                    ctx.fillStyle=edge;ctx.font='9px system-ui';ctx.fillText(String((n+1)*20),-12,yy);
                }
            }
            if(id==='flask'){draw('M-12 44 l4 3 m10 -1 l5 -2 m5 5 l5 -1',null,'#ece4c3',4);}
        }else if(id==='thermometer'){
            draw('M-5 -70 V45 Q0 56 5 45 V-70Z','#cadbe9aa');
            draw('M0 -50 V45',null,'#e46769',3);
        }else if(id==='condenser'){
            draw('M-114 -14 Q-120 0 -114 14 H114 Q120 0 114 -14Z',gradient(ctx,0,-14,0,14,[[0,'#c4f4ff55'],[.4,'#46a5c51c'],[1,'#94deef66']]));
            draw('M-108 -10 H108',null,'#defbff99',1);
            draw('M-125 0 H125',null,'#ecf7ff',7);
            draw('M-125 0 H125',null,'#8bc4d488',3);
            tube(ctx,'M-80 -14 V-35 M80 14 V35',6);
        }else if(id==='stand'){
            const metal=gradient(ctx,-45,0,-30,0,[[0,'#6f8496'],[.45,'#edf5fa'],[1,'#8196a5']]);
            draw('M-60 160 H60 L67 170 H-67Z','#334d60','#93aaba',1.5);
            draw('M-38 160 V-180',null,'#142e40',9);
            draw('M-38 160 V-180',null,metal,6);
            for(const y of [-115,-45]){
                draw('M-38 '+y+' H38',null,'#b2c7d3',5);
                draw('M-46 '+(y-8)+' H-30 V'+(y+8)+' H-46Z','#54768b','#b6cedb',1);
                draw('M38 '+(y-9)+' Q53 '+y+' 38 '+(y+9),null,'#b5cfdb',4);
                draw('M42 '+(y-6)+' V'+(y+6),null,'#4d6677',4);
            }
            draw('M-10 52 H85',null,'#718999',4);
            draw('M-10 48 H85 V54 H-10Z','#a4b8c3','#d0e0e9',1);
        }else if(id==='burner'){
            draw('M-28 33 H28 L18 22 H-18 Z',gradient(ctx,-28,0,28,0,[[0,'#476073'],[.5,'#b0c4cf'],[1,'#395769']]));
            draw('M-10 22 V-32 H10 V22Z',gradient(ctx,-10,0,10,0,[[0,'#708b9c'],[.45,'#eff8fc'],[1,'#667f90']]));
            draw('M-10 8 H10 M-10 13 H10',null,'#2c4558',3);
            draw('M8 15 H28',null,'#c3935f',5);
        }else if(id==='delivery'){
            draw('M-60 12 V-15 Q-60 -25 -45 -25 H45 Q60 -25 60 -10 V12',null,glass,8);
            draw('M-60 12 V-15 Q-60 -25 -45 -25 H45 Q60 -25 60 -10 V12',null,'#ffffff99',2);
        }else if(id==='spatula'||id==='rod'){
            draw(id==='rod'?'M-6 50 L6 -55':'M-6 50 L6 -40 L15 -55 L5 -60 L-6 -44Z',null,id==='rod'?glass:'#d3dde4',id==='rod'?5:7);
        }else if(id==='lighter'){
            draw('M-12 30 V-20 H12 V30Z','#d5634f');
            draw('M0 -20 V-40 H20',null,'#c9d3da',8);
        }else if(id==='salt'||id==='water'){
            draw('M-27 -35 V45 H27 V-35 L15 -47 V-55 H-15 V-47Z',id==='water'?'#88cfe755':'#e6e2d5aa');
            draw('M-18 -57 H18',null,'#658ea6',9);
            ctx.fillStyle='#f4f2e8';ctx.fillRect(-23,-8,46,30);
            ctx.fillStyle='#173142';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(id==='salt'?'NaCl':'H₂O',0,12);
        }
        ctx.restore();
    }
    function icon(canvas,id){
        const ctx=canvas.getContext('2d');ctx.scale(2,2);
        part(ctx,id,50,id==='stand'?42:48,id==='stand'?.18:id==='condenser'?.34:.52);
    }
    function scene(canvas,state,phase=1,selected=null){
        const ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,900,550);
        const stage=state.stage,has=n=>stage>=n;
        const draw=(d,f,s,w)=>path(ctx,d,f,s,w);
        ctx.fillStyle=gradient(ctx,0,0,0,550,[[0,'#132e43'],[1,'#0b1d30']]);ctx.fillRect(0,0,900,550);
        ctx.fillStyle='#16354a88';ctx.beginPath();ctx.roundRect(18,52,210,475,16);ctx.fill();
        ctx.strokeStyle='#31566c';ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(244,65);ctx.lineTo(244,520);ctx.stroke();ctx.setLineDash([]);
        pill(ctx,123,29,'01  PREPARE');pill(ctx,551,29,'02  ASSEMBLE & DISTIL');
        ctx.fillStyle=gradient(ctx,0,491,0,518,[[0,'#476879'],[.2,'#24485e'],[1,'#142c40']]);
        ctx.beginPath();ctx.roundRect(264,491,586,16,5);ctx.fill();
        ctx.fillStyle='#081c2a';ctx.beginPath();ctx.ellipse(333,498,80,7,0,0,Math.PI*2);ctx.ellipse(758,492,57,6,0,0,Math.PI*2);ctx.fill();
        if(has(1))part(ctx,'beaker',120,250,1,has(11)?0:has(4)?.7:0);
        if(has(2))part(ctx,'cylinder',100,418,1,window.SimpleDistillation.cylinderFill(state,phase));
        if(stage===3)label(ctx,100,320,state.volume+' mL measured');
        if(has(5)&&!has(7))part(ctx,'spatula',206,165,.65);
        if(has(6)&&!has(7)){ctx.fillStyle='#fff';ctx.fillRect(207,126,10,5);}
        if(has(7)&&!has(8)){
            for(let i=0;i<12;i++){ctx.fillStyle='#fff';ctx.fillRect(96+i*4,275+(i%3)*3,3,3);}
        }
        if(has(8)&&phase<1){
            part(ctx,'rod',120+Math.sin(phase*18)*17,205,1);
        }
        if(phase<(stage===3?.7:1)&&[3,4,7,11].includes(stage)){
            const intoCylinder=stage===3;
            const x=stage===11?333:intoCylinder?100:120;
            const y=stage===11?230:intoCylinder?343:195;
            if(stage===7){
                part(ctx,'spatula',x+18,y-20,.6);
                for(let i=0;i<9;i++){ctx.fillStyle='#fff';ctx.fillRect(x-5+i*2,y+((phase*90+i*7)%65),3,3);}
            }else{
                ctx.save();ctx.translate(x-38,y-35);ctx.rotate(.8);
                part(ctx,stage===3?'water':stage===4?'cylinder':'beaker',0,0,.6,.65);ctx.restore();
                draw('M'+x+' '+y+' Q'+(x+7)+' '+(y+25)+' '+x+' '+(y+60),null,'#9adef4',4);
            }
        }
        if(has(9))part(ctx,'stand',290,330);
        if(has(10))part(ctx,'flask',333,312,1,has(11)?.72-state.progress*.25:0);
        if(has(12)){
            tube(ctx,'M319 237 V182 Q333 177 347 182 V237',4);
            draw('M318 233 H348 V242 H318Z','#526f7d','#a9c9d6',1);
            part(ctx,'thermometer',333,151,.8);
        }
        if(has(13)){
            ctx.save();ctx.translate(565,230);ctx.rotate(.33);part(ctx,'condenser',0,0);ctx.restore();
        }
        if(has(13)){
            // A second support holds the condenser independently of the boiling flask.
            draw('M587 490 V281 M560 490 H618',null,'#a4bbc8',5);
            draw('M587 281 V257 L599 246',null,'#aac5d1',4);
            draw('M589 233 L607 239 L601 255 L583 249Z','#486879','#aac5d1',1);
        }
        if(has(14))tube(ctx,'M347 191 H444 L448 190 M685 270 L758 295 V345',7);
        if(has(15)){
            // Adjustable platform keeps the receiver directly below the open outlet.
            draw('M706 462 H810 V467 H706Z','#617f91','#b1cfdd',1);
            draw('M715 468 L800 487 M800 468 L715 487',null,'#87a6b8',3);
            draw('M706 488 H810 V492 H706Z','#466479','#91b1c3',1);
            draw('M745 478 H819',null,'#a5bbc9',2);
            draw('M818 474 V482',null,'#a5bbc9',3);
            part(ctx,'receiver',758,410,1,state.progress*.52);
        }
        if(has(16))part(ctx,'burner',333,454);
        if(has(17)){
            tube(ctx,'M629 289 C660 330 814 344 830 304',5,'#44b8df');
            pill(ctx,796,333,'COOL WATER IN','#8bdef7');
        }
        if(has(18)){
            tube(ctx,'M501 171 C482 110 774 95 830 115',5,'#75c7d5');
            pill(ctx,749,89,'WATER OUT','#b5e5ed');
        }
        if(has(19)&&state.burning&&!state.cooled&&state.progress<1){
            draw('M323 417 Q317 403 333 380 Q350 405 343 417Z','#40b7fb','#d5eeff',1);
            if(state.progress>.15){
                const fraction=(state.progress*25)%1;
                ctx.save();ctx.setLineDash([5,12]);ctx.lineDashOffset=-fraction*17;
                draw('M333 268 V191 H445 L686 270 L758 295 V345',null,'#d6edfa',3);ctx.restore();
                draw('M758 354 Q765 369 760 373 Q752 374 758 354Z','#8fd9f1');
                for(let i=0;i<5;i++){const y=341-((fraction+i*.17)%1)*46;ctx.beginPath();ctx.arc(314+i*9,y,2.5,0,Math.PI*2);ctx.strokeStyle=glass;ctx.stroke();}
            }
        }
        if(has(11)){pill(ctx,418,396,'DISTILLING FLASK');label(ctx,418,418,'Salt solution remains');}
        if(has(15))pill(ctx,758,526,'CONICAL FLASK · WATER');
        if(has(12))pill(ctx,369,76,'VAPOUR  '+Math.round(22+78*Math.min(1,state.progress*5))+' °C','#f3d99a');
        if(has(19)){
            draw('M339 135 H385',null,'#7499ad',1);
            pill(ctx,440,135,'THERMOMETER');
            pill(ctx,570,350,'LIEBIG CONDENSER');
            pill(ctx,421,463,'BUNSEN BURNER');
        }
        if(selected==='inlet'||selected==='outlet')label(ctx,570,65,'Choose the correct cooling-water port');
    }
    window.SimpleDistillationArt={icon,scene};
})();
