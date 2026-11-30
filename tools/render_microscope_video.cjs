/* Uses the lab's actual part artwork. Rebuild on Windows:
 * npm install --prefix ./tmp/microscope-video-tools --no-save --package-lock=false sharp
 * powershell -NoProfile -ExecutionPolicy Bypass -File tools/narrate_microscope.ps1
 * node tools/render_microscope_video.cjs [--preview]
 * Override FFMPEG_PATH when using a different FFmpeg installation.
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events');
let sharp;try{sharp=require('sharp');}catch{sharp=require('../tmp/microscope-video-tools/node_modules/sharp');}
const ROOT=path.resolve(__dirname,'..'),WORK=path.join(ROOT,'tmp/microscope-video'),OUT=path.join(ROOT,'exports/microscope');
const FFMPEG=process.env.FFMPEG_PATH||path.join(ROOT,'Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe');
const story=JSON.parse(fs.readFileSync(path.join(__dirname,'microscope_story.json'),'utf8'));
const context={window:{}};vm.createContext(context);
for(const file of ['microscope_model.js','microscope_art.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,'educations/static/educations',file),'utf8'),context);
const model=context.window.MicroscopeModel,art=context.window.MicroscopeArt;
const FPS=15,W=1280,H=720;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function run(args){const p=spawnSync(FFMPEG,['-y','-hide_banner','-loglevel','error',...args],{encoding:'utf8'});if(p.status!==0)throw Error(p.stderr);}
function wavDuration(file){const b=fs.readFileSync(file);let rate=0;for(let i=12;i+8<=b.length;){const id=b.toString('ascii',i,i+4),size=b.readUInt32LE(i+4);if(id==='fmt ')rate=b.readUInt32LE(i+16);if(id==='data')return size/rate;i+=8+size+(size%2);}throw Error('Invalid WAV: '+file);}
function time(t){const ms=Math.round(t*1000);return `${Math.floor(ms/3600000).toString().padStart(2,'0')}:${(Math.floor(ms/60000)%60).toString().padStart(2,'0')}:${(Math.floor(ms/1000)%60).toString().padStart(2,'0')}.${(ms%1000).toString().padStart(3,'0')}`;}
function text(x,y,s,size=22,color='#edf6ff',extra=''){return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${esc(s)}</text>`;}
function wrap(s,max=45){const result=[];let line='';for(const word of s.split(/\s+/)){if(line&&(line+' '+word).length>max){result.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)result.push(line);return result;}
fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(WORK,{recursive:true});
let duration=0;
for(const s of story){s.voice=path.join(WORK,s.id+'.wav');s.speech=wavDuration(s.voice);s.duration=Math.ceil((s.speech+1.5)*FPS)/FPS;s.start=duration;duration+=s.duration;s.end=duration;}
function assembly(index,local){
 const scene=story[index],part=model.item[scene.id];
 const all=scene.id==='intro'||scene.id==='finish';
 const ids=new Set(all?model.parts.map(p=>p.id):story.slice(1,index+1).map(s=>s.id));
 const progress=Math.max(0,Math.min(1,(local-1)/2)),ease=1-(1-progress)**3;
 let svg=art.defs('film');
 for(const p of [...model.parts].sort((a,b)=>a.layer-b.layer)){
  if(!ids.has(p.id))continue;
  const active=p.id===scene.id,dx=active?-65*(1-ease):0,dy=active?-65*(1-ease):0;
  svg+=`<g transform="translate(${p.x+dx} ${p.y+dy})" opacity="${active?.6+.4*ease:1}">${art.draw(p.id,'film')}</g>`;
 }
 if(part){
  const [x,y,w,h]=part.bounds,dx=-65*(1-ease),dy=dx;
  svg+=`<rect x="${part.x+x+dx-4}" y="${part.y+y+dy-4}" width="${w+8}" height="${h+8}" rx="7" fill="none" stroke="${progress===1?'#16776b':'#ad5300'}" stroke-width="2" stroke-dasharray="5 4"/>`;
 }
 if(scene.id==='stage')svg+='<path d="M250 300H450M450 288V312H500" stroke="#fff" stroke-width="7" fill="none"/><path d="M250 300H450M450 288V312H500" stroke="#ad5300" stroke-width="3" stroke-dasharray="6 3" fill="none"/>';
 return svg;
}
function svgFor(index,local){
 const s=story[index],part=model.item[s.id],settled=local>=3;
 const count=s.id==='intro'?12:s.id==='finish'?12:index;
 const preview=part?`<svg x="875" y="325" width="320" height="155" viewBox="${part.bounds[0]-15} ${part.bounds[1]-15} ${part.bounds[2]+30} ${part.bounds[3]+30}">${art.defs('detail')}${art.draw(part.id,'detail')}</svg>`:'';
 const stageDetail=s.id==='stage'?`<svg x="860" y="315" width="350" height="170" viewBox="410 260 150 90">${art.defs('close')}<g transform="translate(465 300)">${art.draw('arm','close')}</g><g transform="translate(350 295)">${art.draw('stage','close')}</g><path d="M450 287V312H500" stroke="#ad5300" stroke-width="3" fill="none"/></svg>`:preview;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="1280" height="720" fill="#102238"/><g font-family="Arial,sans-serif">${text(42,35,'GRADE 7  /  SCIENTIFIC INVESTIGATION',15,'#6de2d7','letter-spacing="1.5"')}${text(42,83,s.title,32,'#fff','font-weight="700"')}${text(1238,35,`${index+1} / ${story.length}`,16,'#b9cede','text-anchor="end"')}<rect x="40" y="110" width="775" height="445" rx="18" fill="#e9f3f6"/><svg x="55" y="118" width="745" height="430" viewBox="170 35 450 465">${assembly(index,local)}</svg><rect x="835" y="110" width="405" height="445" rx="18" fill="#1b354e"/>${text(860,146,'WHAT TO DO',14,'#6de2d7','letter-spacing="1.5"')}${s.tip.flatMap((tip,i)=>wrap(tip,33).map((line,j)=>text(860,185+i*43+j*24,line,20))).join('')}${stageDetail}${text(1037,523,part?(settled?'Correctly fitted - click!':'Move the part into place'):s.id==='intro'?'Pause. Watch. Try.':'12 / 12 parts fitted',19,'#a5edb5','text-anchor="middle"')}<rect x="40" y="572" width="1200" height="91" rx="14" fill="#1b354e"/>${text(640,608,s.id==='stage'?'Stage: right edge at the bracket; flat surface below the lenses.':part?`Part ${count} of 12: ${part.name}`:'Build the virtual microscope one part at a time.',22,'#fff','text-anchor="middle"')}${text(640,641,'Pause the video, try this step, then press play to continue.',19,'#bfd5e6','text-anchor="middle"')}${text(40,691,'Virtual assembly guide. Use real microscopes with your teacher.',14,'#acc6d9')}${text(1240,691,'About 3 minutes',14,'#acc6d9','text-anchor="end"')}<rect x="40" y="708" width="1200" height="4" fill="#385571"/><rect x="40" y="708" width="${1200*(s.start+local)/duration}" height="4" fill="#6de2d7"/></g></svg>`;
}
async function preview(){
 const tiles=[];
 for(let i=0;i<story.length;i++){
  const png=await sharp(Buffer.from(svgFor(i,4))).png().toBuffer();
  await fs.promises.writeFile(path.join(WORK,story[i].id+'.png'),png);
  tiles.push({input:await sharp(png).resize(640,360).toBuffer(),left:i%3*640,top:Math.floor(i/3)*360});
 }
 await sharp({create:{width:1920,height:Math.ceil(story.length/3)*360,channels:3,background:'#102238'}}).composite(tiles).png().toFile(path.join(WORK,'storyboard.png'));
 console.log(`Storyboard ready. Duration: ${duration.toFixed(1)} seconds.`);
}
function audio(){
 const rate=48000,n=Math.round(rate*.06),click=Buffer.alloc(44+n*2);
 click.write('RIFF');click.writeUInt32LE(click.length-8,4);click.write('WAVEfmt ',8);click.writeUInt32LE(16,16);click.writeUInt16LE(1,20);click.writeUInt16LE(1,22);click.writeUInt32LE(rate,24);click.writeUInt32LE(rate*2,28);click.writeUInt16LE(2,32);click.writeUInt16LE(16,34);click.write('data',36);click.writeUInt32LE(n*2,40);
 let phase=0;for(let i=0;i<n;i++){const t=i/rate;phase+=2*Math.PI*(1600*Math.exp(-t*40))/rate;click.writeInt16LE(Math.round(8000*Math.sin(phase)*Math.exp(-t*95)),44+i*2);}
 fs.writeFileSync(path.join(WORK,'click.wav'),click);
 for(const s of story){
  const part=!!model.item[s.id],filters=part?'[0:a]adelay=400:all=1[v];[1:a]adelay=3000:all=1[c];[v][c]amix=inputs=2:normalize=0,apad,atrim=duration='+s.duration:'[0:a]adelay=400:all=1,apad,atrim=duration='+s.duration;
  run(['-i',s.voice,...(part?['-i',path.join(WORK,'click.wav')]:[]),'-filter_complex',filters,'-ar','48000','-ac','1',path.join(WORK,`timed-${s.id}.wav`)]);
 }
 fs.writeFileSync(path.join(WORK,'audio-list.txt'),story.map(s=>`file 'timed-${s.id}.wav'`).join('\n'));
 run(['-f','concat','-safe','0','-i',path.join(WORK,'audio-list.txt'),'-c:a','pcm_s16le',path.join(WORK,'narration.wav')]);
}
function captions(){
 let vtt='WEBVTT\n\n';
 for(const s of story){
  const sentences=s.narration.match(/[^.!?]+[.!?]+/g)||[s.narration];
  let cursor=s.start+.4;
  for(const sentence of sentences){const span=s.speech*sentence.length/sentences.reduce((n,t)=>n+t.length,0);vtt+=`${time(cursor)} --> ${time(cursor+span)}\n${wrap(sentence.trim(),66).join('\n')}\n\n`;cursor+=span;}
 }
 fs.writeFileSync(path.join(OUT,'microscope-assembly.vtt'),vtt);
 fs.writeFileSync(path.join(OUT,'transcript.txt'),story.map(s=>`${s.title}\n${s.narration}`).join('\n\n')+'\n');
 fs.writeFileSync(path.join(OUT,'chapters.json'),JSON.stringify(story.map(s=>({id:s.id,title:s.title,start:s.start,end:s.end})),null,2)+'\n');
}
(async()=>{
 if(process.argv.includes('--preview'))return preview();
 captions();audio();
 const target=path.join(OUT,'microscope-assembly-grade7.mp4');
 const encoder=spawn(FFMPEG,['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',`${W}x${H}`,'-r',String(FPS),'-i','pipe:0','-i',path.join(WORK,'narration.wav'),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-threads','2','-preset','fast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',target],{stdio:['pipe','ignore','pipe']});
 let errors='';encoder.stderr.on('data',b=>errors+=b);const finished=once(encoder,'close');
 for(let i=0;i<story.length;i++){
  let still;
  for(let f=0;f<Math.round(story[i].duration*FPS);f++){
   const local=f/FPS;
   // Reuse the static drawing after seating a part; update the progress bar in the raw pixels.
   const svg=()=>Buffer.from(svgFor(i,local<3?local:4));
   const frame=local<3?await sharp(svg()).removeAlpha().raw().toBuffer():(still||=await sharp(svg()).removeAlpha().raw().toBuffer());
   const progress=40+Math.round(1200*(story[i].start+local)/duration);
   for(let y=708;y<712;y++)for(let x=40;x<1240;x++){
    const offset=(y*W+x)*3,colour=x<progress?[109,226,215]:[56,85,113];
    frame[offset]=colour[0];frame[offset+1]=colour[1];frame[offset+2]=colour[2];
   }
   if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain');
  }
  console.log(`Rendered ${i+1}/${story.length}: ${story[i].title}`);
 }
 encoder.stdin.end();const [code]=await finished;if(code)throw Error(errors);
 await sharp(Buffer.from(svgFor(story.length-1,4))).png().toFile(path.join(OUT,'poster.png'));
 run(['-xerror','-threads','2','-i',target,'-map','0:v:0','-map','0:a:0','-f','null','-']);
 console.log(`Verified video and audio decode: ${target} (${duration.toFixed(1)} seconds)`);
})().catch(e=>{console.error(e);process.exitCode=1;});
