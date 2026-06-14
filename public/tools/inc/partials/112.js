
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFPageRemover {
        constructor() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentPage = 1;
            this.currentFile = null;
            this.pages = []; // Array of page data { thumbnail, rotation }
            this.zoomLevel = 1;
            this.processedPdfBlob = null;

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                mainLayout: document.getElementById('mainLayout'),
                resultSection: document.getElementById('resultSection'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                fileName: document.getElementById('fileName'),
                fileStats: document.getElementById('fileStats'),
                thumbnailsGrid: document.getElementById('thumbnailsGrid'),
                previewCanvas: document.getElementById('previewCanvas'),
                pageNumberInput: document.getElementById('pageNumberInput'),
                totalPages: document.getElementById('totalPages'),
                prevPageBtn: document.getElementById('prevPageBtn'),
                nextPageBtn: document.getElementById('nextPageBtn'),
                zoomLevel: document.getElementById('zoomLevel'),
                downloadBtn: document.getElementById('downloadBtn'),
                resetBtn: document.getElementById('resetBtn'),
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
            const viewport = page.getViewport({ scale: 0.25, rotation: rotation });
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
                this.elements.totalPages.textContent = `of ${this.totalPages}`;
                this.elements.pageNumberInput.max = this.totalPages;
                this.elements.pageNumberInput.value = 1;

                await this.loadPages();
                this.renderThumbnails();
                
                this.elements.uploadSection.style.display = 'none';
                this.elements.mainLayout.style.display = 'grid';
                this.elements.resultSection.classList.remove('show');

                await this.renderCurrentPage();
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
            
            // Re-render thumbnail with new rotation
            const viewport = page.page.getViewport({ scale: 0.25, rotation: page.rotation });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            page.thumbnail = canvas.toDataURL();
            
            this.renderThumbnails();
            
            // If current page is this page, re-render preview
            if (this.currentPage === page.pageNum) {
                await this.renderCurrentPage();
            }
            this.showToast(`Page ${page.pageNum} rotated`, 'success');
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
            this.elements.totalPages.textContent = `of ${this.totalPages}`;
            
            if (this.currentPage > this.totalPages) {
                this.currentPage = this.totalPages;
            }
            if (this.currentPage === deletedPageNum && this.currentPage > this.totalPages) {
                this.currentPage = this.totalPages;
            }
            this.elements.pageNumberInput.max = this.totalPages;
            this.elements.pageNumberInput.value = this.currentPage;
            
            this.renderThumbnails();
            this.renderCurrentPage();
            this.showToast(`Page ${deletedPageNum} removed`, 'success');
        }

        renderThumbnails() {
            this.elements.thumbnailsGrid.innerHTML = '';
            for (let i = 0; i < this.pages.length; i++) {
                const page = this.pages[i];
                const card = document.createElement('div');
                card.className = 'thumbnail-card';
                card.dataset.page = page.pageNum;
                card.innerHTML = `
                    <div class="thumbnail-preview">
                        <img src="${page.thumbnail}" alt="Page ${page.pageNum}">
                        <div class="thumbnail-actions">
                            <div class="action-icon rotate" data-action="rotate" data-index="${i}">
                                <i class="fas fa-undo-alt"></i>
                            </div>
                            <div class="action-icon delete" data-action="delete" data-index="${i}">
                                <i class="fas fa-trash-alt"></i>
                            </div>
                        </div>
                    </div>
                    <div class="thumbnail-number">Page ${page.pageNum}</div>
                `;
                
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('.action-icon')) {
                        this.currentPage = page.pageNum;
                        this.elements.pageNumberInput.value = this.currentPage;
                        this.renderCurrentPage();
                        this.updateActiveThumbnail(page.pageNum);
                    }
                });
                
                this.elements.thumbnailsGrid.appendChild(card);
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
            
            this.updateActiveThumbnail(this.currentPage);
        }

        updateActiveThumbnail(pageNum) {
            document.querySelectorAll('.thumbnail-card').forEach(card => {
                card.style.border = '1px solid #fecaca';
                if (parseInt(card.dataset.page) === pageNum) {
                    card.style.border = '2px solid #dc2626';
                }
            });
        }

        async renderCurrentPage() {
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

        goToPage(pageNum) {
            let page = parseInt(pageNum);
            if (isNaN(page)) page = 1;
            page = Math.max(1, Math.min(page, this.totalPages));
            if (page !== this.currentPage) {
                this.currentPage = page;
                this.elements.pageNumberInput.value = page;
                this.renderCurrentPage();
                this.updateActiveThumbnail(page);
            }
        }

        changePage(delta) {
            const newPage = this.currentPage + delta;
            if (newPage >= 1 && newPage <= this.totalPages) {
                this.currentPage = newPage;
                this.elements.pageNumberInput.value = newPage;
                this.renderCurrentPage();
                this.updateActiveThumbnail(newPage);
            }
        }

        async downloadPdf() {
            if (this.pages.length === 0) {
                this.showToast('No pages to download', 'error');
                return;
            }

            this.showLoading(true, 'Generating PDF...');
            
            try {
                const { PDFDocument } = PDFLib;
                const arrayBuffer = await this.currentFile.arrayBuffer();
                const sourcePdf = await PDFDocument.load(arrayBuffer);
                const newPdf = await PDFDocument.create();
                
                const pageIndices = this.pages.map(p => p.pageNum - 1);
                const pages = await newPdf.copyPages(sourcePdf, pageIndices);
                
                // Apply rotations if any
                for (let i = 0; i < pages.length; i++) {
                    const page = pages[i];
                    const rotation = this.pages[i].rotation;
                    if (rotation !== 0) {
                        page.setRotation(rotation);
                    }
                    newPdf.addPage(page);
                }
                
                const pdfBytes = await newPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${this.currentFile.name.replace('.pdf', '')}_pages_removed.pdf`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 100);
                this.showToast('PDF downloaded successfully', 'success');
            } catch (error) {
                this.showToast('Error creating PDF: ' + error.message, 'error');
            }
            
            this.showLoading(false);
        }

        resetTool() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentPage = 1;
            this.currentFile = null;
            this.pages = [];
            this.processedPdfBlob = null;
            
            this.elements.uploadSection.style.display = 'block';
            this.elements.mainLayout.style.display = 'none';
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
            this.elements.prevPageBtn.addEventListener('click', () => this.changePage(-1));
            this.elements.nextPageBtn.addEventListener('click', () => this.changePage(1));
            this.elements.pageNumberInput.addEventListener('change', (e) => this.goToPage(e.target.value));
            this.elements.zoomLevel.addEventListener('change', (e) => { this.zoomLevel = parseFloat(e.target.value); this.renderCurrentPage(); });
            this.elements.downloadBtn.addEventListener('click', () => this.downloadPdf());
            this.elements.resetBtn.addEventListener('click', () => this.resetTool());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFPageRemover());