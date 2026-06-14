
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentPage = 1;
    let totalPages = 0;
    let currentFile = null;
    let currentScale = 1.0;
    let scaleMode = 'custom';

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const viewerLayout = document.getElementById('viewerLayout');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileName = document.getElementById('fileName');
    const fileStats = document.getElementById('fileStats');
    const pageSelector = document.getElementById('pageSelector');
    const pdfCanvas = document.getElementById('pdfCanvas');
    const prevPageBtn = document.getElementById('prevPageBtn');
    const nextPageBtn = document.getElementById('nextPageBtn');
    const firstPageBtn = document.getElementById('firstPageBtn');
    const lastPageBtn = document.getElementById('lastPageBtn');
    const pageNumberInput = document.getElementById('pageNumberInput');
    const totalPagesSpan = document.getElementById('totalPages');
    const zoomLevel = document.getElementById('zoomLevel');
    const zoomInBtn = document.getElementById('zoomInBtn');
    const zoomOutBtn = document.getElementById('zoomOutBtn');
    const scaleModeSelect = document.getElementById('scaleMode');
    const downloadBtn = document.getElementById('downloadBtn');
    const resetBtn = document.getElementById('resetBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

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

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    async function renderPage() {
        if (!pdfDoc) return;
        
        try {
            const page = await pdfDoc.getPage(currentPage);
            const viewport = page.getViewport({ scale: currentScale });
            
            pdfCanvas.width = viewport.width;
            pdfCanvas.height = viewport.height;
            
            const ctx = pdfCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, viewport.width, viewport.height);
            
            await page.render({ canvasContext: ctx, viewport }).promise;
            
            pageNumberInput.value = currentPage;
            updatePageButtons();
            updatePageSelector();
        } catch (error) {
            console.error('Render error:', error);
        }
    }

    function updateScale() {
        if (scaleModeSelect.value === 'auto') {
            const container = document.getElementById('previewContainer');
            const containerWidth = container.clientWidth - 40;
            const containerHeight = container.clientHeight - 40;
            
            if (pdfCanvas.width > containerWidth) {
                currentScale = (containerWidth / pdfCanvas.width) * currentScale;
            }
            if (pdfCanvas.height > containerHeight) {
                const scaleByHeight = containerHeight / pdfCanvas.height;
                currentScale = Math.min(currentScale, scaleByHeight);
            }
            currentScale = Math.max(0.25, Math.min(3, currentScale));
        } else if (scaleModeSelect.value === 'page-width') {
            const container = document.getElementById('previewContainer');
            const containerWidth = container.clientWidth - 40;
            currentScale = containerWidth / pdfCanvas.width;
        } else if (scaleModeSelect.value === 'page-height') {
            const container = document.getElementById('previewContainer');
            const containerHeight = container.clientHeight - 40;
            currentScale = containerHeight / pdfCanvas.height;
        }
        
        zoomLevel.value = Math.round(currentScale * 100);
        renderPage();
    }

    function updatePageButtons() {
        prevPageBtn.disabled = currentPage <= 1;
        nextPageBtn.disabled = currentPage >= totalPages;
        firstPageBtn.disabled = currentPage <= 1;
        lastPageBtn.disabled = currentPage >= totalPages;
    }

    async function updatePageSelector() {
        pageSelector.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
            btn.textContent = i;
            btn.addEventListener('click', () => {
                currentPage = i;
                renderPage();
            });
            pageSelector.appendChild(btn);
        }
    }

    async function loadPDF(file) {
        currentFile = file;
        fileName.textContent = file.name;
        fileStats.textContent = `${formatFileSize(file.size)} • Loading...`;
        
        showLoading(true, 'Loading PDF file...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            totalPages = pdfDoc.numPages;
            currentPage = 1;
            currentScale = 1.0;
            zoomLevel.value = 100;
            
            fileStats.textContent = `${formatFileSize(file.size)} • ${totalPages} pages`;
            totalPagesSpan.textContent = `of ${totalPages}`;
            pageNumberInput.max = totalPages;
            
            await renderPage();
            
            uploadAreaWrapper.classList.add('hidden');
            viewerLayout.style.display = 'grid';
            showToast(`✅ PDF loaded: ${totalPages} pages`);
        } catch (error) {
            showToast('Failed to load PDF: ' + error.message, true);
        } finally {
            showLoading(false);
        }
    }

    function changePage(delta) {
        const newPage = currentPage + delta;
        if (newPage >= 1 && newPage <= totalPages) {
            currentPage = newPage;
            renderPage();
        }
    }

    function goToFirstPage() {
        if (currentPage !== 1) {
            currentPage = 1;
            renderPage();
        }
    }

    function goToLastPage() {
        if (currentPage !== totalPages) {
            currentPage = totalPages;
            renderPage();
        }
    }

    function goToPage(pageNum) {
        let page = parseInt(pageNum);
        if (isNaN(page)) page = 1;
        page = Math.max(1, Math.min(page, totalPages));
        if (page !== currentPage) {
            currentPage = page;
            renderPage();
        }
    }

    function changeZoom(delta) {
        let newZoom = parseInt(zoomLevel.value) + delta;
        newZoom = Math.max(25, Math.min(300, newZoom));
        zoomLevel.value = newZoom;
        currentScale = newZoom / 100;
        scaleModeSelect.value = 'custom';
        renderPage();
    }

    function setZoom() {
        let newZoom = parseInt(zoomLevel.value);
        newZoom = Math.max(25, Math.min(300, newZoom));
        zoomLevel.value = newZoom;
        currentScale = newZoom / 100;
        scaleModeSelect.value = 'custom';
        renderPage();
    }

    function downloadPDF() {
        if (!currentFile) {
            showToast('No PDF to download', true);
            return;
        }
        const url = URL.createObjectURL(currentFile);
        const a = document.createElement('a');
        a.href = url;
        a.download = currentFile.name;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Download started!');
    }

    function resetViewer() {
        pdfDoc = null;
        currentFile = null;
        uploadAreaWrapper.classList.remove('hidden');
        viewerLayout.style.display = 'none';
        fileInput.value = '';
        pageSelector.innerHTML = '';
        showToast('Ready for new PDF');
    }

    // Event Listeners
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

    prevPageBtn.addEventListener('click', () => changePage(-1));
    nextPageBtn.addEventListener('click', () => changePage(1));
    firstPageBtn.addEventListener('click', goToFirstPage);
    lastPageBtn.addEventListener('click', goToLastPage);
    pageNumberInput.addEventListener('change', () => goToPage(pageNumberInput.value));
    zoomInBtn.addEventListener('click', () => changeZoom(10));
    zoomOutBtn.addEventListener('click', () => changeZoom(-10));
    zoomLevel.addEventListener('change', setZoom);
    scaleModeSelect.addEventListener('change', () => {
        scaleMode = scaleModeSelect.value;
        if (scaleMode !== 'custom') {
            updateScale();
        }
    });
    downloadBtn.addEventListener('click', downloadPDF);
    resetBtn.addEventListener('click', resetViewer);

    window.addEventListener('resize', () => {
        if (scaleModeSelect.value !== 'custom') {
            updateScale();
        }
    });

    showToast('PDF Viewer ready - Upload a PDF to view');