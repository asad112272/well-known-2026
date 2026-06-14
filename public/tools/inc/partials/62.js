
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentFile = null;
    let pdfDoc = null;
    let extractedData = null;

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
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const infoFileName = document.getElementById('infoFileName');
    const infoFileSize = document.getElementById('infoFileSize');
    const infoPages = document.getElementById('infoPages');
    const extractionMode = document.getElementById('extractionMode');
    const yamlStyle = document.getElementById('yamlStyle');
    const maxTextLength = document.getElementById('maxTextLength');
    const yamlOutput = document.getElementById('yamlOutput');
    const yamlSize = document.getElementById('yamlSize');
    const yamlLines = document.getElementById('yamlLines');
    const copyYamlBtn = document.getElementById('copyYamlBtn');
    const downloadYamlBtn = document.getElementById('downloadYamlBtn');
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

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async function loadPDFInfo(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        infoFileName.textContent = file.name;
        infoFileSize.textContent = formatFileSize(file.size);
        
        showLoading(true, 'Loading PDF document...');
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pageCountDisplay.textContent = pdfDoc.numPages;
        infoPages.textContent = pdfDoc.numPages;
        showLoading(false);
        
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        showToast(`✅ PDF loaded: ${pdfDoc.numPages} pages`);
    }

    async function extractPDFData() {
        const mode = extractionMode.value;
        const maxChars = parseInt(maxTextLength.value);
        
        const metadata = {
            filename: currentFile.name,
            filesize_bytes: currentFile.size,
            filesize_formatted: formatFileSize(currentFile.size),
            total_pages: pdfDoc.numPages,
            pdf_info: {
                title: await pdfDoc.getMetadata().then(m => m.info?.Title || 'N/A'),
                author: await pdfDoc.getMetadata().then(m => m.info?.Author || 'N/A'),
                subject: await pdfDoc.getMetadata().then(m => m.info?.Subject || 'N/A'),
                keywords: await pdfDoc.getMetadata().then(m => m.info?.Keywords || 'N/A'),
                creator: await pdfDoc.getMetadata().then(m => m.info?.Creator || 'N/A'),
                producer: await pdfDoc.getMetadata().then(m => m.info?.Producer || 'N/A'),
                creation_date: await pdfDoc.getMetadata().then(m => m.info?.CreationDate || 'N/A')
            }
        };
        
        if (mode === 'metadata') {
            return metadata;
        }
        
        // Extract text from pages
        const pages = [];
        for (let i = 1; i <= pdfDoc.numPages; i++) {
            progressMsg.textContent = `Extracting page ${i}/${pdfDoc.numPages}...`;
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            let text = textContent.items.map(item => item.str).join(' ');
            
            if (maxChars > 0 && text.length > maxChars) {
                text = text.substring(0, maxChars) + '... [truncated]';
            }
            
            pages.push({
                page_number: i,
                text: text,
                char_count: text.length
            });
        }
        
        if (mode === 'full') {
            const fullText = pages.map(p => p.text).join('\n\n');
            return {
                ...metadata,
                full_text: fullText,
                full_text_length: fullText.length
            };
        } else {
            return {
                ...metadata,
                pages: pages
            };
        }
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDFInfo(file);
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
                await loadPDFInfo(file);
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', async () => {
        if (!pdfDoc) {
            showToast('No PDF loaded', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        
        try {
            showLoading(true, 'Extracting data from PDF...');
            const data = await extractPDFData();
            showLoading(false);
            
            const style = yamlStyle.value;
            let yamlString;
            
            if (style === 'compact') {
                yamlString = jsyaml.dump(data, { indent: 2, lineWidth: -1 });
            } else {
                yamlString = jsyaml.dump(data, { indent: 2, lineWidth: 80, noRefs: true });
            }
            
            yamlOutput.value = yamlString;
            yamlSize.textContent = yamlString.length.toLocaleString();
            yamlLines.textContent = yamlString.split('\n').length;
            
            progressArea.classList.add('hidden');
            convertedSection.classList.remove('hidden');
            showToast(`✅ Converted to YAML (${yamlString.length.toLocaleString()} chars)`);
            
        } catch (error) {
            showLoading(false);
            console.error(error);
            showToast('Error converting to YAML: ' + error.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });
    
    copyYamlBtn.addEventListener('click', async () => {
        if (!yamlOutput.value) {
            showToast('No YAML data available', true);
            return;
        }
        try {
            await navigator.clipboard.writeText(yamlOutput.value);
            showToast('✅ YAML copied to clipboard!');
        } catch (err) {
            yamlOutput.select();
            document.execCommand('copy');
            showToast('✅ YAML copied to clipboard!');
        }
    });
    
    downloadYamlBtn.addEventListener('click', () => {
        if (!yamlOutput.value) {
            showToast('No YAML data available', true);
            return;
        }
        const blob = new Blob([yamlOutput.value], { type: 'text/yaml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace('.pdf', '')}_export.yaml`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('📁 YAML file downloaded');
    });
    
    convertAnotherBtn.addEventListener('click', () => {
        currentFile = null;
        pdfDoc = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        yamlOutput.value = '';
        showToast('Ready for new PDF file');
    });
    
    showToast('PDF to YAML converter ready! Extract structured data from PDFs.');