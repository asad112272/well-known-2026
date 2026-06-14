
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let currentFile = null;
    let pdfDoc = null;
    let totalPages = 0;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const outputSizeDisplay = document.getElementById('outputSizeDisplay');
    const rasterizeBtn = document.getElementById('rasterizeBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const rasterizeAnotherBtn = document.getElementById('rasterizeAnotherBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const previewCanvas = document.getElementById('previewCanvas');
    const previewInfo = document.getElementById('previewInfo');
    const imageQuality = document.getElementById('imageQuality');
    const qualityVal = document.getElementById('qualityVal');
    const outputDPI = document.getElementById('outputDPI');
    const colorMode = document.getElementById('colorMode');
    const pageSize = document.getElementById('pageSize');
    const pageRange = document.getElementById('pageRange');

    imageQuality.addEventListener('input', () => {
        qualityVal.textContent = imageQuality.value;
    });

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Processing...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            totalPages = pdfDoc.numPages;
            
            pageCountDisplay.textContent = totalPages;
            
            // Show preview of first page
            await updatePreview();
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
            showToast(`✅ Loaded ${totalPages} page(s) - Ready to rasterize`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to load PDF: ' + err.message, true);
        } finally {
            showLoading(false);
        }
    }

    async function updatePreview() {
        if (!pdfDoc) return;
        
        try {
            const page = await pdfDoc.getPage(1);
            const scale = parseFloat(outputDPI.value);
            const viewport = page.getViewport({ scale: scale * 0.8 }); // Lower scale for preview
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            
            const ctx = previewCanvas.getContext('2d');
            previewCanvas.width = viewport.width;
            previewCanvas.height = viewport.height;
            
            // Apply color mode for preview
            if (colorMode.value === 'grayscale') {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = viewport.width;
                tempCanvas.height = viewport.height;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(canvas, 0, 0);
                const imageData = tempCtx.getImageData(0, 0, viewport.width, viewport.height);
                const data = imageData.data;
                for (let i = 0; i < data.length; i += 4) {
                    const gray = data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114;
                    data[i] = data[i+1] = data[i+2] = gray;
                }
                tempCtx.putImageData(imageData, 0, 0);
                ctx.drawImage(tempCanvas, 0, 0);
            } else if (colorMode.value === 'bw') {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = viewport.width;
                tempCanvas.height = viewport.height;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(canvas, 0, 0);
                const imageData = tempCtx.getImageData(0, 0, viewport.width, viewport.height);
                const data = imageData.data;
                for (let i = 0; i < data.length; i += 4) {
                    const brightness = data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114;
                    const bw = brightness > 128 ? 255 : 0;
                    data[i] = data[i+1] = data[i+2] = bw;
                }
                tempCtx.putImageData(imageData, 0, 0);
                ctx.drawImage(tempCanvas, 0, 0);
            } else {
                ctx.drawImage(canvas, 0, 0);
            }
            
            previewInfo.innerHTML = `Preview: Rasterized at ${parseFloat(outputDPI.value) * 72} DPI • ${colorMode.value} mode`;
            
        } catch (err) {
            console.warn('Preview error:', err);
        }
    }

    async function rasterizePage(pageNum, scale, quality, colorModeValue, pageSizeSetting) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale });
        
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        // Apply color mode
        if (colorModeValue === 'grayscale') {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            for (let i = 0; i < data.length; i += 4) {
                const gray = data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114;
                data[i] = data[i+1] = data[i+2] = gray;
            }
            context.putImageData(imageData, 0, 0);
        } else if (colorModeValue === 'bw') {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            for (let i = 0; i < data.length; i += 4) {
                const brightness = data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114;
                const bw = brightness > 128 ? 255 : 0;
                data[i] = data[i+1] = data[i+2] = bw;
            }
            context.putImageData(imageData, 0, 0);
        }
        
        const imgData = canvas.toDataURL('image/jpeg', quality / 100);
        
        // Determine output page dimensions
        let outWidthMM, outHeightMM;
        if (pageSizeSetting === 'auto') {
            const scaleMM = 25.4 / 96; // pixels to mm
            outWidthMM = canvas.width * scaleMM;
            outHeightMM = canvas.height * scaleMM;
        } else if (pageSizeSetting === 'a4') {
            outWidthMM = 210;
            outHeightMM = 297;
        } else {
            outWidthMM = 215.9;
            outHeightMM = 279.4;
        }
        
        return { imgData, width: outWidthMM, height: outHeightMM, originalWidth: canvas.width, originalHeight: canvas.height };
    }

    async function rasterizePDF() {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }
        
        rasterizeBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        try {
            const quality = parseInt(imageQuality.value);
            const scale = parseFloat(outputDPI.value);
            const colorModeValue = colorMode.value;
            const pageSizeSetting = pageSize.value;
            const range = pageRange.value;
            
            const pagesToProcess = range === 'all' ? totalPages : 1;
            const outputPdfSize = pagesToProcess;
            
            outputSizeDisplay.textContent = `${outputPdfSize} page(s)`;
            
            progressMsg.textContent = `Rasterizing ${pagesToProcess} page(s)...`;
            
            let pdf = null;
            let isFirstPage = true;
            
            for (let i = 1; i <= pagesToProcess; i++) {
                const percent = Math.round((i / pagesToProcess) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Rasterizing page ${i} of ${pagesToProcess}...`;
                
                const { imgData, width, height } = await rasterizePage(i, scale, quality, colorModeValue, pageSizeSetting);
                
                if (isFirstPage) {
                    pdf = new jsPDF({ 
                        unit: 'mm', 
                        format: [width, height], 
                        orientation: height > width ? 'portrait' : 'landscape' 
                    });
                    isFirstPage = false;
                } else {
                    pdf.addPage([width, height], 'p');
                }
                
                pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
            }
            
            const pdfBlob = pdf.output('blob');
            window.rasterizedPdfBlob = pdfBlob;
            const fileSizeMB = (pdfBlob.size / (1024 * 1024)).toFixed(2);
            
            resultMessage.innerHTML = `
                <strong>PDF Successfully Rasterized!</strong><br>
                📄 Original: ${totalPages} page(s)<br>
                🖼️ Rasterized: ${pagesToProcess} page(s)<br>
                📦 File size: ${fileSizeMB} MB<br>
                🔒 Content is now flattened images (no selectable text)
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ PDF rasterized with ${pagesToProcess} page(s)`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to rasterize PDF: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            rasterizeBtn.disabled = false;
        }
    }

    function downloadRasterizedPDF() {
        if (window.rasterizedPdfBlob) {
            const url = URL.createObjectURL(window.rasterizedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const newName = currentFile ? currentFile.name.replace('.pdf', '') + '_rasterized.pdf' : 'rasterized.pdf';
            a.download = newName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Rasterized PDF downloaded! Content is now images only.');
        } else {
            showToast('No rasterized PDF available. Please rasterize first.', true);
        }
    }

    function resetToUpload() {
        currentFile = null;
        pdfDoc = null;
        totalPages = 0;
        window.rasterizedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
        showToast('Ready for new PDF file');
    }

    // Event listeners
    outputDPI.addEventListener('change', () => updatePreview());
    colorMode.addEventListener('change', () => updatePreview());
    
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

    rasterizeBtn.addEventListener('click', rasterizePDF);
    downloadBtn.addEventListener('click', downloadRasterizedPDF);
    rasterizeAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('🖼️ PDF Rasterizer ready - Upload a PDF to convert it to image-based format');