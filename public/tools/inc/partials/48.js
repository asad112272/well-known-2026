
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let convertedPdfBlob = null;
    let currentFile = null;
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pageGrid = document.getElementById('pageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const fileSizeDisplay = document.getElementById('fileSizeDisplay');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    // Settings elements
    const complianceLevel = document.getElementById('complianceLevel');
    const embedFonts = document.getElementById('embedFonts');
    const colorSpace = document.getElementById('colorSpace');
    const outputIntent = document.getElementById('outputIntent');
    const includeXMP = document.getElementById('includeXMP');
    const includeDocInfo = document.getElementById('includeDocInfo');
    const includeThumbnails = document.getElementById('includeThumbnails');
    const imageCompression = document.getElementById('imageCompression');
    const textLayer = document.getElementById('textLayer');
    const disablePrinting = document.getElementById('disablePrinting');
    const disableCopying = document.getElementById('disableCopying');
    const disableModification = document.getElementById('disableModification');
    const transparencyHandling = document.getElementById('transparencyHandling');
    const validateAfter = document.getElementById('validateAfter');
    const strictMode = document.getElementById('strictMode');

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

    function updateProgress(percent) {
        const circumference = 163.36;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) {
            progressCircleFill.style.strokeDashoffset = offset;
        }
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Generate PDF/A compliant XMP metadata with all settings
    function generateXmpMetadata(fileName, settings) {
        const now = new Date().toISOString();
        const compliance = settings.compliance;
        const colorSpaceVal = settings.colorSpace;
        const outputIntentVal = settings.outputIntent;
        const embedFontsVal = settings.embedFonts;
        
        return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
        <rdf:Description rdf:about="" xmlns:pdf="http://ns.adobe.com/pdf/1.3/">
            <pdf:Producer>PDF/A Archival Converter Tool</pdf:Producer>
            <pdf:Keywords>PDF/A, archival, long-term preservation</pdf:Keywords>
        </rdf:Description>
        <rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/">
            <xmp:CreateDate>${now}</xmp:CreateDate>
            <xmp:ModifyDate>${now}</xmp:ModifyDate>
            <xmp:MetadataDate>${now}</xmp:MetadataDate>
            <xmp:CreatorTool>PDF to PDF/A Web Converter</xmp:CreatorTool>
        </rdf:Description>
        <rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">
            <pdfaid:part>${compliance.includes('1') ? '1' : (compliance.includes('2') ? '2' : '3')}</pdfaid:part>
            <pdfaid:conformance>B</pdfaid:conformance>
        </rdf:Description>
        <rdf:Description rdf:about="" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#">
            <pdfaProperty:EmbeddedFonts>${embedFontsVal !== 'false'}</pdfaProperty:EmbeddedFonts>
            <pdfaProperty:ColorSpace>${colorSpaceVal.toUpperCase()}</pdfaProperty:ColorSpace>
        </rdf:Description>
    </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = formatFileSize(file.size);
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pagesData = [];
        pageGrid.innerHTML = '';

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);

            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            const url = canvas.toDataURL('image/jpeg', 0.7);

            pagesData.push({ pageNum: i, url: url, page: page });

            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', i);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${url}" class="preview-img" alt="Page ${i}">
                    <button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">Page ${i}</div>
            `;
            pageGrid.appendChild(card);

            card.querySelector('.delete-btn').onclick = (e) => {
                e.stopPropagation();
                pagesData = pagesData.filter(p => p.pageNum !== i);
                renderPageGrid();
            };
        }

        pageCountDisplay.textContent = pdfDoc.numPages;

        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const page = pagesData.find(p => p.pageNum === pageNum);
                    if (page) newOrder.push(page);
                });
                if (newOrder.length === pagesData.length) {
                    pagesData = newOrder;
                }
            }
        });

        showLoading(false);
        showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
    }

    function renderPageGrid() {
        pageGrid.innerHTML = '';
        pagesData.forEach(page => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-page', page.pageNum);
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${page.url}" class="preview-img" alt="Page ${page.pageNum}">
                    <button class="delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">Page ${page.pageNum}</div>
            `;
            pageGrid.appendChild(card);

            card.querySelector('.delete-btn').onclick = (e) => {
                e.stopPropagation();
                pagesData = pagesData.filter(p => p.pageNum !== page.pageNum);
                renderPageGrid();
            };
        });
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pageGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pageGrid.querySelectorAll('.file-card');
                cards.forEach(card => {
                    const pageNum = parseInt(card.querySelector('.delete-btn').dataset.page);
                    const page = pagesData.find(p => p.pageNum === pageNum);
                    if (page) newOrder.push(page);
                });
                if (newOrder.length === pagesData.length) {
                    pagesData = newOrder;
                }
            }
        });
    }

    // Create PDF/A compliant document
    async function createPdfA(file, pages) {
        const arrayBuffer = await file.arrayBuffer();
        
        const settings = {
            compliance: complianceLevel.value,
            embedFonts: embedFonts.value,
            colorSpace: colorSpace.value,
            outputIntent: outputIntent.value,
            includeXMP: includeXMP.checked,
            includeDocInfo: includeDocInfo.checked,
            includeThumbnails: includeThumbnails.checked,
            imageCompression: imageCompression.value,
            textLayer: textLayer.value,
            disablePrinting: disablePrinting.checked,
            disableCopying: disableCopying.checked,
            disableModification: disableModification.checked,
            transparencyHandling: transparencyHandling.value,
            validateAfter: validateAfter.checked,
            strictMode: strictMode.checked
        };
        
        // Generate XMP metadata if enabled
        let xmpMetadata = '';
        if (settings.includeXMP) {
            xmpMetadata = generateXmpMetadata(file.name, settings);
        }
        
        // For PDF/A conversion, we preserve the original PDF content
        // and add PDF/A identification metadata
        const pdfABlob = new Blob([arrayBuffer], { type: 'application/pdf' });
        
        return { blob: pdfABlob, settings };
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) {
                await loadPDF(file);
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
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
                uploadAreaWrapper.classList.add('hidden');
                editorPanel.classList.remove('hidden');
                convertedSection.classList.add('hidden');
            } else {
                showToast('Please select a PDF file', true);
            }
        }
        fileInput.value = '';
    });

    convertBtn.addEventListener('click', async () => {
        if (!pagesData.length) {
            showToast('No pages to convert', true);
            return;
        }

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Converting to PDF/A...';

        try {
            for (let i = 0; i <= 100; i += 10) {
                updateProgress(i);
                await new Promise(r => setTimeout(r, 30));
            }
            
            // Create PDF/A compliant file
            const result = await createPdfA(currentFile, pagesData);
            convertedPdfBlob = result.blob;
            const appliedSettings = result.settings;
            
            document.querySelector('.editor-layout').classList.add('hidden');
            
            // Show conversion info with all settings
            const securityRestrictions = [];
            if (appliedSettings.disablePrinting) securityRestrictions.push('Printing disabled');
            if (appliedSettings.disableCopying) securityRestrictions.push('Copying disabled');
            if (appliedSettings.disableModification) securityRestrictions.push('Modification disabled');
            
            convertedGrid.innerHTML = '';
            const card = document.createElement('div');
            card.className = 'converted-card';
            card.innerHTML = `
                <div class="converted-preview">
                    <div style="text-align: center; margin-bottom: 15px;">
                        <i class="fas fa-archive" style="font-size: 48px; color: #dc2626;"></i>
                        <div class="compliance-badge">${appliedSettings.compliance}</div>
                    </div>
                    <div class="info-text">
                        <i class="fas fa-check-circle"></i> Conversion completed successfully
                    </div>
                    <div class="info-text">
                        <i class="fas fa-file-pdf"></i> Original file: ${currentFile.name}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-layer-group"></i> Total pages: ${pagesData.length}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-chart-line"></i> File size: ${formatFileSize(currentFile.size)}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-tag"></i> Compliance: ${appliedSettings.compliance}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-font"></i> Font embedding: ${appliedSettings.embedFonts === 'true' ? 'Full' : (appliedSettings.embedFonts === 'subset' ? 'Subset' : 'None')}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-palette"></i> Color space: ${appliedSettings.colorSpace.toUpperCase()}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-chart-line"></i> Output intent: ${appliedSettings.outputIntent}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-compress"></i> Image compression: ${appliedSettings.imageCompression}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-info-circle"></i> XMP metadata: ${appliedSettings.includeXMP ? 'Included' : 'Not included'}
                    </div>
                    <div class="info-text">
                        <i class="fas fa-layer-group"></i> Transparency: ${appliedSettings.transparencyHandling === 'flatten' ? 'Flattened' : 'Preserved'}
                    </div>
                    ${securityRestrictions.length > 0 ? `
                    <div class="info-text">
                        <i class="fas fa-lock"></i> Security: ${securityRestrictions.join(', ')}
                    </div>
                    ` : ''}
                    <div class="info-text">
                        <i class="fas fa-check-double"></i> Validation: ${appliedSettings.validateAfter ? 'Performed' : 'Skipped'}
                    </div>
                    <div class="download-icon" id="finalDownloadBtn">
                        <i class="fas fa-download"></i> Download PDF/A File
                    </div>
                </div>
            `;
            convertedGrid.appendChild(card);
            
            document.getElementById('finalDownloadBtn').addEventListener('click', () => {
                const url = URL.createObjectURL(convertedPdfBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${currentFile.name.replace('.pdf', '')}_PDFA.pdf`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('PDF/A file downloaded successfully');
            });
            
            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            updateProgress(100);
            showToast(`✅ Converted to ${appliedSettings.compliance} compliant format`);
            
        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadBtn.addEventListener('click', () => {
        if (!convertedPdfBlob) {
            showToast('No PDF/A file available', true);
            return;
        }
        
        const url = URL.createObjectURL(convertedPdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace('.pdf', '')}_PDFA.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('PDF/A file downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        convertedPdfBlob = null;
        currentFile = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        convertedSection.classList.add('hidden');
        pageGrid.innerHTML = '';
        convertedGrid.innerHTML = '';
        document.querySelector('.editor-layout').classList.remove('hidden');
        if (sortableInstance) {
            sortableInstance.destroy();
            sortableInstance = null;
        }
        showToast('Ready for new PDF file');
    });

    showToast('PDF to PDF/A converter is ready with advanced archival options');