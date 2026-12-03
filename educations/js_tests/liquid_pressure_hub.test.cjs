const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

async function render(trials){
 const body={rows:[],replaceChildren(){this.rows=[];},insertRow(){const row={cells:[],insertCell(){const cell={};this.cells.push(cell);return cell;}};this.rows.push(row);return row;}};
 const context={document:{getElementById:id=>id==='lp-hub-log'?body:null},window:{AcademyStorage:{getItem:()=>JSON.stringify({trials})}}};
 await vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/educations/liquid_pressure_hub.js'),'utf8'),context);
 return body.rows;
}

test('notebook hub uses recorded depth and shows its pressure calculation',async()=>{
 const rows=await render([{mode:'depth',depth:16.45,depthReading:16.5,observation:'The jet weakened.'}]);
 assert.match(rows[0].cells[0].textContent,/16.5 cm/);
 assert.match(rows[0].cells[2].textContent,/0.165 × 1000 × 9.8 ≈ 1617 Pa/);
});

test('legacy invalid depth readings cannot display negative pressure in the notebook hub',async()=>{
 const rows=await render([{mode:'depth',depth:.1,depthReading:-.2,observation:'Saved observation'},
  {mode:'depth',depth:100,observation:'Invalid vessel depth'}]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].cells[1].textContent,'Saved observation');
 assert.match(rows[0].cells[2].textContent,/≈ 10 Pa/);
});
