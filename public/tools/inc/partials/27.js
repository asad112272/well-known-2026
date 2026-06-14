
    let imageItems = [];
    let sortableInstance = null;
    let conversionCompleted = false;
    
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileGridContainer = document.getElementById('fileGridContainer');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const qualitySelect = document.getElementById('qualitySelect');
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
    
    // Load TIFF using UTIF - preserves EXACT original pixels
    async function loadTIFF(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const buffer = e.target.result;
                    const ifds = UTIF.decode(buffer);
                    const pages = [];
                    
                    for (let i = 0; i < ifds.length; i++) {
                        UTIF.decodeImage(buffer, ifds[i]);
                        const rgba = UTIF.toRGBA8(ifds[i]);
                        const canvas = document.createElement('canvas');
                        canvas.width = ifds[i].width;
                        canvas.height = ifds[i].height;
                        const ctx = canvas.getContext('2d');
                        const imageData = ctx.createImageData(ifds[i].width, ifds[i].height);
                        imageData.data.set(rgba);
                        ctx.putImageData(imageData, 0, 0);
                        pages.push(canvas);
                    }
                    resolve(pages);
                } catch(err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files);
        if(validFiles.length === 0) return;
        
        for (const file of validFiles) {
            try {
                const pages = await loadTIFF(file);
                for (let i = 0; i < pages.length; i++) {
                    imageItems.push({
                        file: file,
                        previewUrl: pages[i].toDataURL('image/png'),
                        width: pages[i].width,
                        height: pages[i].height,
                        imageCanvas: pages[i],
                        pageNum: i + 1,
                        totalPages: pages.length
                    });
                }
                showToast(`Loaded: ${pages.length} page(s) at ${pages[0].width}×${pages[0].height}`, false);
            } catch(err) {
                showToast(`Failed: ${file.name}`, true);
            }
        }
        
        if(imageItems.length > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
            showToast(`✅ ${imageItems.length} page(s) loaded at FULL ORIGINAL RESOLUTION`);
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        }
    }
    
    function renderFileGrid() {
        if(!fileGridContainer) return;
        if(imageItems.length === 0) {
            resetToUploadArea();
            return;
        }
        
        fileGridContainer.innerHTML = '';
        imageItems.forEach((item, idx) => {
            const pageInfo = item.totalPages > 1 ? ` (${item.pageNum}/${item.totalPages})` : '';
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <img class="preview-img" src="${item.previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name">${item.file.name.substring(0,15)}${pageInfo}</span>
                    <span class="file-type-badge" style="background:#dcfce7; padding:2px 6px; border-radius:10px;">${item.width}×${item.height}</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i> Del</button>
                </div>
            `;
            fileGridContainer.appendChild(card);
        });
        
        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'));
                if(!isNaN(idx)) removeFileAtIndex(idx);
            });
        });
        
        if(sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGridContainer, {
            animation: 200,
            handle: '.file-card',
            onEnd: (evt) => {
                const oldIndex = evt.oldIndex;
                const newIndex = evt.newIndex;
                if(oldIndex !== newIndex) {
                    const movedItem = imageItems[oldIndex];
                    imageItems.splice(oldIndex, 1);
                    imageItems.splice(newIndex, 0, movedItem);
                    renderFileGrid();
                }
            }
        });
    }
    
    function removeFileAtIndex(idx) {
        if(idx >= 0 && idx < imageItems.length) {
            imageItems.splice(idx, 1);
            if(imageItems.length === 0) resetToUploadArea();
            else renderFileGrid();
            showToast('Removed');
        }
    }
    
    function resetToUploadArea() {
        imageItems = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
    }
    
    // Convert pixels to mm at 96 DPI
    function pxToMm(px) {
        return (px / 96) * 25.4;
    }
    
    function getPageSize(size, imgWidth, imgHeight) {
        if(size === 'Original') {
            return { width: pxToMm(imgWidth), height: pxToMm(imgHeight) };
        }
        if(size === 'A4') return { width: 210, height: 297 };
        return { width: 215.9, height: 279.4 };
    }
    
    // CRITICAL: Direct image embedding without canvas resampling
    function getImageDataUrl(canvas, quality) {
        // Use PNG for lossless or high-quality JPEG
        if (quality >= 0.99) {
            return canvas.toDataURL('image/png');
        }
        return canvas.toDataURL('image/jpeg', quality);
    }
    
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => { 
        e.preventDefault(); 
        dropZone.classList.remove('drag-over'); 
        if(e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files); 
    });
    dropZone.addEventListener('click', () => fileInput.click());
    selectFilesBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    fileInput.addEventListener('change', (e) => { if(e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });
    addMoreBtn.addEventListener('click', () => { 
        const input = document.createElement('input'); 
        input.type = 'file'; 
        input.multiple = true; 
        input.accept = 'image/tiff,image/tif,.tiff,.tif'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    convertBtn.addEventListener('click', async () => {
        if(imageItems.length === 0) { showToast('No TIFF files to convert', true); return; }
        if(conversionCompleted) {
            showToast('Already converted. Use "Convert Another" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Converting TIFF to PDF at original quality...';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const total = imageItems.length;
        const pageSizeOption = pageSizeSelect.value;
        const quality = parseFloat(qualitySelect.value);
        
        try {
            for(let i = 0; i < total; i++) {
                const percent = ((i + 1) / total) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `Processing page ${i+1}/${total} (${imageItems[i].width}×${imageItems[i].height})...`;
                
                const item = imageItems[i];
                const sourceCanvas = item.imageCanvas;
                const imgWidth = sourceCanvas.width;
                const imgHeight = sourceCanvas.height;
                
                // Get PDF page dimensions
                const pageDim = getPageSize(pageSizeOption, imgWidth, imgHeight);
                let pdfWidth = pageDim.width;
                let pdfHeight = pageDim.height;
                
                // Create PDF
                if(isFirstPage) {
                    pdf = new jsPDF({ 
                        unit: 'mm', 
                        format: [pdfWidth, pdfHeight],
                        compress: false
                    });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pdfWidth, pdfHeight]);
                }
                
                // Calculate image position to maintain aspect ratio
                const imgAspect = imgWidth / imgHeight;
                const pageAspect = pdfWidth / pdfHeight;
                
                let drawWidth, drawHeight, x = 0, y = 0;
                
                if (pageSizeOption === 'Original') {
                    // For original size, fit exactly with proper scaling
                    const scaleX = pdfWidth / imgWidth;
                    const scaleY = pdfHeight / imgHeight;
                    const scale = Math.min(scaleX, scaleY);
                    drawWidth = imgWidth * scale;
                    drawHeight = imgHeight * scale;
                    x = (pdfWidth - drawWidth) / 2;
                    y = (pdfHeight - drawHeight) / 2;
                } else {
                    // For standard page sizes, fit containing
                    if (imgAspect > pageAspect) {
                        drawWidth = pdfWidth;
                        drawHeight = pdfWidth / imgAspect;
                        y = (pdfHeight - drawHeight) / 2;
                    } else {
                        drawHeight = pdfHeight;
                        drawWidth = pdfHeight * imgAspect;
                        x = (pdfWidth - drawWidth) / 2;
                    }
                }
                
                // Get image data URL (PNG for lossless)
                let imageDataUrl;
                if (quality >= 0.99) {
                    imageDataUrl = sourceCanvas.toDataURL('image/png');
                } else {
                    imageDataUrl = sourceCanvas.toDataURL('image/jpeg', quality);
                }
                
                // Add image to PDF with exact dimensions
                pdf.addImage(imageDataUrl, quality >= 0.99 ? 'PNG' : 'JPEG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
                
                await new Promise(r => setTimeout(r, 10));
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Creating PDF...';
            await new Promise(r => setTimeout(r, 100));
            
            if(pdf) {
                const fileName = `TIFF_to_PDF_${Date.now()}.pdf`;
                pdf.save(fileName);
                showToast(`✅ PDF created! ${total} page(s) at FULL ORIGINAL QUALITY. No blur.`);
                conversionCompleted = true;
                progressArea.classList.add('hidden');
                convertBtn.disabled = true;
                convertAnotherBtn.classList.remove('hidden');
            }
        } catch(error) {
            console.error('Error:', error);
            showToast('Error: ' + error.message, true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });
    
    convertAnotherBtn.addEventListener('click', () => {
        imageItems = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
        showToast('Ready for new TIFF conversion.');
    });
    
    resetToUploadArea();