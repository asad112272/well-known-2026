pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentPdfDoc = null;
    let currentFile = null;
    let originalFileSize = 0;
    let originalPageDimensions = [];

    function showToast(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function getMarginValues() {
        return {
            top: parseInt(document.getElementById('topMargin').value) || 0,
            bottom: parseInt(document.getElementById('bottomMargin').value) || 0,
            left: parseInt(document.getElementById('leftMargin').value) || 0,
            right: parseInt(document.getElementById('rightMargin').value) || 0
        };
    }

    function calculateNewDimensions(originalWidth, originalHeight, margins) {
        const newWidth = originalWidth + margins.left + margins.right;
        const newHeight = originalHeight + margins.top + margins.bottom;
        return { width: Math.max(50, newWidth), height: Math.max(50, newHeight) };
    }

    function updateSizeInfo() {
        if (!originalPageDimensions.length) return;
        
        const margins = getMarginValues();
        const original = originalPageDimensions[0];
        const newDim = calculateNewDimensions(original.width, original.height, margins);
        
        const widthChange = ((newDim.width - original.width) / original.width * 100).toFixed(1);
        const heightChange = ((newDim.height - original.height) / original.height * 100).toFixed(1);
        
        document.getElementById('newSize').textContent = `${Math.round(newDim.width)} × ${Math.round(newDim.height)} pt`;
        document.getElementById('sizeChange').textContent = `${widthChange}% × ${heightChange}%`;
    }

    async function loadPDF(file) {
        currentFile = file;
        originalFileSize = file.size;
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);
        document.getElementById('originalSize').textContent = '-';
        
        showToast('Loading PDF...', 'info');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        currentPdfDoc = await loadingTask.promise;
        const numPages = currentPdfDoc.numPages;
        document.getElementById('pageCount').textContent = numPages;
        
        // Store original page dimensions
        originalPageDimensions = [];
        for (let i = 1; i <= Math.min(numPages, 5); i++) {
            const page = await currentPdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 1 });
            originalPageDimensions.push({
                width: viewport.width,
                height: viewport.height
            });
        }
        
        const firstPage = originalPageDimensions[0];
        document.getElementById('originalSize').textContent = firstPage ? `${Math.round(firstPage.width)} × ${Math.round(firstPage.height)} pt` : '-';
        updateSizeInfo();
        
        await renderPreview();
        
        document.getElementById('uploadSection').classList.add('hidden');
        document.getElementById('editorPanel').classList.remove('hidden');
        
        showToast(`Loaded ${numPages} page(s)`, 'success');
    }

    async function renderPreview() {
        if (!currentPdfDoc) return;
        
        const margins = getMarginValues();
        const page = await currentPdfDoc.getPage(1);
        const originalViewport = page.getViewport({ scale: 1 });
        const newDim = calculateNewDimensions(originalViewport.width, originalViewport.height, margins);
        
        // Scale for preview (max width 500px)
        const previewScale = Math.min(1, 500 / newDim.width);
        const canvas = document.getElementById('previewCanvas');
        canvas.width = newDim.width * previewScale;
        canvas.height = newDim.height * previewScale;
        const ctx = canvas.getContext('2d');
        
        // Draw white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw content area with margin indication
        const contentX = margins.left * previewScale;
        const contentY = margins.top * previewScale;
        const contentWidth = originalViewport.width * previewScale;
        const contentHeight = originalViewport.height * previewScale;
        
        // Draw margin area (light gray)
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw content area (white)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(contentX, contentY, contentWidth, contentHeight);
        
        // Render actual page content into content area
        const renderScale = originalViewport.width / originalViewport.width;
        const renderViewport = page.getViewport({ scale: renderScale * previewScale });
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = renderViewport.width;
        tempCanvas.height = renderViewport.height;
        const tempCtx = tempCanvas.getContext('2d');
        await page.render({ canvasContext: tempCtx, viewport: renderViewport }).promise;
        
        ctx.drawImage(tempCanvas, contentX, contentY, contentWidth, contentHeight);
        
        // Draw border around content area
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2;
        ctx.strokeRect(contentX, contentY, contentWidth, contentHeight);
        
        // Draw margin labels
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 10px Arial';
        if (margins.top > 10) ctx.fillText(`${margins.top} pt`, canvas.width/2 - 20, contentY/2);
        if (margins.bottom > 10) ctx.fillText(`${margins.bottom} pt`, canvas.width/2 - 20, canvas.height - contentY/2);
        if (margins.left > 10) ctx.fillText(`${margins.left} pt`, contentX/2, canvas.height/2);
        if (margins.right > 10) ctx.fillText(`${margins.right} pt`, canvas.width - contentX/2, canvas.height/2);
    }

    async function applyMargins() {
        if (!currentPdfDoc) {
            showToast('No PDF loaded', 'error');
            return;
        }
        
        const margins = getMarginValues();
        const numPages = currentPdfDoc.numPages;
        
        document.getElementById('applyBtn').disabled = true;
        document.getElementById('applyBtn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        document.getElementById('progressContainer').style.display = 'block';
        
        try {
            const { PDFDocument, rgb } = PDFLib;
            const newPdf = await PDFDocument.create();
            
            for (let i = 1; i <= numPages; i++) {
                const progress = Math.round((i / numPages) * 100);
                document.getElementById('progressFill').style.width = `${progress}%`;
                document.getElementById('progressText').textContent = `Processing page ${i} of ${numPages} (${progress}%)...`;
                
                const sourcePage = await currentPdfDoc.getPage(i);
                const originalViewport = sourcePage.getViewport({ scale: 1 });
                const newDim = calculateNewDimensions(originalViewport.width, originalViewport.height, margins);
                
                // Create new page with adjusted dimensions
                const newPage = newPdf.addPage([newDim.width, newDim.height]);
                
                // Add white background
                newPage.drawRectangle({
                    x: 0,
                    y: 0,
                    width: newDim.width,
                    height: newDim.height,
                    color: rgb(1, 1, 1)
                });
                
                // Render original page at high quality
                const renderScale = 2;
                const renderViewport = sourcePage.getViewport({ scale: renderScale });
                const canvas = document.createElement('canvas');
                canvas.width = renderViewport.width;
                canvas.height = renderViewport.height;
                const ctx = canvas.getContext('2d');
                await sourcePage.render({ canvasContext: ctx, viewport: renderViewport }).promise;
                
                // Convert to image
                const imgData = canvas.toDataURL('image/png');
                const base64 = imgData.split(',')[1];
                const pngImage = await newPdf.embedPng(base64);
                
                // Calculate where to place the content
                const contentWidth = originalViewport.width;
                const contentHeight = originalViewport.height;
                const scaleToFit = Math.min(contentWidth / pngImage.width, contentHeight / pngImage.height);
                const drawWidth = pngImage.width * scaleToFit;
                const drawHeight = pngImage.height * scaleToFit;
                const drawX = margins.left + (contentWidth - drawWidth) / 2;
                const drawY = newDim.height - margins.top - contentHeight + (contentHeight - drawHeight) / 2;
                
                newPage.drawImage(pngImage, {
                    x: margins.left,
                    y: newDim.height - margins.top - contentHeight,
                    width: contentWidth,
                    height: contentHeight
                });
                
                await new Promise(resolve => setTimeout(resolve, 5));
            }
            
            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            // Download
            const a = document.createElement('a');
            a.href = url;
            const marginStr = `margins_${margins.top}_${margins.bottom}_${margins.left}_${margins.right}`;
            const newFileName = currentFile.name.replace('.pdf', `_${marginStr}.pdf`);
            a.download = newFileName;
            a.click();
            
            setTimeout(() => URL.revokeObjectURL(url), 100);
            
            document.getElementById('progressFill').style.width = '100%';
            document.getElementById('progressText').textContent = 'Complete! Download started.';
            
            showToast(`Margins applied successfully! New PDF downloaded.`, 'success');
            
            setTimeout(() => {
                document.getElementById('progressContainer').style.display = 'none';
                document.getElementById('applyBtn').disabled = false;
                document.getElementById('applyBtn').innerHTML = '<i class="fas fa-magic"></i> Apply Margins & Download';
                document.getElementById('progressFill').style.width = '0%';
            }, 2000);
            
        } catch (error) {
            console.error('Processing error:', error);
            showToast('Error applying margins: ' + error.message, 'error');
            document.getElementById('applyBtn').disabled = false;
            document.getElementById('applyBtn').innerHTML = '<i class="fas fa-magic"></i> Apply Margins & Download';
            document.getElementById('progressContainer').style.display = 'none';
        }
    }

    function resetMargins() {
        document.getElementById('topMargin').value = 0;
        document.getElementById('bottomMargin').value = 0;
        document.getElementById('leftMargin').value = 0;
        document.getElementById('rightMargin').value = 0;
        updateSizeInfo();
        renderPreview();
        showToast('Margins reset to zero', 'info');
    }

    function resetTool() {
        currentPdfDoc = null;
        currentFile = null;
        originalFileSize = 0;
        originalPageDimensions = [];
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('editorPanel').classList.add('hidden');
        document.getElementById('pdfInput').value = '';
        document.getElementById('progressContainer').style.display = 'none';
    }

    // Event Listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', (e) => {
        if (e.target.files[0]) loadPDF(e.target.files[0]);
    });
    
    const marginInputs = ['topMargin', 'bottomMargin', 'leftMargin', 'rightMargin'];
    marginInputs.forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            updateSizeInfo();
            renderPreview();
        });
    });
    
    document.getElementById('applyPreviewBtn').addEventListener('click', () => renderPreview());
    document.getElementById('resetMarginsBtn').addEventListener('click', () => resetMargins());
    document.getElementById('applyBtn').addEventListener('click', () => applyMargins());
    document.getElementById('clearBtn').addEventListener('click', () => resetTool());
    
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('topMargin').value = btn.dataset.top || 0;
            document.getElementById('bottomMargin').value = btn.dataset.bottom || 0;
            document.getElementById('leftMargin').value = btn.dataset.left || 0;
            document.getElementById('rightMargin').value = btn.dataset.right || 0;
            updateSizeInfo();
            renderPreview();
            showToast(`Preset applied: ${btn.textContent}`, 'info');
        });
    });
    
    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropArea.classList.add('dragover');
    });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Please drop a PDF file', 'error');
    });
    
    showToast('Upload a PDF to adjust margins on all pages', 'info', 5000);