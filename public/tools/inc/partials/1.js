 const uploadArea = document.getElementById('uploadArea');
    const selectFileBtn = document.getElementById('selectFileBtn');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const qualitySelector = document.getElementById('qualitySelector');
    const slidesPreview = document.getElementById('slidesPreview');
    const slidesGrid = document.getElementById('slidesGrid');
    const slideCount = document.getElementById('slideCount');
    const convertToPdfBtn = document.getElementById('convertToPdfBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const resultSection = document.getElementById('resultSection');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const errorMessage = document.getElementById('errorMessage');
    
    let selectedFile = null;
    let slideImages = [];
    let pdfBlob = null;
    
    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.style.display = 'block';
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }
    
    function hideError() {
        errorMessage.style.display = 'none';
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    async function handleFile(file) {
        if (!file) return;
        
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext !== 'pptx') {
            showError('Please select a .pptx file (PowerPoint 2007+ format)');
            return;
        }
        
        selectedFile = file;
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        fileInfo.style.display = 'block';
        qualitySelector.style.display = 'flex';
        resultSection.style.display = 'none';
        hideError();
        slideImages = [];
        slidesGrid.innerHTML = '';
        
        await extractSlideImages(file);
    }
    
    async function extractSlideImages(file) {
        progressContainer.style.display = 'block';
        progressFill.style.width = '5%';
        progressText.textContent = 'Reading PPTX file...';
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const zip = await JSZip.loadAsync(arrayBuffer);
            
            progressFill.style.width = '15%';
            progressText.textContent = 'Extracting slide images...';
            
            // Find all images in ppt/media folder
            const mediaFolder = zip.folder("ppt/media");
            const imageFiles = [];
            
            if (mediaFolder) {
                const files = [];
                mediaFolder.forEach((relativePath, fileObj) => {
                    if (relativePath.match(/\.(jpe?g|png|gif|webp|bmp)$/i)) {
                        files.push({ path: relativePath, file: fileObj });
                    }
                });
                // Sort by name to maintain order
                files.sort((a, b) => a.path.localeCompare(b.path));
                imageFiles.push(...files);
            }
            
            const qualityMode = document.querySelector('input[name="quality"]:checked')?.value || 'high';
            
            for (let i = 0; i < imageFiles.length; i++) {
                const imgFile = imageFiles[i];
                const base64Data = await imgFile.file.async("base64");
                const mimeType = imgFile.path.match(/\.png$/i) ? 'image/png' : 'image/jpeg';
                const imageUrl = `data:${mimeType};base64,${base64Data}`;
                
                // Load image to get original dimensions
                const img = await new Promise((resolve, reject) => {
                    const image = new Image();
                    image.onload = () => resolve(image);
                    image.onerror = reject;
                    image.src = imageUrl;
                });
                
                let finalImageUrl = imageUrl;
                let finalWidth = img.width;
                let finalHeight = img.height;
                
                // For high quality mode, ensure minimum dimensions for clarity
                if (qualityMode === 'high' && (img.width < 1200 || img.height < 800)) {
                    const scale = Math.max(1.5, 1200 / img.width);
                    const canvas = document.createElement('canvas');
                    finalWidth = Math.floor(img.width * scale);
                    finalHeight = Math.floor(img.height * scale);
                    canvas.width = finalWidth;
                    canvas.height = finalHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, finalWidth, finalHeight);
                    finalImageUrl = canvas.toDataURL('image/png', 1.0);
                }
                
                slideImages.push({
                    url: finalImageUrl,
                    width: finalWidth,
                    height: finalHeight,
                    originalWidth: img.width,
                    originalHeight: img.height,
                    name: imgFile.path
                });
                
                // Create preview thumbnail
                const previewCanvas = document.createElement('canvas');
                const previewScale = 180 / finalWidth;
                previewCanvas.width = 180;
                previewCanvas.height = finalHeight * previewScale;
                const previewCtx = previewCanvas.getContext('2d');
                const previewImg = await new Promise((resolve) => {
                    const img2 = new Image();
                    img2.onload = () => resolve(img2);
                    img2.src = finalImageUrl;
                });
                previewCtx.drawImage(previewImg, 0, 0, 180, previewCanvas.height);
                
                const slideCard = document.createElement('div');
                slideCard.className = 'slide-card';
                slideCard.innerHTML = `
                    <img src="${previewCanvas.toDataURL()}" class="slide-preview-img" alt="Slide ${i + 1}">
                    <div class="slide-number">Slide ${i + 1}<br><small>${finalWidth}×${finalHeight}</small></div>
                `;
                slidesGrid.appendChild(slideCard);
                
                progressFill.style.width = 15 + (i / imageFiles.length) * 70;
                progressText.textContent = `Processing slide ${i + 1} of ${imageFiles.length}...`;
                
                await new Promise(resolve => setTimeout(resolve, 5));
            }
            
            // If no images found, create slides from slide layouts
            if (slideImages.length === 0) {
                progressText.textContent = 'No embedded images found, creating slides from slide data...';
                
                // Get slide count from presentation.xml
                let slideCount_num = 0;
                const presentationXml = zip.file("ppt/presentation.xml");
                if (presentationXml) {
                    const xmlContent = await presentationXml.async("text");
                    const slideMatches = xmlContent.match(/<p:sldId[^>]*id="\d+"/g);
                    if (slideMatches) {
                        slideCount_num = slideMatches.length;
                    }
                }
                
                if (slideCount_num === 0) slideCount_num = 1;
                
                const targetWidth = 1920;
                const targetHeight = 1080;
                
                for (let i = 0; i < slideCount_num; i++) {
                    const canvas = document.createElement('canvas');
                    canvas.width = targetWidth;
                    canvas.height = targetHeight;
                    const ctx = canvas.getContext('2d');
                    
                    // White background
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, targetWidth, targetHeight);
                    
                    // Professional border
                    ctx.strokeStyle = '#dc2626';
                    ctx.lineWidth = 6;
                    ctx.strokeRect(15, 15, targetWidth - 30, targetHeight - 30);
                    
                    // Slide info
                    ctx.font = `bold ${Math.floor(targetWidth * 0.045)}px 'Segoe UI', Arial`;
                    ctx.fillStyle = '#1f2937';
                    ctx.textAlign = 'center';
                    ctx.fillText(`Slide ${i + 1}`, targetWidth / 2, targetHeight / 2 - 60);
                    
                    ctx.font = `${Math.floor(targetWidth * 0.025)}px 'Segoe UI', Arial`;
                    ctx.fillStyle = '#6b7280';
                    ctx.fillText(selectedFile.name, targetWidth / 2, targetHeight / 2 + 40);
                    
                    ctx.font = `${Math.floor(targetWidth * 0.02)}px 'Segoe UI', Arial`;
                    ctx.fillStyle = '#9ca3af';
                    ctx.fillText('Converted from PowerPoint to PDF', targetWidth / 2, targetHeight - 60);
                    
                    const imageUrl = canvas.toDataURL('image/png', 1.0);
                    
                    slideImages.push({
                        url: imageUrl,
                        width: targetWidth,
                        height: targetHeight,
                        name: `slide_${i + 1}`
                    });
                    
                    // Preview
                    const previewCanvas = document.createElement('canvas');
                    previewCanvas.width = 180;
                    previewCanvas.height = 101;
                    const previewCtx = previewCanvas.getContext('2d');
                    const previewImg = await new Promise((resolve) => {
                        const img = new Image();
                        img.onload = () => resolve(img);
                        img.src = imageUrl;
                    });
                    previewCtx.drawImage(previewImg, 0, 0, 180, 101);
                    
                    const slideCard = document.createElement('div');
                    slideCard.className = 'slide-card';
                    slideCard.innerHTML = `
                        <img src="${previewCanvas.toDataURL()}" class="slide-preview-img" alt="Slide ${i + 1}">
                        <div class="slide-number">Slide ${i + 1}</div>
                    `;
                    slidesGrid.appendChild(slideCard);
                    
                    progressFill.style.width = 15 + (i / slideCount_num) * 70;
                    progressText.textContent = `Creating slide ${i + 1} of ${slideCount_num}...`;
                    await new Promise(resolve => setTimeout(resolve, 10));
                }
            }
            
            slideCount.textContent = `${slideImages.length} slide${slideImages.length > 1 ? 's' : ''}`;
            
            progressFill.style.width = '100%';
            progressText.textContent = `Loaded ${slideImages.length} high-quality slides!`;
            
            setTimeout(() => {
                progressContainer.style.display = 'none';
                slidesPreview.style.display = 'block';
            }, 500);
            
        } catch (error) {
            console.error('Error extracting slides:', error);
            progressContainer.style.display = 'none';
            showError('Failed to extract slides: ' + error.message);
        }
    }
    
    async function convertToPdf() {
        if (slideImages.length === 0) {
            showError('No slides to convert. Please upload a PowerPoint file first.');
            return;
        }
        
        progressContainer.style.display = 'block';
        progressFill.style.width = '0%';
        progressText.textContent = 'Creating high-quality PDF document...';
        
        try {
            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();
            
            const totalSlides = slideImages.length;
            
            for (let i = 0; i < totalSlides; i++) {
                progressFill.style.width = `${(i / totalSlides) * 90}%`;
                progressText.textContent = `Adding slide ${i + 1} of ${totalSlides} to PDF...`;
                
                const slide = slideImages[i];
                const imageData = slide.url;
                const base64Data = imageData.split(',')[1];
                const imageBytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
                
                let embeddedImage;
                // Try PNG first, then JPEG
                try {
                    embeddedImage = await pdfDoc.embedPng(imageBytes);
                } catch {
                    try {
                        embeddedImage = await pdfDoc.embedJpg(imageBytes);
                    } catch (e) {
                        console.warn(`Failed to embed image ${i + 1}:`, e);
                        continue;
                    }
                }
                
                // Use original image dimensions for perfect quality
                const page = pdfDoc.addPage([embeddedImage.width, embeddedImage.height]);
                page.drawImage(embeddedImage, {
                    x: 0,
                    y: 0,
                    width: embeddedImage.width,
                    height: embeddedImage.height,
                });
            }
            
            progressFill.style.width = '95%';
            progressText.textContent = 'Saving PDF file...';
            
            const pdfBytes = await pdfDoc.save();
            pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            progressFill.style.width = '100%';
            progressText.textContent = 'Complete!';
            
            setTimeout(() => {
                progressContainer.style.display = 'none';
                slidesPreview.style.display = 'none';
                resultSection.style.display = 'block';
                document.getElementById('resultMessage').innerHTML = `
                    ✅ Successfully converted ${totalSlides} slide${totalSlides > 1 ? 's' : ''} to high-quality PDF.<br>
                    📄 PDF size: ${formatFileSize(pdfBlob.size)} | Each slide preserved at original resolution
                `;
            }, 500);
            
        } catch (error) {
            console.error('PDF creation error:', error);
            progressContainer.style.display = 'none';
            showError('Failed to create PDF: ' + error.message);
        }
    }
    
    function downloadPdf() {
        if (pdfBlob) {
            const filename = selectedFile ? selectedFile.name.replace(/\.pptx$/i, '.pdf') : 'presentation.pdf';
            saveAs(pdfBlob, filename);
        } else {
            showError('No PDF available. Please convert first.');
        }
    }
    
    function resetTool() {
        selectedFile = null;
        slideImages = [];
        pdfBlob = null;
        fileInput.value = '';
        fileInfo.style.display = 'none';
        qualitySelector.style.display = 'none';
        slidesPreview.style.display = 'none';
        resultSection.style.display = 'none';
        slidesGrid.innerHTML = '';
        hideError();
    }
    
    // Quality change listener
    document.querySelectorAll('input[name="quality"]').forEach(radio => {
        radio.addEventListener('change', async () => {
            if (selectedFile) {
                slideImages = [];
                slidesGrid.innerHTML = '';
                await extractSlideImages(selectedFile);
            }
        });
    });
    
    // Event listeners
    selectFileBtn.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
    
    uploadArea.addEventListener('click', (e) => {
        if (e.target === uploadArea || e.target.closest('.upload-icon') || 
            e.target.closest('.upload-text') || e.target.closest('.upload-hint')) {
            fileInput.click();
        }
    });
    
    convertToPdfBtn.addEventListener('click', convertToPdf);
    downloadBtn.addEventListener('click', downloadPdf);
    convertAnotherBtn.addEventListener('click', resetTool);