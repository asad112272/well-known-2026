
    let imagesData = [];
    let convertedDocxBlob = null;
    let currentImages = [];
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const imageGrid = document.getElementById('imageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertedSection = document.getElementById('convertedSection');
    const imageCountDisplay = document.getElementById('imageCountDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const orientationSelect = document.getElementById('orientationSelect');
    const marginTop = document.getElementById('marginTop');
    const marginRight = document.getElementById('marginRight');
    const marginBottom = document.getElementById('marginBottom');
    const marginLeft = document.getElementById('marginLeft');
    const qualitySelect = document.getElementById('qualitySelect');
    const scalingSelect = document.getElementById('scalingSelect');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Loading...') {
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

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async function loadImage(file, index) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(evt) {
                const img = new Image();
                img.onload = function() {
                    resolve({
                        id: Date.now() + index,
                        file: file,
                        name: file.name,
                        dataUrl: evt.target.result,
                        width: img.width,
                        height: img.height,
                        type: file.type,
                        size: file.size
                    });
                };
                img.src = evt.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function loadImages(files) {
        const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
        if (validFiles.length === 0) {
            showToast('Please select valid image files', true);
            return;
        }
        
        showLoading(true, 'Loading images...');
        
        const newImages = [];
        for (let i = 0; i < validFiles.length; i++) {
            const imgData = await loadImage(validFiles[i], i);
            newImages.push(imgData);
        }
        
        imagesData = [...imagesData, ...newImages];
        renderImagesGrid();
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        
        showToast(`✅ Loaded ${imagesData.length} image(s)`);
    }

    function renderImagesGrid() {
        imageGrid.innerHTML = '';
        imagesData.forEach((img, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-id', img.id);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${img.dataUrl}" class="preview-img" alt="${img.name}">
                    <button class="delete-btn" data-id="${img.id}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="image-number">
                    <span>${img.name.length > 25 ? img.name.substring(0, 22) + '...' : img.name}</span>
                    <span style="float: right;">${img.width}×${img.height}</span>
                </div>
            `;
            imageGrid.appendChild(card);
        });
        
        imageCountDisplay.textContent = imagesData.length;
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                imagesData = imagesData.filter(img => img.id !== id);
                renderImagesGrid();
                showToast('Image removed');
            });
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(imageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = imageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const id = parseInt(card.querySelector('.delete-btn').dataset.id);
                    const imgData = imagesData.find(img => img.id === id);
                    if (imgData) newOrder.push(imgData);
                });
                if (newOrder.length === imagesData.length) {
                    imagesData = newOrder;
                    renderImagesGrid();
                }
            }
        });
    }

    function getPageDimensions(pageSize, orientation) {
        const sizes = {
            'A4': { width: 8.27, height: 11.69 },
            'Letter': { width: 8.5, height: 11 },
            'Legal': { width: 8.5, height: 14 },
            'A5': { width: 5.83, height: 8.27 }
        };
        const dims = sizes[pageSize] || sizes['A4'];
        if (orientation === 'landscape') {
            return { width: dims.height, height: dims.width };
        }
        return dims;
    }

    async function convertToWord() {
        if (!imagesData.length) {
            showToast('No images to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Converting to Word document...';

        try {
            const pageSize = pageSizeSelect.value;
            const orientation = orientationSelect.value;
            const margins = {
                top: (parseFloat(marginTop.value) || 1) * 1440,
                right: (parseFloat(marginRight.value) || 1) * 1440,
                bottom: (parseFloat(marginBottom.value) || 1) * 1440,
                left: (parseFloat(marginLeft.value) || 1) * 1440
            };
            const quality = qualitySelect.value;
            const scaling = scalingSelect.value;
            
            const pageDimensions = getPageDimensions(pageSize, orientation);
            const maxWidthInches = pageDimensions.width - ((margins.left + margins.right) / 1440);
            const maxHeightInches = pageDimensions.height - ((margins.top + margins.bottom) / 1440);
            
            const children = [];
            
            for (let i = 0; i < imagesData.length; i++) {
                const img = imagesData[i];
                const percent = Math.round(((i + 1) / imagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing image ${i + 1} of ${imagesData.length}...`;
                
                const binaryString = atob(img.dataUrl.split(',')[1]);
                const bytes = new Uint8Array(binaryString.length);
                for (let j = 0; j < binaryString.length; j++) {
                    bytes[j] = binaryString.charCodeAt(j);
                }
                
                let imgWidthInches = img.width / 96;
                let imgHeightInches = img.height / 96;
                
                if (scaling === 'fit') {
                    const ratioX = maxWidthInches / imgWidthInches;
                    const ratioY = maxHeightInches / imgHeightInches;
                    const ratio = Math.min(ratioX, ratioY);
                    imgWidthInches = imgWidthInches * ratio;
                    imgHeightInches = imgHeightInches * ratio;
                } else if (scaling === 'stretch') {
                    imgWidthInches = maxWidthInches;
                    imgHeightInches = maxHeightInches;
                }
                
                const imgWidth = imgWidthInches * 96;
                const imgHeight = imgHeightInches * 96;
                
                if (i > 0) {
                    children.push(new docx.Paragraph({ children: [new docx.PageBreak()] }));
                }
                
                children.push(new docx.Paragraph({
                    children: [new docx.ImageRun({ data: bytes, transformation: { width: imgWidth, height: imgHeight } })],
                    alignment: docx.AlignmentType.CENTER,
                    spacing: { before: 0, after: 0 }
                }));
            }
            
            const doc = new docx.Document({
                sections: [{
                    properties: {
                        page: {
                            margin: margins,
                            size: {
                                orientation: orientation === 'landscape' ? docx.PageOrientation.LANDSCAPE : docx.PageOrientation.PORTRAIT,
                                width: pageDimensions.width * 1440,
                                height: pageDimensions.height * 1440
                            }
                        }
                    },
                    children: children
                }]
            });
            
            const blob = await docx.Packer.toBlob(doc);
            convertedDocxBlob = blob;
            
            document.querySelector('.editor-layout').classList.add('hidden');
            
            convertedGrid.innerHTML = '';
            const previewCard = document.createElement('div');
            previewCard.className = 'converted-card';
            previewCard.innerHTML = `
                <div class="converted-preview">
                    <i class="fas fa-file-word" style="font-size: 48px; color: #dc2626;"></i>
                </div>
                <div style="padding: 10px; text-align: center;">
                    <div style="font-size: 0.75rem; color: #334155; margin-bottom: 8px;">${imagesData.length} image(s) converted</div>
                    <div class="download-icon" id="finalDownloadBtn">
                        <i class="fas fa-download"></i> Download DOCX
                    </div>
                </div>
            `;
            convertedGrid.appendChild(previewCard);
            
            document.getElementById('finalDownloadBtn').addEventListener('click', () => {
                const url = URL.createObjectURL(convertedDocxBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `converted_images_${Date.now()}.docx`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('Word document downloaded successfully');
            });
            
            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            showToast(`✅ Converted ${imagesData.length} image(s) to Word document`);
            
        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            await loadImages(e.dataTransfer.files);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            await loadImages(e.target.files);
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', convertToWord);

    downloadBtn.addEventListener('click', () => {
        if (!convertedDocxBlob) {
            showToast('No Word document available', true);
            return;
        }
        const url = URL.createObjectURL(convertedDocxBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `converted_images_${Date.now()}.docx`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Word document downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        imagesData = [];
        convertedDocxBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        imageGrid.innerHTML = '';
        convertedGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        if (sortableInstance) {
            sortableInstance.destroy();
            sortableInstance = null;
        }
        showToast('Ready for new images');
    });

    showToast('JPG to Word converter is ready');