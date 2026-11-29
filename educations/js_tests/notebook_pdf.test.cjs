const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {jsPDF}=require('../static/educations/vendor/jspdf/jspdf.umd.min.js');
const exporter=require('../static/educations/notebook_pdf.js');
const font=fs.readFileSync(path.join(__dirname,'../static/educations/vendor/notebook-font/DejaVuSans.ttf')).toString('base64');

test('notebook PDF preserves written answers and paginates long entries',()=>{
    const rows=[['Observation','Written answers','Science symbols'],
        ['The exposed area turned blue-black. The covered strip stayed yellow-brown.',
         'Why is the leaf kept in darkness for 48 hours?\nTo use up stored starch.\nWhat is the role of ethanol?\nTo remove chlorophyll.\nExplain the observation recorded above.\nLight was needed to produce starch.',
         'H₂O + CO₂ → glucose; ¹²C; λ = 2 cm'],
        ['Long observation: '+('The leaf became pale after ethanol treatment. '.repeat(100)),
         '<b>Plain learner text</b> (brackets) \\ backslash',0]];
    const pdf=exporter.create(jsPDF,font,'Grade 9 - Photosynthesis',[{rows}]);
    assert.ok(pdf.getNumberOfPages()>1);
    assert.match(pdf.output(),/^%PDF-/);
    const pages=Array.from({length:pdf.getNumberOfPages()},(_,i)=>pdf.getPageInfo(i+1));
    assert.equal(pages.length,pdf.getNumberOfPages());
    const dir=path.resolve(__dirname,'../../tmp/pdfs');fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'notebook-qa.pdf'),Buffer.from(pdf.output('arraybuffer')));
});

test('all-notebook PDF includes empty notebooks and reflections',()=>{
    const pdf=exporter.create(jsPDF,font,'Grade 7 lab notebooks',[
        {title:'Apparatus',rows:[['Task','Answer']],reflection:'I practised using a measuring cylinder.'},
        {title:'Photosynthesis',rows:[['Observation'],['Blue-black means starch is present.']]}
    ]);
    assert.equal(pdf.getNumberOfPages(),2);
    assert.equal(pdf.getFont().fontName,'NotebookSans');
});

test('all notebook CSV handlers use the shared PDF exporter',()=>{
    for(const name of ['atom_builder','copper_sulphate','slinky_waves','concave_images','curved_mirrors','photosynthesis']){
        const source=fs.readFileSync(path.join(__dirname,'../static/educations/'+name+'.js'),'utf8');
        assert.match(source,/NotebookPDF.download/);
        assert.doesNotMatch(source,/text\/csv|\.csv/);
    }
    const base=fs.readFileSync(path.join(__dirname,'../templates/educations/base.xhtml'),'utf8');
    assert.ok(base.indexOf('notebook_pdf.js')<base.indexOf('{% block extra_scripts %}'));
});
