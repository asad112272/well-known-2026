
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null, currentFile = null, unlockedBlob = null, pdfArrayBuffer = null;
let isPasswordProtected = false, verifiedPassword = null;

// ── Helpers ───────────────────────────────────────────────────────────────────
function showToast(msg, isErr = false) {
  document.querySelectorAll('.toast-message').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast-message';
  t.innerHTML = `${isErr ? '⚠️' : '✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 4500);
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

// ── Tab switching ─────────────────────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── Password visibility toggle ────────────────────────────────────────────────
document.querySelectorAll('.pw-eye').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    inp.type = inp.type === 'password' ? 'text' : 'password';
    btn.querySelector('i').className = inp.type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
  });
});

// ── Load PDF ──────────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  pdfArrayBuffer = await file.arrayBuffer();

  // Try to open without password first
  try {
    pdfDoc = await pdfjsLib.getDocument({ data: pdfArrayBuffer.slice(0) }).promise;
    isPasswordProtected = false;
    verifiedPassword = null;
    onPDFLoaded();
  } catch (err) {
    if (err.name === 'PasswordException') {
      isPasswordProtected = true;
      verifiedPassword = null;
      onPDFLoaded();
    } else {
      showToast('Failed to load PDF: ' + err.message, true);
    }
  }
}

async function onPDFLoaded() {
  // Show editor panel
  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');

  // Stats bar
  document.getElementById('fileNameDisplay').textContent = currentFile.name;
  document.getElementById('fileSizeDisplay').textContent = formatBytes(currentFile.size);
  document.getElementById('fileCardName').textContent = currentFile.name;
  document.getElementById('fileCardMeta').textContent = formatBytes(currentFile.size) + (isPasswordProtected ? ' — Password protected' : ' — No password');

  // Lock status card
  const card = document.getElementById('lockStatusCard');
  const title = document.getElementById('lockStatusTitle');
  const desc = document.getElementById('lockStatusDesc');
  const badge = document.getElementById('lockStatusBadge');

  if (isPasswordProtected) {
    card.className = 'lock-status locked';
    card.querySelector('i').className = 'fas fa-lock';
    title.textContent = 'Password Protected';
    desc.textContent = 'Enter the correct password to unlock this PDF.';
    badge.innerHTML = '<i class="fas fa-lock"></i> Locked';
    badge.style.color = '#b91c1c';
    document.getElementById('passwordFields').classList.remove('hidden');
    document.getElementById('noPasswordNotice').classList.add('hidden');
    document.getElementById('feat-open').classList.add('active');
    document.getElementById('feat-owner').classList.add('active');
    document.getElementById('feat-print').classList.add('active');
    document.getElementById('feat-copy').classList.add('active');
  } else {
    card.className = 'lock-status unlocked';
    card.querySelector('i').className = 'fas fa-lock-open';
    title.textContent = 'No Password Required';
    desc.textContent = 'This PDF opens freely. Restrictions (if any) will be lifted on export.';
    badge.innerHTML = '<i class="fas fa-unlock-alt"></i> No password';
    badge.style.color = '#166534';
    document.getElementById('passwordFields').classList.add('hidden');
    document.getElementById('noPasswordNotice').classList.remove('hidden');
    ['feat-open', 'feat-owner', 'feat-print', 'feat-copy'].forEach(id => document.getElementById(id).classList.remove('active'));
    document.getElementById('pageCountDisplay').textContent = pdfDoc.numPages;
    renderThumbs(pdfDoc);
  }

  if (!isPasswordProtected) {
    document.getElementById('pageCountDisplay').textContent = pdfDoc.numPages;
  } else {
    document.getElementById('pageCountDisplay').textContent = '?';
  }
}

// ── Verify password ───────────────────────────────────────────────────────────
document.getElementById('verifyPwBtn').addEventListener('click', async () => {
  const pw = document.getElementById('pdfPassword').value;
  if (!pw) { showToast('Please enter a password', true); return; }

  const btn = document.getElementById('verifyPwBtn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';

  const result = document.getElementById('attemptResult');
  result.style.display = 'none';

  try {
    const testDoc = await pdfjsLib.getDocument({ data: pdfArrayBuffer.slice(0), password: pw }).promise;
    pdfDoc = testDoc;
    verifiedPassword = pw;

    document.getElementById('pageCountDisplay').textContent = pdfDoc.numPages;
    result.className = 'attempt-result success';
    result.innerHTML = '<i class="fas fa-check-circle"></i> Password correct! Ready to unlock.';
    result.style.display = 'flex';

    // Update lock card
    const card = document.getElementById('lockStatusCard');
    card.className = 'lock-status unlocked';
    card.querySelector('i').className = 'fas fa-lock-open';
    document.getElementById('lockStatusTitle').textContent = 'Password Verified';
    document.getElementById('lockStatusDesc').textContent = 'The correct password was entered. You can now unlock this PDF.';

    showToast('Password verified — ready to unlock!');
    renderThumbs(pdfDoc);
  } catch (err) {
    result.className = 'attempt-result fail';
    result.innerHTML = '<i class="fas fa-times-circle"></i> Incorrect password. Please try again.';
    result.style.display = 'flex';
    showToast('Incorrect password', true);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-check"></i> Verify Password';
  }
});

// ── Thumbnails ────────────────────────────────────────────────────────────────
async function renderThumbs(doc) {
  const strip = document.getElementById('thumbStrip');
  strip.innerHTML = '';
  const total = Math.min(doc.numPages, 6);
  for (let i = 1; i <= total; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 0.3 });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width; canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    const wrap = document.createElement('div');
    wrap.className = 'thumb-item';
    const img = document.createElement('img');
    img.src = canvas.toDataURL();
    const label = document.createElement('span');
    label.textContent = `Page ${i}`;
    wrap.appendChild(img);
    wrap.appendChild(label);
    strip.appendChild(wrap);
  }
  if (doc.numPages > 6) {
    const more = document.createElement('div');
    more.className = 'thumb-item';
    more.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:90px;color:#9ca3af;font-size:.75rem;font-weight:600;background:#fef2f2;border-radius:6px;border:1px dashed #fecaca';
    more.innerHTML = `<i class="fas fa-ellipsis-h" style="margin-bottom:4px"></i>+${doc.numPages - 6} more`;
    strip.appendChild(more);
  }
}

// ── Unlock PDF ────────────────────────────────────────────────────────────────
document.getElementById('unlockBtn').addEventListener('click', async () => {
  if (isPasswordProtected && !verifiedPassword) {
    showToast('Please verify the PDF password first', true);
    document.querySelectorAll('.tab-btn')[0].click();
    return;
  }
  if (!pdfDoc) { showToast('No PDF loaded', true); return; }

  const btn = document.getElementById('unlockBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Unlocking...';

  document.getElementById('progressArea').classList.remove('hidden');
  updateProgress(0, 'Starting...');

  const scale = parseFloat(document.getElementById('scaleSelect').value);
  const quality = parseFloat(document.getElementById('qualitySelect').value);

  try {
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      updateProgress(Math.round((i / pdfDoc.numPages) * 90), `Re-rendering page ${i} of ${pdfDoc.numPages}...`);

      const page = await pdfDoc.getPage(i);
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, vp.width, vp.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const imgData = canvas.toDataURL('image/jpeg', quality);
      const wMm = (vp.width * 0.2646).toFixed(2);
      const hMm = (vp.height * 0.2646).toFixed(2);
      const orient = vp.width > vp.height ? 'l' : 'p';

      if (i === 1) {
        // No encryption — fully open output
        pdf = new jsPDF({
          orientation: orient,
          unit: 'mm',
          format: [parseFloat(wMm), parseFloat(hMm)],
          compress: true
        });
      } else {
        pdf.addPage([parseFloat(wMm), parseFloat(hMm)], orient);
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, parseFloat(wMm), parseFloat(hMm), undefined, 'FAST');
    }

    pdf.setProperties({
      title: currentFile.name.replace(/\.pdf$/i, ''),
      subject: 'Unlocked PDF',
      creator: 'PDF Unlock Tool',
      keywords: 'unlocked,unrestricted'
    });

    updateProgress(97, 'Writing unlocked PDF...');
    const pdfOut = pdf.output('arraybuffer');
    unlockedBlob = new Blob([pdfOut], { type: 'application/pdf' });

    // Badges
    const badges = document.getElementById('unlockBadges');
    badges.innerHTML = '';
    badges.innerHTML += `<span class="pbadge pbadge-green"><i class="fas fa-unlock-alt"></i> Password removed</span>`;
    badges.innerHTML += `<span class="pbadge pbadge-blue"><i class="fas fa-print"></i> Print enabled</span>`;
    badges.innerHTML += `<span class="pbadge pbadge-blue"><i class="fas fa-copy"></i> Copy enabled</span>`;
    badges.innerHTML += `<span class="pbadge pbadge-amber"><i class="fas fa-edit"></i> Edit enabled</span>`;

    document.getElementById('resPgCount').textContent = pdfDoc.numPages;
    document.getElementById('resProtection').textContent = isPasswordProtected ? 'Password + restrictions' : 'Restrictions only';
    document.getElementById('resPassword').textContent = verifiedPassword ? '••••••••' : 'None required';
    document.getElementById('resScale').textContent = scale + '× render';
    document.getElementById('resFileSize').textContent = formatBytes(unlockedBlob.size);

    updateProgress(100, 'Done!');
    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    showToast(`PDF unlocked — ${formatBytes(unlockedBlob.size)}`);
  } catch (err) {
    console.error(err);
    showToast('Unlock failed: ' + err.message, true);
    document.getElementById('progressArea').classList.add('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-unlock-alt"></i> Unlock PDF';
  }
});

// ── Download ──────────────────────────────────────────────────────────────────
document.getElementById('dlUnlockBtn').addEventListener('click', () => {
  if (!unlockedBlob) return;
  const url = URL.createObjectURL(unlockedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFile.name.replace(/\.pdf$/i, '_unlocked.pdf');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

document.getElementById('unlockAnotherBtn').addEventListener('click', () => {
  pdfDoc = null; currentFile = null; unlockedBlob = null; pdfArrayBuffer = null;
  isPasswordProtected = false; verifiedPassword = null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('pdfPassword').value = '';
  document.getElementById('attemptResult').style.display = 'none';
  document.getElementById('thumbStrip').innerHTML = '';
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

showToast('PDF unlock tool ready — drop a PDF to begin');