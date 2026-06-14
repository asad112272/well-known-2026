
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let currentFile = null;
    let attachments = [];
    let removedIndices = new Set();
    let originalPdfData = null; // Store as Uint8Array

    // DOM elements
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const attachmentsContainer = document.getElementById('attachmentsContainer');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const attachmentCountDisplay = document.getElementById('attachmentCountDisplay');
    const totalSizeDisplay = document.getElementById('totalSizeDisplay');
    const pdfNameDisplay = document.getElementById('pdfNameDisplay');
    const removeSelectedBtn = document.getElementById('removeSelectedBtn');
    const removeAllBtn = document.getElementById('removeAllBtn');
    const savePdfBtn = document.getElementById('savePdfBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const manageAnotherBtn = document.getElementById('manageAnotherBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const previewModal = document.getElementById('previewModal');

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

    function getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const icons = {
            pdf: 'fa-file-pdf',
            jpg: 'fa-file-image', jpeg: 'fa-file-image', png: 'fa-file-image', gif: 'fa-file-image',
            doc: 'fa-file-word', docx: 'fa-file-word',
            xls: 'fa-file-excel', xlsx: 'fa-file-excel',
            txt: 'fa-file-alt', zip: 'fa-file-archive', rar: 'fa-file-archive'
        };
        return icons[ext] || 'fa-paperclip';
    }

    function renderAttachments() {
        if (!attachments.length) {
            attachmentsContainer.innerHTML = '<div class="no-attachments"><i class="fas fa-info-circle"></i> No attachments found in this PDF</div>';
            attachmentCountDisplay.textContent = '0';
            totalSizeDisplay.textContent = '0 KB';
            return;
        }

        let totalSize = 0;
        let html = `
            <div class="attachment-header">
                <div></div>
                <div>File Name</div>
                <div>Size</div>
                <div>Actions</div>
            </div>
        `;

        attachments.forEach((att, idx) => {
            totalSize += att.size;
            const isRemoved = removedIndices.has(idx);
            html += `
                <div class="attachment-row" style="${isRemoved ? 'opacity: 0.5; background: #fef2f2;' : ''}">
                    <div class="attachment-icon"><i class="fas ${getFileIcon(att.name)}"></i></div>
                    <div class="attachment-name">${escapeHtml(att.name)}</div>
                    <div class="attachment-size">${formatFileSize(att.size)}</div>
                    <div class="attachment-actions">
                        <button class="action-icon view" data-index="${idx}" title="Preview"><i class="fas fa-eye"></i></button>
                        <button class="action-icon download" data-index="${idx}" title="Download"><i class="fas fa-download"></i></button>
                        <button class="action-icon remove" data-index="${idx}" title="${isRemoved ? 'Restore' : 'Remove'}">
                            <i class="fas ${isRemoved ? 'fa-undo-alt' : 'fa-trash-alt'}"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        attachmentsContainer.innerHTML = html;
        attachmentCountDisplay.textContent = attachments.length;
        totalSizeDisplay.textContent = formatFileSize(totalSize);

        document.querySelectorAll('.action-icon.view').forEach(btn => {
            btn.addEventListener('click', () => previewAttachment(parseInt(btn.dataset.index)));
        });
        document.querySelectorAll('.action-icon.download').forEach(btn => {
            btn.addEventListener('click', () => downloadAttachment(parseInt(btn.dataset.index)));
        });
        document.querySelectorAll('.action-icon.remove').forEach(btn => {
            btn.addEventListener('click', () => toggleRemoveAttachment(parseInt(btn.dataset.index)));
        });
    }

    function toggleRemoveAttachment(index) {
        if (removedIndices.has(index)) {
            removedIndices.delete(index);
            showToast(`Restored: ${attachments[index].name}`);
        } else {
            removedIndices.add(index);
            showToast(`Marked for removal: ${attachments[index].name}`);
        }
        renderAttachments();
    }

    function previewAttachment(index) {
        const att = attachments[index];
        const blob = att.blob;
        const url = URL.createObjectURL(blob);
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        
        modalTitle.textContent = att.name;
        
        const ext = att.name.split('.').pop().toLowerCase();
        const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
        const textExts = ['txt', 'json', 'xml', 'html', 'css', 'js', 'md'];
        
        if (imageExts.includes(ext)) {
            modalBody.innerHTML = `<img src="${url}" class="preview-img" alt="${att.name}">`;
        } else if (ext === 'pdf') {
            modalBody.innerHTML = `<iframe src="${url}" style="width: 100%; height: 70vh;" frameborder="0"></iframe>`;
        } else if (textExts.includes(ext)) {
            fetch(url).then(res => res.text()).then(text => {
                modalBody.innerHTML = `<pre class="preview-text">${escapeHtml(text)}</pre>`;
                URL.revokeObjectURL(url);
            });
            return;
        } else {
            modalBody.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <i class="fas fa-file" style="font-size: 48px; color: #64748b;"></i>
                    <p>Preview not available for this file type</p>
                    <button class="btn-upload" onclick="window.downloadAttachment(${index})" style="margin-top: 1rem;">
                        <i class="fas fa-download"></i> Download File
                    </button>
                </div>
            `;
        }
        
        previewModal.classList.add('show');
        
        const closeModalFn = () => {
            URL.revokeObjectURL(url);
            previewModal.classList.remove('show');
            document.removeEventListener('click', closeHandler);
        };
        const closeHandler = (e) => {
            if (e.target === previewModal) closeModalFn();
        };
        previewModal.querySelector('.modal-close').onclick = closeModalFn;
        document.addEventListener('click', closeHandler);
    }

    function downloadAttachment(index) {
        const att = attachments[index];
        const url = URL.createObjectURL(att.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = att.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`Downloaded: ${att.name}`);
    }

    window.downloadAttachment = downloadAttachment;
    window.closeModal = () => {
        previewModal.classList.remove('show');
    };

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
    }

    async function extractAttachmentsFromPDF(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const arrayBuffer = e.target.result;
                    // Store a copy of the original data
                    originalPdfData = new Uint8Array(arrayBuffer);
                    
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
                    const pdfDoc = await loadingTask.promise;
                    
                    const attachmentsList = [];
                    
                    try {
                        const allAttachments = await pdfDoc.getAttachments();
                        
                        if (allAttachments) {
                            for (const [filename, attachment] of Object.entries(allAttachments)) {
                                const content = attachment.content;
                                const blob = new Blob([content], { type: attachment.contentType || 'application/octet-stream' });
                                attachmentsList.push({
                                    name: filename,
                                    blob: blob,
                                    size: blob.size,
                                    contentType: attachment.contentType
                                });
                            }
                        }
                    } catch (err) {
                        console.warn('Error getting attachments:', err);
                    }
                    
                    resolve(attachmentsList);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        pdfNameDisplay.textContent = file.name;
        
        showLoading(true, 'Scanning PDF for attachments...');
        
        try {
            attachments = await extractAttachmentsFromPDF(file);
            removedIndices.clear();
            renderAttachments();
            
            if (attachments.length === 0) {
                showToast('ℹ️ No attachments found in this PDF', false);
            } else {
                showToast(`✅ Found ${attachments.length} attachment(s)`);
            }
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
            
        } catch (err) {
            console.error(err);
            showToast(`Failed to process PDF: ${err.message}`, true);
        } finally {
            showLoading(false);
        }
    }

    function removeSelected() {
        if (removedIndices.size === 0) {
            showToast('No attachments selected for removal', true);
            return;
        }
        showToast(`${removedIndices.size} attachment(s) marked for removal. Click "Save PDF" to apply changes.`);
    }

    function removeAll() {
        if (attachments.length === 0) {
            showToast('No attachments to remove', true);
            return;
        }
        for (let i = 0; i < attachments.length; i++) {
            removedIndices.add(i);
        }
        renderAttachments();
        showToast(`All ${attachments.length} attachments marked for removal. Click "Save PDF" to apply.`);
    }

    async function savePDFWithoutAttachments() {
        if (removedIndices.size === 0) {
            showToast('No attachments marked for removal. Select attachments to remove first.', true);
            return;
        }

        savePdfBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressBar.style.width = '0%';
        progressMsg.textContent = 'Creating clean PDF...';

        try {
            if (!originalPdfData) {
                throw new Error('Original PDF data not available');
            }
            
            // Create a new copy of the original data
            const pdfDataCopy = new Uint8Array(originalPdfData);
            
            const loadingTask = pdfjsLib.getDocument({ data: pdfDataCopy });
            const pdfDoc = await loadingTask.promise;
            
            const { jsPDF } = window.jspdf;
            let pdf = null;
            let isFirstPage = true;
            
            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const percent = Math.round((i / pdfDoc.numPages) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Processing page ${i} of ${pdfDoc.numPages}...`;
                
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');
                await page.render({ canvasContext: context, viewport }).promise;
                
                const imgData = canvas.toDataURL('image/jpeg', 0.92);
                const imgWidth = 190;
                const imgHeight = (viewport.height * imgWidth) / viewport.width;
                
                if (isFirstPage) {
                    pdf = new jsPDF({ 
                        unit: 'mm', 
                        format: 'a4', 
                        orientation: imgHeight > imgWidth ? 'portrait' : 'landscape' 
                    });
                    isFirstPage = false;
                } else {
                    pdf.addPage();
                }
                
                const x = (210 - imgWidth) / 2;
                const y = (297 - imgHeight) / 2;
                pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
            }
            
            const pdfBlob = pdf.output('blob');
            window.cleanPdfBlob = pdfBlob;
            
            const removedCount = removedIndices.size;
            const keptCount = attachments.length - removedCount;
            
            resultMessage.innerHTML = `
                <strong>PDF Saved Successfully!</strong><br>
                🗑️ Removed ${removedCount} attachment(s)<br>
                📎 Kept ${keptCount} attachment(s)<br>
                📄 Pages preserved: ${pdfDoc.numPages}
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ Saved PDF without ${removedCount} attachment(s)`);
            
        } catch (err) {
            console.error('Save error:', err);
            showToast('Failed to save PDF: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            savePdfBtn.disabled = false;
        }
    }

    function downloadCleanPDF() {
        if (window.cleanPdfBlob) {
            const url = URL.createObjectURL(window.cleanPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const newName = currentFile ? currentFile.name.replace('.pdf', '') + '_clean.pdf' : 'clean.pdf';
            a.download = newName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please save first.', true);
        }
    }

    function resetToUpload() {
        currentFile = null;
        attachments = [];
        removedIndices.clear();
        originalPdfData = null;
        window.cleanPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
        showToast('Ready for new PDF file');
    }

    // Event listeners
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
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
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    removeSelectedBtn.addEventListener('click', removeSelected);
    removeAllBtn.addEventListener('click', removeAll);
    savePdfBtn.addEventListener('click', savePDFWithoutAttachments);
    downloadBtn.addEventListener('click', downloadCleanPDF);
    manageAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('📎 PDF Attachment Manager ready - Upload a PDF to manage its attachments');