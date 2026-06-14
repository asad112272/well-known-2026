
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── Color palette for source file tagging ────────────────────────────────────
const FILE_COLORS = [
  '#dc2626','#2563eb','#16a34a','#d97706','#7c3aed',
  '#db2777','#0891b2','#65a30d','#ea580c','#6366f1'
];

// ── State ─────────────────────────────────────────────────────────────────────
// loadedFiles: Map<fileKey, { name, color, pdfDoc, buf: ArrayBuffer }>
// pageOrder:   Array<{ fileKey, origIndex, rotation }>
let loadedFiles = new Map();
let pageOrder   = [];
let selected    = new Set();
let moveCount   = 0;
let fileCounter = 0;

// Drag state
let dragSrcIdx  = null;
let dragOverIdx = null;
let dragCounter = 0;

// Thumbnail cache keyed by "${fileKey}:${origIndex}"
const thumbCache = {};

// ── DOM refs ──────────────────────────────────────────────────────────────────
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const pagesGrid         = document.getElementById('pagesGrid');
const filePills         = document.getElementById('filePills');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const progressFill      = document.querySelector('.progress-circle .fill');
const startOverBtn      = document.getElementById('startOverBtn');
const addMoreZone       = document.getElementById('addMoreZone');
const addMoreInput      = document.getElementById('addMoreInput');

// ── Utilities ─────────────────────────────────────────────────────────────────
function showToast(msg, isErr = false) {
  const t = document.createElement('div');
  t.className = 'toast-message';
  t.innerHTML = `${isErr ? '⚠️' : '✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

function updateProgress(pct, msg) {
  progressFill.style.strokeDashoffset = 163.36 - (pct / 100) * 163.36;
  document.getElementById('progressPercent').textContent = `${Math.round(pct)}%`;
  if (msg) progressMsg.textContent = msg;
}

function updateStats() {
  document.getElementById('fileCountDisplay').textContent = loadedFiles.size;
  document.getElementById('pageCountDisplay').textContent = pageOrder.length;
  document.getElementById('selCountDisplay').textContent  = selected.size;
  document.getElementById('moveCountDisplay').textContent = moveCount;
  document.getElementById('selBarText').textContent =
    selected.size === 0
      ? 'Click pages to select • Drag to reorder'
      : `${selected.size} page(s) selected`;
}

function renderFilePills() {
  filePills.innerHTML = '';
  loadedFiles.forEach((info) => {
    const pill = document.createElement('div');
    pill.className = 'file-pill';
    pill.style.background = info.color;
    pill.innerHTML = `<span class="pill-dot"></span><span>${info.name}</span>`;
    filePills.appendChild(pill);
  });
}

// ── Thumbnail rendering ───────────────────────────────────────────────────────
async function getThumb(fileKey, origIndex) {
  const ck = `${fileKey}:${origIndex}`;
  if (thumbCache[ck]) return thumbCache[ck];
  const info = loadedFiles.get(fileKey);
  if (!info) return null;
  const page = await info.pdfDoc.getPage(origIndex);
  const vp   = page.getViewport({ scale: 0.4 });
  const c    = document.createElement('canvas');
  c.width = vp.width; c.height = vp.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  thumbCache[ck] = c.toDataURL('image/jpeg', 0.7);
  return thumbCache[ck];
}

// ── Grid builder ─────────────────────────────────────────────────────────────
function buildGrid() {
  pagesGrid.innerHTML = '';

  if (pageOrder.length === 0) {
    pagesGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-exclamation-circle"></i>
        <p>All pages removed. Add more PDFs below or start over.</p>
      </div>`;
    updateStats();
    return;
  }

  pageOrder.forEach((entry, idx) => {
    const info  = loadedFiles.get(entry.fileKey);
    const color = info ? info.color : '#9ca3af';
    const fname = info ? info.name.replace(/\.pdf$/i, '') : '?';
    const shortName = fname.length > 9 ? fname.substring(0, 8) + '…' : fname;

    const card = document.createElement('div');
    card.className = 'page-card' + (selected.has(idx) ? ' selected' : '');
    card.draggable = true;

    // Checkbox
    const chk = document.createElement('div');
    chk.className = 'page-check';
    chk.innerHTML = '<i class="fas fa-check"></i>';
    card.appendChild(chk);

    // Rotation badge
    if (entry.rotation) {
      const rb = document.createElement('div');
      rb.className = 'rotate-badge';
      rb.textContent = `${entry.rotation}°`;
      card.appendChild(rb);
    }

    // Thumbnail wrapper
    const thumb = document.createElement('div');
    thumb.className = 'page-thumb';
    thumb.innerHTML = `<div class="thumb-loading"><i class="fas fa-circle-notch fa-spin" style="color:#fca5a5;font-size:1.1rem"></i></div>`;

    const img = new Image();
    img.draggable = false;
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:none;pointer-events:none';
    if (entry.rotation) {
      img.style.transform = `rotate(${entry.rotation}deg)`;
      if (entry.rotation === 90 || entry.rotation === 270) { img.style.width = '70%'; img.style.height = '70%'; }
    }
    thumb.appendChild(img);
    getThumb(entry.fileKey, entry.origIndex).then(url => {
      if (!url) return;
      img.src = url;
      img.style.display = 'block';
      const ld = thumb.querySelector('.thumb-loading');
      if (ld) ld.remove();
    });
    card.appendChild(thumb);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'page-footer';
    footer.innerHTML = `
      <span class="page-num">p.${idx + 1}</span>
      <span class="page-src-tag" style="background:${color}" title="${fname}">${shortName}</span>`;
    card.appendChild(footer);

    // ── Card events ──────────────────────────────────────────────────────────
    card.addEventListener('click', () => toggleSelect(idx));

    // Drag source
    card.addEventListener('dragstart', (e) => {
      dragSrcIdx = idx; dragOverIdx = null; dragCounter = 0;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(idx));
      requestAnimationFrame(() => card.classList.add('dragging-source'));
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging-source');
      clearDropIndicators();
      dragSrcIdx = dragOverIdx = null; dragCounter = 0;
    });

    // Drag target
    card.addEventListener('dragenter', (e) => {
      if (dragSrcIdx === null) return;
      e.preventDefault(); dragCounter++;
      if (dragOverIdx !== idx) {
        clearDropIndicators(); dragOverIdx = idx;
        card.classList.add('drop-before');
      }
    });
    card.addEventListener('dragover', (e) => {
      if (dragSrcIdx === null) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    });
    card.addEventListener('dragleave', () => {
      dragCounter--;
      if (dragCounter <= 0) { dragCounter = 0; card.classList.remove('drop-before'); }
    });
    card.addEventListener('drop', (e) => {
      e.preventDefault(); e.stopPropagation();
      dragOverIdx = idx;
      commitDrop();
    });

    pagesGrid.appendChild(card);
  });

  updateStats();
}

function clearDropIndicators() {
  document.querySelectorAll('.page-card.drop-before').forEach(c => c.classList.remove('drop-before'));
}

function commitDrop() {
  clearDropIndicators();
  const src = dragSrcIdx, dest = dragOverIdx;
  dragSrcIdx = dragOverIdx = null; dragCounter = 0;
  if (src === null || dest === null || src === dest) return;
  const [item] = pageOrder.splice(src, 1);
  const insertAt = src < dest ? dest - 1 : dest;
  pageOrder.splice(insertAt, 0, item);
  selected.clear(); moveCount++;
  buildGrid();
  showToast(`Page moved to position ${insertAt + 1}`);
}

// ── Selection helpers ─────────────────────────────────────────────────────────
function toggleSelect(idx) {
  selected.has(idx) ? selected.delete(idx) : selected.add(idx);
  buildGrid();
}
function selectAll()   { selected = new Set(pageOrder.map((_, i) => i)); buildGrid(); }
function deselectAll() { selected.clear(); buildGrid(); }

// ── Rotate ────────────────────────────────────────────────────────────────────
function rotatePages(indices, deg) {
  indices.forEach(i => { if (pageOrder[i]) pageOrder[i].rotation = (pageOrder[i].rotation + deg + 360) % 360; });
  buildGrid();
  showToast(`Rotated ${indices.length} page(s) ${deg > 0 ? '+' : ''}${deg}°`);
}
function rotateSelected(deg) {
  if (!selected.size) { showToast('Select pages first', true); return; }
  rotatePages([...selected], deg);
}
function rotateAll(deg) { rotatePages(pageOrder.map((_, i) => i), deg); }

// ── Reorder ───────────────────────────────────────────────────────────────────
function moveSelectedToStart() {
  if (!selected.size) { showToast('Select pages first', true); return; }
  const sel  = [...selected].sort((a,b)=>a-b).map(i => pageOrder[i]);
  const rest = pageOrder.filter((_, i) => !selected.has(i));
  pageOrder  = [...sel, ...rest];
  selected   = new Set(sel.map((_, i) => i));
  moveCount++; buildGrid(); showToast('Moved to start');
}
function moveSelectedToEnd() {
  if (!selected.size) { showToast('Select pages first', true); return; }
  const sel  = [...selected].sort((a,b)=>a-b).map(i => pageOrder[i]);
  const rest = pageOrder.filter((_, i) => !selected.has(i));
  pageOrder  = [...rest, ...sel];
  selected   = new Set(sel.map((_, i) => i + rest.length));
  moveCount++; buildGrid(); showToast('Moved to end');
}
function reverseSelected() {
  if (selected.size < 2) { showToast('Select at least 2 pages', true); return; }
  const idxArr = [...selected].sort((a,b)=>a-b);
  const items  = idxArr.map(i => pageOrder[i]).reverse();
  idxArr.forEach((oi, pos) => { pageOrder[oi] = items[pos]; });
  moveCount++; buildGrid(); showToast('Selection reversed');
}
function reverseAll() {
  pageOrder.reverse(); selected.clear();
  moveCount++; buildGrid(); showToast('All pages reversed');
}

// ── Delete ────────────────────────────────────────────────────────────────────
function deleteSelected() {
  if (!selected.size) { showToast('Select pages first', true); return; }
  if (selected.size >= pageOrder.length) { showToast('Cannot delete all pages', true); return; }
  const n = selected.size;
  pageOrder = pageOrder.filter((_, i) => !selected.has(i));
  selected.clear(); buildGrid(); showToast(`Deleted ${n} page(s)`);
}
function keepOnlySelected() {
  if (!selected.size) { showToast('Select pages to keep', true); return; }
  pageOrder = [...selected].sort((a,b)=>a-b).map(i => pageOrder[i]);
  selected.clear(); buildGrid(); showToast(`Kept ${pageOrder.length} page(s)`);
}

// ── Load files (core) ─────────────────────────────────────────────────────────
async function loadFiles(fileList, append = false) {
  const pdfs = Array.from(fileList).filter(f => f.name.toLowerCase().endsWith('.pdf'));
  if (!pdfs.length) { showToast('Please select PDF files only', true); return; }

  if (!append) {
    // Fresh session — reset everything
    loadedFiles.clear(); pageOrder = []; selected.clear();
    moveCount = 0; fileCounter = 0;
    Object.keys(thumbCache).forEach(k => delete thumbCache[k]);
    filePills.innerHTML = '';
    uploadAreaWrapper.classList.add('hidden');
    editorPanel.classList.remove('hidden');
    startOverBtn.classList.add('hidden');
  }

  let totalNewPages = 0;
  for (const file of pdfs) {
    const key   = `f${++fileCounter}`;
    const color = FILE_COLORS[(fileCounter - 1) % FILE_COLORS.length];
    const buf   = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data: buf.slice(0) }).promise;
    loadedFiles.set(key, { name: file.name, color, pdfDoc, buf });
    for (let i = 1; i <= pdfDoc.numPages; i++) {
      pageOrder.push({ fileKey: key, origIndex: i, rotation: 0 });
      totalNewPages++;
    }
  }

  renderFilePills();
  buildGrid();
  showToast(
    append
      ? `Added ${pdfs.length} file(s) — ${totalNewPages} new pages appended`
      : `Loaded ${pdfs.length} file(s) — ${pageOrder.length} pages total`
  );
}

// ── Export ────────────────────────────────────────────────────────────────────
document.getElementById('exportBtn').addEventListener('click', async () => {
  if (!pageOrder.length) { showToast('No pages to export', true); return; }
  const exportBtn = document.getElementById('exportBtn');
  exportBtn.disabled = true;
  progressArea.classList.remove('hidden');
  updateProgress(0, 'Preparing export…');

  const scale   = parseFloat(document.getElementById('scaleSelect').value);
  const quality = parseFloat(document.getElementById('qualitySelect').value);
  const hiDocCache = {};

  try {
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let pos = 0; pos < pageOrder.length; pos++) {
      updateProgress(Math.round(((pos + 1) / pageOrder.length) * 90), `Rendering page ${pos + 1} of ${pageOrder.length}…`);

      const entry = pageOrder[pos];
      const info  = loadedFiles.get(entry.fileKey);
      if (!info) continue;

      if (!hiDocCache[entry.fileKey]) {
        hiDocCache[entry.fileKey] = await pdfjsLib.getDocument({ data: info.buf.slice(0) }).promise;
      }
      const page = await hiDocCache[entry.fileKey].getPage(entry.origIndex);
      const vp   = page.getViewport({ scale, rotation: entry.rotation });
      const c    = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const imgData = c.toDataURL('image/jpeg', quality);
      const wMm = +(c.width  * 0.2646).toFixed(2);
      const hMm = +(c.height * 0.2646).toFixed(2);
      const orient = c.width > c.height ? 'l' : 'p';

      if (pos === 0) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [wMm, hMm], compress: true });
      } else {
        pdf.addPage([wMm, hMm], orient);
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');
    }

    updateProgress(97, 'Writing PDF…');
    const blob  = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
    const url   = URL.createObjectURL(blob);
    const first = loadedFiles.values().next().value?.name || 'document.pdf';
    const fname = first.replace(/\.pdf$/i, '_organized.pdf');
    const a = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);

    updateProgress(100, 'Done!');
    setTimeout(() => progressArea.classList.add('hidden'), 1500);
    startOverBtn.classList.remove('hidden');
    showToast(`Exported ${pageOrder.length} pages from ${loadedFiles.size} file(s)`);

  } catch (err) {
    console.error(err);
    showToast('Export failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    exportBtn.disabled = false;
  }
});

// ── Start Over ────────────────────────────────────────────────────────────────
startOverBtn.addEventListener('click', () => {
  loadedFiles.clear(); pageOrder = []; selected.clear();
  moveCount = 0; fileCounter = 0;
  Object.keys(thumbCache).forEach(k => delete thumbCache[k]);
  filePills.innerHTML = ''; pagesGrid.innerHTML = '';
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  showToast('Ready for new PDF files');
});

// ── Toolbar wiring ────────────────────────────────────────────────────────────
document.getElementById('selectAllBtn').addEventListener('click',    selectAll);
document.getElementById('deselectAllBtn').addEventListener('click',  deselectAll);
document.getElementById('rotateSelCWBtn').addEventListener('click',  () => rotateSelected(90));
document.getElementById('rotateSelCCWBtn').addEventListener('click', () => rotateSelected(-90));
document.getElementById('rotate180SelBtn').addEventListener('click', () => rotateSelected(180));
document.getElementById('deleteSelBtn').addEventListener('click',    deleteSelected);
document.getElementById('moveToStartBtn').addEventListener('click',  moveSelectedToStart);
document.getElementById('moveToEndBtn').addEventListener('click',    moveSelectedToEnd);
document.getElementById('reverseSelBtn').addEventListener('click',   reverseSelected);
document.getElementById('reverseAllBtn').addEventListener('click',   reverseAll);
document.getElementById('rotateAllCWBtn').addEventListener('click',  () => rotateAll(90));
document.getElementById('rotateAllCCWBtn').addEventListener('click', () => rotateAll(-90));
document.getElementById('rotateAll180Btn').addEventListener('click', () => rotateAll(180));
document.getElementById('deleteSelBtn2').addEventListener('click',   deleteSelected);
document.getElementById('keepSelBtn').addEventListener('click',      keepOnlySelected);

// ── Initial upload zone events ────────────────────────────────────────────────
dropZone.addEventListener('dragover',  e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', ()  => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async e => {
  e.preventDefault(); dropZone.classList.remove('drag-over');
  if (e.dataTransfer.files.length) await loadFiles(e.dataTransfer.files, false);
});
document.getElementById('selectFilesBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async e => {
  if (e.target.files.length) await loadFiles(e.target.files, false);
  fileInput.value = '';
});

// ── Add More zone events ──────────────────────────────────────────────────────
addMoreZone.addEventListener('dragover', e => { e.preventDefault(); addMoreZone.classList.add('drag-over'); });
addMoreZone.addEventListener('dragleave', () => addMoreZone.classList.remove('drag-over'));
addMoreZone.addEventListener('drop', async e => {
  e.preventDefault(); addMoreZone.classList.remove('drag-over');
  if (e.dataTransfer.files.length) await loadFiles(e.dataTransfer.files, true);
});
document.getElementById('addMoreBtn').addEventListener('click', () => addMoreInput.click());
addMoreInput.addEventListener('change', async e => {
  if (e.target.files.length) await loadFiles(e.target.files, true);
  addMoreInput.value = '';
});

showToast('Ready — drop one or more PDFs to begin');