
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageImages = [];
    let currentFile = null;
    let sortableInstance = null;
    let processedPdfBlob = null;
    let selectedColor = '#dc2626';
    let selectedBlendMode = 'normal';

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
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityVal = document.getElementById('opacityVal');
    const applyToSelect = document.getElementById('applyToSelect');
    const colorPreview = document.getElementById('colorPreview');
    const blendBtns = document.querySelectorAll('.blend-btn');

    opacitySlider.addEventListener('input', () => {
        opacityVal.textContent = opacitySlider.value + '%';
        updatePreview();
    });

    blendBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            blendBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedBlendMode = btn.dataset.blend;
            updatePreview();
        });
    });

    function updatePreview() {
        const opacity = parseInt(opacitySlider.value) / 100;
        colorPreview.style.backgroundColor = selectedColor;
        colorPreview.style.opacity = opacity;
        colorPreview.style.color = opacity > 0.5 ? 'white' : '#333';
        colorPreview.textContent = `Color Overlay (${opacitySlider.value}%)`;
    }

    // Color selection
    document.querySelectorAll('#colorGrid .color-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('#colorGrid .color-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            const colorMap = {
                red: '#dc2626', blue: '#3b82f6', green: '#10b981', orange: '#f59e0b',
                purple: '#8b5cf6', pink: '#ec489a', black: '#000000', white: '#ffffff',
                amber: '#fbbf24', cyan: '#06b6d4', lime: '#84cc16', warm: '#78716c'
            };
            selectedColor = colorMap[opt.dataset.color] || '#dc2626';
            updatePreview();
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

    async function addColorOverlay() {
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
            const { PDFDocument, rgb } = PDFLib;
            const newPdfDoc = await PDFDocument.create();
            
            const opacity = parseInt(opacitySlider.value) / 100;
            const applyTo = applyToSelect.value;
            const colorRgb = hexToRgb(selectedColor);
            const overlayColor = rgb(colorRgb[0]/255, colorRgb[1]/255, colorRgb[2]/255);
            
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
                    
                    // Draw color overlay covering the entire page
                    copiedPage.drawRectangle({
                        x: 0,
                        y: 0,
                        width: width,
                        height: height,
                        color: overlayColor,
                        opacity: opacity,
                        borderWidth: 0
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
                resultMessage.innerHTML = `Added ${selectedColor} color overlay to your PDF.<br>Opacity: ${opacitySlider.value}% | Total pages: ${pageImages.length}`;
                convertBtn.disabled = false;
            }, 500);
            
            showToast(`✅ Color overlay added successfully`);
            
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
            a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_color_overlay.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please add color overlay first.', true);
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

    convertBtn.addEventListener('click', addColorOverlay);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    
    // Select default color
    document.querySelector('#colorGrid .color-option').classList.add('selected');
    updatePreview();
    showToast('Add Color Overlay to PDF tool is ready');