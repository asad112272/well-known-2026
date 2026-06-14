
    let pdfBlob = null;
    let currentFileName = '';

    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const base64Input = document.getElementById('base64Input');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const resultArea = document.getElementById('resultArea');
    const downloadBtn = document.getElementById('downloadBtn');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4500);
    }

    // Convert Base64 to PDF Blob
    function base64ToPDF(base64Str) {
        let cleanBase64 = base64Str.trim();
        if (cleanBase64.includes('base64,')) {
            cleanBase64 = cleanBase64.split('base64,')[1];
        }
        const byteCharacters = atob(cleanBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: 'application/pdf' });
    }

    // Handle file upload (txt file)
    async function handleFileUpload(file) {
        if (!file.name.toLowerCase().endsWith('.txt')) {
            showToast('Please upload a .txt file containing Base64', true);
            return;
        }

        currentFileName = file.name.replace('.txt', '');

        const reader = new FileReader();
        reader.onload = function(e) {
            base64Input.value = e.target.result.trim();
            showToast(`Base64 loaded from ${file.name}`);
        };
        reader.readAsText(file);
    }

    // Main Conversion
    convertBtn.addEventListener('click', () => {
        const base64Text = base64Input.value.trim();

        if (!base64Text) {
            showToast('Please enter Base64 string or upload a .txt file', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.textContent = 'Processing Base64...';

        try {
            setTimeout(() => {
                pdfBlob = base64ToPDF(base64Text);
                progressFill.style.width = '100%';
                progressMsg.textContent = 'PDF ready for download';

                setTimeout(() => {
                    resultArea.style.display = 'block';
                    progressArea.classList.add('hidden');
                    convertBtn.disabled = false;
                    showToast('Base64 successfully converted to PDF!');
                }, 600);
            }, 800);

        } catch (err) {
            showToast('Invalid Base64 format. Please check your input.', true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });

    // Download PDF
    downloadBtn.addEventListener('click', () => {
        if (!pdfBlob) return;

        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = currentFileName ? `${currentFileName}.pdf` : `converted_${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('PDF downloaded successfully!');
    });

    // File upload handlers
    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) handleFileUpload(e.target.files[0]);
    });

    // Drag & Drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) handleFileUpload(file);
    });

    // Paste from clipboard button (optional enhancement)
    const pasteBtn = document.createElement('button');
    pasteBtn.innerHTML = '<i class="fas fa-paste"></i> Paste from Clipboard';
    pasteBtn.style.cssText = 'background:#ede9fe;color:#7c3aed;border:none;padding:0.7rem 1.5rem;border-radius:50px;cursor:pointer;margin-top:12px;font-weight:600;';
    uploadArea.appendChild(pasteBtn);

    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                base64Input.value = text.trim();
                showToast('Base64 pasted successfully');
            }
        } catch (err) {
            showToast('Failed to access clipboard', true);
        }
    });

    // Reset button (optional)
    showToast('Base64 to PDF tool ready • Supports .txt files & direct paste');