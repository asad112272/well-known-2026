
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let pdfDoc       = null;
let currentFile  = null;
let currentPage  = 1;
let totalPages   = 0;
let previewScale = 1.5;

// activeSigDataURL: the current signature ready to be placed
let activeSigDataURL = null;

// Placed sigs per page: { [pageNum]: [{x,y,w,h,dataURL}] }
// x,y,w,h are fractions (0..1) of page dimensions
let pageSigs = {};

// Interaction state for placed sig boxes
let dragState   = null; // { box, sigIdx, startX, startY, origX, origY }
let resizeState = null; // { box, sigIdx, startX, startY, origW, origH, origX, origY }
let selectedBox = null;

// Signature canvas drawing state
let sigDrawing  = false;
let penColor    = '#1a1a1a';
let penSize     = 3;
let typeFont    = "'Dancing Script', cursive";
let typeColor   = '#1a1a1a';
let sigImageDataURL = null;

// ── DOM refs ──────────────────────────────────────────────────────────────────
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const canvasWrap        = document.getElementById('canvasWrap');
const pageCanvas        = document.getElementById('pageCanvas');
const sigOverlay        = document.getElementById('sigOverlay');
const placeGhost        = document.getElementById('placeGhost');
const placeGhostImg     = document.getElementById('placeGhostImg');
const sigCanvas         = document.getElementById('sigCanvas');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const progressFill      = document.querySelector('.progress-circle .fill');
const signAnotherBtn    = document.getElementById('signAnotherBtn');
const typeSigInput      = document.getElementById('typeSigInput');
const typePreview       = document.getElementById('typePreview');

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
  let total = 0, pages = 0;
  for (const pg in pageSigs) {
    const n = pageSigs[pg].length;
    total += n; if (n > 0) pages++;
  }
  document.getElementById('totalSigsDisplay').textContent = total;
  document.getElementById('pagesSigsDisplay').textContent = pages;
}

// ── Tab switching ─────────────────────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
  });
});

// ── Signature Draw Canvas ─────────────────────────────────────────────────────
const sigCtx = sigCanvas.getContext('2d');
sigCtx.strokeStyle = penColor;
sigCtx.lineWidth   = penSize;
sigCtx.lineCap     = 'round';
sigCtx.lineJoin    = 'round';
let lastPt = null;

function resizeSigCanvas() {
  const w = sigCanvas.parentElement.clientWidth;
  if (w < 10) return;
  const ratio = window.devicePixelRatio || 1;
  sigCanvas.width  = w * ratio;
  sigCanvas.height = 130 * ratio;
  sigCanvas.style.width  = w + 'px';
  sigCanvas.style.height = '130px';
  sigCtx.scale(ratio, ratio);
  sigCtx.strokeStyle = penColor;
  sigCtx.lineWidth   = penSize;
  sigCtx.lineCap     = 'round';
  sigCtx.lineJoin    = 'round';
}
window.addEventListener('resize', resizeSigCanvas);
setTimeout(resizeSigCanvas, 100);

function getSigCanvasPos(e) {
  const rect = sigCanvas.getBoundingClientRect();
  const cl = e.touches ? e.touches[0].clientX : e.clientX;
  const ct = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: cl - rect.left, y: ct - rect.top };
}

sigCanvas.addEventListener('mousedown', e => { sigDrawing = true; lastPt = getSigCanvasPos(e); sigCtx.beginPath(); sigCtx.moveTo(lastPt.x, lastPt.y); sigCanvas.classList.add('has-ink'); });
sigCanvas.addEventListener('touchstart', e => { e.preventDefault(); sigDrawing = true; lastPt = getSigCanvasPos(e); sigCtx.beginPath(); sigCtx.moveTo(lastPt.x, lastPt.y); sigCanvas.classList.add('has-ink'); }, { passive: false });

window.addEventListener('mousemove', e => {
  if (!sigDrawing) return;
  const p = getSigCanvasPos(e);
  sigCtx.strokeStyle = penColor; sigCtx.lineWidth = penSize;
  sigCtx.lineTo(p.x, p.y); sigCtx.stroke();
  sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y);
  lastPt = p;
});
window.addEventListener('touchmove', e => {
  if (!sigDrawing) return;
  e.preventDefault();
  const p = getSigCanvasPos(e);
  sigCtx.strokeStyle = penColor; sigCtx.lineWidth = penSize;
  sigCtx.lineTo(p.x, p.y); sigCtx.stroke();
  sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y);
  lastPt = p;
}, { passive: false });

window.addEventListener('mouseup',  () => { sigDrawing = false; lastPt = null; });
window.addEventListener('touchend', () => { sigDrawing = false; lastPt = null; });

document.getElementById('clearSigCanvasBtn').addEventListener('click', () => {
  sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  sigCanvas.classList.remove('has-ink');
});

// Pen color swatches
document.getElementById('penColorRow').addEventListener('click', e => {
  const sw = e.target.closest('.color-swatch');
  if (!sw) return;
  document.querySelectorAll('#penColorRow .color-swatch').forEach(s => s.classList.remove('active'));
  sw.classList.add('active');
  penColor = sw.dataset.color;
});

// Pen size buttons
document.querySelectorAll('.pen-size-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pen-size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    penSize = parseInt(btn.dataset.size);
  });
});

// Use drawn signature
document.getElementById('useDrawSigBtn').addEventListener('click', () => {
  if (!sigCanvas.classList.contains('has-ink')) { showToast('Please draw your signature first', true); return; }
  // Trim whitespace and export
  const trimmed = trimCanvas(sigCanvas);
  activeSigDataURL = trimmed;
  setActiveSig(trimmed);
  showToast('Signature ready — click on the PDF page to place it');
});

function trimCanvas(canvas) {
  // Create a trimmed copy of the signature canvas (remove blank edges)
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (data[idx + 3] > 10) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  const pad = 6;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(w, maxX + pad); maxY = Math.min(h, maxY + pad);
  const tw = maxX - minX, th = maxY - minY;
  if (tw <= 0 || th <= 0) return canvas.toDataURL('image/png');
  const out = document.createElement('canvas');
  out.width = tw; out.height = th;
  out.getContext('2d').drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
  return out.toDataURL('image/png');
}

// ── Type Signature ────────────────────────────────────────────────────────────
typeSigInput.addEventListener('input', updateTypePreview);
document.getElementById('fontRow').addEventListener('click', e => {
  const chip = e.target.closest('.font-chip');
  if (!chip) return;
  document.querySelectorAll('.font-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  typeFont = chip.dataset.font;
  updateTypePreview();
});
document.getElementById('typeColorRow').addEventListener('click', e => {
  const sw = e.target.closest('.color-swatch');
  if (!sw) return;
  document.querySelectorAll('#typeColorRow .color-swatch').forEach(s => s.classList.remove('active'));
  sw.classList.add('active');
  typeColor = sw.dataset.color;
  updateTypePreview();
});

function updateTypePreview() {
  const text = typeSigInput.value || 'Your signature';
  typePreview.style.fontFamily = typeFont;
  typePreview.style.color = typeColor;
  typePreview.textContent = text;
}

document.getElementById('useTypeSigBtn').addEventListener('click', () => {
  const text = typeSigInput.value.trim();
  if (!text) { showToast('Please type your name or initials first', true); return; }
  // Render typed sig to canvas
  const c = document.createElement('canvas');
  c.width = 500; c.height = 120;
  const cx = c.getContext('2d');
  cx.font = `80px ${typeFont}`;
  cx.fillStyle = typeColor;
  cx.textBaseline = 'middle';
  const tw = cx.measureText(text).width;
  // Resize canvas to fit
  c.width  = Math.min(tw + 30, 500);
  c.height = 100;
  cx.font  = `70px ${typeFont}`;
  cx.fillStyle = typeColor;
  cx.textBaseline = 'middle';
  cx.fillText(text, 10, 50);
  const url = c.toDataURL('image/png');
  activeSigDataURL = url;
  setActiveSig(url);
  showToast('Signature ready — click on the PDF page to place it');
});

// ── Image Signature ───────────────────────────────────────────────────────────
const imgDropZone   = document.getElementById('imgDropZone');
const sigImageInput = document.getElementById('sigImageInput');
const imgPreviewWrap = document.getElementById('imgPreviewWrap');
const imgPreview    = document.getElementById('imgPreview');

imgDropZone.addEventListener('click', () => sigImageInput.click());
imgDropZone.addEventListener('dragover', e => { e.preventDefault(); imgDropZone.classList.add('drag-over'); });
imgDropZone.addEventListener('dragleave', () => imgDropZone.classList.remove('drag-over'));
imgDropZone.addEventListener('drop', e => { e.preventDefault(); imgDropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) loadSigImage(e.dataTransfer.files[0]); });
sigImageInput.addEventListener('change', e => { if (e.target.files[0]) loadSigImage(e.target.files[0]); sigImageInput.value = ''; });

function loadSigImage(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    sigImageDataURL = ev.target.result;
    imgPreview.src  = ev.target.result;
    imgPreviewWrap.classList.remove('hidden');
    imgDropZone.style.display = 'none';
    document.getElementById('useImgSigBtn').disabled = false;
  };
  reader.readAsDataURL(file);
}
document.getElementById('clearImgBtn').addEventListener('click', () => {
  sigImageDataURL = null; imgPreviewWrap.classList.add('hidden');
  imgDropZone.style.display = ''; document.getElementById('useImgSigBtn').disabled = true;
});
document.getElementById('useImgSigBtn').addEventListener('click', () => {
  if (!sigImageDataURL) { showToast('Upload an image first', true); return; }
  activeSigDataURL = sigImageDataURL;
  setActiveSig(sigImageDataURL);
  showToast('Signature ready — click on the PDF page to place it');
});

// ── Active Signature UI ───────────────────────────────────────────────────────
function setActiveSig(dataURL) {
  activeSigDataURL = dataURL;
  document.getElementById('activeSigImg').src = dataURL;
  document.getElementById('activeSigThumb').classList.remove('hidden');
  document.getElementById('noSigMsg').classList.add('hidden');
  document.getElementById('hasSigMsg').classList.remove('hidden');
  placeGhostImg.src = dataURL;
  placeGhost.style.display = 'none';
  document.getElementById('canvasHintText').textContent = 'Click on the PDF page to place your signature';
}

// ── Ghost tracking on canvas ──────────────────────────────────────────────────
const DEFAULT_SIG_W = 180; // px on canvas (preview scale)
const DEFAULT_SIG_H = 60;

canvasWrap.addEventListener('mousemove', e => {
  if (!activeSigDataURL) return;
  const pos = getCanvasPos(e);
  placeGhost.style.cssText = `display:block;left:${pos.x - DEFAULT_SIG_W/2}px;top:${pos.y - DEFAULT_SIG_H/2}px;width:${DEFAULT_SIG_W}px;height:${DEFAULT_SIG_H}px`;
});
canvasWrap.addEventListener('mouseleave', () => { placeGhost.style.display = 'none'; });

// ── Place signature on click ──────────────────────────────────────────────────
canvasWrap.addEventListener('click', e => {
  if (!activeSigDataURL) return;
  if (e.target.closest('.sig-box')) return; // clicking existing box
  const pos = getCanvasPos(e);
  const cw  = pageCanvas.offsetWidth  || pageCanvas.width;
  const ch  = pageCanvas.offsetHeight || pageCanvas.height;

  const sw = DEFAULT_SIG_W, sh = DEFAULT_SIG_H;
  const sx = Math.max(0, Math.min(pos.x - sw/2, cw - sw));
  const sy = Math.max(0, Math.min(pos.y - sh/2, ch - sh));

  if (!pageSigs[currentPage]) pageSigs[currentPage] = [];
  pageSigs[currentPage].push({
    x: sx / cw, y: sy / ch,
    w: sw / cw, h: sh / ch,
    dataURL: activeSigDataURL
  });
  renderOverlay();
  updateStats();
  renderPlacedList();
});

// ── Overlay rendering ─────────────────────────────────────────────────────────
function renderOverlay() {
  sigOverlay.innerHTML = '';
  selectedBox = null;
  const cw = pageCanvas.offsetWidth  || pageCanvas.width;
  const ch = pageCanvas.offsetHeight || pageCanvas.height;
  const sigs = pageSigs[currentPage] || [];

  sigs.forEach((s, idx) => {
    const px = s.x * cw, py = s.y * ch;
    const pw = s.w * cw, ph = s.h * ch;

    const box = document.createElement('div');
    box.className = 'sig-box';
    box.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`;

    const img = document.createElement('img');
    img.src = s.dataURL;
    box.appendChild(img);

    // Delete button
    const del = document.createElement('div');
    del.className = 'sig-delete';
    del.innerHTML = '<i class="fas fa-times"></i>';
    del.title = 'Remove';
    del.addEventListener('click', e => {
      e.stopPropagation();
      pageSigs[currentPage].splice(idx, 1);
      renderOverlay(); updateStats(); renderPlacedList();
    });
    box.appendChild(del);

    // Resize handle
    const handle = document.createElement('div');
    handle.className = 'sig-handle';
    handle.title = 'Resize';
    box.appendChild(handle);

    // ── Drag to move ─────────────────────────────────────────────────────────
    box.addEventListener('mousedown', e => {
      if (e.target === handle || e.target === del || e.target.closest('.sig-delete')) return;
      e.stopPropagation(); e.preventDefault();
      document.querySelectorAll('.sig-box').forEach(b => b.classList.remove('selected'));
      box.classList.add('selected'); selectedBox = box;
      const rect = box.getBoundingClientRect();
      dragState = {
        idx, startX: e.clientX, startY: e.clientY,
        origX: px, origY: py
      };
    });

    // ── Resize handle ─────────────────────────────────────────────────────────
    handle.addEventListener('mousedown', e => {
      e.stopPropagation(); e.preventDefault();
      resizeState = {
        idx, startX: e.clientX, startY: e.clientY,
        origW: pw, origH: ph, origX: px, origY: py
      };
    });

    sigOverlay.appendChild(box);
  });
}

// ── Drag / Resize mouse handlers ──────────────────────────────────────────────
function getCanvasPos(e) {
  const rect = pageCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

window.addEventListener('mousemove', e => {
  const cw = pageCanvas.offsetWidth  || pageCanvas.width;
  const ch = pageCanvas.offsetHeight || pageCanvas.height;

  if (dragState !== null) {
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    let nx = dragState.origX + dx;
    let ny = dragState.origY + dy;
    const sig = pageSigs[currentPage][dragState.idx];
    const pw  = sig.w * cw, ph = sig.h * ch;
    nx = Math.max(0, Math.min(nx, cw - pw));
    ny = Math.max(0, Math.min(ny, ch - ph));
    sig.x = nx / cw; sig.y = ny / ch;
    // Move DOM box directly (no full re-render for smoothness)
    const boxes = sigOverlay.querySelectorAll('.sig-box');
    if (boxes[dragState.idx]) {
      boxes[dragState.idx].style.left = nx + 'px';
      boxes[dragState.idx].style.top  = ny + 'px';
    }
  }

  if (resizeState !== null) {
    const dx = e.clientX - resizeState.startX;
    const dy = e.clientY - resizeState.startY;
    const sig = pageSigs[currentPage][resizeState.idx];
    let nw = Math.max(40, resizeState.origW + dx);
    let nh = Math.max(20, resizeState.origH + dy);
    nw = Math.min(nw, cw - resizeState.origX);
    nh = Math.min(nh, ch - resizeState.origY);
    sig.w = nw / cw; sig.h = nh / ch;
    const boxes = sigOverlay.querySelectorAll('.sig-box');
    if (boxes[resizeState.idx]) {
      boxes[resizeState.idx].style.width  = nw + 'px';
      boxes[resizeState.idx].style.height = nh + 'px';
    }
  }
});

window.addEventListener('mouseup', () => {
  dragState = resizeState = null;
});

// ── Placed list ───────────────────────────────────────────────────────────────
function renderPlacedList() {
  const list = document.getElementById('placedList');
  let total = 0;
  const items = [];
  for (const pg in pageSigs) {
    pageSigs[pg].forEach((s, idx) => {
      total++;
      items.push({ pg: parseInt(pg), idx });
    });
  }
  if (total === 0) {
    list.innerHTML = '<div style="font-size:.78rem;color:#9ca3af;text-align:center;padding:.5rem 0">None placed yet</div>';
    return;
  }
  list.innerHTML = '';
  items.forEach(({ pg, idx }) => {
    const row = document.createElement('div');
    row.className = 'placed-item';
    row.innerHTML = `
      <span><i class="fas fa-signature" style="color:#dc2626;margin-right:6px"></i>Page ${pg}, sig ${idx + 1}</span>
      <button class="placed-item-del" data-pg="${pg}" data-idx="${idx}"><i class="fas fa-times"></i></button>`;
    list.appendChild(row);
  });
  list.querySelectorAll('.placed-item-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const pg  = parseInt(btn.dataset.pg);
      const idx = parseInt(btn.dataset.idx);
      pageSigs[pg].splice(idx, 1);
      if (currentPage === pg) renderOverlay();
      updateStats(); renderPlacedList();
    });
  });
}

// ── Page navigation ───────────────────────────────────────────────────────────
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

document.getElementById('prevBtn').addEventListener('click', async () => { if (currentPage > 1) await renderPage(currentPage - 1); });
document.getElementById('nextBtn').addEventListener('click', async () => { if (currentPage < totalPages) await renderPage(currentPage + 1); });

document.getElementById('clearPageBtn').addEventListener('click', () => {
  pageSigs[currentPage] = [];
  renderOverlay(); updateStats(); renderPlacedList();
  showToast('Cleared signatures on this page');
});

// ── PDF Loading ───────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  document.getElementById('fileNameDisplay').textContent = file.name;
  const buf = await file.arrayBuffer();
  pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
  totalPages = pdfDoc.numPages;
  pageSigs = {};
  document.getElementById('pageCountDisplay').textContent = totalPages;
  document.getElementById('totalPagesEl').textContent     = totalPages;
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  signAnotherBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  await renderPage(1);
  showToast(`Loaded ${totalPages} page(s) — create a signature and click to place`);
}

async function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  await loadPDF(file);
}

// ── Export ────────────────────────────────────────────────────────────────────
document.getElementById('exportBtn').addEventListener('click', async () => {
  const total = Object.values(pageSigs).reduce((s, a) => s + a.length, 0);
  if (total === 0) { showToast('Place at least one signature first', true); return; }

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
      updateProgress(Math.round((pg / totalPages) * 90), `Rendering page ${pg} of ${totalPages}…`);

      const page = await hiDoc.getPage(pg);
      const vp   = page.getViewport({ scale });
      const c    = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      // Burn signatures
      const sigs = pageSigs[pg] || [];
      for (const s of sigs) {
        await new Promise(res => {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img,
              Math.round(s.x * c.width),
              Math.round(s.y * c.height),
              Math.round(s.w * c.width),
              Math.round(s.h * c.height)
            );
            res();
          };
          img.src = s.dataURL;
        });
      }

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
    const fname = currentFile.name.replace(/\.pdf$/i, '_signed.pdf');
    const a = document.createElement('a'); a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    updateProgress(100, 'Done!');
    setTimeout(() => progressArea.classList.add('hidden'), 1500);
    signAnotherBtn.classList.remove('hidden');
    showToast(`Signed PDF exported — ${total} signature(s) burned in`);

  } catch (err) {
    console.error(err);
    showToast('Export failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    exportBtn.disabled = false;
  }
});

// ── Sign Another ──────────────────────────────────────────────────────────────
signAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; currentFile = null; pageSigs = {};
  activeSigDataURL = null;
  pageCanvas.width = 0; pageCanvas.height = 0;
  sigOverlay.innerHTML = '';
  document.getElementById('activeSigThumb').classList.add('hidden');
  document.getElementById('noSigMsg').classList.remove('hidden');
  document.getElementById('hasSigMsg').classList.add('hidden');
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

showToast('PDF Sign Tool ready — drop a PDF to begin');