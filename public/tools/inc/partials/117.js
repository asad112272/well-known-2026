
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentFile = null;
    let pageTexts = [];
    let totalChars = 0;
    let extractedBlob = null;
    let currentMode = 'split';
    let currentFileName = '';

    function showToast(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }

    function showLoading(show, text = 'Processing...') {
        const el = document.getElementById('loadingOverlay');
        document.getElementById('loadingText').textContent = text;
        el.style.display = show ? 'flex' : 'none';
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    async function loadPDF(file) {
        currentFile = file;
        currentFileName = file.name;
        showLoading(true, 'Loading PDF...');
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);

        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        const totalPages = pdfDoc.numPages;
        document.getElementById('pageCount').textContent = totalPages;

        showLoading(true, 'Extracting text from all pages...');
        pageTexts = [];
        totalChars = 0;

        for (let i = 1; i <= totalPages; i++) {
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            let pageText = '';
            let lastY = null;
            
            for (const item of textContent.items) {
                if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                    pageText += '\n';
                }
                pageText += item.str;
                lastY = item.transform[5];
            }
            
            pageTexts.push(pageText);
            totalChars += pageText.length;
        }

        document.getElementById('totalChars').textContent = totalChars.toLocaleString();
        
        // Render preview
        renderPreview();
        
        // Hide upload section, show editor panel
        document.getElementById('uploadSection').classList.add('hidden');
        document.getElementById('editorPanel').classList.remove('hidden');
        // Hide result section if visible
        document.getElementById('resultSection').classList.remove('show');
        showLoading(false);
        showToast(`Loaded ${totalPages} page(s)`, 'success');
    }

    function renderPreview() {
        const grid = document.getElementById('pagesPreviewGrid');
        grid.innerHTML = '';
        
        for (let i = 0; i < pageTexts.length; i++) {
            const text = pageTexts[i];
            const previewText = text.substring(0, 150) + (text.length > 150 ? '...' : '');
            const charCount = text.length;
            
            const card = document.createElement('div');
            card.className = 'page-text-preview';
            card.innerHTML = `
                <div class="page-header">
                    <span class="page-title">Page ${i + 1}</span>
                    <span class="page-char-count">${charCount.toLocaleString()} chars</span>
                </div>
                <div class="page-text-sample">${escapeHtml(previewText) || '<em>No text found on this page</em>'}</div>
            `;
            grid.appendChild(card);
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    async function extractAndDownload() {
        if (!pageTexts.length) {
            showToast('No text extracted', 'error');
            return;
        }

        const mode = currentMode;
        showLoading(true, 'Creating TXT files...');
        document.getElementById('progressContainer').style.display = 'block';
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        try {
            if (mode === 'split') {
                // Create ZIP with individual page files
                const zip = new JSZip();
                for (let i = 0; i < pageTexts.length; i++) {
                    const text = pageTexts[i];
                    const fileName = `page_${String(i + 1).padStart(3, '0')}.txt`;
                    const header = `=== Page ${i + 1} ===\n\n`;
                    zip.file(fileName, header + text);
                    progressFill.style.width = `${((i + 1) / pageTexts.length) * 100}%`;
                    progressText.textContent = `Adding page ${i + 1} of ${pageTexts.length}...`;
                }
                const zipBlob = await zip.generateAsync({ type: 'blob' });
                extractedBlob = zipBlob;
                
                // Hide editor panel, show result section
                document.getElementById('editorPanel').classList.add('hidden');
                const resultSection = document.getElementById('resultSection');
                resultSection.classList.add('show');
                document.getElementById('resultMessage').innerHTML = `✅ Extracted ${pageTexts.length} pages as separate TXT files.<br>📄 Total characters: ${totalChars.toLocaleString()}<br>📦 Download as ZIP archive.`;
                showLoading(false);
                showToast('Extraction complete! Ready to download.', 'success');
            } else {
                // Single file mode
                let fullText = `=== Extracted from: ${currentFileName} ===\n`;
                fullText += `=== Total Pages: ${pageTexts.length} ===\n`;
                fullText += `=== Total Characters: ${totalChars.toLocaleString()} ===\n`;
                fullText += `=== Extraction Date: ${new Date().toLocaleString()} ===\n\n`;
                
                for (let i = 0; i < pageTexts.length; i++) {
                    fullText += `\n\n=== Page ${i + 1} ===\n\n`;
                    fullText += pageTexts[i];
                    progressFill.style.width = `${((i + 1) / pageTexts.length) * 100}%`;
                    progressText.textContent = `Processing page ${i + 1} of ${pageTexts.length}...`;
                }
                
                extractedBlob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
                
                // Hide editor panel, show result section
                document.getElementById('editorPanel').classList.add('hidden');
                const resultSection = document.getElementById('resultSection');
                resultSection.classList.add('show');
                document.getElementById('resultMessage').innerHTML = `✅ Extracted all ${pageTexts.length} pages into a single TXT file.<br>📄 Total characters: ${totalChars.toLocaleString()}`;
                showLoading(false);
                showToast('Extraction complete! Ready to download.', 'success');
            }
        } catch (err) {
            showLoading(false);
            showToast('Error: ' + err.message, 'error');
        }
        document.getElementById('progressContainer').style.display = 'none';
    }

    function downloadExtracted() {
        if (!extractedBlob) {
            showToast('No extracted files available. Please extract first.', 'error');
            return;
        }
        
        const url = URL.createObjectURL(extractedBlob);
        const a = document.createElement('a');
        if (currentMode === 'split') {
            a.download = currentFileName.replace('.pdf', '_text_pages.zip');
        } else {
            a.download = currentFileName.replace('.pdf', '_extracted_text.txt');
        }
        a.href = url;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
        showToast('Download started!', 'success');
    }

    function resetTool() {
        pdfDoc = null;
        currentFile = null;
        pageTexts = [];
        extractedBlob = null;
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('editorPanel').classList.add('hidden');
        document.getElementById('resultSection').classList.remove('show');
        document.getElementById('pdfInput').value = '';
        document.getElementById('progressContainer').style.display = 'none';
        showToast('Ready for new PDF upload', 'info');
    }

    // Event Listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', e => {
        if (e.target.files[0]) loadPDF(e.target.files[0]);
    });
    
    document.getElementById('extractBtn').addEventListener('click', extractAndDownload);
    document.getElementById('clearBtn').addEventListener('click', resetTool);
    document.getElementById('downloadResultBtn').addEventListener('click', downloadExtracted);
    document.getElementById('newExtractBtn').addEventListener('click', resetTool);
    
    // Mode selection
    document.querySelectorAll('.option-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.option-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            currentMode = card.dataset.mode;
            showToast(`Mode changed to: ${currentMode === 'split' ? 'Split by Page (ZIP with separate TXT files)' : 'Single File (One TXT file)'}`, 'info');
        });
    });
    
    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', e => { e.preventDefault(); dropArea.classList.add('dragover'); });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', e => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Please drop a PDF file', 'error');
    });
    
    showToast('Upload a PDF to extract text as TXT files', 'info', 4000);