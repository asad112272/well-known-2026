
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let currentFile = null;
    let pdfDoc = null;
    let totalPages = 0;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const sheetCountDisplay = document.getElementById('sheetCountDisplay');
    const createBookletBtn = document.getElementById('createBookletBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const createAnotherBtn = document.getElementById('createAnotherBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const layoutPreview = document.getElementById('layoutPreview');
    const signatureSize = document.getElementById('signatureSize');
    const addBlanks = document.getElementById('addBlanks');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Processing...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    // Calculate booklet page order (printer spread)
    function calculateBookletOrder(totalPagesWithBlanks) {
        const order = [];
        const sheets = totalPagesWithBlanks / 4;
        
        for (let sheet = 0; sheet < sheets; sheet++) {
            const firstPage = sheet * 4;
            const lastPage = totalPagesWithBlanks - 1 - (sheet * 2);
            const secondLastPage = totalPagesWithBlanks - 2 - (sheet * 2);
            
            // Front sheet: Right page (last), Left page (first)
            order.push(lastPage);
            order.push(firstPage);
            
            // Back sheet: Right page (second), Left page (second-last)
            order.push(firstPage + 1);
            order.push(secondLastPage);
        }
        
        return order;
    }

    function updateLayoutPreview() {
        if (!totalPages) return;
        
        let pages = totalPages;
        if (addBlanks.value === 'auto') {
            const remainder = pages % 4;
            if (remainder !== 0) {
                pages += (4 - remainder);
            }
        }
        
        const order = calculateBookletOrder(pages);
        const sheets = pages / 4;
        
        layoutPreview.innerHTML = '';
        
        for (let i = 0; i < sheets; i++) {
            const frontLeft = order[i * 4 + 1] !== undefined ? order[i * 4 + 1] + 1 : 'Blank';
            const frontRight = order[i * 4] !== undefined ? order[i * 4] + 1 : 'Blank';
            const backLeft = order[i * 4 + 2] !== undefined ? order[i * 4 + 2] + 1 : 'Blank';
            const backRight = order[i * 4 + 3] !== undefined ? order[i * 4 + 3] + 1 : 'Blank';
            
            layoutPreview.innerHTML += `
                <div class="page-slot front"><i class="fas fa-print"></i> Sheet ${i + 1}<br>Front: ${frontLeft} | ${frontRight}</div>
                <div class="page-slot back"><i class="fas fa-print"></i> Sheet ${i + 1}<br>Back: ${backLeft} | ${backRight}</div>
            `;
        }
        
        const sheetsCount = pages / 2;
        sheetCountDisplay.textContent = sheetsCount;
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            totalPages = pdfDoc.numPages;
            
            pageCountDisplay.textContent = totalPages;
            
            updateLayoutPreview();
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
            showToast(`✅ Loaded ${totalPages} page(s)`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to load PDF: ' + err.message, true);
        } finally {
            showLoading(false);
        }
    }

    async function renderPageToCanvas(pageNum, scale = 1.5) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        await page.render({ canvasContext: context, viewport }).promise;
        return { canvas, width: viewport.width, height: viewport.height };
    }

    async function createBooklet() {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }
        
        createBookletBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        try {
            let pages = totalPages;
            const addBlanksValue = addBlanks.value;
            if (addBlanksValue === 'auto') {
                const remainder = pages % 4;
                if (remainder !== 0) {
                    pages += (4 - remainder);
                }
            }
            
            const bookletOrder = calculateBookletOrder(pages);
            const totalSheets = pages / 2;
            
            progressMsg.textContent = `Creating booklet with ${pages} pages (${totalSheets} sheets)...`;
            
            const pageSizeValue = document.getElementById('pageSize').value;
            const scaleToFit = document.getElementById('scaleToFit').value;
            
            const pageWidthMM = pageSizeValue === 'a4' ? 210 : (pageSizeValue === 'letter' ? 215.9 : 215.9);
            const pageHeightMM = pageSizeValue === 'a4' ? 297 : (pageSizeValue === 'letter' ? 279.4 : 355.6);
            
            // For booklet, each sheet has 2 pages side by side
            const halfWidthMM = pageWidthMM / 2;
            
            let pdf = null;
            let isFirstSheet = true;
            
            for (let sheetIdx = 0; sheetIdx < totalSheets; sheetIdx++) {
                const percent = Math.round(((sheetIdx + 1) / totalSheets) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Processing sheet ${sheetIdx + 1} of ${totalSheets}...`;
                
                const leftPageIdx = bookletOrder[sheetIdx * 2];
                const rightPageIdx = bookletOrder[sheetIdx * 2 + 1];
                
                // Create a canvas for the full sheet (2 pages side by side)
                const sheetCanvas = document.createElement('canvas');
                sheetCanvas.width = pageWidthMM * 3.779527; // Convert mm to px (approx)
                sheetCanvas.height = pageHeightMM * 3.779527;
                const sheetCtx = sheetCanvas.getContext('2d');
                
                // White background
                sheetCtx.fillStyle = '#ffffff';
                sheetCtx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
                
                // Render left page
                if (leftPageIdx < totalPages) {
                    const { canvas: pageCanvas, width: pw, height: ph } = await renderPageToCanvas(leftPageIdx + 1, 1.5);
                    const targetWidth = halfWidthMM * 3.779527;
                    const targetHeight = pageHeightMM * 3.779527;
                    const scaleX = targetWidth / pw;
                    const scaleY = targetHeight / ph;
                    const scale = scaleToFit === 'fit' ? Math.min(scaleX, scaleY) : Math.min(scaleX, scaleY);
                    const drawWidth = pw * scale;
                    const drawHeight = ph * scale;
                    const x = (targetWidth - drawWidth) / 2;
                    const y = (targetHeight - drawHeight) / 2;
                    sheetCtx.drawImage(pageCanvas, x, y, drawWidth, drawHeight);
                }
                
                // Render right page
                if (rightPageIdx < totalPages) {
                    const { canvas: pageCanvas, width: pw, height: ph } = await renderPageToCanvas(rightPageIdx + 1, 1.5);
                    const targetWidth = halfWidthMM * 3.779527;
                    const targetHeight = pageHeightMM * 3.779527;
                    const scaleX = targetWidth / pw;
                    const scaleY = targetHeight / ph;
                    const scale = scaleToFit === 'fit' ? Math.min(scaleX, scaleY) : Math.min(scaleX, scaleY);
                    const drawWidth = pw * scale;
                    const drawHeight = ph * scale;
                    const x = halfWidthMM * 3.779527 + (targetWidth - drawWidth) / 2;
                    const y = (targetHeight - drawHeight) / 2;
                    sheetCtx.drawImage(pageCanvas, x, y, drawWidth, drawHeight);
                }
                
                // Convert to image and add to PDF
                const imgData = sheetCanvas.toDataURL('image/jpeg', 0.9);
                
                if (isFirstSheet) {
                    pdf = new jsPDF({ unit: 'mm', format: pageSizeValue, orientation: 'portrait' });
                    isFirstSheet = false;
                } else {
                    pdf.addPage();
                }
                
                pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMM, pageHeightMM);
            }
            
            const pdfBlob = pdf.output('blob');
            window.bookletPdfBlob = pdfBlob;
            
            const bookletPages = pages;
            const bookletSheets = totalSheets;
            
            resultMessage.innerHTML = `
                <strong>Booklet Created Successfully!</strong><br>
                📄 Original pages: ${totalPages}<br>
                📖 Booklet pages: ${bookletPages}<br>
                📑 Sheets to print: ${bookletSheets}<br>
                🖨️ Print double-sided, fold, and staple!
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ Booklet created with ${bookletSheets} sheets`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to create booklet: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            createBookletBtn.disabled = false;
        }
    }

    function downloadBooklet() {
        if (window.bookletPdfBlob) {
            const url = URL.createObjectURL(window.bookletPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const newName = currentFile ? currentFile.name.replace('.pdf', '') + '_booklet.pdf' : 'booklet.pdf';
            a.download = newName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Booklet PDF downloaded! Print double-sided, fold, and staple.');
        } else {
            showToast('No booklet available. Please create first.', true);
        }
    }

    function resetToUpload() {
        currentFile = null;
        pdfDoc = null;
        totalPages = 0;
        window.bookletPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
        showToast('Ready for new PDF file');
    }

    // Event listeners
    signatureSize.addEventListener('change', updateLayoutPreview);
    addBlanks.addEventListener('change', updateLayoutPreview);
    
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

    createBookletBtn.addEventListener('click', createBooklet);
    downloadBtn.addEventListener('click', downloadBooklet);
    createAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('📖 PDF Booklet Creator ready - Upload a PDF to create a print-ready booklet'); 