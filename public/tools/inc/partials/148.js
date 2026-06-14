// ═══════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════
const files = []; // [{id, file, name, size, status, text, pdfBlob, pdfUrl}]
let idCounter = 0;
let previewFileId = null;
let toastTimer;

// ═══════════════════════════════════════════════════════
// DRAG & DROP + FILE INPUT
// ═══════════════════════════════════════════════════════
const uploadZone = document.getElementById('uploadZone');
uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault(); uploadZone.classList.remove('dragover');
  addFiles([...e.dataTransfer.files]);
});
document.getElementById('fileInput').addEventListener('change', e => {
  addFiles([...e.target.files]);
  e.target.value = '';
});
uploadZone.addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') document.getElementById('fileInput').click();
});

function addFiles(newFiles) {
  const supported = ['.wps','.wpt','.doc','.docx','.rtf','.odt','.txt'];
  const valid = newFiles.filter(f => supported.some(ext => f.name.toLowerCase().endsWith(ext)));
  if (!valid.length) { toast('No supported files found. Please upload WPS, DOC, DOCX, RTF, ODT, or TXT files.', 'error'); return; }

  valid.forEach(f => {
    const id = ++idCounter;
    files.push({ id, file: f, name: f.name, size: f.size, status: 'ready', text: '', pdfBlob: null, pdfUrl: null });
  });

  renderFileList();
  showUI();
  document.getElementById('landingContent').style.display = 'none';
  toast(`${valid.length} file${valid.length > 1 ? 's' : ''} added`, 'success');
}

// ═══════════════════════════════════════════════════════
// RENDER FILE LIST
// ═══════════════════════════════════════════════════════
function renderFileList() {
  const list = document.getElementById('fileList');
  list.innerHTML = files.map(f => `
    <div class="file-card status-${f.status}" id="fc-${f.id}">
      <div class="file-icon ${isWPS(f.name) ? 'wps' : ''}">${fileEmoji(f.name)}</div>
      <div class="file-meta">
        <div class="file-name">${escHtml(f.name)}</div>
        <div class="file-info">${formatBytes(f.size)} · ${fileExt(f.name).toUpperCase()} file · ${statusLabel(f.status)}</div>
        <div class="file-progress" id="fp-${f.id}">
          <div class="file-progress-fill" id="fpf-${f.id}"></div>
        </div>
      </div>
      <div class="file-status ${f.status}" id="fs-${f.id}">${statusText(f.status)}</div>
      <div class="file-actions">
        <button class="fa-btn" onclick="previewFile(${f.id})" title="Preview extracted text">👁</button>
        ${f.status === 'ready' ? `<button class="fa-btn" onclick="convertOne(${f.id})" title="Convert this file">⚡</button>` : ''}
        ${f.status === 'done' ? `<button class="fa-btn dl" onclick="downloadOne(${f.id})" title="Download PDF">⬇</button>` : ''}
        ${f.status === 'error' ? `<button class="fa-btn" onclick="convertOne(${f.id})" title="Retry">↩</button>` : ''}
        <button class="fa-btn rm" onclick="removeFile(${f.id})" title="Remove">✕</button>
      </div>
    </div>
  `).join('');
}

function showUI() {
  document.getElementById('settingsBar').style.display = 'flex';
  document.getElementById('clearBtn').style.display = '';
  document.getElementById('convertAllBtn').style.display = '';
}

function clearAll() {
  files.length = 0; idCounter = 0;
  document.getElementById('fileList').innerHTML = '';
  document.getElementById('settingsBar').style.display = 'none';
  document.getElementById('clearBtn').style.display = 'none';
  document.getElementById('convertAllBtn').style.display = 'none';
  document.getElementById('overallProgress').classList.remove('visible');
  document.getElementById('resultsSummary').classList.remove('visible');
  document.getElementById('landingContent').style.display = '';
}

function removeFile(id) {
  const idx = files.findIndex(f => f.id === id);
  if (idx !== -1) files.splice(idx, 1);
  renderFileList();
  if (!files.length) clearAll();
  updateResultsSummary();
}

// ═══════════════════════════════════════════════════════
// WPS BINARY PARSER — extracts text from WPS/WPT/DOC formats
// ═══════════════════════════════════════════════════════
async function extractText(file) {
  const ext = fileExt(file.name).toLowerCase();

  if (ext === 'txt') {
    return await file.text();
  }

  if (ext === 'rtf') {
    const text = await file.text();
    return parseRTF(text);
  }

  // For WPS, WPT, DOC, DOCX, ODT — binary parsing
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Detect file type by magic bytes
  const sig = Array.from(bytes.slice(0, 8)).map(b => b.toString(16).padStart(2,'0')).join('');

  // DOCX/ODT are ZIP-based (PK header: 50 4B 03 04)
  if (sig.startsWith('504b0304')) {
    return await extractFromZip(buffer, ext);
  }

  // DOC/WPS use OLE Compound File (D0 CF 11 E0)
  if (sig.startsWith('d0cf11e0')) {
    return extractFromOLE(bytes);
  }

  // WPS plain (older format) — scan for printable ASCII runs
  return extractPrintableText(bytes, file.name);
}

// RTF parser — strips control sequences
function parseRTF(rtf) {
  if (!rtf.startsWith('{\\rtf')) return rtf; // not RTF
  let result = '';
  let i = 0;
  let depth = 0;
  let skip = false;

  while (i < rtf.length) {
    const ch = rtf[i];
    if (ch === '{') { depth++; i++; continue; }
    if (ch === '}') { depth--; if (depth < 0) depth = 0; skip = false; i++; continue; }
    if (ch === '\\') {
      i++;
      if (i >= rtf.length) break;
      const nc = rtf[i];
      if (nc === '\\') { result += '\\'; i++; continue; }
      if (nc === '{') { result += '{'; i++; continue; }
      if (nc === '}') { result += '}'; i++; continue; }
      if (nc === '\n' || nc === '\r') { result += '\n'; i++; continue; }
      if (nc === '\'') {
        // Hex char: \'XX
        const hex = rtf.slice(i+1, i+3);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          const code = parseInt(hex, 16);
          if (code >= 32) result += String.fromCharCode(code);
          i += 3;
        } else { i++; }
        continue;
      }
      // Read control word
      let word = '';
      while (i < rtf.length && /[a-zA-Z]/.test(rtf[i])) { word += rtf[i]; i++; }
      // Skip optional numeric parameter
      while (i < rtf.length && (/[0-9]/.test(rtf[i]) || rtf[i] === '-')) i++;
      // Space delimiter consumed
      if (i < rtf.length && rtf[i] === ' ') i++;

      // Handle specific words
      if (word === 'par' || word === 'pard' || word === 'sect' || word === 'line') result += '\n';
      if (word === 'tab') result += '\t';
      if (word === 'page') result += '\n\n— Page Break —\n\n';
      // Skip binary data blocks
      if (word === 'bin') { const num = parseInt(rtf.slice(i)); i += (num || 0); }
      continue;
    }
    if (!skip && ch !== '\r' && ch !== '\n') result += ch;
    if (ch === '\n' && !skip) result += '\n';
    i++;
  }

  return result.replace(/\n{3,}/g, '\n\n').trim();
}

// ZIP-based formats (DOCX, ODT) — extract content.xml or word/document.xml
async function extractFromZip(buffer, ext) {
  // Use simple ZIP entry scanner without a full library
  const bytes = new Uint8Array(buffer);
  const entries = scanZipEntries(bytes);

  const targets = ext === 'docx'
    ? ['word/document.xml']
    : ['content.xml'];

  for (const target of targets) {
    const entry = entries.find(e => e.name === target || e.name.endsWith('/' + target));
    if (entry) {
      try {
        const raw = bytes.slice(entry.dataOffset, entry.dataOffset + entry.compressedSize);
        const decompressed = ext === 'docx' || entry.compressed
          ? await decompressDeflate(raw)
          : raw;
        const xml = new TextDecoder('utf-8', { fatal: false }).decode(decompressed);
        return parseXMLText(xml);
      } catch(e) {}
    }
  }

  // Fallback: scan all XML entries
  let allText = '';
  for (const entry of entries) {
    if (entry.name.endsWith('.xml') && entry.compressedSize < 5000000) {
      try {
        const raw = bytes.slice(entry.dataOffset, entry.dataOffset + entry.compressedSize);
        const decompressed = entry.compressed ? await decompressDeflate(raw) : raw;
        const xml = new TextDecoder('utf-8', { fatal: false }).decode(decompressed);
        const text = parseXMLText(xml);
        if (text.length > 50) allText += text + '\n';
      } catch(e) {}
    }
  }
  return allText || 'Could not extract text from this file. It may use complex formatting.';
}

// Simple ZIP entry scanner
function scanZipEntries(bytes) {
  const entries = [];
  let i = 0;
  while (i < bytes.length - 4) {
    if (bytes[i] === 0x50 && bytes[i+1] === 0x4B && bytes[i+2] === 0x03 && bytes[i+3] === 0x04) {
      const compressed = readU16(bytes, i+8);
      const compSize   = readU32(bytes, i+18);
      const uncompSize = readU32(bytes, i+22);
      const nameLen    = readU16(bytes, i+26);
      const extraLen   = readU16(bytes, i+28);
      const name = new TextDecoder().decode(bytes.slice(i+30, i+30+nameLen));
      const dataOffset = i+30+nameLen+extraLen;
      entries.push({ name, compressed: compressed !== 0, compressedSize: compSize, uncompressedSize: uncompSize, dataOffset });
      i = dataOffset + compSize;
    } else { i++; }
  }
  return entries;
}

function readU16(b, o) { return b[o] | (b[o+1] << 8); }
function readU32(b, o) { return (b[o] | (b[o+1]<<8) | (b[o+2]<<16) | (b[o+3]<<24)) >>> 0; }

async function decompressDeflate(data) {
  try {
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    const reader = ds.readable.getReader();
    writer.write(data); writer.close();
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break; chunks.push(value);
    }
    const total = chunks.reduce((s, c) => s + c.length, 0);
    const result = new Uint8Array(total);
    let offset = 0;
    chunks.forEach(c => { result.set(c, offset); offset += c.length; });
    return result;
  } catch(e) {
    return data; // return as-is if decompression fails
  }
}

// XML text extractor — strips tags
function parseXMLText(xml) {
  // Remove XML declarations and namespaces
  xml = xml.replace(/<\?[^>]*\?>/g, '');
  // Handle paragraph breaks
  xml = xml.replace(/<\/w:p>/gi, '\n');
  xml = xml.replace(/<\/text:p>/gi, '\n');
  xml = xml.replace(/<\/text:h>/gi, '\n\n');
  xml = xml.replace(/<w:br[^>]*\/>/gi, '\n');
  // Extract text from text nodes
  xml = xml.replace(/<[^>]+>/g, '');
  // Decode XML entities
  xml = xml.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-fA-F]+);/g, (m,h) => String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g, (m,d) => String.fromCodePoint(parseInt(d)));
  return xml.replace(/\n{3,}/g, '\n\n').trim();
}

// OLE Compound File — scan for text streams (DOC/WPS)
function extractFromOLE(bytes) {
  // OLE CFB sector size
  const sectorSize = 512;
  // Scan for readable text runs in the document
  return extractPrintableText(bytes, '');
}

// Fallback: scan binary for printable text runs
function extractPrintableText(bytes, filename) {
  const runs = [];
  let current = '';

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    // Printable ASCII
    if (b >= 0x20 && b < 0x7F) {
      current += String.fromCharCode(b);
    }
    // Unicode-ish: check for wide-char text (every other byte is 0)
    else if (b === 0x00 && current.length > 0) {
      // skip null bytes in wide strings
    }
    else if (b === 0x0A || b === 0x0D) {
      if (current.length >= 3) runs.push(current.trim());
      current = '';
    }
    else {
      if (current.length >= 4) runs.push(current.trim());
      current = '';
    }
  }
  if (current.length >= 4) runs.push(current.trim());

  // Filter out binary garbage: keep runs that look like real text
  const textRuns = runs.filter(r => {
    if (r.length < 3) return false;
    // Count letters/spaces vs symbols
    const letters = (r.match(/[a-zA-Z0-9 ,.!?;:'"\-()\n]/g) || []).length;
    return letters / r.length > 0.65;
  });

  // Also try wide-char (UTF-16 LE) extraction
  const wideText = extractWideChars(bytes);

  let combined = '';
  if (wideText.length > textRuns.join('').length) {
    combined = wideText;
  } else {
    combined = textRuns.join('\n');
  }

  if (!combined.trim()) {
    return `[Content from ${filename || 'file'} could not be extracted as plain text. This file may contain primarily images, complex formatting, or encrypted content. Consider using a server-side conversion service for full fidelity.]`;
  }

  return combined.replace(/\n{3,}/g, '\n\n').trim();
}

// UTF-16 LE wide-char extractor (common in older MS Office formats)
function extractWideChars(bytes) {
  let text = '';
  let runLen = 0;
  const THRESHOLD = 4;

  for (let i = 0; i < bytes.length - 1; i += 2) {
    const lo = bytes[i], hi = bytes[i+1];
    if (hi === 0x00 && lo >= 0x20 && lo < 0x7F) {
      text += String.fromCharCode(lo);
      runLen++;
    } else if (lo === 0x0A && hi === 0x00) {
      text += '\n'; runLen++;
    } else if (lo === 0x0D && hi === 0x00) {
      // skip CR
    } else {
      if (runLen < THRESHOLD) text = text.slice(0, -runLen);
      runLen = 0;
    }
  }

  // Quality check
  const letters = (text.match(/[a-zA-Z]/g) || []).length;
  if (letters < 20) return '';
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

// ═══════════════════════════════════════════════════════
// PDF GENERATION using jsPDF
// ═══════════════════════════════════════════════════════
function generatePDF(text, filename) {
  const { jsPDF } = window.jspdf;
  const pageSize   = document.getElementById('pageSize').value;
  const orient     = document.getElementById('orientation').value;
  const fontSizePt = parseInt(document.getElementById('fontSize').value);
  const marginOpt  = document.getElementById('margins').value;

  const marginMap = { normal: 25.4, narrow: 12.7, wide: 50.8 };
  const marginMM  = marginMap[marginOpt] || 25.4;

  const doc = new jsPDF({
    orientation: orient === 'landscape' ? 'l' : 'p',
    unit: 'mm',
    format: pageSize,
  });

  // Page dimensions
  const pgW = doc.internal.pageSize.getWidth();
  const pgH = doc.internal.pageSize.getHeight();
  const contentW = pgW - marginMM * 2;
  const lineHmm  = fontSizePt * 0.3528 * 1.45; // pt → mm × leading

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(fontSizePt + 3);
  doc.setTextColor(30, 30, 40);
  const title = filename.replace(/\.(wps|wpt|doc|docx|rtf|odt|txt)$/i, '');
  doc.text(title, marginMM, marginMM);

  // Header line
  doc.setDrawColor(79, 110, 247);
  doc.setLineWidth(0.5);
  doc.line(marginMM, marginMM + 3, pgW - marginMM, marginMM + 3);

  // Footer helper
  const addFooter = (pageNum, total) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 160);
    doc.text(`Converted with DocShift — Page ${pageNum} of ${total}`, marginMM, pgH - 8);
    doc.text(new Date().toLocaleDateString(), pgW - marginMM, pgH - 8, { align: 'right' });
  };

  // Body text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(fontSizePt);
  doc.setTextColor(40, 40, 50);

  let y = marginMM + 12;
  const maxY = pgH - marginMM - 12;
  let pageNum = 1;

  // Split text into paragraphs
  const paragraphs = text.split('\n');
  const totalPagesRef = [1]; // will update

  for (let pi = 0; pi < paragraphs.length; pi++) {
    const para = paragraphs[pi];

    // Detect heading (short line, all caps, or ends with ':')
    const isHeading = para.length > 0 && para.length < 80 && (
      /^[A-Z\s\d\-:]{5,}$/.test(para) ||
      para.endsWith(':') ||
      para.startsWith('Chapter') ||
      para.startsWith('Section') ||
      /^\d+\./.test(para)
    );

    if (para.trim() === '') {
      y += lineHmm * 0.5;
      continue;
    }

    if (isHeading) {
      y += lineHmm * 0.4;
      if (y + lineHmm > maxY) { doc.addPage(); pageNum++; y = marginMM + 8; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(fontSizePt + 1);
      doc.setTextColor(30, 60, 200);
      const headLines = doc.splitTextToSize(para, contentW);
      doc.text(headLines, marginMM, y);
      y += headLines.length * lineHmm * 1.2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSizePt);
      doc.setTextColor(40, 40, 50);
    } else {
      const lines = doc.splitTextToSize(para, contentW);
      for (const line of lines) {
        if (y + lineHmm > maxY) {
          doc.addPage(); pageNum++; y = marginMM + 8;
        }
        doc.text(line, marginMM, y);
        y += lineHmm;
      }
      y += lineHmm * 0.2;
    }
  }

  totalPagesRef[0] = pageNum;

  // Add footers to all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    addFooter(p, totalPages);
  }

  return doc.output('blob');
}

// ═══════════════════════════════════════════════════════
// CONVERT
// ═══════════════════════════════════════════════════════
async function convertOne(id, silent) {
  const f = files.find(x => x.id === id);
  if (!f) return;

  setFileStatus(id, 'processing');
  showFileProgress(id, true);
  animateProgress(id, 0, 40, 600);

  try {
    // Extract text
    const text = await extractText(f.file);
    f.text = text;
    animateProgress(id, 40, 75, 400);

    await sleep(150);
    // Generate PDF
    const pdfBlob = generatePDF(text, f.name);
    f.pdfBlob = pdfBlob;
    if (f.pdfUrl) URL.revokeObjectURL(f.pdfUrl);
    f.pdfUrl = URL.createObjectURL(pdfBlob);

    animateProgress(id, 75, 100, 300);
    await sleep(350);

    setFileStatus(id, 'done');
    showFileProgress(id, false);
    if (!silent) {
      renderFileList();
      updateResultsSummary();
      toast(`✓ ${f.name} converted successfully`, 'success');
    }
  } catch(e) {
    f.status = 'error';
    setFileStatus(id, 'error');
    showFileProgress(id, false);
    if (!silent) {
      renderFileList();
      toast(`Failed to convert ${f.name}: ${e.message}`, 'error');
    }
    console.error(e);
  }
}

async function convertAll() {
  const toConvert = files.filter(f => f.status === 'ready' || f.status === 'error');
  if (!toConvert.length) { toast('All files already converted', 'info'); return; }

  showOverallProgress(toConvert.length);

  for (let i = 0; i < toConvert.length; i++) {
    const f = toConvert[i];
    updateOverallProgress(i, toConvert.length, `Converting: ${f.name}`);
    await convertOne(f.id, true);
    renderFileList();
    updateResultsSummary();
  }

  updateOverallProgress(toConvert.length, toConvert.length, 'All files converted!');
  await sleep(500);
  hideOverallProgress();

  const done  = files.filter(f => f.status === 'done').length;
  const error = files.filter(f => f.status === 'error').length;
  toast(`Conversion complete: ${done} succeeded, ${error} failed`, done > 0 ? 'success' : 'error');
}

// ═══════════════════════════════════════════════════════
// DOWNLOAD
// ═══════════════════════════════════════════════════════
function downloadOne(id) {
  const f = files.find(x => x.id === id);
  if (!f || !f.pdfUrl) { toast('Convert first!', 'error'); return; }
  const a = document.createElement('a');
  a.href = f.pdfUrl;
  a.download = f.name.replace(/\.(wps|wpt|doc|docx|rtf|odt|txt)$/i, '') + '.pdf';
  a.click();
  toast(`Downloaded: ${a.download}`, 'success');
}

function downloadAll() {
  const done = files.filter(f => f.status === 'done');
  if (!done.length) { toast('Convert files first', 'error'); return; }
  done.forEach((f, i) => setTimeout(() => downloadOne(f.id), i * 300));
  toast(`Downloading ${done.length} PDF${done.length > 1 ? 's' : ''}…`, 'info');
}

// ═══════════════════════════════════════════════════════
// PREVIEW
// ═══════════════════════════════════════════════════════
async function previewFile(id) {
  const f = files.find(x => x.id === id);
  if (!f) return;
  previewFileId = id;

  // Extract text if not already done
  if (!f.text) {
    try { f.text = await extractText(f.file); } catch(e) { f.text = 'Could not extract text: ' + e.message; }
  }

  document.getElementById('previewTitle').textContent = f.name;
  document.getElementById('previewMeta').textContent  = `Size: ${formatBytes(f.size)} · Format: ${fileExt(f.name).toUpperCase()} · Extracted: ${f.text.length.toLocaleString()} characters`;
  document.getElementById('previewContent').textContent = f.text || '(no text content found)';
  document.getElementById('previewConvertBtn').onclick = () => { closeModal(); convertOne(id); };
  document.getElementById('previewModal').classList.add('open');
}

function closeModal() { document.getElementById('previewModal').classList.remove('open'); }

// ═══════════════════════════════════════════════════════
// PROGRESS & STATUS UI
// ═══════════════════════════════════════════════════════
function setFileStatus(id, status) {
  const f = files.find(x => x.id === id);
  if (f) f.status = status;
  const card = document.getElementById(`fc-${id}`);
  if (card) {
    card.className = `file-card status-${status}`;
    const st = document.getElementById(`fs-${id}`);
    if (st) { st.className = `file-status ${status}`; st.textContent = statusText(status); }
    const fi = card.querySelector('.file-info');
    if (fi) fi.innerHTML = `${formatBytes(f?.size||0)} · ${fileExt(f?.name||'').toUpperCase()} file · ${statusLabel(status)}`;
  }
}

function showFileProgress(id, show) {
  const el = document.getElementById(`fp-${id}`);
  if (el) el.style.display = show ? 'block' : 'none';
  if (show) { const fill = document.getElementById(`fpf-${id}`); if (fill) fill.style.width = '0%'; }
}

function animateProgress(id, from, to, duration) {
  const fill = document.getElementById(`fpf-${id}`);
  if (!fill) return;
  const start = Date.now();
  const tick = () => {
    const elapsed = Date.now() - start;
    const pct = Math.min(to, from + (to - from) * (elapsed / duration));
    fill.style.width = pct + '%';
    if (elapsed < duration) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showOverallProgress(total) {
  const op = document.getElementById('overallProgress');
  op.classList.add('visible');
  document.getElementById('opTitle').textContent = 'Converting files…';
  document.getElementById('opCount').textContent = `0 / ${total}`;
  document.getElementById('opFill').style.width = '0%';
  document.getElementById('opSub').textContent = 'Starting…';
}

function updateOverallProgress(done, total, sub) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  document.getElementById('opFill').style.width = pct + '%';
  document.getElementById('opCount').textContent = `${done} / ${total}`;
  document.getElementById('opSub').textContent = sub;
  if (done === total) document.getElementById('opTitle').textContent = 'All done!';
}

function hideOverallProgress() {
  setTimeout(() => document.getElementById('overallProgress').classList.remove('visible'), 1200);
}

function updateResultsSummary() {
  const done  = files.filter(f => f.status === 'done').length;
  const error = files.filter(f => f.status === 'error').length;
  const total = files.length;
  const rs = document.getElementById('resultsSummary');
  rs.classList.toggle('visible', done > 0 || error > 0);
  document.getElementById('rsDone').textContent  = done;
  document.getElementById('rsError').textContent = error;
  document.getElementById('rsTotal').textContent = total;
  document.getElementById('downloadAllBtn').disabled = done === 0;
}

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════
function fileExt(name)    { return (name.split('.').pop() || '').toLowerCase(); }
function isWPS(name)      { return ['wps','wpt'].includes(fileExt(name)); }
function formatBytes(b)   {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b/1024).toFixed(1) + ' KB';
  return (b/1048576).toFixed(2) + ' MB';
}
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function fileEmoji(name) {
  const ext = fileExt(name);
  const map = { wps:'📝', wpt:'📋', doc:'📄', docx:'📄', rtf:'📃', odt:'📝', txt:'📑' };
  return map[ext] || '📄';
}
function statusText(s)  {
  const m = { ready:'Ready', processing:'Converting…', done:'✓ Done', error:'✕ Failed' };
  return m[s] || s;
}
function statusLabel(s) {
  const m = { ready:'Ready to convert', processing:'Processing…', done:'Converted to PDF', error:'Conversion failed' };
  return m[s] || s;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function toast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

// Close modal on overlay click
document.getElementById('previewModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});