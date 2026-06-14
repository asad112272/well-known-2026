
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let bookmarks = [];
    let selectedBookmarkIds = new Set();
    let currentFile = null;
    let generatedTocBlob = null;

    // DOM elements
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const generateBtn = document.getElementById('generateTocBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const processAnotherBtn = document.getElementById('processAnotherBtn');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const bookmarksTree = document.getElementById('bookmarksTree');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const bookmarkCountDisplay = document.getElementById('bookmarkCountDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const progressArea = document.getElementById('progressArea');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const tocTitle = document.getElementById('tocTitle');
    const tocTheme = document.getElementById('tocTheme');
    const includePageNumbers = document.getElementById('includePageNumbers');
    const showIndentation = document.getElementById('showIndentation');
    const tocPreview = document.getElementById('tocPreview');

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

    function updateProgress(percent, message) {
        const circumference = 226.19;
        const offset = circumference - (percent / 100) * circumference;
        if (progressCircleFill) progressCircleFill.style.strokeDashoffset = offset;
        if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
        if (progressMsg) progressMsg.textContent = message;
    }

    function flattenBookmarks(outline, level = 0, parentId = null) {
        const items = [];
        if (!outline) return items;
        for (let i = 0; i < outline.length; i++) {
            const item = outline[i];
            const id = `bm_${Date.now()}_${i}_${Math.random()}`;
            const bookmark = {
                id: id,
                title: item.title || 'Untitled',
                page: item.dest ? (typeof item.dest === 'object' ? item.dest[0]?.pageNum || 1 : 1) : 1,
                level: level,
                children: []
            };
            items.push(bookmark);
            if (item.items && item.items.length) {
                const children = flattenBookmarks(item.items, level + 1, id);
                bookmark.children = children;
                items.push(...children);
            }
        }
        return items;
    }

    async function extractBookmarks(pdfDocument) {
        const outline = await pdfDocument.getOutline();
        if (!outline || outline.length === 0) {
            return [];
        }
        return flattenBookmarks(outline);
    }

    function renderBookmarksTree() {
        if (!bookmarks.length) {
            bookmarksTree.innerHTML = '<div style="padding: 20px; text-align: center; color: #64748b;"><i class="fas fa-info-circle"></i> No bookmarks found in this PDF</div>';
            return;
        }
        
        const grouped = [];
        const rootMap = new Map();
        bookmarks.forEach(bm => {
            if (bm.level === 0) grouped.push(bm);
        });
        
        function renderNode(bm, level = 0) {
            const isSelected = selectedBookmarkIds.has(bm.id);
            const div = document.createElement('div');
            div.className = `bookmark-item bookmark-level-${level}`;
            div.style.marginLeft = `${level * 20}px`;
            div.innerHTML = `
                <input type="checkbox" class="checkbox-custom" data-id="${bm.id}" ${isSelected ? 'checked' : ''}>
                <span class="bookmark-title"><i class="fas fa-bookmark" style="color: #0e7c8c; font-size: 0.7rem;"></i> ${escapeHtml(bm.title)}</span>
                <span class="bookmark-page">p. ${bm.page}</span>
            `;
            div.querySelector('input').addEventListener('change', (e) => {
                if (e.target.checked) {
                    selectedBookmarkIds.add(bm.id);
                } else {
                    selectedBookmarkIds.delete(bm.id);
                }
                updatePreview();
            });
            bookmarksTree.appendChild(div);
            
            if (bm.children && bm.children.length) {
                bm.children.forEach(child => renderNode(child, level + 1));
            }
        }
        
        bookmarksTree.innerHTML = '';
        grouped.forEach(root => renderNode(root, 0));
        updatePreview();
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function updatePreview() {
        const selected = bookmarks.filter(b => selectedBookmarkIds.has(b.id));
        if (selected.length === 0) {
            tocPreview.innerHTML = '<i class="fas fa-eye"></i> Select bookmarks to preview TOC';
            return;
        }
        
        const showPages = includePageNumbers.value === 'yes';
        const useIndent = showIndentation.value === 'yes';
        const theme = tocTheme.value;
        
        let previewHtml = '<div style="font-family: monospace;">';
        selected.forEach(bm => {
            const indent = useIndent ? '&nbsp;&nbsp;'.repeat(bm.level) : '';
            const pageInfo = showPages ? ` .......... ${bm.page}` : '';
            previewHtml += `<div style="font-size: 0.7rem; color: ${theme === 'elegant' ? '#b8860b' : '#0e7c8c'};">${indent}• ${escapeHtml(bm.title)}${pageInfo}</div>`;
        });
        previewHtml += '</div>';
        tocPreview.innerHTML = previewHtml;
    }

    async function generateTocPdf() {
        const selected = bookmarks.filter(b => selectedBookmarkIds.has(b.id));
        if (selected.length === 0) {
            showToast('Please select at least one bookmark to generate TOC', true);
            return;
        }
        
        generateBtn.disabled = true;
        progressArea.classList.add('show');
        updateProgress(0, 'Building Table of Contents...');
        
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ unit: 'mm', format: 'a4' });
            const pageWidth = 210;
            const pageHeight = 297;
            const margin = 20;
            let y = margin;
            
            const title = tocTitle.value || 'Table of Contents';
            const theme = tocTheme.value;
            const showPages = includePageNumbers.value === 'yes';
            const useIndent = showIndentation.value === 'yes';
            
            let titleColor, textColor, lineColor;
            if (theme === 'classic') { titleColor = [44, 62, 80]; textColor = [52, 73, 94]; lineColor = [149, 165, 166]; }
            else if (theme === 'modern') { titleColor = [14, 124, 140]; textColor = [34, 34, 34]; lineColor = [129, 199, 132]; }
            else if (theme === 'elegant') { titleColor = [184, 134, 11]; textColor = [85, 107, 47]; lineColor = [218, 165, 32]; }
            else { titleColor = [0, 0, 0]; textColor = [80, 80, 80]; lineColor = [200, 200, 200]; }
            
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(22);
            doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
            doc.text(title, pageWidth / 2, y, { align: 'center' });
            y += 15;
            
            doc.setDrawColor(lineColor[0], lineColor[1], lineColor[2]);
            doc.line(margin, y, pageWidth - margin, y);
            y += 10;
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.setTextColor(textColor[0], textColor[1], textColor[2]);
            
            for (let i = 0; i < selected.length; i++) {
                const bm = selected[i];
                const indent = useIndent ? bm.level * 5 : 0;
                const xPos = margin + indent;
                let titleText = bm.title;
                if (showPages) {
                    const pageNumText = `${bm.page}`;
                    const titleWidth = doc.getTextWidth(titleText);
                    const pageWidthNeeded = doc.getTextWidth(pageNumText);
                    const dotsWidth = pageWidth - margin * 2 - indent - titleWidth - pageWidthNeeded - 5;
                    if (dotsWidth > 0) {
                        const dots = '.'.repeat(Math.min(Math.floor(dotsWidth / 1.5), 50));
                        titleText = titleText + ' ' + dots + ' ' + pageNumText;
                    } else {
                        titleText = titleText + ' ... ' + pageNumText;
                    }
                }
                
                doc.text(titleText, xPos, y);
                y += 7;
                
                if (y > pageHeight - margin) {
                    doc.addPage();
                    y = margin;
                }
            }
            
            generatedTocBlob = doc.output('blob');
            updateProgress(100, 'Complete!');
            setTimeout(() => {
                progressArea.classList.remove('show');
                resultSection.classList.add('show');
                resultMessage.innerHTML = `Generated TOC with ${selected.length} entries. Theme: ${theme}`;
                showToast(`TOC PDF created with ${selected.length} bookmarks`);
            }, 500);
            
        } catch (err) {
            console.error(err);
            showToast('Generation failed: ' + err.message, true);
            progressArea.classList.remove('show');
        } finally {
            generateBtn.disabled = false;
        }
    }

    async function loadPDF(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        showLoading(true, 'Loading PDF & extracting bookmarks...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            pageCountDisplay.textContent = pdfDoc.numPages;
            
            const extracted = await extractBookmarks(pdfDoc);
            bookmarks = extracted;
            selectedBookmarkIds.clear();
            bookmarks.forEach(b => selectedBookmarkIds.add(b.id));
            bookmarkCountDisplay.textContent = bookmarks.length;
            
            renderBookmarksTree();
            showLoading(false);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast(`✅ Extracted ${bookmarks.length} bookmarks from PDF`);
        } catch (err) {
            showLoading(false);
            showToast('Failed to load PDF or extract bookmarks', true);
            console.error(err);
        }
    }

    function downloadTOC() {
        if (generatedTocBlob) {
            const url = URL.createObjectURL(generatedTocBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFile.name.replace('.pdf', '')}_TOC.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('TOC PDF downloaded!');
        } else {
            showToast('No TOC generated yet', true);
        }
    }

    function resetToUpload() {
        pdfDoc = null;
        bookmarks = [];
        selectedBookmarkIds.clear();
        currentFile = null;
        generatedTocBlob = null;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.remove('show');
        fileInput.value = '';
        showToast('Ready for new PDF file');
    }

    selectAllBtn.addEventListener('click', () => {
        bookmarks.forEach(b => selectedBookmarkIds.add(b.id));
        renderBookmarksTree();
        updatePreview();
        showToast('All bookmarks selected');
    });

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

    generateBtn.addEventListener('click', generateTocPdf);
    downloadBtn.addEventListener('click', downloadTOC);
    processAnotherBtn.addEventListener('click', resetToUpload);
    
    tocTitle.addEventListener('input', () => updatePreview());
    includePageNumbers.addEventListener('change', () => updatePreview());
    showIndentation.addEventListener('change', () => updatePreview());
    tocTheme.addEventListener('change', () => updatePreview());
    
    showToast('TOC Generator ready - Upload a PDF with bookmarks');