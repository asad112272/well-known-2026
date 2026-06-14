
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pagesData = [];
    let convertedCsv = [];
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
    const detectTablesSelect = document.getElementById('detectTablesSelect');
    const headerRowSelect = document.getElementById('headerRowSelect');
    const delimiterSelect = document.getElementById('delimiterSelect');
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

    function escapeCsv(value) {
        if (value === null || value === undefined) return '';
        let cleaned = String(value).replace(/[\n\r]/g, ' ');
        if (cleaned.includes(',') || cleaned.includes('"') || cleaned.includes('\n')) {
            cleaned = '"' + cleaned.replace(/"/g, '""') + '"';
        }
        return cleaned;
    }

    function getDelimiter() {
        const delim = delimiterSelect.value;
        if (delim === 'comma') return ',';
        if (delim === 'semicolon') return ';';
        return '\t';
    }

    async function extractText(page) {
        const textContent = await page.getTextContent();
        let text = '';
        let lastY = null;
        
        for (let item of textContent.items) {
            if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                text += '\n';
            }
            text += item.str;
            lastY = item.transform[5];
        }
        
        return text;
    }

    async function detectTableStructure(page) {
        const textContent = await page.getTextContent();
        const itemsByLine = {};
        
        for (let item of textContent.items) {
            const y = Math.round(item.transform[5] * 10) / 10;
            if (!itemsByLine[y]) {
                itemsByLine[y] = [];
            }
            itemsByLine[y].push(item);
        }
        
        const sortedYs = Object.keys(itemsByLine).sort((a, b) => parseFloat(a) - parseFloat(b));
        const tableRows = [];
        
        for (let y of sortedYs) {
            const items = itemsByLine[y];
            items.sort((a, b) => a.transform[4] - b.transform[4]);
            
            const row = items.map(item => item.str).join(' ');
            if (row.trim()) {
                tableRows.push(row);
            }
        }
        
        return tableRows;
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
        progressMsg.textContent = 'Converting to CSV...';

        convertedCsv = [];
        const detectTables = detectTablesSelect.value === 'true';
        const firstRowHeader = headerRowSelect.value === 'true';
        const delimiter = getDelimiter();

        try {
            const arrayBuffer = await currentFile.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const highResDoc = await loadingTask.promise;

            for (let i = 0; i < pagesData.length; i++) {
                const percent = Math.round(((i + 1) / pagesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Converting page ${i + 1} of ${pagesData.length}...`;

                const page = await highResDoc.getPage(pagesData[i].pageNum);
                
                let csvContent = '';
                let rows = [];
                
                if (detectTables) {
                    rows = await detectTableStructure(page);
                } else {
                    const text = await extractText(page);
                    rows = text.split('\n');
                }
                
                rows = rows.filter(row => row.trim());
                
                if (rows.length === 0) {
                    csvContent = 'No content found on this page';
                } else {
                    if (firstRowHeader) {
                        const headers = rows[0].split(/\s+/);
                        csvContent += headers.map(h => escapeCsv(h)).join(delimiter) + '\n';
                        for (let r = 1; r < rows.length; r++) {
                            const cells = rows[r].split(/\s+/);
                            csvContent += cells.map(c => escapeCsv(c)).join(delimiter) + '\n';
                        }
                    } else {
                        for (let row of rows) {
                            const cells = row.split(/\s+/);
                            csvContent += cells.map(c => escapeCsv(c)).join(delimiter) + '\n';
                        }
                    }
                }
                
                convertedCsv.push({
                    pageNum: pagesData[i].pageNum,
                    content: csvContent
                });
            }

            document.querySelector('.editor-layout').classList.add('hidden');
            
            convertedGrid.innerHTML = '';
            convertedCsv.forEach(csv => {
                const previewCsv = csv.content.length > 300 ? csv.content.substring(0, 300) + '...' : csv.content;
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <div class="csv-preview">${escapeHtml(previewCsv)}</div>
                    </div>
                    <div style="padding: 10px; text-align: center;">
                        <div style="font-size: 0.75rem; color: #334155; margin-bottom: 8px;">Page ${csv.pageNum}</div>
                        <div class="download-icon" data-page="${csv.pageNum}">
                            <i class="fas fa-download"></i> Download CSV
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
                    const csv = convertedCsv.find(c => c.pageNum == pageNum);
                    if (csv) {
                        const blob = new Blob([csv.content], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `page_${pageNum}.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                    }
                });
            });

            convertedSection.classList.remove('hidden');
            progressArea.classList.add('hidden');
            showToast(`✅ Converted ${convertedCsv.length} page(s) to CSV`);

        } catch (err) {
            console.error(err);
            showToast('Conversion failed: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    downloadAllBtn.addEventListener('click', async () => {
        if (!convertedCsv.length) {
            showToast('No CSV files to download', true);
            return;
        }

        const zip = new JSZip();
        convertedCsv.forEach(csv => {
            zip.file(`page_${csv.pageNum}.csv`, csv.content);
        });
        
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_to_csv_${Date.now()}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('ZIP file downloaded successfully');
    });

    convertAnotherBtn.addEventListener('click', () => {
        pdfDoc = null;
        pagesData = [];
        convertedCsv = [];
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

    showToast('PDF to CSV converter is ready');