
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null, currentFile = null, totalPages = 0, comicImages = [], currentStyle = 'classic';

    function showToast(msg, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    async function loadPDF(file) {
        currentFile = file;
        document.getElementById('fileName').textContent = file.name;
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        totalPages = pdfDoc.numPages;
        document.getElementById('pageCount').textContent = totalPages;
        document.getElementById('fileInfo').classList.add('show');
        document.getElementById('convertBtn').disabled = false;
        
        await renderPreview(1);
        showToast(`PDF loaded! ${totalPages} page(s) ready for comic conversion`, 'success');
    }

    async function renderPreview(pageNum) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 0.8 });
        const canvas = document.getElementById('previewCanvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        
        applyComicEffect(canvas, ctx, viewport.width, viewport.height);
        canvas.style.display = 'block';
        document.getElementById('previewPlaceholder').style.display = 'none';
    }

    function applyComicEffect(canvas, ctx, width, height) {
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const contrast = parseInt(document.getElementById('contrast').value) / 100;
        
        for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i+1];
            let b = data[i+2];
            
            r = Math.min(255, Math.max(0, (r - 128) * contrast + 128));
            g = Math.min(255, Math.max(0, (g - 128) * contrast + 128));
            b = Math.min(255, Math.max(0, (b - 128) * contrast + 128));
            
            if (currentStyle === 'classic') {
                r = Math.floor(r / 85) * 85;
                g = Math.floor(g / 85) * 85;
                b = Math.floor(b / 85) * 85;
            } else if (currentStyle === 'modern') {
                r = Math.floor(r / 64) * 64;
                g = Math.floor(g / 64) * 64;
                b = Math.floor(b / 64) * 64;
            } else if (currentStyle === 'vintage') {
                r = Math.min(255, r * 1.1);
                g = Math.min(255, g * 0.95);
                b = Math.min(255, b * 0.85);
                r = Math.floor(r / 85) * 85;
                g = Math.floor(g / 85) * 85;
                b = Math.floor(b / 85) * 85;
            } else if (currentStyle === 'manga') {
                const brightness = (r + g + b) / 3;
                const threshold = 128;
                r = brightness > threshold ? 255 : 0;
                g = r;
                b = r;
            }
            
            data[i] = r;
            data[i+1] = g;
            data[i+2] = b;
        }
        ctx.putImageData(imageData, 0, 0);
        
        const borderWidth = parseInt(document.getElementById('borderWidth').value);
        if (borderWidth > 0) {
            ctx.save();
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = borderWidth;
            ctx.strokeRect(borderWidth/2, borderWidth/2, width - borderWidth, height - borderWidth);
            
            if (currentStyle === 'classic') {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = borderWidth / 2;
                ctx.strokeRect(borderWidth, borderWidth, width - borderWidth*2, height - borderWidth*2);
            }
            ctx.restore();
        }
        
        if (currentStyle === 'classic' || currentStyle === 'vintage') {
            addHalftoneEffect(ctx, width, height);
        }
    }
    
    function addHalftoneEffect(ctx, width, height) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.15;
        const dotSize = 4;
        for (let x = 0; x < width; x += dotSize * 2) {
            for (let y = 0; y < height; y += dotSize * 2) {
                ctx.beginPath();
                ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
                ctx.fillStyle = '#000000';
                ctx.fill();
            }
        }
        ctx.restore();
    }

    async function convertToComic() {
        if (!pdfDoc) {
            showToast('Please load a PDF first', 'error');
            return;
        }
        
        document.getElementById('convertBtn').disabled = true;
        document.getElementById('convertBtn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
        document.getElementById('progressContainer').style.display = 'block';
        document.getElementById('downloadPdfBtn').disabled = true;
        document.getElementById('downloadZipBtn').disabled = true;
        comicImages = [];
        
        for (let i = 1; i <= totalPages; i++) {
            const progress = Math.round((i / totalPages) * 100);
            document.getElementById('progressFill').style.width = `${progress}%`;
            document.getElementById('progressText').textContent = `Converting page ${i} of ${totalPages}...`;
            
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            await page.render({ canvasContext: ctx, viewport }).promise;
            
            applyComicEffect(canvas, ctx, viewport.width, viewport.height);
            
            comicImages.push(canvas.toDataURL('image/png'));
            
            if (i === 1) {
                const previewCanvas = document.getElementById('previewCanvas');
                previewCanvas.width = viewport.width;
                previewCanvas.height = viewport.height;
                const previewCtx = previewCanvas.getContext('2d');
                previewCtx.drawImage(canvas, 0, 0);
                previewCanvas.style.display = 'block';
                document.getElementById('previewPlaceholder').style.display = 'none';
            }
        }
        
        document.getElementById('progressFill').style.width = '100%';
        document.getElementById('progressText').textContent = 'Complete!';
        document.getElementById('downloadPdfBtn').disabled = false;
        document.getElementById('downloadZipBtn').disabled = false;
        
        setTimeout(() => {
            document.getElementById('progressContainer').style.display = 'none';
            document.getElementById('convertBtn').disabled = false;
            document.getElementById('convertBtn').innerHTML = '<i class="fas fa-magic"></i> Convert to Comic Style';
        }, 1000);
        
        showToast(`Converted ${totalPages} pages to comic style!`, 'success');
    }
    
    async function downloadAsPDF() {
        if (comicImages.length === 0) {
            showToast('No comic images to download', 'error');
            return;
        }
        
        showToast('Creating PDF...', 'info');
        const { jsPDF } = window.jspdf;
        
        // Load first image to get dimensions
        const img = new Image();
        img.src = comicImages[0];
        await new Promise(resolve => { img.onload = resolve; });
        
        const pdfWidth = img.width;
        const pdfHeight = img.height;
        
        let pdf;
        if (pdfWidth > pdfHeight) {
            pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [pdfWidth, pdfHeight] });
        } else {
            pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [pdfWidth, pdfHeight] });
        }
        
        for (let i = 0; i < comicImages.length; i++) {
            if (i > 0) pdf.addPage();
            pdf.addImage(comicImages[i], 'PNG', 0, 0, pdfWidth, pdfHeight);
        }
        
        pdf.save(currentFile.name.replace('.pdf', '_comic_style.pdf'));
        showToast('PDF downloaded successfully!', 'success');
    }
    
    async function downloadZip() {
        if (comicImages.length === 0) {
            showToast('No comic images to download', 'error');
            return;
        }
        
        const zip = new JSZip();
        for (let i = 0; i < comicImages.length; i++) {
            const base64Data = comicImages[i].split(',')[1];
            zip.file(`comic_page_${String(i+1).padStart(3, '0')}.png`, base64Data, { base64: true });
        }
        
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(zipBlob);
        link.href = url;
        link.download = currentFile.name.replace('.pdf', '_comic_images.zip');
        link.click();
        URL.revokeObjectURL(url);
        showToast('ZIP file downloaded!', 'success');
    }
    
    // Event Listeners
    document.getElementById('dropZone').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', e => { if (e.target.files[0]) loadPDF(e.target.files[0]); });
    document.getElementById('convertBtn').addEventListener('click', convertToComic);
    document.getElementById('downloadPdfBtn').addEventListener('click', downloadAsPDF);
    document.getElementById('downloadZipBtn').addEventListener('click', downloadZip);
    
    // Style selection
    document.querySelectorAll('.style-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.style-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            currentStyle = opt.dataset.style;
            if (pdfDoc) renderPreview(1);
        });
    });
    
    // Slider updates
    document.getElementById('contrast').addEventListener('input', e => {
        document.getElementById('contrastValue').textContent = `${e.target.value}%`;
        if (pdfDoc) renderPreview(1);
    });
    document.getElementById('borderWidth').addEventListener('input', e => {
        document.getElementById('borderValue').textContent = `${e.target.value}px`;
        if (pdfDoc) renderPreview(1);
    });
    
    // Drag and drop
    const dropZone = document.getElementById('dropZone');
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Please drop a PDF file', 'error');
    });
    
    showToast('Upload a PDF to transform into comic book style', 'success', 4000);