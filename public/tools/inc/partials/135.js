
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const { jsPDF } = window.jspdf;

    let pdfDoc = null;
    let originalPages = [];
    let currentPages = []; // Array of {pageNum, page, thumbnail, originalIndex}
    let currentFile = null;
    let sortableInstance = null;
    let selectedPages = new Set();
    let originalOrderSnapshot = [];

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pagesGrid = document.getElementById('pagesGrid');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const savePdfBtn = document.getElementById('savePdfBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const organizeAnotherBtn = document.getElementById('organizeAnotherBtn');
    const duplicateSelectedBtn = document.getElementById('duplicateSelectedBtn');
    const duplicateAllBtn = document.getElementById('duplicateAllBtn');
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    const deleteAllBtn = document.getElementById('deleteAllBtn');
    const reverseOrderBtn = document.getElementById('reverseOrderBtn');
    const resetOrderBtn = document.getElementById('resetOrderBtn');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const deselectAllBtn = document.getElementById('deselectAllBtn');
    const selectionInfo = document.getElementById('selectionInfo');
    const selectedCountSpan = document.getElementById('selectedCount');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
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

    function updateSelectionInfo() {
        const count = selectedPages.size;
        if (count > 0) {
            selectionInfo.classList.remove('hidden');
            selectedCountSpan.textContent = count;
        } else {
            selectionInfo.classList.add('hidden');
        }
    }

    async function generateThumbnail(page, index) {
        const viewport = page.getViewport({ scale: 0.25 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        return canvas.toDataURL();
    }

    function renderPages() {
        pagesGrid.innerHTML = '';
        currentPages.forEach((pageData, idx) => {
            const card = document.createElement('div');
            card.className = 'page-card';
            card.setAttribute('data-index', idx);
            if (selectedPages.has(idx)) {
                card.style.borderColor = '#dc2626';
                card.style.borderWidth = '3px';
            } else {
                card.style.borderColor = '#fecaca';
                card.style.borderWidth = '2px';
            }
            card.innerHTML = `
                <div class="page-preview">
                    <img src="${pageData.thumbnail}" class="preview-img" alt="Page ${idx + 1}">
                    <div class="page-number-badge">${idx + 1}</div>
                </div>
                <div class="page-actions">
                    <button class="page-action-btn duplicate-btn" data-index="${idx}" title="Duplicate"><i class="fas fa-copy"></i></button>
                    <button class="page-action-btn delete-btn" data-index="${idx}" title="Delete"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            pagesGrid.appendChild(card);
            
            card.addEventListener('click', (e) => {
                if (e.target.closest('.duplicate-btn') || e.target.closest('.delete-btn')) return;
                if (selectedPages.has(idx)) {
                    selectedPages.delete(idx);
                } else {
                    selectedPages.add(idx);
                }
                renderPages();
                updateSelectionInfo();
            });
            
            card.querySelector('.duplicate-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                duplicatePageAtIndex(idx);
            });
            
            card.querySelector('.delete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                deletePageAtIndex(idx);
            });
        });
        
        pageCountDisplay.textContent = currentPages.length;
        updateSelectionInfo();
        
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(pagesGrid, {
            animation: 200,
            onEnd: () => {
                const newOrder = [];
                const cards = pagesGrid.querySelectorAll('.page-card');
                cards.forEach((card) => {
                    const idx = parseInt(card.dataset.index);
                    newOrder.push(currentPages[idx]);
                });
                currentPages = newOrder;
                selectedPages.clear();
                renderPages();
                showToast('Page order updated');
            }
        });
    }

    function duplicatePageAtIndex(index) {
        const pageToDuplicate = currentPages[index];
        const newPage = {
            ...pageToDuplicate,
            thumbnail: pageToDuplicate.thumbnail,
            page: pageToDuplicate.page
        };
        currentPages.splice(index + 1, 0, newPage);
        selectedPages.clear();
        renderPages();
        showToast(`Page ${index + 1} duplicated`);
    }

    function deletePageAtIndex(index) {
        if (currentPages.length === 1) {
            showToast('Cannot delete the only page', true);
            return;
        }
        currentPages.splice(index, 1);
        selectedPages.clear();
        renderPages();
        showToast(`Page deleted`);
    }

    function duplicateSelected() {
        const selectedIndexes = Array.from(selectedPages).sort((a, b) => b - a);
        for (let idx of selectedIndexes) {
            const pageToDuplicate = currentPages[idx];
            const newPage = { ...pageToDuplicate, thumbnail: pageToDuplicate.thumbnail, page: pageToDuplicate.page };
            currentPages.splice(idx + 1, 0, newPage);
        }
        selectedPages.clear();
        renderPages();
        showToast(`Duplicated ${selectedIndexes.length} page(s)`);
    }

    function deleteSelected() {
        if (currentPages.length === selectedPages.size) {
            showToast('Cannot delete all pages', true);
            return;
        }
        const indexesToDelete = Array.from(selectedPages).sort((a, b) => b - a);
        for (let idx of indexesToDelete) {
            currentPages.splice(idx, 1);
        }
        selectedPages.clear();
        renderPages();
        showToast(`Deleted ${indexesToDelete.length} page(s)`);
    }

    function deleteAll() {
        if (confirm('Delete all pages? This cannot be undone.')) {
            showToast('Cannot delete all pages. Keep at least one page.', true);
        }
    }

    function reverseOrder() {
        currentPages.reverse();
        selectedPages.clear();
        renderPages();
        showToast('Page order reversed');
    }

    function resetOrder() {
        currentPages = [...originalPages];
        selectedPages.clear();
        renderPages();
        showToast('Reset to original order');
    }

    function selectAll() {
        for (let i = 0; i < currentPages.length; i++) {
            selectedPages.add(i);
        }
        renderPages();
        showToast(`Selected ${currentPages.length} pages`);
    }

    function deselectAll() {
        selectedPages.clear();
        renderPages();
    }

    async function saveOrganizedPDF() {
        if (!currentPages.length) {
            showToast('No pages to save', true);
            return;
        }

        savePdfBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressBar.style.width = '0%';
        
        try {
            const { jsPDF } = window.jspdf;
            let pdf = null;
            let isFirstPage = true;
            
            for (let i = 0; i < currentPages.length; i++) {
                const percent = Math.round(((i + 1) / currentPages.length) * 100);
                progressBar.style.width = `${percent}%`;
                progressMsg.textContent = `Rendering page ${i + 1} of ${currentPages.length}...`;
                
                const pageData = currentPages[i];
                const page = await pdfDoc.getPage(pageData.pageNum);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
                
                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                const imgWidth = 190;
                const imgHeight = (viewport.height * imgWidth) / viewport.width;
                
                if (isFirstPage) {
                    pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: imgHeight > imgWidth ? 'portrait' : 'landscape' });
                    isFirstPage = false;
                } else {
                    pdf.addPage();
                }
                
                const x = (210 - imgWidth) / 2;
                const y = (297 - imgHeight) / 2;
                pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
            }
            
            const pdfBlob = pdf.output('blob');
            window.organizedPdfBlob = pdfBlob;
            
            resultMessage.innerHTML = `PDF saved with ${currentPages.length} pages<br>Original: ${originalPages.length} pages`;
            resultSection.classList.add('show');
            progressArea.classList.add('hidden');
            showToast(`PDF saved with ${currentPages.length} pages`);
            
        } catch (err) {
            console.error(err);
            showToast('Failed to save PDF: ' + err.message, true);
            progressArea.classList.add('hidden');
        } finally {
            savePdfBtn.disabled = false;
        }
    }

    function downloadPDF() {
        if (window.organizedPdfBlob) {
            const url = URL.createObjectURL(window.organizedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (currentFile ? currentFile.name.replace('.pdf', '') : 'organized') + '_organized.pdf';
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded successfully!');
        } else {
            showToast('No PDF available. Please save first.', true);
        }
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        showLoading(true, 'Loading PDF...');
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdfDoc = await loadingTask.promise;
        
        originalPages = [];
        for (let i = 1; i <= pdfDoc.numPages; i++) {
            showLoading(true, `Loading page ${i}...`);
            const page = await pdfDoc.getPage(i);
            const thumbnail = await generateThumbnail(page, i);
            originalPages.push({ pageNum: i, page: page, thumbnail: thumbnail, originalIndex: i });
        }
        
        currentPages = [...originalPages];
        selectedPages.clear();
        renderPages();
        
        showLoading(false);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        resultSection.classList.remove('show');
        showToast(`Loaded ${pdfDoc.numPages} page(s) - Drag to reorder, duplicate, or delete`);
    }

    function resetToUpload() {
        pdfDoc = null;
        originalPages = [];
        currentPages = [];
        currentFile = null;
        selectedPages.clear();
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        fileInput.value = '';
        showToast('Ready for new PDF');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) await loadPDF(file);
            else showToast('Please select a PDF file', true);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            const file = e.target.files[0];
            if (file.name.toLowerCase().endsWith('.pdf')) await loadPDF(file);
            else showToast('Please select a PDF file', true);
        }
        fileInput.value = '';
    });

    duplicateSelectedBtn.addEventListener('click', duplicateSelected);
    duplicateAllBtn.addEventListener('click', () => {
        const allIndexes = [...Array(currentPages.length).keys()];
        for (let idx of allIndexes.reverse()) {
            const pageToDuplicate = currentPages[idx];
            const newPage = { ...pageToDuplicate, thumbnail: pageToDuplicate.thumbnail, page: pageToDuplicate.page };
            currentPages.splice(idx + 1, 0, newPage);
        }
        selectedPages.clear();
        renderPages();
        showToast(`Duplicated all ${currentPages.length / 2} pages`);
    });
    deleteSelectedBtn.addEventListener('click', deleteSelected);
    deleteAllBtn.addEventListener('click', () => showToast('Use delete selected to remove specific pages', true));
    reverseOrderBtn.addEventListener('click', reverseOrder);
    resetOrderBtn.addEventListener('click', resetOrder);
    selectAllBtn.addEventListener('click', selectAll);
    deselectAllBtn.addEventListener('click', deselectAll);
    savePdfBtn.addEventListener('click', saveOrganizedPDF);
    downloadBtn.addEventListener('click', downloadPDF);
    organizeAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('📄 PDF Page Organizer ready - Upload to duplicate, reorder, and delete pages');