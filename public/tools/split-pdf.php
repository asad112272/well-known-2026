<?php
session_start();

// Simple header include - no complex functions
include_once '../../includes/header.php';
?>
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<main class="main-content1" id="main-content">
   
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <style>
          .card {
            background: #fff;
            border-radius: 30px;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            padding:20px 40px;
            max-width:94%;
            margin:0 auto;
            border:1px solid #ddd;
        }
        
        .headert {
            background: transparent;
            padding: 0;
            text-align: center;
            color: #333;
        }
        
        .headert h1 {
            font-size: 2rem;
            margin-bottom: 0;
        }
        
        .headert p {
            opacity: 0.95;
        }
        
       
   .upload-area {
    border-radius: 20px;
    padding: 48px;
    text-align: center;
    transition: all 0.3s;
    cursor: pointer;
    margin: 25px auto 30px auto;
    position: relative;
    overflow: hidden;
    min-height: 200px;
    
    /* Background image settings */
    background-image: url('images/tool-background.png');
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
    background-color: #fef2f2;
    
    /* 3 Different Border Styles */
    box-shadow: 
        0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
    
    /* Remove default border */
    border: 6px solid #fef2f2;
}

.upload-area:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}     

        .upload-area.drag-over {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon {
            font-size: 56px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        .upload-area h3 {
            font-size: 1.3rem;
            margin-bottom: 8px;
            color: #1f2937;
        }

        .upload-area p {
            color: #6b7280;
            margin-bottom: 20px;
        }

        .btn {
            padding: 12px 28px;
            border: none;
            border-radius: 50px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-primary {
            background: #dc2626;
            color: white;
        }

        .btn-primary:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-success:hover {
            background: #059669;
            transform: translateY(-2px);
        }

        .btn-outline {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-outline:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .btn-red {
            background: #dc2626;
            color: white;
        }

        .btn-red:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .hidden {
            display: none !important;
        }

        /* Editor Layout */
        .editor-layout {
            display: none;
            grid-template-columns: 1fr 350px;
            gap: 1.5rem;
        }

        @media (max-width: 900px) {
            .editor-layout {
                grid-template-columns: 1fr;
            }
        }

        /* Pages Section */
        .pages-section {
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.5rem;
            border: 1px solid #fecaca;
        }

        .section-title {
            font-size: 1.1rem;
            font-weight: 700;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 3px solid #dc2626;
            padding-left: 10px;
        }

        .pages-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 1rem;
            max-height: 550px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .page-card {
            background: white;
            border-radius: 1rem;
            border: 1px solid #fecaca;
            overflow: hidden;
            transition: all 0.2s;
            cursor: pointer;
        }

        .page-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }

        .page-card.selected {
            border: 2px solid #dc2626;
            background: #fee2e2;
        }

        .page-preview {
            height: 160px;
            background: #fef2f2;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }

        .page-preview img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .page-number {
            padding: 8px;
            text-align: center;
            font-size: 0.75rem;
            font-weight: 600;
            color: #1f2937;
            background: white;
            border-top: 1px solid #fecaca;
        }

        .page-card.selected .page-number {
            background: #fee2e2;
            color: #dc2626;
        }

        /* Settings Section */
        .settings-section {
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.5rem;
            border: 1px solid #fecaca;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .file-info {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border: 1px solid #fecaca;
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .file-icon {
            width: 48px;
            height: 48px;
            background: #dc2626;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.2rem;
        }

        .file-details {
            flex: 1;
        }

        .file-name {
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 4px;
            font-size: 0.85rem;
            word-break: break-all;
        }

        .file-stats {
            font-size: 0.7rem;
            color: #6b7280;
        }

        .setting-group {
            margin-bottom: 1.2rem;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .setting-group label i {
            color: #dc2626;
            margin-right: 6px;
        }

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        .split-options {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-bottom: 1rem;
            border: 1px solid #fecaca;
        }

        .split-option {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 12px;
            cursor: pointer;
        }

        .split-option input {
            width: auto;
            margin: 0;
        }

        .split-option label {
            margin: 0;
            cursor: pointer;
            font-weight: 500;
        }

        .range-input {
            display: flex;
            gap: 8px;
            margin-top: 10px;
        }

        .range-input input {
            flex: 1;
            padding: 8px;
            font-size: 0.8rem;
        }

        .action-buttons {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 1rem;
        }

        .btn-full {
            width: 100%;
            justify-content: center;
        }

        /* Result Section */
        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 2rem;
            background: #fef2f2;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 10px;
        }

        .result-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #b91c1c;
            margin-bottom: 5px;
        }

        .result-message {
            font-size: 0.85rem;
            color: #991b1b;
            margin-bottom: 15px;
        }

        .result-files-list {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            max-height: 300px;
            overflow-y: auto;
            text-align: left;
            margin-bottom: 1rem;
        }

        .result-file-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px;
            border-bottom: 1px solid #fecaca;
        }

        .result-file-item:last-child {
            border-bottom: none;
        }

        .result-file-name {
            font-size: 0.85rem;
            color: #1f2937;
        }

        .result-file-pages {
            font-size: 0.7rem;
            color: #6b7280;
        }

        .result-buttons {
            display: flex;
            gap: 1rem;
            justify-content: center;
            margin-top: 20px;
        }

        .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #fecaca;
            border-top: 3px solid #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .toast-container {
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 1000;
        }

        .toast {
            background: #1f2937;
            color: white;
            padding: 12px 20px;
            border-radius: 50px;
            margin-top: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
            font-size: 0.85rem;
        }

        .toast.success { border-left: 4px solid #10b981; }
        .toast.error { border-left: 4px solid #ef4444; }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            display: none;
        }

        .loading-overlay.show {
            display: flex;
        }

        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 280px;
        }

        .loading-text {
            font-weight: 600;
            color: #dc2626;
            margin-top: 10px;
        }

        .badges-container {
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-top: 20px;
        }

        .badge-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: #fee2e2;
            padding: 6px 16px;
            border-radius: 30px;
            color: #dc2626;
            font-size: 0.8rem;
            font-weight: 600;
        }
    </style>
<div class="card">
    <div class="headert">
        <h1><i class="fas fa-code-branch"></i> Split PDF Tool</h1>
        <p>Split PDF into multiple files by page ranges or individual pages</p>
       
    </div>

    <div class="main-content">
        <div id="uploadSection">
            <div class="upload-area" id="dropArea">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a PDF file</h3>
                <p>Drag and drop or click to browse</p>
                <input type="file" id="pdfInput" accept=".pdf" hidden>
                <button class="btn btn-primary" id="browseBtn">
                    <i class="fas fa-folder-open"></i> Browse Files
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
                </div>
            </div>
        </div>

        <div id="editorLayout" class="editor-layout">
            <!-- Pages Grid Section -->
            <div class="pages-section">
                <div class="section-title"><i class="fas fa-images"></i> PDF Pages Preview</div>
                <div id="pagesGrid" class="pages-grid"></div>
            </div>

            <!-- Settings Section -->
            <div class="settings-section">
                <div class="file-info" id="fileInfo">
                    <div class="file-icon"><i class="fas fa-file-pdf"></i></div>
                    <div class="file-details">
                        <div class="file-name" id="fileName">No PDF selected</div>
                        <div class="file-stats" id="fileStats">0 pages</div>
                    </div>
                </div>

                <div class="split-options">
                    <div class="split-option">
                        <input type="radio" name="splitMode" id="modeRange" value="range" checked>
                        <label for="modeRange">Split by Page Ranges</label>
                    </div>
                    <div class="split-option">
                        <input type="radio" name="splitMode" id="modeEvery" value="every">
                        <label for="modeEvery">Split Every N Pages</label>
                    </div>
                    <div class="split-option">
                        <input type="radio" name="splitMode" id="modeAll" value="all">
                        <label for="modeAll">Split All Pages (Each page as separate PDF)</label>
                    </div>
                </div>

                <div id="rangeSettings" class="setting-group">
                    <label><i class="fas fa-code-branch"></i> Page Ranges</label>
                    <textarea id="pageRanges" rows="3" placeholder="e.g., 1-5, 6-10, 11-15&#10;or 1-3, 4-6, 7-9&#10;or 1,2,3-5"></textarea>
                    <div style="font-size: 0.7rem; color: #6b7280; margin-top: 5px;">
                        Enter ranges separated by commas. Example: 1-5, 6-10, 11-15
                    </div>
                </div>

                <div id="everySettings" class="setting-group hidden">
                    <label><i class="fas fa-sort-numeric-up"></i> Pages Per Split</label>
                    <input type="number" id="pagesPerSplit" min="1" value="5">
                    <div style="font-size: 0.7rem; color: #6b7280; margin-top: 5px;">
                        Split every N pages into separate files
                    </div>
                </div>

                <div class="action-buttons">
                    <button class="btn btn-success btn-full" id="splitBtn">
                        <i class="fas fa-code-branch"></i> Split PDF
                    </button>
                    <button class="btn btn-outline btn-full" id="resetBtn">
                        <i class="fas fa-plus"></i> New PDF
                    </button>
                </div>
            </div>
        </div>

        <div id="resultSection" class="result-section">
            <div class="result-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="result-title">PDF Split Successfully!</div>
            <div class="result-message" id="resultMessage">Your PDF has been split into multiple files</div>
            <div class="result-files-list" id="resultFilesList"></div>
            <div class="result-buttons">
                <button id="downloadAllBtn" class="btn btn-red">
                    <i class="fas fa-download"></i> Download All (ZIP)
                </button>
                <button id="newDocumentResultBtn" class="btn btn-outline">
                    <i class="fas fa-plus"></i> Split Another PDF
                </button>
            </div>
        </div>
    </div>
</div>

<div class="toast-container" id="toastContainer"></div>
<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="spinner"></div>
        <div id="loadingText" class="loading-text">Processing PDF...</div>
    </div>
</div>

<script>
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class PDFSplitter {
        constructor() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.pageThumbnails = [];
            this.splitFiles = [];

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
                splitBtn: document.getElementById('splitBtn'),
                resetBtn: document.getElementById('resetBtn'),
                downloadAllBtn: document.getElementById('downloadAllBtn'),
                newDocumentResultBtn: document.getElementById('newDocumentResultBtn'),
                resultMessage: document.getElementById('resultMessage'),
                resultFilesList: document.getElementById('resultFilesList'),
                pageRanges: document.getElementById('pageRanges'),
                pagesPerSplit: document.getElementById('pagesPerSplit'),
                rangeSettings: document.getElementById('rangeSettings'),
                everySettings: document.getElementById('everySettings'),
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
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                this.pdfDoc = await loadingTask.promise;
                this.totalPages = this.pdfDoc.numPages;
                this.currentFile = file;

                this.elements.fileName.textContent = file.name;
                this.elements.fileStats.textContent = `${this.formatFileSize(file.size)} • ${this.totalPages} pages`;

                await this.loadPageThumbnails();
                this.renderPagesGrid();
                
                this.elements.uploadSection.style.display = 'none';
                this.elements.editorLayout.style.display = 'grid';
                this.elements.resultSection.classList.remove('show');
                
                this.showToast('PDF loaded successfully', 'success');
            } catch (error) {
                this.showToast('Failed to load PDF', 'error');
                this.resetUploadArea();
            }
        }

        async loadPageThumbnails() {
            this.pageThumbnails = [];
            for (let i = 1; i <= this.totalPages; i++) {
                const page = await this.pdfDoc.getPage(i);
                const thumbnail = await this.generateThumbnail(page, i);
                this.pageThumbnails.push(thumbnail);
            }
        }

        renderPagesGrid() {
            this.elements.pagesGrid.innerHTML = '';
            for (let i = 1; i <= this.totalPages; i++) {
                const card = document.createElement('div');
                card.className = 'page-card';
                card.dataset.page = i;
                card.innerHTML = `
                    <div class="page-preview">
                        <img src="${this.pageThumbnails[i-1]}" alt="Page ${i}">
                    </div>
                    <div class="page-number">Page ${i}</div>
                `;
                this.elements.pagesGrid.appendChild(card);
            }
        }

        // Parse range string like "1-5, 6-10, 11" into array of page number arrays
        parseRanges(rangeStr, totalPages) {
            const ranges = [];
            const parts = rangeStr.split(',');
            
            for (const part of parts) {
                const trimmed = part.trim();
                if (trimmed.includes('-')) {
                    const [start, end] = trimmed.split('-').map(Number);
                    if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= totalPages && start <= end) {
                        const pages = [];
                        for (let i = start; i <= end; i++) pages.push(i);
                        ranges.push(pages);
                    }
                } else {
                    const page = Number(trimmed);
                    if (!isNaN(page) && page >= 1 && page <= totalPages) {
                        ranges.push([page]);
                    }
                }
            }
            return ranges;
        }

        getSplitRanges() {
            const mode = document.querySelector('input[name="splitMode"]:checked').value;
            
            if (mode === 'all') {
                // Split each page individually
                const ranges = [];
                for (let i = 1; i <= this.totalPages; i++) {
                    ranges.push([i]);
                }
                return ranges;
            } 
            else if (mode === 'every') {
                const pagesPerSplit = parseInt(this.elements.pagesPerSplit.value);
                const ranges = [];
                for (let i = 1; i <= this.totalPages; i += pagesPerSplit) {
                    const end = Math.min(i + pagesPerSplit - 1, this.totalPages);
                    const pages = [];
                    for (let j = i; j <= end; j++) pages.push(j);
                    ranges.push(pages);
                }
                return ranges;
            }
            else {
                // Range mode
                const rangeText = this.elements.pageRanges.value;
                if (!rangeText.trim()) {
                    this.showToast('Please enter page ranges', 'warning');
                    return null;
                }
                return this.parseRanges(rangeText, this.totalPages);
            }
        }

        async splitPDF() {
            if (!this.pdfDoc) {
                this.showToast('Please load a PDF first', 'warning');
                return;
            }

            const ranges = this.getSplitRanges();
            if (!ranges || ranges.length === 0) {
                this.showToast('Invalid ranges. Please check your input.', 'error');
                return;
            }

            this.showLoading(true, 'Splitting PDF...');
            this.elements.splitBtn.disabled = true;
            this.elements.splitBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;"></div> Splitting...';

            try {
                const { PDFDocument } = PDFLib;
                const arrayBuffer = await this.currentFile.arrayBuffer();
                const sourcePdf = await PDFDocument.load(arrayBuffer);
                
                this.splitFiles = [];
                
                for (let i = 0; i < ranges.length; i++) {
                    const pageNumbers = ranges[i];
                    const newPdf = await PDFDocument.create();
                    const pageIndices = pageNumbers.map(p => p - 1);
                    const pages = await newPdf.copyPages(sourcePdf, pageIndices);
                    pages.forEach(page => newPdf.addPage(page));
                    const pdfBytes = await newPdf.save();
                    
                    const fileName = `split_part_${(i+1).toString().padStart(2, '0')}_pages_${pageNumbers[0]}-${pageNumbers[pageNumbers.length-1]}.pdf`;
                    this.splitFiles.push({
                        name: fileName,
                        blob: new Blob([pdfBytes], { type: 'application/pdf' }),
                        pages: pageNumbers.length,
                        range: `${pageNumbers[0]}-${pageNumbers[pageNumbers.length-1]}`
                    });
                }
                
                // Display results
                this.elements.resultFilesList.innerHTML = '';
                this.splitFiles.forEach(file => {
                    const div = document.createElement('div');
                    div.className = 'result-file-item';
                    div.innerHTML = `
                        <div>
                            <div class="result-file-name">${file.name}</div>
                            <div class="result-file-pages">${file.pages} page(s)</div>
                        </div>
                        <button class="btn btn-outline download-single" style="padding: 5px 12px; font-size:0.75rem;">
                            <i class="fas fa-download"></i> Download
                        </button>
                    `;
                    div.querySelector('.download-single').addEventListener('click', () => {
                        const url = URL.createObjectURL(file.blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = file.name;
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(url), 100);
                        this.showToast(`Downloaded ${file.name}`, 'success');
                    });
                    this.elements.resultFilesList.appendChild(div);
                });
                
                this.elements.resultMessage.innerHTML = `Split ${this.totalPages} page(s) into ${this.splitFiles.length} file(s)`;
                
                this.elements.editorLayout.style.display = 'none';
                this.elements.resultSection.classList.add('show');
                this.showToast(`PDF split into ${this.splitFiles.length} files successfully`, 'success');
            } catch (error) {
                console.error('Split error:', error);
                this.showToast('Error splitting PDF: ' + error.message, 'error');
            }
            
            this.elements.splitBtn.disabled = false;
            this.elements.splitBtn.innerHTML = '<i class="fas fa-code-branch"></i> Split PDF';
            this.showLoading(false);
        }

        async downloadAll() {
            if (this.splitFiles.length === 0) {
                this.showToast('No split files available', 'warning');
                return;
            }
            
            this.showLoading(true, 'Creating ZIP file...');
            
            try {
                const zip = new JSZip();
                for (const file of this.splitFiles) {
                    const arrayBuffer = await file.blob.arrayBuffer();
                    zip.file(file.name, arrayBuffer);
                }
                const zipBlob = await zip.generateAsync({ type: 'blob' });
                const url = URL.createObjectURL(zipBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${this.currentFile.name.replace('.pdf', '')}_split_files.zip`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 100);
                this.showToast('ZIP file downloaded successfully', 'success');
            } catch (error) {
                this.showToast('Error creating ZIP file', 'error');
            }
            
            this.showLoading(false);
        }

        resetTool() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.pageThumbnails = [];
            this.splitFiles = [];
            
            this.elements.uploadSection.style.display = 'block';
            this.elements.editorLayout.style.display = 'none';
            this.elements.resultSection.classList.remove('show');
            this.elements.pdfInput.value = '';
            this.elements.pageRanges.value = '';
            this.elements.pagesPerSplit.value = '5';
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

        toggleSplitSettings() {
            const mode = document.querySelector('input[name="splitMode"]:checked').value;
            if (mode === 'range') {
                this.elements.rangeSettings.classList.remove('hidden');
                this.elements.everySettings.classList.add('hidden');
            } else if (mode === 'every') {
                this.elements.rangeSettings.classList.add('hidden');
                this.elements.everySettings.classList.remove('hidden');
            } else {
                this.elements.rangeSettings.classList.add('hidden');
                this.elements.everySettings.classList.add('hidden');
            }
        }

        init() {
            this.setupDragAndDrop();
            this.elements.browseBtn.addEventListener('click', () => this.elements.pdfInput.click());
            this.elements.pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) this.loadPdfFile(e.target.files[0]); });
            this.elements.splitBtn.addEventListener('click', () => this.splitPDF());
            this.elements.resetBtn.addEventListener('click', () => this.resetTool());
            this.elements.downloadAllBtn.addEventListener('click', () => this.downloadAll());
            this.elements.newDocumentResultBtn.addEventListener('click', () => this.resetTool());
            
            document.querySelectorAll('input[name="splitMode"]').forEach(radio => {
                radio.addEventListener('change', () => this.toggleSplitSettings());
            });
            this.toggleSplitSettings();
        }
    }

    document.addEventListener('DOMContentLoaded', () => new PDFSplitter());
</script>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/118.js');
echo $js_content;
?>
</script>
    </main> 
    
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php
// Get tool content from database
$tool_slug = 'split-pdf';
$tool_content = '';

try {
    $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $stmt->execute(['tool_content_' . $tool_slug]);
    $row = $stmt->fetch();
    if ($row && !empty($row['setting_value'])) {
        $tool_content = $row['setting_value'];
    }
} catch (Exception $e) {
    $tool_content = '';
}

if (empty($tool_content)) {
    $tool_content = '<!-- Your default HTML content here -->';
}
?>

<div class="tool-content-section">
    <?php echo $tool_content; ?>
</div>
<!-- ========== END OF ADDED SECTION ========== -->

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<?php
include_once '../../includes/footer.php';
?>