
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFReverser {
        constructor() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentPage = 1;
            this.currentFile = null;
            this.pages = []; // { pageNum, thumbnail, rotation, page }
            this.processedPdfBlob = null;
            this.zoomLevel = 1;

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                editorLayout: document.getElementById('editorLayout'),
                resultSection: document.getElementById('resultSection'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                fileName: document.getElementById('fileName'),
                fileStats: document.getElementById('fileStats'),
                pagesGrid: document.getElementById('pagesGrid'),
                previewCanvas: document.getElementById('previewCanvas'),
                reverseBtn: document.getElementById('reverseBtn'),
                resetBtn: document.getElementById('resetBtn'),
                pageSizeSelect: document.getElementById('pageSizeSelect'),
                qualitySelect: document.getElementById('qualitySelect'),
                downloadResultBtn: document.getElementById('downloadResultBtn'),
                newDocumentResultBtn: document.getElementById('newDocumentResultBtn'),
                resultMessage: document.getElementById('resultMessage'),
                toastContainer: document.getElementById('toastContainer'),
                loadingOverlay: document.getElementById('loadingOverlay'),
                loadingText: document.getElementById('loadingText')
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

        showLoading(show, text = 'Loading...') {
            if (show) {
                this.elements.loadingText.textContent = text;
                this.elements.loadingOverlay.classList.add('show');
            } else {
                this.elements.loadingOverlay.classList.remove('show');
            }
        }

        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
        }

        getPageSizeInPoints(sizeType) {
            const mmToPoints = 2.83465;
            switch(sizeType) {
                case 'A4': return { width: 210 * mmToPoints, height: 297 * mmToPoints };
                case 'Letter': return { width: 612, height: 792 };
                case 'Legal': return { width: 612, height: 1008 };
                case 'A3': return { width: 297 * mmToPoints, height: 420 * mmToPoints };
                case 'A5': return { width: 148 * mmToPoints, height: 210 * mmToPoints };
                default: return null;
            }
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

        async generateThumbnail(page, pageNum, rotation = 0) {
            const viewport = page.getViewport({ scale: 0.3, rotation: rotation });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            return canvas.toDataURL();
        }

        async loadPdfFile(file) {
            try {
                this.elements.dropArea.innerHTML = `<div class="spinner"></div><p style="margin-top:1rem;">Loading PDF...</p>`;
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                this.pdfDoc = await loadingTask.promise;
                this.totalPages = this.pdfDoc.numPages;
                this.currentPage = 1;
                this.currentFile = file;
                this.pages = [];

                this.elements.fileName.textContent = file.name;
                this.elements.fileStats.textContent = `${this.formatFileSize(file.size)} • ${this.totalPages} pages`;

                await this.loadPages();
                this.renderPagesGrid();
                await this.renderPreview();
                
                this.elements.uploadSection.style.display = 'none';
                this.elements.editorLayout.style.display = 'grid';
                this.elements.resultSection.classList.remove('show');
                
                this.showToast('PDF loaded successfully', 'success');
            } catch (error) {
                this.showToast('Failed to load PDF', 'error');
                this.resetUploadArea();
            }
        }

        async loadPages() {
            for (let i = 1; i <= this.totalPages; i++) {
                const page = await this.pdfDoc.getPage(i);
                const thumbnail = await this.generateThumbnail(page, i);
                this.pages.push({
                    pageNum: i,
                    thumbnail: thumbnail,
                    rotation: 0,
                    page: page
                });
            }
        }

        async rotatePage(index) {
            const page = this.pages[index];
            page.rotation = (page.rotation + 90) % 360;
            
            const viewport = page.page.getViewport({ scale: 0.3, rotation: page.rotation });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            page.thumbnail = canvas.toDataURL();
            
            this.renderPagesGrid();
            if (this.currentPage === page.pageNum) {
                await this.renderPreview();
            }
            this.showToast(`Page ${page.pageNum} rotated ${page.rotation}°`, 'success');
        }

        deletePage(index) {
            if (this.pages.length <= 1) {
                this.showToast('Cannot delete the last page. PDF must have at least one page.', 'error');
                return;
            }
            
            const deletedPageNum = this.pages[index].pageNum;
            this.pages.splice(index, 1);
            
            // Update page numbers
            for (let i = 0; i < this.pages.length; i++) {
                this.pages[i].pageNum = i + 1;
            }
            
            this.totalPages = this.pages.length;
            this.elements.fileStats.textContent = `${this.formatFileSize(this.currentFile.size)} • ${this.totalPages} pages`;
            
            if (this.currentPage > this.totalPages) {
                this.currentPage = this.totalPages;
            }
            if (this.currentPage === deletedPageNum && this.currentPage > this.totalPages) {
                this.currentPage = this.totalPages;
            }
            
            this.renderPagesGrid();
            this.renderPreview();
            this.showToast(`Page ${deletedPageNum} removed`, 'success');
        }

        renderPagesGrid() {
            this.elements.pagesGrid.innerHTML = '';
            for (let i = 0; i < this.pages.length; i++) {
                const page = this.pages[i];
                const card = document.createElement('div');
                card.className = 'page-card';
                card.dataset.page = page.pageNum;
                card.innerHTML = `
                    <div class="page-preview">
                        <img src="${page.thumbnail}" alt="Page ${page.pageNum}">
                        <div class="page-actions">
                            <div class="action-icon rotate" data-index="${i}">
                                <i class="fas fa-undo-alt"></i>
                            </div>
                            <div class="action-icon delete" data-index="${i}">
                                <i class="fas fa-trash-alt"></i>
                            </div>
                        </div>
                    </div>
                    <div class="page-number">Page ${page.pageNum}</div>
                `;
                
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('.action-icon')) {
                        this.currentPage = page.pageNum;
                        this.renderPreview();
                        this.updateActiveCard(page.pageNum);
                    }
                });
                
                this.elements.pagesGrid.appendChild(card);
            }
            
            // Add event listeners for action buttons
            document.querySelectorAll('.action-icon.rotate').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    this.rotatePage(index);
                });
            });
            
            document.querySelectorAll('.action-icon.delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    this.deletePage(index);
                });
            });
            
            this.updateActiveCard(this.currentPage);
        }

        updateActiveCard(pageNum) {
            document.querySelectorAll('.page-card').forEach(card => {
                card.style.border = '1px solid #fecaca';
                if (parseInt(card.dataset.page) === pageNum) {
                    card.style.border = '2px solid #dc2626';
                }
            });
        }

        async renderPreview() {
            if (!this.pdfDoc) return;
            try {
                const pageData = this.pages.find(p => p.pageNum === this.currentPage);
                if (!pageData) return;
                
                const rotation = pageData.rotation;
                const page = await this.pdfDoc.getPage(this.currentPage);
                const viewport = page.getViewport({ scale: this.zoomLevel * 1.2, rotation: rotation });
                
                this.elements.previewCanvas.width = viewport.width;
                this.elements.previewCanvas.height = viewport.height;
                const ctx = this.elements.previewCanvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, viewport.width, viewport.height);
                await page.render({ canvasContext: ctx, viewport }).promise;
            } catch (error) {
                console.warn('Render error:', error);
            }
        }

        async processPDF() {
            if (this.pages.length === 0) {
                this.showToast('Please load a PDF first', 'warning');
                return;
            }

            this.showLoading(true, 'Processing PDF...');
            this.elements.reverseBtn.disabled = true;
            this.elements.reverseBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div> Processing...';

            try {
                const { PDFDocument } = PDFLib;
                const arrayBuffer = await this.currentFile.arrayBuffer();
                const sourcePdf = await PDFDocument.load(arrayBuffer);
                const newPdf = await PDFDocument.create();
                
                const pageSizeType = this.elements.pageSizeSelect.value;
                const customSize = this.getPageSizeInPoints(pageSizeType);
                const quality = this.elements.qualitySelect.value;
                
                // Process pages in reverse order with their rotations
                for (let i = this.pages.length - 1; i >= 0; i--) {
                    const pageData = this.pages[i];
                    const [page] = await newPdf.copyPages(sourcePdf, [pageData.pageNum - 1]);
                    
                    // Apply rotation
                    if (pageData.rotation !== 0) {
                        page.setRotation(pageData.rotation);
                    }
                    
                    // Apply custom page size
                    if (customSize) {
                        const { width, height } = page.getSize();
                        const scaleX = customSize.width / width;
                        const scaleY = customSize.height / height;
                        const scale = Math.min(scaleX, scaleY);
                        page.scale(scale, scale);
                        page.setSize(customSize.width, customSize.height);
                    }
                    
                    newPdf.addPage(page);
                }
                
                let pdfBytes = await newPdf.save();
                
                // Apply quality compression if needed
                if (quality === 'low') {
                    // Compress the PDF (simplified - pdf-lib doesn't have built-in compression)
                    // For better compression, we could re-save with options
                    pdfBytes = await newPdf.save();
                } else if (quality === 'medium') {
                    pdfBytes = await newPdf.save();
                }
                
                this.processedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                
                this.elements.editorLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                const reverseText = this.pages.length !== this.totalPages ? 
                    `Original: ${this.totalPages} pages, After deletion: ${this.pages.length} pages, Reversed order` : 
                    `Reversed order of ${this.pages.length} pages`;
                this.elements.resultMessage.innerHTML = `${reverseText}<br>Page size: ${pageSizeType === 'original' ? 'Original' : pageSizeType} | Quality: ${quality}`;
                this.showToast('PDF processed successfully', 'success');
            } catch (error) {
                console.error('Process error:', error);
                this.showToast('Error processing PDF: ' + error.message, 'error');
            }
            
            this.elements.reverseBtn.disabled = false;
            this.elements.reverseBtn.innerHTML = '<i class="fas fa-arrows-alt-v"></i> Reverse & Apply Changes';
            this.showLoading(false);
        }

        downloadProcessedPdf() {
            if (!this.processedPdfBlob) {
                this.showToast('No processed PDF available', 'warning');
                return;
            }
            const url = URL.createObjectURL(this.processedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${this.currentFile.name.replace('.pdf', '')}_processed.pdf`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 100);
            this.showToast('Download started', 'success');
        }

        resetTool() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentPage = 1;
            this.currentFile = null;
            this.pages = [];
            this.processedPdfBlob = null;
            
            this.elements.uploadSection.style.display = 'block';
            this.elements.editorLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.elements.pdfInput.value = '';
            this.resetUploadArea();
        }

        resetUploadArea() {
            this.elements.dropArea.innerHTML = `
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a PDF file</h3>
                <p>Drag and drop or click to browse</p>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
                </div>
            `;
            this.elements.browseBtn = document.getElementById('browseBtn');
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.setupDragAndDrop();
        }

        init() {
            this.setupDragAndDrop();
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) this.loadPdfFile(e.target.files[0]); });
            this.elements.reverseBtn.addEventListener('click', () => this.processPDF());
            this.elements.resetBtn.addEventListener('click', () => this.resetTool());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadProcessedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFReverser());