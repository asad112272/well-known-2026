<?php
session_start();

// Simple header include - no complex functions
include_once '../../includes/header.php';
?>
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
<style>

.wrap{max-width:1100px;width:100%;background:#fff;border-radius:2rem;box-shadow:0 20px 40px rgba(79,70,229,.15);overflow:hidden}
.hdr{background:#dc2626;padding:1.4rem 2rem;color:#fff;text-align:center}
.hdr h1{font-weight:700;font-size:1.85rem;display:flex;align-items:center;justify-content:center;gap:12px}
.hdr p{color:white;margin-top:6px;font-size:.9rem}
.fmt-badges{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
.fmt-badge{background:rgba(255,255,255,.2);padding:4px 12px;border-radius:20px;font-size:.7rem;font-weight:500}
.main{padding:2rem}
.upload-area{background:#eef2ff;border:3px dashed #818cf8;border-radius:2rem;padding:3.5rem 2rem;text-align:center;cursor:pointer;transition:all .3s;display:flex;flex-direction:column;align-items:center;justify-content:center}
.upload-area.drag-over{background:#e0e7ff;border-color:#4f46e5;transform:scale(.98)}
.icon-wrap{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:15px;flex-wrap:wrap}
.icon-box{background:#e0e7ff;padding:20px;border-radius:60px;box-shadow:0 8px 20px rgba(79,70,229,.15)}
.icon-box svg{display:block}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:#fff;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#4338ca;transform:translateY(-2px)}
.badges-row{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#e0e7ff;padding:6px 16px;border-radius:30px;color:#4f46e5;font-size:.8rem;font-weight:600}
.editor-layout{display:flex;flex-wrap:wrap;gap:2rem;margin-top:1rem}
.files-section{flex:2;min-width:300px}
.settings-section{flex:1.3;min-width:280px;background:#eef2ff;border-radius:1.5rem;padding:1.8rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.2rem;color:#4f46e5;margin-bottom:1.2rem;display:flex;align-items:center;gap:8px;border-left:4px solid #4f46e5;padding-left:12px}
.file-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:1rem;max-height:500px;overflow-y:auto;padding:.5rem}
.file-card{background:#fff;border-radius:1rem;box-shadow:0 6px 12px rgba(0,0,0,.08);overflow:hidden;border:1px solid #c7d2fe;cursor:grab;position:relative;transition:all .2s}
.file-card:hover{transform:translateY(-3px);box-shadow:0 10px 20px rgba(0,0,0,.12)}
.preview-area{height:150px;background:#eef2ff;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.preview-img{max-width:100%;max-height:100%;object-fit:contain}
.del-btn{position:absolute;top:8px;right:8px;background:#e0e7ff;color:#4f46e5;border:none;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center;transition:all .2s}
.del-btn:hover{background:#4f46e5;color:#fff}
.page-num{padding:8px;text-align:center;font-size:.75rem;color:#334155;background:#fff}
.setting-group{margin-bottom:1.2rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
select{width:100%;padding:.7rem;border-radius:12px;border:1px solid #c7d2fe;background:#fff;font-size:.9rem;cursor:pointer;color:#1f2937}
.btn-convert{background:#4f46e5;width:100%;padding:1rem;border:none;border-radius:50px;font-size:1.1rem;font-weight:bold;color:#fff;margin-top:1.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#4338ca;transform:translateY(-2px)}
.btn-convert:disabled{background:#a5b4fc;cursor:not-allowed;transform:none}
.progress-circle{width:60px;height:60px;position:relative;margin:20px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-bg{stroke:#c7d2fe}
.progress-fill{stroke:#4f46e5;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.8rem;font-weight:bold;color:#4f46e5}
.progress-wrapper{margin-top:1.5rem;background:#e0e7ff;border-radius:1rem;padding:1rem;text-align:center}
.progress-msg{margin-top:10px;font-weight:600;color:#4338ca;font-size:.85rem}
.hidden{display:none}
.btn-secondary{background:#eef2ff;color:#4f46e5;padding:.6rem 1.2rem;border:1px solid #c7d2fe;border-radius:50px;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-secondary:hover{background:#e0e7ff;transform:translateY(-2px)}
.converted-section{margin-top:1.5rem}
.converted-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem;flex-wrap:wrap;gap:10px}
.converted-title{font-weight:700;font-size:1.35rem;color:#4f46e5;display:flex;align-items:center;gap:8px;border-left:4px solid #4f46e5;padding-left:12px}
.action-buttons{display:flex;gap:10px}
.result-card{background:#fff;border-radius:1rem;box-shadow:0 6px 12px rgba(0,0,0,.08);overflow:hidden;border:1px solid #c7d2fe;padding:1.5rem;text-align:center}
.cbr-icon{width:80px;height:100px;margin:0 auto 1rem;background:#e0e7ff;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px}
.cbr-icon span{font-size:.65rem;font-weight:700;color:#4f46e5;letter-spacing:.05em}
.result-filename{font-weight:700;font-size:1rem;color:#1f2937;margin-bottom:.4rem;word-break:break-all}
.result-info{font-size:.8rem;color:#64748b;margin-bottom:1rem}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:#fff;padding:12px 24px;border-radius:60px;z-index:1000;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}
.stats-bar{background:#e0e7ff;padding:10px 15px;border-radius:10px;margin-bottom:15px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.stats-item{font-size:.85rem;color:#4338ca;font-weight:500}
.loading-overlay{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;z-index:2000}
.loading-overlay.show{display:flex}
.loading-card{background:#fff;padding:30px;border-radius:20px;text-align:center;min-width:250px}
.loading-spinner{width:50px;height:50px;border:4px solid #c7d2fe;border-top-color:#4f46e5;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 15px}
@keyframes spin{to{transform:rotate(360deg)}}
.info-box{background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:1rem;margin-bottom:1rem;font-size:.82rem;color:#4338ca;line-height:1.6}
.info-box strong{color:#3730a3}
@media(max-width:780px){.editor-layout{flex-direction:column}.main{padding:1.2rem}.converted-header{flex-direction:column;align-items:flex-start}.action-buttons{width:100%}}
</style>

<div class="card">
  <div class="hdr">
    <h1>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><rect x="7" y="12" width="10" height="8" rx="1"/></svg>
      PDF to CBR Converter
    </h1>
    <p>Convert PDF files to Comic Book Archive (CBR/CBZ) format • Preserves all pages as images</p>
    <div class="fmt-badges">
      <span class="fmt-badge">PDF → CBR</span>
      <span class="fmt-badge">PDF → CBZ</span>
      <span class="fmt-badge">Comic Readers</span>
      <span class="fmt-badge">Batch Pages</span>
      <span class="fmt-badge">Free Tool</span>
    </div>
  </div>

  <div class="main-content">
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="icon-wrap">
          <div class="icon-box">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="icon-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
          </div>
          <div class="icon-box">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 3v18M2 8h6M2 13h6M2 18h6"/></svg>
          </div>
        </div>
        <h3 style="font-size:1.2rem;color:#1f2937;margin-bottom:.5rem">Drop your PDF here</h3>
        <p style="color:#64748b;font-size:.9rem">Each PDF page becomes an image inside the comic archive</p>
        <button id="selectFilesBtn" class="btn-upload">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          Choose PDF File
        </button>
        <div class="badges-row">
          <div class="badge-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M13 2L3 14h9l-1 8 10-12h-9z"/></svg> Fast
          </div>
          <div class="badge-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Secure
          </div>
          <div class="badge-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> 100% Free
          </div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <div id="editorPanel" class="hidden">
      <div class="stats-bar" id="statsBar">
        <span class="stats-item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline;vertical-align:middle;margin-right:4px"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span id="fileNameDisplay">-</span>
        </span>
        <span class="stats-item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline;vertical-align:middle;margin-right:4px"><rect x="2" y="2" width="9" height="9"/><rect x="13" y="2" width="9" height="9"/><rect x="2" y="13" width="9" height="9"/><rect x="13" y="13" width="9" height="9"/></svg>
          <span id="pageCountDisplay">0</span> pages detected
        </span>
      </div>

      <div class="editor-layout">
        <div class="files-section">
          <div class="section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 3v18"/></svg>
            PDF Pages — will become comic pages
          </div>
          <div id="pageGrid" class="file-grid"></div>
        </div>

        <div class="settings-section">
          <div class="section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
            CBR Settings
          </div>

          <div class="info-box">
            <strong>What is CBR/CBZ?</strong><br>
            CBR = Comic Book RAR archive. CBZ = Comic Book ZIP archive. Both are read by apps like CDisplayEx, Calibre, Komga, and Panels.
          </div>

          <div class="setting-group">
            <label>Output Format</label>
            <select id="formatSelect">
              <option value="cbz" selected>CBZ (Comic Book ZIP) — recommended</option>
              <option value="cbr">CBR (Comic Book RAR) — ZIP renamed</option>
            </select>
          </div>

          <div class="setting-group">
            <label>Image Quality</label>
            <select id="qualitySelect">
              <option value="0.95">High (95%) — best quality</option>
              <option value="0.85" selected>Good (85%) — balanced</option>
              <option value="0.75">Standard (75%) — smaller file</option>
            </select>
          </div>

          <div class="setting-group">
            <label>Render Scale</label>
            <select id="scaleSelect">
              <option value="1">Original (1x)</option>
              <option value="1.5">Medium (1.5x)</option>
              <option value="2" selected>High (2x) — sharper</option>
              <option value="3">Ultra (3x) — large file</option>
            </select>
          </div>

          <div class="setting-group">
            <label>Image Format</label>
            <select id="imgFormatSelect">
              <option value="jpeg" selected>JPEG — smaller file</option>
              <option value="png">PNG — lossless quality</option>
            </select>
          </div>

          <div class="setting-group">
            <label>Page Naming</label>
            <select id="namingSelect">
              <option value="padded" selected>page_001.jpg, page_002.jpg…</option>
              <option value="simple">page_1.jpg, page_2.jpg…</option>
            </select>
          </div>

          <button id="convertBtn" class="btn-convert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 3v18M2 8h6M2 13h6"/></svg>
            Convert to CBR/CBZ
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="60" height="60">
                <circle class="progress-bg" cx="30" cy="30" r="26"/>
                <circle class="progress-fill" cx="30" cy="30" r="26" id="progressArc"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-msg">Ready to convert</div>
          </div>
        </div>
      </div>

      <div id="convertedSection" class="converted-section hidden">
        <div class="converted-header">
          <div class="converted-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            Conversion Complete
          </div>
          <div class="action-buttons">
            <button id="downloadBtn" class="btn-secondary" style="background:#4f46e5;color:#fff;border:none">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download File
            </button>
            <button id="convertAnotherBtn" class="btn-secondary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Convert Another
            </button>
          </div>
        </div>
        <div id="resultArea"></div>
      </div>
    </div>
  </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
  <div class="loading-card">
    <div class="loading-spinner"></div>
    <p id="loadingText" style="font-weight:600;color:#4338ca">Loading PDF...</p>
  </div>
</div>

<script>
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null, pagesData = [], currentFile = null, resultBlob = null, resultFilename = '';

const $id = id => document.getElementById(id);
const uploadAreaWrapper = $id('uploadAreaWrapper');
const editorPanel = $id('editorPanel');
const dropZone = $id('dropZone');
const fileInput = $id('fileInput');
const pageGrid = $id('pageGrid');
const convertBtn = $id('convertBtn');
const progressArea = $id('progressArea');
const progressMsg = $id('progressMsg');
const progressPercent = $id('progressPercent');
const progressArc = $id('progressArc');
const convertAnotherBtn = $id('convertAnotherBtn');
const downloadBtn = $id('downloadBtn');
const convertedSection = $id('convertedSection');
const loadingOverlay = $id('loadingOverlay');
const loadingText = $id('loadingText');

function showToast(msg, isError = false) {
  const t = document.createElement('div');
  t.className = 'toast-message';
  t.innerHTML = `${isError ? '⚠️' : '✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

function showLoading(show, text = 'Loading...') {
  loadingText.textContent = text;
  loadingOverlay.style.display = show ? 'flex' : 'none';
  loadingOverlay.classList.toggle('show', show);
}

function updateProgress(pct) {
  const c = 163.36, off = c - (pct / 100) * c;
  progressArc.style.strokeDashoffset = off;
  progressPercent.textContent = Math.round(pct) + '%';
}

function padNum(n, total) {
  return String(n).padStart(String(total).length, '0');
}

async function loadPDF(file) {
  currentFile = file;
  $id('fileNameDisplay').textContent = file.name;
  showLoading(true, 'Loading PDF file...');
  const ab = await file.arrayBuffer();
  pdfDoc = await pdfjsLib.getDocument({ data: ab }).promise;
  pagesData = [];
  pageGrid.innerHTML = '';

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    showLoading(true, `Previewing page ${i} of ${pdfDoc.numPages}...`);
    const page = await pdfDoc.getPage(i);
    const vp = page.getViewport({ scale: 0.4 });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width; canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    const url = canvas.toDataURL('image/jpeg', 0.65);
    pagesData.push({ pageNum: i, thumbUrl: url });

    const card = document.createElement('div');
    card.className = 'file-card';
    card.setAttribute('data-page', i);
    card.innerHTML = `
      <div class="preview-area">
        <img src="${url}" class="preview-img" alt="Page ${i}">
        <button class="del-btn" data-page="${i}">✕</button>
      </div>
      <div class="page-num">Page ${i}</div>`;
    pageGrid.appendChild(card);
    card.querySelector('.del-btn').onclick = e => {
      e.stopPropagation();
      pagesData = pagesData.filter(p => p.pageNum !== i);
      card.remove();
      $id('pageCountDisplay').textContent = pagesData.length;
    };
  }
  $id('pageCountDisplay').textContent = pdfDoc.numPages;
  showLoading(false);
  showToast(`Loaded ${pdfDoc.numPages} page(s) — ready to convert`);
}

dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async e => {
  e.preventDefault(); dropZone.classList.remove('drag-over');
  const f = e.dataTransfer.files[0];
  if (f && f.name.toLowerCase().endsWith('.pdf')) {
    await loadPDF(f); uploadAreaWrapper.classList.add('hidden'); editorPanel.classList.remove('hidden');
  } else showToast('Please select a PDF file', true);
});
$id('selectFilesBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async e => {
  const f = e.target.files[0];
  if (f && f.name.toLowerCase().endsWith('.pdf')) {
    await loadPDF(f); uploadAreaWrapper.classList.add('hidden'); editorPanel.classList.remove('hidden');
  } else if (f) showToast('Please select a PDF file', true);
  fileInput.value = '';
});

convertBtn.addEventListener('click', async () => {
  if (!pagesData.length) { showToast('No pages to convert', true); return; }
  convertBtn.disabled = true;
  progressArea.classList.remove('hidden');
  updateProgress(0);
  progressMsg.textContent = 'Starting conversion…';

  const quality = parseFloat($id('qualitySelect').value);
  const scale = parseFloat($id('scaleSelect').value);
  const imgFmt = $id('imgFormatSelect').value;
  const outputFmt = $id('formatSelect').value;
  const naming = $id('namingSelect').value;
  const mimeType = imgFmt === 'png' ? 'image/png' : 'image/jpeg';
  const ext = imgFmt === 'png' ? 'png' : 'jpg';

  try {
    const ab = await currentFile.arrayBuffer();
    const hiDoc = await pdfjsLib.getDocument({ data: ab }).promise;
    const zip = new JSZip();
    const total = pagesData.length;

    for (let i = 0; i < total; i++) {
      const pct = Math.round(((i + 1) / total) * 100);
      updateProgress(pct);
      progressMsg.textContent = `Rendering page ${i + 1} of ${total}…`;

      const page = await hiDoc.getPage(pagesData[i].pageNum);
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      const dataUrl = canvas.toDataURL(mimeType, quality);
      const base64 = dataUrl.split(',')[1];

      const pageLabel = naming === 'padded'
        ? `page_${padNum(pagesData[i].pageNum, total)}.${ext}`
        : `page_${pagesData[i].pageNum}.${ext}`;

      zip.file(pageLabel, base64, { base64: true });
    }

    progressMsg.textContent = 'Building archive…';
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });

    const baseName = currentFile.name.replace(/\.pdf$/i, '');
    resultFilename = `${baseName}.${outputFmt}`;
    resultBlob = blob;

    const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);

    $id('resultArea').innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem">
        <div class="result-card">
          <div class="cbr-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="1.5"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 3v18M2 8h6M2 13h6M2 18h6"/></svg>
            <span>${outputFmt.toUpperCase()}</span>
          </div>
          <div class="result-filename">${resultFilename}</div>
          <div class="result-info">${total} pages • ${sizeMB} MB • ${imgFmt.toUpperCase()} images at ${scale}x scale</div>
          <button onclick="triggerDownload()" class="btn-upload" style="margin:0 auto;display:inline-flex">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download ${outputFmt.toUpperCase()}
          </button>
        </div>
        <div class="result-card" style="text-align:left">
          <div style="font-weight:700;color:#4f46e5;margin-bottom:.8rem;font-size:.95rem">How to open your file</div>
          <ul style="color:#475569;font-size:.82rem;line-height:1.9;padding-left:1.2rem">
            <li><strong>Windows:</strong> CDisplayEx, YACReader</li>
            <li><strong>macOS:</strong> YACReader, Panels</li>
            <li><strong>Android:</strong> Moon+ Reader, Challenger</li>
            <li><strong>iOS:</strong> Panels, Chunky Comic Reader</li>
            <li><strong>All:</strong> Calibre, Komga (server)</li>
          </ul>
          <div style="margin-top:.8rem;font-size:.78rem;color:#94a3b8">
            CBZ files are ZIP archives — you can rename to .zip and extract if needed.
          </div>
        </div>
      </div>`;

    convertedSection.classList.remove('hidden');
    progressArea.classList.add('hidden');
    document.querySelector('.editor-layout').classList.add('hidden');
    showToast(`${resultFilename} ready — ${total} pages, ${sizeMB} MB`);

  } catch (err) {
    console.error(err);
    showToast('Conversion failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    convertBtn.disabled = false;
  }
});

function triggerDownload() {
  if (!resultBlob) return;
  const url = URL.createObjectURL(resultBlob);
  const a = document.createElement('a');
  a.href = url; a.download = resultFilename; a.click();
  URL.revokeObjectURL(url);
  showToast('Download started!');
}

downloadBtn.addEventListener('click', triggerDownload);

convertAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; pagesData = []; currentFile = null; resultBlob = null;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  convertedSection.classList.add('hidden');
  pageGrid.innerHTML = '';
  $id('resultArea').innerHTML = '';
  document.querySelector('.editor-layout').classList.remove('hidden');
  showToast('Ready for a new PDF file');
});

showToast('PDF to CBR/CBZ converter ready');
</script>



<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php
// Get tool content from database
$tool_slug = 'pdf-to-cbr';
$tool_content = '';

try {
    $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $stmt->execute(['tool_content_' . $tool_slug]);
    $row = $stmt->fetch();
    if ($row && !empty($row['setting_value'])) {
        $tool_content = $row['setting_value'];
    }
} catch (Exception $e) {
    $tool_content = '';
}

if (empty($tool_content)) {
    $tool_content = '<!-- Your default HTML content here -->';
}
?>

<div class="tool-content-section">
    <?php echo $tool_content; ?>
</div>
<!-- ========== END OF ADDED SECTION ========== -->

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<?php
include_once '../../includes/footer.php';
?>