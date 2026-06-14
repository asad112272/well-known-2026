'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

/* ── State ── */
let pdfDoc         = null;
let pagesData      = [];          // [{pageNum, url, page}]
let convertedFiles = [];          // [{pageNum, filename, content, imageUrl}]
let currentFile    = null;
let sortableInst   = null;

/* ── DOM refs ── */
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const selectFilesBtn    = document.getElementById('selectFilesBtn');
const pageGrid          = document.getElementById('pageGrid');
const convertedGrid     = document.getElementById('convertedGrid');
const convertBtn        = document.getElementById('convertBtn');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const convertAnotherBtn = document.getElementById('convertAnotherBtn');
const downloadAllBtn    = document.getElementById('downloadAllBtn');
const convertedSection  = document.getElementById('convertedSection');
const fileNameDisplay   = document.getElementById('fileNameDisplay');
const pageCountDisplay  = document.getElementById('pageCountDisplay');
const qualitySelect     = document.getElementById('qualitySelect');
const scaleSelect       = document.getElementById('scaleSelect');
const textExtractMode   = document.getElementById('textExtractMode');
const outputMode        = document.getElementById('outputMode');
const docTitle          = document.getElementById('docTitle');
const docAuthor         = document.getElementById('docAuthor');
const progressPercent   = document.getElementById('progressPercent');
const progressCircleFill= document.querySelector('.progress-circle .fill');
const loadingOverlay    = document.getElementById('loadingOverlay');
const loadingText       = document.getElementById('loadingText');

/* ════════════════════════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════════════════════════ */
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
    if (progressPercent)    progressPercent.textContent = `${Math.round(percent)}%`;
}

function escXml(text) {
    if (!text) return '';
    return text
        .replace(/&/g,  '&amp;')
        .replace(/</g,  '&lt;')
        .replace(/>/g,  '&gt;')
        .replace(/"/g,  '&quot;')
        .replace(/'/g,  '&apos;');
}

/* ════════════════════════════════════════════════════════════════════
   PDF LOADING & RENDERING
════════════════════════════════════════════════════════════════════ */
async function renderPageToImage(page, scale, quality) {
    const viewport = page.getViewport({ scale });
    const canvas   = document.createElement('canvas');
    canvas.width   = viewport.width;
    canvas.height  = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    return {
        url:    canvas.toDataURL('image/jpeg', quality),
        width:  viewport.width,
        height: viewport.height
    };
}

async function extractPageText(page, mode = 'full') {
    const textContent = await page.getTextContent();
    if (mode === 'none') return '';

    let text = '';
    let lastY = null;

    for (const item of textContent.items) {
        if (lastY !== null) {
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
    showLoading(true, 'Opening PDF…');

    const arrayBuffer = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    pagesData = [];
    pageGrid.innerHTML = '';

    for (let i = 1; i <= pdfDoc.numPages; i++) {
        showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}…`);
        const page     = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas   = document.createElement('canvas');
        canvas.width   = viewport.width;
        canvas.height  = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const url = canvas.toDataURL('image/jpeg', 0.7);

        pagesData.push({ pageNum: i, url, page });
        appendPageCard(i, url);
    }

    pageCountDisplay.textContent = pdfDoc.numPages;
    attachSortable();
    showLoading(false);
    showToast(`Loaded ${pdfDoc.numPages} page${pdfDoc.numPages !== 1 ? 's' : ''}`);
}

function appendPageCard(pageNum, url) {
    const card = document.createElement('div');
    card.className = 'file-card';
    card.setAttribute('data-page', pageNum);
    card.innerHTML = `
        <div class="preview-area">
            <img src="${url}" class="preview-img" alt="Page ${pageNum}">
            <button class="delete-btn" data-page="${pageNum}">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
        <div class="page-number">Page ${pageNum}</div>`;
    pageGrid.appendChild(card);
    card.querySelector('.delete-btn').onclick = (e) => {
        e.stopPropagation();
        pagesData = pagesData.filter(p => p.pageNum !== pageNum);
        renderPageGrid();
    };
}

function renderPageGrid() {
    pageGrid.innerHTML = '';
    pagesData.forEach(p => appendPageCard(p.pageNum, p.url));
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
                const p  = pagesData.find(x => x.pageNum === pn);
                if (p) newOrder.push(p);
            });
            if (newOrder.length === pagesData.length) pagesData = newOrder;
        }
    });
}

/* ════════════════════════════════════════════════════════════════════
   WPS FILE BUILDER
   WPS (.wps) is a subset of the Microsoft Word binary format (BIFF).
   Modern WPS files from Kingsoft are actually RTF or XML-based
   (WPS 2019+ uses .wps as an XML container similar to .docx).
   We output a well-formed WPS XML document that Kingsoft WPS Office,
   LibreOffice, and MS Word can open natively.
════════════════════════════════════════════════════════════════════ */

/**
 * Build a WPS XML file string for given pages.
 * WPS Office 2019+ uses an XML-based .wps that is essentially
 * a single-file Word ML document with WPS-specific namespaces.
 */
function buildWPSXML(pages, filename, title, author) {
    const docTitle  = title  || filename.replace(/\.pdf$/i, '');
    const docAuthor = author || 'PDF to WPS Converter';
    const now       = new Date().toISOString().split('T')[0];

    // Build body paragraphs
    let body = '';
    for (const pg of pages) {
        const pageLabel = `Page ${pg.pageNum}`;

        // Heading paragraph
        body += `
    <w:p>
      <w:pPr>
        <w:pStyle w:val="Heading1"/>
        <w:jc w:val="center"/>
        <w:spacing w:before="240" w:after="120"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:color w:val="DC2626"/>
          <w:sz w:val="28"/>
          <w:szCs w:val="28"/>
          <w:b/>
        </w:rPr>
        <w:t>${escXml(pageLabel)} — ${escXml(docTitle)}</w:t>
      </w:r>
    </w:p>`;

        // Image paragraph (embedded as base64 in drawingML)
        if (pg.imageData) {
            const base64 = pg.imageData.url.split(',')[1];
            const imgW   = Math.round(pg.imageData.width  * 914.4); // EMUs ≈ pixels * 914.4 (for 96dpi)
            const imgH   = Math.round(pg.imageData.height * 914.4);
            // Clamp to A4-width equivalent in EMUs (~6120000)
            const maxW   = 6120000;
            let   cx     = imgW;
            let   cy     = imgH;
            if (cx > maxW) { cy = Math.round(cy * maxW / cx); cx = maxW; }

            body += `
    <w:p>
      <w:pPr><w:jc w:val="center"/></w:pPr>
      <w:r>
        <w:rPr/>
        <w:drawing>
          <wp:inline distT="0" distB="0" distL="0" distR="0">
            <wp:extent cx="${cx}" cy="${cy}"/>
            <wp:effectExtent l="0" t="0" r="0" b="0"/>
            <wp:docPr id="${pg.pageNum}" name="page-${pg.pageNum}"/>
            <wp:cNvGraphicFramePr>
              <a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>
            </wp:cNvGraphicFramePr>
            <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
              <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                  <pic:nvPicPr>
                    <pic:cNvPr id="${pg.pageNum}" name="page-${pg.pageNum}"/>
                    <pic:cNvPicPr/>
                  </pic:nvPicPr>
                  <pic:blipFill>
                    <a:blip r:embed="rId${pg.pageNum}"
                            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>
                    <a:stretch><a:fillRect/></a:stretch>
                  </pic:blipFill>
                  <pic:spPr>
                    <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
                    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                  </pic:spPr>
                </pic:pic>
              </a:graphicData>
            </a:graphic>
          </wp:inline>
        </w:drawing>
      </w:r>
    </w:p>`;
        }

        // Text content paragraphs
        if (pg.text) {
            const lines = pg.text.split(/\n+/).filter(l => l.trim());
            for (const line of lines) {
                body += `
    <w:p>
      <w:pPr>
        <w:spacing w:line="276" w:lineRule="auto"/>
        <w:jc w:val="${/^[\u0600-\u06FF\u0750-\u077F]/.test(line.trim()) ? 'right' : 'left'}"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:sz w:val="22"/>
          <w:szCs w:val="22"/>
        </w:rPr>
        <w:t xml:space="preserve">${escXml(line)}</w:t>
      </w:r>
    </w:p>`;
            }
        }

        // Page break between pages
        if (pg !== pages[pages.length - 1]) {
            body += `
    <w:p>
      <w:r>
        <w:br w:type="page"/>
      </w:r>
    </w:p>`;
        }
    }

    // Build relationship entries for images
    let rels = '';
    for (const pg of pages) {
        if (pg.imageData) {
            rels += `<Relationship Id="rId${pg.pageNum}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page${pg.pageNum}.jpeg"/>`;
        }
    }

    // Full WPS/DOCX XML (WPS 2019 uses the same Open XML spec as DOCX)
    const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document
  xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
  xmlns:v="urn:schemas-microsoft-com:vml"
  xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:w10="urn:schemas-microsoft-com:office:word"
  xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"
  xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"
  xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"
  xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
  xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
  mc:Ignorable="w14 w15 wp14">
  <w:body>
    ${body}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    return { xml, rels, pages };
}

/**
 * Pack a WPS file as a .docx/.wps ZIP container (Open XML Package)
 * WPS Office opens .docx natively; we name it .wps so it opens
 * directly in Kingsoft WPS Writer.
 */
async function packWPS(pages, filename, title, author) {
    const { xml, rels } = buildWPSXML(pages, filename, title, author);
    const zip = new JSZip();

    // [Content_Types].xml
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml"  ContentType="application/xml"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Default Extension="jpg"  ContentType="image/jpeg"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;
    zip.file('[Content_Types].xml', contentTypes);

    // _rels/.rels
    const dotRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
    zip.file('_rels/.rels', dotRels);

    // word/document.xml
    zip.file('word/document.xml', xml);

    // word/_rels/document.xml.rels
    const wordRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId0" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${rels}
</Relationships>`;
    zip.file('word/_rels/document.xml.rels', wordRels);

    // word/styles.xml (minimal)
    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="Heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="DC2626"/></w:rPr>
  </w:style>
</w:styles>`;
    zip.file('word/styles.xml', stylesXml);

    // Embed images
    for (const pg of pages) {
        if (pg.imageData) {
            const base64 = pg.imageData.url.split(',')[1];
            zip.file(`word/media/page${pg.pageNum}.jpeg`, base64, { base64: true });
        }
    }

    return await zip.generateAsync({
        type:       'blob',
        compression:'DEFLATE',
        compressionOptions: { level: 6 }
    });
}

/* ════════════════════════════════════════════════════════════════════
   CONVERSION CONTROLLER
════════════════════════════════════════════════════════════════════ */
convertBtn.addEventListener('click', async () => {
    if (!pagesData.length) { showToast('No pages to convert', true); return; }

    convertBtn.disabled = true;
    progressArea.classList.remove('hidden');
    updateProgress(0);
    progressMsg.textContent = 'Starting conversion…';

    convertedFiles = [];
    const quality   = parseFloat(qualitySelect.value);
    const scale     = parseFloat(scaleSelect.value);
    const textMode  = textExtractMode.value;
    const mode      = outputMode.value;
    const title     = docTitle.value.trim();
    const author    = docAuthor.value.trim();

    try {
        // Re-open PDF for hi-res rendering
        const arrayBuffer = await currentFile.arrayBuffer();
        const hiResDoc    = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        // Render all pages first
        const renderedPages = [];
        for (let i = 0; i < pagesData.length; i++) {
            const pct = Math.round(((i + 1) / pagesData.length) * 50);
            updateProgress(pct);
            progressMsg.textContent = `Rendering page ${i + 1} of ${pagesData.length}…`;

            const page      = await hiResDoc.getPage(pagesData[i].pageNum);
            const imageData = await renderPageToImage(page, scale, quality);
            const text      = textMode !== 'none' ? await extractPageText(page, textMode) : '';

            renderedPages.push({ pageNum: pagesData[i].pageNum, imageData, text });
        }

        updateProgress(55);
        progressMsg.textContent = 'Building WPS document(s)…';

        const filename = currentFile.name;

        if (mode === 'combined') {
            // Single WPS file with all pages
            const blob = await packWPS(renderedPages, filename, title, author);
            const outName = filename.replace(/\.pdf$/i, '') + '.wps';
            convertedFiles.push({
                pageNum: 0,
                filename: outName,
                blob,
                preview: renderedPages[0]?.imageData?.url,
                pageCount: renderedPages.length
            });
        } else {
            // One WPS per page
            for (let i = 0; i < renderedPages.length; i++) {
                const pct = 55 + Math.round(((i + 1) / renderedPages.length) * 40);
                updateProgress(pct);
                progressMsg.textContent = `Packaging page ${i + 1} of ${renderedPages.length}…`;

                const pg     = renderedPages[i];
                const blob   = await packWPS([pg], filename, title || `Page ${pg.pageNum}`, author);
                const outName = `${filename.replace(/\.pdf$/i,'')}_page${pg.pageNum}.wps`;
                convertedFiles.push({
                    pageNum: pg.pageNum,
                    filename: outName,
                    blob,
                    preview: pg.imageData?.url,
                    pageCount: 1
                });
            }
        }

        updateProgress(100);
        progressMsg.textContent = 'Conversion complete!';
        renderConvertedCards();
        convertedSection.classList.remove('hidden');
        document.querySelector('.editor-layout').classList.add('hidden');
        showToast(`✅ ${convertedFiles.length} WPS file${convertedFiles.length !== 1 ? 's' : ''} ready`);

    } catch (err) {
        console.error(err);
        showToast('Conversion failed: ' + err.message, true);
    } finally {
        convertBtn.disabled = false;
        setTimeout(() => progressArea.classList.add('hidden'), 1500);
    }
});

function renderConvertedCards() {
    convertedGrid.innerHTML = '';
    convertedFiles.forEach(cf => {
        const card = document.createElement('div');
        card.className = 'converted-card';
        const pagesLabel = cf.pageCount === 1 ? `Page ${cf.pageNum}` : `${cf.pageCount} pages`;
        card.innerHTML = `
            <div class="thumb-overlay">
                ${cf.preview ? `<img src="${cf.preview}" alt="Preview">` : ''}
                <div class="thumb-overlay-label">WPS Document — ${pagesLabel}</div>
            </div>
            <div class="wps-file-display">
                <div class="wps-icon-large">
                    <span>WPS</span>
                </div>
                <div class="wps-page-info">${cf.filename}</div>
            </div>
            <div style="text-align:center;padding-bottom:4px">
                <button class="download-icon" data-idx="${convertedFiles.indexOf(cf)}">
                    <i class="fas fa-download"></i> Download .wps
                </button>
            </div>`;
        convertedGrid.appendChild(card);
    });

    convertedGrid.querySelectorAll('.download-icon').forEach(btn => {
        btn.addEventListener('click', () => {
            const cf  = convertedFiles[parseInt(btn.dataset.idx)];
            const url = URL.createObjectURL(cf.blob);
            const a   = document.createElement('a');
            a.href = url; a.download = cf.filename; a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            showToast('Downloading ' + cf.filename);
        });
    });
}

/* ════════════════════════════════════════════════════════════════════
   DOWNLOAD ALL
════════════════════════════════════════════════════════════════════ */
downloadAllBtn.addEventListener('click', async () => {
    if (!convertedFiles.length) { showToast('Nothing to download', true); return; }
    const zip = new JSZip();
    convertedFiles.forEach(cf => zip.file(cf.filename, cf.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `pdf_to_wps_${Date.now()}.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast('ZIP downloaded');
});

/* ════════════════════════════════════════════════════════════════════
   CONVERT ANOTHER
════════════════════════════════════════════════════════════════════ */
convertAnotherBtn.addEventListener('click', () => {
    pdfDoc = null; pagesData = []; convertedFiles = []; currentFile = null;
    uploadAreaWrapper.classList.remove('hidden');
    editorPanel.classList.add('hidden');
    convertedSection.classList.add('hidden');
    pageGrid.innerHTML = '';
    convertedGrid.innerHTML = '';
    document.querySelector('.editor-layout').classList.remove('hidden');
    if (sortableInst) { sortableInst.destroy(); sortableInst = null; }
    showToast('Ready for a new PDF file');
});

/* ════════════════════════════════════════════════════════════════════
   FILE INPUT / DRAG DROP
════════════════════════════════════════════════════════════════════ */
selectFilesBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.pdf')) {
        await loadPDF(file);
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        convertedSection.classList.add('hidden');
    } else if (file) {
        showToast('Please select a PDF file', true);
    }
    fileInput.value = '';
});

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});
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
    } else {
        showToast('Please drop a PDF file', true);
    }
});

/* ── Init ── */
showToast('PDF to WPS converter ready');