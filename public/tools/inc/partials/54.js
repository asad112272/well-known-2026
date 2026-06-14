
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let convertedTexts = [];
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
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const convertedSection = document.getElementById('convertedSection');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const preserveFormatSelect = document.getElementById('preserveFormatSelect');
    const includeHeadersSelect = document.getElementById('includeHeadersSelect');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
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

    async function extractText(page, preserveFormat) {
        const textContent = await page.getTextContent();
        let text = '';
        let lastY = null;
        
        if (preserveFormat) {
            // Group text by Y position to preserve line breaks
            for (let item of textContent.items) {
                if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                    text += '\n';
                }
                text += item.str;
                lastY = item.transform[5];
            }
        } else {
            // Simple concatenation
            text = textContent.items.map(item => item.str).join(' ');
        }
        
        return text;
    }

    function generateTextFile(content, pageNum, totalPages, includeHeaders, fileName) {
        let text = '';
        
        if (includeHeaders) {
            text += '='.repeat(60) + '\n';
            text += `FILE: ${fileName}\n`;
            text += `PAGE: ${pageNum} of ${totalPages}\n`;
            text += `EXTRACTED: ${new Date().toLocaleString()}\n`;
            text += '='.repeat(60) + '\n\n';
        }
        
        text += content;
        
        if (includeHeaders && pageNum < totalPages) {
            text += '\n\n' + '-'.repeat(60) + '\n';
        }
        
        return text;
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF file...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        pagesData = [];
        pageGrid.innerHTML = '';

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            const percent = Math.round((i / pdfDoc.numPages) * 100);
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
        progressMsg.textContent = 'Extracting text from PDF...';

        convertedTexts = [];
        const preserveFormat = preserveFormatSelect.value === 'true';
        const includeHeaders = includeHeadersSelect.value === 'true';
        const fileName = currentFile.name.replace(/\.pdf$/i, '');

        try {
            const arrayBuffer = await currentFile.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const highResDoc = await loadingTask.promise;

            let fullText = '';
            
            for (let i = 0; i < pagesData.length; i++) {
                const percent = Math.round(((i + 1) / pagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Extracting page ${i + 1} of ${pagesData.length}...`;

                const page = await highResDoc.getPage(pagesData[i].pageNum);
                const text = await extractText(page, preserveFormat);
                
                const pageText = generateTextFile(text, pagesData[i].pageNum, pagesData.length, includeHeaders, fileName);
                fullText += pageText;
                
                convertedTexts.push({
                    pageNum: pagesData[i].pageNum,
                    content: pageText,
                    filename: `page_${pagesData[i].pageNum}.txt`,
                    text: text
                });
            }
            
            // Add full document
            convertedTexts.fullText = fullText;

            document.querySelector('.editor-layout').classList.add('hidden');
            
            convertedGrid.innerHTML = '';
            convertedTexts.forEach(txt => {
                const previewText = txt.text.length > 300 ? txt.text.substring(0, 300) + '...' : txt.text;
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <div class="text-preview">${escapeHtml(previewText)}</div>
                    </div>
                    <div style="padding: 10px; text-align: center;">
                        <div style="font-size: 0.75rem; color: #334155; margin-bottom: 8px;">Page ${txt.pageNum}</div>
                        <div class="download-icon" data-page="${txt.pageNum}">
                            <i class="fas fa-download"></i> Download TXT
                        </div>
                    </div>
                `;
                convertedGrid.appendChild(card);
            });

            function escapeHtml(text) {
                if (!text) return '';
                return text.replace(/[&<>]/g, function(m) {
                    if (m === '&') return '&amp;';
                    if (m === '<') return '&lt;';
                    if (m === '>') return '&gt;';
                    return m;
                });
            }

            document.querySelectorAll('.download-icon').forEach(icon => {
                icon.addEventListener('click', (e) => {
                    const pageNum = icon.dataset.page;
                    const txt = convertedTexts.find(t => t.pageNum == pageNum);
                    if (txt) {
                        const blob = new Blob([txt.content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = txt.filename;
                        a.click();
                        URL.revokeObjectURL(url);
                        showToast(`Downloaded page ${pageNum}`);
                    }
                });
            });

            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            showToast(`✅ Extracted text from ${convertedTexts.length} page(s)`);

        } catch (err) {
            console.error(err);
            showToast('Extraction failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadAllBtn.addEventListener('click', async () => {
        if (!convertedTexts.length) {
            showToast('No text files to download', true);
            return;
        }

        const zip = new JSZip();
        
        // Add individual page files
        convertedTexts.forEach(txt => {
            zip.file(txt.filename, txt.content);
        });
        
        // Add complete document
        if (convertedTexts.fullText) {
            zip.file(`complete_${currentFile.name.replace(/\.pdf$/i, '')}.txt`, convertedTexts.fullText);
        }
        
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_to_text_${Date.now()}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('ZIP file downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        convertedTexts = [];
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

    showToast('PDF to Text converter is ready');