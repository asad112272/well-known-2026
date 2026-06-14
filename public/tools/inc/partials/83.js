 pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFFlipper {
        constructor() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                isProcessing: false,
                flipMode: 'none',
                zoomLevel: 1
            };

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                mainLayout: document.getElementById('mainLayout'),
                resultSection: document.getElementById('resultSection'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                fileName: document.getElementById('fileName'),
                pageCount: document.getElementById('pageCount'),
                fileSize: document.getElementById('fileSize'),
                previewCanvas: document.getElementById('previewCanvas'),
                pageIndicator: document.getElementById('pageIndicator'),
                prevPageBtn: document.getElementById('prevPageBtn'),
                nextPageBtn: document.getElementById('nextPageBtn'),
                zoomLevel: document.getElementById('zoomLevel'),
                applyFlipBtn: document.getElementById('applyFlipBtn'),
                flipHorizontalBtn: document.getElementById('flipHorizontalBtn'),
                flipVerticalBtn: document.getElementById('flipVerticalBtn'),
                flipBothBtn: document.getElementById('flipBothBtn'),
                flipNoneBtn: document.getElementById('flipNoneBtn'),
                downloadResultBtn: document.getElementById('downloadResultBtn'),
                newDocumentResultBtn: document.getElementById('newDocumentResultBtn'),
                resultMessage: document.getElementById('resultMessage'),
                toastContainer: document.getElementById('toastContainer')
            };

            this.init();
        }

        showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
            this.elements.toastContainer.appendChild(toast);
            setTimeout(() => toast.remove(), 4000);
        }

        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
        }

        setupFlipButtons() {
            this.elements.flipHorizontalBtn.addEventListener('click', () => {
                this.setActiveFlipButton('flipHorizontalBtn');
                this.state.flipMode = 'horizontal';
                this.renderCurrentPage();
                this.showToast('Flip Horizontal mode active', 'info');
            });
            this.elements.flipVerticalBtn.addEventListener('click', () => {
                this.setActiveFlipButton('flipVerticalBtn');
                this.state.flipMode = 'vertical';
                this.renderCurrentPage();
                this.showToast('Flip Vertical mode active', 'info');
            });
            this.elements.flipBothBtn.addEventListener('click', () => {
                this.setActiveFlipButton('flipBothBtn');
                this.state.flipMode = 'both';
                this.renderCurrentPage();
                this.showToast('Flip Both directions active', 'info');
            });
            this.elements.flipNoneBtn.addEventListener('click', () => {
                this.setActiveFlipButton('flipNoneBtn');
                this.state.flipMode = 'none';
                this.renderCurrentPage();
                this.showToast('Original mode active', 'info');
            });
        }

        setActiveFlipButton(activeId) {
            const buttons = ['flipHorizontalBtn', 'flipVerticalBtn', 'flipBothBtn', 'flipNoneBtn'];
            buttons.forEach(id => {
                const btn = this.elements[id];
                if (id === activeId) {
                    btn.style.background = '#dc2626';
                    btn.style.color = 'white';
                } else {
                    btn.style.background = '#fef2f2';
                    btn.style.color = '#dc2626';
                }
            });
        }

        setupDragAndDrop() {
            const drop = this.elements.dropArea;
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e => drop.addEventListener(e, (e) => e.preventDefault()));
            ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, () => drop.classList.add('drag-over')));
            ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, () => drop.classList.remove('drag-over')));
            drop.addEventListener('drop', (e) => {
                const file = e.dataTransfer.files[0];
                if (file && file.type === 'application/pdf') this.loadPdfFile(file);
                else this.showToast('Please upload a PDF file', 'error');
            });
        }

        // Apply flip to canvas
        applyFlipToCanvas(canvas, flipMode) {
            const ctx = canvas.getContext('2d');
            const width = canvas.width;
            const height = canvas.height;
            
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = width;
            tempCanvas.height = height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(canvas, 0, 0);
            
            ctx.clearRect(0, 0, width, height);
            ctx.save();
            
            if (flipMode === 'horizontal' || flipMode === 'both') {
                ctx.translate(width, 0);
                ctx.scale(-1, 1);
            }
            if (flipMode === 'vertical' || flipMode === 'both') {
                ctx.translate(0, height);
                ctx.scale(1, -1);
            }
            
            ctx.drawImage(tempCanvas, 0, 0);
            ctx.restore();
            
            return canvas;
        }

        async loadPdfFile(file) {
            try {
                this.elements.dropArea.innerHTML = `<div class="spinner"></div><p style="margin-top:1rem;">Loading PDF...</p>`;
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                this.state.pdfDoc = await loadingTask.promise;
                this.state.totalPages = this.state.pdfDoc.numPages;
                this.state.currentPage = 1;
                this.state.currentFile = file;

                this.elements.fileName.textContent = file.name;
                this.elements.pageCount.textContent = `${this.state.totalPages} pages`;
                this.elements.fileSize.textContent = this.formatFileSize(file.size);

                this.elements.uploadSection.style.display = 'none';
                this.elements.mainLayout.style.display = 'grid';
                this.elements.resultSection.classList.remove('show');

                await this.renderCurrentPage();
                this.updatePageIndicator();
                this.showToast('PDF loaded successfully', 'success');
            } catch (error) {
                console.error('Load error:', error);
                this.showToast('Failed to load PDF', 'error');
                this.resetUploadArea();
            }
        }

        async renderCurrentPage() {
            if (!this.state.pdfDoc) return;
            try {
                const page = await this.state.pdfDoc.getPage(this.state.currentPage);
                const viewport = page.getViewport({ scale: this.state.zoomLevel * 1.5 });
                this.elements.previewCanvas.width = viewport.width;
                this.elements.previewCanvas.height = viewport.height;
                
                const ctx = this.elements.previewCanvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, viewport.width, viewport.height);

                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = viewport.width;
                tempCanvas.height = viewport.height;
                const tempCtx = tempCanvas.getContext('2d');
                await page.render({ canvasContext: tempCtx, viewport }).promise;
                
                if (this.state.flipMode !== 'none') {
                    this.applyFlipToCanvas(tempCanvas, this.state.flipMode);
                }
                
                ctx.drawImage(tempCanvas, 0, 0);
            } catch (error) {
                console.warn('Render error:', error);
            }
        }

        updatePageIndicator() {
            this.elements.pageIndicator.textContent = `${this.state.currentPage} / ${this.state.totalPages}`;
            this.elements.prevPageBtn.disabled = this.state.currentPage <= 1;
            this.elements.nextPageBtn.disabled = this.state.currentPage >= this.state.totalPages;
        }

        async applyFlipToAllPages() {
            if (!this.state.pdfDoc || this.state.isProcessing) return;
            if (this.state.flipMode === 'none') {
                this.showToast('Please select a flip direction first', 'warning');
                return;
            }
            
            this.state.isProcessing = true;
            this.elements.applyFlipBtn.disabled = true;
            this.elements.applyFlipBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div>';

            try {
                const { jsPDF } = window.jspdf;
                const images = [];
                
                // Render each page with flip and convert to image
                for (let i = 1; i <= this.state.totalPages; i++) {
                    this.elements.applyFlipBtn.innerHTML = `<div class="spinner" style="width:20px;height:20px;"></div> Processing page ${i}/${this.state.totalPages}...`;
                    
                    const page = await this.state.pdfDoc.getPage(i);
                    const viewport = page.getViewport({ scale: 2 }); // Higher quality
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, viewport.width, viewport.height);
                    
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = viewport.width;
                    tempCanvas.height = viewport.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    await page.render({ canvasContext: tempCtx, viewport }).promise;
                    
                    this.applyFlipToCanvas(tempCanvas, this.state.flipMode);
                    ctx.drawImage(tempCanvas, 0, 0);
                    
                    const imgData = canvas.toDataURL('image/jpeg', 0.95);
                    images.push(imgData);
                }
                
                // Create PDF from images
                const pdf = new jsPDF({
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                });
                
                for (let i = 0; i < images.length; i++) {
                    if (i > 0) pdf.addPage();
                    
                    const img = new Image();
                    img.src = images[i];
                    await new Promise((resolve) => { img.onload = resolve; });
                    
                    const imgWidth = 190;
                    const imgHeight = (img.height * imgWidth) / img.width;
                    const x = (210 - imgWidth) / 2;
                    const y = (297 - imgHeight) / 2;
                    
                    pdf.addImage(images[i], 'JPEG', x, y, imgWidth, imgHeight);
                }
                
                this.flippedPdfBlob = pdf.output('blob');
                
                this.elements.mainLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                const flipText = this.state.flipMode === 'horizontal' ? 'Horizontally' : 
                                (this.state.flipMode === 'vertical' ? 'Vertically' : 'Both Directions');
                this.elements.resultMessage.innerHTML = `Flipped ${this.state.totalPages} page(s) ${flipText}<br>Download your flipped PDF below.`;
                this.showToast('Flip applied successfully', 'success');
            } catch (error) {
                console.error('Flip error:', error);
                this.showToast('Error applying flip: ' + error.message, 'error');
            }
            
            this.elements.applyFlipBtn.disabled = false;
            this.elements.applyFlipBtn.innerHTML = '<i class="fas fa-arrows-alt"></i> Apply Flip to All Pages';
            this.state.isProcessing = false;
        }

        downloadFlippedPdf() {
            if (!this.flippedPdfBlob) {
                this.showToast('Apply flip first', 'warning');
                return;
            }
            const url = URL.createObjectURL(this.flippedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `flipped-${this.state.currentFile.name}`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 100);
            this.showToast('Download started', 'success');
        }

        resetTool() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                isProcessing: false,
                flipMode: 'none',
                zoomLevel: 1
            };
            this.flippedPdfBlob = null;
            this.elements.uploadSection.style.display = 'block';
            this.elements.mainLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.setActiveFlipButton('flipNoneBtn');
            this.resetUploadArea();
        }

        resetUploadArea() {
            this.elements.dropArea.innerHTML = `
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a PDF file</h3>
                <p>Drag and drop or click to browse</p>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
            `;
            this.elements.browseBtn = document.getElementById('browseBtn');
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.setupDragAndDrop();
        }

        init() {
            this.setupDragAndDrop();
            this.setupFlipButtons();
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) this.loadPdfFile(e.target.files[0]); });
            this.elements.prevPageBtn.addEventListener('click', () => { if (this.state.currentPage > 1) { this.state.currentPage--; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.nextPageBtn.addEventListener('click', () => { if (this.state.currentPage < this.state.totalPages) { this.state.currentPage++; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.zoomLevel.addEventListener('change', (e) => { this.state.zoomLevel = parseFloat(e.target.value); this.renderCurrentPage(); });
            this.elements.applyFlipBtn.addEventListener('click', () => this.applyFlipToAllPages());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadFlippedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFFlipper());