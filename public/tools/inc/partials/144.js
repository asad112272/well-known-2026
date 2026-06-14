
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageImages = [];
    let currentFile = null;
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const pagesGrid = document.getElementById('pagesGrid');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const imageQuality = document.getElementById('imageQuality');
    const qualityVal = document.getElementById('qualityVal');
    const imageScale = document.getElementById('imageScale');
    const imageFormat = document.getElementById('imageFormat');
    const pageOrder = document.getElementById('pageOrder');

    imageQuality.addEventListener('input', () => {
        qualityVal.textContent = imageQuality.value;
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

    async function generatePageImage(page, index, scale, quality, format) {
        const viewport = page.getViewport({ scale: parseFloat(scale) });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
        const imageData = canvas.toDataURL(mimeType, quality / 100);
        
        // Convert dataURL to blob
        const blob = await fetch(imageData).then(res => res.blob());
        
        return {
            blob: blob,
            filename: `page_${String(index + 1).padStart(3, '0')}.${format === 'jpeg' ? 'jpg' : 'png'}`
        };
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
        
        // Generate thumbnails
        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);
            const page = await pdfDoc.getPage(i);
            
            // Generate thumbnail
            const viewport = page.getViewport({ scale: 0.3 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const thumbnail = canvas.toDataURL();
            
            pageImages.push({ pageNum: i, page: page, thumbnail: thumbnail });
            
            const card = document.createElement('div');
            card.className = 'page-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${thumbnail}" class="preview-img" alt="Page ${i}">
                    <div class="page-number">Page ${i}</div>
                </div>
                <div class="page-info">
                    <span>${i} / ${pdfDoc.numPages}</span>
                </div>
            `;
            pagesGrid.appendChild(card);
        }
        
        pageCountDisplay.textContent = pdfDoc.numPages;
        
        // Initialize sortable for page reordering
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pagesGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pagesGrid.querySelectorAll('.page-card');
                cards.forEach((card, idx) => {
                    const pageNum = parseInt(card.querySelector('.page-number').textContent.replace('Page ', ''));
                    const pageData = pageImages.find(p => p.pageNum === pageNum);
                    if (pageData) {
                        newOrder.push(pageData);
                    }
                });
                if (newOrder.length === pageImages.length) {
                    pageImages = newOrder;
                    // Update displayed page numbers
                    cards.forEach((card, idx) => {
                        const pageNumDiv = card.querySelector('.page-number');
                        pageNumDiv.textContent = `Page ${idx + 1}`;
                        const infoSpan = card.querySelector('.page-info span');
                        infoSpan.textContent = `${idx + 1} / ${pageImages.length}`;
                    });
                }
            }
        });
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertBtn.disabled = false;
        
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
    }

    async function convertToCBZ() {
        if (!pageImages.length) {
            showToast('No pages to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        const quality = parseInt(imageQuality.value);
        const scale = parseFloat(imageScale.value);
        const format = imageFormat.value;
        const order = pageOrder.value;
        
        try {
            // Determine page order
            let pagesToProcess = [...pageImages];
            if (order === 'reverse') {
                pagesToProcess = [...pagesToProcess].reverse();
            }
            
            const zip = new JSZip();
            const totalPages = pagesToProcess.length;
            
            for (let i = 0; i < totalPages; i++) {
                const percent = Math.round(((i + 1) / totalPages) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Converting page ${i + 1} of ${totalPages}...`;
                
                const pageData = pagesToProcess[i];
                const page = await pdfDoc.getPage(pageData.pageNum);
                const { blob, filename } = await generatePageImage(page, i, scale, quality, format);
                
                zip.file(filename, blob);
            }
            
            progressMsg.textContent = `Creating CBZ archive...`;
            
            const cbzBlob = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            });
            
            // Store for download
            window.cbzBlob = cbzBlob;
            window.cbzFileName = currentFile.name.replace(/\.pdf$/i, '') + '.cbz';
            
            const fileSizeMB = (cbzBlob.size / (1024 * 1024)).toFixed(2);
            resultMessage.innerHTML = `
                <strong>${window.cbzFileName}</strong><br>
                📦 Size: ${fileSizeMB} MB<br>
                📄 Pages: ${totalPages}<br>
                🖼️ Format: ${format.toUpperCase()}<br>
                ✨ Ready for comic readers (CDisplay, ComicRack, etc.)
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            progressBar.style.width = '0%';
            showToast(`✅ CBZ archive created with ${totalPages} pages`);
            
        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    }

    function downloadCBZ() {
        if (window.cbzBlob) {
            const url = URL.createObjectURL(window.cbzBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = window.cbzFileName || 'converted.cbz';
            a.click();
            URL.revokeObjectURL(url);
            showToast('CBZ file downloaded successfully!');
        } else {
            showToast('No CBZ file available. Please convert first.', true);
        }
    }

    function resetToUploadArea() {
        pdfDoc = null;
        pageImages = [];
        currentFile = null;
        window.cbzBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        convertBtn.disabled = false;
        fileInput.value = '';
        pagesGrid.innerHTML = '';
        progressBar.style.width = '0%';
        showToast('Ready for new PDF file');
    }

    // Event listeners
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

    convertBtn.addEventListener('click', convertToCBZ);
    downloadBtn.addEventListener('click', downloadCBZ);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    
    showToast('🎨 PDF to CBZ Converter ready - Upload a PDF to create comic book archives');