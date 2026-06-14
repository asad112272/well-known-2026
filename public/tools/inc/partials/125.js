
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentFile = null;
    let processedBlob = null;
    let pageCount = 0;

    // DOM elements
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const applyBtn = document.getElementById('applyLabelsBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const processAnotherBtn = document.getElementById('processAnotherBtn');
    const pagePreviewGrid = document.getElementById('pagePreviewGrid');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const sampleLabel = document.getElementById('sampleLabel');
    
    const numberingStyle = document.getElementById('numberingStyle');
    const labelPrefix = document.getElementById('labelPrefix');
    const labelSuffix = document.getElementById('labelSuffix');
    const startPageNum = document.getElementById('startPageNum');
    const startCounter = document.getElementById('startCounter');
    const labelPosition = document.getElementById('labelPosition');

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

    function updateProgress(percent, message) {
        const circumference = 226.19;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) progressCircleFill.style.strokeDashoffset = offset;
        if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
        if (progressMsg) progressMsg.textContent = message;
    }

    function convertToRoman(num, uppercase = true) {
        const romanMap = [
            [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
            [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
        ];
        let result = '';
        let n = num;
        for (const [value, symbol] of romanMap) {
            while (n >= value) {
                result += symbol;
                n -= value;
            }
        }
        return uppercase ? result : result.toLowerCase();
    }

    function formatLabel(counter, style, prefix, suffix) {
        let numberPart = '';
        switch (style) {
            case 'arabic':
                numberPart = counter.toString();
                break;
            case 'roman-lower':
                numberPart = convertToRoman(counter, false);
                break;
            case 'roman-upper':
                numberPart = convertToRoman(counter, true);
                break;
            case 'alpha-lower':
                numberPart = String.fromCharCode(96 + counter);
                break;
            case 'alpha-upper':
                numberPart = String.fromCharCode(64 + counter);
                break;
            default:
                numberPart = counter.toString();
        }
        return prefix + numberPart + suffix;
    }

    function updateSampleLabel() {
        const style = numberingStyle.value;
        const prefix = labelPrefix.value;
        const suffix = labelSuffix.value;
        const startVal = parseInt(startCounter.value) || 1;
        const sample = formatLabel(startVal, style, prefix, suffix);
        sampleLabel.textContent = sample;
    }

    numberingStyle.addEventListener('change', updateSampleLabel);
    labelPrefix.addEventListener('input', updateSampleLabel);
    labelSuffix.addEventListener('input', updateSampleLabel);
    startCounter.addEventListener('input', updateSampleLabel);

    async function renderPagePreviews() {
        if (!pdfDoc) return;
        pagePreviewGrid.innerHTML = '';
        for (let i = 1; i <= Math.min(pdfDoc.numPages, 12); i++) {
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.2 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const card = document.createElement('div');
            card.className = 'page-card';
            card.innerHTML = `
                <div class="page-number-preview">Page ${i}</div>
                <div class="page-thumb"><img src="${canvas.toDataURL()}" style="max-width:100%; max-height:100px;"></div>
            `;
            pagePreviewGrid.appendChild(card);
        }
        if (pdfDoc.numPages > 12) {
            const more = document.createElement('div');
            more.className = 'page-card';
            more.innerHTML = `<div class="page-number-preview">+ ${pdfDoc.numPages - 12} more pages</div><div class="page-thumb"><i class="fas fa-ellipsis-h"></i></div>`;
            pagePreviewGrid.appendChild(more);
        }
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        showLoading(true, 'Loading PDF...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            pageCount = pdfDoc.numPages;
            pageCountDisplay.textContent = pageCount;
            await renderPagePreviews();
            showLoading(false);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast(`✅ Loaded ${pageCount} page(s)`);
        } catch (err) {
            showLoading(false);
            showToast('Failed to load PDF', true);
            console.error(err);
        }
    }

    async function applyLabelsToPDF() {
        if (!pdfDoc) return;
        
        applyBtn.disabled = true;
        progressArea.classList.add('show');
        updateProgress(0, 'Preparing pages...');
        
        try {
            const { jsPDF } = window.jspdf;
            const style = numberingStyle.value;
            const prefix = labelPrefix.value;
            const suffix = labelSuffix.value;
            const startFromPage = parseInt(startPageNum.value) || 1;
            let startCounterValue = parseInt(startCounter.value) || 1;
            const position = labelPosition.value;
            
            const pagesToProcess = pageCount;
            const tempCanvas = document.createElement('canvas');
            const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
            let addedPages = 0;
            
            for (let i = 1; i <= pagesToProcess; i++) {
                updateProgress((i / pagesToProcess) * 100, `Processing page ${i} of ${pagesToProcess}...`);
                
                const page = await pdfDoc.getPage(i);
                const originalViewport = page.getViewport({ scale: 2.5 });
                const canvas = document.createElement('canvas');
                canvas.width = originalViewport.width;
                canvas.height = originalViewport.height;
                const ctx = canvas.getContext('2d');
                await page.render({ canvasContext: ctx, viewport: originalViewport }).promise;
                
                let label = '';
                if (i >= startFromPage) {
                    const counter = startCounterValue + (i - startFromPage);
                    label = formatLabel(counter, style, prefix, suffix);
                } else {
                    label = formatLabel(i, 'arabic', '', '');
                }
                
                const imgWidth = 190;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                const xOffset = (210 - imgWidth) / 2;
                const yOffset = (297 - imgHeight) / 2;
                
                if (i === 1) {
                    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', xOffset, yOffset, imgWidth, imgHeight);
                } else {
                    pdf.addPage();
                    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', xOffset, yOffset, imgWidth, imgHeight);
                }
                
                if (label) {
                    pdf.setFont('helvetica', 'bold');
                    pdf.setFontSize(12);
                    pdf.setTextColor(80, 80, 80);
                    
                    let textX = 105;
                    let textY = 15;
                    switch (position) {
                        case 'top-left': textX = 15; textY = 15; break;
                        case 'top-center': textX = 105; textY = 15; pdf.setFont('helvetica', 'bold'); break;
                        case 'bottom-left': textX = 15; textY = 285; break;
                        case 'bottom-center': textX = 105; textY = 285; break;
                        case 'bottom-right': textX = 195; textY = 285; pdf.setTextColor(100,100,100); break;
                        default: textX = 105; textY = 285;
                    }
                    
                    pdf.text(label, textX, textY, { align: position.includes('center') ? 'center' : (position.includes('right') ? 'right' : 'left') });
                }
                addedPages++;
            }
            
            processedBlob = pdf.output('blob');
            updateProgress(100, 'Complete!');
            setTimeout(() => {
                progressArea.classList.remove('show');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Labels applied to ${pagesToProcess} pages. Style: ${style} | Starting from page ${startFromPage}`;
                showToast(`✅ PDF labeled successfully`);
            }, 500);
            
        } catch (err) {
            console.error(err);
            showToast('Error applying labels: ' + err.message, true);
            progressArea.classList.remove('show');
        } finally {
            applyBtn.disabled = false;
        }
    }

    function downloadPDF() {
        if (processedBlob) {
            const url = URL.createObjectURL(processedBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFile.name.replace('.pdf', '')}_labeled.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded!');
        } else {
            showToast('No labeled PDF generated yet', true);
        }
    }

    function resetToUpload() {
        pdfDoc = null;
        currentFile = null;
        processedBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.remove('show');
        fileInput.value = '';
        showToast('Ready for new PDF file');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) await loadPDF(file);
            else showToast('Please select a PDF file', true);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            const file = e.target.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) await loadPDF(file);
            else showToast('Please select a PDF file', true);
        }
        fileInput.value = '';
    });

    applyBtn.addEventListener('click', applyLabelsToPDF);
    downloadBtn.addEventListener('click', downloadPDF);
    processAnotherBtn.addEventListener('click', resetToUpload);
    
    updateSampleLabel();
    showToast('Page Labels tool ready - Customize your PDF page numbering');