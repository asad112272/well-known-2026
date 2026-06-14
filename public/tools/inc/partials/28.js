
    let currentFile = null;
    let tableImage = null;
    let conversionCompleted = false;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileGridContainer = document.getElementById('fileGridContainer');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    async function parseTSV(file) {
        const text = await file.text();
        const delimiter = document.getElementById('delimiterSelect').value;
        const rows = text.trim().split('\n').map(row => row.split(delimiter));
        return rows;
    }

    async function generateStyledTablePreview(rows) {
        const isHeader = document.getElementById('firstRowHeader').checked;
        const tableStyle = document.getElementById('tableStyle').value;
        const fontSize = document.getElementById('fontSize').value;

        let html = `<h3 style="color:#7c3aed;margin-bottom:12px;">${currentFile.name}</h3>`;
        html += `<table style="width:100%;border-collapse:collapse;font-size:${fontSize}px;">`;

        rows.forEach((row, rowIndex) => {
            html += `<tr>`;
            row.forEach(cell => {
                let style = 'padding:10px;border:1px solid #ddd;';
                if (isHeader && rowIndex === 0) {
                    style += 'font-weight:bold;background:#f3e8ff;color:#7c3aed;';
                } else if (tableStyle === 'striped' && rowIndex % 2 === 1) {
                    style += 'background:#f8f0ff;';
                }
                html += `<td style="${style}">${cell || ''}</td>`;
            });
            html += `</tr>`;
        });
        html += `</table>`;

        const container = document.createElement('div');
        container.innerHTML = html;
        container.style.width = '1100px';
        container.style.padding = '30px';
        container.style.background = '#ffffff';
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        document.body.appendChild(container);

        const canvas = await html2canvas(container, { scale: 2.5 });
        document.body.removeChild(container);

        return canvas.toDataURL('image/png');
    }

    async function renderPreview() {
        fileGridContainer.innerHTML = '';
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Generating styled preview...';

        try {
            const rows = await parseTSV(currentFile);
            const imageUrl = await generateStyledTablePreview(rows);

            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${imageUrl}" class="table-preview-img" alt="TSV Preview">
                </div>
                <div class="file-info">
                    <span class="file-name">${currentFile.name}</span>
                    <span class="sheet-number">${rows.length} rows</span>
                </div>`;
            fileGridContainer.appendChild(card);

            tableImage = imageUrl;
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
            showToast('✅ TSV preview ready with your formatting');

        } catch(err) {
            progressArea.classList.add('hidden');
            showToast('Failed to generate preview', true);
        }
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => f.name.toLowerCase().endsWith('.tsv'));
        if (!validFiles.length) return showToast('Please select .tsv files only', true);

        currentFile = validFiles[0];
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        await renderPreview();
    }

    function resetToUploadArea() {
        currentFile = null;
        tableImage = null;
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        fileGridContainer.innerHTML = '';
    }

    // Event listeners
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });

    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file'; input.multiple = true; input.accept = '.tsv';
        input.onchange = e => { if (e.target.files.length) addNewFiles(e.target.files); };
        input.click();
    });

    convertBtn.addEventListener('click', async () => {
        if (!tableImage) return showToast('No preview available', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '100%';
        progressMsg.innerHTML = 'Converting to PDF...';

        const { jsPDF } = jspdf;
        const pdf = new jsPDF({
            orientation: document.getElementById('orientationSelect').value,
            unit: 'mm',
            format: document.getElementById('pageSizeSelect').value
        });

        const img = await new Promise(resolve => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.src = tableImage;
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const scale = Math.min(pdfWidth / img.width, pdf.internal.pageSize.getHeight() / img.height);
        const drawWidth = img.width * scale;
        const drawHeight = img.height * scale;
        const x = (pdfWidth - drawWidth) / 2;

        pdf.addImage(tableImage, 'PNG', x, 20, drawWidth, drawHeight);

        pdf.save(`${currentFile.name.replace('.tsv', '')}_${Date.now()}.pdf`);

        showToast('✅ TSV converted to PDF with advanced formatting!');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.remove('hidden');
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);

    resetToUploadArea();
    showToast('Advanced TSV to PDF converter ready');