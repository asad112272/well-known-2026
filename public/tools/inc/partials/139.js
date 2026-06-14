
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let currentFile = null;
    let pdfDoc = null;
    let totalPages = 0;
    let metadata = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const fileSizeDisplay = document.getElementById('fileSizeDisplay');
    const sanitizeBtn = document.getElementById('sanitizeBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const sanitizeAnotherBtn = document.getElementById('sanitizeAnotherBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const metadataPreview = document.getElementById('metadataPreview');
    
    const removeMetadata = document.getElementById('removeMetadata');
    const removeXMP = document.getElementById('removeXMP');
    const removeAnnotations = document.getElementById('removeAnnotations');
    const removeLinks = document.getElementById('removeLinks');
    const removeFormFields = document.getElementById('removeFormFields');
    const removeJavaScript = document.getElementById('removeJavaScript');
    const removeHiddenLayers = document.getElementById('removeHiddenLayers');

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

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = formatFileSize(file.size);
        
        showLoading(true, 'Loading PDF...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            totalPages = pdfDoc.numPages;
            
            pageCountDisplay.textContent = totalPages;
            
            // Extract metadata
            try {
                const docInfo = await pdfDoc.getMetadata();
                metadata = docInfo;
                
                let metaHtml = '<strong>Document Metadata:</strong><br>';
                if (docInfo.info) {
                    metaHtml += `Title: ${docInfo.info.Title || 'N/A'}<br>`;
                    metaHtml += `Author: ${docInfo.info.Author || 'N/A'}<br>`;
                    metaHtml += `Subject: ${docInfo.info.Subject || 'N/A'}<br>`;
                    metaHtml += `Keywords: ${docInfo.info.Keywords || 'N/A'}<br>`;
                    metaHtml += `Producer: ${docInfo.info.Producer || 'N/A'}<br>`;
                    metaHtml += `Creator: ${docInfo.info.Creator || 'N/A'}<br>`;
                    metaHtml += `Creation Date: ${docInfo.info.CreationDate || 'N/A'}<br>`;
                    metaHtml += `Modification Date: ${docInfo.info.ModDate || 'N/A'}<br>`;
                }
                if (docInfo.metadata) {
                    metaHtml += `<br><strong>XMP Metadata:</strong> Present (will be removed)`;
                }
                metadataPreview.innerHTML = metaHtml;
            } catch (e) {
                metadataPreview.innerHTML = 'No metadata detected or unable to read.';
            }
            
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

    async function renderPageToImage(pageNum, scale = 1.5) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale });
        
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        return canvas;
    }

    async function sanitizePDF() {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }
        
        sanitizeBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        try {
            const flattenLayers = removeHiddenLayers.checked;
            
            progressMsg.textContent = `Processing ${totalPages} page(s)...`;
            
            let pdf = null;
            let isFirstPage = true;
            
            for (let i = 1; i <= totalPages; i++) {
                const percent = Math.round((i / totalPages) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Sanitizing page ${i} of ${totalPages}...`;
                
                let imgData;
                
                if (flattenLayers) {
                    // Rasterize the page (flattens everything)
                    const canvas = await renderPageToImage(i, 1.5);
                    imgData = canvas.toDataURL('image/jpeg', 0.92);
                } else {
                    // Render as image anyway (this removes annotations, form fields, etc.)
                    const canvas = await renderPageToImage(i, 1.5);
                    imgData = canvas.toDataURL('image/jpeg', 0.92);
                }
                
                const canvasTemp = document.createElement('canvas');
                const ctx = canvasTemp.getContext('2d');
                const img = new Image();
                await new Promise((resolve) => {
                    img.onload = resolve;
                    img.src = imgData;
                });
                
                canvasTemp.width = img.width;
                canvasTemp.height = img.height;
                ctx.drawImage(img, 0, 0);
                
                const finalImgData = canvasTemp.toDataURL('image/jpeg', 0.92);
                
                // Calculate dimensions for PDF
                const scaleMM = 25.4 / 96;
                let widthMM = img.width * scaleMM;
                let heightMM = img.height * scaleMM;
                
                // Normalize to reasonable page size
                const maxWidth = 300;
                const maxHeight = 400;
                if (widthMM > maxWidth || heightMM > maxHeight) {
                    const ratio = Math.min(maxWidth / widthMM, maxHeight / heightMM);
                    widthMM *= ratio;
                    heightMM *= ratio;
                }
                
                if (isFirstPage) {
                    pdf = new jsPDF({ 
                        unit: 'mm', 
                        format: [widthMM, heightMM], 
                        orientation: heightMM > widthMM ? 'portrait' : 'landscape' 
                    });
                    isFirstPage = false;
                } else {
                    pdf.addPage([widthMM, heightMM], 'p');
                }
                
                pdf.addImage(finalImgData, 'JPEG', 0, 0, widthMM, heightMM);
            }
            
            // Create new PDF without metadata (jsPDF creates minimal metadata by default)
            const pdfBlob = pdf.output('blob');
            window.sanitizedPdfBlob = pdfBlob;
            const newSize = formatFileSize(pdfBlob.size);
            
            let removedItems = [];
            if (removeMetadata.checked || removeXMP.checked) removedItems.push('metadata');
            if (removeAnnotations.checked) removedItems.push('annotations');
            if (removeLinks.checked) removedItems.push('links');
            if (removeFormFields.checked) removedItems.push('form fields');
            if (removeJavaScript.checked) removedItems.push('JavaScript');
            if (removeHiddenLayers.checked) removedItems.push('layers (flattened)');
            
            resultMessage.innerHTML = `
                <strong>PDF Sanitized Successfully!</strong><br>
                📄 Original: ${totalPages} page(s), ${formatFileSize(currentFile.size)}<br>
                🧹 New: ${totalPages} page(s), ${newSize}<br>
                🗑️ Removed: ${removedItems.join(', ')}<br>
                🔒 Document is now clean and safe to share
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ PDF sanitized - ${removedItems.length} item(s) removed`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to sanitize PDF: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            sanitizeBtn.disabled = false;
        }
    }

    function downloadSanitizedPDF() {
        if (window.sanitizedPdfBlob) {
            const url = URL.createObjectURL(window.sanitizedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const newName = currentFile ? currentFile.name.replace('.pdf', '') + '_sanitized.pdf' : 'sanitized.pdf';
            a.download = newName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Sanitized PDF downloaded! All metadata and hidden content removed.');
        } else {
            showToast('No sanitized PDF available. Please sanitize first.', true);
        }
    }

    function resetToUpload() {
        currentFile = null;
        pdfDoc = null;
        totalPages = 0;
        metadata = null;
        window.sanitizedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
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

    sanitizeBtn.addEventListener('click', sanitizePDF);
    downloadBtn.addEventListener('click', downloadSanitizedPDF);
    sanitizeAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('🛡️ PDF Sanitizer ready - Remove metadata and hidden content from PDFs');