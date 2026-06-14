
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let convertedPdfBlob = null;
    let currentFile = null;
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pageGrid = document.getElementById('pageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const fileSizeDisplay = document.getElementById('fileSizeDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    const noiseIntensity = document.getElementById('noiseIntensity');
    const intensityVal = document.getElementById('intensityVal');
    const noiseType = document.getElementById('noiseType');
    const noiseDensity = document.getElementById('noiseDensity');

    noiseIntensity.addEventListener('input', () => {
        intensityVal.textContent = noiseIntensity.value + '%';
    });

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

    // Generate noise texture on canvas
    function addNoiseToCanvas(canvas, intensity, type, density) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // Get original image data
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        const intensityFactor = intensity / 100;
        const densityFactor = parseFloat(density);
        
        for (let i = 0; i < data.length; i += 4) {
            // Only apply noise based on density
            if (Math.random() > densityFactor) {
                continue;
            }
            
            let r, g, b;
            
            if (type === 'monochrome') {
                const noise = (Math.random() - 0.5) * 512 * intensityFactor;
                r = Math.min(255, Math.max(0, data[i] + noise));
                g = Math.min(255, Math.max(0, data[i+1] + noise));
                b = Math.min(255, Math.max(0, data[i+2] + noise));
            } 
            else if (type === 'color') {
                r = Math.min(255, Math.max(0, data[i] + (Math.random() - 0.5) * 512 * intensityFactor));
                g = Math.min(255, Math.max(0, data[i+1] + (Math.random() - 0.5) * 512 * intensityFactor));
                b = Math.min(255, Math.max(0, data[i+2] + (Math.random() - 0.5) * 512 * intensityFactor));
            }
            else if (type === 'film') {
                // Warm tone film grain
                const noise = (Math.random() - 0.5) * 400 * intensityFactor;
                r = Math.min(255, Math.max(0, data[i] + noise * 0.8));
                g = Math.min(255, Math.max(0, data[i+1] + noise * 0.6));
                b = Math.min(255, Math.max(0, data[i+2] + noise * 0.4));
            }
            else {
                // Static TV noise
                const noise = (Math.random() - 0.5) * 510 * intensityFactor;
                r = Math.min(255, Math.max(0, data[i] + noise));
                g = Math.min(255, Math.max(0, data[i+1] + noise));
                b = Math.min(255, Math.max(0, data[i+2] + noise));
            }
            
            data[i] = r;
            data[i+1] = g;
            data[i+2] = b;
        }
        
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = formatFileSize(file.size);
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pagesData = [];
        pageGrid.innerHTML = '';

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);

            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.8 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const url = canvas.toDataURL('image/jpeg', 0.7);

            pagesData.push({ pageNum: i, url: url, page: page });

            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${url}" class="preview-img" alt="Page ${i}">
                    <button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">Page ${i}</div>
            `;
            pageGrid.appendChild(card);

            card.querySelector('.delete-btn').onclick = (e) => {
                e.stopPropagation();
                pagesData = pagesData.filter(p => p.pageNum !== i);
                renderPageGrid();
            };
        }

        pageCountDisplay.textContent = pdfDoc.numPages;

        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const page = pagesData.find(p => p.pageNum === pageNum);
                    if (page) newOrder.push(page);
                });
                if (newOrder.length === pagesData.length) {
                    pagesData = newOrder;
                }
            }
        });

        showLoading(false);
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
    }

    function renderPageGrid() {
        pageGrid.innerHTML = '';
        pagesData.forEach(page => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', page.pageNum);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${page.url}" class="preview-img" alt="Page ${page.pageNum}">
                    <button class="delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">Page ${page.pageNum}</div>
            `;
            pageGrid.appendChild(card);

            card.querySelector('.delete-btn').onclick = (e) => {
                e.stopPropagation();
                pagesData = pagesData.filter(p => p.pageNum !== page.pageNum);
                renderPageGrid();
            };
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const page = pagesData.find(p => p.pageNum === pageNum);
                    if (page) newOrder.push(page);
                });
                if (newOrder.length === pagesData.length) {
                    pagesData = newOrder;
                }
            }
        });
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
            } else {
                showToast('Please select a PDF file', true);
            }
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            const file = e.target.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', async () => {
        if (!pagesData.length) {
            showToast('No pages to process', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Adding noise to PDF pages...';

        try {
            const intensity = parseInt(noiseIntensity.value);
            const type = noiseType.value;
            const density = noiseDensity.value;
            
            const imageUrls = [];
            
            for (let i = 0; i < pagesData.length; i++) {
                const percent = Math.round(((i + 1) / pagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Processing page ${i + 1} of ${pagesData.length}...`;
                
                // Re-render the page at higher quality
                const page = await pdfDoc.getPage(pagesData[i].pageNum);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                
                // Add noise to canvas
                addNoiseToCanvas(canvas, intensity, type, density);
                
                // Convert to image URL
                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                imageUrls.push(imgData);
            }
            
            // Create PDF using jsPDF
            const { jsPDF } = window.jspdf;
            
            if (!jsPDF) {
                throw new Error('jsPDF library not loaded properly');
            }
            
            // Calculate dimensions for A4
            const imgWidth = 190; // mm (A4 width with margins)
            
            // Create first page
            const firstImg = new Image();
            firstImg.src = imageUrls[0];
            
            await new Promise((resolve) => {
                firstImg.onload = resolve;
            });
            
            const imgHeight = (firstImg.height * imgWidth) / firstImg.width;
            
            const pdf = new jsPDF({
                unit: 'mm',
                format: 'a4',
                orientation: imgHeight > imgWidth ? 'portrait' : 'landscape'
            });
            
            // Add all pages
            for (let i = 0; i < imageUrls.length; i++) {
                if (i > 0) {
                    pdf.addPage();
                }
                
                const img = new Image();
                img.src = imageUrls[i];
                await new Promise((resolve) => {
                    img.onload = resolve;
                });
                
                const width = imgWidth;
                const height = (img.height * width) / img.width;
                const x = (210 - width) / 2; // Center horizontally on A4
                const y = (297 - height) / 2; // Center vertically on A4
                
                pdf.addImage(imageUrls[i], 'JPEG', x, y, width, height);
            }
            
            convertedPdfBlob = pdf.output('blob');
            
            document.querySelector('.editor-layout').classList.add('hidden');
            
            // Show result
            convertedGrid.innerHTML = '';
            const card = document.createElement('div');
            card.className = 'converted-card';
            card.innerHTML = `
                <div class="converted-preview">
                    <div style="text-align: center; margin-bottom: 15px;">
                        <i class="fas fa-waveform" style="font-size: 48px; color: #dc2626;"></i>
                    </div>
                    <div class="info-text">
                        <i class="fas fa-check-circle"></i> Noise added successfully!
                    </div>
                    <div class="info-text">
                        <i class="fas fa-file-pdf"></i> Source: ${escapeHtml(currentFile.name)}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-layer-group"></i> Pages processed: ${imageUrls.length}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-chart-line"></i> Noise intensity: ${intensity}%
                    </div>
                    <div class="info-text">
                        <i class="fas fa-palette"></i> Noise type: ${type === 'monochrome' ? 'Monochrome' : (type === 'color' ? 'Color' : (type === 'film' ? 'Film Grain' : 'Static TV'))}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-microchip"></i> Density: ${(parseFloat(density) * 100)}%
                    </div>
                    <div class="download-icon" id="finalDownloadBtn">
                        <i class="fas fa-download"></i> Download PDF with Noise
                    </div>
                </div>
            `;
            convertedGrid.appendChild(card);
            
            document.getElementById('finalDownloadBtn').addEventListener('click', () => {
                if (convertedPdfBlob) {
                    const url = URL.createObjectURL(convertedPdfBlob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${currentFile.name.replace('.pdf', '')}_noise.pdf`;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('PDF with noise downloaded successfully');
                }
            });
            
            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            updateProgress(100);
            showToast(`✅ Added ${intensity}% noise to ${imageUrls.length} page(s)`);
            
        } catch (err) {
            console.error(err);
            showToast('Processing failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });
    
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    downloadBtn.addEventListener('click', () => {
        if (!convertedPdfBlob) {
            showToast('No PDF file available', true);
            return;
        }
        const url = URL.createObjectURL(convertedPdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace('.pdf', '')}_noise.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('PDF with noise downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        convertedPdfBlob = null;
        currentFile = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        pageGrid.innerHTML = '';
        convertedGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        if (sortableInstance) {
            sortableInstance.destroy();
            sortableInstance = null;
        }
        showToast('Ready for new PDF file');
    });

    showToast('Noise to PDF converter is ready - Add grain effect to your PDFs');