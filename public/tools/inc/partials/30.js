
    // STATE
    let imageFiles = [];
    let imagePreviews = [];
    let sortableInstance = null;
    let currentOrientation = 'portrait';
    let conversionCompleted = false;
    
    // DOM elements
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
    const scaleSelect = document.getElementById('scaleSelect');
    const bgColorSelect = document.getElementById('bgColorSelect');
    const portraitOption = document.getElementById('portraitOption');
    const landscapeOption = document.getElementById('landscapeOption');
    
    // Orientation handlers
    portraitOption.addEventListener('click', () => {
        portraitOption.classList.add('selected');
        landscapeOption.classList.remove('selected');
        currentOrientation = 'portrait';
    });
    
    landscapeOption.addEventListener('click', () => {
        landscapeOption.classList.add('selected');
        portraitOption.classList.remove('selected');
        currentOrientation = 'landscape';
    });
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '<i class="fas fa-exclamation-triangle"></i>' : '<i class="fas fa-check-circle"></i>'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
    
    function revokePreviews() {
        imagePreviews.forEach(url => URL.revokeObjectURL(url));
        imagePreviews = [];
    }
    
    function renderFileGrid() {
        if(!fileGridContainer) return;
        if(imageFiles.length === 0) {
            resetToUploadArea();
            return;
        }
        fileGridContainer.innerHTML = '';
        imageFiles.forEach((file, idx) => {
            const previewUrl = imagePreviews[idx];
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <img class="preview-img" src="${previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${file.name}"><i class="fas fa-file-image"></i> ${file.name.length > 18 ? file.name.substring(0,15)+'...' : file.name}</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i></button>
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
                    const movedFile = imageFiles[oldIndex];
                    const movedPreview = imagePreviews[oldIndex];
                    imageFiles.splice(oldIndex, 1);
                    imagePreviews.splice(oldIndex, 1);
                    imageFiles.splice(newIndex, 0, movedFile);
                    imagePreviews.splice(newIndex, 0, movedPreview);
                    renderFileGrid();
                    showToast('Order updated');
                }
            }
        });
    }
    
    function removeFileAtIndex(idx) {
        if(idx >= 0 && idx < imageFiles.length) {
            if(imagePreviews[idx]) URL.revokeObjectURL(imagePreviews[idx]);
            imageFiles.splice(idx, 1);
            imagePreviews.splice(idx, 1);
            if(imageFiles.length === 0) resetToUploadArea();
            else renderFileGrid();
            showToast('Image removed');
        }
    }
    
    function resetToUploadArea() {
        revokePreviews();
        imageFiles = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        progressFill.style.width = '0%';
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
    }
    
    function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => f.type === 'image/webp');
        if(validFiles.length === 0) {
            showToast('Only WebP files are accepted. Please select valid WebP images.', true);
            return;
        }
        
        if(validFiles.length !== files.length) {
            showToast(`${files.length - validFiles.length} file(s) skipped. Only WebP allowed.`, true);
        }
        
        const newPreviews = [];
        const newFilesArr = [];
        for(let file of validFiles) {
            newPreviews.push(URL.createObjectURL(file));
            newFilesArr.push(file);
        }
        imageFiles.push(...newFilesArr);
        imagePreviews.push(...newPreviews);
        
        if(uploadAreaWrapper && !uploadAreaWrapper.classList.contains('hidden')) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
        }
        renderFileGrid();
        showToast(`Added ${validFiles.length} WebP image(s)`);
        progressArea.classList.add('hidden');
        convertBtn.disabled = false;
        convertAnotherBtn.classList.add('hidden');
        conversionCompleted = false;
    }
    
    function getPageDimensions(size, orientation) {
        const sizes = {
            'A4': [210, 297], 'A3': [297, 420], 'A5': [148, 210],
            'Letter': [215.9, 279.4], 'Legal': [215.9, 355.6]
        };
        if(size === 'FitImage') return null;
        let [w, h] = sizes[size];
        if(orientation === 'landscape') [w, h] = [h, w];
        return { width: w, height: h };
    }
    
    // Load image safely
    async function loadImageSafely(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to load WebP image'));
            img.src = url;
        });
    }
    
    // Process WebP with background if needed
    function processWebPWithBackground(img, bgColor) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (bgColor === 'white') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        } else if (bgColor === 'black') {
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        } else {
            // transparent - just draw WebP with alpha
            ctx.drawImage(img, 0, 0);
        }
        
        return canvas;
    }
    
    // Download PDF securely
    function downloadPDF(pdf, fileName) {
        try {
            pdf.save(fileName);
            return true;
        } catch (error) {
            console.error('Save error:', error);
            try {
                const pdfBlob = pdf.output('blob');
                const blobUrl = URL.createObjectURL(pdfBlob);
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
                return true;
            } catch (fallbackError) {
                console.error('Fallback error:', fallbackError);
                return false;
            }
        }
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
        input.accept = 'image/webp'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    convertBtn.addEventListener('click', async () => {
        if(imageFiles.length === 0) { showToast('No WebP images to convert', true); return; }
        if(conversionCompleted) {
            showToast('Conversion already completed. Use "Convert another batch" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Preparing secure PDF from WebP...';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const total = imageFiles.length;
        const bgColor = bgColorSelect.value;
        
        try {
            for(let i = 0; i < total; i++) {
                const percent = ((i + 1) / total) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing WebP ${i+1}/${total} ...`;
                
                const imgUrl = imagePreviews[i];
                const img = await loadImageSafely(imgUrl);
                
                // Process WebP with selected background
                const processedCanvas = processWebPWithBackground(img, bgColor);
                const quality = parseFloat(qualitySelect.value);
                const imageDataUrl = processedCanvas.toDataURL('image/jpeg', quality);
                
                let pageDimensions = getPageDimensions(pageSizeSelect.value, currentOrientation);
                let pdfWidth, pdfHeight;
                
                if(pageSizeSelect.value === 'FitImage') {
                    const maxWidth = 280;
                    const maxHeight = 400;
                    let aspect = img.width / img.height;
                    pdfWidth = Math.min(maxWidth, maxHeight * aspect);
                    pdfHeight = pdfWidth / aspect;
                    if(pdfHeight > maxHeight) { pdfHeight = maxHeight; pdfWidth = pdfHeight * aspect; }
                    if(pdfWidth < 50) pdfWidth = 50;
                    if(pdfHeight < 50) pdfHeight = 50;
                } else {
                    pdfWidth = pageDimensions.width;
                    pdfHeight = pageDimensions.height;
                }
                
                if(isFirstPage) {
                    pdf = new jsPDF({ 
                        unit: 'mm', 
                        format: [pdfWidth, pdfHeight],
                        compress: true,
                        hotfixes: ['px_scaling']
                    });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pdfWidth, pdfHeight]);
                }
                
                const imgRatio = img.width / img.height;
                const pageRatio = pdfWidth / pdfHeight;
                let x = 0, y = 0, wImg = pdfWidth, hImg = pdfHeight;
                const scale = scaleSelect.value;
                
                if(scale === 'contain') {
                    if(imgRatio > pageRatio) { 
                        wImg = pdfWidth; 
                        hImg = pdfWidth / imgRatio; 
                        y = (pdfHeight - hImg) / 2; 
                    } else { 
                        hImg = pdfHeight; 
                        wImg = pdfHeight * imgRatio; 
                        x = (pdfWidth - wImg) / 2; 
                    }
                } else if(scale === 'cover') {
                    if(imgRatio > pageRatio) { 
                        hImg = pdfHeight; 
                        wImg = pdfHeight * imgRatio; 
                        x = (pdfWidth - wImg) / 2; 
                    } else { 
                        wImg = pdfWidth; 
                        hImg = pdfWidth / imgRatio; 
                        y = (pdfHeight - hImg) / 2; 
                    }
                } else {
                    wImg = pdfWidth; 
                    hImg = pdfHeight;
                }
                
                pdf.addImage(imageDataUrl, 'JPEG', x, y, wImg, hImg, undefined, 'FAST');
                await new Promise(r => setTimeout(r, 5));
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = '<i class="fas fa-check-circle"></i> Generating PDF file...';
            await new Promise(r => setTimeout(r, 100));
            
            if(pdf) {
                const fileName = `webp_to_pdf_${new Date().getFullYear()}-${(new Date().getMonth()+1).toString().padStart(2,'0')}-${new Date().getDate().toString().padStart(2,'0')}_${new Date().getHours().toString().padStart(2,'0')}-${new Date().getMinutes().toString().padStart(2,'0')}-${new Date().getSeconds().toString().padStart(2,'0')}.pdf`;
                
                const downloadSuccess = downloadPDF(pdf, fileName);
                
                if(downloadSuccess) {
                    showToast('✅ PDF created and downloaded successfully! WebP converted to PDF.');
                    conversionCompleted = true;
                    progressArea.classList.add('hidden');
                    convertBtn.disabled = true;
                    convertAnotherBtn.classList.remove('hidden');
                } else {
                    throw new Error('Download failed');
                }
            } else {
                throw new Error('PDF generation failed');
            }
        } catch(error) {
            console.error('Conversion error:', error);
            showToast('Error creating PDF: ' + error.message, true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });
    
    convertAnotherBtn.addEventListener('click', () => {
        revokePreviews();
        imageFiles = [];
        imagePreviews = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
        showToast('Ready for new conversion. Select WebP images.');
    });
    
    resetToUploadArea();