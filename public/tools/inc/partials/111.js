
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let allPagesData = []; // Store all pages with their source PDF and page number
    let sortableInstance = null;
    let mergedPdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const pageGrid = document.getElementById('pageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const mergeBtn = document.getElementById('mergeBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileCountDisplay = document.getElementById('fileCountDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const progressArea = document.getElementById('progressArea');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const pageSizeSelect = document.getElementById('pageSizeSelect');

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

    function getPageSizeInPoints(sizeType) {
        const mmToPoints = 2.83465;
        switch(sizeType) {
            case 'A4': return { width: 210 * mmToPoints, height: 297 * mmToPoints };
            case 'Letter': return { width: 612, height: 792 };
            case 'Legal': return { width: 612, height: 1008 };
            default: return null;
        }
    }

    async function generateThumbnail(page, pageNum) {
        const viewport = page.getViewport({ scale: 0.3 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        return canvas.toDataURL();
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
                    const thumbnail = await generateThumbnail(page, i);
                    
                    newPages.push({
                        id: Date.now() + Math.random() + i,
                        pageNum: i,
                        thumbnail: thumbnail,
                        page: page,
                        pdfName: file.name,
                        pdfData: arrayBuffer,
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
                    <img src="${page.thumbnail}" class="preview-img" alt="Page ${idx + 1}">
                    <button class="delete-btn" data-id="${page.id}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">
                    ${page.pdfName.length > 25 ? page.pdfName.substring(0, 22) + '...' : page.pdfName} - Page ${page.originalPageNum}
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

    async function mergePDFs() {
        if (allPagesData.length === 0) {
            showToast('No pages to merge', true);
            return;
        }

        showLoading(true, 'Merging PDF files...');
        mergeBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Merging PDFs...';

        try {
            const { PDFDocument } = PDFLib;
            const mergedPdf = await PDFDocument.create();
            const pageSizeType = pageSizeSelect.value;
            const customSize = pageSizeType !== 'original' ? getPageSizeInPoints(pageSizeType) : null;
            
            // Group pages by their source PDF to load each PDF only once
            const pagesBySource = {};
            for (const page of allPagesData) {
                if (!pagesBySource[page.pdfName]) {
                    pagesBySource[page.pdfName] = [];
                }
                pagesBySource[page.pdfName].push(page);
            }
            
            let processedCount = 0;
            const totalPages = allPagesData.length;
            
            for (const [pdfName, pages] of Object.entries(pagesBySource)) {
                const sourcePdf = await PDFDocument.load(pages[0].pdfData);
                
                for (const page of pages) {
                    const [copiedPage] = await mergedPdf.copyPages(sourcePdf, [page.originalPageNum - 1]);
                    
                    if (customSize) {
                        const { width, height } = copiedPage.getSize();
                        const scaleX = customSize.width / width;
                        const scaleY = customSize.height / height;
                        const scale = Math.min(scaleX, scaleY);
                        copiedPage.scale(scale, scale);
                        copiedPage.setSize(customSize.width, customSize.height);
                    }
                    
                    mergedPdf.addPage(copiedPage);
                    
                    processedCount++;
                    const percent = Math.round((processedCount / totalPages) * 100);
                    updateProgress(percent);
                    progressMsg.textContent = `Merging page ${processedCount} of ${totalPages}...`;
                }
            }
            
            const pdfBytes = await mergedPdf.save();
            mergedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            document.querySelector('.editor-layout').classList.add('hidden');
            convertedSection.classList.add('show');
            
            convertedGrid.innerHTML = '';
            const card = document.createElement('div');
            card.className = 'converted-card';
            card.innerHTML = `
                <div class="converted-preview">
                    <div style="margin-bottom: 15px;">
                        <i class="fas fa-file-pdf" style="font-size: 48px; color: #dc2626;"></i>
                    </div>
                    <div class="info-text">
                        <i class="fas fa-check-circle"></i> PDF merged successfully!
                    </div>
                    <div class="info-text">
                        <i class="fas fa-copy"></i> Total pages: ${allPagesData.length}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-file-pdf"></i> Source files: ${Object.keys(pagesBySource).length}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-arrows-alt"></i> Page size: ${pageSizeType === 'original' ? 'Original (preserved)' : pageSizeType}
                    </div>
                    <div class="download-icon" id="finalDownloadBtn">
                        <i class="fas fa-download"></i> Download Merged PDF
                    </div>
                </div>
            `;
            convertedGrid.appendChild(card);
            
            document.getElementById('finalDownloadBtn').addEventListener('click', () => {
                const url = URL.createObjectURL(mergedPdfBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `merged_pdf_${Date.now()}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('PDF downloaded successfully');
            });
            
            progressArea.classList.add('hidden');
            showToast(`✅ Merged ${allPagesData.length} pages successfully`);
            
        } catch (error) {
            console.error('Merge error:', error);
            showToast('Error merging PDFs: ' + error.message, true);
            progressArea.classList.add('hidden');
        } finally {
            mergeBtn.disabled = false;
            showLoading(false);
        }
    }

    function downloadMergedPdf() {
        if (!mergedPdfBlob) {
            showToast('No merged PDF available', true);
            return;
        }
        const url = URL.createObjectURL(mergedPdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `merged_pdf_${Date.now()}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('PDF downloaded successfully');
    }

    function resetTool() {
        allPagesData = [];
        mergedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.remove('show');
        pageGrid.innerHTML = '';
        convertedGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        if (sortableInstance) {
            sortableInstance.destroy();
            sortableInstance = null;
        }
        fileInput.value = '';
        showToast('Ready for new PDF files');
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

    mergeBtn.addEventListener('click', mergePDFs);
    downloadBtn.addEventListener('click', downloadMergedPdf);
    convertAnotherBtn.addEventListener('click', resetTool);

    showToast('PDF Re-arrange & Join tool is ready - Upload multiple PDFs to merge and rearrange pages');