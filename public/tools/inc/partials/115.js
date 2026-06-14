
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let totalPages = 0;
    let currentFile = null;
    let pageThumbnails = [];
    let sortableInstance = null;
    let rotatedPdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pageGrid = document.getElementById('pageGrid');
    const rotateBtn = document.getElementById('rotateBtn');
    const downloadResultBtn = document.getElementById('downloadResultBtn');
    const newDocumentResultBtn = document.getElementById('newDocumentResultBtn');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const progressArea = document.getElementById('progressArea');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const angleSlider = document.getElementById('angleSlider');
    const angleInput = document.getElementById('angleInput');
    const applyToSelect = document.getElementById('applyToSelect');
    const qualitySelect = document.getElementById('qualitySelect');

    // Sync slider and input
    angleSlider.addEventListener('input', () => {
        angleInput.value = angleSlider.value;
    });
    angleInput.addEventListener('input', () => {
        let val = parseInt(angleInput.value);
        if (isNaN(val)) val = 0;
        val = Math.min(360, Math.max(0, val));
        angleSlider.value = val;
        angleInput.value = val;
    });

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            let angle = parseInt(btn.dataset.angle);
            if (angle < 0) angle = 360 + angle;
            angleSlider.value = angle;
            angleInput.value = angle;
        });
    });

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Loading...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    function updateProgress(percent) {
        const circumference = 163.36;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) {
            progressCircleFill.style.strokeDashoffset = offset;
        }
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
    }

    async function generateThumbnail(page, pageNum) {
        const viewport = page.getViewport({ scale: 0.3 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        return canvas.toDataURL();
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        totalPages = pdfDoc.numPages;
        
        pageThumbnails = [];
        pageGrid.innerHTML = '';
        
        for (let i = 1; i <= totalPages; i++) {
            const page = await pdfDoc.getPage(i);
            const thumbnail = await generateThumbnail(page, i);
            pageThumbnails.push(thumbnail);
            
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${thumbnail}" class="preview-img" alt="Page ${i}">
                </div>
                <div class="page-number">Page ${i}</div>
            `;
            pageGrid.appendChild(card);
        }
        
        pageCountDisplay.textContent = totalPages;
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200
        });
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        resultSection.style.display = 'none';
        showToast(`✅ Loaded ${totalPages} page(s)`);
    }

    // Rotate a canvas image by custom angle
    function rotateCanvas(canvas, angleDegrees) {
        const radians = angleDegrees * Math.PI / 180;
        const ctx = canvas.getContext('2d');
        
        const cos = Math.abs(Math.cos(radians));
        const sin = Math.abs(Math.sin(radians));
        const newWidth = Math.floor(canvas.width * cos + canvas.height * sin);
        const newHeight = Math.floor(canvas.width * sin + canvas.height * cos);
        
        const rotatedCanvas = document.createElement('canvas');
        rotatedCanvas.width = newWidth;
        rotatedCanvas.height = newHeight;
        const rotatedCtx = rotatedCanvas.getContext('2d');
        
        rotatedCtx.fillStyle = '#ffffff';
        rotatedCtx.fillRect(0, 0, newWidth, newHeight);
        
        rotatedCtx.translate(newWidth / 2, newHeight / 2);
        rotatedCtx.rotate(radians);
        rotatedCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
        
        return rotatedCanvas;
    }

    async function rotatePDF() {
        if (!pdfDoc) {
            showToast('Please load a PDF first', true);
            return;
        }

        let angle = parseInt(angleInput.value);
        if (isNaN(angle)) angle = 0;
        angle = angle % 360;
        
        const applyTo = applyToSelect.value;
        const quality = qualitySelect.value;

        showLoading(true, 'Rotating PDF pages...');
        rotateBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Rotating PDF pages...';

        try {
            const { PDFDocument } = PDFLib;
            const newPdf = await PDFDocument.create();
            
            for (let i = 1; i <= totalPages; i++) {
                const percent = Math.round((i / totalPages) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i} of ${totalPages}...`;
                
                const page = await pdfDoc.getPage(i);
                let shouldRotate = false;
                
                if (applyTo === 'all') {
                    shouldRotate = true;
                } else if (applyTo === 'first' && i === 1) {
                    shouldRotate = true;
                } else if (applyTo === 'except-first' && i !== 1) {
                    shouldRotate = true;
                }
                
                if (shouldRotate && angle !== 0) {
                    const viewport = page.getViewport({ scale: 2 });
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    await page.render({ canvasContext: ctx, viewport }).promise;
                    
                    const rotatedCanvas = rotateCanvas(canvas, angle);
                    
                    const imageData = rotatedCanvas.toDataURL('image/jpeg', quality === 'high' ? 0.95 : quality === 'medium' ? 0.85 : 0.75);
                    const imageBytes = await fetch(imageData).then(res => res.arrayBuffer());
                    const image = await newPdf.embedJpg(imageBytes);
                    
                    const newPage = newPdf.addPage([rotatedCanvas.width, rotatedCanvas.height]);
                    newPage.drawImage(image, {
                        x: 0,
                        y: 0,
                        width: rotatedCanvas.width,
                        height: rotatedCanvas.height
                    });
                } else {
                    const arrayBuffer = await currentFile.arrayBuffer();
                    const sourcePdf = await PDFDocument.load(arrayBuffer);
                    const [copiedPage] = await newPdf.copyPages(sourcePdf, [i - 1]);
                    newPdf.addPage(copiedPage);
                }
            }
            
            const pdfBytes = await newPdf.save();
            rotatedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            let rotatedCount = 0;
            if (applyTo === 'all') rotatedCount = totalPages;
            else if (applyTo === 'first') rotatedCount = 1;
            else rotatedCount = totalPages - 1;
            
            // Hide editor and show result section
            editorPanel.style.display = 'none';
            resultSection.style.display = 'block';
            
            resultContent.innerHTML = '';
            const card = document.createElement('div');
            card.className = 'converted-card';
            card.innerHTML = `
                <div class="converted-preview">
                    <div style="margin-bottom: 15px;">
                        <i class="fas fa-undo-alt" style="font-size: 48px; color: #dc2626;"></i>
                    </div>
                    <div class="info-text">
                        <i class="fas fa-check-circle"></i> PDF rotated successfully!
                    </div>
                    <div class="info-text">
                        <i class="fas fa-copy"></i> Total pages: ${totalPages}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-undo-alt"></i> Rotation angle: ${angle}°
                    </div>
                    <div class="info-text">
                        <i class="fas fa-layer-group"></i> Rotated pages: ${rotatedCount}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-chart-line"></i> Quality: ${quality}
                    </div>
                </div>
            `;
            resultContent.appendChild(card);
            
            progressArea.classList.add('hidden');
            showToast(`✅ Rotated ${rotatedCount} page(s) by ${angle}°`);
            
        } catch (error) {
            console.error('Rotation error:', error);
            showToast('Error rotating PDF: ' + error.message, true);
            progressArea.classList.add('hidden');
        } finally {
            rotateBtn.disabled = false;
            showLoading(false);
        }
    }

    function downloadRotatedPdf() {
        if (!rotatedPdfBlob) {
            showToast('No rotated PDF available', true);
            return;
        }
        const url = URL.createObjectURL(rotatedPdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace('.pdf', '')}_rotated_${angleInput.value}deg.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('PDF downloaded successfully');
    }

    function resetTool() {
        pdfDoc = null;
        totalPages = 0;
        currentFile = null;
        pageThumbnails = [];
        rotatedPdfBlob = null;
        
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.remove('hidden');
        editorPanel.style.display = 'block';
        resultSection.style.display = 'none';
        pageGrid.innerHTML = '';
        resultContent.innerHTML = '';
        fileInput.value = '';
        angleSlider.value = 0;
        angleInput.value = 0;
        showToast('Ready for new PDF file');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
            } else {
                showToast('Please select a PDF file', true);
            }
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            const file = e.target.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    rotateBtn.addEventListener('click', rotatePDF);
    downloadResultBtn.addEventListener('click', downloadRotatedPdf);
    newDocumentResultBtn.addEventListener('click', resetTool);

    showToast('Rotate PDF by Degree tool is ready - Rotate pages by any angle');