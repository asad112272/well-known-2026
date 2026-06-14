
    let currentFile = null;
    let htmlContent = '';
    let jpgData = null;
    let currentQuality = 85;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const contentContainer = document.getElementById('contentContainer');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const resetBtn = document.getElementById('resetBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityValue = document.getElementById('qualityValue');

    qualitySlider.addEventListener('input', function() {
        currentQuality = parseInt(this.value);
        qualityValue.textContent = currentQuality + '%';
    });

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

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
    }

    async function handleFileUpload(file) {
        if (!file.name.toLowerCase().endsWith('.docx')) {
            showError('Please upload a valid Word document (.docx)');
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            showError('File size must be less than 20MB');
            return;
        }

        showLoading(true, 'Loading Word document...');
        currentFile = file;
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
            htmlContent = result.value;
            
            const styledHtml = `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; padding: 40px; background: white; max-width: 900px; margin: 0 auto;">
                    ${htmlContent}
                </div>
            `;
            
            contentContainer.innerHTML = styledHtml;
            convertBtn.disabled = false;
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast('Word document loaded successfully');
        } catch (error) {
            showError('Error reading Word file: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    async function convertToJPG() {
        if (!htmlContent) {
            showError('No document loaded');
            return;
        }

        showLoading(true, 'Converting to JPG (capturing full document)...');
        
        try {
            // Create a temporary container that will hold the FULL document without height restrictions
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.top = '-9999px';
            tempContainer.style.width = '900px';
            tempContainer.style.backgroundColor = 'white';
            
            // Get the full content HTML
            const fullContent = contentContainer.cloneNode(true);
            // Remove any height restrictions
            fullContent.style.maxHeight = 'none';
            fullContent.style.height = 'auto';
            fullContent.style.overflow = 'visible';
            
            tempContainer.appendChild(fullContent);
            document.body.appendChild(tempContainer);
            
            // Wait for rendering
            await new Promise(resolve => setTimeout(resolve, 200));
            
            // Get the actual height of the content
            const fullHeight = tempContainer.scrollHeight;
            const fullWidth = tempContainer.scrollWidth;
            
            // Set canvas size to capture entire content
            const canvas = document.createElement('canvas');
            canvas.width = fullWidth;
            canvas.height = fullHeight;
            
            // Use html2canvas with custom options to capture full content
            const captureCanvas = await html2canvas(tempContainer, {
                scale: 2,
                backgroundColor: '#ffffff',
                logging: false,
                useCORS: true,
                windowWidth: fullWidth,
                windowHeight: fullHeight,
                onclone: (clonedDoc, element) => {
                    // Ensure cloned content has no height restrictions
                    const clonedContent = clonedDoc.querySelector('.content-container');
                    if (clonedContent) {
                        clonedContent.style.maxHeight = 'none';
                        clonedContent.style.height = 'auto';
                        clonedContent.style.overflow = 'visible';
                    }
                }
            });
            
            document.body.removeChild(tempContainer);
            
            const quality = currentQuality / 100;
            jpgData = captureCanvas.toDataURL('image/jpeg', quality);
            
            const base64Length = jpgData.length - 'data:image/jpeg;base64,'.length;
            const fileSizeKB = ((base64Length * 3) / 4 / 1024).toFixed(2);
            
            downloadBtn.disabled = false;
            showToast(`JPG created successfully! (${fileSizeKB} KB)`);
            
        } catch (error) {
            console.error('Conversion error:', error);
            showError('Error converting to JPG: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    function downloadJPG() {
        if (!jpgData) {
            showError('No JPG data available. Please convert first.', true);
            return;
        }
        
        const link = document.createElement('a');
        link.href = jpgData;
        link.download = `word-to-jpg-${Date.now()}-q${currentQuality}.jpg`;
        link.click();
        showToast('JPG downloaded successfully');
    }

    function resetTool() {
        currentFile = null;
        htmlContent = '';
        jpgData = null;
        currentQuality = 85;
        qualitySlider.value = 85;
        qualityValue.textContent = '85%';
        
        contentContainer.innerHTML = '<p style="text-align: center; color: #6b7280;">No file selected. Upload a Word document to see preview.</p>';
        convertBtn.disabled = true;
        downloadBtn.disabled = true;
        fileInput.value = '';
        
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        showToast('Reset complete');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            await handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            await handleFileUpload(e.target.files[0]);
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', convertToJPG);
    downloadBtn.addEventListener('click', downloadJPG);
    resetBtn.addEventListener('click', resetTool);

    showToast('Word to JPG converter is ready - Captures full document content');