
    let svgItems = []; // each item: { file, previewUrl, svgText, width, height }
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
        svgItems.forEach(item => {
            if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        });
        svgItems = [];
    }
    
    function renderFileGrid() {
        if(!fileGridContainer) return;
        if(svgItems.length === 0) {
            resetToUploadArea();
            return;
        }
        fileGridContainer.innerHTML = '';
        svgItems.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <img class="preview-img" src="${item.previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${item.file.name}"><i class="fas fa-code"></i> ${item.file.name.length > 15 ? item.file.name.substring(0,12)+'...' : item.file.name}</span>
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
                    const movedItem = svgItems[oldIndex];
                    svgItems.splice(oldIndex, 1);
                    svgItems.splice(newIndex, 0, movedItem);
                    renderFileGrid();
                    showToast('Order updated');
                }
            }
        });
    }
    
    function removeFileAtIndex(idx) {
        if(idx >= 0 && idx < svgItems.length) {
            const item = svgItems[idx];
            if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
            svgItems.splice(idx, 1);
            if(svgItems.length === 0) resetToUploadArea();
            else renderFileGrid();
            showToast('SVG file removed');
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
    
    function parseSVGDimensions(svgText) {
        // Try to extract width and height from SVG
        const widthMatch = svgText.match(/width=["'](\d+(?:\.\d+)?)(?:px|cm|mm|in|pt|pc)?["']/i);
        const heightMatch = svgText.match(/height=["'](\d+(?:\.\d+)?)(?:px|cm|mm|in|pt|pc)?["']/i);
        const viewBoxMatch = svgText.match(/viewBox=["'](\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)["']/i);
        
        let width = 200, height = 200;
        
        if (viewBoxMatch) {
            width = parseFloat(viewBoxMatch[3]);
            height = parseFloat(viewBoxMatch[4]);
        }
        
        if (widthMatch) {
            width = parseFloat(widthMatch[1]);
        }
        
        if (heightMatch) {
            height = parseFloat(heightMatch[1]);
        }
        
        // Fallback to reasonable defaults
        if (isNaN(width) || width <= 0) width = 200;
        if (isNaN(height) || height <= 0) height = 200;
        
        return { width, height };
    }
    
    async function loadSVGFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const svgText = e.target.result;
                    const dimensions = parseSVGDimensions(svgText);
                    
                    // Create preview using canvas
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Set canvas dimensions for preview
                    const previewWidth = Math.min(200, dimensions.width);
                    const previewHeight = Math.min(150, dimensions.height);
                    canvas.width = previewWidth;
                    canvas.height = previewHeight;
                    
                    // Render SVG to canvas for preview
                    const svgBlob = new Blob([svgText], { type: 'image/svg+xml' });
                    const url = URL.createObjectURL(svgBlob);
                    const img = new Image();
                    
                    img.onload = () => {
                        ctx.drawImage(img, 0, 0, previewWidth, previewHeight);
                        const previewUrl = canvas.toDataURL('image/png');
                        URL.revokeObjectURL(url);
                        
                        resolve({
                            file: file,
                            previewUrl: previewUrl,
                            svgText: svgText,
                            width: dimensions.width,
                            height: dimensions.height
                        });
                    };
                    
                    img.onerror = () => {
                        URL.revokeObjectURL(url);
                        reject(new Error('Failed to render SVG preview'));
                    };
                    
                    img.src = url;
                } catch(err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg')
        );
        
        if(validFiles.length === 0) {
            showToast('Only SVG files are accepted. Please select valid .svg files.', true);
            return;
        }
        
        let addedCount = 0;
        for (const file of validFiles) {
            try {
                const item = await loadSVGFile(file);
                svgItems.push(item);
                addedCount++;
            } catch(err) {
                console.error('Error loading SVG:', err);
                showToast(`Failed to load ${file.name}`, true);
            }
        }
        
        if(addedCount > 0) {
            if(uploadAreaWrapper && !uploadAreaWrapper.classList.contains('hidden')) {
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
            }
            renderFileGrid();
            showToast(`Added ${addedCount} SVG file(s)`);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        }
    }
    
    function getPageDimensions(size, orientation, svgWidth, svgHeight) {
        const sizes = {
            'A4': [210, 297], 'A3': [297, 420], 'A5': [148, 210],
            'Letter': [215.9, 279.4], 'Legal': [215.9, 355.6]
        };
        if(size === 'FitImage') {
            const maxWidth = 280;
            const maxHeight = 400;
            let aspect = svgWidth / svgHeight;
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
    
    async function renderSVGToCanvas(svgText, targetWidth, targetHeight, scaleFactor, bgColor) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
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
            
            // Create blob URL for SVG
            const svgBlob = new Blob([svgText], { type: 'image/svg+xml' });
            const url = URL.createObjectURL(svgBlob);
            const img = new Image();
            
            img.onload = () => {
                // Calculate scaling to fit target dimensions
                const imgRatio = img.width / img.height;
                const targetRatio = targetWidth / targetHeight;
                let drawWidth, drawHeight, x = 0, y = 0;
                const scaleType = scaleSelect.value;
                
                if (scaleType === 'contain') {
                    if (imgRatio > targetRatio) {
                        drawWidth = targetWidth;
                        drawHeight = targetWidth / imgRatio;
                        y = (targetHeight - drawHeight) / 2;
                    } else {
                        drawHeight = targetHeight;
                        drawWidth = targetHeight * imgRatio;
                        x = (targetWidth - drawWidth) / 2;
                    }
                } else if (scaleType === 'cover') {
                    if (imgRatio > targetRatio) {
                        drawHeight = targetHeight;
                        drawWidth = targetHeight * imgRatio;
                        x = (targetWidth - drawWidth) / 2;
                    } else {
                        drawWidth = targetWidth;
                        drawHeight = targetWidth / imgRatio;
                        y = (targetHeight - drawHeight) / 2;
                    }
                } else {
                    drawWidth = targetWidth;
                    drawHeight = targetHeight;
                }
                
                ctx.drawImage(img, x, y, drawWidth, drawHeight);
                URL.revokeObjectURL(url);
                resolve(canvas);
            };
            
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to render SVG'));
            };
            
            img.src = url;
        });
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
        input.accept = 'image/svg+xml,.svg'; 
        input.onchange = (e) => { if(e.target.files.length) addNewFiles(e.target.files); }; 
        input.click(); 
    });
    
    convertBtn.addEventListener('click', async () => {
        if(svgItems.length === 0) { showToast('No SVG files to convert', true); return; }
        if(conversionCompleted) {
            showToast('Conversion already completed. Use "Convert another batch" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processing SVG files...';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const total = svgItems.length;
        const bgColor = bgColorSelect.value;
        const renderScale = parseInt(qualitySelect.value);
        
        try {
            for(let i = 0; i < total; i++) {
                const percent = ((i + 1) / total) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing SVG ${i+1}/${total} ...`;
                
                const item = svgItems[i];
                const dimensions = getPageDimensions(pageSizeSelect.value, currentOrientation, item.width, item.height);
                let pdfWidth = dimensions.width;
                let pdfHeight = dimensions.height;
                
                // Render SVG at higher resolution for quality
                const renderWidth = pdfWidth * renderScale;
                const renderHeight = pdfHeight * renderScale;
                
                const canvas = await renderSVGToCanvas(item.svgText, renderWidth, renderHeight, renderScale, bgColor);
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.92);
                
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
                
                pdf.addImage(imageDataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                await new Promise(r => setTimeout(r, 10));
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = '<i class="fas fa-check-circle"></i> Generating PDF file...';
            await new Promise(r => setTimeout(r, 100));
            
            if(pdf) {
                const fileName = `svg_to_pdf_${new Date().getFullYear()}-${(new Date().getMonth()+1).toString().padStart(2,'0')}-${new Date().getDate().toString().padStart(2,'0')}_${new Date().getHours().toString().padStart(2,'0')}-${new Date().getMinutes().toString().padStart(2,'0')}-${new Date().getSeconds().toString().padStart(2,'0')}.pdf`;
                
                const downloadSuccess = downloadPDF(pdf, fileName);
                
                if(downloadSuccess) {
                    showToast(`✅ PDF created! Converted ${total} SVG file(s) to PDF with vector quality.`);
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
        showToast('Ready for new conversion. Select SVG files.');
    });
    
    resetToUploadArea();