
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFExtractor {
        constructor() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                selectedPages: new Set(),
                pageThumbnails: [],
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
                pagesGrid: document.getElementById('pagesGrid'),
                previewCanvas: document.getElementById('previewCanvas'),
                pageIndicator: document.getElementById('pageIndicator'),
                prevPageBtn: document.getElementById('prevPageBtn'),
                nextPageBtn: document.getElementById('nextPageBtn'),
                zoomLevel: document.getElementById('zoomLevel'),
                selectAllBtn: document.getElementById('selectAllBtn'),
                deselectAllBtn: document.getElementById('deselectAllBtn'),
                extractBtn: document.getElementById('extractBtn'),
                applyRangeBtn: document.getElementById('applyRangeBtn'),
                rangeInput: document.getElementById('rangeInput'),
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

        async generateThumbnail(page, pageNum) {
            const viewport = page.getViewport({ scale: 0.3 });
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
                this.state.pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                this.state.totalPages = this.state.pdfDoc.numPages;
                this.state.currentPage = 1;
                this.state.currentFile = file;
                this.state.selectedPages.clear();

                this.elements.fileName.textContent = file.name;
                this.elements.pageCount.textContent = `${this.state.totalPages} pages`;
                this.elements.fileSize.textContent = this.formatFileSize(file.size);

                await this.loadPageThumbnails();
                this.renderPagesGrid();
                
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

        async loadPageThumbnails() {
            this.state.pageThumbnails = [];
            for (let i = 1; i <= this.state.totalPages; i++) {
                const page = await this.state.pdfDoc.getPage(i);
                const thumbnail = await this.generateThumbnail(page, i);
                this.state.pageThumbnails.push(thumbnail);
            }
        }

        renderPagesGrid() {
            this.elements.pagesGrid.innerHTML = '';
            for (let i = 1; i <= this.state.totalPages; i++) {
                const isSelected = this.state.selectedPages.has(i);
                const card = document.createElement('div');
                card.className = `page-card ${isSelected ? 'selected' : ''}`;
                card.dataset.page = i;
                card.innerHTML = `
                    <div class="page-preview">
                        <img src="${this.state.pageThumbnails[i-1]}" alt="Page ${i}">
                    </div>
                    <div class="page-number">Page ${i}</div>
                `;
                card.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.togglePageSelection(i);
                });
                this.elements.pagesGrid.appendChild(card);
            }
        }

        togglePageSelection(pageNum) {
            if (this.state.selectedPages.has(pageNum)) {
                this.state.selectedPages.delete(pageNum);
            } else {
                this.state.selectedPages.add(pageNum);
            }
            this.renderPagesGrid();
            this.updateSelectionInfo();
        }

        updateSelectionInfo() {
            const count = this.state.selectedPages.size;
            this.elements.extractBtn.innerHTML = `<i class="fas fa-cut"></i> Extract ${count} Selected Page${count !== 1 ? 's' : ''}`;
        }

        selectAllPages() {
            for (let i = 1; i <= this.state.totalPages; i++) {
                this.state.selectedPages.add(i);
            }
            this.renderPagesGrid();
            this.updateSelectionInfo();
            this.showToast('All pages selected', 'success');
        }

        deselectAllPages() {
            this.state.selectedPages.clear();
            this.renderPagesGrid();
            this.updateSelectionInfo();
            this.showToast('All pages deselected', 'info');
        }

        applyRange() {
            const rangeText = this.elements.rangeInput.value.trim();
            if (!rangeText) {
                this.showToast('Enter page range (e.g., 1-5, 8, 10-12)', 'warning');
                return;
            }
            
            const newSelection = new Set();
            const parts = rangeText.split(',');
            
            for (const part of parts) {
                const trimmed = part.trim();
                if (trimmed.includes('-')) {
                    const [start, end] = trimmed.split('-').map(Number);
                    if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= this.state.totalPages && start <= end) {
                        for (let i = start; i <= end; i++) newSelection.add(i);
                    }
                } else {
                    const page = Number(trimmed);
                    if (!isNaN(page) && page >= 1 && page <= this.state.totalPages) {
                        newSelection.add(page);
                    }
                }
            }
            
            if (newSelection.size === 0) {
                this.showToast('Invalid range. Please use format like: 1-5, 8, 10-12', 'error');
                return;
            }
            
            this.state.selectedPages = newSelection;
            this.renderPagesGrid();
            this.updateSelectionInfo();
            this.showToast(`Selected ${newSelection.size} page(s)`, 'success');
        }

        async renderCurrentPage() {
            if (!this.state.pdfDoc) return;
            try {
                const page = await this.state.pdfDoc.getPage(this.state.currentPage);
                const viewport = page.getViewport({ scale: this.state.zoomLevel * 1.2 });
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

        updatePageIndicator() {
            this.elements.pageIndicator.textContent = `${this.state.currentPage} / ${this.state.totalPages}`;
            this.elements.prevPageBtn.disabled = this.state.currentPage <= 1;
            this.elements.nextPageBtn.disabled = this.state.currentPage >= this.state.totalPages;
        }

        async extractPages() {
            if (this.state.selectedPages.size === 0) {
                this.showToast('Please select at least one page to extract', 'warning');
                return;
            }

            this.elements.extractBtn.disabled = true;
            this.elements.extractBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div>';

            try {
                const { PDFDocument } = PDFLib;
                const arrayBuffer = await this.state.currentFile.arrayBuffer();
                const sourcePdf = await PDFDocument.load(arrayBuffer);
                const newPdf = await PDFDocument.create();
                
                const sortedPages = Array.from(this.state.selectedPages).sort((a, b) => a - b);
                
                for (const pageNum of sortedPages) {
                    const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
                    newPdf.addPage(copiedPage);
                }
                
                const pdfBytes = await newPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                
                this.extractedBlob = blob;
                this.extractedUrl = url;
                
                this.elements.mainLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                this.elements.resultMessage.innerHTML = `Extracted ${sortedPages.length} page(s)<br>Pages: ${sortedPages.join(', ')}`;
                this.showToast('Extraction completed successfully', 'success');
            } catch (error) {
                this.showToast('Extraction failed: ' + error.message, 'error');
            }
            
            this.elements.extractBtn.disabled = false;
            this.elements.extractBtn.innerHTML = '<i class="fas fa-cut"></i> Extract Selected Pages';
        }

        downloadExtractedPdf() {
            if (this.extractedUrl) {
                const a = document.createElement('a');
                a.href = this.extractedUrl;
                a.download = `extracted-${this.state.currentFile.name}`;
                a.click();
                this.showToast('Download started', 'success');
            } else {
                this.showToast('No extracted PDF available', 'error');
            }
        }

        resetTool() {
            this.state = {
                pdfDoc: null,
                totalPages: 0,
                currentPage: 1,
                currentFile: null,
                selectedPages: new Set(),
                pageThumbnails: [],
                zoomLevel: 1
            };
            if (this.extractedUrl) URL.revokeObjectURL(this.extractedUrl);
            this.elements.uploadSection.style.display = 'block';
            this.elements.mainLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.elements.rangeInput.value = '';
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
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) this.loadPdfFile(e.target.files[0]); });
            this.elements.prevPageBtn.addEventListener('click', () => { if (this.state.currentPage > 1) { this.state.currentPage--; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.nextPageBtn.addEventListener('click', () => { if (this.state.currentPage < this.state.totalPages) { this.state.currentPage++; this.renderCurrentPage(); this.updatePageIndicator(); } });
            this.elements.zoomLevel.addEventListener('change', (e) => { this.state.zoomLevel = parseFloat(e.target.value); this.renderCurrentPage(); });
            this.elements.selectAllBtn.addEventListener('click', () => this.selectAllPages());
            this.elements.deselectAllBtn.addEventListener('click', () => this.deselectAllPages());
            this.elements.extractBtn.addEventListener('click', () => this.extractPages());
            this.elements.applyRangeBtn.addEventListener('click', () => this.applyRange());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadExtractedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFExtractor());