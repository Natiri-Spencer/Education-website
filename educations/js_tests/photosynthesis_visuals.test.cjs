const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const model=require('../static/educations/photosynthesis_model.js');
const context={window:{PhotosynthesisModel:model}};
vm.runInNewContext(fs.readFileSync(require.resolve('../static/educations/photosynthesis_visuals.js'),'utf8'),context);
const visuals=context.window.PhotosynthesisVisuals;

test('every preparation and experiment scene renders, with burner only at the water step',()=>{
    const state=model.createState();state.predictions={exposed:'blue',covered:'brown'};
    for(let i=0;i<8;i++){
        if(i)model.prepareNext(state);
        const prepared=visuals.scene(state);
        assert.match(prepared,/photo-scene-title/);
        if(i===5)model.extinguish(state);
        model.missing(state).forEach(id=>model.place(state,id));
        assert.equal(model.start(state),true);
        model.tick(state,100000);
        const svg=visuals.scene(state);
        assert.doesNotMatch(svg,/undefined|NaN|ELECTRIC/);
        if(i===4){assert.match(svg,/Bunsen burner/);assert.match(svg,/Wire gauze/);}
        if(i===5){assert.match(svg,/BURNER OFF/);assert.doesNotMatch(svg,/#38bfff/);}
    }
    assert.match(visuals.anatomy(),/Petiole/);
    assert.match(visuals.anatomy(),/Midrib/);
});
