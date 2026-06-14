
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFMerger {
        constructor() {
            this.files = [];
            this.sortable = null;
            this.mergedPdfBlob = null;

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                mainLayout: document.getElementById('mainLayout'),
                resultSection: document.getElementById('resultSection'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                addMoreBtn: document.getElementById('addMoreBtn'),
                filesContainer: document.getElementById('filesContainer'),
                fileCount: document.getElementById('fileCount'),
                totalFiles: document.getElementById('totalFiles'),
                totalPages: document.getElementById('totalPages'),
                totalSize: document.getElementById('totalSize'),
                mergeBtn: document.getElementById('mergeBtn'),
                clearAllBtn: document.getElementById('clearAllBtn'),
                previewCanvas: document.getElementById('previewCanvas'),
                currentFilePreview: document.getElementById('currentFilePreview'),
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

        async getPdfPageCount(file) {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            return pdf.numPages;
        }

        async addFiles(newFiles) {
            let addedCount = 0;
            for (const file of newFiles) {
                if (!file.name.toLowerCase().endsWith('.pdf')) {
                    this.showToast(`${file.name} is not a PDF file`, 'error');
                    continue;
                }
                
                // Check if file already exists (by name and size)
                const exists = this.files.some(f => f.name === file.name && f.size === file.size);
                if (exists) {
                    this.showToast(`${file.name} already added`, 'warning');
                    continue;
                }
                
                const pages = await this.getPdfPageCount(file);
                this.files.push({
                    id: Date.now() + Math.random() + addedCount,
                    file: file,
                    name: file.name,
                    size: file.size,
                    pages: pages
                });
                addedCount++;
            }
            
            if (addedCount > 0) {
                this.renderFileList();
                this.updateStats();
                this.showToast(`${addedCount} file(s) added successfully`, 'success');
            }
        }

        async renderFileList() {
            this.elements.filesContainer.innerHTML = '';
            
            for (let i = 0; i < this.files.length; i++) {
                const f = this.files[i];
                const div = document.createElement('div');
                div.className = 'file-item';
                div.setAttribute('data-id', f.id);
                div.innerHTML = `
                    <div class="file-info">
                        <div class="file-preview-icon"><i class="fas fa-file-pdf"></i></div>
                        <div class="file-details">
                            <div class="file-name">${this.escapeHtml(f.name)}</div>
                            <div class="file-size">${this.formatFileSize(f.size)}</div>
                        </div>
                        <div class="file-pages">${f.pages} pages</div>
                    </div>
                    <button class="remove-file" data-id="${f.id}"><i class="fas fa-times"></i></button>
                `;
                
                div.querySelector('.remove-file').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.removeFile(f.id);
                });
                
                div.addEventListener('click', async () => {
                    await this.previewFile(f.file);
                });
                
                this.elements.filesContainer.appendChild(div);
            }
            
            if (this.sortable) {
                this.sortable.destroy();
            }
            
            if (this.files.length > 1) {
                this.sortable = new Sortable(this.elements.filesContainer, {
                    animation: 200,
                    onEnd: () => {
                        const items = this.elements.filesContainer.querySelectorAll('.file-item');
                        const newOrder = [];
                        items.forEach(item => {
                            const id = parseFloat(item.querySelector('.remove-file').dataset.id);
                            const fileData = this.files.find(f => f.id === id);
                            if (fileData) newOrder.push(fileData);
                        });
                        this.files = newOrder;
                        this.updateStats();
                        this.showToast('Order updated', 'info');
                    }
                });
            }
            
            if (this.files.length > 0) {
                await this.previewFile(this.files[0].file);
            } else {
                this.clearPreview();
            }
        }

        async previewFile(file) {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                const page = await pdf.getPage(1);
                const viewport = page.getViewport({ scale: 1.2 });
                
                this.elements.previewCanvas.width = viewport.width;
                this.elements.previewCanvas.height = viewport.height;
                
                const ctx = this.elements.previewCanvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, viewport.width, viewport.height);
                
                await page.render({ canvasContext: ctx, viewport }).promise;
                this.elements.currentFilePreview.textContent = `Preview: ${file.name}`;
            } catch (error) {
                console.error('Preview error:', error);
            }
        }

        clearPreview() {
            const ctx = this.elements.previewCanvas.getContext('2d');
            ctx.clearRect(0, 0, this.elements.previewCanvas.width, this.elements.previewCanvas.height);
            this.elements.currentFilePreview.textContent = 'No file selected';
        }

        removeFile(id) {
            this.files = this.files.filter(f => f.id !== id);
            this.renderFileList();
            this.updateStats();
            this.showToast('File removed', 'info');
        }

        updateStats() {
            const totalFiles = this.files.length;
            const totalPages = this.files.reduce((sum, f) => sum + f.pages, 0);
            const totalSize = this.files.reduce((sum, f) => sum + f.size, 0);
            
            this.elements.fileCount.textContent = `${totalFiles} file(s)`;
            this.elements.totalFiles.textContent = totalFiles;
            this.elements.totalPages.textContent = totalPages;
            this.elements.totalSize.textContent = this.formatFileSize(totalSize);
        }

        clearAll() {
            if (this.files.length === 0) return;
            if (confirm('Are you sure you want to remove all files?')) {
                this.files = [];
                this.renderFileList();
                this.updateStats();
                this.clearPreview();
                this.showToast('All files cleared', 'info');
            }
        }

        async mergePDFs() {
            if (this.files.length < 1) {
                this.showToast('Please add at least 1 PDF file to merge', 'warning');
                return;
            }
            
            this.elements.mergeBtn.disabled = true;
            this.elements.mergeBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div> Merging...';
            
            try {
                const { PDFDocument } = PDFLib;
                const mergedPdf = await PDFDocument.create();
                
                for (let i = 0; i < this.files.length; i++) {
                    const file = this.files[i].file;
                    const arrayBuffer = await file.arrayBuffer();
                    const pdf = await PDFDocument.load(arrayBuffer);
                    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                    pages.forEach(page => mergedPdf.addPage(page));
                    
                    this.elements.mergeBtn.innerHTML = `<div class="spinner" style="width:20px;height:20px;"></div> Processing ${i+1}/${this.files.length}...`;
                }
                
                const mergedPdfBytes = await mergedPdf.save();
                this.mergedPdfBlob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
                
                this.elements.mainLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                const totalFiles = this.files.length;
                const totalPages = this.files.reduce((sum, f) => sum + f.pages, 0);
                this.elements.resultMessage.innerHTML = `Merged ${totalFiles} file(s) with ${totalPages} total pages.<br>Download your merged PDF below.`;
                this.showToast('PDFs merged successfully', 'success');
            } catch (error) {
                console.error('Merge error:', error);
                this.showToast('Error merging PDFs: ' + error.message, 'error');
            }
            
            this.elements.mergeBtn.disabled = false;
            this.elements.mergeBtn.innerHTML = '<i class="fas fa-object-group"></i> Merge PDFs';
        }

        downloadMergedPdf() {
            if (!this.mergedPdfBlob) {
                this.showToast('No merged PDF available', 'warning');
                return;
            }
            const url = URL.createObjectURL(this.mergedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `merged_${Date.now()}.pdf`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 100);
            this.showToast('Download started', 'success');
        }

        resetTool() {
            this.files = [];
            this.mergedPdfBlob = null;
            this.elements.uploadSection.style.display = 'block';
            this.elements.mainLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.clearPreview();
            this.elements.pdfInput.value = '';
            this.showToast('Ready to merge new PDFs');
        }

        setupDragAndDrop() {
            const drop = this.elements.dropArea;
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e => drop.addEventListener(e, (e) => e.preventDefault()));
            ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, () => drop.classList.add('drag-over')));
            ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, () => drop.classList.remove('drag-over')));
            drop.addEventListener('drop', async (e) => {
                const files = Array.from(e.dataTransfer.files);
                if (files.length) {
                    await this.addFiles(files);
                    this.elements.uploadSection.style.display = 'none';
                    this.elements.mainLayout.style.display = 'grid';
                }
            });
        }

        escapeHtml(str) {
            if (!str) return '';
            return str.replace(/[&<>]/g, function(m) {
                if (m === '&') return '&amp;';
                if (m === '<') return '&lt;';
                if (m === '>') return '&gt;';
                return m;
            });
        }

        init() {
            this.setupDragAndDrop();
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.addMoreBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.pdfInput.addEventListener('change', async (e) => {
                if (e.target.files.length) {
                    await this.addFiles(Array.from(e.target.files));
                    this.elements.uploadSection.style.display = 'none';
                    this.elements.mainLayout.style.display = 'grid';
                    this.elements.pdfInput.value = '';
                }
            });
            this.elements.mergeBtn.addEventListener('click', () => this.mergePDFs());
            this.elements.clearAllBtn.addEventListener('click', () => this.clearAll());
            this.elements.downloadResultBtn.addEventListener('click', () => this.downloadMergedPdf());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFMerger());