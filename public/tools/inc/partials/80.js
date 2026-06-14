 pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFEnhancer {
        constructor() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                isProcessing: false,
                pageCanvases: [],
                settings: { brightness: 0, contrast: 0, sharpness: 0, saturation: 0 },
                zoomLevel: 1
            };

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                mainLayout: document.getElementById('mainLayout'),
                resultSection: document.getElementById('resultSection'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                addMoreBtn: document.getElementById('addMoreBtn'),
                fileName: document.getElementById('fileName'),
                pageCount: document.getElementById('pageCount'),
                fileSize: document.getElementById('fileSize'),
                previewCanvas: document.getElementById('previewCanvas'),
                pageIndicator: document.getElementById('pageIndicator'),
                prevPageBtn: document.getElementById('prevPageBtn'),
                nextPageBtn: document.getElementById('nextPageBtn'),
                zoomLevel: document.getElementById('zoomLevel'),
                applyEnhanceBtn: document.getElementById('applyEnhanceBtn'),
                resetEnhanceBtn: document.getElementById('resetEnhanceBtn'),
                downloadResultBtn: document.getElementById('downloadResultBtn'),
                newDocumentResultBtn: document.getElementById('newDocumentResultBtn'),
                resultMessage: document.getElementById('resultMessage'),
                toastContainer: document.getElementById('toastContainer'),
                brightnessSlider: document.getElementById('brightnessSlider'),
                brightnessVal: document.getElementById('brightnessVal'),
                contrastSlider: document.getElementById('contrastSlider'),
                contrastVal: document.getElementById('contrastVal'),
                sharpnessSlider: document.getElementById('sharpnessSlider'),
                sharpnessVal: document.getElementById('sharpnessVal'),
                saturationSlider: document.getElementById('saturationSlider'),
                saturationVal: document.getElementById('saturationVal')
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

        setupSliders() {
            this.elements.brightnessSlider.addEventListener('input', () => {
                this.state.settings.brightness = parseInt(this.elements.brightnessSlider.value);
                this.elements.brightnessVal.textContent = (this.state.settings.brightness > 0 ? '+' : '') + this.state.settings.brightness + '%';
                this.renderCurrentPage();
            });
            this.elements.contrastSlider.addEventListener('input', () => {
                this.state.settings.contrast = parseInt(this.elements.contrastSlider.value);
                this.elements.contrastVal.textContent = (this.state.settings.contrast > 0 ? '+' : '') + this.state.settings.contrast + '%';
                this.renderCurrentPage();
            });
            this.elements.sharpnessSlider.addEventListener('input', () => {
                this.state.settings.sharpness = parseInt(this.elements.sharpnessSlider.value);
                this.elements.sharpnessVal.textContent = this.state.settings.sharpness + '%';
                this.renderCurrentPage();
            });
            this.elements.saturationSlider.addEventListener('input', () => {
                this.state.settings.saturation = parseInt(this.elements.saturationSlider.value);
                this.elements.saturationVal.textContent = (this.state.settings.saturation > 0 ? '+' : '') + this.state.settings.saturation + '%';
                this.renderCurrentPage();
            });
        }

        applyImageEnhancement(imageData, settings) {
            const data = imageData.data;
            const brightness = settings.brightness / 100;
            const contrast = settings.contrast / 100;
            const saturation = settings.saturation / 100;
            
            for (let i = 0; i < data.length; i += 4) {
                let r = data[i];
                let g = data[i+1];
                let b = data[i+2];
                
                if (brightness !== 0) {
                    r = r + (255 * brightness);
                    g = g + (255 * brightness);
                    b = b + (255 * brightness);
                }
                
                if (contrast !== 0) {
                    const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
                    r = factor * (r - 128) + 128;
                    g = factor * (g - 128) + 128;
                    b = factor * (b - 128) + 128;
                }
                
                if (saturation !== 0) {
                    const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
                    const satFactor = 1 + saturation;
                    r = gray + (r - gray) * satFactor;
                    g = gray + (g - gray) * satFactor;
                    b = gray + (b - gray) * satFactor;
                }
                
                data[i] = Math.min(255, Math.max(0, r));
                data[i+1] = Math.min(255, Math.max(0, g));
                data[i+2] = Math.min(255, Math.max(0, b));
            }
            
            if (settings.sharpness > 0) {
                const sharpenFactor = settings.sharpness / 100;
                const tempData = new Uint8ClampedArray(data);
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = Math.min(255, Math.max(0, tempData[i] + (tempData[i] - tempData[i]) * sharpenFactor));
                    data[i+1] = Math.min(255, Math.max(0, tempData[i+1] + (tempData[i+1] - tempData[i+1]) * sharpenFactor));
                    data[i+2] = Math.min(255, Math.max(0, tempData[i+2] + (tempData[i+2] - tempData[i+2]) * sharpenFactor));
                }
            }
            
            return imageData;
        }

        setupDragAndDrop() {
            const drop = this.elements.dropArea;
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e => drop.addEventListener(e, (e) => e.preventDefault()));
            ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, () => drop.classList.add('drag-over')));
            ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, () => drop.classList.remove('drag-over')));
            drop.addEventListener('drop', (e) => {
                const files = e.dataTransfer.files;
                if (files.length) this.loadFirstPdfFile(files[0]);
                else this.showToast('Please upload a PDF file', 'error');
            });
        }

        async loadFirstPdfFile(file) {
            if (!file || !file.type.includes('pdf')) {
                this.showToast('Please select a valid PDF file', 'error');
                return;
            }
            try {
                this.elements.dropArea.innerHTML = `<div class="spinner"></div><p style="margin-top:1rem;">Loading PDF...</p>`;
                const arrayBuffer = await file.arrayBuffer();
                this.state.pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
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
                this.showToast('Failed to load PDF', 'error');
                this.resetUploadArea();
            }
        }

        async addMoreFiles() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.pdf';
            input.multiple = true;
            input.onchange = async (e) => {
                if (e.target.files.length) {
                    await this.loadFirstPdfFile(e.target.files[0]);
                }
            };
            input.click();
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

                const imgData = tempCtx.getImageData(0, 0, viewport.width, viewport.height);
                const enhancedData = this.applyImageEnhancement(imgData, this.state.settings);
                tempCtx.putImageData(enhancedData, 0, 0);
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

        async applyEnhanceToAllPages() {
            if (!this.state.pdfDoc || this.state.isProcessing) return;
            this.state.isProcessing = true;
            this.elements.applyEnhanceBtn.disabled = true;
            this.elements.applyEnhanceBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div>';
            this.state.pageCanvases = [];

            try {
                for (let i = 1; i <= this.state.totalPages; i++) {
                    const page = await this.state.pdfDoc.getPage(i);
                    const viewport = page.getViewport({ scale: 1.5 });
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);

                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = viewport.width;
                    tempCanvas.height = viewport.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    await page.render({ canvasContext: tempCtx, viewport }).promise;

                    const imgData = tempCtx.getImageData(0, 0, viewport.width, viewport.height);
                    const enhancedData = this.applyImageEnhancement(imgData, this.state.settings);
                    tempCtx.putImageData(enhancedData, 0, 0);
                    ctx.drawImage(tempCanvas, 0, 0);
                    this.state.pageCanvases.push(canvas);
                }
                
                // Hide main layout and show result section
                this.elements.mainLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                this.elements.resultMessage.innerHTML = `Enhanced ${this.state.totalPages} page(s)<br>Settings applied: Brightness: ${this.state.settings.brightness}%, Contrast: ${this.state.settings.contrast}%, Sharpness: ${this.state.settings.sharpness}%, Saturation: ${this.state.settings.saturation}%`;
                this.showToast('Enhancement applied successfully', 'success');
            } catch (error) {
                this.showToast('Error applying enhancement', 'error');
            }
            this.elements.applyEnhanceBtn.disabled = false;
            this.elements.applyEnhanceBtn.innerHTML = '<i class="fas fa-magic"></i> Apply Enhancement';
            this.state.isProcessing = false;
        }

        async downloadEnhancedPdf() {
            if (this.state.pageCanvases.length === 0) {
                this.showToast('Apply enhancement first', 'warning');
                return;
            }
            try {
                const { PDFDocument } = PDFLib;
                const pdfDoc = await PDFDocument.create();
                for (const canvas of this.state.pageCanvases) {
                    const jpegData = await new Promise(resolve => {
                        canvas.toBlob(blob => {
                            const reader = new FileReader();
                            reader.onload = () => resolve(reader.result);
                            reader.readAsDataURL(blob);
                        }, 'image/jpeg', 0.95);
                    });
                    const jpgImage = await pdfDoc.embedJpg(jpegData.split(',')[1]);
                    const page = pdfDoc.addPage([canvas.width, canvas.height]);
                    page.drawImage(jpgImage, { x: 0, y: 0, width: canvas.width, height: canvas.height });
                }
                const pdfBytes = await pdfDoc.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `enhanced-${this.state.currentFile.name}`;
                a.click();
                URL.revokeObjectURL(url);
                this.showToast('Download started', 'success');
            } catch (error) {
                this.showToast('Download failed', 'error');
            }
        }

        resetSettings() {
            this.state.settings = { brightness: 0, contrast: 0, sharpness: 0, saturation: 0 };
            this.elements.brightnessSlider.value = 0;
            this.elements.brightnessVal.textContent = '0%';
            this.elements.contrastSlider.value = 0;
            this.elements.contrastVal.textContent = '0%';
            this.elements.sharpnessSlider.value = 0;
            this.elements.sharpnessVal.textContent = '0%';
            this.elements.saturationSlider.value = 0;
            this.elements.saturationVal.textContent = '0%';
            if (this.state.pdfDoc) this.renderCurrentPage();
            this.showToast('Settings reset', 'info');
        }

        resetTool() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                isProcessing: false,
                pageCanvases: [],
                settings: { brightness: 0, contrast: 0, sharpness: 0, saturation: 0 },
                zoomLevel: 1
            };
            this.elements.uploadSection.style.display = 'block';
            this.elements.mainLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.resetUploadArea();
        }

        resetUploadArea() {
            this.elements.dropArea.innerHTML = `
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose PDF files</h3>
                <p>Drag and drop or click to browse (multiple files allowed)</p>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
            `;
            this.elements.browseBtn = document.getElementById('browseBtn');
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.setupDragAndDrop();
        }

        init() {
            this.setupDragAndDrop();
            this.setupSliders();
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.addMoreBtn.addEventListener('click', () => this.addMoreFiles());
            this.elements.pdfInput.addEventListener('change', (e) => { if (e.target.files.length) this.loadFirstPdfFile(e.target.files[0]); });
            this.elements.prevPageBtn.addEventListener('click', () => { if (this.state.currentPage > 1) { this.state.currentPage--; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.nextPageBtn.addEventListener('click', () => { if (this.state.currentPage < this.state.totalPages) { this.state.currentPage++; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.zoomLevel.addEventListener('change', (e) => { this.state.zoomLevel = parseFloat(e.target.value); this.renderCurrentPage(); });
            this.elements.applyEnhanceBtn.addEventListener('click', () => this.applyEnhanceToAllPages());
            this.elements.resetEnhanceBtn.addEventListener('click', () => this.resetSettings());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadEnhancedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFEnhancer());