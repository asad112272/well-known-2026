
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    let pdfDoc = null, currentFile = null, processedBlob = null;
    let pagesData = []; // { pageNum, isBlank, keep }
    let pageImages = [];

    const uploadWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectBtn = document.getElementById('selectFilesBtn');
    const processBtn = document.getElementById('processBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const newDocBtn = document.getElementById('newDocumentBtn');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessageSpan = document.getElementById('resultMessage');
    const fileNameSpan = document.getElementById('fileNameDisplay');
    const pageCountSpan = document.getElementById('pageCountDisplay');
    const blankCountSpan = document.getElementById('blankCountDisplay');
    const pageListContainer = document.getElementById('pageListContainer');
    const sensitivitySlider = document.getElementById('sensitivitySlider');
    const sensitivityValue = document.getElementById('sensitivityValue');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    function showToast(msg, isErr = false) { const toast = document.createElement('div'); toast.className = 'toast-message'; toast.innerHTML = `${isErr ? '⚠️' : '✅'} ${msg}`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 4000); }
    function showLoader(show, text = 'Processing...') { if(show) { loadingText.textContent = text; loadingOverlay.classList.add('show'); } else loadingOverlay.classList.remove('show'); }
    function updateProgress(percent, message) { const circum = 226.19; const offset = circum - (percent/100)*circum; if(progressCircleFill) progressCircleFill.style.strokeDashoffset = offset; if(progressPercent) progressPercent.textContent = `${Math.round(percent)}%`; if(progressMsg) progressMsg.textContent = message; }

    async function detectIfBlank(canvas, sensitivityPercent = 0.5) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width, height = canvas.height;
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        let nonWhitePixels = 0;
        const threshold = 250;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            if (r < threshold || g < threshold || b < threshold) nonWhitePixels++;
        }
        const totalPixels = width * height;
        const contentRatio = (nonWhitePixels / totalPixels) * 100;
        return contentRatio <= sensitivityPercent;
    }

    async function analyzePDF(file, sensitivity) {
        showLoader(true, 'Analyzing pages for blanks...');
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        const numPages = pdfDoc.numPages;
        fileNameSpan.textContent = file.name;
        pageCountSpan.textContent = numPages;
        pagesData = [];
        pageImages = [];
        for (let i = 1; i <= numPages; i++) {
            updateProgress((i/numPages)*100, `Scanning page ${i}/${numPages}`);
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.8 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const isBlank = await detectIfBlank(canvas, sensitivity);
            pagesData.push({ pageNum: i, isBlank, keep: !isBlank });
            pageImages.push(canvas);
            updateProgress((i/numPages)*100, `Analyzed page ${i}`);
        }
        const blankTotal = pagesData.filter(p => p.isBlank).length;
        blankCountSpan.textContent = blankTotal;
        renderPageList();
        showLoader(false);
        showToast(`Analysis complete: ${blankTotal} blank page(s) detected.`);
    }

    function renderPageList() {
        pageListContainer.innerHTML = '';
        pagesData.forEach((p, idx) => {
            const div = document.createElement('div');
            div.className = 'page-check-item';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = p.keep;
            checkbox.addEventListener('change', (e) => { pagesData[idx].keep = e.target.checked; updateStatsDisplay(); });
            const pageNumSpan = document.createElement('span');
            pageNumSpan.className = 'page-number';
            pageNumSpan.innerText = `Page ${p.pageNum}`;
            const statusSpan = document.createElement('span');
            statusSpan.className = `page-status ${p.keep ? 'keep' : 'remove'}`;
            statusSpan.innerText = p.keep ? '✓ Keep' : '✖ Remove';
            const badgeSpan = document.createElement('span');
            badgeSpan.style.fontSize = '0.7rem';
            badgeSpan.style.marginLeft = 'auto';
            if(p.isBlank) badgeSpan.innerHTML = '<i class="fas fa-ban" style="color:#dc2626"></i> blank detected';
            else badgeSpan.innerHTML = '<i class="fas fa-check-circle" style="color:#10b981"></i> content';
            div.appendChild(checkbox);
            div.appendChild(pageNumSpan);
            div.appendChild(statusSpan);
            div.appendChild(badgeSpan);
            pageListContainer.appendChild(div);
            
            checkbox.addEventListener('change', () => {
                const newStatus = checkbox.checked;
                pagesData[idx].keep = newStatus;
                const statusSpanDiv = div.querySelector('.page-status');
                if(statusSpanDiv) statusSpanDiv.innerText = newStatus ? '✓ Keep' : '✖ Remove';
                statusSpanDiv.className = `page-status ${newStatus ? 'keep' : 'remove'}`;
                updateStatsDisplay();
            });
        });
        updateStatsDisplay();
    }

    function updateStatsDisplay() {
        const keepCount = pagesData.filter(p => p.keep).length;
        const removedTotal = pagesData.length - keepCount;
        blankCountSpan.textContent = pagesData.filter(p => p.isBlank).length;
        const infoSpan = document.getElementById('blankCountDisplay');
        if(infoSpan) infoSpan.textContent = pagesData.filter(p => p.isBlank).length;
    }

    async function generateCleanPDF() {
        const pagesToKeep = pagesData.filter(p => p.keep).map(p => p.pageNum);
        if(pagesToKeep.length === 0) { showToast('No pages selected to keep. Please select at least one page.', true); return; }
        processBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0, 'Building clean PDF...');
        try {
            const { jsPDF } = window.jspdf;
            const firstPage = await pdfDoc.getPage(pagesToKeep[0]);
            const viewport = firstPage.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await firstPage.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const imgWidth = 190;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: imgHeight > imgWidth ? 'portrait' : 'landscape' });
            
            for(let idx = 0; idx < pagesToKeep.length; idx++) {
                if(idx > 0) pdf.addPage();
                const pageNum = pagesToKeep[idx];
                const page = await pdfDoc.getPage(pageNum);
                const vp = page.getViewport({ scale: 1.5 });
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = vp.width;
                tempCanvas.height = vp.height;
                await page.render({ canvasContext: tempCanvas.getContext('2d'), viewport: vp }).promise;
                const imgData = tempCanvas.toDataURL('image/jpeg', 0.92);
                const imgObj = new Image();
                imgObj.src = imgData;
                await new Promise(resolve => { imgObj.onload = resolve; });
                const widthMm = imgWidth;
                const heightMm = (imgObj.height * widthMm) / imgObj.width;
                const x = (210 - widthMm) / 2;
                const y = (297 - heightMm) / 2;
                pdf.addImage(imgData, 'JPEG', x, y, widthMm, heightMm);
                updateProgress((idx+1)/pagesToKeep.length * 100, `Adding page ${idx+1}/${pagesToKeep.length}`);
            }
            processedBlob = pdf.output('blob');
            progressArea.classList.add('hidden');
            resultSection.classList.add('show');
            const removedCount = pagesData.length - pagesToKeep.length;
            resultMessageSpan.innerHTML = `<i class="fas fa-check-circle"></i> <strong>PDF cleaned successfully</strong><br>Original: ${pagesData.length} pages | After: ${pagesToKeep.length} pages<br><span style="font-size:0.8rem;">Removed ${removedCount} blank/unwanted page(s).</span>`;
            showToast(`Clean PDF ready: ${pagesToKeep.length} pages kept`);
        } catch(err) { console.error(err); showToast('Error generating PDF: '+err.message, true); progressArea.classList.add('hidden'); } finally { processBtn.disabled = false; }
    }

    function resetToUpload() { pdfDoc = null; currentFile = null; processedBlob = null; pagesData = []; uploadWrapper.classList.remove('hidden'); editorPanel.classList.add('hidden'); resultSection.classList.remove('show'); progressArea.classList.add('hidden'); fileInput.value = ''; showToast('Ready to remove blank pages from another PDF'); }
    function downloadCleanPDF() { if(processedBlob) { const url = URL.createObjectURL(processedBlob); const a = document.createElement('a'); a.href = url; a.download = `${currentFile.name.replace('.pdf', '')}_cleaned.pdf`; a.click(); URL.revokeObjectURL(url); showToast('Downloaded cleaned PDF'); } else showToast('No processed PDF', true); }

    sensitivitySlider.addEventListener('input', (e) => { const val = parseFloat(e.target.value); sensitivityValue.innerText = val.toFixed(2)+'%'; });
    document.getElementById('selectAllBlanksBtn').addEventListener('click', () => { if(pagesData.length) { pagesData.forEach(p => { if(p.isBlank) p.keep = false; }); renderPageList(); showToast('All blank pages marked for removal'); } });
    document.getElementById('deselectAllBtn').addEventListener('click', () => { if(pagesData.length) { pagesData.forEach(p => p.keep = false); renderPageList(); } });
    document.getElementById('invertSelectionBtn').addEventListener('click', () => { if(pagesData.length) { pagesData.forEach(p => p.keep = !p.keep); renderPageList(); } });
    
    async function onFileSelected(file) { if(!file || !file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a valid PDF', true); return; } currentFile = file; const sens = parseFloat(sensitivitySlider.value); await analyzePDF(file, sens); uploadWrapper.classList.add('hidden'); editorPanel.classList.remove('hidden'); }
    selectBtn.addEventListener('click', () => fileInput.click()); fileInput.addEventListener('change', e => { if(e.target.files.length) onFileSelected(e.target.files[0]); });
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if(e.dataTransfer.files.length && e.dataTransfer.files[0].name.toLowerCase().endsWith('.pdf')) onFileSelected(e.dataTransfer.files[0]); else showToast('Drop a PDF file', true); });
    processBtn.addEventListener('click', generateCleanPDF);
    downloadBtn.addEventListener('click', downloadCleanPDF);
    newDocBtn.addEventListener('click', resetToUpload);
    showToast('PDF Blank Page Remover ready — upload a document');