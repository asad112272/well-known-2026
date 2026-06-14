
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageImages = [];
    let currentFile = null;
    let sortableInstance = null;
    let processedPdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const editorLayout = document.getElementById('editorLayout');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const pagesGrid = document.getElementById('pagesGrid');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const positionSelect = document.getElementById('positionSelect');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const colorSelect = document.getElementById('colorSelect');
    const formatSelect = document.getElementById('formatSelect');
    const prefixText = document.getElementById('prefixText');
    const startNumber = document.getElementById('startNumber');
    const xOffset = document.getElementById('xOffset');
    const yOffset = document.getElementById('yOffset');
    const skipFirstSelect = document.getElementById('skipFirstSelect');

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
        const circumference = 226.19;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) {
            progressCircleFill.style.strokeDashoffset = offset;
        }
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
    }

    function getColorRGB(colorName) {
        switch(colorName) {
            case 'red': return [255, 0, 0];
            case 'blue': return [0, 0, 255];
            case 'gray': return [128, 128, 128];
            default: return [0, 0, 0];
        }
    }

    function getPositionCoordinates(position, pageWidth, pageHeight, fontSize, xOff, yOff) {
        const margin = 36 + xOff;
        const yMargin = 36 + yOff;
        
        switch(position) {
            case 'top-left': return { x: margin, y: pageHeight - yMargin };
            case 'top-center': return { x: pageWidth / 2, y: pageHeight - yMargin };
            case 'top-right': return { x: pageWidth - margin, y: pageHeight - yMargin };
            case 'bottom-left': return { x: margin, y: yMargin };
            case 'bottom-center': return { x: pageWidth / 2, y: yMargin };
            case 'bottom-right': return { x: pageWidth - margin, y: yMargin };
            default: return { x: pageWidth - margin, y: yMargin };
        }
    }

    function getPageNumberText(pageIndex, totalPages, startNum, format, prefix) {
        const pageNum = startNum + pageIndex;
        
        switch(format) {
            case 'page': return `${prefix} ${pageNum}`;
            case 'of': {
                const total = startNum + totalPages - 1;
                return `${prefix} ${pageNum} of ${total}`;
            }
            default: return `${pageNum}`;
        }
    }

    async function generatePageThumbnail(page, index) {
        const canvas = document.createElement('canvas');
        const viewport = page.getViewport({ scale: 0.3 });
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
        showLoading(true, 'Processing PDF pages...');
        
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        
        pageImages = [];
        pagesGrid.innerHTML = '';
        
        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);
            const page = await pdfDoc.getPage(i);
            const thumbnail = await generatePageThumbnail(page, i);
            pageImages.push({ pageNum: i, page: page, thumbnail: thumbnail });
            
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${thumbnail}" class="preview-img" alt="Page ${i}">
                    <div class="page-number-badge">Page ${i}</div>
                    <div class="page-actions">
                        <button class="page-action-btn delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i> Del</button>
                    </div>
                </div>
                <div class="file-info">
                    <span>Page ${i}</span>
                </div>
            `;
            pagesGrid.appendChild(card);
        }
        
        pageCountDisplay.textContent = pdfDoc.numPages;
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const pageNum = parseInt(btn.dataset.page);
                deletePage(pageNum);
            });
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pagesGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pagesGrid.querySelectorAll('.file-card');
                cards.forEach((card, idx) => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const pageData = pageImages.find(p => p.pageNum === pageNum);
                    if (pageData) {
                        newOrder.push(pageData);
                    }
                });
                if (newOrder.length === pageImages.length) {
                    pageImages = newOrder;
                    updatePageNumbers();
                }
            }
        });
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertBtn.disabled = false;
        
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
    }

    function deletePage(pageNum) {
        const index = pageImages.findIndex(p => p.pageNum === pageNum);
        if (index !== -1) {
            pageImages.splice(index, 1);
            updatePageNumbers();
            showToast('Page removed');
        }
    }

    function updatePageNumbers() {
        pagesGrid.innerHTML = '';
        pageImages.forEach((page, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', page.pageNum);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${page.thumbnail}" class="preview-img" alt="Page ${idx + 1}">
                    <div class="page-number-badge">Page ${idx + 1}</div>
                    <div class="page-actions">
                        <button class="page-action-btn delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i> Del</button>
                    </div>
                </div>
                <div class="file-info">
                    <span>Page ${idx + 1}</span>
                </div>
            `;
            pagesGrid.appendChild(card);
        });
        
        pageCountDisplay.textContent = pageImages.length;
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const pageNum = parseInt(btn.dataset.page);
                deletePage(pageNum);
            });
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pagesGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pagesGrid.querySelectorAll('.file-card');
                cards.forEach((card, idx) => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const pageData = pageImages.find(p => p.pageNum === pageNum);
                    if (pageData) {
                        newOrder.push(pageData);
                    }
                });
                if (newOrder.length === pageImages.length) {
                    pageImages = newOrder;
                    updatePageNumbers();
                }
            }
        });
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => f.name.toLowerCase().endsWith('.pdf'));
        if (validFiles.length === 0) {
            showToast('Please select valid PDF files', true);
            return;
        }
        
        for (const file of validFiles) {
            await loadPDF(file);
            break;
        }
    }

    async function addPageNumbers() {
        if (!pageImages.length) {
            showToast('No pages to process', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        editorLayout.classList.add('hide');
        updateProgress(0);
        progressMsg.textContent = 'Preparing PDF...';

        try {
            const { PDFDocument } = PDFLib;
            const newPdfDoc = await PDFDocument.create();
            
            const position = positionSelect.value;
            const fontSize = parseInt(fontSizeSelect.value);
            const colorName = colorSelect.value;
            const format = formatSelect.value;
            const prefix = prefixText.value || 'Page';
            const startNum = parseInt(startNumber.value) || 1;
            const skipFirst = skipFirstSelect.value === 'true';
            const xOff = parseInt(xOffset.value) || 0;
            const yOff = parseInt(yOffset.value) || 0;
            const color = getColorRGB(colorName);
            
            updateProgress(10);
            progressMsg.textContent = 'Loading original PDF...';
            
            const originalBytes = await currentFile.arrayBuffer();
            
            for (let i = 0; i < pageImages.length; i++) {
                const pageData = pageImages[i];
                const pageNum = pageData.pageNum;
                
                const originalPdfDoc = await PDFDocument.load(originalBytes);
                const [copiedPage] = await newPdfDoc.copyPages(originalPdfDoc, [pageNum - 1]);
                
                const { width, height } = copiedPage.getSize();
                const { x, y } = getPositionCoordinates(position, width, height, fontSize, xOff, yOff);
                
                const pageNumberText = getPageNumberText(i, pageImages.length, startNum, format, prefix);
                
                if (!(skipFirst && i === 0)) {
                    copiedPage.drawText(pageNumberText, {
                        x: x,
                        y: y,
                        size: fontSize,
                        color: PDFLib.rgb(color[0] / 255, color[1] / 255, color[2] / 255),
                        font: await newPdfDoc.embedFont(PDFLib.StandardFonts.Helvetica)
                    });
                }
                
                newPdfDoc.addPage(copiedPage);
                
                const percent = 10 + ((i + 1) / pageImages.length) * 85;
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i + 1} of ${pageImages.length}...`;
            }
            
            updateProgress(96);
            progressMsg.textContent = 'Finalizing PDF...';
            
            const newPdfBytes = await newPdfDoc.save();
            processedPdfBlob = new Blob([newPdfBytes], { type: 'application/pdf' });
            
            updateProgress(100);
            progressMsg.textContent = 'Complete!';
            
            setTimeout(() => {
                progressArea.classList.add('hidden');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Added page numbers to your PDF.<br>Total pages: ${pageImages.length} | Format: ${format}<br>✓ High quality preserved`;
                convertBtn.disabled = false;
            }, 500);
            
            showToast(`✅ Page numbers added successfully`);
            
        } catch (error) {
            console.error('Error:', error);
            showToast('Error: ' + error.message, true);
            progressArea.classList.add('hidden');
            editorLayout.classList.remove('hide');
            convertBtn.disabled = false;
        }
    }

    function downloadPDF() {
        if (processedPdfBlob) {
            const url = URL.createObjectURL(processedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_with_page_numbers.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please add page numbers first.', true);
        }
    }

    function resetToUploadArea() {
        pdfDoc = null;
        pageImages = [];
        currentFile = null;
        processedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        editorLayout.classList.remove('hide');
        convertBtn.disabled = false;
        fileInput.value = '';
        pagesGrid.innerHTML = '';
        showToast('Ready for new PDF file');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            await loadPDF(e.dataTransfer.files[0]);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            await loadPDF(e.target.files[0]);
        }
        fileInput.value = '';
    });

    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.pdf';
        input.onchange = async e => {
            if (e.target.files.length) {
                await loadPDF(e.target.files[0]);
            }
        };
        input.click();
    });

    convertBtn.addEventListener('click', addPageNumbers);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);

    showToast('Add Page Number to PDF tool is ready');