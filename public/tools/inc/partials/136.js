
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentFile = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const resultsPanel = document.getElementById('resultsPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const extractAgainBtn = document.getElementById('extractAgainBtn');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const fileSizeDisplay = document.getElementById('fileSizeDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Extracting metadata...') {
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

    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        try {
            // PDF dates format: D:YYYYMMDDHHmmSS
            const match = dateString.match(/D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
            if (match) {
                return new Date(match[1], match[2]-1, match[3], match[4], match[5], match[6]).toLocaleString();
            }
            return dateString;
        } catch(e) {
            return dateString;
        }
    }

    function escapeHtml(text) {
        if (!text) return '-';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    window.copyToClipboard = function(sectionId) {
        const element = document.getElementById(sectionId);
        if (!element) return;
        
        let text = '';
        if (sectionId === 'xmpInfo') {
            text = element.innerText;
        } else {
            const rows = element.querySelectorAll('.metadata-row');
            rows.forEach(row => {
                const label = row.querySelector('.metadata-label')?.innerText || '';
                const value = row.querySelector('.metadata-value')?.innerText || '';
                text += `${label} ${value}\n`;
            });
        }
        
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied to clipboard!');
        }).catch(() => {
            showToast('Failed to copy', true);
        });
    };

    async function extractMetadata(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = formatFileSize(file.size);
        
        showLoading(true, 'Extracting PDF metadata...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdfDoc = await loadingTask.promise;
            const totalPages = pdfDoc.numPages;
            pageCountDisplay.textContent = totalPages;
            
            // Get metadata
            const metadata = await pdfDoc.getMetadata();
            const docInfo = metadata.info || {};
            
            // Update Document Info
            document.getElementById('metaFileName').innerHTML = escapeHtml(file.name);
            document.getElementById('metaTitle').innerHTML = escapeHtml(docInfo.Title) || '-';
            document.getElementById('metaAuthor').innerHTML = escapeHtml(docInfo.Author) || '-';
            document.getElementById('metaSubject').innerHTML = escapeHtml(docInfo.Subject) || '-';
            document.getElementById('metaKeywords').innerHTML = escapeHtml(docInfo.Keywords) || '-';
            document.getElementById('metaCreator').innerHTML = escapeHtml(docInfo.Creator) || '-';
            document.getElementById('metaProducer').innerHTML = escapeHtml(docInfo.Producer) || '-';
            document.getElementById('metaCreationDate').innerHTML = formatDate(docInfo.CreationDate);
            document.getElementById('metaModDate').innerHTML = formatDate(docInfo.ModDate);
            
            // Get permissions
            const permissions = await pdfDoc.getPermissions();
            if (permissions) {
                document.getElementById('secEncryption').innerHTML = '<span class="badge badge-warning">Encrypted</span>';
                document.getElementById('secPrinting').innerHTML = permissions.print ? '<span class="badge badge-success">Allowed</span>' : '<span class="badge badge-warning">Restricted</span>';
                document.getElementById('secCopying').innerHTML = permissions.copy ? '<span class="badge badge-success">Allowed</span>' : '<span class="badge badge-warning">Restricted</span>';
                document.getElementById('secModification').innerHTML = permissions.modify ? '<span class="badge badge-success">Allowed</span>' : '<span class="badge badge-warning">Restricted</span>';
                document.getElementById('secAnnotations').innerHTML = permissions.annotations ? '<span class="badge badge-success">Allowed</span>' : '<span class="badge badge-warning">Restricted</span>';
                document.getElementById('secFormFill').innerHTML = permissions.fillForms ? '<span class="badge badge-success">Allowed</span>' : '<span class="badge badge-warning">Restricted</span>';
            } else {
                document.getElementById('secEncryption').innerHTML = '<span class="badge badge-success">None</span>';
                document.getElementById('secPrinting').innerHTML = '<span class="badge badge-success">Allowed</span>';
                document.getElementById('secCopying').innerHTML = '<span class="badge badge-success">Allowed</span>';
                document.getElementById('secModification').innerHTML = '<span class="badge badge-success">Allowed</span>';
                document.getElementById('secAnnotations').innerHTML = '<span class="badge badge-success">Allowed</span>';
                document.getElementById('secFormFill').innerHTML = '<span class="badge badge-success">Allowed</span>';
            }
            
            // Document Statistics
            document.getElementById('statPages').innerHTML = totalPages;
            document.getElementById('statFileSize').innerHTML = formatFileSize(file.size);
            document.getElementById('statVersion').innerHTML = docInfo.PDFFormatVersion || 'Unknown';
            document.getElementById('statLinearized').innerHTML = docInfo.Linearized ? '<span class="badge badge-info">Yes</span>' : '<span class="badge badge-info">No</span>';
            document.getElementById('statTagged').innerHTML = docInfo.Marked ? '<span class="badge badge-info">Yes</span>' : '<span class="badge badge-info">No</span>';
            
            // Get first page size
            try {
                const firstPage = await pdfDoc.getPage(1);
                const viewport = firstPage.getViewport({ scale: 1 });
                document.getElementById('statPageSize').innerHTML = `${Math.round(viewport.width)} x ${Math.round(viewport.height)} pts`;
            } catch(e) {
                document.getElementById('statPageSize').innerHTML = 'Unknown';
            }
            
            // XMP Metadata
            if (metadata.metadata) {
                const xmpText = metadata.metadata;
                // Pretty print XML
                let formattedXMP = xmpText;
                try {
                    const parser = new DOMParser();
                    const xmlDoc = parser.parseFromString(xmpText, 'text/xml');
                    const serializer = new XMLSerializer();
                    formattedXMP = serializer.serializeToString(xmlDoc);
                } catch(e) {}
                document.getElementById('xmpInfo').innerHTML = `<pre style="margin:0; font-family:monospace; font-size:0.7rem; white-space:pre-wrap; word-break:break-all;">${escapeHtml(formattedXMP)}</pre>`;
            } else {
                document.getElementById('xmpInfo').innerHTML = '<span style="color: #94a3b8;">No XMP metadata found in this PDF</span>';
            }
            
            uploadAreaWrapper.classList.add('hidden');
            resultsPanel.classList.remove('hidden');
            showToast(`✅ Metadata extracted from ${totalPages} page(s)`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to extract metadata: ' + err.message, true);
        } finally {
            showLoading(false);
        }
    }

    function resetToUpload() {
        currentFile = null;
        uploadAreaWrapper.classList.remove('hidden');
        resultsPanel.classList.add('hidden');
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
                await extractMetadata(file);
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
                await extractMetadata(file);
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    extractAgainBtn.addEventListener('click', resetToUpload);
    
    showToast('🔍 PDF Metadata Viewer ready - Upload a PDF to inspect its hidden properties');