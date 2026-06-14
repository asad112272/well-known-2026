pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageImages = [];
    let currentFile = null;
    let sortableInstance = null;
    let processedPdfBlob = null;
    let selectedPagesToBlur = new Set();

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
    const blurIntensity = document.getElementById('blurIntensity');
    const intensityVal = document.getElementById('intensityVal');
    const blurQuality = document.getElementById('blurQuality');
    const applyToSelect = document.getElementById('applyToSelect');
    const blurPreview = document.getElementById('blurPreview');

    blurIntensity.addEventListener('input', () => {
        intensityVal.textContent = blurIntensity.value;
        blurPreview.style.filter = `blur(${blurIntensity.value * 0.5}px)`;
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

    // Apply Gaussian blur to canvas using CSS filter (more reliable)
    function applyBlurToCanvas(canvas, intensity, quality) {
        return new Promise((resolve) => {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            
            // Draw original canvas to temp
            tempCtx.drawImage(canvas, 0, 0);
            
            // Apply CSS filter blur
            tempCanvas.style.filter = `blur(${intensity * 0.8}px)`;
            
            // Wait for filter to apply and draw back
            setTimeout(() => {
                const ctx = canvas.getContext('2d');
                ctx.filter = `blur(${intensity * 0.8}px)`;
                ctx.drawImage(tempCanvas, 0, 0);
                ctx.filter = 'none';
                resolve(canvas);
            }, 10);
        });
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
        selectedPagesToBlur.clear();
        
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
                        <button class="page-action-btn delete-btn" data-page="${i}"><i class="fas fa-ban"></i> Exclude</button>
                    </div>
                </div>
                <div class="file-info">
                    <span>Page ${i}</span>
                </div>
            `;
            pagesGrid.appendChild(card);
            
            card.querySelector('.delete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                togglePageSelection(i);
            });
        }
        
        pageCountDisplay.textContent = pdfDoc.numPages;
        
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

    function togglePageSelection(pageNum) {
        if (selectedPagesToBlur.has(pageNum)) {
            selectedPagesToBlur.delete(pageNum);
            showToast(`Page ${pageNum} excluded from blur`);
        } else {
            selectedPagesToBlur.add(pageNum);
            showToast(`Page ${pageNum} will be blurred`);
        }
        
        const card = document.querySelector(`.file-card[data-page="${pageNum}"]`);
        if (card) {
            const btn = card.querySelector('.delete-btn');
            if (selectedPagesToBlur.has(pageNum)) {
                btn.style.background = '#dc2626';
                btn.style.color = 'white';
                btn.innerHTML = '<i class="fas fa-check"></i> Include';
            } else {
                btn.style.background = '#fee2e2';
                btn.style.color = '#dc2626';
                btn.innerHTML = '<i class="fas fa-ban"></i> Exclude';
            }
        }
    }

    function updatePageNumbers() {
        pagesGrid.innerHTML = '';
        pageImages.forEach((page, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', page.pageNum);
            const isSelected = selectedPagesToBlur.has(page.pageNum);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${page.thumbnail}" class="preview-img" alt="Page ${idx + 1}">
                    <div class="page-number-badge">Page ${idx + 1}</div>
                    <div class="page-actions">
                        <button class="page-action-btn delete-btn" data-page="${page.pageNum}" style="${isSelected ? 'background:#dc2626; color:white;' : ''}"><i class="fas ${isSelected ? 'fa-check' : 'fa-ban'}"></i> ${isSelected ? 'Include' : 'Exclude'}</button>
                    </div>
                </div>
                <div class="file-info">
                    <span>Page ${idx + 1}</span>
                </div>
            `;
            pagesGrid.appendChild(card);
            
            card.querySelector('.delete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                togglePageSelection(page.pageNum);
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

    async function applyBlurToPDF() {
        if (!pageImages.length) {
            showToast('No pages to process', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        editorLayout.classList.add('hide');
        updateProgress(0);
        progressMsg.textContent = 'Applying blur to PDF pages...';

        try {
            const intensity = parseInt(blurIntensity.value);
            const quality = parseInt(blurQuality.value);
            const applyTo = applyToSelect.value;
            
            const imageUrls = [];
            
            for (let i = 0; i < pageImages.length; i++) {
                const percent = Math.round(((i + 1) / pageImages.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i + 1} of ${pageImages.length}...`;
                
                // Re-render the page at higher quality
                const page = await pdfDoc.getPage(pageImages[i].pageNum);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                
                let shouldBlur = false;
                if (applyTo === 'all') shouldBlur = true;
                else if (applyTo === 'selected' && selectedPagesToBlur.has(pageImages[i].pageNum)) shouldBlur = true;
                else if (applyTo === 'except-first' && i !== 0) shouldBlur = true;
                
                if (shouldBlur) {
                    await applyBlurToCanvas(canvas, intensity, quality);
                }
                
                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                imageUrls.push(imgData);
            }
            
            // Create PDF using jsPDF
            const { jsPDF } = window.jspdf;
            
            if (!jsPDF) {
                throw new Error('jsPDF library not loaded');
            }
            
            // Load first image to get dimensions
            const firstImg = new Image();
            firstImg.src = imageUrls[0];
            await new Promise((resolve) => { firstImg.onload = resolve; });
            
            const imgWidth = 190; // mm (A4 width with margins)
            const imgHeight = (firstImg.height * imgWidth) / firstImg.width;
            
            const pdf = new jsPDF({
                unit: 'mm',
                format: 'a4',
                orientation: imgHeight > imgWidth ? 'portrait' : 'landscape'
            });
            
            for (let i = 0; i < imageUrls.length; i++) {
                if (i > 0) {
                    pdf.addPage();
                }
                
                const img = new Image();
                img.src = imageUrls[i];
                await new Promise((resolve) => { img.onload = resolve; });
                
                const width = imgWidth;
                const height = (img.height * width) / img.width;
                const x = (210 - width) / 2;
                const y = (297 - height) / 2;
                
                pdf.addImage(imageUrls[i], 'JPEG', x, y, width, height);
            }
            
            processedPdfBlob = pdf.output('blob');
            
            document.querySelector('.editor-layout').classList.add('hidden');
            
            const blurredCount = (applyTo === 'all') ? pageImages.length : 
                                 (applyTo === 'selected') ? selectedPagesToBlur.size :
                                 (applyTo === 'except-first') ? pageImages.length - 1 : 0;
            
            resultMessage.innerHTML = `Applied blur effect to ${blurredCount} page(s).<br>Blur intensity: ${intensity} | Total pages: ${pageImages.length}`;
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            updateProgress(100);
            showToast(`✅ Blur applied to ${blurredCount} page(s)`);
            
        } catch (err) {
            console.error(err);
            showToast('Processing failed: ' + err.message, true);
            progressArea.classList.add('hidden');
            editorLayout.classList.remove('hide');
        } finally {
            convertBtn.disabled = false;
        }
    }

    function downloadPDF() {
        if (processedPdfBlob) {
            const url = URL.createObjectURL(processedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFile.name.replace('.pdf', '')}_blurred.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please apply blur first.', true);
        }
    }

    function resetToUploadArea() {
        pdfDoc = null;
        pageImages = [];
        currentFile = null;
        processedPdfBlob = null;
        selectedPagesToBlur.clear();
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

    convertBtn.addEventListener('click', applyBlurToPDF);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    
    showToast('Blur PDF tool is ready - Protect sensitive information');