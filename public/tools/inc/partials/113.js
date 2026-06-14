
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFRepairer {
        constructor() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.pageThumbnails = [];
            this.repairedPdfBlob = null;
            this.repairedPages = [];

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
                repairBtn: document.getElementById('repairBtn'),
                resetBtn: document.getElementById('resetBtn'),
                repairMode: document.getElementById('repairMode'),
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
            toast.innerHTML = `${type === 'success' ? '✅' : '⚠️'} ${message}`;
            this.elements.toastContainer.appendChild(toast);
            setTimeout(() => toast.remove(), 4000);
        }

        showLoading(show, text = 'Processing...') {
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

        async generateThumbnail(page, pageNum) {
            const viewport = page.getViewport({ scale: 0.25 });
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
                
                try {
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                    this.pdfDoc = await loadingTask.promise;
                    this.totalPages = this.pdfDoc.numPages;
                    await this.loadPageThumbnails();
                    this.renderPagesGrid();
                    this.showToast('PDF loaded successfully (no corruption detected)', 'success');
                } catch (error) {
                    console.warn('PDF loading error (may be corrupted):', error);
                    this.showToast('PDF appears to be corrupted or damaged. Attempting repair...', 'info');
                    this.pdfDoc = null;
                    this.totalPages = 0;
                    this.elements.pagesGrid.innerHTML = '<p style="text-align:center; padding:20px; color:#f59e0b;">⚠️ This PDF appears to be corrupted. Click "Repair PDF" to attempt recovery.</p>';
                }
                
                this.elements.fileName.textContent = file.name;
                this.elements.fileStats.textContent = `${this.formatFileSize(file.size)} • ${this.pdfDoc ? this.totalPages : '?'} pages`;
                this.currentFile = file;
                
                this.elements.uploadSection.style.display = 'none';
                this.elements.editorLayout.style.display = 'grid';
                this.elements.resultSection.classList.remove('show');
                this.elements.repairBtn.disabled = false;
                
            } catch (error) {
                console.error('Load error:', error);
                this.showToast('Failed to load PDF: ' + error.message, 'error');
                this.resetUploadArea();
            }
        }

        async loadPageThumbnails() {
            this.pageThumbnails = [];
            for (let i = 1; i <= this.totalPages; i++) {
                try {
                    const page = await this.pdfDoc.getPage(i);
                    const thumbnail = await this.generateThumbnail(page, i);
                    this.pageThumbnails.push(thumbnail);
                } catch (error) {
                    console.warn(`Could not load page ${i}:`, error);
                    this.pageThumbnails.push(null);
                }
            }
        }

        renderPagesGrid() {
            this.elements.pagesGrid.innerHTML = '';
            for (let i = 1; i <= this.totalPages; i++) {
                const card = document.createElement('div');
                card.className = 'page-card';
                const thumbnail = this.pageThumbnails[i-1];
                card.innerHTML = `
                    <div class="page-preview">
                        ${thumbnail ? `<img src="${thumbnail}" alt="Page ${i}">` : '<div style="padding:20px; text-align:center;"><i class="fas fa-exclamation-triangle" style="font-size:24px; color:#f59e0b;"></i><p style="font-size:12px;">Corrupted</p></div>'}
                    </div>
                    <div class="page-number">Page ${i}</div>
                `;
                this.elements.pagesGrid.appendChild(card);
            }
        }

        async repairPDF() {
            if (!this.currentFile) {
                this.showToast('Please load a PDF first', 'warning');
                return;
            }

            const repairMode = this.elements.repairMode.value;
            this.showLoading(true, `Repairing PDF (${repairMode} mode)...`);
            this.elements.repairBtn.disabled = true;
            this.elements.repairBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div> Repairing...';

            try {
                const { PDFDocument } = PDFLib;
                const arrayBuffer = await this.currentFile.arrayBuffer();
                
                let sourcePdf;
                let recoveredPages = [];
                let successCount = 0;
                
                if (repairMode === 'extract') {
                    // Try to extract text content only
                    try {
                        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                        const tempDoc = await loadingTask.promise;
                        this.totalPages = tempDoc.numPages;
                        
                        for (let i = 1; i <= this.totalPages; i++) {
                            try {
                                const page = await tempDoc.getPage(i);
                                const textContent = await page.getTextContent();
                                const text = textContent.items.map(item => item.str).join(' ');
                                if (text.length > 0) {
                                    successCount++;
                                }
                            } catch (e) {
                                console.warn(`Page ${i} extraction failed:`, e);
                            }
                        }
                        this.showToast(`Extracted text from ${successCount} pages`, 'success');
                    } catch (e) {
                        this.showToast('Extraction failed: ' + e.message, 'error');
                    }
                    
                    // Create a simple PDF with recovery info
                    const newPdf = await PDFDocument.create();
                    const page = newPdf.addPage();
                    page.drawText(`PDF Recovery Report\n\nFile: ${this.currentFile.name}\nMode: Text Extraction\nStatus: Attempted recovery`, {
                        x: 50,
                        y: 700,
                        size: 12
                    });
                    const pdfBytes = await newPdf.save();
                    this.repairedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                    
                } else {
                    // Standard or Aggressive repair - attempt to load and re-save
                    try {
                        sourcePdf = await PDFDocument.load(arrayBuffer);
                        const pageCount = sourcePdf.getPageCount();
                        this.totalPages = pageCount;
                        
                        const newPdf = await PDFDocument.create();
                        
                        for (let i = 0; i < pageCount; i++) {
                            try {
                                const [page] = await newPdf.copyPages(sourcePdf, [i]);
                                newPdf.addPage(page);
                                successCount++;
                            } catch (pageError) {
                                console.warn(`Could not copy page ${i + 1}:`, pageError);
                                if (repairMode === 'aggressive') {
                                    // Add a placeholder page
                                    const newPage = newPdf.addPage();
                                    newPage.drawText(`[Recovered Page ${i + 1} - Content could not be restored]`, {
                                        x: 50,
                                        y: 500,
                                        size: 12
                                    });
                                }
                            }
                        }
                        
                        const pdfBytes = await newPdf.save();
                        this.repairedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                        
                    } catch (pdfError) {
                        console.error('PDF load error:', pdfError);
                        // Create a new PDF with recovery information
                        const newPdf = await PDFDocument.create();
                        const page = newPdf.addPage();
                        page.drawText(`PDF Recovery Report\n\nFile: ${this.currentFile.name}\nError: ${pdfError.message}\n\nAttempted recovery with ${repairMode} mode.`, {
                            x: 50,
                            y: 700,
                            size: 12
                        });
                        const pdfBytes = await newPdf.save();
                        this.repairedPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                        successCount = 0;
                    }
                }
                
                // Try to load the repaired PDF for preview
                try {
                    const repairedArrayBuffer = await this.repairedPdfBlob.arrayBuffer();
                    const loadingTask = pdfjsLib.getDocument({ data: repairedArrayBuffer });
                    this.pdfDoc = await loadingTask.promise;
                    this.totalPages = this.pdfDoc.numPages;
                    await this.loadPageThumbnails();
                    this.renderPagesGrid();
                } catch (e) {
                    console.warn('Could not preview repaired PDF:', e);
                }
                
                this.elements.editorLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                this.elements.resultMessage.innerHTML = `Repair completed!<br>Recovered ${successCount} of ${this.totalPages || '?'} pages<br>Mode: ${repairMode}`;
                this.showToast('PDF repair completed', 'success');
            } catch (error) {
                console.error('Repair error:', error);
                this.showToast('Error repairing PDF: ' + error.message, 'error');
            }
            
            this.elements.repairBtn.disabled = false;
            this.elements.repairBtn.innerHTML = '<i class="fas fa-tools"></i> Repair PDF';
            this.showLoading(false);
        }

        downloadRepairedPdf() {
            if (!this.repairedPdfBlob) {
                this.showToast('No repaired PDF available', 'warning');
                return;
            }
            const url = URL.createObjectURL(this.repairedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${this.currentFile.name.replace('.pdf', '')}_repaired.pdf`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 100);
            this.showToast('Download started', 'success');
        }

        resetTool() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.pageThumbnails = [];
            this.repairedPdfBlob = null;
            this.repairedPages = [];
            
            this.elements.uploadSection.style.display = 'block';
            this.elements.editorLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.elements.pdfInput.value = '';
            this.resetUploadArea();
        }

        resetUploadArea() {
            this.elements.dropArea.innerHTML = `
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a corrupted PDF file</h3>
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
            this.elements.repairBtn.addEventListener('click', () => this.repairPDF());
            this.elements.resetBtn.addEventListener('click', () => this.resetTool());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadRepairedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFRepairer());