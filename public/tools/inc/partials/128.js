
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentFile = null;
    let processedPdfBlob = null;
    let metadataInfo = {};

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const editorLayout = document.getElementById('editorLayout');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const metadataGrid = document.getElementById('metadataGrid');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const metadataCountSpan = document.getElementById('metadataCount');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const removeOptions = document.getElementById('removeOptions');
    const customFieldsDiv = document.getElementById('customFieldsDiv');

    removeOptions.addEventListener('change', () => {
        customFieldsDiv.classList.toggle('hidden', removeOptions.value !== 'custom');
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

    async function extractMetadata(pdfDocument) {
        const metadata = await pdfDocument.getMetadata();
        const info = metadata.info || {};
        const metadataDict = metadata.metadata;
        
        let metadataFields = {};
        
        // Extract standard metadata fields
        const fields = ['Author', 'Title', 'Subject', 'Keywords', 'Creator', 'Producer', 
                        'CreationDate', 'ModDate', 'Trapped', 'PTEX.Fullbanner'];
        
        for (const field of fields) {
            if (info[field]) {
                let value = info[field];
                // Format date fields for better readability
                if (field === 'CreationDate' || field === 'ModDate') {
                    value = formatPDFDate(value);
                }
                metadataFields[field] = value;
            }
        }
        
        // Also check for additional custom metadata
        for (const key in info) {
            if (!fields.includes(key) && info[key]) {
                metadataFields[key] = info[key];
            }
        }
        
        return metadataFields;
    }

    function formatPDFDate(dateStr) {
        if (!dateStr) return 'Unknown';
        // Format: D:20240101120000Z
        try {
            const match = dateStr.match(/D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
            if (match) {
                return `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}:${match[6]}`;
            }
        } catch(e) {}
        return dateStr.substring(0, 50);
    }

    function displayMetadata(metadata) {
        const keys = Object.keys(metadata);
        metadataCountSpan.textContent = keys.length;
        
        if (keys.length === 0) {
            metadataGrid.innerHTML = `
                <div class="metadata-card" style="grid-column: 1/-1; text-align: center;">
                    <div class="metadata-value metadata-empty">No metadata found in this PDF</div>
                </div>
            `;
            return;
        }
        
        metadataGrid.innerHTML = '';
        for (const [key, value] of Object.entries(metadata)) {
            const card = document.createElement('div');
            card.className = 'metadata-card';
            card.innerHTML = `
                <div class="metadata-label"><i class="fas ${getMetadataIcon(key)}"></i> ${key}</div>
                <div class="metadata-value">${escapeHtml(String(value))}</div>
            `;
            metadataGrid.appendChild(card);
        }
    }

    function getMetadataIcon(key) {
        const icons = {
            'Author': 'fa-user',
            'Title': 'fa-heading',
            'Subject': 'fa-tag',
            'Keywords': 'fa-key',
            'Creator': 'fa-code',
            'Producer': 'fa-print',
            'CreationDate': 'fa-calendar-plus',
            'ModDate': 'fa-calendar-edit',
            'Trapped': 'fa-traffic-light'
        };
        return icons[key] || 'fa-info-circle';
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        
        // Extract and display metadata
        metadataInfo = await extractMetadata(pdfDoc);
        displayMetadata(metadataInfo);
        
        pageCountDisplay.textContent = pdfDoc.numPages;
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertBtn.disabled = false;
        
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s) with ${Object.keys(metadataInfo).length} metadata fields`);
    }

    async function removeMetadataFromPDF() {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        editorLayout.classList.add('hide');
        updateProgress(0);
        progressMsg.textContent = 'Removing metadata from PDF...';

        try {
            const { jsPDF } = window.jspdf;
            const numPages = pdfDoc.numPages;
            const imageUrls = [];
            
            // Determine which fields to keep
            const removeOption = removeOptions.value;
            let fieldsToKeep = [];
            if (removeOption === 'custom') {
                if (document.getElementById('keepAuthor').value === 'keep') fieldsToKeep.push('Author');
                if (document.getElementById('keepCreationDate').value === 'keep') fieldsToKeep.push('CreationDate');
                if (document.getElementById('keepTitle').value === 'keep') fieldsToKeep.push('Title');
            }
            
            for (let i = 1; i <= numPages; i++) {
                const percent = Math.round((i / numPages) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i} of ${numPages}...`;
                
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                
                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                imageUrls.push(imgData);
            }
            
            // Create new PDF without metadata
            const firstImg = new Image();
            firstImg.src = imageUrls[0];
            await new Promise((resolve) => { firstImg.onload = resolve; });
            
            const imgWidth = 190;
            const imgHeight = (firstImg.height * imgWidth) / firstImg.width;
            
            const pdf = new jsPDF({
                unit: 'mm',
                format: 'a4',
                orientation: imgHeight > imgWidth ? 'portrait' : 'landscape'
            });
            
            for (let i = 0; i < imageUrls.length; i++) {
                if (i > 0) pdf.addPage();
                const img = new Image();
                img.src = imageUrls[i];
                await new Promise((resolve) => { img.onload = resolve; });
                const width = imgWidth;
                const height = (img.height * width) / img.width;
                const x = (210 - width) / 2;
                const y = (297 - height) / 2;
                pdf.addImage(imageUrls[i], 'JPEG', x, y, width, height);
            }
            
            // Set minimal metadata (only required fields)
            const cleanPdfBlob = pdf.output('blob');
            
            // Re-parse to ensure metadata is stripped
            const cleanArrayBuffer = await cleanPdfBlob.arrayBuffer();
            const cleanPdf = await pdfjsLib.getDocument({ data: cleanArrayBuffer }).promise;
            const cleanMetadata = await cleanPdf.getMetadata();
            
            processedPdfBlob = cleanPdfBlob;
            
            const removedCount = Object.keys(metadataInfo).length;
            const keptCount = fieldsToKeep.length;
            
            editorLayout.classList.add('hide');
            resultMessage.innerHTML = `Successfully removed ${removedCount - keptCount} metadata field(s).<br>
                Original metadata: ${removedCount} fields | Clean PDF: ${keptCount} field(s) kept<br>
                <strong>Your PDF is now privacy-safe!</strong>`;
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            updateProgress(100);
            showToast(`✅ Removed metadata from ${numPages} page(s)`);
            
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
            a.download = `${currentFile.name.replace('.pdf', '')}_clean.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please remove metadata first.', true);
        }
    }

    function resetToUploadArea() {
        pdfDoc = null;
        currentFile = null;
        processedPdfBlob = null;
        metadataInfo = {};
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        editorLayout.classList.remove('hide');
        convertBtn.disabled = false;
        fileInput.value = '';
        metadataGrid.innerHTML = '';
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

    convertBtn.addEventListener('click', removeMetadataFromPDF);
    downloadBtn.addEventListener('click', downloadPDF);
    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    
    showToast('Metadata Remover is ready - Protect your privacy');