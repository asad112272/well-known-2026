'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null;
let pagesData = [];
let convertedFB2Blob = null;
let currentFile = null;
let sortableInst = null;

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
const textExtractMode = document.getElementById('textExtractMode');
const chapterMode = document.getElementById('chapterMode');
const bookTitle = document.getElementById('bookTitle');
const authorName = document.getElementById('authorName');
const genre = document.getElementById('genre');
const language = document.getElementById('language');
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

function showLoading(show, text = 'Processing...') {
    loadingText.textContent = text;
    loadingOverlay.classList.toggle('show', show);
}

function updateProgress(percent) {
    const circumference = 163.36;
    const offset = circumference - (percent / 100) * circumference;
    if (progressCircleFill) progressCircleFill.style.strokeDashoffset = offset;
    if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
}

function escapeXml(text) {
    if (!text) return '';
    return text.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;')
               .replace(/>/g, '&gt;')
               .replace(/"/g, '&quot;')
               .replace(/'/g, '&apos;');
}

async function extractPageText(page, mode = 'full') {
    const textContent = await page.getTextContent();
    if (mode === 'none') return '';
    
    let text = '';
    let lastY = null;
    
    for (const item of textContent.items) {
        if (lastY !== null && mode === 'full') {
            const dy = Math.abs(item.transform[5] - lastY);
            if (dy > 10) text += '\n\n';
            else if (dy > 4) text += '\n';
            else text += ' ';
        }
        text += item.str;
        lastY = item.transform[5];
    }
    return text.trim();
}

async function loadPDF(file) {
    currentFile = file;
    fileNameDisplay.textContent = file.name;
    showLoading(true, 'Opening PDF...');
    
    const arrayBuffer = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    pagesData = [];
    pageGrid.innerHTML = '';
    
    for (let i = 1; i <= pdfDoc.numPages; i++) {
        showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 0.3 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const url = canvas.toDataURL('image/jpeg', 0.6);
        
        pagesData.push({ pageNum: i, url, page });
        
        const card = document.createElement('div');
        card.className = 'file-card';
        card.setAttribute('data-page', i);
        card.innerHTML = `
            <div class="preview-area">
                <img src="${url}" class="preview-img" alt="Page ${i}">
                <button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button>
            </div>
            <div class="page-number">Page ${i}</div>`;
        pageGrid.appendChild(card);
        card.querySelector('.delete-btn').onclick = (e) => {
            e.stopPropagation();
            pagesData = pagesData.filter(p => p.pageNum !== i);
            renderPageGrid();
        };
    }
    
    pageCountDisplay.textContent = pdfDoc.numPages;
    attachSortable();
    showLoading(false);
    showToast(`Loaded ${pdfDoc.numPages} page(s)`);
}

function renderPageGrid() {
    pageGrid.innerHTML = '';
    pagesData.forEach(p => {
        const card = document.createElement('div');
        card.className = 'file-card';
        card.setAttribute('data-page', p.pageNum);
        card.innerHTML = `
            <div class="preview-area">
                <img src="${p.url}" class="preview-img" alt="Page ${p.pageNum}">
                <button class="delete-btn" data-page="${p.pageNum}"><i class="fas fa-trash-alt"></i></button>
            </div>
            <div class="page-number">Page ${p.pageNum}</div>`;
        pageGrid.appendChild(card);
        card.querySelector('.delete-btn').onclick = () => {
            pagesData = pagesData.filter(pg => pg.pageNum !== p.pageNum);
            renderPageGrid();
        };
    });
    attachSortable();
}

function attachSortable() {
    if (sortableInst) sortableInst.destroy();
    sortableInst = new Sortable(pageGrid, {
        animation: 200,
        onEnd: () => {
            const newOrder = [];
            pageGrid.querySelectorAll('.file-card').forEach(card => {
                const pn = parseInt(card.dataset.page);
                const p = pagesData.find(x => x.pageNum === pn);
                if (p) newOrder.push(p);
            });
            if (newOrder.length === pagesData.length) pagesData = newOrder;
        }
    });
}

function generateFB2(pages, filename, title, author, genreName, lang, chapterModeType, textMode) {
    const bookTitleClean = title || filename.replace(/\.pdf$/i, '');
    const authorClean = author || 'Unknown Author';
    const genreClean = genreName || 'fiction';
    const now = new Date().toISOString();
    
    // Build sections/chapters
    let bodyContent = '';
    
    if (chapterModeType === 'single') {
        // Single chapter with all text
        bodyContent += '<section id="main">\n<title>Main Content</title>\n';
        for (const pg of pages) {
            if (pg.text) {
                const paragraphs = pg.text.split(/\n+/);
                for (const para of paragraphs) {
                    if (para.trim()) {
                        bodyContent += `<p>${escapeXml(para.trim())}</p>\n`;
                    }
                }
            }
        }
        bodyContent += '</section>\n';
    } else if (chapterModeType === 'per_page') {
        // One chapter per page
        for (const pg of pages) {
            bodyContent += `<section id="page_${pg.pageNum}">\n<title>Page ${pg.pageNum}</title>\n`;
            if (pg.text) {
                const paragraphs = pg.text.split(/\n+/);
                for (const para of paragraphs) {
                    if (para.trim()) {
                        bodyContent += `<p>${escapeXml(para.trim())}</p>\n`;
                    }
                }
            }
            bodyContent += '</section>\n';
        }
    } else {
        // Auto-detect chapters based on heading patterns
        let currentChapter = 1;
        bodyContent += `<section id="chapter_1">\n<title>Chapter 1</title>\n`;
        
        for (const pg of pages) {
            if (pg.text) {
                const lines = pg.text.split(/\n+/);
                for (const line of lines) {
                    // Detect potential chapter headings (all caps, short, contains "CHAPTER", etc.)
                    if (line.trim().toUpperCase().includes('CHAPTER') || 
                        (line.trim().length < 60 && line.trim() === line.trim().toUpperCase() && line.trim().length > 3)) {
                        bodyContent += `</section>\n`;
                        currentChapter++;
                        bodyContent += `<section id="chapter_${currentChapter}">\n<title>${escapeXml(line.trim())}</title>\n`;
                    } else if (line.trim()) {
                        bodyContent += `<p>${escapeXml(line.trim())}</p>\n`;
                    }
                }
            }
        }
        bodyContent += '</section>\n';
    }
    
    // Build complete FB2 document
    const fb2 = `<?xml version="1.0" encoding="UTF-8"?>
<FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0">
  <description>
    <title-info>
      <genre>${escapeXml(genreClean)}</genre>
      <author>
        <first-name>${escapeXml(authorClean.split(' ')[0] || '')}</first-name>
        <last-name>${escapeXml(authorClean.split(' ').slice(1).join(' ') || authorClean)}</last-name>
      </author>
      <book-title>${escapeXml(bookTitleClean)}</book-title>
      <annotation>
        <p>Converted from PDF using PDF to FB2 Converter. Original file: ${escapeXml(filename)}</p>
      </annotation>
      <date>${now.substring(0, 10)}</date>
      <lang>${escapeXml(lang)}</lang>
    </title-info>
    <document-info>
      <author>
        <first-name>PDF to FB2</first-name>
        <last-name>Converter</last-name>
      </author>
      <program-used>PDF to FB2 Web Converter</program-used>
      <date>${now}</date>
      <id>${Math.random().toString(36).substring(2, 15)}</id>
      <version>1.0</version>
    </document-info>
  </description>
  <body>
    ${bodyContent}
  </body>
  <binary>
    <!-- Images would be embedded here if enabled -->
  </binary>
</FictionBook>`;
    
    return fb2;
}

convertBtn.addEventListener('click', async () => {
    if (!pagesData.length) { showToast('No pages to convert', true); return; }
    
    convertBtn.disabled = true;
    progressArea.classList.remove('hidden');
    updateProgress(0);
    progressMsg.textContent = 'Extracting text from PDF...';
    
    const textMode = textExtractMode.value;
    const chapterModeType = chapterMode.value;
    const title = bookTitle.value;
    const author = authorName.value;
    const genreName = genre.value;
    const lang = language.value;
    
    try {
        const arrayBuffer = await currentFile.arrayBuffer();
        const hiResDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        const processedPages = [];
        for (let i = 0; i < pagesData.length; i++) {
            const pct = Math.round(((i + 1) / pagesData.length) * 80);
            updateProgress(pct);
            progressMsg.textContent = `Processing page ${i + 1} of ${pagesData.length}...`;
            
            const page = await hiResDoc.getPage(pagesData[i].pageNum);
            const text = textMode !== 'none' ? await extractPageText(page, textMode) : '';
            
            processedPages.push({ pageNum: pagesData[i].pageNum, text });
        }
        
        updateProgress(90);
        progressMsg.textContent = 'Building FB2 document...';
        
        const fb2Content = generateFB2(processedPages, currentFile.name, title, author, genreName, lang, chapterModeType, textMode);
        
        updateProgress(100);
        progressMsg.textContent = 'Complete!';
        
        convertedFB2Blob = new Blob([fb2Content], { type: 'application/xml' });
        
        // Display result
        convertedGrid.innerHTML = '';
        const card = document.createElement('div');
        card.className = 'converted-card';
        const totalChars = processedPages.reduce((sum, p) => sum + (p.text?.length || 0), 0);
        card.innerHTML = `
            <div class="thumb-overlay">
                <div style="height:140px;display:flex;align-items:center;justify-content:center;background:#fefce8">
                    <i class="fas fa-book" style="font-size:64px;color:#b45309"></i>
                </div>
                <div class="thumb-overlay-label">FB2 eBook — ${processedPages.length} pages, ${Math.round(totalChars/1000)}k characters</div>
            </div>
            <div class="fb2-file-display">
                <div class="fb2-icon-large">
                    <span>FB2</span>
                </div>
                <div style="font-size:0.7rem;color:#b45309;font-weight:600">${(title || currentFile.name.replace('.pdf', '')).substring(0, 40)}.fb2</div>
                <div class="genre-badge"><i class="fas fa-tag"></i> ${genreName || 'fiction'}</div>
                <div class="genre-badge"><i class="fas fa-user"></i> ${author || 'Unknown Author'}</div>
            </div>
            <div style="text-align:center;padding-bottom:16px">
                <button class="download-icon" id="downloadFB2Btn">
                    <i class="fas fa-download"></i> Download FB2 eBook
                </button>
            </div>`;
        convertedGrid.appendChild(card);
        
        document.getElementById('downloadFB2Btn').addEventListener('click', () => {
            const url = URL.createObjectURL(convertedFB2Blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${(title || currentFile.name.replace('.pdf', '')).replace(/[^a-z0-9]/gi, '_')}.fb2`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            showToast('FB2 eBook downloaded');
        });
        
        convertedSection.classList.remove('hidden');
        document.querySelector('.editor-layout').classList.add('hidden');
        showToast(`✅ Successfully converted to FB2 eBook (${Math.round(totalChars/1000)}k characters)`);
        
    } catch (err) {
        console.error(err);
        showToast('Conversion failed: ' + err.message, true);
    } finally {
        convertBtn.disabled = false;
        setTimeout(() => progressArea.classList.add('hidden'), 1500);
    }
});

downloadAllBtn.addEventListener('click', () => {
    if (!convertedFB2Blob) { showToast('No FB2 file to download', true); return; }
    const url = URL.createObjectURL(convertedFB2Blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(bookTitle.value || currentFile?.name?.replace('.pdf', '') || 'converted').replace(/[^a-z0-9]/gi, '_')}.fb2`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast('FB2 eBook downloaded');
});

convertAnotherBtn.addEventListener('click', () => {
    pdfDoc = null;
    pagesData = [];
    convertedFB2Blob = null;
    currentFile = null;
    uploadAreaWrapper.classList.remove('hidden');
    editorPanel.classList.add('hidden');
    convertedSection.classList.add('hidden');
    pageGrid.innerHTML = '';
    convertedGrid.innerHTML = '';
    document.querySelector('.editor-layout').classList.remove('hidden');
    if (sortableInst) { sortableInst.destroy(); sortableInst = null; }
    showToast('Ready for a new PDF file');
});

selectFilesBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.pdf')) {
        await loadPDF(file);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        document.querySelector('.editor-layout').classList.remove('hidden');
    } else if (file) {
        showToast('Please select a PDF file', true);
    }
    fileInput.value = '';
});

dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith('.pdf')) {
        await loadPDF(file);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
        document.querySelector('.editor-layout').classList.remove('hidden');
    } else {
        showToast('Please drop a PDF file', true);
    }
});

showToast('PDF to FB2 eBook Converter ready');