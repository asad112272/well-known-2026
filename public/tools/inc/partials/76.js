pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let currentFile = null;
let pdfDoc      = null;
let analysisData= null;

// ── DOM refs ──────────────────────────────────────────────────────────────────
const uploadAreaWrapper  = document.getElementById('uploadAreaWrapper');
const dropZone           = document.getElementById('dropZone');
const fileInput          = document.getElementById('fileInput');
const selectFilesBtn     = document.getElementById('selectFilesBtn');
const analysisContainer  = document.getElementById('analysisContainer');
const progressArea       = document.getElementById('progressArea');
const progressPercent    = document.getElementById('progressPercent');
const progressCircleFill = document.querySelector('.progress-circle .fill');
const progressMsg        = document.getElementById('progressMsg');
const statsGrid          = document.getElementById('statsGrid');
const metadataGrid       = document.getElementById('metadataGrid');
const pageList           = document.getElementById('pageList');
const exportJsonBtn      = document.getElementById('exportJsonBtn');
const resetBtn           = document.getElementById('resetBtn');
const loadingOverlay     = document.getElementById('loadingOverlay');
const loadingText        = document.getElementById('loadingText');

// ── Utilities ─────────────────────────────────────────────────────────────────
function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function showLoading(show, text = 'Loading...') {
    loadingText.textContent = text;
    loadingOverlay.classList.toggle('show', show);
}

function updateProgress(percent, message) {
    const offset = 163.36 - (percent / 100) * 163.36;
    if (progressCircleFill) progressCircleFill.style.strokeDashoffset = offset;
    if (progressPercent)    progressPercent.textContent = `${Math.round(percent)}%`;
    if (message)            progressMsg.textContent = message;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ── PDF Date Parser ────────────────────────────────────────────────────────────
/**
 * PDF dates are stored as: D:YYYYMMDDHHmmSSOHH'mm'
 *   D:         — literal prefix (optional)
 *   YYYY       — 4-digit year
 *   MM         — month (01-12)
 *   DD         — day (01-31)
 *   HH         — hour (00-23)
 *   mm         — minutes (00-59)
 *   SS         — seconds (00-59)
 *   O          — timezone offset sign (+, -, or Z)
 *   HH'mm'     — timezone hours and minutes (with apostrophes)
 *
 * Examples:
 *   D:20231015143022+05'30'
 *   D:20210501120000Z
 *   D:20200101000000
 */
function parsePdfDate(raw) {
    if (!raw) return null;

    let s = String(raw).trim();

    // Some libraries return already-parsed JS Date objects or ISO strings
    if (s.includes('T') && s.includes('-') && s.length <= 30) {
        // Looks like an ISO string — try parsing directly
        const d = new Date(s);
        if (!isNaN(d.getTime())) return d;
    }

    // Strip the leading "D:" prefix
    if (s.startsWith('D:') || s.startsWith('d:')) {
        s = s.slice(2);
    }

    // Must have at least a 4-digit year
    if (s.length < 4 || !/^\d{4}/.test(s)) return null;

    // Extract numeric date/time components
    const year   = s.slice(0, 4);
    const month  = s.length >= 6  ? s.slice(4, 6)   : '01';
    const day    = s.length >= 8  ? s.slice(6, 8)   : '01';
    const hour   = s.length >= 10 ? s.slice(8, 10)  : '00';
    const minute = s.length >= 12 ? s.slice(10, 12) : '00';
    const second = s.length >= 14 ? s.slice(12, 14) : '00';

    // Parse timezone from remainder after position 14
    let tzStr = '';
    if (s.length > 14) {
        const tzRaw = s.slice(14).trim();
        if (tzRaw === 'Z' || tzRaw === 'z') {
            tzStr = 'Z';
        } else if (tzRaw.length >= 1 && (tzRaw[0] === '+' || tzRaw[0] === '-')) {
            // Strip apostrophes: "+05'30'" → "+05:30"
            const sign    = tzRaw[0];
            const cleaned = tzRaw.slice(1).replace(/'/g, '').replace(':', '');
            const tzH     = cleaned.slice(0, 2).padStart(2, '0');
            const tzM     = cleaned.length >= 4 ? cleaned.slice(2, 4).padStart(2, '0') : '00';
            tzStr = `${sign}${tzH}:${tzM}`;
        }
    }

    // Build an ISO 8601 string and parse it
    const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}${tzStr}`;
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d;
}

function formatPdfDate(raw) {
    const d = parsePdfDate(raw);
    if (!d) return null;

    // Return a nicely formatted local date+time string
    return d.toLocaleString(undefined, {
        year:   'numeric',
        month:  'long',
        day:    'numeric',
        hour:   '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short'
    });
}

function renderDateValue(raw) {
    const formatted = formatPdfDate(raw);
    if (formatted) {
        return `<span class="date-pill"><i class="fas fa-calendar-alt"></i>${escapeHtml(formatted)}</span>`;
    }
    // Show the raw value if it exists but couldn't be parsed, else N/A
    if (raw && String(raw).trim()) {
        return `<span class="date-pill"><i class="fas fa-calendar-alt"></i>${escapeHtml(String(raw).trim())}</span>`;
    }
    return `<span class="date-unavailable">Not available</span>`;
}

// ── Main analysis ─────────────────────────────────────────────────────────────
async function analyzePDF(file) {
    currentFile = file;
    showLoading(true, 'Loading PDF file...');

    const arrayBuffer = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const totalPages = pdfDoc.numPages;
    let totalChars = 0, totalWords = 0;
    let pageDetails = [];
    let allFonts    = new Set();
    let uniqueWords = new Set();

    // ── Metadata ──────────────────────────────────────────────────────────────
    let metadata = {};
    try {
        const meta = await pdfDoc.getMetadata();
        const info = meta.info || {};

        // Store raw date strings so we can parse them ourselves
        metadata = {
            title:            info.Title            || '',
            author:           info.Author           || '',
            subject:          info.Subject          || '',
            keywords:         info.Keywords         || '',
            creator:          info.Creator          || '',
            producer:         info.Producer         || '',
            creationDateRaw:  info.CreationDate     || info.creationDate || '',
            modDateRaw:       info.ModDate          || info.modDate      || '',
        };
    } catch(e) {
        metadata = { error: 'Could not extract metadata' };
    }

    updateProgress(5, 'Analyzing document structure...');

    // ── Per-page analysis ─────────────────────────────────────────────────────
    for (let i = 1; i <= totalPages; i++) {
        updateProgress(5 + (i / totalPages) * 85, `Analyzing page ${i} of ${totalPages}...`);

        const page        = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const text        = textContent.items.map(item => item.str).join(' ');
        const cleanText   = text.replace(/\s+/g, ' ').trim();
        const charCount   = cleanText.length;
        const wordCount   = cleanText.split(/\s+/).filter(w => w.length > 0).length;

        totalChars += charCount;
        totalWords += wordCount;

        cleanText.toLowerCase().split(/\s+/).filter(w => w.length > 0).forEach(w => uniqueWords.add(w));

        textContent.items.forEach(item => { if (item.fontName) allFonts.add(item.fontName); });

        const viewport = page.getViewport({ scale: 1 });
        pageDetails.push({
            pageNum:     i,
            charCount,
            wordCount,
            width:       Math.round(viewport.width),
            height:      Math.round(viewport.height),
            textPreview: cleanText.substring(0, 200) + (cleanText.length > 200 ? '...' : '')
        });
    }

    updateProgress(95, 'Finalizing analysis...');

    analysisData = {
        filename:          file.name,
        fileSize:          file.size,
        fileSizeFormatted: formatFileSize(file.size),
        totalPages,
        totalChars,
        totalWords,
        uniqueWords:       uniqueWords.size,
        fonts:             Array.from(allFonts),
        metadata,
        pages:             pageDetails
    };

    updateProgress(100, 'Analysis complete!');

    setTimeout(() => {
        progressArea.classList.add('hidden');
        displayAnalysisResults();
        analysisContainer.classList.add('show');
        uploadAreaWrapper.classList.add('hidden');
        showLoading(false);
        showToast(`Analysis complete! ${totalPages} pages · ${totalWords.toLocaleString()} words`);
    }, 500);
}

// ── Render results ────────────────────────────────────────────────────────────
function displayAnalysisResults() {
    if (!analysisData) return;

    // Stats grid
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${analysisData.totalPages}</div>
            <div class="stat-label">Total Pages</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${analysisData.totalWords.toLocaleString()}</div>
            <div class="stat-label">Total Words</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${analysisData.totalChars.toLocaleString()}</div>
            <div class="stat-label">Total Characters</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${analysisData.uniqueWords.toLocaleString()}</div>
            <div class="stat-label">Unique Words</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${analysisData.fonts.length}</div>
            <div class="stat-label">Fonts Used</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${analysisData.fileSizeFormatted}</div>
            <div class="stat-label">File Size</div>
        </div>`;

    const m = analysisData.metadata;

    // Metadata grid — dates get their own rich rendering
    metadataGrid.innerHTML = `
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-heading"></i> Title</div>
            <div class="info-item-value">${escapeHtml(m.title) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-user"></i> Author</div>
            <div class="info-item-value">${escapeHtml(m.author) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-tag"></i> Subject</div>
            <div class="info-item-value">${escapeHtml(m.subject) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-key"></i> Keywords</div>
            <div class="info-item-value">${escapeHtml(m.keywords) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-code"></i> Creator Application</div>
            <div class="info-item-value">${escapeHtml(m.creator) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-print"></i> PDF Producer</div>
            <div class="info-item-value">${escapeHtml(m.producer) || '<span class="date-unavailable">Not available</span>'}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-calendar-plus"></i> Date Created</div>
            <div class="info-item-value">${renderDateValue(m.creationDateRaw)}</div>
        </div>
        <div class="info-item">
            <div class="info-item-label"><i class="fas fa-calendar-check"></i> Date Modified</div>
            <div class="info-item-value">${renderDateValue(m.modDateRaw)}</div>
        </div>`;

    // Fonts row
    if (analysisData.fonts.length > 0) {
        const fontsItem = document.createElement('div');
        fontsItem.className = 'info-item';
        fontsItem.innerHTML = `
            <div class="info-item-label"><i class="fas fa-font"></i> Fonts Used</div>
            <div class="info-item-value" style="font-size:0.75rem;line-height:1.6">
                ${analysisData.fonts.slice(0, 12).map(f => escapeHtml(f)).join(', ')}
                ${analysisData.fonts.length > 12 ? `<span style="color:#9ca3af"> + ${analysisData.fonts.length - 12} more</span>` : ''}
            </div>`;
        metadataGrid.appendChild(fontsItem);
    }

    // Pages list
    pageList.innerHTML = '';
    analysisData.pages.forEach(page => {
        const div = document.createElement('div');
        div.className = 'page-item';
        div.innerHTML = `
            <div class="page-header">
                <span class="page-number"><i class="fas fa-file"></i> Page ${page.pageNum}</span>
                <span class="page-stats">${page.wordCount} words · ${page.charCount} chars · ${page.width}×${page.height} pt</span>
            </div>
            <div class="page-preview">${escapeHtml(page.textPreview)}</div>`;
        pageList.appendChild(div);
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

// ── Export JSON ───────────────────────────────────────────────────────────────
function exportAsJSON() {
    if (!analysisData) { showToast('No analysis data to export', true); return; }

    // Add human-readable dates to export
    const exportData = {
        ...analysisData,
        metadata: {
            ...analysisData.metadata,
            creationDate: formatPdfDate(analysisData.metadata.creationDateRaw) || 'Not available',
            modificationDate: formatPdfDate(analysisData.metadata.modDateRaw) || 'Not available',
        }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `${analysisData.filename.replace('.pdf', '')}_analysis.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON report exported successfully');
}

function resetApp() {
    pdfDoc = null; currentFile = null; analysisData = null;
    uploadAreaWrapper.classList.remove('hidden');
    analysisContainer.classList.remove('show');
    progressArea.classList.add('hidden');
    fileInput.value = '';
    showToast('Ready for new PDF file');
}

// ── Drop zone / file input ────────────────────────────────────────────────────
dropZone.addEventListener('dragover',  e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', ()  => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
    progressArea.classList.remove('hidden');
    await analyzePDF(file);
});

selectFilesBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
    progressArea.classList.remove('hidden');
    await analyzePDF(file);
    fileInput.value = '';
});

exportJsonBtn.addEventListener('click', exportAsJSON);
resetBtn.addEventListener('click', resetApp);

showToast('PDF Analyzer ready — upload a PDF for detailed analysis');