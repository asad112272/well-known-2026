
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let currentFile = null;
    let grayscalePdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pageGrid = document.getElementById('pageGrid');
    const previewGrid = document.getElementById('previewGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const qualitySelect = document.getElementById('qualitySelect');
    const scaleSelect = document.getElementById('scaleSelect');
    const orientationSelect = document.getElementById('orientationSelect');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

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

    function applyGrayscaleToCanvas(canvas) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
            data[i] = gray;
            data[i+1] = gray;
            data[i+2] = gray;
        }
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pagesData = [];
        pageGrid.innerHTML = '';

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);

            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.8 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const url = canvas.toDataURL('image/png');

            pagesData.push({ pageNum: i, url: url });

            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${url}" class="preview-img" alt="Page ${i}">
                </div>
                <div class="page-number">Page ${i}</div>
            `;
            pageGrid.appendChild(card);
        }

        pageCountDisplay.textContent = pdfDoc.numPages;
        showLoading(false);
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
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
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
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
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', async () => {
        if (!pagesData.length) {
            showToast('No pages to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Converting to grayscale PDF...';

        const quality = parseFloat(qualitySelect.value);
        const scale = parseFloat(scaleSelect.value);
        const orientation = orientationSelect.value;

        try {
            const { jsPDF } = window.jspdf;
            const arrayBuffer = await currentFile.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const highResDoc = await loadingTask.promise;
            
            let finalPdf = null;
            let pageDimensions = null;

            for (let i = 0; i < pagesData.length; i++) {
                const percent = Math.round(((i + 1) / pagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i + 1} of ${pagesData.length}...`;

                const page = await highResDoc.getPage(pagesData[i].pageNum);
                let viewport = page.getViewport({ scale: scale });
                
                if (orientation === 'portrait' && viewport.width > viewport.height) {
                    viewport = page.getViewport({ scale: scale, rotation: 90 });
                } else if (orientation === 'landscape' && viewport.width < viewport.height) {
                    viewport = page.getViewport({ scale: scale, rotation: 90 });
                }
                
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');
                
                await page.render({ canvasContext: context, viewport }).promise;
                applyGrayscaleToCanvas(canvas);
                
                const imgData = canvas.toDataURL('image/jpeg', quality);
                
                const pdfWidth = viewport.width / 2.834;
                const pdfHeight = viewport.height / 2.834;
                
                if (i === 0) {
                    finalPdf = new jsPDF({
                        unit: 'mm',
                        format: [pdfWidth, pdfHeight],
                        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait'
                    });
                    finalPdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                } else {
                    finalPdf.addPage([pdfWidth, pdfHeight], pdfWidth > pdfHeight ? 'landscape' : 'portrait');
                    finalPdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                }
            }
            
            grayscalePdfBlob = finalPdf.output('blob');
            
            // Generate previews
            previewGrid.innerHTML = '';
            const tempDoc = await pdfjsLib.getDocument({ data: await grayscalePdfBlob.arrayBuffer() }).promise;
            
            for (let i = 1; i <= Math.min(tempDoc.numPages, 6); i++) {
                const page = await tempDoc.getPage(i);
                const viewport = page.getViewport({ scale: 0.6 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <img src="${canvas.toDataURL()}" class="converted-img" alt="Page ${i}">
                    </div>
                    <div style="padding: 10px; text-align: center;">
                        <div style="font-size: 0.75rem; color: #334155;">Grayscale Page ${i}</div>
                    </div>
                `;
                previewGrid.appendChild(card);
            }
            
            if (tempDoc.numPages > 6) {
                const moreCard = document.createElement('div');
                moreCard.className = 'converted-card';
                moreCard.innerHTML = `
                    <div class="converted-preview" style="display: flex; align-items: center; justify-content: center; flex-direction: column;">
                        <i class="fas fa-ellipsis-h" style="font-size: 40px; color: #dc2626;"></i>
                        <div style="margin-top: 10px; font-size: 0.75rem;">+ ${tempDoc.numPages - 6} more pages</div>
                    </div>
                `;
                previewGrid.appendChild(moreCard);
            }
            
            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            document.querySelector('.editor-layout').classList.add('hidden');
            showToast(`✅ Successfully converted ${pagesData.length} page(s) to grayscale PDF`);

        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadPdfBtn.addEventListener('click', () => {
        if (!grayscalePdfBlob) {
            showToast('No converted PDF available', true);
            return;
        }
        const url = URL.createObjectURL(grayscalePdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `grayscale_${currentFile?.name || 'document'}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Grayscale PDF downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        currentFile = null;
        grayscalePdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        pageGrid.innerHTML = '';
        previewGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        showToast('Ready for new PDF file');
    });

    showToast('PDF to Grayscale PDF converter is ready');