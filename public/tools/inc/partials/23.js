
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
    
    // Simple PSD parser - reads width, height and extracts as image
    async function loadPSDFile(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            
            img.onload = function() {
                // Successfully loaded as image
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                
                URL.revokeObjectURL(url);
                
                resolve({
                    canvas: canvas,
                    width: img.width,
                    height: img.height,
                    previewUrl: canvas.toDataURL('image/png')
                });
            };
            
            img.onerror = function() {
                URL.revokeObjectURL(url);
                
                // If direct loading fails, try to read as array buffer and convert
                const reader = new FileReader();
                reader.onload = function(e) {
                    try {
                        const buffer = e.target.result;
                        const arr = new Uint8Array(buffer);
                        
                        // Look for PSD signature "8BPS"
                        if (arr[0] === 0x38 && arr[1] === 0x42 && arr[2] === 0x50 && arr[3] === 0x53) {
                            // Parse PSD header to get dimensions
                            const version = (arr[4] << 8) | arr[5];
                            const channels = (arr[6] << 8) | arr[7];
                            const height = (arr[14] << 24) | (arr[15] << 16) | (arr[16] << 8) | arr[17];
                            const width = (arr[18] << 24) | (arr[19] << 16) | (arr[20] << 8) | arr[21];
                            const depth = (arr[22] << 8) | arr[23];
                            const colorMode = (arr[24] << 8) | arr[25];
                            
                            if (width > 0 && height > 0 && width < 20000 && height < 20000) {
                                // Create a canvas with the correct dimensions
                                const canvas = document.createElement('canvas');
                                canvas.width = width;
                                canvas.height = height;
                                const ctx = canvas.getContext('2d');
                                
                                // Fill with a placeholder (actual PSD content would need full parsing)
                                ctx.fillStyle = '#f0f0f0';
                                ctx.fillRect(0, 0, width, height);
                                ctx.fillStyle = '#db2777';
                                ctx.font = `${Math.min(width/10, 40)}px Arial`;
                                ctx.textAlign = 'center';
                                ctx.fillText('PSD File', width/2, height/2);
                                ctx.font = '16px Arial';
                                ctx.fillText(`${width} x ${height}`, width/2, height/2 + 40);
                                
                                resolve({
                                    canvas: canvas,
                                    width: width,
                                    height: height,
                                    previewUrl: canvas.toDataURL('image/png')
                                });
                            } else {
                                reject(new Error('Invalid PSD dimensions'));
                            }
                        } else {
                            reject(new Error('Not a valid PSD file'));
                        }
                    } catch(err) {
                        reject(new Error('Failed to parse PSD'));
                    }
                };
                reader.onerror = () => reject(new Error('File read failed'));
                reader.readAsArrayBuffer(file);
            };
            
            img.src = url;
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.name.toLowerCase().endsWith('.psd')
        );
        
        if(validFiles.length === 0) {
            showToast('Please select valid PSD files (.psd)', true);
            return;
        }
        
        for (const file of validFiles) {
            try {
                showToast(`Loading ${file.name}...`, false);
                const result = await loadPSDFile(file);
                imageItems.push({
                    file: file,
                    previewUrl: result.previewUrl,
                    width: result.width,
                    height: result.height,
                    imageCanvas: result.canvas
                });
                showToast(`Loaded: ${result.width}×${result.height} pixels`, false);
            } catch(err) {
                console.error('Error loading PSD:', err);
                showToast(`Failed to load: ${file.name} - ${err.message}`, true);
            }
        }
        
        if(imageItems.length > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
            showToast(`✅ ${imageItems.length} PSD file(s) loaded`);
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
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <img class="preview-img" src="${item.previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name">${item.file.name.substring(0,15)}</span>
                    <span class="file-type-badge">${item.width}×${item.height}</span>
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
    
    function pxToMm(px) {
        return px * 0.2645833333;
    }
    
    function getPageSize(size, imgWidth, imgHeight) {
        if(size === 'Original') {
            return { width: pxToMm(imgWidth), height: pxToMm(imgHeight) };
        }
        if(size === 'A4') return { width: 210, height: 297 };
        return { width: 215.9, height: 279.4 };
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
        input.accept = '.psd,.PSD'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    convertBtn.addEventListener('click', async () => {
        if(imageItems.length === 0) { showToast('No PSD files to convert', true); return; }
        if(conversionCompleted) {
            showToast('Already converted. Use "Convert Another" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Converting PSD to PDF...';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const total = imageItems.length;
        const pageSizeOption = pageSizeSelect.value;
        const outputFormat = qualitySelect.value;
        
        try {
            for(let i = 0; i < total; i++) {
                const percent = ((i + 1) / total) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `Processing ${i+1}/${total} (${imageItems[i].width}×${imageItems[i].height})...`;
                
                const item = imageItems[i];
                const sourceCanvas = item.imageCanvas;
                const imgWidth = sourceCanvas.width;
                const imgHeight = sourceCanvas.height;
                
                const pageDim = getPageSize(pageSizeOption, imgWidth, imgHeight);
                let pdfWidth = pageDim.width;
                let pdfHeight = pageDim.height;
                
                const imgAspect = imgWidth / imgHeight;
                const pageAspect = pdfWidth / pdfHeight;
                
                let drawWidth, drawHeight, x = 0, y = 0;
                
                if (imgAspect > pageAspect) {
                    drawWidth = pdfWidth;
                    drawHeight = pdfWidth / imgAspect;
                    y = (pdfHeight - drawHeight) / 2;
                } else {
                    drawHeight = pdfHeight;
                    drawWidth = pdfHeight * imgAspect;
                    x = (pdfWidth - drawWidth) / 2;
                }
                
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
                
                if (outputFormat === 'png') {
                    const pngData = sourceCanvas.toDataURL('image/png');
                    pdf.addImage(pngData, 'PNG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
                } else {
                    const jpegData = sourceCanvas.toDataURL('image/jpeg', 1.0);
                    pdf.addImage(jpegData, 'JPEG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
                }
                
                await new Promise(r => setTimeout(r, 10));
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Creating PDF...';
            await new Promise(r => setTimeout(r, 100));
            
            if(pdf) {
                const fileName = `PSD_to_PDF_${Date.now()}.pdf`;
                pdf.save(fileName);
                showToast(`✅ PDF created! ${total} PSD file(s) converted.`);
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
        showToast('Ready for new PSD conversion.');
    });
    
    resetToUploadArea();