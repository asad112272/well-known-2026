
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let pdfDoc       = null;
let currentFile  = null;
let currentPage  = 1;
let totalPages   = 0;
let previewScale = 1.5;
let redactColor  = '#1a1a1a';

/**
 * pageRedactions: { [pageNum]: Array<{x, y, w, h}> }
 * All values are fractions (0..1) of page width/height so they survive any scale.
 */
let pageRedactions = {};

// Drawing state
let isDrawing  = false;
let drawStart  = { x: 0, y: 0 };

// ── DOM refs ──────────────────────────────────────────────────────────────────
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const canvasWrap        = document.getElementById('canvasWrap');
const pageCanvas        = document.getElementById('pageCanvas');
const redactOverlay     = document.getElementById('redactOverlay');
const drawGhost         = document.getElementById('drawGhost');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const progressFill      = document.querySelector('.progress-circle .fill');
const redactAnotherBtn  = document.getElementById('redactAnotherBtn');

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
  let totalR = 0, pagesWithR = 0;
  for (const pg in pageRedactions) {
    const n = pageRedactions[pg].length;
    totalR += n;
    if (n > 0) pagesWithR++;
  }
  document.getElementById('totalRedactDisplay').textContent = totalR;
  document.getElementById('pagesWithRedact').textContent    = pagesWithR;
  const cur = (pageRedactions[currentPage] || []).length;
  document.getElementById('pageRedactCount').textContent =
    `${cur} redaction${cur !== 1 ? 's' : ''} on this page`;
}

// ── Overlay / Box Rendering ───────────────────────────────────────────────────
function renderOverlay() {
  redactOverlay.innerHTML = '';
  const cw = pageCanvas.offsetWidth  || pageCanvas.width;
  const ch = pageCanvas.offsetHeight || pageCanvas.height;
  const rects = pageRedactions[currentPage] || [];

  rects.forEach((r, idx) => {
    // Convert fractions → px
    const px = r.x * cw, py = r.y * ch;
    const pw = r.w * cw, ph = r.h * ch;

    const box = document.createElement('div');
    box.className = 'redact-rect';
    box.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`;

    const inner = document.createElement('div');
    inner.className = 'inner';
    inner.style.background = r.color || redactColor;
    box.appendChild(inner);

    const del = document.createElement('div');
    del.className = 'delete-btn';
    del.innerHTML = '<i class="fas fa-times"></i>';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      pageRedactions[currentPage].splice(idx, 1);
      renderOverlay();
      updateStats();
    });
    box.appendChild(del);

    redactOverlay.appendChild(box);
  });

  updateStats();
}

// ── Canvas pointer helpers ────────────────────────────────────────────────────
function getCanvasPos(e) {
  const rect = pageCanvas.getBoundingClientRect();
  const cl = e.touches ? e.touches[0].clientX : e.clientX;
  const ct = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: cl - rect.left, y: ct - rect.top };
}

// ── Drawing ───────────────────────────────────────────────────────────────────
canvasWrap.addEventListener('mousedown', startDraw);
canvasWrap.addEventListener('touchstart', startDraw, { passive: false });

function startDraw(e) {
  e.preventDefault();
  const target = e.target;
  // If clicking on an existing redaction or delete button — don't start drawing
  if (target.closest('.redact-rect')) return;
  isDrawing = true;
  drawStart = getCanvasPos(e);
  drawGhost.style.cssText = `display:block;left:${drawStart.x}px;top:${drawStart.y}px;width:0;height:0`;
}

window.addEventListener('mousemove', onDraw);
window.addEventListener('touchmove', onDraw, { passive: false });
function onDraw(e) {
  if (!isDrawing) return;
  e.preventDefault();
  const pos = getCanvasPos(e);
  const x = Math.min(drawStart.x, pos.x);
  const y = Math.min(drawStart.y, pos.y);
  const w = Math.abs(pos.x - drawStart.x);
  const h = Math.abs(pos.y - drawStart.y);
  drawGhost.style.cssText = `display:block;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
}

window.addEventListener('mouseup', endDraw);
window.addEventListener('touchend', endDraw);
function endDraw(e) {
  if (!isDrawing) return;
  isDrawing = false;
  drawGhost.style.display = 'none';

  const pos = getCanvasPos(e.changedTouches ? { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY } : e);
  const cw = pageCanvas.offsetWidth  || pageCanvas.width;
  const ch = pageCanvas.offsetHeight || pageCanvas.height;

  let rx = Math.min(drawStart.x, pos.x);
  let ry = Math.min(drawStart.y, pos.y);
  let rw = Math.abs(pos.x - drawStart.x);
  let rh = Math.abs(pos.y - drawStart.y);

  // Ignore tiny accidental clicks
  if (rw < 8 || rh < 8) return;

  // Clamp to canvas bounds
  rx = Math.max(0, rx); ry = Math.max(0, ry);
  rw = Math.min(rw, cw - rx); rh = Math.min(rh, ch - ry);

  if (!pageRedactions[currentPage]) pageRedactions[currentPage] = [];
  pageRedactions[currentPage].push({
    x: rx / cw, y: ry / ch, w: rw / cw, h: rh / ch,
    color: redactColor
  });
  renderOverlay();
}

// ── Page Rendering ────────────────────────────────────────────────────────────
async function renderPage(pg) {
  currentPage = pg;
  document.getElementById('curPageNum').textContent = pg;
  document.getElementById('prevBtn').disabled = pg <= 1;
  document.getElementById('nextBtn').disabled = pg >= totalPages;

  const page = await pdfDoc.getPage(pg);
  const vp   = page.getViewport({ scale: previewScale });
  pageCanvas.width  = vp.width;
  pageCanvas.height = vp.height;
  const ctx = pageCanvas.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;

  renderOverlay();
}

// ── PDF Loading ───────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  document.getElementById('fileNameDisplay').textContent = file.name;
  const buf = await file.arrayBuffer();
  pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
  totalPages = pdfDoc.numPages;
  pageRedactions = {};
  document.getElementById('pageCountDisplay').textContent = totalPages;
  document.getElementById('totalPagesEl').textContent     = totalPages;
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  redactAnotherBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  await renderPage(1);
  showToast(`Loaded ${totalPages} page(s) — draw boxes to redact content`);
}

async function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  await loadPDF(file);
}

// ── Color picker ──────────────────────────────────────────────────────────────
document.getElementById('colorRow').addEventListener('click', (e) => {
  const swatch = e.target.closest('.color-swatch');
  if (!swatch) return;
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  swatch.classList.add('active');
  redactColor = swatch.dataset.color;
  showToast(`Redaction color set`);
});

// ── Page actions ──────────────────────────────────────────────────────────────
function clearCurrentPage() {
  pageRedactions[currentPage] = [];
  renderOverlay();
  showToast('Cleared all redactions on this page');
}

document.getElementById('clearPageBtn').addEventListener('click',  clearCurrentPage);
document.getElementById('clearPageBtn2').addEventListener('click', clearCurrentPage);

document.getElementById('clearAllBtn').addEventListener('click', () => {
  if (!confirm('Remove all redactions from every page?')) return;
  pageRedactions = {};
  renderOverlay();
  showToast('All redactions cleared');
});

document.getElementById('copyToAllBtn').addEventListener('click', () => {
  const src = pageRedactions[currentPage];
  if (!src || src.length === 0) { showToast('No redactions on this page to copy', true); return; }
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) continue;
    pageRedactions[i] = src.map(r => ({ ...r }));
  }
  updateStats();
  showToast(`Copied ${src.length} redaction(s) to all ${totalPages} pages`);
});

// ── Page Navigation ───────────────────────────────────────────────────────────
document.getElementById('prevBtn').addEventListener('click', async () => {
  if (currentPage > 1) await renderPage(currentPage - 1);
});
document.getElementById('nextBtn').addEventListener('click', async () => {
  if (currentPage < totalPages) await renderPage(currentPage + 1);
});

// ── Export Redacted PDF ───────────────────────────────────────────────────────
document.getElementById('exportBtn').addEventListener('click', async () => {
  const totalR = Object.values(pageRedactions).reduce((s, a) => s + a.length, 0);
  if (totalR === 0) { showToast('Draw at least one redaction box first', true); return; }

  const exportBtn = document.getElementById('exportBtn');
  exportBtn.disabled = true;
  progressArea.classList.remove('hidden');
  updateProgress(0, 'Preparing pages…');

  const scale   = parseFloat(document.getElementById('scaleSelect').value);
  const quality = parseFloat(document.getElementById('qualitySelect').value);

  try {
    const buf   = await currentFile.arrayBuffer();
    const hiDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let pg = 1; pg <= totalPages; pg++) {
      updateProgress(Math.round((pg / totalPages) * 90), `Processing page ${pg} of ${totalPages}…`);

      const page = await hiDoc.getPage(pg);
      const vp   = page.getViewport({ scale });
      const c    = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      // Burn redactions into canvas
      const rects = pageRedactions[pg] || [];
      rects.forEach(r => {
        ctx.fillStyle = r.color || '#1a1a1a';
        ctx.fillRect(
          Math.round(r.x * c.width),
          Math.round(r.y * c.height),
          Math.round(r.w * c.width),
          Math.round(r.h * c.height)
        );
      });

      const imgData = c.toDataURL('image/jpeg', quality);
      const wMm = +(c.width  * 0.2646).toFixed(2);
      const hMm = +(c.height * 0.2646).toFixed(2);
      const orient = c.width > c.height ? 'l' : 'p';

      if (pg === 1) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [wMm, hMm], compress: true });
      } else {
        pdf.addPage([wMm, hMm], orient);
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');
    }

    updateProgress(97, 'Writing PDF…');
    const blob  = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
    const url   = URL.createObjectURL(blob);
    const fname = currentFile.name.replace(/\.pdf$/i, '_redacted.pdf');
    const a = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);

    updateProgress(100, 'Done!');
    setTimeout(() => progressArea.classList.add('hidden'), 1500);
    redactAnotherBtn.classList.remove('hidden');
    showToast(`Redacted PDF exported — ${totalR} redaction(s) burned in`);

  } catch (err) {
    console.error(err);
    showToast('Export failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    exportBtn.disabled = false;
  }
});

// ── Redact Another ────────────────────────────────────────────────────────────
redactAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; currentFile = null; pageRedactions = {};
  pageCanvas.width = 0; pageCanvas.height = 0;
  redactOverlay.innerHTML = '';
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  showToast('Ready for a new PDF file');
});

// ── File Input / Drop Zone ────────────────────────────────────────────────────
dropZone.addEventListener('dragover',  e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', ()  => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async e => {
  e.preventDefault(); dropZone.classList.remove('drag-over');
  if (e.dataTransfer.files.length) await handleFile(e.dataTransfer.files[0]);
});
document.getElementById('selectFilesBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async e => {
  if (e.target.files.length) await handleFile(e.target.files[0]);
  fileInput.value = '';
});

showToast('PDF Redact Tool ready — drop a PDF to begin');