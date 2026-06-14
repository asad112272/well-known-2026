
    let tgaImages = [];
    let sortableInstance = null;
    let generatedPdfBlob = null;
    let currentFileNames = [];

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileGrid = document.getElementById('fileGrid');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileCountDisplay = document.getElementById('fileCountDisplay');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const orientationSelect = document.getElementById('orientationSelect');
    const qualitySelect = document.getElementById('qualitySelect');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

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

    function updateProgress(percent) {
        const circumference = 163.36;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) {
            progressCircleFill.style.strokeDashoffset = offset;
        }
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
    }

    // TGA Decoder - Reads TGA file and converts to canvas
    async function decodeTGA(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const buffer = e.target.result;
                    const dataView = new DataView(buffer);
                    
                    // Parse TGA header
                    const idLength = dataView.getUint8(0);
                    const colorMapType = dataView.getUint8(1);
                    const imageType = dataView.getUint8(2);
                    const colorMapStart = dataView.getUint16(3, true);
                    const colorMapLength = dataView.getUint16(5, true);
                    const colorMapDepth = dataView.getUint8(7);
                    const xOrigin = dataView.getUint16(8, true);
                    const yOrigin = dataView.getUint16(10, true);
                    const width = dataView.getUint16(12, true);
                    const height = dataView.getUint16(14, true);
                    const pixelDepth = dataView.getUint8(16);
                    const imageDesc = dataView.getUint8(17);
                    
                    const bytesPerPixel = pixelDepth / 8;
                    const hasAlpha = pixelDepth === 32;
                    
                    // Calculate data offset
                    let offset = 18 + idLength;
                    
                    // Skip color map if present
                    if (colorMapType === 1) {
                        offset += colorMapLength * (colorMapDepth / 8);
                    }
                    
                    // Read image data
                    const dataSize = width * height * bytesPerPixel;
                    const imageDataArray = new Uint8Array(buffer, offset, dataSize);
                    
                    // Create canvas
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    const imgData = ctx.createImageData(width, height);
                    
                    // Check if image is top-down or bottom-up
                    const isTopDown = (imageDesc & 0x20) !== 0;
                    
                    // Process pixels
                    for (let y = 0; y < height; y++) {
                        const srcY = isTopDown ? y : (height - 1 - y);
                        for (let x = 0; x < width; x++) {
                            const srcIdx = (srcY * width + x) * bytesPerPixel;
                            const dstIdx = (y * width + x) * 4;
                            
                            const b = imageDataArray[srcIdx];
                            const g = imageDataArray[srcIdx + 1];
                            const r = imageDataArray[srcIdx + 2];
                            const a = hasAlpha ? imageDataArray[srcIdx + 3] : 255;
                            
                            imgData.data[dstIdx] = r;
                            imgData.data[dstIdx + 1] = g;
                            imgData.data[dstIdx + 2] = b;
                            imgData.data[dstIdx + 3] = a;
                        }
                    }
                    
                    ctx.putImageData(imgData, 0, 0);
                    resolve(canvas);
                } catch(err) {
                    reject(new Error(`TGA decode failed: ${err.message}`));
                }
            };
            reader.onerror = () => reject(new Error('File read failed'));
            reader.readAsArrayBuffer(file);
        });
    }

    async function addTGAFile(file) {
        try {
            showLoading(true, `Loading ${file.name}...`);
            const canvas = await decodeTGA(file);
            const previewUrl = canvas.toDataURL('image/png');
            
            tgaImages.push({
                file: file,
                canvas: canvas,
                previewUrl: previewUrl,
                width: canvas.width,
                height: canvas.height,
                name: file.name
            });
            
            currentFileNames.push(file.name);
            showLoading(false);
            return true;
        } catch(err) {
            showLoading(false);
            showToast(`Failed to load ${file.name}: ${err.message}`, true);
            return false;
        }
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.name.toLowerCase().endsWith('.tga')
        );
        
        if (validFiles.length === 0) {
            showToast('Please select valid TGA files (.tga)', true);
            return;
        }
        
        for (const file of validFiles) {
            await addTGAFile(file);
        }
        
        if (tgaImages.length > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
            updateStats();
            showToast(`✅ Loaded ${tgaImages.length} TGA image(s)`);
            convertBtn.disabled = false;
        }
    }

    function updateStats() {
        fileCountDisplay.textContent = tgaImages.length;
        totalPagesDisplay.textContent = tgaImages.length;
    }

    function renderFileGrid() {
        fileGrid.innerHTML = '';
        tgaImages.forEach((img, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${img.previewUrl}" class="preview-img" alt="${img.name}">
                    <button class="delete-btn" data-idx="${idx}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">${img.name.length > 20 ? img.name.substring(0, 20) + '...' : img.name}<br>${img.width}×${img.height}</div>
            `;
            fileGrid.appendChild(card);
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.dataset.idx);
                tgaImages.splice(idx, 1);
                if (tgaImages.length === 0) {
                    resetToUploadArea();
                } else {
                    renderFileGrid();
                    updateStats();
                }
                showToast('Image removed');
            });
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGrid, {
            animation: 200,
            handle: '.file-card',
            onEnd: () => {
                const newOrder = [];
                const cards = fileGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const idx = parseInt(card.querySelector('.delete-btn').dataset.idx);
                    newOrder.push(tgaImages[idx]);
                });
                if (newOrder.length === tgaImages.length) {
                    tgaImages = newOrder;
                    renderFileGrid();
                }
            }
        });
    }

    function resetToUploadArea() {
        tgaImages = [];
        currentFileNames = [];
        generatedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertBtn.disabled = false;
        fileGrid.innerHTML = '';
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });
    
    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.tga,.TGA,image/tga,image/x-tga';
        input.onchange = e => { if (e.target.files.length) addNewFiles(e.target.files); };
        input.click();
    });

    convertBtn.addEventListener('click', async () => {
        if (!tgaImages.length) {
            showToast('No TGA images to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.innerHTML = 'Creating PDF...';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const pageSize = pageSizeSelect.value;
        const orientation = orientationSelect.value;
        const quality = parseFloat(qualitySelect.value);

        try {
            for (let i = 0; i < tgaImages.length; i++) {
                const percent = Math.round(((i + 0.5) / tgaImages.length) * 100);
                updateProgress(percent);
                progressMsg.innerHTML = `Processing image ${i + 1}/${tgaImages.length}...`;

                const img = tgaImages[i];
                const canvas = img.canvas;
                const imgData = canvas.toDataURL('image/jpeg', quality);
                
                const imgObj = new Image();
                await new Promise((resolve) => {
                    imgObj.onload = resolve;
                    imgObj.src = imgData;
                });
                
                const pxToMm = (px) => (px / 96) * 25.4;
                let pdfWidth = pxToMm(imgObj.width);
                let pdfHeight = pxToMm(imgObj.height);
                
                if (pageSize !== 'fit') {
                    if (pageSize === 'a4') {
                        if (orientation === 'landscape') {
                            pdfWidth = 297;
                            pdfHeight = 210;
                        } else {
                            pdfWidth = 210;
                            pdfHeight = 297;
                        }
                    } else if (pageSize === 'letter') {
                        if (orientation === 'landscape') {
                            pdfWidth = 279.4;
                            pdfHeight = 215.9;
                        } else {
                            pdfWidth = 215.9;
                            pdfHeight = 279.4;
                        }
                    }
                    
                    const scale = Math.min(pdfWidth / pxToMm(imgObj.width), pdfHeight / pxToMm(imgObj.height));
                    const drawWidth = pxToMm(imgObj.width) * scale;
                    const drawHeight = pxToMm(imgObj.height) * scale;
                    const x = (pdfWidth - drawWidth) / 2;
                    const y = (pdfHeight - drawHeight) / 2;
                    
                    if (isFirstPage) {
                        pdf = new jsPDF({ orientation: orientation, unit: 'mm', format: pageSize });
                        isFirstPage = false;
                        pdf.addImage(imgData, 'JPEG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
                    } else {
                        pdf.addPage([pdfWidth, pdfHeight], orientation);
                        pdf.addImage(imgData, 'JPEG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
                    }
                } else {
                    if (isFirstPage) {
                        pdf = new jsPDF({ orientation: orientation, unit: 'mm', format: [pdfWidth, pdfHeight] });
                        isFirstPage = false;
                        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'SLOW');
                    } else {
                        pdf.addPage([pdfWidth, pdfHeight]);
                        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'SLOW');
                    }
                }
            }
            
            updateProgress(100);
            progressMsg.innerHTML = 'Saving PDF...';
            await new Promise(r => setTimeout(r, 200));
            
            generatedPdfBlob = pdf.output('blob');
            const url = URL.createObjectURL(generatedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tga_to_pdf_${Date.now()}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            
            progressArea.classList.add('hidden');
            convertedSection.classList.remove('hidden');
            showToast(`✅ PDF created! ${tgaImages.length} image(s) converted.`);
            
        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadPdfBtn.addEventListener('click', () => {
        if (generatedPdfBlob) {
            const url = URL.createObjectURL(generatedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tga_to_pdf_${Date.now()}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
        } else {
            showToast('No PDF available', true);
        }
    });

    convertAnotherBtn.addEventListener('click', () => {
        resetToUploadArea();
        showToast('Ready for new conversion');
    });

    showToast('TGA to PDF converter is ready');