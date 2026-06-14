
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let state = {
        pdfDoc: null,
        pages: [],
        dimensions: [],
        currentFile: null
    };

    const elements = {
        uploadSection: document.getElementById('uploadSection'),
        configSection: document.getElementById('configSection'),
        previewSection: document.getElementById('previewSection'),
        actionSection: document.getElementById('actionSection'),
        dropArea: document.getElementById('dropArea'),
        pdfInput: document.getElementById('pdfInput'),
        browseBtn: document.getElementById('browseBtn'),
        layoutMode: document.getElementById('layoutMode'),
        gridConfig: document.getElementById('gridConfig'),
        gridColumns: document.getElementById('gridColumns'),
        columnsValue: document.getElementById('columnsValue'),
        pageScale: document.getElementById('pageScale'),
        scaleValue: document.getElementById('scaleValue'),
        spacing: document.getElementById('spacing'),
        spacingValue: document.getElementById('spacingValue'),
        autoFit: document.getElementById('autoFit'),
        previewBtn: document.getElementById('previewBtn'),
        convertBtn: document.getElementById('convertBtn'),
        downloadBtn: document.getElementById('downloadBtn'),
        restartBtn: document.getElementById('restartBtn'),
        previewContainer: document.getElementById('previewContainer'),
        previewPlaceholder: document.getElementById('previewPlaceholder'),
        previewArea: document.getElementById('previewArea'),
        totalPagesSpan: document.getElementById('totalPages'),
        outputSizeSpan: document.getElementById('outputSize'),
        progressContainer: document.getElementById('progressContainer'),
        progressFill: document.getElementById('progressFill'),
        progressText: document.getElementById('progressText'),
        pageProgress: document.getElementById('pageProgress'),
        downloadSection: document.getElementById('downloadSection'),
        convertedPagesSpan: document.getElementById('convertedPages'),
        toastContainer: document.getElementById('toastContainer')
    };

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
        elements.toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    function mmToPoints(mm) { return mm * 2.83465; }
    function pointsToMM(points) { return points / 2.83465; }

    async function loadPDF(file) {
        try {
            elements.dropArea.innerHTML = `<div class="upload-content"><i class="fas fa-spinner fa-spin upload-icon"></i><h3>Loading PDF...</h3></div>`;
            
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            state.pdfDoc = await loadingTask.promise;
            state.currentFile = file;
            state.pages = [];
            state.dimensions = [];
            
            for (let i = 1; i <= state.pdfDoc.numPages; i++) {
                const page = await state.pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 1 });
                state.dimensions.push({ width: viewport.width, height: viewport.height });
                state.pages.push(i);
            }
            
            elements.totalPagesSpan.textContent = state.pdfDoc.numPages;
            showToast(`Loaded ${state.pdfDoc.numPages} pages`, 'success');
            
            elements.uploadSection.classList.add('hidden');
            elements.configSection.classList.remove('hidden');
            elements.previewSection.classList.remove('hidden');
            elements.actionSection.classList.remove('hidden');
            
            await generatePreview();
        } catch (error) {
            showToast('Error loading PDF: ' + error.message, 'error');
            resetUploadArea();
        }
    }

    function calculateLayout() {
        const layoutMode = elements.layoutMode.value;
        const scale = parseInt(elements.pageScale.value) / 100;
        const spacing = mmToPoints(parseInt(elements.spacing.value));
        const autoFit = elements.autoFit.checked;
        
        let outputWidth, outputHeight;
        const pages = [];
        
        if (layoutMode === 'vertical') {
            let totalHeight = 0;
            let maxWidth = 0;
            for (let i = 0; i < state.dimensions.length; i++) {
                const w = state.dimensions[i].width * scale;
                const h = state.dimensions[i].height * scale;
                maxWidth = Math.max(maxWidth, w);
                totalHeight += h;
            }
            outputWidth = maxWidth + (spacing * 2);
            outputHeight = totalHeight + (spacing * (state.dimensions.length + 1));
            
            let y = spacing;
            for (let i = 0; i < state.dimensions.length; i++) {
                const w = state.dimensions[i].width * scale;
                const h = state.dimensions[i].height * scale;
                const x = (outputWidth - w) / 2;
                pages.push({ pageNumber: i + 1, x, y, width: w, height: h });
                y += h + spacing;
            }
        } 
        else if (layoutMode === 'horizontal') {
            let totalWidth = 0;
            let maxHeight = 0;
            for (let i = 0; i < state.dimensions.length; i++) {
                const w = state.dimensions[i].width * scale;
                const h = state.dimensions[i].height * scale;
                totalWidth += w;
                maxHeight = Math.max(maxHeight, h);
            }
            outputWidth = totalWidth + (spacing * (state.dimensions.length + 1));
            outputHeight = maxHeight + (spacing * 2);
            
            let x = spacing;
            for (let i = 0; i < state.dimensions.length; i++) {
                const w = state.dimensions[i].width * scale;
                const h = state.dimensions[i].height * scale;
                const y = (outputHeight - h) / 2;
                pages.push({ pageNumber: i + 1, x, y, width: w, height: h });
                x += w + spacing;
            }
        }
        else if (layoutMode === 'grid') {
            const columns = parseInt(elements.gridColumns.value);
            const rows = Math.ceil(state.dimensions.length / columns);
            let maxCellW = 0, maxCellH = 0;
            for (let i = 0; i < state.dimensions.length; i++) {
                maxCellW = Math.max(maxCellW, state.dimensions[i].width * scale);
                maxCellH = Math.max(maxCellH, state.dimensions[i].height * scale);
            }
            outputWidth = (columns * maxCellW) + (spacing * (columns + 1));
            outputHeight = (rows * maxCellH) + (spacing * (rows + 1));
            
            for (let i = 0; i < state.dimensions.length; i++) {
                const row = Math.floor(i / columns);
                const col = i % columns;
                const w = state.dimensions[i].width * scale;
                const h = state.dimensions[i].height * scale;
                const x = spacing + col * maxCellW + (maxCellW - w) / 2;
                const y = spacing + row * maxCellH + (maxCellH - h) / 2;
                pages.push({ pageNumber: i + 1, x, y, width: w, height: h });
            }
        }
        
        if (!autoFit) {
            outputWidth = mmToPoints(297);
            outputHeight = mmToPoints(420);
            for (let i = 0; i < pages.length; i++) {
                pages[i].x = (outputWidth - pages[i].width) / 2;
                pages[i].y = (outputHeight - pages[i].height) / 2;
            }
        }
        
        return { outputWidth, outputHeight, pages, scale, spacing };
    }

    async function generatePreview() {
        if (!state.pdfDoc) return;
        
        const layout = calculateLayout();
        const previewScale = 0.15;
        
        elements.previewPlaceholder.style.display = 'none';
        elements.previewArea.style.display = 'block';
        elements.previewArea.innerHTML = '';
        
        const container = document.createElement('div');
        container.style.position = 'relative';
        container.style.width = layout.outputWidth * previewScale + 'px';
        container.style.height = layout.outputHeight * previewScale + 'px';
        container.style.background = document.querySelector('input[name="background"]:checked').value === 'white' ? '#fff' : 'transparent';
        container.style.border = '1px solid #ccc';
        
        for (let i = 0; i < layout.pages.length; i++) {
            const p = layout.pages[i];
            const div = document.createElement('div');
            div.style.position = 'absolute';
            div.style.left = p.x * previewScale + 'px';
            div.style.top = p.y * previewScale + 'px';
            div.style.width = p.width * previewScale + 'px';
            div.style.height = p.height * previewScale + 'px';
            div.style.border = '2px solid #dc2626';
            div.style.background = 'rgba(220,38,38,0.1)';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.justifyContent = 'center';
            div.style.fontSize = '10px';
            div.style.fontWeight = 'bold';
            div.style.color = '#dc2626';
            div.textContent = `Pg ${p.pageNumber}`;
            container.appendChild(div);
        }
        
        elements.previewArea.appendChild(container);
        elements.outputSizeSpan.textContent = `${Math.round(pointsToMM(layout.outputWidth))} × ${Math.round(pointsToMM(layout.outputHeight))} mm`;
    }

    async function convertToOnePage() {
        if (!state.pdfDoc) return;
        
        elements.convertBtn.disabled = true;
        elements.convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
        elements.progressContainer.classList.remove('hidden');
        
        try {
            const layout = calculateLayout();
            const background = document.querySelector('input[name="background"]:checked').value;
            const quality = 0.9;
            
            const { PDFDocument, rgb } = PDFLib;
            const pdfDoc = await PDFDocument.create();
            const page = pdfDoc.addPage([layout.outputWidth, layout.outputHeight]);
            
            if (background === 'white') {
                page.drawRectangle({ x: 0, y: 0, width: layout.outputWidth, height: layout.outputHeight, color: rgb(1, 1, 1) });
            }
            
            for (let i = 0; i < layout.pages.length; i++) {
                const p = layout.pages[i];
                const progress = ((i + 1) / layout.pages.length) * 100;
                elements.progressFill.style.width = `${progress}%`;
                elements.progressText.textContent = `${Math.round(progress)}%`;
                elements.pageProgress.textContent = `Page ${i + 1} of ${layout.pages.length}`;
                
                const pdfPage = await state.pdfDoc.getPage(p.pageNumber);
                const viewport = pdfPage.getViewport({ scale: 2.0 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const ctx = canvas.getContext('2d');
                await pdfPage.render({ canvasContext: ctx, viewport }).promise;
                
                const imgData = canvas.toDataURL('image/jpeg', quality);
                const base64 = imgData.split(',')[1];
                const jpegImage = await pdfDoc.embedJpg(base64);
                
                page.drawImage(jpegImage, {
                    x: p.x,
                    y: layout.outputHeight - p.y - p.height,
                    width: p.width,
                    height: p.height
                });
            }
            
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            state.outputUrl = url;
            elements.convertedPagesSpan.textContent = layout.pages.length;
            elements.downloadSection.classList.remove('hidden');
            elements.convertBtn.style.display = 'none';
            elements.previewBtn.style.display = 'none';
            
            showToast(`Successfully converted ${layout.pages.length} pages into one page!`, 'success');
        } catch (error) {
            showToast('Conversion error: ' + error.message, 'error');
        } finally {
            elements.convertBtn.disabled = false;
            elements.convertBtn.innerHTML = '<i class="fas fa-magic"></i> Convert to One Page';
        }
    }

    function download() {
        if (state.outputUrl) {
            const a = document.createElement('a');
            a.href = state.outputUrl;
            a.download = `one_page_${Date.now()}.pdf`;
            a.click();
            showToast('Download started!', 'success');
        }
    }

    function resetTool() {
        if (state.outputUrl) URL.revokeObjectURL(state.outputUrl);
        state.pdfDoc = null;
        state.pages = [];
        state.dimensions = null;
        
        elements.uploadSection.classList.remove('hidden');
        elements.configSection.classList.add('hidden');
        elements.previewSection.classList.add('hidden');
        elements.actionSection.classList.add('hidden');
        elements.progressContainer.classList.add('hidden');
        elements.downloadSection.classList.add('hidden');
        elements.convertBtn.style.display = 'flex';
        elements.previewBtn.style.display = 'flex';
        elements.previewPlaceholder.style.display = 'flex';
        elements.previewArea.style.display = 'none';
        
        resetUploadArea();
    }

    function resetUploadArea() {
        elements.dropArea.innerHTML = `
            <div class="upload-content">
                <i class="fas fa-file-pdf upload-icon"></i>
                <h3>Upload Your PDF File</h3>
                <p>Drag and drop your PDF file here, or click to browse</p>
                <p class="upload-note"><i class="fas fa-info-circle"></i> All pages will be stacked into ONE single long page</p>
                <input type="file" id="pdfInput" accept=".pdf" hidden>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
            </div>
        `;
        const newBrowseBtn = elements.dropArea.querySelector('#browseBtn');
        const newFileInput = elements.dropArea.querySelector('#pdfInput');
        newBrowseBtn.addEventListener('click', () => newFileInput.click());
        newFileInput.addEventListener('change', (e) => { if (e.target.files[0]) loadPDF(e.target.files[0]); });
        setupDragDrop(elements.dropArea);
    }

    function setupDragDrop(area) {
        area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('dragover'); });
        area.addEventListener('dragleave', () => area.classList.remove('dragover'));
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type === 'application/pdf') loadPDF(file);
            else showToast('Please drop a PDF file', 'error');
        });
    }

    function setupEventListeners() {
        const fileInput = document.getElementById('pdfInput');
        const browseBtn = document.getElementById('browseBtn');
        browseBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => { if (e.target.files[0]) loadPDF(e.target.files[0]); });
        
        elements.layoutMode.addEventListener('change', () => {
            elements.gridConfig.style.display = elements.layoutMode.value === 'grid' ? 'block' : 'none';
            if (state.pdfDoc) generatePreview();
        });
        elements.gridColumns.addEventListener('input', () => {
            elements.columnsValue.textContent = elements.gridColumns.value + ' columns';
            if (state.pdfDoc) generatePreview();
        });
        elements.pageScale.addEventListener('input', () => {
            elements.scaleValue.textContent = elements.pageScale.value + '%';
            if (state.pdfDoc) generatePreview();
        });
        elements.spacing.addEventListener('input', () => {
            elements.spacingValue.textContent = elements.spacing.value + ' mm';
            if (state.pdfDoc) generatePreview();
        });
        elements.autoFit.addEventListener('change', () => { if (state.pdfDoc) generatePreview(); });
        document.querySelectorAll('input[name="background"]').forEach(r => r.addEventListener('change', () => { if (state.pdfDoc) generatePreview(); }));
        
        elements.previewBtn.addEventListener('click', () => { if (state.pdfDoc) generatePreview(); });
        elements.convertBtn.addEventListener('click', convertToOnePage);
        elements.downloadBtn.addEventListener('click', download);
        elements.restartBtn.addEventListener('click', resetTool);
        
        setupDragDrop(elements.dropArea);
    }

    setupEventListeners();
    showToast('Upload a PDF to stack all pages into one single page', 'info', 5000);