
    let selectedPdf = null;
    let selectedPdfData = null;
    let attachments = [];
    let outputPdfBlob = null;

    // DOM elements
    const pdfDropZone = document.getElementById('pdfDropZone');
    const pdfInput = document.getElementById('pdfInput');
    const selectPdfBtn = document.getElementById('selectPdfBtn');
    const pdfSelected = document.getElementById('pdfSelected');
    const pdfName = document.getElementById('pdfName');
    const pdfSize = document.getElementById('pdfSize');

    const attachmentDropZone = document.getElementById('attachmentDropZone');
    const attachmentsInput = document.getElementById('attachmentsInput');
    const selectAttachmentsBtn = document.getElementById('selectAttachmentsBtn');
    const attachmentsPanel = document.getElementById('attachmentsPanel');
    const attachmentsList = document.getElementById('attachmentsList');
    const attachCountSpan = document.getElementById('attachCount');
    const clearAttachmentsBtn = document.getElementById('clearAttachmentsBtn');

    const embedBtn = document.getElementById('embedBtn');
    const resetBtn = document.getElementById('resetBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function updateProgress(percent, message) {
        progressFill.style.width = percent + '%';
        progressText.textContent = message;
    }

    async function handlePdfSelect(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return;
        }
        selectedPdf = file;
        selectedPdfData = await file.arrayBuffer();
        pdfName.textContent = file.name;
        pdfSize.textContent = `(${formatFileSize(file.size)})`;
        pdfSelected.classList.remove('hidden');
        checkEnableEmbed();
        showToast(`PDF loaded: ${file.name}`);
    }

    function addAttachments(files) {
        let added = 0;
        for (let file of files) {
            if (!attachments.some(a => a.name === file.name)) {
                attachments.push({
                    id: Date.now() + Math.random(),
                    name: file.name,
                    size: file.size,
                    type: file.type || 'application/octet-stream',
                    file: file
                });
                added++;
            }
        }
        if (added > 0) {
            renderAttachments();
            showToast(`Added ${added} file(s) to embed`);
        }
        checkEnableEmbed();
    }

    function removeAttachment(id) {
        attachments = attachments.filter(a => a.id !== id);
        renderAttachments();
        checkEnableEmbed();
        showToast('File removed');
    }

    function clearAllAttachments() {
        attachments = [];
        renderAttachments();
        checkEnableEmbed();
        showToast('All files cleared');
    }

    function renderAttachments() {
        if (attachments.length === 0) {
            attachmentsPanel.classList.add('hidden');
            return;
        }
        attachmentsPanel.classList.remove('hidden');
        attachCountSpan.textContent = attachments.length;
        attachmentsList.innerHTML = '';
        
        attachments.forEach(att => {
            const ext = att.name.split('.').pop().toLowerCase();
            let icon = '<i class="fas fa-file"></i>';
            if (['jpg','jpeg','png','gif','webp'].includes(ext)) icon = '<i class="fas fa-file-image" style="color: #8b5cf6;"></i>';
            else if (['pdf'].includes(ext)) icon = '<i class="fas fa-file-pdf" style="color: #dc2626;"></i>';
            else if (['doc','docx'].includes(ext)) icon = '<i class="fas fa-file-word" style="color: #2563eb;"></i>';
            else if (['xls','xlsx'].includes(ext)) icon = '<i class="fas fa-file-excel" style="color: #059669;"></i>';
            else if (['ppt','pptx'].includes(ext)) icon = '<i class="fas fa-file-powerpoint" style="color: #ea580c;"></i>';
            else if (['txt'].includes(ext)) icon = '<i class="fas fa-file-alt" style="color: #64748b;"></i>';
            
            const div = document.createElement('div');
            div.className = 'file-item';
            div.innerHTML = `
                <div class="file-info">
                    <div style="width: 28px;">${icon}</div>
                    <div style="flex:1">
                        <div class="file-name">${escapeHtml(att.name)}</div>
                        <div class="file-size">${formatFileSize(att.size)}</div>
                    </div>
                    <button class="remove-file" data-id="${att.id}"><i class="fas fa-times"></i></button>
                </div>
            `;
            attachmentsList.appendChild(div);
        });
        
        document.querySelectorAll('.remove-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseFloat(btn.dataset.id);
                removeAttachment(id);
            });
        });
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function checkEnableEmbed() {
        embedBtn.disabled = !(selectedPdf && attachments.length > 0);
    }

    // Embed attachments using pdf-lib (RELIABLE method)
    async function embedAttachmentsIntoPDF() {
        if (!selectedPdf || attachments.length === 0) return;
        
        embedBtn.disabled = true;
        progressContainer.classList.add('show');
        resultSection.classList.remove('show');
        updateProgress(0, 'Loading PDF...');
        
        try {
            // Load the PDF
            const pdfDoc = await PDFLib.PDFDocument.load(selectedPdfData);
            updateProgress(20, 'PDF loaded, embedding files...');
            
            let processed = 0;
            
            // Embed each attachment
            for (const att of attachments) {
                updateProgress(20 + (processed / attachments.length) * 70, `Embedding ${att.name}...`);
                
                const fileData = await att.file.arrayBuffer();
                const uint8Array = new Uint8Array(fileData);
                
                // Embed as file attachment
                await pdfDoc.attach(uint8Array, att.name, {
                    mimeType: att.type,
                    description: `Attached file: ${att.name}`,
                    creationDate: new Date(),
                    modificationDate: new Date()
                });
                
                processed++;
            }
            
            updateProgress(95, 'Saving PDF with attachments...');
            
            // Save the PDF
            const pdfBytes = await pdfDoc.save();
            outputPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            updateProgress(100, 'Complete!');
            
            setTimeout(() => {
                progressContainer.classList.remove('show');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Successfully embedded ${attachments.length} file(s) into "${selectedPdf.name}".<br><br>
                    Embedded files:<br>
                    ${attachments.map(a => `• ${a.name} (${formatFileSize(a.size)})`).join('<br>')}<br><br>
                    <strong>Note:</strong> Open this PDF in Adobe Acrobat, Foxit Reader, or any PDF viewer that supports attachments to access the embedded files.`;
                showToast(`${attachments.length} file(s) embedded successfully!`);
            }, 300);
            
        } catch (error) {
            console.error('Error embedding attachments:', error);
            showToast('Failed to embed files: ' + error.message, true);
            progressContainer.classList.remove('show');
        } finally {
            embedBtn.disabled = false;
        }
    }

    function downloadPdf() {
        if (outputPdfBlob) {
            const url = URL.createObjectURL(outputPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = selectedPdf.name.replace('.pdf', '_with_attachments.pdf');
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded!');
        } else {
            showToast('No PDF available', true);
        }
    }

    function resetAll() {
        selectedPdf = null;
        selectedPdfData = null;
        attachments = [];
        outputPdfBlob = null;
        
        pdfSelected.classList.add('hidden');
        attachmentsPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressContainer.classList.remove('show');
        
        pdfInput.value = '';
        attachmentsInput.value = '';
        
        embedBtn.disabled = true;
        
        showToast('Reset complete');
    }

    // Drag and drop setup
    function setupDropZone(zone, onFiles, isPdf = false) {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });
        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) {
                if (isPdf) {
                    const pdfFile = files.find(f => f.name.toLowerCase().endsWith('.pdf'));
                    if (pdfFile) onFiles(pdfFile);
                    else showToast('Please drop a valid PDF file', true);
                } else {
                    onFiles(files);
                }
            }
        });
    }

    setupDropZone(pdfDropZone, (file) => handlePdfSelect(file), true);
    setupDropZone(attachmentDropZone, (files) => addAttachments(files), false);

    // Button events
    selectPdfBtn.addEventListener('click', () => pdfInput.click());
    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length) handlePdfSelect(e.target.files[0]);
        pdfInput.value = '';
    });

    selectAttachmentsBtn.addEventListener('click', () => attachmentsInput.click());
    attachmentsInput.addEventListener('change', (e) => {
        if (e.target.files.length) addAttachments(Array.from(e.target.files));
        attachmentsInput.value = '';
    });

    clearAttachmentsBtn.addEventListener('click', clearAllAttachments);
    embedBtn.addEventListener('click', embedAttachmentsIntoPDF);
    downloadPdfBtn.addEventListener('click', downloadPdf);
    resetBtn.addEventListener('click', resetAll);

    showToast('Ready! Upload a PDF and add files to embed them inside the PDF');