
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    let filesList = [];
    let nextId = 1;

    const pdfInput = document.getElementById('pdfInput');
    const imageInput = document.getElementById('imageInput');
    const uploadPdfCard = document.getElementById('uploadPdfCard');
    const uploadImageCard = document.getElementById('uploadImageCard');
    const filesListDiv = document.getElementById('filesList');
    const fileCountSpan = document.getElementById('fileCount');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const mergeBtn = document.getElementById('mergeBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const progressFill = document.getElementById('progressFill');
    const pageSizeSelect = document.getElementById('pageSize');
    const orientationSelect = document.getElementById('orientation');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function updateProgress(percent, text) {
        progressFill.style.width = `${percent}%`;
        if (text) loadingText.textContent = text;
    }

    function showLoading(show, text = 'Processing...') {
        if (show) {
            loadingText.textContent = text;
            progressFill.style.width = '0%';
            loadingOverlay.style.display = 'flex';
        } else {
            loadingOverlay.style.display = 'none';
        }
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    function renderFilesList() {
        if (filesList.length === 0) {
            filesListDiv.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                    <p>No files added yet. Add PDFs or images above.</p>
                </div>
            `;
            fileCountSpan.textContent = '(0 files)';
            return;
        }

        fileCountSpan.textContent = `(${filesList.length} file${filesList.length !== 1 ? 's' : ''})`;
        
        filesListDiv.innerHTML = filesList.map((item, index) => `
            <div class="file-item" draggable="true" data-index="${index}">
                <div class="file-info">
                    <i class="drag-handle fas fa-grip-vertical"></i>
                    <i class="${item.type === 'pdf' ? 'fas fa-file-pdf' : 'fas fa-image'}" style="color: #dc2626;"></i>
                    <div class="file-details">
                        <div class="file-name">${escapeHtml(item.name)}</div>
                        <div class="file-size">${item.size ? formatFileSize(item.size) : 'Image'}</div>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="move-btn" onclick="moveFile(${index}, 'up')" ${index === 0 ? 'disabled style="opacity:0.3;"' : ''}><i class="fas fa-arrow-up"></i></button>
                    <button class="move-btn" onclick="moveFile(${index}, 'down')" ${index === filesList.length - 1 ? 'disabled style="opacity:0.3;"' : ''}><i class="fas fa-arrow-down"></i></button>
                    <button class="delete-btn" onclick="deleteFile(${index})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join('');
        
        const draggables = document.querySelectorAll('.file-item');
        draggables.forEach(draggable => {
            draggable.addEventListener('dragstart', handleDragStart);
            draggable.addEventListener('dragover', handleDragOver);
            draggable.addEventListener('drop', handleDrop);
        });
    }

    let draggedIndex = null;

    function handleDragStart(e) {
        draggedIndex = parseInt(e.currentTarget.getAttribute('data-index'));
        e.dataTransfer.effectAllowed = 'move';
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    function handleDrop(e) {
        e.preventDefault();
        const target = e.currentTarget;
        const dropIndex = parseInt(target.getAttribute('data-index'));
        
        if (draggedIndex !== null && draggedIndex !== dropIndex) {
            const draggedItem = filesList[draggedIndex];
            filesList.splice(draggedIndex, 1);
            filesList.splice(dropIndex, 0, draggedItem);
            renderFilesList();
        }
        draggedIndex = null;
    }

    window.moveFile = function(index, direction) {
        if (direction === 'up' && index > 0) {
            [filesList[index - 1], filesList[index]] = [filesList[index], filesList[index - 1]];
        } else if (direction === 'down' && index < filesList.length - 1) {
            [filesList[index], filesList[index + 1]] = [filesList[index + 1], filesList[index]];
        }
        renderFilesList();
    };

    window.deleteFile = function(index) {
        filesList.splice(index, 1);
        renderFilesList();
        showToast('File removed', false);
    };

    function escapeHtml(str) {
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    async function addPDFFiles(files) {
        for (let file of files) {
            if (file.type === 'application/pdf') {
                filesList.push({
                    id: nextId++,
                    file: file,
                    type: 'pdf',
                    name: file.name,
                    size: file.size
                });
                showToast(`Added ${file.name}`, false);
            } else {
                showToast(`${file.name} is not a PDF file`, true);
            }
        }
        renderFilesList();
    }

    async function addImageFiles(files) {
        for (let file of files) {
            if (file.type.startsWith('image/')) {
                const previewUrl = URL.createObjectURL(file);
                filesList.push({
                    id: nextId++,
                    file: file,
                    type: 'image',
                    name: file.name,
                    size: file.size,
                    preview: previewUrl
                });
                showToast(`Added ${file.name}`, false);
            } else {
                showToast(`${file.name} is not an image file`, true);
            }
        }
        renderFilesList();
    }

    // Calculate scaled dimensions to fit image inside page (no cropping)
    function getScaledDimensions(imgWidth, imgHeight, pageWidth, pageHeight) {
        // Calculate scale to fit image within page while preserving aspect ratio
        const scaleX = pageWidth / imgWidth;
        const scaleY = pageHeight / imgHeight;
        const scale = Math.min(scaleX, scaleY); // Use the smaller scale to ensure image fits completely
        
        const scaledWidth = imgWidth * scale;
        const scaledHeight = imgHeight * scale;
        
        // Center the image on the page
        const x = (pageWidth - scaledWidth) / 2;
        const y = (pageHeight - scaledHeight) / 2;
        
        return { x, y, scaledWidth, scaledHeight };
    }

    async function mergeAllFiles() {
        if (filesList.length === 0) {
            showToast('Please add files to merge first', true);
            return;
        }

        showLoading(true, 'Preparing to merge...');
        updateProgress(0, 'Starting merge...');

        try {
            const pageSizeSetting = pageSizeSelect.value;
            const orientation = orientationSelect.value;
            const { jsPDF } = window.jspdf;
            
            let mergedPdf = null;
            let totalPages = 0;
            
            // Count total pages first
            for (let item of filesList) {
                if (item.type === 'pdf') {
                    const arrayBuffer = await item.file.arrayBuffer();
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                    const pdfDoc = await loadingTask.promise;
                    totalPages += pdfDoc.numPages;
                } else {
                    totalPages++;
                }
            }
            
            let processedPages = 0;
            
            for (let i = 0; i < filesList.length; i++) {
                const item = filesList[i];
                updateProgress((processedPages / totalPages) * 100, `Processing ${item.name}...`);
                
                if (item.type === 'pdf') {
                    const arrayBuffer = await item.file.arrayBuffer();
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                    const pdfDoc = await loadingTask.promise;
                    
                    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
                        const page = await pdfDoc.getPage(pageNum);
                        const viewport = page.getViewport({ scale: 2.0 });
                        const canvas = document.createElement('canvas');
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        const context = canvas.getContext('2d');
                        
                        await page.render({ canvasContext: context, viewport: viewport }).promise;
                        
                        const imgData = canvas.toDataURL('image/jpeg', 0.95);
                        const originalWidth = viewport.width;
                        const originalHeight = viewport.height;
                        
                        let pageWidth, pageHeight;
                        
                        if (pageSizeSetting === 'auto') {
                            pageWidth = originalWidth;
                            pageHeight = originalHeight;
                        } else {
                            const sizeMap = {
                                a4: { portrait: [595, 842], landscape: [842, 595] },
                                letter: { portrait: [612, 792], landscape: [792, 612] },
                                legal: { portrait: [612, 1008], landscape: [1008, 612] }
                            };
                            const dims = sizeMap[pageSizeSetting][orientation];
                            pageWidth = dims[0];
                            pageHeight = dims[1];
                        }
                        
                        // For PDFs, scale to fit page if needed
                        const { x, y, scaledWidth, scaledHeight } = getScaledDimensions(
                            originalWidth, originalHeight, pageWidth, pageHeight
                        );
                        
                        if (mergedPdf === null) {
                            if (pageSizeSetting === 'auto') {
                                mergedPdf = new jsPDF({
                                    orientation: pageWidth > pageHeight ? 'landscape' : 'portrait',
                                    unit: 'pt',
                                    format: [pageWidth, pageHeight]
                                });
                            } else {
                                mergedPdf = new jsPDF({
                                    orientation: orientation,
                                    unit: 'pt',
                                    format: pageSizeSetting
                                });
                            }
                            mergedPdf.addImage(imgData, 'JPEG', x, y, scaledWidth, scaledHeight);
                        } else {
                            if (pageSizeSetting === 'auto') {
                                mergedPdf.addPage([pageWidth, pageHeight], pageWidth > pageHeight ? 'landscape' : 'portrait');
                            } else {
                                mergedPdf.addPage([pageWidth, pageHeight], orientation);
                            }
                            mergedPdf.addImage(imgData, 'JPEG', x, y, scaledWidth, scaledHeight);
                        }
                        
                        processedPages++;
                        updateProgress((processedPages / totalPages) * 100, `Processed page ${processedPages} of ${totalPages}`);
                    }
                } 
                else if (item.type === 'image') {
                    const img = new Image();
                    const imageUrl = URL.createObjectURL(item.file);
                    
                    await new Promise((resolve, reject) => {
                        img.onload = () => {
                            const originalWidth = img.width;
                            const originalHeight = img.height;
                            
                            let pageWidth, pageHeight;
                            let finalOrientation = orientation;
                            
                            if (pageSizeSetting === 'auto') {
                                // Auto: Page size exactly matches image size
                                pageWidth = originalWidth;
                                pageHeight = originalHeight;
                                finalOrientation = originalWidth > originalHeight ? 'landscape' : 'portrait';
                            } else {
                                // Fixed page size (A4, Letter, Legal)
                                const sizeMap = {
                                    a4: { portrait: [595, 842], landscape: [842, 595] },
                                    letter: { portrait: [612, 792], landscape: [792, 612] },
                                    legal: { portrait: [612, 1008], landscape: [1008, 612] }
                                };
                                const dims = sizeMap[pageSizeSetting][orientation];
                                pageWidth = dims[0];
                                pageHeight = dims[1];
                            }
                            
                            // Scale image to fit inside page while preserving aspect ratio
                            // This ensures NO CROPPING - full image is always visible
                            const { x, y, scaledWidth, scaledHeight } = getScaledDimensions(
                                originalWidth, originalHeight, pageWidth, pageHeight
                            );
                            
                            // Create new PDF page
                            if (mergedPdf === null) {
                                if (pageSizeSetting === 'auto') {
                                    mergedPdf = new jsPDF({
                                        orientation: finalOrientation,
                                        unit: 'pt',
                                        format: [pageWidth, pageHeight]
                                    });
                                } else {
                                    mergedPdf = new jsPDF({
                                        orientation: orientation,
                                        unit: 'pt',
                                        format: pageSizeSetting
                                    });
                                }
                                // Add image at scaled size, centered
                                mergedPdf.addImage(img, 'JPEG', x, y, scaledWidth, scaledHeight);
                            } else {
                                if (pageSizeSetting === 'auto') {
                                    mergedPdf.addPage([pageWidth, pageHeight], finalOrientation);
                                } else {
                                    mergedPdf.addPage([pageWidth, pageHeight], orientation);
                                }
                                mergedPdf.addImage(img, 'JPEG', x, y, scaledWidth, scaledHeight);
                            }
                            
                            URL.revokeObjectURL(imageUrl);
                            processedPages++;
                            updateProgress((processedPages / totalPages) * 100, `Processed page ${processedPages} of ${totalPages}`);
                            resolve();
                        };
                        img.onerror = (err) => {
                            console.error('Image load error:', err);
                            reject(err);
                        };
                        img.src = imageUrl;
                    });
                }
            }
            
            if (mergedPdf) {
                const fileName = `merged_document_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.pdf`;
                mergedPdf.save(fileName);
                updateProgress(100, 'Complete!');
                setTimeout(() => {
                    showLoading(false);
                    showToast(`✅ Successfully merged ${totalPages} page(s) from ${filesList.length} file(s)!`, false);
                }, 500);
            } else {
                throw new Error('No content to merge');
            }
            
        } catch (error) {
            console.error('Merge error:', error);
            showLoading(false);
            showToast('Error merging files: ' + error.message, true);
        }
    }

    // Event listeners
    uploadPdfCard.addEventListener('click', () => pdfInput.click());
    uploadImageCard.addEventListener('click', () => imageInput.click());
    
    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            addPDFFiles(Array.from(e.target.files));
            pdfInput.value = '';
        }
    });
    
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            addImageFiles(Array.from(e.target.files));
            imageInput.value = '';
        }
    });
    
    uploadPdfCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadPdfCard.style.borderColor = '#dc2626';
        uploadPdfCard.style.background = '#fee2e2';
    });
    
    uploadPdfCard.addEventListener('dragleave', () => {
        uploadPdfCard.style.borderColor = '#f87171';
        uploadPdfCard.style.background = '#fef2f2';
    });
    
    uploadPdfCard.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadPdfCard.style.borderColor = '#f87171';
        uploadPdfCard.style.background = '#fef2f2';
        const files = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/pdf');
        if (files.length) addPDFFiles(files);
    });
    
    uploadImageCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadImageCard.style.borderColor = '#dc2626';
        uploadImageCard.style.background = '#fee2e2';
    });
    
    uploadImageCard.addEventListener('dragleave', () => {
        uploadImageCard.style.borderColor = '#f87171';
        uploadImageCard.style.background = '#fef2f2';
    });
    
    uploadImageCard.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadImageCard.style.borderColor = '#f87171';
        uploadImageCard.style.background = '#fef2f2';
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        if (files.length) addImageFiles(files);
    });
    
    clearAllBtn.addEventListener('click', () => {
        if (filesList.length > 0 && confirm('Are you sure you want to clear all files?')) {
            filesList = [];
            renderFilesList();
            showToast('All files cleared', false);
        }
    });
    
    mergeBtn.addEventListener('click', mergeAllFiles);
    
    renderFilesList();