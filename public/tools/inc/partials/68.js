
    let selectedFile = null;
    let pdfBytes = null;
    let processedPdfBlob = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const resetBtn = document.getElementById('resetBtn');
    const fileInfo = document.getElementById('fileInfo');
    const fileNameEl = document.getElementById('fileName');
    const fileSizeEl = document.getElementById('fileSize');

    async function loadPDF(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return;
        }

        selectedFile = file;
        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = (file.size / 1024 / 1024).toFixed(2) + " MB";

        const arrayBuffer = await file.arrayBuffer();
        pdfBytes = arrayBuffer;

        fileInfo.classList.add('show');
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');

        showToast('PDF loaded successfully');
    }

    async function updateMetadata() {
        if (!selectedFile) return;

        const title = document.getElementById('metaTitle').value.trim();
        const author = document.getElementById('metaAuthor').value.trim();
        const subject = document.getElementById('metaSubject').value.trim();
        const keywords = document.getElementById('metaKeywords').value.trim();

        const toast = showToast("Updating metadata...", false);

        try {
            const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes);

            if (title) pdfDoc.setTitle(title);
            if (author) pdfDoc.setAuthor(author);
            if (subject) pdfDoc.setSubject(subject);
            if (keywords) pdfDoc.setKeywords(keywords.split(',').map(k => k.trim()));

            pdfDoc.setModificationDate(new Date());

            const newPdfBytes = await pdfDoc.save();
            processedPdfBlob = new Blob([newPdfBytes], { type: 'application/pdf' });

            showToast("✅ Metadata updated successfully!", false);
            document.getElementById('resultSection').classList.add('show');

        } catch (error) {
            console.error(error);
            showToast("Error updating metadata", true);
        }
    }

    function downloadPDF() {
        if (processedPdfBlob) {
            const url = URL.createObjectURL(processedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = selectedFile.name.replace('.pdf', '_updated.pdf');
            a.click();
            URL.revokeObjectURL(url);
        } else {
            showToast("Please update metadata first", true);
        }
    }

    function refreshForm() {
        document.getElementById('metaTitle').value = '';
        document.getElementById('metaAuthor').value = '';
        document.getElementById('metaSubject').value = '';
        document.getElementById('metaKeywords').value = '';
        showToast("Form refreshed", false);
    }

    function resetToUploadArea() {
        location.reload();
    }

    function showToast(msg, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${msg}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    // Event Listeners
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) loadPDF(e.dataTransfer.files[0]);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => {
        if (e.target.files[0]) loadPDF(e.target.files[0]);
    });

    showToast('PDF Metadata Editor is ready');