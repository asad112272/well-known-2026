
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let currentFile = null;
    let pdfDoc = null;
    let totalPages = 0;
    let originalPdfData = null;
    let isUnlocked = false;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const passwordInput = document.getElementById('passwordInput');
    const unlockBtn = document.getElementById('unlockBtn');
    const removeRestrictionsBtn = document.getElementById('removeRestrictionsBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const processAnotherBtn = document.getElementById('processAnotherBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const pdfInfo = document.getElementById('pdfInfo');
    const infoFileName = document.getElementById('infoFileName');
    const infoPages = document.getElementById('infoPages');
    const infoRestrictions = document.getElementById('infoRestrictions');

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

    async function loadPDFWithPassword(file, password) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const arrayBuffer = e.target.result;
                    originalPdfData = new Uint8Array(arrayBuffer);
                    
                    const loadingTask = pdfjsLib.getDocument({ 
                        data: arrayBuffer,
                        password: password || undefined
                    });
                    
                    const doc = await loadingTask.promise;
                    resolve(doc);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    async function unlockAndLoadPDF() {
        if (!currentFile) {
            showToast('Please select a PDF file first', true);
            return;
        }
        
        const password = passwordInput.value;
        
        showLoading(true, 'Loading PDF with provided password...');
        
        try {
            pdfDoc = await loadPDFWithPassword(currentFile, password);
            totalPages = pdfDoc.numPages;
            
            // Check if document has permissions/restrictions
            let restrictions = [];
            try {
                const permissions = await pdfDoc.getPermissions();
                if (permissions) {
                    if (!permissions.print) restrictions.push('Printing disabled');
                    if (!permissions.modify) restrictions.push('Modification disabled');
                    if (!permissions.copy) restrictions.push('Copying disabled');
                    if (!permissions.annotations) restrictions.push('Annotations disabled');
                    if (!permissions.fillForms) restrictions.push('Form filling disabled');
                    if (!permissions.accessibility) restrictions.push('Accessibility disabled');
                    if (!permissions.assemble) restrictions.push('Document assembly disabled');
                    if (!permissions.printHighQuality) restrictions.push('High-quality printing disabled');
                }
            } catch(e) {}
            
            if (restrictions.length === 0) {
                restrictions.push('No restrictions found (or already unlocked)');
            }
            
            infoFileName.textContent = currentFile.name;
            infoPages.textContent = totalPages;
            infoRestrictions.innerHTML = restrictions.map(r => `<span class="badge-restricted">${r}</span>`).join(' ');
            
            pdfInfo.classList.remove('hidden');
            removeRestrictionsBtn.disabled = false;
            isUnlocked = true;
            
            showToast(`✅ PDF loaded successfully! Found ${restrictions.length} restriction(s)`);
            
        } catch (err) {
            console.error(err);
            if (err.message && err.message.includes('Password')) {
                showToast('Incorrect password. Please try again.', true);
            } else {
                showToast('Failed to load PDF: ' + err.message, true);
            }
            pdfInfo.classList.add('hidden');
            removeRestrictionsBtn.disabled = true;
            isUnlocked = false;
        } finally {
            showLoading(false);
        }
    }

    async function removeRestrictionsAndSave() {
        if (!pdfDoc || !isUnlocked) {
            showToast('Please unlock the PDF first', true);
            return;
        }
        
        removeRestrictionsBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        try {
            progressMsg.textContent = 'Rendering pages and creating unrestricted PDF...';
            
            const { jsPDF } = window.jspdf;
            let pdf = null;
            let isFirstPage = true;
            
            for (let i = 1; i <= totalPages; i++) {
                const percent = Math.round((i / totalPages) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Processing page ${i} of ${totalPages}...`;
                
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
            window.unlockedPdfBlob = pdfBlob;
            
            resultMessage.innerHTML = `
                <strong>PDF Successfully Unlocked!</strong><br>
                📄 Original file: ${currentFile.name}<br>
                📑 Pages: ${totalPages}<br>
                🔓 All restrictions have been removed<br>
                🖨️ Printing, copying, and editing are now enabled
            `;
            
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`✅ Unlocked PDF created with ${totalPages} pages`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to create unlocked PDF: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            removeRestrictionsBtn.disabled = false;
        }
    }

    function downloadUnlockedPDF() {
        if (window.unlockedPdfBlob) {
            const url = URL.createObjectURL(window.unlockedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            const newName = currentFile ? currentFile.name.replace('.pdf', '') + '_unlocked.pdf' : 'unlocked.pdf';
            a.download = newName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Unlocked PDF downloaded successfully!');
        } else {
            showToast('No unlocked PDF available. Please remove restrictions first.', true);
        }
    }

    async function loadPDFFile(file) {
        currentFile = file;
        
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        resultSection.classList.remove('show');
        pdfInfo.classList.add('hidden');
        removeRestrictionsBtn.disabled = true;
        passwordInput.value = '';
        isUnlocked = false;
        
        // Try to load without password first
        showLoading(true, 'Checking PDF security...');
        
        try {
            pdfDoc = await loadPDFWithPassword(file, '');
            totalPages = pdfDoc.numPages;
            
            // No password needed
            infoFileName.textContent = file.name;
            infoPages.textContent = totalPages;
            
            // Check restrictions
            let restrictions = [];
            try {
                const permissions = await pdfDoc.getPermissions();
                if (permissions) {
                    if (!permissions.print) restrictions.push('Printing disabled');
                    if (!permissions.modify) restrictions.push('Modification disabled');
                    if (!permissions.copy) restrictions.push('Copying disabled');
                    if (!permissions.annotations) restrictions.push('Annotations disabled');
                    if (!permissions.fillForms) restrictions.push('Form filling disabled');
                    if (!permissions.accessibility) restrictions.push('Accessibility disabled');
                    if (!permissions.assemble) restrictions.push('Document assembly disabled');
                    if (!permissions.printHighQuality) restrictions.push('High-quality printing disabled');
                }
            } catch(e) {}
            
            if (restrictions.length === 0) {
                infoRestrictions.innerHTML = '<span class="badge-free">No restrictions found - PDF is already unrestricted</span>';
            } else {
                infoRestrictions.innerHTML = restrictions.map(r => `<span class="badge-restricted">${r}</span>`).join(' ');
            }
            
            pdfInfo.classList.remove('hidden');
            removeRestrictionsBtn.disabled = false;
            isUnlocked = true;
            showToast(`✅ PDF loaded - ${restrictions.length} restriction(s) found`);
            
        } catch (err) {
            // Password protected
            if (err.message && err.message.includes('Password')) {
                infoFileName.textContent = file.name;
                infoPages.textContent = '? (Password protected)';
                infoRestrictions.innerHTML = '<span class="badge-restricted">Password protected - Enter password above</span>';
                pdfInfo.classList.remove('hidden');
                removeRestrictionsBtn.disabled = true;
                isUnlocked = false;
                showToast('🔒 This PDF is password protected. Please enter the password.', false);
            } else {
                showToast('Failed to load PDF: ' + err.message, true);
                resetToUpload();
            }
        } finally {
            showLoading(false);
        }
    }

    function resetToUpload() {
        currentFile = null;
        pdfDoc = null;
        totalPages = 0;
        originalPdfData = null;
        isUnlocked = false;
        window.unlockedPdfBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
        passwordInput.value = '';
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
                await loadPDFFile(file);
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
                await loadPDFFile(file);
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    unlockBtn.addEventListener('click', unlockAndLoadPDF);
    removeRestrictionsBtn.addEventListener('click', removeRestrictionsAndSave);
    downloadBtn.addEventListener('click', downloadUnlockedPDF);
    processAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('🔓 PDF Restrictions Remover ready - Upload a protected PDF');