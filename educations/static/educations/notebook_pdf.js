/* Shared, browser-local PDF export. Learner records never leave the device. */
((root) => {
    'use strict';
    const base = typeof document !== 'undefined' ? new URL('.', document.currentScript.src) : null;
    let resources;
    async function load() {
        if (!resources) resources = (async () => {
            if (!root.jspdf) await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = new URL('vendor/jspdf/jspdf.umd.min.js', base).href;
                script.onload = resolve; script.onerror = () => reject(Error('PDF tools could not load. Please retry.'));
                document.head.append(script);
            });
            const response = await fetch(new URL('vendor/notebook-font/DejaVuSans.ttf', base));
            if (!response.ok) throw Error('The notebook font could not load. Please retry.');
            const bytes = new Uint8Array(await response.arrayBuffer());
            let binary = '';
            for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
            return {jsPDF: root.jspdf.jsPDF, font: btoa(binary)};
        })().catch(error => {resources = null; throw error;});
        return resources;
    }
    function create(jsPDF, font, title, sections) {
        const pdf = new jsPDF({unit:'mm', format:'a4', compress:true});
        pdf.addFileToVFS('NotebookSans.ttf', font);
        pdf.addFont('NotebookSans.ttf', 'NotebookSans', 'normal');
        pdf.setFont('NotebookSans');
        pdf.setProperties({title, subject:'Learner practical notebook', creator:'CBE STEM Academy'});
        const left=18, width=174, bottom=276;
        let y=20;
        const normalize=value=>String(value ?? '').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
        function write(value, size=11, colour=[30,44,58]) {
            pdf.setFontSize(size);pdf.setTextColor(...colour);
            const lines=pdf.splitTextToSize(normalize(value),width);
            const height=size*.3528*1.45;
            for(const line of lines){
                if(y+height>bottom){pdf.addPage();y=20;}
                pdf.text(line,left,y);y+=height;
            }
            y+=2;
        }
        write('CBE STEM ACADEMY | PRACTICAL NOTEBOOK',10,[30,91,91]);
        write(title,19);
        write('Name: ____________________   Class: __________   Date: __________',10);
        y+=3;
        sections.forEach((section,index)=>{
            if(index){pdf.addPage();y=20;}
            if(section.title)write(section.title,15,[30,91,91]);
            if(section.prompt)write(section.prompt);
            const [columns=[],...rows]=section.rows || [];
            if(!rows.length)write('No saved entries yet.');
            rows.forEach((row,i)=>{
                if(y>245){pdf.addPage();y=20;}
                write('Record '+(i+1),13,[30,91,91]);
                columns.forEach((label,j)=>{write(label,10,[65,88,103]);write(row[j] ?? '');});
                y+=4;
            });
            if(section.reflection){write('My observation / conclusion',12,[30,91,91]);write(section.reflection);}
        });
        const total=pdf.getNumberOfPages();
        for(let i=1;i<=total;i++){
            pdf.setPage(i);pdf.setFontSize(9);pdf.setTextColor(80,95,105);
            pdf.text('Page '+i+' of '+total,192,287,{align:'right'});
        }
        return pdf;
    }
    async function downloadSections(title, sections, filename) {
        try {
            const {jsPDF,font}=await load();
            create(jsPDF,font,title,sections).save(filename.replace(/\.[^.]+$/, '')+'.pdf');
            return true;
        } catch(error) {root.alert(error.message || 'The PDF could not be downloaded. Please retry.');return false;}
    }
    const api={create, downloadSections, download:(title,rows,filename)=>downloadSections(title,[{rows}],filename)};
    if(typeof module!=='undefined' && module.exports)module.exports=api;
    else root.NotebookPDF=api;
})(typeof window!=='undefined'?window:globalThis);
