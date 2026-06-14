
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let convertedXml = [];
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
    const includeCoordsSelect = document.getElementById('includeCoordsSelect');
    const includePageInfoSelect = document.getElementById('includePageInfoSelect');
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

    function escapeXml(unsafe) {
        if (!unsafe) return '';
        return unsafe.replace(/[<>&'"]/g, function(c) {
            if (c === '<') return '&lt;';
            if (c === '>') return '&gt;';
            if (c === '&') return '&amp;';
            if (c === "'") return '&apos;';
            if (c === '"') return '&quot;';
            return c;
        });
    }

    async function extractPageToXml(page, pageNum, includeCoords, includePageInfo) {
        const textContent = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1 });
        
        let xml = '';
        
        if (includePageInfo) {
            xml += `  <page number="${pageNum}" width="${viewport.width}" height="${viewport.height}">\n`;
        } else {
            xml += `  <page number="${pageNum}">\n`;
        }
        
        if (includeCoords) {
            // Group text items by line (based on Y coordinate)
            const itemsByLine = {};
            for (let item of textContent.items) {
                const y = Math.round(item.transform[5] * 10) / 10;
                if (!itemsByLine[y]) {
                    itemsByLine[y] = [];
                }
                itemsByLine[y].push(item);
            }
            
            const sortedYs = Object.keys(itemsByLine).sort((a, b) => parseFloat(a) - parseFloat(b));
            
            for (let y of sortedYs) {
                const items = itemsByLine[y];
                items.sort((a, b) => a.transform[4] - b.transform[4]);
                
                xml += `    <line y="${y}">\n`;
                for (let item of items) {
                    xml += `      <text x="${item.transform[4]}" font="${item.fontName || ''}" size="${item.transform[0] || 12}">${escapeXml(item.str)}</text>\n`;
                }
                xml += `    </line>\n`;
            }
        } else {
            // Just plain text without coordinates
            let text = '';
            let lastY = null;
            for (let item of textContent.items) {
                if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                    text += '\n';
                }
                text += item.str;
                lastY = item.transform[5];
            }
            xml += `    <content>${escapeXml(text)}</content>\n`;
        }
        
        xml += `  </page>\n`;
        
        return xml;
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
        progressMsg.textContent = 'Converting to XML...';

        convertedXml = [];
        const includeCoords = includeCoordsSelect.value === 'true';
        const includePageInfo = includePageInfoSelect.value === 'true';

        try {
            // Re-open PDF for processing
            const arrayBuffer = await currentFile.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const highResDoc = await loadingTask.promise;

            for (let i = 0; i < pagesData.length; i++) {
                const percent = Math.round(((i + 1) / pagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Converting page ${i + 1} of ${pagesData.length}...`;

                const page = await highResDoc.getPage(pagesData[i].pageNum);
                const pageXml = await extractPageToXml(page, pagesData[i].pageNum, includeCoords, includePageInfo);
                
                convertedXml.push({
                    pageNum: pagesData[i].pageNum,
                    content: pageXml
                });
            }

            // Build complete XML document
            const fullXml = `<?xml version="1.0" encoding="UTF-8"?>
<pdf_document filename="${escapeXml(currentFile.name)}" pages="${pagesData.length}" generated="${new Date().toISOString()}">
${convertedXml.map(x => x.content).join('')}
</pdf_document>`;

            document.querySelector('.editor-layout').classList.add('hidden');
            
            convertedGrid.innerHTML = '';
            convertedXml.forEach(xml => {
                const previewXml = xml.content.length > 300 ? xml.content.substring(0, 300) + '...' : xml.content;
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <div class="xml-preview">${escapeXml(previewXml)}</div>
                    </div>
                    <div style="padding: 10px; text-align: center;">
                        <div style="font-size: 0.75rem; color: #334155; margin-bottom: 8px;">Page ${xml.pageNum}</div>
                        <div class="download-icon" data-page="${xml.pageNum}">
                            <i class="fas fa-download"></i> Download XML
                        </div>
                    </div>
                `;
                convertedGrid.appendChild(card);
            });

            // Store full XML for ZIP download
            convertedXml.fullXml = fullXml;

            // Add download handlers
            document.querySelectorAll('.download-icon').forEach(icon => {
                icon.addEventListener('click', (e) => {
                    const pageNum = icon.dataset.page;
                    const xml = convertedXml.find(x => x.pageNum == pageNum);
                    if (xml) {
                        const pageFullXml = `<?xml version="1.0" encoding="UTF-8"?>
<pdf_page_document filename="${escapeXml(currentFile.name)}" page="${pageNum}" generated="${new Date().toISOString()}">
${xml.content}
</pdf_page_document>`;
                        const blob = new Blob([pageFullXml], { type: 'application/xml' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `page_${pageNum}.xml`;
                        a.click();
                        URL.revokeObjectURL(url);
                    }
                });
            });

            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            showToast(`✅ Converted ${convertedXml.length} page(s) to XML`);

        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadAllBtn.addEventListener('click', async () => {
        if (!convertedXml.length) {
            showToast('No XML files to download', true);
            return;
        }

        const zip = new JSZip();
        
        // Add individual page XML files
        convertedXml.forEach(xml => {
            const pageFullXml = `<?xml version="1.0" encoding="UTF-8"?>
<pdf_page_document filename="${escapeXml(currentFile.name)}" page="${xml.pageNum}" generated="${new Date().toISOString()}">
${xml.content}
</pdf_page_document>`;
            zip.file(`page_${xml.pageNum}.xml`, pageFullXml);
        });
        
        // Add complete document XML
        const fullXml = `<?xml version="1.0" encoding="UTF-8"?>
<pdf_document filename="${escapeXml(currentFile.name)}" pages="${pagesData.length}" generated="${new Date().toISOString()}">
${convertedXml.map(x => x.content).join('')}
</pdf_document>`;
        zip.file(`complete_document.xml`, fullXml);
        
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_to_xml_${Date.now()}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('ZIP file downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        convertedXml = [];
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

    showToast('PDF to XML converter is ready');