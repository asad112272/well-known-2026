
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfFiles = [];
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const filesGrid = document.getElementById('filesGrid');
    const fileCountDisplay = document.getElementById('fileCountDisplay');
    const totalAttachmentsDisplay = document.getElementById('totalAttachmentsDisplay');
    const totalSizeDisplay = document.getElementById('totalSizeDisplay');
    const extractAllBtn = document.getElementById('extractAllBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const addMoreFilesBtn = document.getElementById('addMoreFilesBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const downloadZipBtn = document.getElementById('downloadZipBtn');
    const extractAnotherBtn = document.getElementById('extractAnotherBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const organizeBySource = document.getElementById('organizeBySource');
    const fileFilter = document.getElementById('fileFilter');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Processing...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function updateStats() {
        fileCountDisplay.textContent = pdfFiles.length;
        let totalAttachments = 0;
        let totalBytes = 0;
        pdfFiles.forEach(pdf => {
            totalAttachments += pdf.attachments.length;
            totalBytes += pdf.totalSize;
        });
        totalAttachmentsDisplay.textContent = totalAttachments;
        totalSizeDisplay.textContent = formatFileSize(totalBytes);
        extractAllBtn.disabled = pdfFiles.length === 0 || totalAttachments === 0;
    }

    function shouldIncludeFile(filename) {
        const filter = fileFilter.value;
        if (filter === 'all') return true;
        
        const ext = filename.split('.').pop().toLowerCase();
        if (filter === 'images') {
            const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
            return imageExts.includes(ext);
        }
        if (filter === 'documents') {
            const docExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt', 'rtf', 'odt', 'csv'];
            return docExts.includes(ext);
        }
        return true;
    }

    async function extractAttachmentsFromPDF(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const arrayBuffer = e.target.result;
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                    const pdfDoc = await loadingTask.promise;
                    
                    const attachments = [];
                    let totalSize = 0;
                    
                    try {
                        const allAttachments = await pdfDoc.getAttachments();
                        
                        if (allAttachments) {
                            for (const [filename, attachment] of Object.entries(allAttachments)) {
                                if (shouldIncludeFile(filename)) {
                                    let content = attachment.content;
                                    // Convert to blob
                                    const blob = new Blob([content], { type: attachment.contentType || 'application/octet-stream' });
                                    attachments.push({
                                        name: filename,
                                        blob: blob,
                                        size: blob.size,
                                        contentType: attachment.contentType
                                    });
                                    totalSize += blob.size;
                                }
                            }
                        }
                    } catch (err) {
                        console.warn('Error getting attachments:', err);
                    }
                    
                    resolve({ attachments, totalSize });
                } catch (err) {
                    console.error(`Error extracting from ${file.name}:`, err);
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    async function loadPDF(file) {
        const existing = pdfFiles.find(f => f.name === file.name);
        if (existing) {
            showToast(`${file.name} already added`, true);
            return null;
        }
        
        showLoading(true, `Scanning ${file.name} for attachments...`);
        
        try {
            const { attachments, totalSize } = await extractAttachmentsFromPDF(file);
            
            const pdfData = {
                file: file,
                name: file.name,
                attachments: attachments,
                totalSize: totalSize,
                status: attachments.length > 0 ? 'has_attachments' : 'no_attachments'
            };
            
            pdfFiles.push(pdfData);
            renderFilesGrid();
            updateStats();
            
            if (attachments.length === 0) {
                showToast(`ℹ️ ${file.name} has no attachments`, false);
            } else {
                showToast(`✅ ${file.name}: found ${attachments.length} attachment(s)`);
            }
            
            return pdfData;
        } catch (err) {
            console.error(err);
            showToast(`Failed to process ${file.name}: ${err.message}`, true);
            return null;
        } finally {
            showLoading(false);
        }
    }

    function renderFilesGrid() {
        filesGrid.innerHTML = '';
        
        pdfFiles.forEach((pdf, idx) => {
            const card = document.createElement('div');
            card.className = 'pdf-card';
            card.innerHTML = `
                <div class="pdf-header">
                    <div class="pdf-icon"><i class="fas fa-file-pdf"></i></div>
                    <div class="pdf-info">
                        <div class="pdf-name">${escapeHtml(pdf.name)}</div>
                        <div class="pdf-meta">
                            ${pdf.attachments.length} attachment(s) • ${formatFileSize(pdf.totalSize)}
                        </div>
                    </div>
                    <button class="delete-pdf-btn" data-index="${idx}" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:1.2rem;">
                        <i class="fas fa-times-circle"></i>
                    </button>
                </div>
                <div class="attachment-list">
                    ${pdf.attachments.length > 0 ? pdf.attachments.map(att => `
                        <div class="attachment-item">
                            <i class="fas fa-paperclip" style="color:#16a34a; margin-right:8px;"></i>
                            <span class="attachment-name">${escapeHtml(att.name)}</span>
                            <span class="attachment-size">${formatFileSize(att.size)}</span>
                        </div>
                    `).join('') : '<div class="no-attachments"><i class="fas fa-info-circle"></i> No attachments found in this PDF</div>'}
                </div>
            `;
            filesGrid.appendChild(card);
            
            card.querySelector('.delete-pdf-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                pdfFiles.splice(idx, 1);
                renderFilesGrid();
                updateStats();
                showToast(`Removed ${pdf.name}`);
            });
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
    }

    async function extractAllAndZip() {
        const allAttachments = [];
        for (const pdf of pdfFiles) {
            for (const att of pdf.attachments) {
                allAttachments.push({
                    name: att.name,
                    blob: att.blob,
                    size: att.size,
                    sourcePdf: pdf.name
                });
            }
        }
        
        if (allAttachments.length === 0) {
            showToast('No attachments to extract', true);
            return;
        }
        
        extractAllBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        try {
            // Check if JSZip is loaded
            if (typeof JSZip === 'undefined') {
                throw new Error('JSZip library not loaded. Please refresh the page.');
            }
            
            const zip = new JSZip();
            const organize = organizeBySource.value;
            
            for (let i = 0; i < allAttachments.length; i++) {
                const att = allAttachments[i];
                const percent = Math.round(((i + 1) / allAttachments.length) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Adding ${att.name} (${i+1}/${allAttachments.length})...`;
                
                let path = '';
                if (organize === 'folder') {
                    const folderName = att.sourcePdf.replace(/\.pdf$/i, '').replace(/[<>:"/\\|?*]/g, '_');
                    path = folderName + '/';
                }
                zip.file(path + att.name, att.blob);
            }
            
            progressMsg.textContent = `Creating ZIP archive...`;
            const zipBlob = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            });
            
            window.extractedZipBlob = zipBlob;
            const totalFiles = allAttachments.length;
            const totalSizeFormatted = formatFileSize(zipBlob.size);
            
            resultMessage.innerHTML = `
                <strong>Extraction Complete!</strong><br>
                📎 Extracted ${totalFiles} file(s)<br>
                📦 ZIP size: ${totalSizeFormatted}<br>
                📄 From ${pdfFiles.length} PDF document(s)
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ Extracted ${totalFiles} attachments`);
            
        } catch (err) {
            console.error('ZIP creation error:', err);
            showToast('Failed to create ZIP archive: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            extractAllBtn.disabled = false;
        }
    }

    function downloadZip() {
        if (window.extractedZipBlob) {
            const url = URL.createObjectURL(window.extractedZipBlob);
            const a = document.createElement('a');
            a.href = url;
            const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
            a.download = `pdf_attachments_${timestamp}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('ZIP file downloaded successfully!');
        } else {
            showToast('No ZIP file available. Please extract first.', true);
        }
    }

    function addFiles(files) {
        let added = 0;
        for (let file of files) {
            if (file.name.toLowerCase().endsWith('.pdf')) {
                loadPDF(file);
                added++;
            } else {
                showToast(`Skipped ${file.name} (not a PDF)`, true);
            }
        }
        if (added > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
        }
    }

    function resetToUpload() {
        pdfFiles = [];
        window.extractedZipBlob = null;
        renderFilesGrid();
        updateStats();
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
        showToast('Ready for new PDF files');
    }

    // Event listeners
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            addFiles(Array.from(e.dataTransfer.files));
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => {
        if (e.target.files.length) {
            addFiles(Array.from(e.target.files));
        }
        fileInput.value = '';
    });

    addMoreFilesBtn.addEventListener('click', () => fileInput.click());
    clearAllBtn.addEventListener('click', () => {
        if (pdfFiles.length && confirm('Remove all PDF files?')) {
            resetToUpload();
        }
    });
    extractAllBtn.addEventListener('click', extractAllAndZip);
    downloadZipBtn.addEventListener('click', downloadZip);
    extractAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('📎 PDF Attachment Extractor ready - Upload PDFs to extract embedded files');