
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let selectedPdf = null;
    let pdfDoc = null;
    let pageCount = 0;
    let outputPdfBlob = null;

    // DOM elements
    const pdfDropZone = document.getElementById('pdfDropZone');
    const pdfInput = document.getElementById('pdfInput');
    const selectPdfBtn = document.getElementById('selectPdfBtn');
    const pdfSelected = document.getElementById('pdfSelected');
    const pdfName = document.getElementById('pdfName');
    const pdfSize = document.getElementById('pdfSize');
    const pageInfo = document.getElementById('pageInfo');
    const processBtn = document.getElementById('processBtn');
    const resetBtn = document.getElementById('resetBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const previewGrid = document.getElementById('previewGrid');

    const customCols = document.getElementById('customCols');
    const customRows = document.getElementById('customRows');
    const pageMargin = document.getElementById('pageMargin');
    const showBorder = document.getElementById('showBorder');
    const pageOrder = document.getElementById('pageOrder');

    let currentCols = 2;
    let currentRows = 2;

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function updateProgress(percent, message) {
        progressFill.style.width = percent + '%';
        progressText.textContent = message;
    }

    function updatePreview() {
        const cols = parseInt(customCols.value) || 2;
        const rows = parseInt(customRows.value) || 2;
        currentCols = cols;
        currentRows = rows;
        
        previewGrid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        previewGrid.innerHTML = '';
        
        const totalCells = cols * rows;
        for (let i = 1; i <= totalCells; i++) {
            const cell = document.createElement('div');
            cell.className = 'preview-cell';
            cell.textContent = `Page ${i}`;
            previewGrid.appendChild(cell);
        }
    }

    function updateFromPreset(cols, rows) {
        customCols.value = cols;
        customRows.value = rows;
        updatePreview();
    }

    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const cols = parseInt(btn.dataset.cols);
            const rows = parseInt(btn.dataset.rows);
            updateFromPreset(cols, rows);
        });
    });

    customCols.addEventListener('input', updatePreview);
    customRows.addEventListener('input', updatePreview);

    async function handlePdfSelect(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return;
        }
        
        selectedPdf = file;
        pdfName.textContent = file.name;
        pdfSize.textContent = `(${formatFileSize(file.size)})`;
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pageCount = pdfDoc.numPages;
        pageInfo.textContent = `${pageCount} page(s)`;
        
        pdfSelected.classList.remove('hidden');
        processBtn.disabled = false;
        showToast(`PDF loaded: ${pageCount} pages`);
    }

    async function renderPageToImage(pageNum, scale = 1.5) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        return canvas;
    }

    async function createNUpPDF() {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }
        
        const cols = parseInt(customCols.value) || 2;
        const rows = parseInt(customRows.value) || 2;
        const margin = parseInt(pageMargin.value) || 5;
        const border = showBorder.value === 'true';
        const order = pageOrder.value;
        
        const pagesPerSheet = cols * rows;
        const totalSheets = Math.ceil(pageCount / pagesPerSheet);
        
        processBtn.disabled = true;
        progressContainer.classList.add('show');
        resultSection.classList.remove('show');
        updateProgress(0, `Creating ${totalSheets} sheet(s)...`);
        
        try {
            const { jsPDF } = window.jspdf;
            
            // Create first sheet to determine dimensions
            const firstPage = await pdfDoc.getPage(1);
            const firstViewport = firstPage.getViewport({ scale: 1 });
            const pageAspect = firstViewport.height / firstViewport.width;
            
            const pdfWidth = 210; // A4 width in mm
            const pdfHeight = 297; // A4 height in mm
            
            const cellWidth = (pdfWidth - (margin * 2)) / cols;
            const cellHeight = (pdfHeight - (margin * 2)) / rows;
            
            // Adjust cell size to maintain aspect ratio
            const targetWidth = cellWidth;
            const targetHeight = targetWidth * pageAspect;
            
            const finalCellHeight = Math.min(targetHeight, cellHeight);
            const finalCellWidth = finalCellHeight / pageAspect;
            
            const offsetX = (cellWidth - finalCellWidth) / 2;
            const offsetY = (cellHeight - finalCellHeight) / 2;
            
            let pdf = null;
            let processedSheets = 0;
            
            for (let sheet = 0; sheet < totalSheets; sheet++) {
                updateProgress((sheet / totalSheets) * 100, `Processing sheet ${sheet + 1} of ${totalSheets}...`);
                
                const pageCanvas = document.createElement('canvas');
                const tempCtx = pageCanvas.getContext('2d');
                
                if (sheet === 0) {
                    pdf = new jsPDF({
                        unit: 'mm',
                        format: 'a4',
                        orientation: 'portrait'
                    });
                } else {
                    pdf.addPage();
                }
                
                // Draw border and background
                pdf.setDrawColor(200, 200, 200);
                pdf.setFillColor(255, 255, 255);
                pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');
                
                for (let row = 0; row < rows; row++) {
                    for (let col = 0; col < cols; col++) {
                        const pageIndex = (order === 'row-major') 
                            ? sheet * pagesPerSheet + row * cols + col
                            : sheet * pagesPerSheet + col * rows + row;
                        
                        if (pageIndex >= pageCount) continue;
                        
                        const pageNum = pageIndex + 1;
                        const canvas = await renderPageToImage(pageNum, 2.0);
                        
                        const x = margin + col * cellWidth + offsetX;
                        const y = margin + row * cellHeight + offsetY;
                        
                        const imgData = canvas.toDataURL('image/jpeg', 0.9);
                        pdf.addImage(imgData, 'JPEG', x, y, finalCellWidth, finalCellHeight);
                        
                        if (border) {
                            pdf.setDrawColor(180, 180, 180);
                            pdf.setLineWidth(0.3);
                            pdf.rect(x, y, finalCellWidth, finalCellHeight);
                        }
                        
                        // Add page number
                        pdf.setFontSize(6);
                        pdf.setTextColor(150, 150, 150);
                        pdf.text(`p.${pageNum}`, x + 1, y + 4);
                    }
                }
                
                processedSheets++;
            }
            
            updateProgress(100, 'Complete!');
            outputPdfBlob = pdf.output('blob');
            
            setTimeout(() => {
                progressContainer.classList.remove('show');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Created N-Up PDF with ${totalSheets} sheet(s).<br>
                    ${pageCount} original pages arranged as ${cols}x${rows} per sheet.<br>
                    Page size: A4 | Margin: ${margin}mm | ${border ? 'With' : 'No'} borders`;
                showToast(`PDF created! ${pageCount} pages → ${totalSheets} sheets`);
            }, 500);
            
        } catch (error) {
            console.error('Error creating N-Up PDF:', error);
            showToast('Failed to create PDF: ' + error.message, true);
            progressContainer.classList.remove('show');
        } finally {
            processBtn.disabled = false;
        }
    }

    function downloadPdf() {
        if (outputPdfBlob) {
            const url = URL.createObjectURL(outputPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const cols = parseInt(customCols.value) || 2;
            const rows = parseInt(customRows.value) || 2;
            a.download = selectedPdf.name.replace('.pdf', `_${cols}x${rows}_nup.pdf`);
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded!');
        } else {
            showToast('No PDF available. Create one first.', true);
        }
    }

    function resetAll() {
        selectedPdf = null;
        pdfDoc = null;
        pageCount = 0;
        outputPdfBlob = null;
        
        pdfSelected.classList.add('hidden');
        resultSection.classList.remove('show');
        progressContainer.classList.remove('show');
        processBtn.disabled = true;
        
        pdfInput.value = '';
        customCols.value = '2';
        customRows.value = '2';
        pageMargin.value = '5';
        showBorder.value = 'true';
        updatePreview();
        
        showToast('Reset complete');
    }

    // Drag and drop setup
    pdfDropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        pdfDropZone.classList.add('drag-over');
    });
    
    pdfDropZone.addEventListener('dragleave', () => {
        pdfDropZone.classList.remove('drag-over');
    });
    
    pdfDropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        pdfDropZone.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0 && files[0].name.toLowerCase().endsWith('.pdf')) {
            handlePdfSelect(files[0]);
        } else {
            showToast('Please drop a valid PDF file', true);
        }
    });

    selectPdfBtn.addEventListener('click', () => pdfInput.click());
    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length) handlePdfSelect(e.target.files[0]);
        pdfInput.value = '';
    });

    processBtn.addEventListener('click', createNUpPDF);
    downloadPdfBtn.addEventListener('click', downloadPdf);
    resetBtn.addEventListener('click', resetAll);

    updatePreview();
    showToast('PDF N-Up Tool ready - Upload a PDF to arrange multiple pages per sheet');