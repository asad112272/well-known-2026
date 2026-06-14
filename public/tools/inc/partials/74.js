
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageImages = [];
    let currentFile = null;
    let sortableInstance = null;
    let processedPdfBlob = null;
    let selectedColor = '#000000';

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
    const textContent = document.getElementById('textContent');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const fontStyleSelect = document.getElementById('fontStyleSelect');
    const posX = document.getElementById('posX');
    const posY = document.getElementById('posY');
    const applyToSelect = document.getElementById('applyToSelect');
    const pageNumberGroup = document.getElementById('pageNumberGroup');
    const targetPage = document.getElementById('targetPage');
    const textPreview = document.getElementById('textPreview');
    const posBtns = document.querySelectorAll('.pos-btn');

    applyToSelect.addEventListener('change', () => {
        pageNumberGroup.style.display = applyToSelect.value === 'custom' ? 'block' : 'none';
    });

    function updatePreview() {
        const text = textContent.value || 'Sample Text';
        const fontSize = fontSizeSelect.value;
        const fontStyle = fontStyleSelect.value;
        
        let fontWeight = 'normal';
        let fontStyleVal = 'normal';
        if (fontStyle === 'bold') fontWeight = 'bold';
        else if (fontStyle === 'italic') fontStyleVal = 'italic';
        else if (fontStyle === 'bold-italic') { fontWeight = 'bold'; fontStyleVal = 'italic'; }
        
        textPreview.style.fontSize = fontSize + 'px';
        textPreview.style.fontWeight = fontWeight;
        textPreview.style.fontStyle = fontStyleVal;
        textPreview.style.color = selectedColor;
        textPreview.textContent = text;
    }

    textContent.addEventListener('input', updatePreview);
    fontSizeSelect.addEventListener('change', updatePreview);
    fontStyleSelect.addEventListener('change', updatePreview);

    // Color selection
    document.querySelectorAll('#colorGrid .color-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('#colorGrid .color-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            const colorMap = {
                black: '#000000', red: '#dc2626', blue: '#3b82f6', green: '#10b981',
                orange: '#f59e0b', purple: '#8b5cf6', pink: '#ec489a', gray: '#6b7280',
                white: '#ffffff', cyan: '#06b6d4', lime: '#84cc16', darkorange: '#f97316'
            };
            selectedColor = colorMap[opt.dataset.color] || '#000000';
            updatePreview();
        });
    });

    posBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            posX.value = btn.dataset.x;
            posY.value = btn.dataset.y;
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
        const circumference = 226.19;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) {
            progressCircleFill.style.strokeDashoffset = offset;
        }
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
    }

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : null;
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
        updatePreview();
        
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

    async function addTextToPDF() {
        if (!pageImages.length) {
            showToast('No pages to process', true);
            return;
        }
        
        const text = textContent.value.trim();
        if (!text) {
            showToast('Please enter text to add', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        editorLayout.classList.add('hide');
        updateProgress(0);
        progressMsg.textContent = 'Preparing PDF...';

        try {
            const { PDFDocument, StandardFonts, rgb } = PDFLib;
            const newPdfDoc = await PDFDocument.create();
            
            const fontSize = parseInt(fontSizeSelect.value);
            const fontStyle = fontStyleSelect.value;
            const xPercent = parseFloat(posX.value) / 100;
            const yPercent = parseFloat(posY.value) / 100;
            const applyTo = applyToSelect.value;
            const customPage = parseInt(targetPage.value);
            const colorRgb = hexToRgb(selectedColor);
            const textColor = rgb(colorRgb[0]/255, colorRgb[1]/255, colorRgb[2]/255);
            
            let font = await newPdfDoc.embedFont(StandardFonts.Helvetica);
            if (fontStyle === 'bold') font = await newPdfDoc.embedFont(StandardFonts.HelveticaBold);
            else if (fontStyle === 'italic') font = await newPdfDoc.embedFont(StandardFonts.HelveticaOblique);
            else if (fontStyle === 'bold-italic') font = await newPdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);
            
            updateProgress(10);
            progressMsg.textContent = 'Loading original PDF...';
            
            const originalBytes = await currentFile.arrayBuffer();
            
            for (let i = 0; i < pageImages.length; i++) {
                const pageData = pageImages[i];
                const pageNum = pageData.pageNum;
                const pageIndex = i;
                
                let shouldApply = false;
                if (applyTo === 'all') shouldApply = true;
                else if (applyTo === 'first' && pageIndex === 0) shouldApply = true;
                else if (applyTo === 'except-first' && pageIndex !== 0) shouldApply = true;
                else if (applyTo === 'custom' && (pageIndex + 1) === customPage) shouldApply = true;
                
                const originalPdfDoc = await PDFDocument.load(originalBytes);
                const [copiedPage] = await newPdfDoc.copyPages(originalPdfDoc, [pageNum - 1]);
                
                if (shouldApply) {
                    const { width, height } = copiedPage.getSize();
                    const textWidth = text.length * fontSize * 0.55;
                    const x = (xPercent * width) - (textWidth / 2);
                    const y = height - (yPercent * height);
                    
                    copiedPage.drawText(text, {
                        x: Math.max(0, Math.min(x, width - textWidth)),
                        y: Math.max(fontSize, Math.min(y, height - fontSize)),
                        size: fontSize,
                        color: textColor,
                        font: font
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
                resultMessage.innerHTML = `Added "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}" to your PDF.<br>Total pages: ${pageImages.length}`;
                convertBtn.disabled = false;
            }, 500);
            
            showToast(`✅ Text added successfully`);
            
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
            a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_with_text.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please add text first.', true);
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
        textContent.value = '';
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

    convertBtn.addEventListener('click', addTextToPDF);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    
    // Select default color
    document.querySelector('#colorGrid .color-option').classList.add('selected');
    updatePreview();
    showToast('Add Text to PDF tool is ready');