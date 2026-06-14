
    let currentFile = null;
    let currentBase64 = null;
    let currentRawBase64 = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const fileSizeDisplay = document.getElementById('fileSizeDisplay');
    const infoFileName = document.getElementById('infoFileName');
    const infoFileSize = document.getElementById('infoFileSize');
    const infoModified = document.getElementById('infoModified');
    const outputFormatSelect = document.getElementById('outputFormatSelect');
    const lineWrapSelect = document.getElementById('lineWrapSelect');
    const base64Output = document.getElementById('base64Output');
    const base64Length = document.getElementById('base64Length');
    const sizeIncrease = document.getElementById('sizeIncrease');
    const copyBase64Btn = document.getElementById('copyBase64Btn');
    const downloadTxtBtn = document.getElementById('downloadTxtBtn');
    const downloadBase64PdfBtn = document.getElementById('downloadBase64PdfBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Loading...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    function formatBase64(base64String, wrapAt) {
        if (!wrapAt || wrapAt <= 0) return base64String;
        return base64String.match(new RegExp('.{1,' + wrapAt + '}', 'g')).join('\n');
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async function handlePDFFile(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return false;
        }
        
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = formatFileSize(file.size);
        infoFileName.textContent = file.name;
        infoFileSize.textContent = formatFileSize(file.size);
        infoModified.textContent = new Date(file.lastModified).toLocaleString();
        
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        currentBase64 = null;
        
        showToast(`✅ PDF loaded: ${file.name}`);
        return true;
    }

    dropZone.addEventListener('dragover', e => { 
        e.preventDefault(); 
        dropZone.classList.add('drag-over'); 
    });
    
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            await handlePDFFile(file);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            const file = e.target.files[0];
            await handlePDFFile(file);
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', async () => {
        if (!currentFile) {
            showToast('No PDF file loaded', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressMsg.textContent = 'Converting PDF to Base64...';
        
        try {
            showLoading(true, 'Reading PDF file...');
            
            // Read file as ArrayBuffer
            const arrayBuffer = await currentFile.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            
            // Convert to Base64
            let binary = '';
            const chunkSize = 8192;
            for (let i = 0; i < bytes.length; i += chunkSize) {
                const chunk = bytes.subarray(i, i + chunkSize);
                binary += String.fromCharCode.apply(null, chunk);
                const percent = Math.round((i / bytes.length) * 100);
                progressMsg.textContent = `Encoding: ${percent}%`;
            }
            
            const rawBase64 = btoa(binary);
            currentRawBase64 = rawBase64;
            
            const outputFormat = outputFormatSelect.value;
            const wrapAt = parseInt(lineWrapSelect.value);
            
            let finalBase64;
            if (outputFormat === 'data_url') {
                finalBase64 = `data:application/pdf;base64,${rawBase64}`;
            } else {
                finalBase64 = rawBase64;
            }
            
            currentBase64 = formatBase64(finalBase64, wrapAt);
            
            // Display in textarea
            base64Output.value = currentBase64;
            base64Length.textContent = currentBase64.length.toLocaleString();
            
            const sizeIncreasePercent = ((currentBase64.length / currentFile.size) * 100 - 100).toFixed(1);
            sizeIncrease.textContent = sizeIncreasePercent;
            
            showLoading(false);
            progressArea.classList.add('hidden');
            convertedSection.classList.remove('hidden');
            
            showToast(`✅ Successfully converted to Base64 (${currentBase64.length.toLocaleString()} chars)`);
            
        } catch (error) {
            console.error('Conversion error:', error);
            showLoading(false);
            showToast('Error converting to Base64: ' + error.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    // Copy to clipboard
    copyBase64Btn.addEventListener('click', async () => {
        if (!currentBase64) {
            showToast('No Base64 data available', true);
            return;
        }
        
        try {
            await navigator.clipboard.writeText(currentBase64);
            showToast('✅ Base64 copied to clipboard!');
        } catch (err) {
            // Fallback
            base64Output.select();
            document.execCommand('copy');
            showToast('✅ Base64 copied to clipboard!');
        }
    });

    // Download as .txt file
    downloadTxtBtn.addEventListener('click', () => {
        if (!currentBase64) {
            showToast('No Base64 data available', true);
            return;
        }
        
        const blob = new Blob([currentBase64], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace('.pdf', '')}_base64.txt`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('📁 Base64 saved as .txt file');
    });

    // Decode Base64 and download PDF
    downloadBase64PdfBtn.addEventListener('click', () => {
        if (!currentRawBase64) {
            showToast('No Base64 data available', true);
            return;
        }
        
        try {
            // Decode Base64 to binary
            const binaryString = atob(currentRawBase64);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            
            const blob = new Blob([bytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `decoded_${currentFile.name}`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('✅ PDF decoded and downloaded successfully!');
        } catch (error) {
            showToast('Error decoding Base64: ' + error.message, true);
        }
    });

    convertAnotherBtn.addEventListener('click', () => {
        currentFile = null;
        currentBase64 = null;
        currentRawBase64 = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        base64Output.value = '';
        showToast('Ready for new PDF file');
    });

    showToast('PDF to Base64 converter is ready! Drop your PDF file.');