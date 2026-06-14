
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null, currentFile = null, optimizedBlob = null;
const toggleState = { stripMeta: true, flattenLayers: true, whiteBackground: true, addBookmarks: false };

// ── Presets ───────────────────────────────────────────────────────────────────
const PRESETS = {
  screen:  { scale: '0.5',  quality: 42, format: 'jpeg', label: 'Screen',   dpi: '72 DPI',  est: 0.82 },
  web:     { scale: '0.67', quality: 72, format: 'jpeg', label: 'Web Ready',dpi: '96 DPI',  est: 0.68 },
  ebook:   { scale: '0.83', quality: 78, format: 'jpeg', label: 'eBook',    dpi: '120 DPI', est: 0.55 },
  office:  { scale: '1.0',  quality: 85, format: 'jpeg', label: 'Office',   dpi: '150 DPI', est: 0.40 },
  print:   { scale: '1.33', quality: 92, format: 'jpeg', label: 'Print',    dpi: '200 DPI', est: 0.25 },
  custom:  { scale: null,   quality: null, format: null, label: 'Custom',   dpi: 'Custom',  est: null  },
};

let activePreset = 'web';

function applyPreset(key) {
  activePreset = key;
  document.querySelectorAll('.preset-card').forEach(c => c.classList.toggle('active', c.dataset.preset === key));
  document.getElementById('presetDisplay').textContent = PRESETS[key].label;

  const p = PRESETS[key];
  if (key !== 'custom') {
    document.getElementById('qualityRange').value = p.quality;
    document.getElementById('qualityVal').textContent = p.quality + '%';
    document.getElementById('scaleSelect').value = p.scale;
    document.getElementById('imgFormat').value = p.format;
    updateSavingsEstimate(p.est);
  }
}

document.getElementById('presetGrid').addEventListener('click', e => {
  const card = e.target.closest('.preset-card');
  if (!card) return;
  applyPreset(card.dataset.preset);
});

// Quality slider live update
document.getElementById('qualityRange').addEventListener('input', e => {
  document.getElementById('qualityVal').textContent = e.target.value + '%';
  activePreset = 'custom';
  document.querySelectorAll('.preset-card').forEach(c => c.classList.toggle('active', c.dataset.preset === 'custom'));
  document.getElementById('presetDisplay').textContent = 'Custom';
  const ratio = 1 - ((100 - parseInt(e.target.value)) / 100) * 0.75;
  updateSavingsEstimate(Math.max(0.1, 1 - ratio));
});

document.getElementById('scaleSelect').addEventListener('change', () => {
  activePreset = 'custom';
  document.querySelectorAll('.preset-card').forEach(c => c.classList.toggle('active', c.dataset.preset === 'custom'));
});

// ── Savings estimate ──────────────────────────────────────────────────────────
function updateSavingsEstimate(reductionRatio) {
  if (!currentFile || reductionRatio === null) return;
  const origSize = currentFile.size;
  const estSize = Math.round(origSize * (1 - reductionRatio));
  const pct = Math.round(reductionRatio * 100);
  document.getElementById('estPct').textContent = '-' + pct + '%';
  document.getElementById('estLabel').textContent = `~${formatBytes(origSize)} → ~${formatBytes(estSize)}`;
  document.getElementById('savingsBarFill').style.width = pct + '%';
  document.getElementById('origSizeLabel').textContent = formatBytes(origSize);
  document.getElementById('estSizeLabel').textContent = '~' + formatBytes(estSize);
}

// ── Page range ────────────────────────────────────────────────────────────────
document.getElementById('pageRange').addEventListener('change', e => {
  document.getElementById('customRangeWrap').classList.toggle('hidden', e.target.value !== 'custom');
});

function resolvePageRange(totalPages) {
  const mode = document.getElementById('pageRange').value;
  if (mode === 'first') return [1];
  if (mode === 'all') return Array.from({ length: totalPages }, (_, i) => i + 1);
  // custom
  const raw = document.getElementById('customRange').value.trim();
  if (!raw) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set();
  raw.split(',').forEach(part => {
    part = part.trim();
    if (part.includes('-')) {
      const [a, b] = part.split('-').map(Number);
      for (let i = Math.max(1, a); i <= Math.min(totalPages, b); i++) pages.add(i);
    } else {
      const n = parseInt(part);
      if (n >= 1 && n <= totalPages) pages.add(n);
    }
  });
  return [...pages].sort((a, b) => a - b);
}

// ── Toggles ───────────────────────────────────────────────────────────────────
document.querySelectorAll('.toggle-item').forEach(item => {
  item.addEventListener('click', () => {
    const key = item.dataset.key;
    toggleState[key] = !toggleState[key];
    item.classList.toggle('on', toggleState[key]);
  });
});

// ── Tab switching ─────────────────────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function showToast(msg, isErr = false) {
  document.querySelectorAll('.toast-message').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast-message';
  t.innerHTML = `${isErr ? '⚠️' : '✅'} ${msg}`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 4500);
}
function formatBytes(b) {
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(2) + ' MB';
}
function updateProgress(pct, msg) {
  const c = 163.36;
  document.querySelector('.progress-circle .fill').style.strokeDashoffset = c - (pct / 100) * c;
  document.getElementById('progressPercent').textContent = `${Math.round(pct)}%`;
  if (msg) document.getElementById('progressMsg').textContent = msg;
}

// ── Load PDF ──────────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  try {
    const buf = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
  } catch (err) {
    if (err.name === 'PasswordException') {
      showToast('PDF is password protected — unlock it first', true); return;
    }
    showToast('Failed to load PDF: ' + err.message, true); return;
  }

  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');

  document.getElementById('fileNameDisplay').textContent = file.name;
  document.getElementById('fileSizeDisplay').textContent = formatBytes(file.size);
  document.getElementById('pageCountDisplay').textContent = pdfDoc.numPages;
  document.getElementById('fileCardName').textContent = file.name;
  document.getElementById('fileCardMeta').textContent = formatBytes(file.size) + ' · ' + pdfDoc.numPages + ' pages';

  applyPreset('web');
  updateSavingsEstimate(PRESETS['web'].est);
  renderThumbs();
  showToast('PDF loaded — configure settings and click Optimize PDF');
}

async function renderThumbs() {
  const strip = document.getElementById('thumbStrip'); strip.innerHTML = '';
  const total = Math.min(pdfDoc.numPages, 5);
  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const vp = page.getViewport({ scale: 0.28 });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width; canvas.height = vp.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const wrap = document.createElement('div'); wrap.className = 'thumb-item';
    const img = document.createElement('img'); img.src = canvas.toDataURL();
    const lbl = document.createElement('span'); lbl.textContent = 'p.' + i;
    wrap.appendChild(img); wrap.appendChild(lbl); strip.appendChild(wrap);
  }
  if (pdfDoc.numPages > 5) {
    const more = document.createElement('div');
    more.className = 'thumb-item';
    more.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:90px;color:#9ca3af;font-size:.7rem;font-weight:600;background:#fef2f2;border-radius:6px;border:1px dashed #fecaca;width:70px';
    more.innerHTML = `<i class="fas fa-ellipsis-h" style="margin-bottom:4px"></i>+${pdfDoc.numPages - 5} more`;
    strip.appendChild(more);
  }
}

// ── Optimize ──────────────────────────────────────────────────────────────────
document.getElementById('optimizeBtn').addEventListener('click', async () => {
  if (!pdfDoc) { showToast('No PDF loaded', true); return; }

  const btn = document.getElementById('optimizeBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Optimizing…';

  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  updateProgress(0, 'Starting…');

  const scale      = parseFloat(document.getElementById('scaleSelect').value);
  const quality    = parseInt(document.getElementById('qualityRange').value) / 100;
  const imgFormat  = document.getElementById('imgFormat').value;
  const colorMode  = document.getElementById('colorMode').value;
  const stripMeta  = toggleState.stripMeta;
  const whiteBack  = toggleState.whiteBackground;
  const addBM      = toggleState.addBookmarks;

  const pages = resolvePageRange(pdfDoc.numPages);
  const mimeType = imgFormat === 'png' ? 'image/png' : imgFormat === 'webp' ? 'image/webp' : 'image/jpeg';

  try {
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let idx = 0; idx < pages.length; idx++) {
      const pageNum = pages[idx];
      updateProgress(Math.round(((idx + 1) / pages.length) * 90), `Optimizing page ${idx + 1} of ${pages.length}…`);

      const page = await pdfDoc.getPage(pageNum);
      const vp   = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      const ctx = canvas.getContext('2d');

      if (whiteBack) { ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height); }
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      // Grayscale conversion
      if (colorMode === 'grayscale') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          const gray = Math.round(0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2]);
          d[i] = d[i+1] = d[i+2] = gray;
        }
        ctx.putImageData(imageData, 0, 0);
      }

      const imgData = canvas.toDataURL(mimeType, quality);
      const wMm = (vp.width  * 0.2646).toFixed(2);
      const hMm = (vp.height * 0.2646).toFixed(2);
      const orient = vp.width > vp.height ? 'l' : 'p';

      if (idx === 0) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [parseFloat(wMm), parseFloat(hMm)], compress: true });
      } else {
        pdf.addPage([parseFloat(wMm), parseFloat(hMm)], orient);
      }

      const fmt = imgFormat === 'jpeg' ? 'JPEG' : imgFormat === 'webp' ? 'WEBP' : 'PNG';
      pdf.addImage(imgData, fmt, 0, 0, parseFloat(wMm), parseFloat(hMm), undefined, 'FAST');

      // Page bookmarks
      if (addBM) {
        pdf.outline.add(null, `Page ${pageNum}`, { pageNumber: idx + 1 });
      }
    }

    // Metadata
    if (!stripMeta) {
      pdf.setProperties({ title: currentFile.name.replace(/\.pdf$/i, ''), creator: 'PDF Web Optimize Tool' });
    } else {
      pdf.setProperties({ title: '', author: '', subject: '', keywords: '', creator: '', producer: '' });
    }

    updateProgress(97, 'Writing optimized PDF…');
    const pdfOut = pdf.output('arraybuffer');
    optimizedBlob = new Blob([pdfOut], { type: 'application/pdf' });

    // ── Result UI ────────────────────────────────────────────────────────────
    const origSize = currentFile.size;
    const optSize  = optimizedBlob.size;
    const saved    = Math.max(0, origSize - optSize);
    const pct      = origSize > 0 ? Math.round((saved / origSize) * 100) : 0;
    const optRatio = optSize / origSize;

    // Comparison bars
    document.getElementById('barOrig').style.width = '100%';
    document.getElementById('barOpt').style.width  = Math.round(optRatio * 100) + '%';
    document.getElementById('origSizeLbl').textContent = formatBytes(origSize);
    document.getElementById('optSizeLbl').textContent  = formatBytes(optSize);
    document.getElementById('savedPct').textContent    = (pct > 0 ? '-' : '+') + Math.abs(pct) + '%';

    // Badges
    const badges = document.getElementById('optBadges');
    badges.innerHTML = '';
    badges.innerHTML += `<span class="pbadge pbadge-green"><i class="fas fa-compress-arrows-alt"></i> ${pct > 0 ? pct + '% smaller' : 'Reprocessed'}</span>`;
    badges.innerHTML += `<span class="pbadge pbadge-blue"><i class="fas fa-globe"></i> Web optimized</span>`;
    if (colorMode === 'grayscale') badges.innerHTML += `<span class="pbadge pbadge-gray"><i class="fas fa-adjust"></i> Grayscale</span>`;
    if (stripMeta) badges.innerHTML += `<span class="pbadge pbadge-amber"><i class="fas fa-tags"></i> Metadata stripped</span>`;

    // Meta rows
    const dpiLabels = {'0.5':'72 DPI','0.67':'96 DPI','0.83':'120 DPI','1.0':'150 DPI','1.33':'200 DPI','2.0':'300 DPI'};
    document.getElementById('resPgCount').textContent  = pages.length + (pages.length < pdfDoc.numPages ? ` of ${pdfDoc.numPages}` : '');
    document.getElementById('resScale').textContent    = dpiLabels[scale.toFixed(2)] || (scale + '×');
    document.getElementById('resQuality').textContent  = Math.round(quality * 100) + '%';
    document.getElementById('resColor').textContent    = colorMode === 'grayscale' ? 'Grayscale' : 'Full color';
    document.getElementById('resFormat').textContent   = imgFormat.toUpperCase();
    document.getElementById('resMeta').textContent     = stripMeta ? 'Yes' : 'No';
    document.getElementById('resOrigSize').textContent = formatBytes(origSize);
    document.getElementById('resOptSize').textContent  = formatBytes(optSize);

    updateProgress(100, 'Done!');
    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });

    showToast(`Optimized! ${formatBytes(origSize)} → ${formatBytes(optSize)} (${pct > 0 ? '-' + pct + '%' : 'reprocessed'})`);
  } catch (err) {
    console.error(err);
    showToast('Optimization failed: ' + err.message, true);
    document.getElementById('progressArea').classList.add('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-rocket"></i> Optimize PDF';
  }
});

// ── Download ──────────────────────────────────────────────────────────────────
document.getElementById('dlOptBtn').addEventListener('click', () => {
  if (!optimizedBlob) return;
  const url = URL.createObjectURL(optimizedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFile.name.replace(/\.pdf$/i, '_optimized.pdf');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

document.getElementById('optimizeAnotherBtn').addEventListener('click', () => {
  pdfDoc = null; currentFile = null; optimizedBlob = null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('thumbStrip').innerHTML = '';
  applyPreset('web');
  showToast('Ready for new PDF file');
});

// ── Upload ────────────────────────────────────────────────────────────────────
async function handleFile(f) {
  if (!f.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  await loadPDF(f);
}
const dz = document.getElementById('dropZone');
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag-over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
dz.addEventListener('drop', async e => { e.preventDefault(); dz.classList.remove('drag-over'); if (e.dataTransfer.files.length) await handleFile(e.dataTransfer.files[0]); });
document.getElementById('selectFilesBtn').addEventListener('click', () => document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change', async e => { if (e.target.files.length) await handleFile(e.target.files[0]); e.target.value = ''; });

showToast('PDF web optimize tool ready — drop a PDF to begin');