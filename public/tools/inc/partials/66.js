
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
    const headerText = document.getElementById('headerText');
    const footerText = document.getElementById('footerText');
    const headerPositionSelect = document.getElementById('headerPositionSelect');
    const footerPositionSelect = document.getElementById('footerPositionSelect');
    const headerColorPreview = document.getElementById('headerColorPreview');
    const headerColorText = document.getElementById('headerColorText');
    const footerColorPreview = document.getElementById('footerColorPreview');
    const footerColorText = document.getElementById('footerColorText');
    const textColorPreview = document.getElementById('textColorPreview');
    const textColorText = document.getElementById('textColorText');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const fontWeightSelect = document.getElementById('fontWeightSelect');
    const applyToSelect = document.getElementById('applyToSelect');
    const headerHeight = document.getElementById('headerHeight');
    const headerHeightValue = document.getElementById('headerHeightValue');
    const footerHeight = document.getElementById('footerHeight');
    const footerHeightValue = document.getElementById('footerHeightValue');

    headerHeight.addEventListener('input', () => { headerHeightValue.textContent = headerHeight.value + 'px'; });
    footerHeight.addEventListener('input', () => { footerHeightValue.textContent = footerHeight.value + 'px'; });

    let headerColor = '#dc2626';
    let footerColor = '#b91c1c';
    let textColor = '#ffffff';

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
        return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [220, 38, 38];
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

    async function addHeaderFooter() {
        if (!pageImages.length) {
            showToast('No pages to process', true);
            return;
        }

        const header = headerText.value.trim();
        const footer = footerText.value.trim();
        
        if (!header && !footer) {
            showToast('Please enter header or footer text', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        editorLayout.classList.add('hide');
        updateProgress(0);
        progressMsg.textContent = 'Preparing PDF...';

        try {
            const { PDFDocument, rgb } = PDFLib;
            const newPdfDoc = await PDFDocument.create();
            
            const headerPos = headerPositionSelect.value;
            const footerPos = footerPositionSelect.value;
            const fontSize = parseInt(fontSizeSelect.value);
            const fontWeight = fontWeightSelect.value;
            const applyTo = applyToSelect.value;
            const headerH = parseInt(headerHeight.value);
            const footerH = parseInt(footerHeight.value);
            
            const headerRgb = hexToRgb(headerColor);
            const footerRgb = hexToRgb(footerColor);
            const textRgb = hexToRgb(textColor);
            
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
                
                const originalPdfDoc = await PDFDocument.load(originalBytes);
                const [copiedPage] = await newPdfDoc.copyPages(originalPdfDoc, [pageNum - 1]);
                
                if (shouldApply) {
                    const { width, height } = copiedPage.getSize();
                    const font = fontWeight === 'bold' ? await newPdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold) : await newPdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
                    const textYOffset = (headerH - fontSize) / 2 + fontSize * 0.35;
                    
                    // Add Header - at the VERY TOP of page (y = height)
                    if (header) {
                        const headerWidth = font.widthOfTextAtSize(header, fontSize);
                        let headerX;
                        if (headerPos === 'left') headerX = 36;
                        else if (headerPos === 'right') headerX = width - headerWidth - 36;
                        else headerX = (width - headerWidth) / 2;
                        
                        // Draw background from top edge
                        copiedPage.drawRectangle({
                            x: 0,
                            y: height - headerH,
                            width: width,
                            height: headerH,
                            color: rgb(headerRgb[0]/255, headerRgb[1]/255, headerRgb[2]/255),
                        });
                        
                        // Draw text
                        copiedPage.drawText(header, {
                            x: headerX,
                            y: height - headerH + textYOffset,
                            size: fontSize,
                            color: rgb(textRgb[0]/255, textRgb[1]/255, textRgb[2]/255),
                            font: font
                        });
                    }
                    
                    // Add Footer - at the VERY BOTTOM of page (y = 0)
                    if (footer) {
                        let footerTextStr = footer.replace('{page}', pageIndex + 1).replace('{total}', pageImages.length);
                        const footerWidth = font.widthOfTextAtSize(footerTextStr, fontSize);
                        let footerX;
                        if (footerPos === 'left') footerX = 36;
                        else if (footerPos === 'right') footerX = width - footerWidth - 36;
                        else footerX = (width - footerWidth) / 2;
                        
                        const footerTextYOffset = (footerH - fontSize) / 2 + fontSize * 0.35;
                        
                        // Draw background from bottom edge
                        copiedPage.drawRectangle({
                            x: 0,
                            y: 0,
                            width: width,
                            height: footerH,
                            color: rgb(footerRgb[0]/255, footerRgb[1]/255, footerRgb[2]/255),
                        });
                        
                        // Draw text
                        copiedPage.drawText(footerTextStr, {
                            x: footerX,
                            y: footerTextYOffset,
                            size: fontSize,
                            color: rgb(textRgb[0]/255, textRgb[1]/255, textRgb[2]/255),
                            font: font
                        });
                    }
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
                resultMessage.innerHTML = `Added header and footer to your PDF.<br>Total pages: ${pageImages.length}`;
                convertBtn.disabled = false;
            }, 500);
            
            showToast(`✅ Header & Footer added successfully`);
            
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
            a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_with_header_footer.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please add header/footer first.', true);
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
        headerText.value = '';
        footerText.value = '';
        showToast('Ready for new PDF file');
    }

    // Color picker events
    headerColorPreview.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'color';
        input.value = headerColor;
        input.addEventListener('change', (e) => {
            headerColor = e.target.value;
            headerColorPreview.style.background = headerColor;
            headerColorText.value = headerColor;
        });
        input.click();
    });
    headerColorText.addEventListener('input', (e) => {
        headerColor = e.target.value;
        headerColorPreview.style.background = headerColor;
    });
    
    footerColorPreview.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'color';
        input.value = footerColor;
        input.addEventListener('change', (e) => {
            footerColor = e.target.value;
            footerColorPreview.style.background = footerColor;
            footerColorText.value = footerColor;
        });
        input.click();
    });
    footerColorText.addEventListener('input', (e) => {
        footerColor = e.target.value;
        footerColorPreview.style.background = footerColor;
    });
    
    textColorPreview.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'color';
        input.value = textColor;
        input.addEventListener('change', (e) => {
            textColor = e.target.value;
            textColorPreview.style.background = textColor;
            textColorText.value = textColor;
        });
        input.click();
    });
    textColorText.addEventListener('input', (e) => {
        textColor = e.target.value;
        textColorPreview.style.background = textColor;
    });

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

    convertBtn.addEventListener('click', addHeaderFooter);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);

    showToast('Add Header & Footer to PDF tool is ready');