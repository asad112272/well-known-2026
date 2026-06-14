
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let pdfDoc      = null;
let currentFile = null;
let totalPages  = 0;

// rotations[i] = cumulative rotation for page i+1 (0|90|180|270)
let rotations   = [];
let origSizes   = []; // [{w,h}] in points at scale=1, index 0-based

// Selection
let selected    = new Set();

// Thumbnail cache: index → dataURL (at rotation 0)
const thumbCache = {};

// Undo / Redo stacks — each entry is a snapshot of rotations array
let undoStack   = [];
let redoStack   = [];

// ── DOM ───────────────────────────────────────────────────────────────────────
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const pagesGrid         = document.getElementById('pagesGrid');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const progressFill      = document.querySelector('.progress-circle .fill');
const rotateAnotherBtn  = document.getElementById('rotateAnotherBtn');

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

function snapshot() {
  undoStack.push([...rotations]);
  redoStack = [];
  updateHistoryUI();
}

function updateHistoryUI() {
  document.getElementById('undoBtn').disabled = undoStack.length === 0;
  document.getElementById('redoBtn').disabled = redoStack.length === 0;
  const n = undoStack.length;
  document.getElementById('historyInfo').textContent =
    n === 0 ? 'No changes yet' : `${n} change${n > 1 ? 's' : ''} (undoable)`;
}

function updateStats() {
  const rotated = rotations.filter(r => r !== 0).length;
  document.getElementById('rotatedCountDisplay').textContent = rotated;
  document.getElementById('selCountDisplay').textContent     = selected.size;
  document.getElementById('selBarText').textContent =
    selected.size === 0
      ? 'Click thumbnails to select pages'
      : `${selected.size} page${selected.size > 1 ? 's' : ''} selected`;
}

// ── Thumbnail rendering ───────────────────────────────────────────────────────
async function getThumb(idx) {
  if (thumbCache[idx]) return thumbCache[idx];
  const page = await pdfDoc.getPage(idx + 1);
  const vp   = page.getViewport({ scale: 0.45 });
  const c    = document.createElement('canvas');
  c.width = vp.width; c.height = vp.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  thumbCache[idx] = c.toDataURL('image/jpeg', 0.75);
  return thumbCache[idx];
}

// ── Grid builder ─────────────────────────────────────────────────────────────
function buildGrid() {
  pagesGrid.innerHTML = '';

  for (let i = 0; i < totalPages; i++) {
    const rot = rotations[i];
    const card = document.createElement('div');
    card.className = 'page-card' + (selected.has(i) ? ' selected' : '');
    card.dataset.idx = i;

    // Selection checkbox
    const chk = document.createElement('div');
    chk.className = 'page-check';
    chk.innerHTML = '<i class="fas fa-check"></i>';
    card.appendChild(chk);

    // Thumb area
    const thumb = document.createElement('div');
    thumb.className = 'page-thumb';
    thumb.innerHTML = `<div class="thumb-loading"><i class="fas fa-circle-notch fa-spin" style="color:#fca5a5;font-size:1.1rem"></i></div>`;

    const inner = document.createElement('div');
    inner.className = 'thumb-inner';
    inner.style.transform = `rotate(${rot}deg)`;
    // When rotated 90/270 we scale down so it fits
    if (rot === 90 || rot === 270) inner.style.scale = '0.72';

    const img = new Image();
    img.draggable = false;
    img.style.cssText = 'width:88%;height:88%;object-fit:contain;display:none;pointer-events:none;border-radius:3px;box-shadow:0 2px 8px rgba(0,0,0,.12)';
    inner.appendChild(img);
    thumb.appendChild(inner);

    getThumb(i).then(url => {
      img.src = url;
      img.style.display = 'block';
      const ld = thumb.querySelector('.thumb-loading');
      if (ld) ld.remove();
    });

    card.appendChild(thumb);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'page-footer';

    const top = document.createElement('div');
    top.className = 'page-footer-top';

    const numSpan = document.createElement('span');
    numSpan.className = 'page-num';
    numSpan.textContent = `Page ${i + 1}`;

    const badge = document.createElement('span');
    badge.className = 'rotation-badge' + (rot === 0 ? ' zero' : '');
    badge.textContent = rot + '°';
    badge.dataset.idx = i;

    top.appendChild(numSpan);
    top.appendChild(badge);
    footer.appendChild(top);

    // Per-card rotate buttons
    const btns = document.createElement('div');
    btns.className = 'card-rotate-btns';

    const mkBtn = (icon, label, deg, isReset) => {
      const b = document.createElement('button');
      b.className = 'card-rot-btn' + (isReset ? ' reset' : '');
      b.title = label;
      b.innerHTML = `<i class="${icon}"></i>`;
      b.addEventListener('click', e => {
        e.stopPropagation();
        snapshot();
        if (isReset) {
          rotations[i] = 0;
        } else {
          rotations[i] = (rotations[i] + deg + 360) % 360;
        }
        refreshCard(i);
        updateStats();
      });
      return b;
    };

    btns.appendChild(mkBtn('fas fa-undo', 'Rotate 90° CCW', -90, false));
    btns.appendChild(mkBtn('fas fa-redo', 'Rotate 90° CW',   90, false));
    btns.appendChild(mkBtn('fas fa-sync-alt', 'Rotate 180°', 180, false));
    btns.appendChild(mkBtn('fas fa-times', 'Reset to 0°',    0,  true));

    footer.appendChild(btns);
    card.appendChild(footer);

    // Click card to select
    card.addEventListener('click', e => {
      if (e.target.closest('.card-rot-btn')) return;
      toggleSelect(i);
    });

    pagesGrid.appendChild(card);
  }

  updateStats();
}

// Refresh a single card's visual without full rebuild
function refreshCard(i) {
  const card  = pagesGrid.querySelector(`.page-card[data-idx="${i}"]`);
  if (!card) return;
  const rot   = rotations[i];
  const inner = card.querySelector('.thumb-inner');
  if (inner) {
    inner.style.transform = `rotate(${rot}deg)`;
    inner.style.scale = (rot === 90 || rot === 270) ? '0.72' : '1';
  }
  const badge = card.querySelector('.rotation-badge');
  if (badge) {
    badge.textContent = rot + '°';
    badge.className   = 'rotation-badge' + (rot === 0 ? ' zero' : '');
  }
}

function refreshAllCards() {
  for (let i = 0; i < totalPages; i++) refreshCard(i);
  updateStats();
}

// ── Selection ─────────────────────────────────────────────────────────────────
function toggleSelect(i) {
  selected.has(i) ? selected.delete(i) : selected.add(i);
  const card = pagesGrid.querySelector(`.page-card[data-idx="${i}"]`);
  if (card) card.classList.toggle('selected', selected.has(i));
  updateStats();
}

function selectAll()   {
  selected = new Set(Array.from({length: totalPages}, (_, i) => i));
  pagesGrid.querySelectorAll('.page-card').forEach(c => c.classList.add('selected'));
  updateStats();
}
function deselectAll() {
  selected.clear();
  pagesGrid.querySelectorAll('.page-card').forEach(c => c.classList.remove('selected'));
  updateStats();
}

function selectOdd() {
  selected.clear();
  for (let i = 0; i < totalPages; i += 2) selected.add(i);
  pagesGrid.querySelectorAll('.page-card').forEach(c => {
    c.classList.toggle('selected', selected.has(parseInt(c.dataset.idx)));
  });
  updateStats(); showToast(`Selected ${selected.size} odd page(s)`);
}

function selectEven() {
  selected.clear();
  for (let i = 1; i < totalPages; i += 2) selected.add(i);
  pagesGrid.querySelectorAll('.page-card').forEach(c => {
    c.classList.toggle('selected', selected.has(parseInt(c.dataset.idx)));
  });
  updateStats(); showToast(`Selected ${selected.size} even page(s)`);
}

function selectByOrientation(portrait) {
  selected.clear();
  origSizes.forEach((sz, i) => {
    const isPortrait = sz.h >= sz.w;
    if (portrait === isPortrait) selected.add(i);
  });
  pagesGrid.querySelectorAll('.page-card').forEach(c => {
    c.classList.toggle('selected', selected.has(parseInt(c.dataset.idx)));
  });
  updateStats();
  showToast(`Selected ${selected.size} ${portrait ? 'portrait' : 'landscape'} page(s)`);
}

// ── Rotation actions ──────────────────────────────────────────────────────────
function rotateIndices(indices, deg) {
  if (!indices.length) { showToast('No pages selected', true); return; }
  snapshot();
  indices.forEach(i => { rotations[i] = (rotations[i] + deg + 360) % 360; });
  refreshAllCards();
  showToast(`Rotated ${indices.length} page${indices.length > 1 ? 's' : ''} by ${deg > 0 ? '+' : ''}${deg}°`);
}

function resetIndices(indices) {
  if (!indices.length) { showToast('No pages selected', true); return; }
  snapshot();
  indices.forEach(i => { rotations[i] = 0; });
  refreshAllCards();
  showToast(`Reset ${indices.length} page${indices.length > 1 ? 's' : ''} to 0°`);
}

function rotateSelected(deg)  { rotateIndices([...selected], deg); }
function resetSelected()      { resetIndices([...selected]); }
function rotateAll(deg)       { rotateIndices(Array.from({length: totalPages}, (_, i) => i), deg); }
function resetAll()           { resetIndices(Array.from({length: totalPages}, (_, i) => i)); }

// ── Undo / Redo ───────────────────────────────────────────────────────────────
document.getElementById('undoBtn').addEventListener('click', () => {
  if (!undoStack.length) return;
  redoStack.push([...rotations]);
  rotations = undoStack.pop();
  refreshAllCards(); updateHistoryUI();
  showToast('Undo');
});
document.getElementById('redoBtn').addEventListener('click', () => {
  if (!redoStack.length) return;
  undoStack.push([...rotations]);
  rotations = redoStack.pop();
  refreshAllCards(); updateHistoryUI();
  showToast('Redo');
});

// ── Toolbar wiring ────────────────────────────────────────────────────────────
document.getElementById('selectAllBtn').addEventListener('click',   selectAll);
document.getElementById('deselectAllBtn').addEventListener('click', deselectAll);
document.getElementById('rotSelCWBtn').addEventListener('click',    () => rotateSelected(90));
document.getElementById('rotSelCCWBtn').addEventListener('click',   () => rotateSelected(-90));
document.getElementById('rotSel180Btn').addEventListener('click',   () => rotateSelected(180));
document.getElementById('resetSelBtn').addEventListener('click',    resetSelected);

// Sidebar
document.getElementById('sb-cw-sel').addEventListener('click',    () => rotateSelected(90));
document.getElementById('sb-ccw-sel').addEventListener('click',   () => rotateSelected(-90));
document.getElementById('sb-180-sel').addEventListener('click',   () => rotateSelected(180));
document.getElementById('sb-reset-sel').addEventListener('click', resetSelected);
document.getElementById('sb-cw-all').addEventListener('click',    () => rotateAll(90));
document.getElementById('sb-ccw-all').addEventListener('click',   () => rotateAll(-90));
document.getElementById('sb-180-all').addEventListener('click',   () => rotateAll(180));
document.getElementById('sb-reset-all').addEventListener('click', resetAll);

// Smart selection
document.getElementById('selOddBtn').addEventListener('click',       selectOdd);
document.getElementById('selEvenBtn').addEventListener('click',      selectEven);
document.getElementById('selPortraitBtn').addEventListener('click',  () => selectByOrientation(true));
document.getElementById('selLandscapeBtn').addEventListener('click', () => selectByOrientation(false));

// ── PDF Loading ───────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  document.getElementById('fileNameDisplay').textContent = file.name;
  const buf = await file.arrayBuffer();
  pdfDoc     = await pdfjsLib.getDocument({ data: buf }).promise;
  totalPages = pdfDoc.numPages;
  rotations  = new Array(totalPages).fill(0);
  origSizes  = [];
  selected.clear();
  undoStack  = []; redoStack = [];
  Object.keys(thumbCache).forEach(k => delete thumbCache[k]);

  document.getElementById('pageCountDisplay').textContent = totalPages;

  // Preload original page sizes (scale=1)
  for (let i = 0; i < totalPages; i++) {
    const p  = await pdfDoc.getPage(i + 1);
    const vp = p.getViewport({ scale: 1 });
    origSizes.push({ w: vp.width, h: vp.height });
  }

  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  rotateAnotherBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  updateHistoryUI();
  buildGrid();
  showToast(`Loaded ${totalPages} page(s) — rotate pages and export`);
}

async function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  await loadPDF(file);
}

// ── Export ────────────────────────────────────────────────────────────────────
document.getElementById('exportBtn').addEventListener('click', async () => {
  const exportBtn = document.getElementById('exportBtn');
  exportBtn.disabled = true;
  progressArea.classList.remove('hidden');
  updateProgress(0, 'Preparing…');

  const scale   = parseFloat(document.getElementById('scaleSelect').value);
  const quality = parseFloat(document.getElementById('qualitySelect').value);

  try {
    const buf   = await currentFile.arrayBuffer();
    const hiDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let i = 0; i < totalPages; i++) {
      updateProgress(Math.round(((i + 1) / totalPages) * 90), `Rendering page ${i + 1} of ${totalPages}…`);

      const rot  = rotations[i];
      const page = await hiDoc.getPage(i + 1);
      const vp   = page.getViewport({ scale, rotation: rot });

      const c   = document.createElement('canvas');
      c.width   = vp.width; c.height = vp.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const imgData = c.toDataURL('image/jpeg', quality);
      const wMm = +(c.width  * 0.2646).toFixed(2);
      const hMm = +(c.height * 0.2646).toFixed(2);
      const orient = c.width >= c.height ? 'l' : 'p';

      if (i === 0) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [wMm, hMm], compress: true });
      } else {
        pdf.addPage([wMm, hMm], orient);
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');
    }

    updateProgress(97, 'Writing PDF…');
    const blob  = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
    const url   = URL.createObjectURL(blob);
    const fname = currentFile.name.replace(/\.pdf$/i, '_rotated.pdf');
    const a = document.createElement('a'); a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    updateProgress(100, 'Done!');
    setTimeout(() => progressArea.classList.add('hidden'), 1500);
    rotateAnotherBtn.classList.remove('hidden');
    const changed = rotations.filter(r => r !== 0).length;
    showToast(`Exported — ${changed} page${changed !== 1 ? 's' : ''} rotated`);

  } catch (err) {
    console.error(err);
    showToast('Export failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    exportBtn.disabled = false;
  }
});

// ── Rotate Another ────────────────────────────────────────────────────────────
rotateAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; currentFile = null;
  rotations = []; origSizes = []; selected.clear();
  undoStack = []; redoStack = [];
  Object.keys(thumbCache).forEach(k => delete thumbCache[k]);
  pagesGrid.innerHTML = '';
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

showToast('PDF Rotate Tool ready — drop a PDF to begin');