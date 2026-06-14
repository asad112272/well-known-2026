
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let allPdfDocs = []; // Store multiple PDF documents
    let allPagesData = []; // Combined pages from all PDFs
    let convertedImages = [];
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const pageGrid = document.getElementById('pageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const fileCountDisplay = document.getElementById('fileCountDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    const outputFormat = document.getElementById('outputFormat');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityVal = document.getElementById('qualityVal');
    const scaleSlider = document.getElementById('scaleSlider');
    const scaleVal = document.getElementById('scaleVal');
    const orientationSelect = document.getElementById('orientationSelect');
    const bgColor = document.getElementById('bgColor');

    qualitySlider.addEventListener('input', () => {
        qualityVal.textContent = qualitySlider.value + '%';
    });

    scaleSlider.addEventListener('input', () => {
        scaleVal.textContent = scaleSlider.value.toFixed(1) + 'x';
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

    async function renderPageToCanvas(page, scale, orientation, bgColorValue) {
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
        
        if (bgColorValue === 'white') {
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
        } else if (bgColorValue === 'black') {
            context.fillStyle = '#000000';
            context.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        await page.render({ canvasContext: context, viewport }).promise;
        return canvas;
    }

    function getImageMimeType(format) {
        const mimeTypes = {
            'jpg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp',
            'bmp': 'image/bmp',
            'gif': 'image/gif'
        };
        return mimeTypes[format] || 'image/png';
    }

    async function loadPDFFiles(files) {
        showLoading(true, 'Loading PDF files...');
        let newPages = [];
        
        for (const file of files) {
            if (!file.name.toLowerCase().endsWith('.pdf')) {
                showToast(`${file.name} is not a PDF file`, true);
                continue;
            }
            
            try {
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                const pdfDoc = await loadingTask.promise;
                
                for (let i = 1; i <= pdfDoc.numPages; i++) {
                    const page = await pdfDoc.getPage(i);
                    const viewport = page.getViewport({ scale: 0.5 });
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                    const url = canvas.toDataURL('image/jpeg', 0.7);
                    
                    newPages.push({
                        id: Date.now() + Math.random() + i,
                        pageNum: i,
                        url: url,
                        page: page,
                        pdfName: file.name,
                        originalPageNum: i
                    });
                }
            } catch (error) {
                showToast(`Error loading ${file.name}: ${error.message}`, true);
            }
        }
        
        allPagesData = [...allPagesData, ...newPages];
        renderPageGrid();
        
        const uniqueFiles = new Set(allPagesData.map(p => p.pdfName));
        fileCountDisplay.textContent = uniqueFiles.size;
        pageCountDisplay.textContent = allPagesData.length;
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        showToast(`✅ Loaded ${allPagesData.length} pages from ${uniqueFiles.size} PDF(s)`);
    }

    function renderPageGrid() {
        pageGrid.innerHTML = '';
        allPagesData.forEach((page, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-id', page.id);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${page.url}" class="preview-img" alt="Page ${idx + 1}">
                    <button class="delete-btn" data-id="${page.id}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">
                    ${page.pdfName.length > 20 ? page.pdfName.substring(0, 17) + '...' : page.pdfName} - Page ${page.originalPageNum}
                </div>
            `;
            pageGrid.appendChild(card);
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                allPagesData = allPagesData.filter(p => p.id !== id);
                renderPageGrid();
                const uniqueFiles = new Set(allPagesData.map(p => p.pdfName));
                fileCountDisplay.textContent = uniqueFiles.size;
                pageCountDisplay.textContent = allPagesData.length;
                showToast('Page removed');
            });
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const id = parseInt(card.querySelector('.delete-btn').dataset.id);
                    const pageData = allPagesData.find(p => p.id === id);
                    if (pageData) newOrder.push(pageData);
                });
                if (newOrder.length === allPagesData.length) {
                    allPagesData = newOrder;
                }
            }
        });
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            await loadPDFFiles(Array.from(e.dataTransfer.files));
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            await loadPDFFiles(Array.from(e.target.files));
        }
        fileInput.value = '';
    });

    addMoreBtn.addEventListener('click', () => {
        fileInput.click();
    });

    convertBtn.addEventListener('click', async () => {
        if (!allPagesData.length) {
            showToast('No pages to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Converting to images...';

        convertedImages = [];
        const quality = parseInt(qualitySlider.value) / 100;
        const scale = parseFloat(scaleSlider.value);
        const orientation = orientationSelect.value;
        const format = outputFormat.value;
        const bgColorValue = bgColor.value;
        const mimeType = getImageMimeType(format);

        try {
            for (let i = 0; i < allPagesData.length; i++) {
                const percent = Math.round(((i + 1) / allPagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Converting page ${i + 1} of ${allPagesData.length}...`;

                const canvas = await renderPageToCanvas(allPagesData[i].page, scale, orientation, bgColorValue);
                
                let imageUrl;
                if (format === 'jpg') {
                    imageUrl = canvas.toDataURL(mimeType, quality);
                } else if (format === 'webp') {
                    imageUrl = canvas.toDataURL(mimeType, quality);
                } else {
                    imageUrl = canvas.toDataURL(mimeType);
                }
                
                convertedImages.push({
                    id: allPagesData[i].id,
                    pageNum: allPagesData[i].originalPageNum,
                    pdfName: allPagesData[i].pdfName,
                    url: imageUrl,
                    format: format,
                    width: canvas.width,
                    height: canvas.height
                });
            }

            document.querySelector('.editor-layout').classList.add('hidden');
            
            convertedGrid.innerHTML = '';
            convertedImages.forEach(img => {
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <img src="${img.url}" class="converted-img" alt="Page ${img.pageNum}">
                        <div style="font-size: 0.7rem; color: #334155; margin: 8px 0;">
                            ${img.pdfName.length > 25 ? img.pdfName.substring(0, 22) + '...' : img.pdfName} - Page ${img.pageNum} (${img.width}×${img.height})
                        </div>
                        <div class="download-icon" data-url="${img.url}" data-page="${img.pageNum}" data-format="${img.format}" data-name="${img.pdfName.replace('.pdf', '')}">
                            <i class="fas fa-download"></i> Download ${img.format.toUpperCase()}
                        </div>
                    </div>
                `;
                convertedGrid.appendChild(card);
            });

            document.querySelectorAll('.download-icon').forEach(icon => {
                icon.addEventListener('click', (e) => {
                    const url = icon.dataset.url;
                    const page = icon.dataset.page;
                    const format = icon.dataset.format;
                    const pdfName = icon.dataset.name;
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${pdfName}_page_${page}.${format}`;
                    a.click();
                });
            });

            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            showToast(`✅ Converted ${convertedImages.length} page(s) to ${format.toUpperCase()}`);

        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadAllBtn.addEventListener('click', async () => {
        if (!convertedImages.length) {
            showToast('No images to download', true);
            return;
        }

        showLoading(true, 'Creating ZIP file...');
        const zip = new JSZip();
        
        convertedImages.forEach(img => {
            const base64 = img.url.split(',')[1];
            const extension = img.format;
            const fileName = `${img.pdfName.replace('.pdf', '')}_page_${img.pageNum}.${extension}`;
            zip.file(fileName, base64, { base64: true });
        });
        
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_to_images_${Date.now()}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        showLoading(false);
        showToast('ZIP file downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        allPdfDocs = [];
        allPagesData = [];
        convertedImages = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        pageGrid.innerHTML = '';
        convertedGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        if (sortableInstance) {
            sortableInstance.destroy();
            sortableInstance = null;
        }
        fileInput.value = '';
        showToast('Ready for new PDF files');
    });

    showToast('PDF to Image converter is ready - Supports multiple PDF files');