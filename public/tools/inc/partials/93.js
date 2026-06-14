
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentSheet = 1;
    let totalSheets = 1;
    let rows = 1;
    let cols = 1;
    let pagesPerSheet = 1;
    let totalPages = 0;
    let generatedPDF = null;

    const elements = {
        uploadArea: document.getElementById('uploadArea'),
        pdfFile: document.getElementById('pdfFile'),
        fileInfo: document.getElementById('fileInfo'),
        fileName: document.getElementById('fileName'),
        fileSize: document.getElementById('fileSize'),
        pageCount: document.getElementById('pageCount'),
        fileStatus: document.getElementById('fileStatus'),
        previewBtn: document.getElementById('previewBtn'),
        generateBtn: document.getElementById('generateBtn'),
        downloadBtn: document.getElementById('downloadBtn'),
        prevPage: document.getElementById('prevPage'),
        nextPage: document.getElementById('nextPage'),
        currentSheet: document.getElementById('currentSheet'),
        totalSheets: document.getElementById('totalSheets'),
        layoutInfo: document.getElementById('layoutInfo'),
        pagesInfo: document.getElementById('pagesInfo'),
        sheetsInfo: document.getElementById('sheetsInfo'),
        canvasContainer: document.getElementById('canvasContainer'),
        emptyState: document.getElementById('emptyState'),
        statusMessage: document.getElementById('statusMessage'),
        paperSaving: document.getElementById('paperSaving'),
        savingPercentage: document.getElementById('savingPercentage'),
        pageOrder: document.getElementById('pageOrder'),
        pageSize: document.getElementById('pageSize'),
        pageOrientation: document.getElementById('pageOrientation'),
        pageMargin: document.getElementById('pageMargin'),
        pageSpacing: document.getElementById('pageSpacing'),
        pageScale: document.getElementById('pageScale'),
        scaleValue: document.getElementById('scaleValue'),
        addBorders: document.getElementById('addBorders'),
        addPageNumbers: document.getElementById('addPageNumbers'),
        customRows: document.getElementById('customRows'),
        customCols: document.getElementById('customCols'),
        applyCustomBtn: document.getElementById('applyCustomBtn')
    };

    function showStatus(message, type) {
        elements.statusMessage.textContent = message;
        elements.statusMessage.className = `status-message ${type} show`;
        setTimeout(() => {
            if (elements.statusMessage.className.includes(type)) {
                elements.statusMessage.classList.remove('show');
            }
        }, 3000);
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    async function handleFileSelect(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showStatus('Please select a valid PDF file', 'error');
            return;
        }
        if (file.size > 25 * 1024 * 1024) {
            showStatus('File size must be less than 25MB', 'error');
            return;
        }

        elements.fileName.textContent = file.name.length > 30 ? file.name.substring(0, 27) + '...' : file.name;
        elements.fileSize.textContent = formatFileSize(file.size);
        elements.fileInfo.classList.add('show');
        elements.fileStatus.textContent = 'Loading...';

        try {
            const arrayBuffer = await file.arrayBuffer();
            pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            totalPages = pdfDoc.numPages;
            elements.pageCount.textContent = totalPages;
            elements.fileStatus.textContent = 'Loaded';
            elements.previewBtn.disabled = false;
            elements.generateBtn.disabled = false;
            elements.downloadBtn.disabled = true;
            calculateSheets();
            showStatus(`PDF loaded: ${totalPages} page(s)`, 'success');
        } catch (error) {
            showStatus('Error loading PDF: ' + error.message, 'error');
            elements.fileStatus.textContent = 'Error';
        }
    }

    function calculateSheets() {
        pagesPerSheet = rows * cols;
        totalSheets = Math.ceil(totalPages / pagesPerSheet);
        elements.sheetsInfo.textContent = `${totalSheets} sheets`;
        elements.pagesInfo.textContent = `${totalPages} pages`;
        elements.layoutInfo.textContent = `${rows}×${cols} (${pagesPerSheet} page/sheet)`;
        elements.totalSheets.textContent = totalSheets;
        
        if (pagesPerSheet > 1) {
            const saving = Math.round((1 - totalSheets / totalPages) * 100);
            elements.savingPercentage.textContent = `${saving}%`;
            elements.paperSaving.style.display = 'flex';
        } else {
            elements.paperSaving.style.display = 'none';
        }
    }

    function updatePageControls() {
        elements.prevPage.disabled = currentSheet <= 1;
        elements.nextPage.disabled = currentSheet >= totalSheets;
        elements.currentSheet.textContent = currentSheet;
    }

    elements.uploadArea.addEventListener('click', () => elements.pdfFile.click());
    elements.pdfFile.addEventListener('change', (e) => {
        if (e.target.files[0]) handleFileSelect(e.target.files[0]);
    });

    document.querySelectorAll('.layout-option').forEach(opt => {
        opt.addEventListener('click', function() {
            document.querySelectorAll('.layout-option').forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            rows = parseInt(this.dataset.rows);
            cols = parseInt(this.dataset.cols);
            pagesPerSheet = rows * cols;
            calculateSheets();
            if (pdfDoc) previewLayout();
        });
    });

    elements.applyCustomBtn.addEventListener('click', () => {
        rows = parseInt(elements.customRows.value) || 2;
        cols = parseInt(elements.customCols.value) || 2;
        rows = Math.min(8, Math.max(1, rows));
        cols = Math.min(8, Math.max(1, cols));
        elements.customRows.value = rows;
        elements.customCols.value = cols;
        pagesPerSheet = rows * cols;
        document.querySelectorAll('.layout-option').forEach(o => o.classList.remove('active'));
        calculateSheets();
        if (pdfDoc) previewLayout();
    });

    elements.pageScale.addEventListener('input', () => {
        elements.scaleValue.textContent = elements.pageScale.value + '%';
        if (pdfDoc) previewLayout();
    });

    elements.pageOrder.addEventListener('change', () => { if (pdfDoc) previewLayout(); });
    elements.pageSize.addEventListener('change', () => { if (pdfDoc) previewLayout(); });
    elements.pageOrientation.addEventListener('change', () => { if (pdfDoc) previewLayout(); });
    elements.pageMargin.addEventListener('input', () => { if (pdfDoc) previewLayout(); });
    elements.pageSpacing.addEventListener('input', () => { if (pdfDoc) previewLayout(); });
    elements.addBorders.addEventListener('change', () => { if (pdfDoc) previewLayout(); });
    elements.addPageNumbers.addEventListener('change', () => { if (pdfDoc) previewLayout(); });

    async function previewLayout() {
        if (!pdfDoc) return;
        showStatus('Generating preview...', 'info');
        currentSheet = 1;
        const sheetsToShow = Math.min(totalSheets, 3);
        
        elements.canvasContainer.innerHTML = '';
        
        const pageSize = elements.pageSize.value;
        const orientation = elements.pageOrientation.value;
        const margin = parseInt(elements.pageMargin.value);
        const spacing = parseInt(elements.pageSpacing.value);
        const scale = parseInt(elements.pageScale.value) / 100;
        const addBorders = elements.addBorders.checked;
        const addPageNumbers = elements.addPageNumbers.checked;
        const pageOrder = elements.pageOrder.value;
        
        const sizes = { 'a4': [210, 297], 'letter': [215.9, 279.4], 'legal': [215.9, 355.6] };
        let [sheetWidth, sheetHeight] = sizes[pageSize];
        if (orientation === 'landscape') [sheetWidth, sheetHeight] = [sheetHeight, sheetWidth];
        
        const mmToPx = 3.78;
        const sheetWidthPx = sheetWidth * mmToPx;
        const sheetHeightPx = sheetHeight * mmToPx;
        const availableWidth = sheetWidthPx - (2 * margin * mmToPx);
        const availableHeight = sheetHeightPx - (2 * margin * mmToPx);
        const pageWidth = (availableWidth - ((cols - 1) * spacing * mmToPx)) / cols;
        const pageHeight = (availableHeight - ((rows - 1) * spacing * mmToPx)) / rows;
        
        for (let sheet = 1; sheet <= sheetsToShow; sheet++) {
            const sheetContainer = document.createElement('div');
            sheetContainer.className = 'preview-page';
            sheetContainer.id = `sheet-${sheet}`;
            sheetContainer.style.width = `${sheetWidthPx}px`;
            sheetContainer.style.height = `${sheetHeightPx}px`;
            sheetContainer.style.position = 'relative';
            
            const label = document.createElement('div');
            label.className = 'preview-label';
            label.textContent = `Sheet ${sheet}`;
            sheetContainer.appendChild(label);
            
            const canvas = document.createElement('canvas');
            canvas.className = 'preview-canvas';
            canvas.width = sheetWidthPx;
            canvas.height = sheetHeightPx;
            sheetContainer.appendChild(canvas);
            elements.canvasContainer.appendChild(sheetContainer);
            
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, sheetWidthPx, sheetHeightPx);
            
            const startPage = (sheet - 1) * pagesPerSheet;
            const endPage = Math.min(startPage + pagesPerSheet, totalPages);
            
            let pageIndices = [];
            for (let i = startPage; i < endPage; i++) pageIndices.push(i);
            if (pageOrder === 'reverse') pageIndices.reverse();
            
            for (let i = 0; i < pageIndices.length; i++) {
                const pageIdx = pageIndices[i];
                const row = Math.floor(i / cols);
                const col = i % cols;
                const pageX = margin * mmToPx + col * (pageWidth + spacing * mmToPx);
                const pageY = margin * mmToPx + row * (pageHeight + spacing * mmToPx);
                
                if (addBorders) {
                    ctx.strokeStyle = '#ccc';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(pageX - 1, pageY - 1, pageWidth + 2, pageHeight + 2);
                }
                
                try {
                    const page = await pdfDoc.getPage(pageIdx + 1);
                    const viewport = page.getViewport({ scale: scale * 1.5 });
                    const scaleX = pageWidth / viewport.width;
                    const scaleY = pageHeight / viewport.height;
                    const finalScale = Math.min(scaleX, scaleY);
                    const scaledW = viewport.width * finalScale;
                    const scaledH = viewport.height * finalScale;
                    const centeredX = pageX + (pageWidth - scaledW) / 2;
                    const centeredY = pageY + (pageHeight - scaledH) / 2;
                    
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = scaledW;
                    tempCanvas.height = scaledH;
                    await page.render({ canvasContext: tempCanvas.getContext('2d'), viewport: page.getViewport({ scale: finalScale }) }).promise;
                    ctx.drawImage(tempCanvas, centeredX, centeredY, scaledW, scaledH);
                    
                    if (addPageNumbers) {
                        ctx.fillStyle = '#666';
                        ctx.font = '10px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText(`Page ${pageIdx + 1}`, pageX + pageWidth / 2, pageY + pageHeight + 12);
                    }
                } catch (e) {
                    ctx.fillStyle = '#f0f0f0';
                    ctx.fillRect(pageX, pageY, pageWidth, pageHeight);
                    ctx.fillStyle = '#999';
                    ctx.font = '12px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText(`Page ${pageIdx + 1}`, pageX + pageWidth / 2, pageY + pageHeight / 2);
                }
            }
        }
        
        elements.emptyState.style.display = 'none';
        updatePageControls();
        showStatus('Preview ready', 'success');
    }

    elements.previewBtn.addEventListener('click', previewLayout);

    elements.generateBtn.addEventListener('click', async () => {
        if (!pdfDoc) return;
        showStatus('Generating high-quality PDF...', 'info');
        elements.generateBtn.disabled = true;
        elements.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
        
        try {
            const { jsPDF } = window.jspdf;
            const pageSize = elements.pageSize.value;
            const orientation = elements.pageOrientation.value;
            const margin = parseInt(elements.pageMargin.value);
            const spacing = parseInt(elements.pageSpacing.value);
            const scale = parseInt(elements.pageScale.value) / 100;
            const addBorders = elements.addBorders.checked;
            const addPageNumbers = elements.addPageNumbers.checked;
            const pageOrder = elements.pageOrder.value;
            
            const sizes = { 'a4': [210, 297], 'letter': [215.9, 279.4], 'legal': [215.9, 355.6] };
            let [sheetWidth, sheetHeight] = sizes[pageSize];
            if (orientation === 'landscape') [sheetWidth, sheetHeight] = [sheetHeight, sheetWidth];
            
            const doc = new jsPDF({ orientation: orientation === 'landscape' ? 'l' : 'p', unit: 'mm', format: pageSize });
            
            for (let sheet = 1; sheet <= totalSheets; sheet++) {
                if (sheet > 1) doc.addPage();
                
                const startPage = (sheet - 1) * pagesPerSheet;
                const endPage = Math.min(startPage + pagesPerSheet, totalPages);
                let pageIndices = [];
                for (let i = startPage; i < endPage; i++) pageIndices.push(i);
                if (pageOrder === 'reverse') pageIndices.reverse();
                
                const pageWidth = (sheetWidth - 2 * margin - (cols - 1) * spacing) / cols;
                const pageHeight = (sheetHeight - 2 * margin - (rows - 1) * spacing) / rows;
                
                for (let i = 0; i < pageIndices.length; i++) {
                    const pageIdx = pageIndices[i];
                    const row = Math.floor(i / cols);
                    const col = i % cols;
                    const x = margin + col * (pageWidth + spacing);
                    const y = margin + row * (pageHeight + spacing);
                    
                    try {
                        const page = await pdfDoc.getPage(pageIdx + 1);
                        const viewport = page.getViewport({ scale: 1 });
                        const scaleX = pageWidth / (viewport.width * 0.264583);
                        const scaleY = pageHeight / (viewport.height * 0.264583);
                        const finalScale = Math.min(scaleX, scaleY);
                        const scaledW = viewport.width * 0.264583 * finalScale;
                        const scaledH = viewport.height * 0.264583 * finalScale;
                        const centeredX = x + (pageWidth - scaledW) / 2;
                        const centeredY = y + (pageHeight - scaledH) / 2;
                        
                        const canvas = document.createElement('canvas');
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                        const imgData = canvas.toDataURL('image/jpeg', 0.95);
                        doc.addImage(imgData, 'JPEG', centeredX, centeredY, scaledW, scaledH, undefined, 'FAST');
                        
                        if (addBorders) {
                            doc.setDrawColor(200, 200, 200);
                            doc.setLineWidth(0.3);
                            doc.rect(x, y, pageWidth, pageHeight);
                        }
                        if (addPageNumbers) {
                            doc.setFontSize(8);
                            doc.setTextColor(100, 100, 100);
                            doc.text(`Page ${pageIdx + 1}`, x + pageWidth / 2, y + pageHeight + 3, { align: 'center' });
                        }
                    } catch (e) {
                        doc.setFillColor(240, 240, 240);
                        doc.rect(x, y, pageWidth, pageHeight, 'F');
                        doc.setFontSize(10);
                        doc.setTextColor(150, 150, 150);
                        doc.text(`Page ${pageIdx + 1}`, x + pageWidth / 2, y + pageHeight / 2, { align: 'center' });
                    }
                }
            }
            
            generatedPDF = doc.output('blob');
            elements.downloadBtn.disabled = false;
            showStatus('PDF generated successfully!', 'success');
        } catch (error) {
            showStatus('Error: ' + error.message, 'error');
        } finally {
            elements.generateBtn.disabled = false;
            elements.generateBtn.innerHTML = '<i class="fas fa-cogs"></i> Generate PDF';
        }
    });

    elements.downloadBtn.addEventListener('click', () => {
        if (generatedPDF) {
            const fileName = document.getElementById('fileName').textContent.replace('.pdf', '') || 'document';
            saveAs(generatedPDF, `${fileName}_${rows}x${cols}_per_sheet.pdf`);
            showStatus('PDF downloaded!', 'success');
        }
    });

    elements.prevPage.addEventListener('click', () => { if (currentSheet > 1) { currentSheet--; updatePageControls(); document.getElementById(`sheet-${currentSheet}`)?.scrollIntoView({ behavior: 'smooth' }); } });
    elements.nextPage.addEventListener('click', () => { if (currentSheet < totalSheets) { currentSheet++; updatePageControls(); document.getElementById(`sheet-${currentSheet}`)?.scrollIntoView({ behavior: 'smooth' }); } });