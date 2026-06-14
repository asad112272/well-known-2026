
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let pdfDoc      = null;
let currentFile = null;
let totalPages  = 0;
let currentPage = 1;

// Settings (all mm unless noted)
let targetW    = 210;   // mm
let targetH    = 297;   // mm
let fitMode    = 'fit'; // 'fit' | 'fill' | 'stretch'
let orientation = 'portrait'; // 'portrait' | 'landscape' | 'auto'
let margins    = { top: 0, bottom: 0, left: 0, right: 0 };
let bgColor    = '#ffffff';

// Page original sizes cache (in pt)
let origSizes  = {}; // { [pg]: { wPt, hPt } }
const MM_TO_PT = 2.8346;
const PT_TO_MM = 1 / MM_TO_PT;

// ── DOM ───────────────────────────────────────────────────────────────────────
const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
const editorPanel       = document.getElementById('editorPanel');
const dropZone          = document.getElementById('dropZone');
const fileInput         = document.getElementById('fileInput');
const previewInner      = document.getElementById('previewInner');
const thumbStrip        = document.getElementById('thumbStrip');
const progressArea      = document.getElementById('progressArea');
const progressMsg       = document.getElementById('progressMsg');
const progressFill      = document.querySelector('.progress-circle .fill');
const rescaleAnotherBtn = document.getElementById('rescaleAnotherBtn');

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

function fmt(mm) {
  return mm % 1 === 0 ? mm + ' mm' : mm.toFixed(1) + ' mm';
}

function resolveOutputSize(origWpt, origHpt) {
  let outW = targetW, outH = targetH; // mm

  if (orientation === 'landscape') {
    if (outW < outH) [outW, outH] = [outH, outW];
  } else if (orientation === 'portrait') {
    if (outW > outH) [outW, outH] = [outH, outW];
  } else {
    // auto — match original orientation
    const origIsLandscape = origWpt > origHpt;
    const outIsLandscape  = outW > outH;
    if (origIsLandscape && !outIsLandscape) [outW, outH] = [outH, outW];
    if (!origIsLandscape && outIsLandscape) [outW, outH] = [outH, outW];
  }
  return { outW, outH }; // mm
}

// ── Render a page to canvas with current rescale settings ─────────────────────
async function renderPageScaled(pg, renderScale, forPreview = false) {
  const page    = await pdfDoc.getPage(pg);
  const origVP  = page.getViewport({ scale: 1 });
  const origWpt = origVP.width, origHpt = origVP.height;
  origSizes[pg] = { wPt: origWpt, hPt: origHpt };

  const { outW, outH } = resolveOutputSize(origWpt, origHpt);

  // Content area in mm (subtract margins)
  const contentW = Math.max(1, outW - margins.left - margins.right);
  const contentH = Math.max(1, outH - margins.top  - margins.bottom);

  // Content area in pt
  const contentWpt = contentW * MM_TO_PT;
  const contentHpt = contentH * MM_TO_PT;

  // Scale factor from original page pt → content area pt
  let scaleX = contentWpt / origWpt;
  let scaleY = contentHpt / origHpt;
  let useScaleX, useScaleY;

  if (fitMode === 'fit') {
    const s = Math.min(scaleX, scaleY);
    useScaleX = useScaleY = s;
  } else if (fitMode === 'fill') {
    const s = Math.max(scaleX, scaleY);
    useScaleX = useScaleY = s;
  } else { // stretch
    useScaleX = scaleX;
    useScaleY = scaleY;
  }

  // Output canvas dimensions in pt
  const outWpt = outW * MM_TO_PT;
  const outHpt = outH * MM_TO_PT;

  // Scaled page size in pt
  const scaledW = origWpt * useScaleX;
  const scaledH = origHpt * useScaleY;

  // Offset to center content in the content area (margins already accounted for)
  const offsetX = margins.left * MM_TO_PT + (contentWpt - scaledW) / 2;
  const offsetY = margins.top  * MM_TO_PT + (contentHpt - scaledH) / 2;

  // For fill mode, clamp offset so content edge aligns
  const clampedOffsetX = fitMode === 'fill' ? Math.min(offsetX, margins.left * MM_TO_PT) : offsetX;
  const clampedOffsetY = fitMode === 'fill' ? Math.min(offsetY, margins.top  * MM_TO_PT) : offsetY;

  // Render the source page at high scale into a temp canvas
  const srcVP = page.getViewport({ scale: useScaleX * renderScale });
  const srcC  = document.createElement('canvas');
  srcC.width  = Math.round(origWpt * useScaleX * renderScale);
  srcC.height = Math.round(origHpt * useScaleY * renderScale);
  const srcCtx = srcC.getContext('2d');
  srcCtx.fillStyle = 'white'; srcCtx.fillRect(0, 0, srcC.width, srcC.height);

  // For non-uniform stretch we need to scale differently per axis
  if (fitMode === 'stretch' && Math.abs(useScaleX - useScaleY) > 0.001) {
    // Render at srcX scale then stretch horizontally
    const srcVP2 = page.getViewport({ scale: useScaleY * renderScale });
    const tmpC   = document.createElement('canvas');
    tmpC.width   = Math.round(origWpt * useScaleY * renderScale);
    tmpC.height  = srcC.height;
    const tmpCtx = tmpC.getContext('2d');
    tmpCtx.fillStyle = 'white'; tmpCtx.fillRect(0, 0, tmpC.width, tmpC.height);
    await page.render({ canvasContext: tmpCtx, viewport: srcVP2 }).promise;
    srcCtx.drawImage(tmpC, 0, 0, tmpC.width, tmpC.height, 0, 0, srcC.width, srcC.height);
  } else {
    await page.render({ canvasContext: srcCtx, viewport: srcVP }).promise;
  }

  // Output canvas at renderScale
  const outC   = document.createElement('canvas');
  outC.width   = Math.round(outWpt * renderScale);
  outC.height  = Math.round(outHpt * renderScale);
  const outCtx = outC.getContext('2d');
  outCtx.fillStyle = bgColor; outCtx.fillRect(0, 0, outC.width, outC.height);

  // For fill mode, clip to content area
  if (fitMode === 'fill') {
    outCtx.save();
    outCtx.rect(
      margins.left * MM_TO_PT * renderScale,
      margins.top  * MM_TO_PT * renderScale,
      contentWpt * renderScale,
      contentHpt * renderScale
    );
    outCtx.clip();
  }

  outCtx.drawImage(
    srcC, 0, 0, srcC.width, srcC.height,
    Math.round(clampedOffsetX * renderScale),
    Math.round(clampedOffsetY * renderScale),
    srcC.width, srcC.height
  );

  if (fitMode === 'fill') outCtx.restore();

  return { canvas: outC, outW, outH };
}

// ── Preview ───────────────────────────────────────────────────────────────────
let previewDebounce = null;

async function updatePreview(pg = currentPage) {
  previewInner.innerHTML = `<div style="color:#9ca3af;font-size:.88rem"><i class="fas fa-spinner fa-spin"></i> Generating preview…</div>`;

  try {
    const { canvas, outW, outH } = await renderPageScaled(pg, 0.8, true);

    // Size it for display (max 480px wide)
    const maxW   = Math.min(480, previewInner.parentElement.clientWidth - 40);
    const aspect = canvas.height / canvas.width;
    const dispW  = Math.min(maxW, canvas.width);
    const dispH  = Math.round(dispW * aspect);

    const card = document.createElement('div');
    card.className = 'page-preview-card';
    card.style.width  = dispW + 'px';
    card.style.height = dispH + 'px';

    const img = document.createElement('img');
    img.src    = canvas.toDataURL('image/jpeg', 0.85);
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block';
    card.appendChild(img);

    const badge = document.createElement('div');
    badge.className = 'size-badge';
    badge.textContent = `${outW % 1 === 0 ? outW : outW.toFixed(1)} × ${outH % 1 === 0 ? outH : outH.toFixed(1)} mm`;
    card.appendChild(badge);

    const lbl = document.createElement('div');
    lbl.className = 'page-label';
    lbl.textContent = `Page ${pg} of ${totalPages}`;
    card.appendChild(lbl);

    previewInner.innerHTML = '';
    previewInner.appendChild(card);

    // Update compare
    const orig = origSizes[pg] || {};
    const oW   = +(orig.wPt * PT_TO_MM).toFixed(1);
    const oH   = +(orig.hPt * PT_TO_MM).toFixed(1);
    document.getElementById('cmpOrigW').textContent = oW + ' mm';
    document.getElementById('cmpOrigH').textContent = oH + ' mm';
    document.getElementById('cmpOutW').textContent  = (outW % 1 === 0 ? outW : outW.toFixed(1)) + ' mm';
    document.getElementById('cmpOutH').textContent  = (outH % 1 === 0 ? outH : outH.toFixed(1)) + ' mm';
    document.getElementById('origSizeDisplay').textContent = `${oW}×${oH} mm`;
    document.getElementById('outSizeDisplay').textContent  = `${outW % 1 === 0 ? outW : outW.toFixed(1)}×${outH % 1 === 0 ? outH : outH.toFixed(1)} mm`;

  } catch (err) {
    console.error(err);
    previewInner.innerHTML = `<div style="color:#fca5a5">Preview error: ${err.message}</div>`;
  }
}

function schedulePreview() {
  clearTimeout(previewDebounce);
  previewDebounce = setTimeout(() => updatePreview(currentPage), 350);
}

// ── Thumbnail strip ───────────────────────────────────────────────────────────
async function buildThumbStrip() {
  thumbStrip.innerHTML = '';
  if (totalPages <= 1) { thumbStrip.style.display = 'none'; return; }
  thumbStrip.style.display = 'flex';

  for (let pg = 1; pg <= totalPages; pg++) {
    const card = document.createElement('div');
    card.className = 'thumb-card' + (pg === currentPage ? ' active' : '');
    card.dataset.pg = pg;

    const lbl = document.createElement('div');
    lbl.className = 'thumb-num';
    lbl.textContent = pg;
    card.appendChild(lbl);

    const page = await pdfDoc.getPage(pg);
    const vp   = page.getViewport({ scale: 0.25 });
    const c    = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    const img = document.createElement('img');
    img.src = c.toDataURL('image/jpeg', 0.6);
    img.style.cssText = 'width:100%;display:block';
    card.insertBefore(img, lbl);

    card.addEventListener('click', async () => {
      currentPage = pg;
      document.getElementById('curPageNum').textContent = pg;
      document.getElementById('prevBtn').disabled = pg <= 1;
      document.getElementById('nextBtn').disabled = pg >= totalPages;
      document.querySelectorAll('.thumb-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      await updatePreview(pg);
    });

    thumbStrip.appendChild(card);
  }
}

// ── Page nav ──────────────────────────────────────────────────────────────────
document.getElementById('prevBtn').addEventListener('click', async () => {
  if (currentPage <= 1) return;
  currentPage--;
  document.getElementById('curPageNum').textContent = currentPage;
  document.getElementById('prevBtn').disabled = currentPage <= 1;
  document.getElementById('nextBtn').disabled = currentPage >= totalPages;
  document.querySelectorAll('.thumb-card').forEach(c => c.classList.toggle('active', parseInt(c.dataset.pg) === currentPage));
  await updatePreview(currentPage);
});
document.getElementById('nextBtn').addEventListener('click', async () => {
  if (currentPage >= totalPages) return;
  currentPage++;
  document.getElementById('curPageNum').textContent = currentPage;
  document.getElementById('prevBtn').disabled = currentPage <= 1;
  document.getElementById('nextBtn').disabled = currentPage >= totalPages;
  document.querySelectorAll('.thumb-card').forEach(c => c.classList.toggle('active', parseInt(c.dataset.pg) === currentPage));
  await updatePreview(currentPage);
});

// ── Preset buttons ────────────────────────────────────────────────────────────
document.getElementById('presetGrid').addEventListener('click', e => {
  const btn = e.target.closest('.preset-btn');
  if (!btn) return;
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const w = parseFloat(btn.dataset.w), h = parseFloat(btn.dataset.h);
  if (w === 0) {
    // Custom
    document.getElementById('customDimsRow').style.display = 'grid';
    targetW = parseFloat(document.getElementById('customW').value) || 210;
    targetH = parseFloat(document.getElementById('customH').value) || 297;
  } else {
    document.getElementById('customDimsRow').style.display = 'none';
    targetW = w; targetH = h;
  }
  schedulePreview();
});

document.getElementById('customW').addEventListener('input', () => {
  targetW = parseFloat(document.getElementById('customW').value) || 210;
  schedulePreview();
});
document.getElementById('customH').addEventListener('input', () => {
  targetH = parseFloat(document.getElementById('customH').value) || 297;
  schedulePreview();
});

// ── Orientation ───────────────────────────────────────────────────────────────
const orientBtns = { portrait: document.getElementById('orientPort'), landscape: document.getElementById('orientLand'), auto: document.getElementById('orientAuto') };
Object.entries(orientBtns).forEach(([key, btn]) => {
  btn.addEventListener('click', () => {
    orientation = key;
    Object.values(orientBtns).forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    schedulePreview();
  });
});

// ── Fit mode ──────────────────────────────────────────────────────────────────
const fitHints = {
  fit:     'Fit: scales content to fit within the page, preserving aspect ratio',
  fill:    'Fill: scales content to fill the page — may crop edges',
  stretch: 'Stretch: stretches content to exactly fill the page (ignores aspect ratio)'
};
document.querySelectorAll('.fit-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    fitMode = btn.dataset.fit;
    document.querySelectorAll('.fit-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('fitHintText').textContent = fitHints[fitMode];
    schedulePreview();
  });
});

// ── Margins ───────────────────────────────────────────────────────────────────
['mTop','mBottom','mLeft','mRight'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    margins.top    = parseFloat(document.getElementById('mTop').value)    || 0;
    margins.bottom = parseFloat(document.getElementById('mBottom').value) || 0;
    margins.left   = parseFloat(document.getElementById('mLeft').value)   || 0;
    margins.right  = parseFloat(document.getElementById('mRight').value)  || 0;
    schedulePreview();
  });
});

// ── BG color ──────────────────────────────────────────────────────────────────
document.querySelectorAll('.bg-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.bg-swatch').forEach(s => s.classList.remove('active'));
    sw.classList.add('active');
    bgColor = sw.dataset.color;
    document.getElementById('bgColorPicker').value = bgColor;
    schedulePreview();
  });
});
document.getElementById('bgColorPicker').addEventListener('input', e => {
  bgColor = e.target.value;
  document.querySelectorAll('.bg-swatch').forEach(s => s.classList.remove('active'));
  schedulePreview();
});

// ── Refresh Preview ───────────────────────────────────────────────────────────
document.getElementById('refreshPreviewBtn').addEventListener('click', () => updatePreview(currentPage));

// ── PDF Loading ───────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  document.getElementById('fileNameDisplay').textContent = file.name;
  const buf = await file.arrayBuffer();
  pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
  totalPages = pdfDoc.numPages;
  currentPage = 1;
  origSizes   = {};
  document.getElementById('pageCountDisplay').textContent = totalPages;
  document.getElementById('totalPagesEl').textContent     = totalPages;
  document.getElementById('curPageNum').textContent       = 1;
  document.getElementById('prevBtn').disabled = true;
  document.getElementById('nextBtn').disabled = totalPages <= 1;
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  rescaleAnotherBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  await buildThumbStrip();
  await updatePreview(1);
  showToast(`Loaded ${totalPages} page(s) — choose output size and export`);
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

  const renderScale = parseFloat(document.getElementById('scaleSelect').value);
  const quality     = parseFloat(document.getElementById('qualitySelect').value);

  try {
    const buf   = await currentFile.arrayBuffer();
    const hiDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    const { jsPDF } = window.jspdf;
    let pdf = null;

    // Temporarily swap pdfDoc so renderPageScaled uses the hi-res doc
    const savedDoc = pdfDoc;
    pdfDoc = hiDoc;

    for (let pg = 1; pg <= totalPages; pg++) {
      updateProgress(Math.round((pg / totalPages) * 90), `Rescaling page ${pg} of ${totalPages}…`);
      const { canvas, outW, outH } = await renderPageScaled(pg, renderScale);
      const imgData = canvas.toDataURL('image/jpeg', quality);
      const orient  = outW >= outH ? 'l' : 'p';

      if (pg === 1) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [outW, outH], compress: true });
      } else {
        pdf.addPage([outW, outH], orient);
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, outW, outH, undefined, 'FAST');
    }

    pdfDoc = savedDoc; // restore

    updateProgress(97, 'Writing PDF…');
    const blob  = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
    const url   = URL.createObjectURL(blob);
    const fname = currentFile.name.replace(/\.pdf$/i, '_rescaled.pdf');
    const a = document.createElement('a'); a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    updateProgress(100, 'Done!');
    setTimeout(() => progressArea.classList.add('hidden'), 1500);
    rescaleAnotherBtn.classList.remove('hidden');
    showToast(`Rescaled PDF exported — ${totalPages} page(s)`);

  } catch (err) {
    console.error(err);
    showToast('Export failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    exportBtn.disabled = false;
  }
});

// ── Rescale Another ───────────────────────────────────────────────────────────
rescaleAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; currentFile = null; origSizes = {};
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  previewInner.innerHTML = '';
  thumbStrip.innerHTML   = '';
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

showToast('PDF Rescale Tool ready — drop a PDF to begin');