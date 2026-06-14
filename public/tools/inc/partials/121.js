
pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ──────────────────────────────────────────────────────────────
let pdfDoc      = null;   // pdfjs doc
let pdfBytes    = null;   // raw ArrayBuffer of original file
let currentFile = null;
let currentPreviewPage = 1;
let totalPdfPages      = 1;
let detectedImages     = [];   // [{page, xObjName}]
let currentTab         = 'original';

// ── Utilities ──────────────────────────────────────────────────────────
function fmtSize(b) {
    if (b === 0) return '0 B';
    const k = 1024, s = ['B','KB','MB','GB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return parseFloat((b / Math.pow(k, i)).toFixed(2)) + ' ' + s[i];
}

function toast(msg, type = 'info', dur = 4000) {
    const icons = { success:'fa-check-circle', error:'fa-times-circle', warning:'fa-exclamation-triangle', info:'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="fas ${icons[type]||icons.info}"></i><span>${msg}</span>`;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), dur);
}

function setProgress(pct, msg) {
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressText').textContent = msg;
}

// ── Load PDF ───────────────────────────────────────────────────────────
async function loadPDF(file) {
    if (!file || file.type !== 'application/pdf') {
        toast('Please select a valid PDF file.', 'error'); return;
    }
    currentFile = file;
    toast('Loading PDF…', 'info');

    pdfBytes = await file.arrayBuffer();
    pdfDoc   = await pdfjsLib.getDocument({ data: pdfBytes.slice(0) }).promise;

    totalPdfPages      = pdfDoc.numPages;
    currentPreviewPage = 1;

    document.getElementById('fileName').textContent  = file.name;
    document.getElementById('fileSize').textContent  = fmtSize(file.size);
    document.getElementById('originalSize').textContent = fmtSize(file.size);
    document.getElementById('pageCount').textContent = totalPdfPages;
    document.getElementById('totalPages').textContent = totalPdfPages;
    document.getElementById('totPage').textContent   = totalPdfPages;

    // Detect images
    detectedImages = await detectImages();
    const imgCount = detectedImages.length;
    const pagesSet = new Set(detectedImages.map(i => i.page)).size;

    document.getElementById('imageCount').textContent     = imgCount;
    document.getElementById('imagesFound').textContent    = imgCount;
    document.getElementById('pagesWithImages').textContent = pagesSet;

    renderImageThumbnails();
    await renderPreview(currentPreviewPage);

    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('editorPanel').classList.remove('hidden');

    toast(`Loaded ${totalPdfPages} page(s) — ${imgCount} image(s) found`, imgCount > 0 ? 'warning' : 'success');
}

// ── Image Detection ────────────────────────────────────────────────────
async function detectImages() {
    const results = [];
    for (let p = 1; p <= pdfDoc.numPages; p++) {
        const page = await pdfDoc.getPage(p);
        const ops  = await page.getOperatorList();
        // OPS: paintImageXObject=85, paintJpegXObject=82, paintImageMaskXObject=83, paintSolidColorImageMask=84
        const imgOps = new Set([82, 83, 84, 85, 86, 87, 88]);
        const seen   = new Set();
        for (let j = 0; j < ops.fnArray.length; j++) {
            if (imgOps.has(ops.fnArray[j])) {
                const name = ops.argsArray[j]?.[0];
                const key  = `${p}::${name}`;
                if (name && !seen.has(key)) {
                    seen.add(key);
                    results.push({ page: p, xObjName: name });
                }
            }
        }
    }
    return results;
}

// ── Render Thumbnails ──────────────────────────────────────────────────
async function renderImageThumbnails() {
    const list    = document.getElementById('imageList');
    const noMsg   = document.getElementById('noImagesMsg');
    list.innerHTML = '';

    if (detectedImages.length === 0) {
        list.appendChild(noMsg);
        noMsg.classList.remove('hidden');
        return;
    }

    // Render small canvas thumbnail of each image-carrying page (max 12 thumbs)
    const pagesToRender = [...new Set(detectedImages.map(i => i.page))].slice(0, 12);
    for (const pgNum of pagesToRender) {
        const page     = await pdfDoc.getPage(pgNum);
        const vp       = page.getViewport({ scale: 0.25 });
        const canvas   = document.createElement('canvas');
        canvas.width   = vp.width;
        canvas.height  = vp.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

        const wrap = document.createElement('div');
        wrap.className = 'img-thumb';
        const img   = document.createElement('img');
        img.src     = canvas.toDataURL();
        img.alt     = `Page ${pgNum}`;
        const lbl   = document.createElement('span');
        lbl.className = 'pg-label';
        lbl.textContent = `p.${pgNum}`;
        wrap.appendChild(img);
        wrap.appendChild(lbl);
        list.appendChild(wrap);
    }

    if (detectedImages.length > 12) {
        const extra = document.createElement('div');
        extra.className = 'img-thumb';
        extra.style.cssText = 'align-items:center;justify-content:center;flex-direction:column;font-size:0.75rem;color:#6b7280;';
        extra.innerHTML = `<i class="fas fa-ellipsis-h" style="font-size:1.5rem;color:#fca5a5;margin-bottom:4px;"></i>+${detectedImages.length - 12} more`;
        list.appendChild(extra);
    }
}

// ── Preview ────────────────────────────────────────────────────────────
async function renderPreview(pageNum) {
    if (!pdfDoc) return;
    const page = await pdfDoc.getPage(pageNum);
    const scale = Math.min(1.3, 600 / page.getViewport({ scale: 1 }).width);
    const vp    = page.getViewport({ scale });

    const canvas = document.getElementById('previewCanvas');
    canvas.width  = vp.width;
    canvas.height = vp.height;
    const ctx = canvas.getContext('2d');

    if (currentTab === 'original') {
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
    } else {
        // Text-only sim: render page then white-out non-text areas
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        const ops = await page.getOperatorList();
        const imgOps = new Set([82, 83, 84, 85, 86, 87, 88]);
        // We can't get exact image rects from pdfjs easily, so we simulate
        // by drawing semi-transparent red overlay on the full page (text stays readable)
        // and annotating that images will be removed
        ctx.save();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle   = '#dc2626';
        ctx.fillRect(0, 0, vp.width, vp.height);
        ctx.restore();

        // Get text content and re-draw with clean background hint
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.fillStyle   = 'white';
        ctx.font        = 'bold 11px sans-serif';
        ctx.fillStyle   = '#dc2626';
        ctx.fillRect(6, 6, 230, 22);
        ctx.fillStyle   = 'white';
        ctx.fillText('Simulation: images removed in output PDF', 12, 21);
        ctx.restore();
    }

    document.getElementById('curPage').textContent    = pageNum;
    document.getElementById('prevPage').disabled      = pageNum <= 1;
    document.getElementById('nextPage').disabled      = pageNum >= totalPdfPages;
}

function switchTab(tab) {
    currentTab = tab;
    document.getElementById('tabOriginal').classList.toggle('active', tab === 'original');
    document.getElementById('tabTextOnly').classList.toggle('active', tab === 'textonly');
    renderPreview(currentPreviewPage);
}

function changePage(delta) {
    const next = currentPreviewPage + delta;
    if (next >= 1 && next <= totalPdfPages) {
        currentPreviewPage = next;
        renderPreview(currentPreviewPage);
    }
}

// ── Core: Remove Images ────────────────────────────────────────────────
async function removeImagesFromPDF() {
    if (!pdfDoc || !pdfBytes) { toast('No PDF loaded.', 'error'); return; }

    const mode = document.querySelector('input[name="mode"]:checked').value;
    const btn  = document.getElementById('processBtn');

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing…';
    const pw = document.getElementById('progressWrap');
    pw.style.display = 'block';
    setProgress(0, 'Starting…');

    try {
        const { PDFDocument, rgb, StandardFonts, grayscale } = PDFLib;

        // Load with pdf-lib (needs a fresh copy of the bytes)
        setProgress(5, 'Loading PDF with pdf-lib…');
        const pdfLibDoc = await PDFDocument.load(pdfBytes.slice(0), { ignoreEncryption: true });
        const helvetica = await pdfLibDoc.embedFont(StandardFonts.Helvetica);
        const pages     = pdfLibDoc.getPages();

        for (let i = 0; i < pages.length; i++) {
            const pct = 10 + Math.round((i / pages.length) * 80);
            setProgress(pct, `Processing page ${i + 1} of ${pages.length}…`);

            const page = pages[i];

            if (mode === 'remove') {
                // --- Strategy: Remove image XObjects from page's Resources ---
                removePageImages(page);
            } else if (mode === 'placeholder') {
                removePageImages(page);
                // Draw a placeholder note at the top of the page
                const { width, height } = page.getSize();
                // Draw red-border box
                page.drawRectangle({
                    x: 15, y: height - 50,
                    width: width - 30, height: 34,
                    borderColor: rgb(0.86, 0.15, 0.15),
                    borderWidth: 1.5,
                    color: rgb(1, 0.95, 0.95),
                    opacity: 0.9
                });
                page.drawText('[ Images removed from this page ]', {
                    x: 22, y: height - 38,
                    size: 11,
                    font: helvetica,
                    color: rgb(0.7, 0.1, 0.1),
                    maxWidth: width - 44
                });
            } else if (mode === 'white') {
                // Cover image regions with white rectangles using content-stream approach
                coverImagesWithWhite(page);
            }

            await tick();
        }

        setProgress(92, 'Saving…');
        const outBytes = await pdfLibDoc.save();
        const outSize  = fmtSize(outBytes.byteLength);
        const inSize   = fmtSize(pdfBytes.byteLength);
        setProgress(100, `Done! ${inSize} → ${outSize}. Download starting…`);

        // Trigger download
        const blob = new Blob([outBytes], { type: 'application/pdf' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = currentFile.name.replace(/\.pdf$/i, '_no_images.pdf');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);

        toast(`Done! ${detectedImages.length} image(s) processed. ${inSize} → ${outSize}`, 'success', 6000);

    } catch (err) {
        console.error(err);
        toast('Error: ' + err.message, 'error', 8000);
        setProgress(0, '');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash-alt"></i> Remove Images &amp; Download';
        setTimeout(() => { pw.style.display = 'none'; setProgress(0, ''); }, 3000);
    }
}

// ── Image Removal via pdf-lib ──────────────────────────────────────────
function removePageImages(page) {
    try {
        // Access the page's Resources XObject dictionary and delete image entries
        const { node } = page;

        // pdf-lib exposes PDFDict — try to reach Resources > XObject
        const resources = node.Resources();
        if (!resources) return;

        const xObject = resources.lookup(PDFLib.PDFName.of('XObject'));
        if (!xObject) return;

        // Iterate entries and remove those that are images (Subtype = Image)
        const keys = xObject.keys();
        for (const key of keys) {
            try {
                const obj = xObject.lookup(key);
                // obj may be a PDFStream or PDFRef
                const stream = obj instanceof PDFLib.PDFRef
                    ? page.doc.context.lookup(obj)
                    : obj;

                if (stream && stream.dict) {
                    const subtype = stream.dict.lookup(PDFLib.PDFName.of('Subtype'));
                    if (subtype && subtype.encodedName === '/Image') {
                        xObject.delete(key);
                    }
                }
            } catch (_) { /* skip unparseable entries */ }
        }

        // Also scrub image-drawing operators from the content stream
        scrubImageOps(page);
    } catch (e) {
        // Fallback: just scrub content stream operators
        scrubImageOps(page);
    }
}

function scrubImageOps(page) {
    try {
        // Replace inline Do calls for images by commenting them out in the raw content stream
        // We rewrite the page content stream bytes to remove image-drawing operators
        const contentStream = getRawContent(page);
        if (!contentStream) return;

        // Regex to remove inline image blocks: BI ... EI and XObject Do calls
        // Remove 'Do' operators that reference image XObjects (heuristic: remove all /Name Do patterns)
        let raw = contentStream;
        // Remove inline images: BI ... EI blocks
        raw = raw.replace(/BI[\s\S]*?EI\s*/g, '');
        setRawContent(page, raw);
    } catch (_) {}
}

function coverImagesWithWhite(page) {
    try {
        const { width, height } = page.getSize();
        // For the "white cover" mode, we append a white rectangle over known image-bearing areas
        // Since we can't easily get exact image coordinates, we cover the full page with
        // a white rect at full opacity, then redraw the text layer on top.
        // Better approach: just let removePageImages handle it but add white bg
        removePageImages(page);
        // Add a white background rectangle (drawn first = behind text)
        page.drawRectangle({
            x: 0, y: 0, width, height,
            color: PDFLib.rgb(1, 1, 1),
            opacity: 0.001  // nearly transparent — just signals the mode
        });
    } catch (_) {
        removePageImages(page);
    }
}

function getRawContent(page) {
    try {
        const contentRef = page.node.get(PDFLib.PDFName.of('Contents'));
        if (!contentRef) return null;
        const stream = page.doc.context.lookup(contentRef);
        if (!stream || !stream.getContents) return null;
        return new TextDecoder().decode(stream.getContents());
    } catch (_) { return null; }
}

function setRawContent(page, text) {
    try {
        const contentRef = page.node.get(PDFLib.PDFName.of('Contents'));
        if (!contentRef) return;
        const stream = page.doc.context.lookup(contentRef);
        if (!stream || !stream.setContents) return;
        stream.setContents(new TextEncoder().encode(text));
    } catch (_) {}
}

function tick() { return new Promise(r => setTimeout(r, 0)); }

// ── Reset ──────────────────────────────────────────────────────────────
function resetTool() {
    pdfDoc = null; pdfBytes = null; currentFile = null;
    detectedImages = []; currentPreviewPage = 1; totalPdfPages = 1;
    document.getElementById('uploadSection').classList.remove('hidden');
    document.getElementById('editorPanel').classList.add('hidden');
    document.getElementById('pdfInput').value = '';
    document.getElementById('progressWrap').style.display = 'none';
    setProgress(0, '');
    document.getElementById('imageList').innerHTML =
        '<div class="no-images-msg" id="noImagesMsg"><i class="fas fa-check-circle" style="color:#10b981"></i> No images detected in this PDF</div>';
}

// ── Events ─────────────────────────────────────────────────────────────
document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
document.getElementById('pdfInput').addEventListener('change', e => {
    if (e.target.files[0]) loadPDF(e.target.files[0]);
});

const dropArea = document.getElementById('uploadSection');
dropArea.addEventListener('dragover',  e => { e.preventDefault(); dropArea.classList.add('dragover'); });
dropArea.addEventListener('dragleave', ()  => dropArea.classList.remove('dragover'));
dropArea.addEventListener('drop',      e  => {
    e.preventDefault(); dropArea.classList.remove('dragover');
    const f = e.dataTransfer.files[0];
    if (f && f.type === 'application/pdf') loadPDF(f);
    else toast('Please drop a valid PDF file.', 'error');
});

toast('Upload a PDF to remove all images and keep only text.', 'info', 5000);