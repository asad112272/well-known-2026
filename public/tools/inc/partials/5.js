
    // Global variables
    let images = [];
    let nextId = 1;
    let currentStream = null;
    let sortableInstance = null;
    let currentEditIndex = null;
    let cameraActive = false;

    // DOM Elements
    const video = document.getElementById('video');
    const captureBtn = document.getElementById('captureBtn');
    const startCameraBtn = document.getElementById('startCameraBtn');
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');
    const imagesGrid = document.getElementById('imagesGrid');
    const convertPdfBtn = document.getElementById('convertPdfBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const imageCountSpan = document.getElementById('imageCount');
    const pageSizeSelect = document.getElementById('pageSize');
    const orientationSelect = document.getElementById('orientation');
    const qualitySelect = document.getElementById('quality');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const editorModal = document.getElementById('editorModal');
    const editorCanvas = document.getElementById('editorCanvas');
    const closeEditorBtn = document.getElementById('closeEditorBtn');
    const rotateLeftBtn = document.getElementById('rotateLeftBtn');
    const rotateRightBtn = document.getElementById('rotateRightBtn');
    const brightnessUpBtn = document.getElementById('brightnessUpBtn');
    const brightnessDownBtn = document.getElementById('brightnessDownBtn');
    const resetImageBtn = document.getElementById('resetImageBtn');

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab + 'Tab';
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            renderGallery();
        });
    });

    // Start Camera with proper error handling
    async function startCamera() {
        // Stop existing stream if any
        if (currentStream) {
            currentStream.getTracks().forEach(track => track.stop());
            currentStream = null;
        }

        // Remove fallback message if exists
        const fallbackMsg = document.querySelector('.camera-fallback');
        if (fallbackMsg) fallbackMsg.remove();
        video.style.display = 'block';

        // Show loading state
        startCameraBtn.disabled = true;
        startCameraBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Requesting Camera...';
        
        try {
            // Check if browser supports getUserMedia
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Your browser does not support camera access. Please use HTTPS or try Chrome, Firefox, or Edge.');
            }

            // Request camera with both front and back options
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: "user" },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            });
            
            currentStream = stream;
            video.srcObject = stream;
            cameraActive = true;
            captureBtn.disabled = false;
            startCameraBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Restart Camera';
            startCameraBtn.disabled = false;
            showToast('✅ Camera started successfully!');
            
        } catch (err) {
            console.error('Camera error:', err);
            let errorMsg = 'Unable to access camera. ';
            
            if (err.name === 'NotAllowedError') {
                errorMsg += 'Please allow camera access and refresh the page.';
            } else if (err.name === 'NotFoundError') {
                errorMsg += 'No camera found on your device.';
            } else if (err.name === 'NotReadableError') {
                errorMsg += 'Camera is already in use by another application.';
            } else if (err.name === 'SecurityError') {
                errorMsg += 'Camera access blocked. Please use HTTPS or localhost.';
            } else {
                errorMsg += err.message;
            }
            
            showToast(errorMsg, true);
            startCameraBtn.innerHTML = '<i class="fas fa-play"></i> Start Camera';
            startCameraBtn.disabled = false;
            cameraActive = false;
            captureBtn.disabled = true;
            
            // Show fallback message in video area
            video.style.display = 'none';
            const videoWrapper = document.querySelector('.video-wrapper');
            let fallbackMsg = document.querySelector('.camera-fallback');
            if (!fallbackMsg) {
                fallbackMsg = document.createElement('div');
                fallbackMsg.className = 'camera-fallback';
                fallbackMsg.innerHTML = `
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 16px; display: block;"></i>
                    <h3>Camera Access Required</h3>
                    <p>Please allow camera permissions and refresh the page.<br>
                    Make sure you are using HTTPS or localhost.<br>
                    You can also upload images using the "Upload Images" tab.</p>
                `;
                videoWrapper.appendChild(fallbackMsg);
            }
        }
    }

    startCameraBtn.addEventListener('click', startCamera);

    // Capture Photo
    captureBtn.addEventListener('click', () => {
        if (!cameraActive || !video.srcObject || video.readyState !== 4) {
            showToast('Please wait for camera to start', true);
            return;
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        addImageFromCanvas(canvas);
        showToast('📸 Photo captured and added');
        
        // Switch to gallery tab
        document.querySelector('.tab-btn[data-tab="gallery"]').click();
    });

    // Upload Area Events
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadBtn.addEventListener('click', () => fileInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(Array.from(e.target.files));
        fileInput.value = '';
    });

    function handleFiles(files) {
        const imageFiles = files.filter(f => f.type.startsWith('image/'));
        if (imageFiles.length === 0) {
            showToast('No valid image files selected', true);
            return;
        }
        
        imageFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    addImageFromCanvas(canvas);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
        showToast(`📷 Added ${imageFiles.length} image(s)`);
        document.querySelector('.tab-btn[data-tab="gallery"]').click();
    }

    function addImageFromCanvas(canvas) {
        const newCanvas = document.createElement('canvas');
        newCanvas.width = canvas.width;
        newCanvas.height = canvas.height;
        const ctx = newCanvas.getContext('2d');
        ctx.drawImage(canvas, 0, 0);
        
        const originalCanvas = document.createElement('canvas');
        originalCanvas.width = canvas.width;
        originalCanvas.height = canvas.height;
        const origCtx = originalCanvas.getContext('2d');
        origCtx.drawImage(canvas, 0, 0);
        
        images.push({
            id: nextId++,
            canvas: newCanvas,
            originalCanvas: originalCanvas,
            width: canvas.width,
            height: canvas.height
        });
        renderGallery();
    }

    function renderGallery() {
        if (images.length === 0) {
            imagesGrid.innerHTML = `<div style="text-align:center; padding:40px; color:#94a3b8; grid-column:1/-1;">
                <i class="fas fa-camera" style="font-size:48px;"></i>
                <p>No images yet. Capture or upload images first.</p>
            </div>`;
            convertPdfBtn.disabled = true;
            imageCountSpan.textContent = '0';
            return;
        }
        
        convertPdfBtn.disabled = false;
        imageCountSpan.textContent = images.length;
        
        imagesGrid.innerHTML = '';
        images.forEach((img, idx) => {
            const card = document.createElement('div');
            card.className = 'image-card';
            card.setAttribute('data-id', img.id);
            card.innerHTML = `
                <img src="${img.canvas.toDataURL()}" class="image-preview" alt="Image ${idx+1}">
                <div class="image-actions">
                    <button class="edit-btn" data-idx="${idx}"><i class="fas fa-edit"></i> Edit</button>
                    <button class="delete-btn" data-idx="${idx}"><i class="fas fa-trash"></i> Del</button>
                </div>
            `;
            imagesGrid.appendChild(card);
        });
        
        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.dataset.idx);
                openEditor(idx);
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.dataset.idx);
                images.splice(idx, 1);
                renderGallery();
                showToast('Image removed');
            });
        });
        
        // Initialize sortable
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(imagesGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                document.querySelectorAll('.image-card').forEach(card => {
                    const id = parseInt(card.dataset.id);
                    const img = images.find(i => i.id === id);
                    if (img) newOrder.push(img);
                });
                if (newOrder.length === images.length) {
                    images = newOrder;
                }
                renderGallery();
            }
        });
    }

    // Image Editor
    let currentEditCanvas = null;
    let currentEditOriginal = null;

    function openEditor(index) {
        currentEditIndex = index;
        const img = images[index];
        currentEditCanvas = img.canvas;
        currentEditOriginal = img.originalCanvas;
        
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        const ctx = editorCanvas.getContext('2d');
        ctx.drawImage(currentEditCanvas, 0, 0);
        
        editorModal.classList.add('active');
    }

    function updateEditorCanvas() {
        const ctx = editorCanvas.getContext('2d');
        ctx.clearRect(0, 0, editorCanvas.width, editorCanvas.height);
        ctx.drawImage(currentEditCanvas, 0, 0, editorCanvas.width, editorCanvas.height);
    }

    rotateLeftBtn.addEventListener('click', () => {
        const newCanvas = document.createElement('canvas');
        newCanvas.width = currentEditCanvas.height;
        newCanvas.height = currentEditCanvas.width;
        const ctx = newCanvas.getContext('2d');
        ctx.translate(newCanvas.width / 2, newCanvas.height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(currentEditCanvas, -currentEditCanvas.width / 2, -currentEditCanvas.height / 2);
        currentEditCanvas = newCanvas;
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        updateEditorCanvas();
    });

    rotateRightBtn.addEventListener('click', () => {
        const newCanvas = document.createElement('canvas');
        newCanvas.width = currentEditCanvas.height;
        newCanvas.height = currentEditCanvas.width;
        const ctx = newCanvas.getContext('2d');
        ctx.translate(newCanvas.width / 2, newCanvas.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(currentEditCanvas, -currentEditCanvas.width / 2, -currentEditCanvas.height / 2);
        currentEditCanvas = newCanvas;
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        updateEditorCanvas();
    });

    brightnessUpBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = currentEditCanvas.width;
        canvas.height = currentEditCanvas.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(currentEditCanvas, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < imageData.data.length; i += 4) {
            imageData.data[i] = Math.min(255, imageData.data[i] + 25);
            imageData.data[i+1] = Math.min(255, imageData.data[i+1] + 25);
            imageData.data[i+2] = Math.min(255, imageData.data[i+2] + 25);
        }
        ctx.putImageData(imageData, 0, 0);
        currentEditCanvas = canvas;
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        updateEditorCanvas();
    });

    brightnessDownBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = currentEditCanvas.width;
        canvas.height = currentEditCanvas.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(currentEditCanvas, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < imageData.data.length; i += 4) {
            imageData.data[i] = Math.max(0, imageData.data[i] - 25);
            imageData.data[i+1] = Math.max(0, imageData.data[i+1] - 25);
            imageData.data[i+2] = Math.max(0, imageData.data[i+2] - 25);
        }
        ctx.putImageData(imageData, 0, 0);
        currentEditCanvas = canvas;
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        updateEditorCanvas();
    });

    resetImageBtn.addEventListener('click', () => {
        const newCanvas = document.createElement('canvas');
        newCanvas.width = currentEditOriginal.width;
        newCanvas.height = currentEditOriginal.height;
        const ctx = newCanvas.getContext('2d');
        ctx.drawImage(currentEditOriginal, 0, 0);
        currentEditCanvas = newCanvas;
        editorCanvas.width = currentEditCanvas.width;
        editorCanvas.height = currentEditCanvas.height;
        updateEditorCanvas();
    });

    closeEditorBtn.addEventListener('click', () => {
        if (currentEditIndex !== null) {
            images[currentEditIndex].canvas = currentEditCanvas;
            renderGallery();
        }
        editorModal.classList.remove('active');
        currentEditIndex = null;
    });

    // Convert to PDF
    convertPdfBtn.addEventListener('click', async () => {
        if (images.length === 0) {
            showToast('No images to convert', true);
            return;
        }
        
        convertPdfBtn.disabled = true;
        progressContainer.classList.remove('hidden');
        progressFill.style.width = '0%';
        
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const pageSize = pageSizeSelect.value;
        const orientation = orientationSelect.value;
        const quality = parseFloat(qualitySelect.value);
        
        try {
            for (let i = 0; i < images.length; i++) {
                const img = images[i];
                progressFill.style.width = `${((i + 0.5) / images.length) * 90}%`;
                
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
                
                if (pageSize === 'A4') {
                    if (orientation === 'landscape') {
                        pdfWidth = 297;
                        pdfHeight = 210;
                    } else {
                        pdfWidth = 210;
                        pdfHeight = 297;
                    }
                } else if (pageSize === 'Letter') {
                    if (orientation === 'landscape') {
                        pdfWidth = 279.4;
                        pdfHeight = 215.9;
                    } else {
                        pdfWidth = 215.9;
                        pdfHeight = 279.4;
                    }
                }
                
                if (isFirstPage) {
                    pdf = new jsPDF({ orientation: orientation, unit: 'mm', format: pageSize === 'Auto' ? undefined : pageSize.toLowerCase() });
                    if (pageSize === 'Auto') {
                        pdfWidth = pxToMm(imgObj.width);
                        pdfHeight = pxToMm(imgObj.height);
                    }
                    isFirstPage = false;
                } else {
                    pdf.addPage(pageSize === 'Auto' ? [pdfWidth, pdfHeight] : undefined, orientation);
                }
                
                const imgRatio = imgObj.width / imgObj.height;
                const pageRatio = pdfWidth / pdfHeight;
                let drawWidth, drawHeight, x = 0, y = 0;
                
                if (imgRatio > pageRatio) {
                    drawWidth = pdfWidth;
                    drawHeight = pdfWidth / imgRatio;
                    y = (pdfHeight - drawHeight) / 2;
                } else {
                    drawHeight = pdfHeight;
                    drawWidth = pdfHeight * imgRatio;
                    x = (pdfWidth - drawWidth) / 2;
                }
                
                pdf.addImage(imgData, 'JPEG', x, y, drawWidth, drawHeight, undefined, 'SLOW');
            }
            
            progressFill.style.width = '100%';
            const fileName = `camera_to_pdf_${Date.now()}.pdf`;
            pdf.save(fileName);
            showToast(`✅ PDF created! ${images.length} page(s) converted.`);
            
        } catch (error) {
            console.error(error);
            showToast('Error creating PDF', true);
        }
        
        progressContainer.classList.add('hidden');
        convertPdfBtn.disabled = false;
    });

    // Clear All
    clearAllBtn.addEventListener('click', () => {
        if (confirm('Clear all images?')) {
            images = [];
            renderGallery();
            showToast('All images cleared');
        }
    });

    function showToast(msg, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `${isError ? '⚠️' : '📸'} ${msg}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    // Auto-start camera on page load (with user interaction trigger)
    showToast('Click "Start Camera" to use your webcam');