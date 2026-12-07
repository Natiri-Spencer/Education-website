(() => {
    const page = document.getElementById('grade9-page');
    if (!page) return;
    const overview = document.getElementById('g9-overview');
    const notebooks = document.getElementById('g9-notebooks');
    function renderGraphsNotebook() {
        const body = document.getElementById('gg-hub-log');
        if (!body) return;
        body.replaceChildren();
        let records = [];
        try {
            records = JSON.parse(window.localStorage.getItem('natrium-grade9-graphs-v1') || '{}').saved || [];
        } catch (_) {}
        if (!Array.isArray(records) || !records.length) {
            const row = body.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 3;
            cell.textContent = 'Saved graph investigations will appear here.';
            return;
        }
        records.forEach(record => {
            if (!record || typeof record !== 'object') return;
            const row = body.insertRow();
            [`${record.eqA || ''}${record.eqB ? ` · ${record.eqB}` : ''}${record.m !== undefined && record.mb !== null && record.mb !== undefined ? ` (gradients ${record.m}, ${record.mb})` : ''}`, record.conclusion || '', record.date || ''].forEach(value => {
                const cell = row.insertCell();
                cell.textContent = String(value);
            });
        });
    }
    function showView(view) {
        document.getElementById('photo-lesson').hidden = true;
        overview.hidden = view !== 'overview';
        notebooks.hidden = view !== 'notebooks';
        if (view === 'notebooks') renderGraphsNotebook();
        page.querySelectorAll('.grade-sidebar [data-g9-view]').forEach(button => {
            const active = button.dataset.g9View === view;
            button.classList.toggle('active', active);
            if (active) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        });
    }
    page.querySelectorAll('[data-g9-view]').forEach(button => {
        button.addEventListener('click', () => {
            showView(button.dataset.g9View);
            if (button.dataset.g9View === 'overview') {
                document.getElementById('g9-science').hidden = false;
                document.getElementById('g9-math').hidden = true;
            }
            document.getElementById(button.dataset.g9View === 'notebooks' ? 'g9-notebooks-title' : 'g9-title').focus();
        });
    });
    ['science', 'math'].forEach(subject => {
        const toggle = document.getElementById(`g9-${subject}-toggle`);
        const nav = document.getElementById(`g9-${subject}-nav`);
        toggle.addEventListener('click', () => {
            nav.hidden = !nav.hidden;
            toggle.setAttribute('aria-expanded', String(!nav.hidden));
        });
        page.querySelector(`[data-g9-subject="${subject}"]`).addEventListener('click', () => {
            showView('overview');
            ['science', 'math'].forEach(name => {
                document.getElementById(`g9-${name}`).hidden = name !== subject;
            });
            document.getElementById(`g9-${subject}-title`).focus();
        });
    });
    if(new URLSearchParams(window.location.search).get('subject')==='mathematics'){
        page.querySelector('[data-g9-subject="math"]').click();
        document.getElementById('g9-math-nav').hidden=false;
        document.getElementById('g9-math-toggle').setAttribute('aria-expanded','true');
    }
})();
