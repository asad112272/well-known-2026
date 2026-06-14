
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfFile = null;
    let pdfDoc = null;
    let currentPageNum = 1;
    let totalPages = 0;
    let images = [];
    let imageOverlays = [];
    let selectedImageOverlay = null;
    let selectedImageIndex = -1;
    let pageImages = {};
    let isDragging = false;
    let isResizing = false;
    let dragOffsetX = 0, dragOffsetY = 0;

    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const dropArea = document.getElementById('dropArea');
    const imageInput = document.getElementById('imageInput');
    const browseImagesBtn = document.getElementById('browseImagesBtn');
    const imageDropArea = document.getElementById('imageDropArea');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const downloadBtn = document.getElementById('downloadBtn');
    const clearImagesBtn = document.getElementById('clearImagesBtn');
    const resetBtn = document.getElementById('resetBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const editorPlaceholder = document.getElementById('editorPlaceholder');
    const pdfViewer = document.getElementById('pdfViewer');
    const pdfCanvas = document.getElementById('pdfCanvas');
    const pdfCanvasContainer = document.getElementById('pdfCanvasContainer');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imageList = document.getElementById('imageList');
    const pageSelector = document.getElementById('pageSelector');
    const imageSizeSlider = document.getElementById('imageSizeSlider');
    const imageSizeValue = document.getElementById('imageSizeValue');
    const positionX = document.getElementById('positionX');
    const positionY = document.getElementById('positionY');
    const pageCount = document.getElementById('pageCount');
    const imageCount = document.getElementById('imageCount');
    const currentPageSpan = document.getElementById('currentPage');
    const pdfSizeSpan = document.getElementById('pdfSize');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalDownloadBtn = document.getElementById('modalDownloadBtn');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
    }

    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
        imageDropArea.addEventListener(eventName, preventDefaults, false);
    });
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.classList.add('dragover'), false);
        imageDropArea.addEventListener(eventName, () => imageDropArea.style.borderColor = '#dc2626', false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.classList.remove('dragover'), false);
        imageDropArea.addEventListener(eventName, () => imageDropArea.style.borderColor = '#f87171', false);
    });

    dropArea.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length) handleFile(files[0]);
    });
    imageDropArea.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length) handleImageFiles(files);
    });

    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFile(e.target.files[0]); fileInput.value = ''; });
    browseImagesBtn.addEventListener('click', () => imageInput.click());
    imageInput.addEventListener('change', (e) => { if (e.target.files.length) handleImageFiles(e.target.files); imageInput.value = ''; });
    clearImagesBtn.addEventListener('click', clearAllImages);
    resetBtn.addEventListener('click', resetApp);
    downloadBtn.addEventListener('click', downloadModifiedPDF);
    closeModalBtn.addEventListener('click', () => successModal.style.display = 'none');
    modalDownloadBtn.addEventListener('click', () => { successModal.style.display = 'none'; downloadModifiedPDF(); });

    imageSizeSlider.addEventListener('input', updateImageSize);
    positionX.addEventListener('change', updateImagePositionFromInputs);
    positionY.addEventListener('change', updateImagePositionFromInputs);

    const positionBtns = [
        ['positionTopLeft', 20, 20], ['positionTopCenter', 50, 20], ['positionTopRight', 80, 20],
        ['positionMiddleLeft', 20, 50], ['positionCenter', 50, 50], ['positionMiddleRight', 80, 50],
        ['positionBottomLeft', 20, 80], ['positionBottomCenter', 50, 80], ['positionBottomRight', 80, 80]
    ];
    positionBtns.forEach(([id, x, y]) => {
        document.getElementById(id).addEventListener('click', () => setImagePosition(x, y));
    });

    function handleFile(file) {
        if (!file.type.includes('pdf')) { showError('Please select a PDF file.'); return; }
        if (file.size > 30 * 1024 * 1024) { showError('File size should be less than 30MB.'); return; }
        pdfFile = file;
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        pdfSizeSpan.textContent = formatFileSize(file.size);
        fileInfo.classList.add('active');
        loadPDF(file);
        errorMessage.style.display = 'none';
    }

    async function handleImageFiles(files) {
        const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
        if (!imageFiles.length) { showError('Please select image files.'); return; }
        for (const file of imageFiles) await addImage(file);
        imageCount.textContent = images.length;
        updateImageList();
        showToast(`Added ${imageFiles.length} image(s)`);
    }

    async function addImage(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    images.push({ id: Date.now() + Math.random(), file, name: file.name, size: file.size, url: e.target.result, width: img.width, height: img.height });
                    addImagePreview(images[images.length - 1]);
                    resolve();
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function addImagePreview(img) {
        const div = document.createElement('div');
        div.className = 'image-preview';
        div.dataset.id = img.id;
        div.innerHTML = `<img src="${img.url}"><button class="image-preview-remove"><i class="fas fa-times"></i></button>`;
        div.addEventListener('click', (e) => { if (!e.target.closest('.image-preview-remove')) selectImageForEditing(img.id); });
        div.querySelector('.image-preview-remove').addEventListener('click', (e) => { e.stopPropagation(); removeImage(img.id); });
        imagePreviewContainer.appendChild(div);
    }

    function selectImageForEditing(id) {
        const idx = images.findIndex(i => i.id === id);
        if (idx === -1) return;
        selectedImageIndex = idx;
        document.querySelectorAll('.image-preview').forEach(p => p.classList.remove('selected'));
        document.querySelector(`.image-preview[data-id="${id}"]`).classList.add('selected');
        if (pdfDoc && currentPageNum) addImageToPage(idx);
    }

    function addImageToPage(imgIdx) {
        if (selectedImageOverlay) selectedImageOverlay.classList.remove('selected');
        const img = images[imgIdx];
        const overlay = createImageOverlay(img);
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const w = 100, h = 100 * (img.height / img.width);
        overlay.style.left = `${canvasRect.width/2 - 50}px`;
        overlay.style.top = `${canvasRect.height/2 - 50}px`;
        overlay.style.width = `${w}px`;
        overlay.style.height = `${h}px`;
        pdfCanvasContainer.appendChild(overlay);
        imageOverlays.push({ element: overlay, imageIndex: imgIdx, page: currentPageNum });
        selectImageOverlay(overlay, imgIdx);
        if (!pageImages[currentPageNum]) pageImages[currentPageNum] = [];
        if (!pageImages[currentPageNum].find(i => i.imageIndex === imgIdx)) {
            pageImages[currentPageNum].push({ imageIndex: imgIdx, x: 50, y: 50, width: (w/canvasRect.width)*100, height: (h/canvasRect.height)*100 });
        }
        imageCount.textContent = Object.values(pageImages).reduce((s, a) => s + a.length, 0);
    }

    function createImageOverlay(img) {
        const overlay = document.createElement('div');
        overlay.className = 'image-overlay';
        overlay.innerHTML = `<img src="${img.url}"><div class="image-overlay-handle"></div><button class="image-overlay-remove"><i class="fas fa-times"></i></button>`;
        overlay.addEventListener('mousedown', startDrag);
        overlay.querySelector('.image-overlay-handle').addEventListener('mousedown', startResize);
        overlay.querySelector('.image-overlay-remove').addEventListener('click', (e) => { e.stopPropagation(); removeImageOverlay(overlay); });
        overlay.addEventListener('click', (e) => { e.stopPropagation(); const o = imageOverlays.find(o => o.element === overlay); if (o) selectImageOverlay(overlay, o.imageIndex); });
        return overlay;
    }

    function selectImageOverlay(overlay, idx) {
        imageOverlays.forEach(o => o.element.classList.remove('selected'));
        overlay.classList.add('selected');
        selectedImageOverlay = overlay;
        selectedImageIndex = idx;
        const rect = overlay.getBoundingClientRect();
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        positionX.value = Math.round((rect.left - canvasRect.left) / canvasRect.width * 100);
        positionY.value = Math.round((rect.top - canvasRect.top) / canvasRect.height * 100);
        const wPercent = rect.width / canvasRect.width * 100;
        imageSizeSlider.value = Math.min(200, Math.max(10, wPercent));
        imageSizeValue.textContent = `${Math.round(wPercent)}%`;
        updateImageListSelection(idx);
    }

    function startDrag(e) {
        if (e.target.classList.contains('image-overlay-handle') || e.target.classList.contains('image-overlay-remove')) return;
        const overlay = e.currentTarget;
        const rect = overlay.getBoundingClientRect();
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left + canvasRect.left;
        dragOffsetY = e.clientY - rect.top + canvasRect.top;
        isDragging = true;
        const o = imageOverlays.find(o => o.element === overlay);
        if (o) selectImageOverlay(overlay, o.imageIndex);
        document.addEventListener('mousemove', doDrag);
        document.addEventListener('mouseup', stopDrag);
        e.preventDefault();
    }

    function doDrag(e) {
        if (!isDragging || !selectedImageOverlay) return;
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const overlayRect = selectedImageOverlay.getBoundingClientRect();
        let newX = e.clientX - dragOffsetX;
        let newY = e.clientY - dragOffsetY;
        newX = Math.max(0, Math.min(newX, canvasRect.width - overlayRect.width));
        newY = Math.max(0, Math.min(newY, canvasRect.height - overlayRect.height));
        selectedImageOverlay.style.left = `${newX}px`;
        selectedImageOverlay.style.top = `${newY}px`;
        positionX.value = Math.round(newX / canvasRect.width * 100);
        positionY.value = Math.round(newY / canvasRect.height * 100);
        if (pageImages[currentPageNum]) {
            const img = pageImages[currentPageNum].find(i => i.imageIndex === selectedImageIndex);
            if (img) { img.x = newX / canvasRect.width * 100; img.y = newY / canvasRect.height * 100; }
        }
    }

    function stopDrag() { isDragging = false; document.removeEventListener('mousemove', doDrag); document.removeEventListener('mouseup', stopDrag); }

    function startResize(e) {
        e.stopPropagation();
        const overlay = e.currentTarget.parentElement;
        isResizing = true;
        const o = imageOverlays.find(o => o.element === overlay);
        if (o) selectImageOverlay(overlay, o.imageIndex);
        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);
        e.preventDefault();
    }

    function doResize(e) {
        if (!isResizing || !selectedImageOverlay) return;
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const overlayRect = selectedImageOverlay.getBoundingClientRect();
        let newWidth = e.clientX - overlayRect.left + canvasRect.left;
        newWidth = Math.max(30, newWidth);
        const img = images[selectedImageIndex];
        const newHeight = newWidth * (img.height / img.width);
        selectedImageOverlay.style.width = `${newWidth}px`;
        selectedImageOverlay.style.height = `${newHeight}px`;
        const wPercent = newWidth / canvasRect.width * 100;
        imageSizeSlider.value = Math.min(200, Math.max(10, wPercent));
        imageSizeValue.textContent = `${Math.round(wPercent)}%`;
        if (pageImages[currentPageNum]) {
            const pageImg = pageImages[currentPageNum].find(i => i.imageIndex === selectedImageIndex);
            if (pageImg) { pageImg.width = wPercent; pageImg.height = newHeight / canvasRect.height * 100; }
        }
    }

    function stopResize() { isResizing = false; document.removeEventListener('mousemove', doResize); document.removeEventListener('mouseup', stopResize); }

    function updateImageSize() {
        if (!selectedImageOverlay) return;
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const wPercent = parseFloat(imageSizeSlider.value);
        imageSizeValue.textContent = `${Math.round(wPercent)}%`;
        const newWidth = (wPercent / 100) * canvasRect.width;
        const img = images[selectedImageIndex];
        const newHeight = newWidth * (img.height / img.width);
        selectedImageOverlay.style.width = `${newWidth}px`;
        selectedImageOverlay.style.height = `${newHeight}px`;
        if (pageImages[currentPageNum]) {
            const pageImg = pageImages[currentPageNum].find(i => i.imageIndex === selectedImageIndex);
            if (pageImg) { pageImg.width = wPercent; pageImg.height = newHeight / canvasRect.height * 100; }
        }
    }

    function updateImagePositionFromInputs() {
        if (!selectedImageOverlay) return;
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const xPercent = parseFloat(positionX.value);
        const yPercent = parseFloat(positionY.value);
        const overlayRect = selectedImageOverlay.getBoundingClientRect();
        let x = (xPercent / 100) * canvasRect.width;
        let y = (yPercent / 100) * canvasRect.height;
        x = Math.max(0, Math.min(x, canvasRect.width - overlayRect.width));
        y = Math.max(0, Math.min(y, canvasRect.height - overlayRect.height));
        selectedImageOverlay.style.left = `${x}px`;
        selectedImageOverlay.style.top = `${y}px`;
        if (pageImages[currentPageNum]) {
            const img = pageImages[currentPageNum].find(i => i.imageIndex === selectedImageIndex);
            if (img) { img.x = xPercent; img.y = yPercent; }
        }
    }

    function setImagePosition(xPercent, yPercent) {
        if (!selectedImageOverlay) return;
        const canvasRect = pdfCanvasContainer.getBoundingClientRect();
        const overlayRect = selectedImageOverlay.getBoundingClientRect();
        let x = (xPercent / 100) * canvasRect.width - overlayRect.width / 2;
        let y = (yPercent / 100) * canvasRect.height - overlayRect.height / 2;
        x = Math.max(0, Math.min(x, canvasRect.width - overlayRect.width));
        y = Math.max(0, Math.min(y, canvasRect.height - overlayRect.height));
        selectedImageOverlay.style.left = `${x}px`;
        selectedImageOverlay.style.top = `${y}px`;
        positionX.value = Math.round(x / canvasRect.width * 100);
        positionY.value = Math.round(y / canvasRect.height * 100);
        if (pageImages[currentPageNum]) {
            const img = pageImages[currentPageNum].find(i => i.imageIndex === selectedImageIndex);
            if (img) { img.x = x / canvasRect.width * 100; img.y = y / canvasRect.height * 100; }
        }
    }

    function removeImageOverlay(overlay) {
        const idx = imageOverlays.findIndex(o => o.element === overlay);
        if (idx === -1) return;
        const imgIdx = imageOverlays[idx].imageIndex;
        const page = imageOverlays[idx].page;
        overlay.remove();
        imageOverlays.splice(idx, 1);
        if (pageImages[page]) pageImages[page] = pageImages[page].filter(i => i.imageIndex !== imgIdx);
        if (selectedImageOverlay === overlay) { selectedImageOverlay = null; selectedImageIndex = -1; }
        imageCount.textContent = Object.values(pageImages).reduce((s, a) => s + a.length, 0);
    }

    function removeImage(id) {
        const idx = images.findIndex(i => i.id === id);
        if (idx === -1) return;
        imageOverlays.filter(o => o.imageIndex === idx).forEach(o => o.element.remove());
        imageOverlays = imageOverlays.filter(o => o.imageIndex !== idx);
        for (const page in pageImages) pageImages[page] = pageImages[page].filter(i => i.imageIndex !== idx);
        images.splice(idx, 1);
        document.querySelector(`.image-preview[data-id="${id}"]`)?.remove();
        if (selectedImageIndex === idx) { selectedImageOverlay = null; selectedImageIndex = -1; }
        else if (selectedImageIndex > idx) selectedImageIndex--;
        imageCount.textContent = Object.values(pageImages).reduce((s, a) => s + a.length, 0);
        updateImageList();
        showToast('Image removed');
    }

    function clearAllImages() {
        if (!confirm('Remove all images from the PDF?')) return;
        imageOverlays.forEach(o => o.element.remove());
        imageOverlays = [];
        pageImages = {};
        selectedImageOverlay = null;
        selectedImageIndex = -1;
        imageCount.textContent = '0';
        updateImageList();
        showToast('All images cleared');
    }

    function updateImageList() {
        imageList.innerHTML = '';
        if (!images.length) { imageList.innerHTML = '<div style="text-align:center; padding:20px; color:#6b7280;">No images added</div>'; return; }
        images.forEach((img, idx) => {
            const div = document.createElement('div');
            div.className = `image-list-item ${idx === selectedImageIndex ? 'selected' : ''}`;
            div.innerHTML = `<div class="image-list-item-preview"><img src="${img.url}"></div><div class="image-list-item-info"><div class="image-list-item-name">${img.name.substring(0, 20)}</div><div class="image-list-item-size">${formatFileSize(img.size)}</div></div><div class="image-list-item-actions"><button class="icon-btn add-img" data-idx="${idx}"><i class="fas fa-plus"></i></button><button class="icon-btn remove-img" data-idx="${idx}"><i class="fas fa-trash"></i></button></div>`;
            div.querySelector('.add-img').addEventListener('click', (e) => { e.stopPropagation(); addImageToPage(idx); });
            div.querySelector('.remove-img').addEventListener('click', (e) => { e.stopPropagation(); removeImage(img.id); });
            div.addEventListener('click', () => selectImageForEditing(img.id));
            imageList.appendChild(div);
        });
    }

    function updateImageListSelection(idx) {
        document.querySelectorAll('.image-list-item').forEach((item, i) => { if (i === idx) item.classList.add('selected'); else item.classList.remove('selected'); });
    }

    async function loadPDF(file) {
        progressContainer.style.display = 'block';
        loadingIndicator.style.display = 'block';
        progressFill.style.width = '0%';
        try {
            const arrayBuffer = await file.arrayBuffer();
            pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            totalPages = pdfDoc.numPages;
            pageCount.textContent = totalPages;
            currentPageSpan.textContent = '1';
            updatePageSelector();
            await renderPage(1);
            editorPlaceholder.style.display = 'none';
            pdfViewer.style.display = 'block';
            downloadBtn.disabled = false;
            loadingIndicator.style.display = 'none';
            progressContainer.style.display = 'none';
            showToast(`PDF loaded: ${totalPages} pages`);
        } catch (err) { showError('Failed to load PDF'); loadingIndicator.style.display = 'none'; progressContainer.style.display = 'none'; }
    }

    async function renderPage(pageNum) {
        if (!pdfDoc) return;
        currentPageNum = pageNum;
        currentPageSpan.textContent = pageNum;
        document.querySelectorAll('.page-btn').forEach((btn, i) => { if (i + 1 === pageNum) btn.classList.add('active'); else btn.classList.remove('active'); });
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        pdfCanvas.width = viewport.width;
        pdfCanvas.height = viewport.height;
        pdfCanvasContainer.style.width = `${viewport.width}px`;
        pdfCanvasContainer.style.height = `${viewport.height}px`;
        await page.render({ canvasContext: pdfCanvas.getContext('2d'), viewport }).promise;
        imageOverlays.forEach(o => o.element.remove());
        imageOverlays = imageOverlays.filter(o => o.page === pageNum);
        if (pageImages[pageNum]) {
            const canvasRect = pdfCanvasContainer.getBoundingClientRect();
            for (const imgData of pageImages[pageNum]) {
                const img = images[imgData.imageIndex];
                if (img) {
                    const overlay = createImageOverlay(img);
                    const x = (imgData.x / 100) * canvasRect.width;
                    const y = (imgData.y / 100) * canvasRect.height;
                    const w = (imgData.width / 100) * canvasRect.width;
                    const h = (imgData.height / 100) * canvasRect.height;
                    overlay.style.left = `${x}px`;
                    overlay.style.top = `${y}px`;
                    overlay.style.width = `${w}px`;
                    overlay.style.height = `${h}px`;
                    pdfCanvasContainer.appendChild(overlay);
                    imageOverlays.push({ element: overlay, imageIndex: imgData.imageIndex, page: pageNum });
                }
            }
        }
    }

    function updatePageSelector() {
        pageSelector.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${i === 1 ? 'active' : ''}`;
            btn.textContent = i;
            btn.addEventListener('click', () => renderPage(i));
            pageSelector.appendChild(btn);
        }
    }

    async function downloadModifiedPDF() {
        if (!pdfFile || !pdfDoc) return;
        progressContainer.style.display = 'block';
        progressFill.style.width = '10%';
        progressText.textContent = 'Preparing PDF...';
        try {
            const pdfBytes = await pdfFile.arrayBuffer();
            const pdfDocLib = await PDFLib.PDFDocument.load(pdfBytes);
            const pages = pdfDocLib.getPages();
            progressFill.style.width = '30%';
            for (let pageNum = 1; pageNum <= pages.length; pageNum++) {
                if (pageImages[pageNum] && pageImages[pageNum].length) {
                    const page = pages[pageNum - 1];
                    const { width, height } = page.getSize();
                    progressText.textContent = `Adding images to page ${pageNum}...`;
                    progressFill.style.width = 30 + (pageNum / pages.length * 50);
                    for (const imgData of pageImages[pageNum]) {
                        const img = images[imgData.imageIndex];
                        if (!img) continue;
                        const imgBytes = await fetch(img.url).then(res => res.arrayBuffer());
                        let embedded;
                        if (img.file.type.includes('jpeg')) embedded = await pdfDocLib.embedJpg(imgBytes);
                        else embedded = await pdfDocLib.embedPng(imgBytes);
                        const x = (imgData.x / 100) * width;
                        const y = height - (imgData.y / 100) * height - (imgData.height / 100) * height;
                        const w = (imgData.width / 100) * width;
                        const h = (imgData.height / 100) * height;
                        page.drawImage(embedded, { x, y, width: w, height: h });
                    }
                }
            }
            progressFill.style.width = '90%';
            progressText.textContent = 'Saving PDF...';
            const modifiedBytes = await pdfDocLib.save();
            const blob = new Blob([modifiedBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${pdfFile.name.replace('.pdf', '')}_with_images.pdf`;
            a.click();
            setTimeout(() => { URL.revokeObjectURL(url); progressContainer.style.display = 'none'; }, 1000);
            const totalImages = Object.values(pageImages).reduce((s, a) => s + a.length, 0);
            successModal.style.display = 'flex';
            showToast('PDF downloaded successfully!');
        } catch (err) { showError('Failed to create PDF'); progressContainer.style.display = 'none'; }
    }

    function resetApp() {
        if (!confirm('Reset all? This will clear PDF and images.')) return;
        pdfFile = null; pdfDoc = null; images = []; imageOverlays = []; pageImages = {};
        selectedImageOverlay = null; selectedImageIndex = -1; currentPageNum = 1;
        fileInput.value = ''; imageInput.value = '';
        fileInfo.classList.remove('active');
        downloadBtn.disabled = true;
        editorPlaceholder.style.display = 'flex';
        pdfViewer.style.display = 'none';
        imagePreviewContainer.innerHTML = '';
        pageSelector.innerHTML = '';
        imageList.innerHTML = '<div style="text-align:center; padding:20px; color:#6b7280;">No images added</div>';
        pageCount.textContent = '0'; imageCount.textContent = '0'; currentPageSpan.textContent = '1'; pdfSizeSpan.textContent = '0 KB';
        showToast('Reset complete');
    }

    showToast('PDF Image Editor ready - Add images to your PDF pages');