
    let imageItems = []; // each item: { file, previewUrl, imgElement, width, height }
    let sortableInstance = null;
    let currentOrientation = 'portrait';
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
    const scaleSelect = document.getElementById('scaleSelect');
    const bgColorSelect = document.getElementById('bgColorSelect');
    const portraitOption = document.getElementById('portraitOption');
    const landscapeOption = document.getElementById('landscapeOption');
    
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
        imageItems.forEach(item => {
            if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        });
        imageItems = [];
    }
    
    function renderFileGrid() {
        if(!fileGridContainer) return;
        if(imageItems.length === 0) {
            resetToUploadArea();
            return;
        }
        fileGridContainer.innerHTML = '';
        imageItems.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <img class="preview-img" src="${item.previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${item.file.name}"><i class="fas fa-icons"></i> ${item.file.name.length > 15 ? item.file.name.substring(0,12)+'...' : item.file.name}</span>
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
                    const movedItem = imageItems[oldIndex];
                    imageItems.splice(oldIndex, 1);
                    imageItems.splice(newIndex, 0, movedItem);
                    renderFileGrid();
                    showToast('Order updated');
                }
            }
        });
    }
    
    function removeFileAtIndex(idx) {
        if(idx >= 0 && idx < imageItems.length) {
            const item = imageItems[idx];
            if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
            imageItems.splice(idx, 1);
            if(imageItems.length === 0) resetToUploadArea();
            else renderFileGrid();
            showToast('ICO file removed');
        }
    }
    
    function resetToUploadArea() {
        revokePreviews();
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        progressFill.style.width = '0%';
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
    }
    
    function loadICOFile(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                // Create a canvas to extract the icon data
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                
                // Handle transparent background if needed
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                
                const previewUrl = canvas.toDataURL('image/png');
                URL.revokeObjectURL(url);
                
                resolve({
                    file: file,
                    previewUrl: previewUrl,
                    imgElement: img,
                    width: img.width,
                    height: img.height,
                    originalUrl: previewUrl
                });
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load ICO file'));
            };
            img.src = url;
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type === 'image/x-icon' || 
            f.type === 'image/vnd.microsoft.icon' || 
            f.name.toLowerCase().endsWith('.ico')
        );
        
        if(validFiles.length === 0) {
            showToast('Only ICO files are accepted. Please select valid .ico files.', true);
            return;
        }
        
        let addedCount = 0;
        for (const file of validFiles) {
            try {
                const item = await loadICOFile(file);
                imageItems.push(item);
                addedCount++;
            } catch(err) {
                console.error('Error loading ICO:', err);
                showToast(`Failed to load ${file.name}`, true);
            }
        }
        
        if(addedCount > 0) {
            if(uploadAreaWrapper && !uploadAreaWrapper.classList.contains('hidden')) {
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
            }
            renderFileGrid();
            showToast(`Added ${addedCount} ICO file(s)`);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        }
    }
    
    function getPageDimensions(size, orientation, imgWidth, imgHeight) {
        const sizes = {
            'A4': [210, 297], 'A3': [297, 420], 'A5': [148, 210],
            'Letter': [215.9, 279.4], 'Legal': [215.9, 355.6]
        };
        if(size === 'FitImage') {
            const maxWidth = 200;  // Icons are typically small, don't make them huge
            const maxHeight = 200;
            let aspect = imgWidth / imgHeight;
            let w = Math.min(maxWidth, maxHeight * aspect);
            let h = w / aspect;
            if(h > maxHeight) { h = maxHeight; w = h * aspect; }
            if(w < 20) w = 20;
            if(h < 20) h = 20;
            return { width: w, height: h };
        }
        let [w, h] = sizes[size];
        if(orientation === 'landscape') [w, h] = [h, w];
        return { width: w, height: h };
    }
    
    function processImageWithBackground(imgElement, bgColor, targetWidth, targetHeight, scaleType) {
        const canvas = document.createElement('canvas');
        let drawWidth = imgElement.width;
        let drawHeight = imgElement.height;
        let x = 0, y = 0;
        
        // Calculate scaling
        const imgRatio = imgElement.width / imgElement.height;
        const targetRatio = targetWidth / targetHeight;
        
        if (scaleType === 'contain') {
            if (imgRatio > targetRatio) {
                drawWidth = targetWidth;
                drawHeight = targetWidth / imgRatio;
                x = 0;
                y = (targetHeight - drawHeight) / 2;
            } else {
                drawHeight = targetHeight;
                drawWidth = targetHeight * imgRatio;
                x = (targetWidth - drawWidth) / 2;
                y = 0;
            }
        } else if (scaleType === 'cover') {
            if (imgRatio > targetRatio) {
                drawHeight = targetHeight;
                drawWidth = targetHeight * imgRatio;
                x = (targetWidth - drawWidth) / 2;
                y = 0;
            } else {
                drawWidth = targetWidth;
                drawHeight = targetWidth / imgRatio;
                x = 0;
                y = (targetHeight - drawHeight) / 2;
            }
        } else {
            drawWidth = targetWidth;
            drawHeight = targetHeight;
            x = 0;
            y = 0;
        }
        
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        
        // Apply background
        if (bgColor === 'white') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (bgColor === 'black') {
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.drawImage(imgElement, x, y, drawWidth, drawHeight);
        return canvas;
    }
    
    function downloadPDF(pdf, fileName) {
        try {
            pdf.save(fileName);
            return true;
        } catch (error) {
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
        input.accept = 'image/x-icon,image/vnd.microsoft.icon,.ico'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    convertBtn.addEventListener('click', async () => {
        if(imageItems.length === 0) { showToast('No ICO files to convert', true); return; }
        if(conversionCompleted) {
            showToast('Conversion already completed. Use "Convert another batch" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processing ICO files...';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const total = imageItems.length;
        const bgColor = bgColorSelect.value;
        const quality = parseFloat(qualitySelect.value);
        const scaleType = scaleSelect.value;
        
        try {
            for(let i = 0; i < total; i++) {
                const percent = ((i + 1) / total) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing icon ${i+1}/${total} ...`;
                
                const item = imageItems[i];
                
                // Reload the image to ensure it's ready
                const img = await new Promise((resolve, reject) => {
                    const image = new Image();
                    image.onload = () => resolve(image);
                    image.onerror = reject;
                    image.src = item.originalUrl;
                });
                
                const dimensions = getPageDimensions(pageSizeSelect.value, currentOrientation, img.width, img.height);
                let pdfWidth = dimensions.width;
                let pdfHeight = dimensions.height;
                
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
                
                // Process the image with background and scaling
                const processedCanvas = processImageWithBackground(img, bgColor, pdfWidth, pdfHeight, scaleType);
                const imageDataUrl = processedCanvas.toDataURL('image/jpeg', quality);
                
                pdf.addImage(imageDataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                await new Promise(r => setTimeout(r, 10));
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = '<i class="fas fa-check-circle"></i> Generating PDF file...';
            await new Promise(r => setTimeout(r, 100));
            
            if(pdf) {
                const fileName = `ico_to_pdf_${new Date().getFullYear()}-${(new Date().getMonth()+1).toString().padStart(2,'0')}-${new Date().getDate().toString().padStart(2,'0')}_${new Date().getHours().toString().padStart(2,'0')}-${new Date().getMinutes().toString().padStart(2,'0')}-${new Date().getSeconds().toString().padStart(2,'0')}.pdf`;
                
                const downloadSuccess = downloadPDF(pdf, fileName);
                
                if(downloadSuccess) {
                    showToast(`✅ PDF created! Converted ${total} ICO file(s) to PDF.`);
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
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if(sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
        showToast('Ready for new conversion. Select ICO files.');
    });
    
    resetToUploadArea();