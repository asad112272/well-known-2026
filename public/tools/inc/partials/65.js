
    let selectedFile = null;
    let pdfBytes = null;
    let originalPageCount = 0;
    let processedPdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const resetBtn = document.getElementById('resetBtn');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const pageCount = document.getElementById('pageCount');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const pageCountInput = document.getElementById('pageCountInput');
    const positionSelect = document.getElementById('positionSelect');
    const pageNumberInput = document.getElementById('pageNumberInput');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const orientationSelect = document.getElementById('orientationSelect');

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

    function updatePageNumberMax() {
        const maxPage = originalPageCount;
        pageNumberInput.max = maxPage;
        pageNumberInput.placeholder = `1-${maxPage}`;
        if (parseInt(pageNumberInput.value) > maxPage) {
            pageNumberInput.value = maxPage;
        }
        if (parseInt(pageNumberInput.value) < 1) {
            pageNumberInput.value = 1;
        }
    }

    function handlePositionChange() {
        const position = positionSelect.value;
        if (position === 'start' || position === 'end') {
            pageNumberInput.disabled = true;
            pageNumberInput.style.opacity = '0.5';
        } else {
            pageNumberInput.disabled = false;
            pageNumberInput.style.opacity = '1';
        }
    }

    positionSelect.addEventListener('change', handlePositionChange);
    handlePositionChange();

    async function loadPDF(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return;
        }

        selectedFile = file;
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
        originalPageCount = pdfDoc.getPageCount();
        pageCount.textContent = `${originalPageCount} page(s)`;
        
        pdfBytes = arrayBuffer;
        
        fileInfo.classList.add('show');
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.remove('show');
        convertBtn.disabled = false;
        
        updatePageNumberMax();
        
        showToast(`PDF loaded: ${originalPageCount} page(s)`);
    }

    async function addBlankPages() {
        if (!selectedFile) {
            showToast('Please select a PDF file first', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.add('show');
        progressFill.style.width = '0%';
        progressMsg.textContent = 'Loading PDF...';

        try {
            const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes);
            const blankPagesCount = parseInt(pageCountInput.value) || 1;
            const position = positionSelect.value;
            let targetPage = parseInt(pageNumberInput.value) || 1;
            const pageSizeOption = pageSizeSelect.value;
            const orientation = orientationSelect.value;
            
            // Correct page dimensions in points (1 point = 1/72 inch)
            let pageWidthPoints, pageHeightPoints;
            
            if (pageSizeOption === 'A4') {
                // A4: 210mm x 297mm = 595.28pt x 841.89pt
                if (orientation === 'landscape') {
                    pageWidthPoints = 841.89;
                    pageHeightPoints = 595.28;
                } else {
                    pageWidthPoints = 595.28;
                    pageHeightPoints = 841.89;
                }
            } else if (pageSizeOption === 'Legal') {
                // Legal: 8.5in x 14in = 612pt x 1008pt
                if (orientation === 'landscape') {
                    pageWidthPoints = 1008;
                    pageHeightPoints = 612;
                } else {
                    pageWidthPoints = 612;
                    pageHeightPoints = 1008;
                }
            } else {
                // Letter: 8.5in x 11in = 612pt x 792pt
                if (orientation === 'landscape') {
                    pageWidthPoints = 792;
                    pageHeightPoints = 612;
                } else {
                    pageWidthPoints = 612;
                    pageHeightPoints = 792;
                }
            }
            
            progressFill.style.width = '20%';
            progressMsg.textContent = 'Creating blank pages...';
            
            // Create blank pages with correct dimensions
            const blankPages = [];
            for (let i = 0; i < blankPagesCount; i++) {
                const blankPage = pdfDoc.addPage([pageWidthPoints, pageHeightPoints]);
                blankPages.push(blankPage);
            }
            
            progressFill.style.width = '40%';
            progressMsg.textContent = 'Reordering pages...';
            
            const allPages = pdfDoc.getPages();
            const totalOriginalPages = allPages.length - blankPagesCount;
            
            let newPageOrder = [];
            
            if (position === 'start') {
                // Add blank pages at the beginning
                for (let i = 0; i < blankPagesCount; i++) {
                    newPageOrder.push(blankPages[i]);
                }
                for (let i = 0; i < totalOriginalPages; i++) {
                    newPageOrder.push(allPages[i]);
                }
            } 
            else if (position === 'end') {
                // Add blank pages at the end
                for (let i = 0; i < totalOriginalPages; i++) {
                    newPageOrder.push(allPages[i]);
                }
                for (let i = 0; i < blankPagesCount; i++) {
                    newPageOrder.push(blankPages[i]);
                }
            }
            else if (position === 'before') {
                // Add blank pages before the specified page
                let adjustedTarget = Math.min(targetPage, totalOriginalPages);
                adjustedTarget = Math.max(1, adjustedTarget);
                
                for (let i = 0; i < adjustedTarget - 1; i++) {
                    newPageOrder.push(allPages[i]);
                }
                for (let i = 0; i < blankPagesCount; i++) {
                    newPageOrder.push(blankPages[i]);
                }
                for (let i = adjustedTarget - 1; i < totalOriginalPages; i++) {
                    newPageOrder.push(allPages[i]);
                }
            }
            else if (position === 'after') {
                // Add blank pages after the specified page
                let adjustedTarget = Math.min(targetPage, totalOriginalPages);
                adjustedTarget = Math.max(1, adjustedTarget);
                
                for (let i = 0; i < adjustedTarget; i++) {
                    newPageOrder.push(allPages[i]);
                }
                for (let i = 0; i < blankPagesCount; i++) {
                    newPageOrder.push(blankPages[i]);
                }
                for (let i = adjustedTarget; i < totalOriginalPages; i++) {
                    newPageOrder.push(allPages[i]);
                }
            }
            
            progressFill.style.width = '60%';
            progressMsg.textContent = 'Reassembling PDF...';
            
            // Create new PDF with correct page order
            const newPdfDoc = await PDFLib.PDFDocument.create();
            
            // Copy pages in the new order
            for (let i = 0; i < newPageOrder.length; i++) {
                const page = newPageOrder[i];
                const pageIndex = allPages.indexOf(page);
                if (pageIndex !== -1) {
                    // This is an original page
                    const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageIndex]);
                    newPdfDoc.addPage(copiedPage);
                } else {
                    // This is a blank page - create a new blank page with correct size
                    const blankPage = newPdfDoc.addPage([pageWidthPoints, pageHeightPoints]);
                }
            }
            
            progressFill.style.width = '80%';
            progressMsg.textContent = 'Finalizing PDF...';
            
            const newPdfBytes = await newPdfDoc.save();
            processedPdfBlob = new Blob([newPdfBytes], { type: 'application/pdf' });
            
            progressFill.style.width = '100%';
            progressMsg.textContent = 'Complete!';
            
            setTimeout(() => {
                progressArea.classList.remove('show');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Added ${blankPagesCount} blank page(s) to your PDF.<br>Original: ${originalPageCount} pages | New: ${originalPageCount + blankPagesCount} pages`;
                convertBtn.disabled = false;
            }, 500);
            
            showToast(`✅ Added ${blankPagesCount} blank page(s) successfully`);
            
        } catch (error) {
            console.error('Error:', error);
            showToast('Error: ' + error.message, true);
            progressArea.classList.remove('show');
            convertBtn.disabled = false;
        }
    }

    function downloadPDF() {
        if (processedPdfBlob) {
            const url = URL.createObjectURL(processedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${selectedFile.name.replace(/\.pdf$/i, '')}_with_blank_pages.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please add blank pages first.', true);
        }
    }

    function resetToUploadArea() {
        selectedFile = null;
        pdfBytes = null;
        processedPdfBlob = null;
        originalPageCount = 0;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        fileInfo.classList.remove('show');
        resultSection.classList.remove('show');
        progressArea.classList.remove('show');
        convertBtn.disabled = false;
        fileInput.value = '';
        pageCountInput.value = '1';
        positionSelect.value = 'before';
        pageNumberInput.value = '1';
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

    resetBtn.addEventListener('click', resetToUploadArea);
    convertBtn.addEventListener('click', addBlankPages);
    downloadBtn.addEventListener('click', downloadPDF);

    showToast('Add Blank Page to PDF tool is ready');