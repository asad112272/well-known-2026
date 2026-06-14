
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let docA = null, docB = null, fileA = null, fileB = null;
let pageResults = []; // per-page comparison results
let textsA = [], textsB = [];
let renderedA = {}, renderedB = {}; // imageData per page
let ovPage = 1, tdPage = 1;
let reportData = null;

// ── Helpers ───────────────────────────────────────────────────────────────────
function showToast(msg, isErr = false) {
  document.querySelectorAll('.toast-message').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast-message';
  t.innerHTML = `${isErr ? '⚠️' : '✅'} ${msg}`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 4500);
}
function formatBytes(b) {
  if (!b) return '—';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(2) + ' MB';
}
function updateProgress(pct, msg) {
  const c = 163.36;
  document.querySelector('.progress-circle .fill').style.strokeDashoffset = c - (pct / 100) * c;
  document.getElementById('progressPercent').textContent = `${Math.round(pct)}%`;
  if (msg) document.getElementById('progressMsg').textContent = msg;
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── File loading ──────────────────────────────────────────────────────────────
async function loadSlot(slot, file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  const buf = await file.arrayBuffer();
  let doc;
  try { doc = await pdfjsLib.getDocument({ data: buf }).promise; }
  catch(e) {
    if (e.name === 'PasswordException') { showToast('PDF is password protected', true); return; }
    showToast('Failed to load: ' + e.message, true); return;
  }

  if (slot === 'A') { docA = doc; fileA = file; }
  else              { docB = doc; fileB = file; }

  // Render thumb
  const page = await doc.getPage(1);
  const vp = page.getViewport({ scale: 0.4 });
  const c = document.createElement('canvas');
  c.width = vp.width; c.height = vp.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const thumbSrc = c.toDataURL();

  const slotEl = document.getElementById(`slot${slot}`);
  slotEl.classList.add('loaded');
  slotEl.innerHTML = `
    <div class="slot-label" style="color:${slot==='A'?'#dc2626':'#2563eb'}">${slot==='A'?'Original (A)':'Modified (B)'}</div>
    <img class="loaded-thumb" src="${thumbSrc}" alt="Page 1 thumbnail">
    <div class="loaded-name">${file.name}</div>
    <div class="loaded-meta">${formatBytes(file.size)} · ${doc.numPages} page${doc.numPages!==1?'s':''}</div>
    <span class="loaded-change" id="change${slot}">Change file</span>
  `;
  document.getElementById(`change${slot}`).addEventListener('click', () => {
    document.getElementById(`file${slot}`).click();
  });

  showToast(`${slot === 'A' ? 'Original' : 'Modified'} PDF loaded — ${doc.numPages} pages`);
  checkBothLoaded();
}

function checkBothLoaded() {
  document.getElementById('compareBtn').disabled = !(docA && docB);
}

// Drag and drop
['A','B'].forEach(slot => {
  const el = document.getElementById(`slot${slot}`);
  el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drag-over'); });
  el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
  el.addEventListener('drop', async e => {
    e.preventDefault(); el.classList.remove('drag-over');
    if (e.dataTransfer.files.length) await loadSlot(slot, e.dataTransfer.files[0]);
  });
  document.getElementById(`btn${slot === 'A' ? 'SlotA' : 'SlotB'}`).addEventListener('click', () => document.getElementById(`file${slot}`).click());
  document.getElementById(`file${slot}`).addEventListener('change', async e => {
    if (e.target.files.length) await loadSlot(slot, e.target.files[0]);
    e.target.value = '';
  });
});

// ── Compare ───────────────────────────────────────────────────────────────────
document.getElementById('compareBtn').addEventListener('click', runCompare);

async function runCompare() {
  const btn = document.getElementById('compareBtn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Comparing…';
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultsPanel').classList.add('hidden');
  updateProgress(0, 'Starting comparison…');

  pageResults = []; textsA = []; textsB = []; renderedA = {}; renderedB = {};
  ovPage = 1; tdPage = 1;

  const pgsA = docA.numPages, pgsB = docB.numPages;
  const maxPgs = Math.max(pgsA, pgsB);

  // ── Render all pages ───────────────────────────────────────────────────────
  const SCALE = 1.2;
  for (let p = 1; p <= pgsA; p++) {
    updateProgress(Math.round((p / maxPgs) * 35), `Rendering A page ${p}/${pgsA}…`);
    renderedA[p] = await renderPageToImageData(docA, p, SCALE);
    textsA[p] = await extractText(docA, p);
  }
  for (let p = 1; p <= pgsB; p++) {
    updateProgress(35 + Math.round((p / maxPgs) * 35), `Rendering B page ${p}/${pgsB}…`);
    renderedB[p] = await renderPageToImageData(docB, p, SCALE);
    textsB[p] = await extractText(docB, p);
  }

  // ── Diff pages ─────────────────────────────────────────────────────────────
  updateProgress(72, 'Calculating differences…');
  await sleep(80);

  let added = 0, removed = 0, changed = 0, same = 0;

  for (let p = 1; p <= maxPgs; p++) {
    const hasA = p <= pgsA, hasB = p <= pgsB;
    let status, similarity = 0;

    if (!hasA && hasB) { status = 'added'; added++; }
    else if (hasA && !hasB) { status = 'removed'; removed++; }
    else {
      // Pixel similarity
      similarity = pixelSimilarity(renderedA[p], renderedB[p]);
      const textSim = textSimilarity(textsA[p] || '', textsB[p] || '');
      const combined = similarity * 0.6 + textSim * 0.4;
      if (combined > 0.97) { status = 'same'; same++; }
      else { status = 'changed'; changed++; }
      similarity = combined;
    }
    pageResults.push({ page: p, status, similarity, hasA, hasB });
  }

  updateProgress(88, 'Building comparison views…');
  await sleep(60);

  // ── Populate UI ────────────────────────────────────────────────────────────
  document.getElementById('stFileA').textContent = fileA.name;
  document.getElementById('stFileB').textContent = fileB.name;
  document.getElementById('stPages').textContent = maxPgs;
  document.getElementById('sbsLabelA').textContent = fileA.name;
  document.getElementById('sbsLabelB').textContent = fileB.name;

  document.getElementById('sumAdded').textContent   = added;
  document.getElementById('sumRemoved').textContent = removed;
  document.getElementById('sumChanged').textContent = changed;
  document.getElementById('sumSame').textContent    = same;

  buildSideBySide();
  buildOverlay(1);
  buildTextDiff(1);

  // Overlay nav
  document.getElementById('ovTot').textContent = maxPgs;
  document.getElementById('ovCur').textContent = 1;
  document.getElementById('tdTot').textContent = maxPgs;
  document.getElementById('tdCur').textContent = 1;

  // Result card
  const sim = pageResults.filter(r => r.status !== 'added' && r.status !== 'removed');
  const avgSim = sim.length ? Math.round(sim.reduce((s,r) => s+(r.similarity||0),0)/sim.length*100) : 0;

  const badges = document.getElementById('resBadges');
  badges.innerHTML = '';
  if (same > 0)    badges.innerHTML += `<span class="pbadge pbadge-blue"><i class="fas fa-equals"></i> ${same} identical</span>`;
  if (changed > 0) badges.innerHTML += `<span class="pbadge pbadge-amber"><i class="fas fa-edit"></i> ${changed} changed</span>`;
  if (added > 0)   badges.innerHTML += `<span class="pbadge pbadge-green"><i class="fas fa-plus"></i> ${added} added</span>`;
  if (removed > 0) badges.innerHTML += `<span class="pbadge pbadge-red"><i class="fas fa-minus"></i> ${removed} removed</span>`;

  document.getElementById('resFileA').textContent   = fileA.name;
  document.getElementById('resFileB').textContent   = fileB.name;
  document.getElementById('resPgsA').textContent    = pgsA;
  document.getElementById('resPgsB').textContent    = pgsB;
  document.getElementById('resAdded').textContent   = added;
  document.getElementById('resRemoved').textContent = removed;
  document.getElementById('resChanged').textContent = changed;
  document.getElementById('resSame').textContent    = same;
  document.getElementById('resSim').textContent     = avgSim + '% average similarity';

  reportData = { fileA: fileA.name, fileB: fileB.name, pagesA: pgsA, pagesB: pgsB, added, removed, changed, same, avgSimilarity: avgSim, pages: pageResults.map(r=>({page:r.page,status:r.status,similarity:r.similarity?+(r.similarity*100).toFixed(1):null})) };

  updateProgress(100, 'Done!');
  document.getElementById('progressArea').classList.add('hidden');
  document.getElementById('resultsPanel').classList.remove('hidden');
  document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast(`Comparison done — ${changed} changed, ${added} added, ${removed} removed`);

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-search"></i> Compare PDFs';
}

// ── Render helpers ────────────────────────────────────────────────────────────
async function renderPageToImageData(doc, pageNum, scale) {
  const page = await doc.getPage(pageNum);
  const vp = page.getViewport({ scale });
  const c = document.createElement('canvas');
  c.width = vp.width; c.height = vp.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return { canvas: c, imageData: ctx.getImageData(0, 0, vp.width, vp.height), w: vp.width, h: vp.height };
}

async function extractText(doc, pageNum) {
  try {
    const page = await doc.getPage(pageNum);
    const tc = await page.getTextContent();
    return tc.items.map(i => i.str).join(' ').replace(/\s+/g,' ').trim();
  } catch { return ''; }
}

// ── Similarity algorithms ─────────────────────────────────────────────────────
function pixelSimilarity(rA, rB) {
  if (!rA || !rB) return 0;
  const dA = rA.imageData.data, dB = rB.imageData.data;
  const len = Math.min(dA.length, dB.length);
  const step = Math.max(1, Math.floor(len / (4 * 4000))); // sample ~4k pixels
  let same = 0, total = 0;
  for (let i = 0; i < len; i += 4 * step) {
    const diff = Math.abs(dA[i]-dB[i]) + Math.abs(dA[i+1]-dB[i+1]) + Math.abs(dA[i+2]-dB[i+2]);
    if (diff < 30) same++;
    total++;
  }
  return total > 0 ? same / total : 1;
}

function textSimilarity(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  const wa = a.toLowerCase().split(/\s+/), wb = b.toLowerCase().split(/\s+/);
  const setA = new Set(wa), setB = new Set(wb);
  let common = 0;
  setA.forEach(w => { if (setB.has(w)) common++; });
  return (2 * common) / (setA.size + setB.size);
}

// ── Side-by-side ──────────────────────────────────────────────────────────────
function buildSideBySide() {
  const colA = document.getElementById('sbsColA'), colB = document.getElementById('sbsColB');
  colA.innerHTML = ''; colB.innerHTML = '';
  const maxPgs = Math.max(docA.numPages, docB.numPages);

  pageResults.forEach(r => {
    const statusClass = r.status;
    const badge = r.status.toUpperCase() + (r.similarity ? ` (${Math.round(r.similarity*100)}%)` : '');

    // Col A card
    const cardA = document.createElement('div');
    cardA.className = `page-comp ${r.hasA ? statusClass : 'removed'}`;
    if (r.hasA && renderedA[r.page]) {
      const sc = scaleCanvas(renderedA[r.page].canvas, 240);
      cardA.innerHTML = `<span class="page-comp-badge">${r.hasA ? badge : 'NOT IN A'}</span>`;
      cardA.appendChild(sc);
    } else {
      cardA.innerHTML = `<span class="page-comp-badge">NOT IN A</span><div style="height:120px;display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:.8rem">Page not in A</div>`;
    }
    cardA.innerHTML += `<div class="page-num">Page ${r.page}</div>`;
    colA.appendChild(cardA);

    // Col B card
    const cardB = document.createElement('div');
    cardB.className = `page-comp ${r.hasB ? statusClass : 'added'}`;
    if (r.hasB && renderedB[r.page]) {
      const sc = scaleCanvas(renderedB[r.page].canvas, 240);
      cardB.innerHTML = `<span class="page-comp-badge">${r.hasB ? badge : 'NOT IN B'}</span>`;
      cardB.appendChild(sc);
    } else {
      cardB.innerHTML = `<span class="page-comp-badge">NOT IN B</span><div style="height:120px;display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:.8rem">Page not in B</div>`;
    }
    cardB.innerHTML += `<div class="page-num">Page ${r.page}</div>`;
    colB.appendChild(cardB);
  });
}

function scaleCanvas(src, maxW) {
  const ratio = maxW / src.width;
  const c = document.createElement('canvas');
  c.width = maxW; c.height = Math.round(src.height * ratio);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// ── Overlay diff ──────────────────────────────────────────────────────────────
function buildOverlay(pageNum) {
  ovPage = pageNum;
  document.getElementById('ovCur').textContent = pageNum;
  document.getElementById('ovPrev').disabled = pageNum <= 1;
  document.getElementById('ovNext').disabled = pageNum >= pageResults.length;

  const r = pageResults[pageNum - 1];
  const canvas = document.getElementById('overlayCanvas');

  if (!r) return;

  const rA = renderedA[pageNum], rB = renderedB[pageNum];
  const W = rA ? rA.w : (rB ? rB.w : 400);
  const H = rA ? rA.h : (rB ? rB.h : 560);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  // White background
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, W, H);

  if (r.status === 'same' && rA) {
    ctx.drawImage(rA.canvas, 0, 0, W, H);
    // Green "same" tint
    ctx.fillStyle = 'rgba(22,163,74,0.06)'; ctx.fillRect(0, 0, W, H);
  } else if (r.status === 'added' && rB) {
    ctx.drawImage(rB.canvas, 0, 0, W, H);
    ctx.fillStyle = 'rgba(37,99,235,0.18)'; ctx.fillRect(0, 0, W, H);
  } else if (r.status === 'removed' && rA) {
    ctx.drawImage(rA.canvas, 0, 0, W, H);
    ctx.fillStyle = 'rgba(220,38,38,0.18)'; ctx.fillRect(0, 0, W, H);
  } else if (rA && rB) {
    // Blend A in red channel, B in blue channel per pixel
    const dA = rA.imageData.data, dB = rB.imageData.data;
    const out = ctx.createImageData(W, H);
    const od = out.data;

    // Scale B to match A dimensions
    const scB = scaleCanvas(rB.canvas, W);
    const scBCtx = scB.getContext('2d');
    const dBS = scBCtx.getImageData(0, 0, scB.width, scB.height).data;

    for (let i = 0; i < W * H * 4; i += 4) {
      const rA_ = dA[i], gA = dA[i+1], bA = dA[i+2];
      const ri = Math.floor(i / (W * 4)) * scB.width * 4 + (i % (W * 4));
      const rB_ = ri < dBS.length ? dBS[ri] : 255;
      const gB_ = ri < dBS.length ? dBS[ri+1] : 255;
      const bB_ = ri < dBS.length ? dBS[ri+2] : 255;

      const diff = Math.abs(rA_-rB_) + Math.abs(gA-gB_) + Math.abs(bA-bB_);

      if (diff < 25) {
        // Same — show grayscale
        const g = Math.round(0.299*rA_ + 0.587*gA + 0.114*bA);
        od[i]=g; od[i+1]=g; od[i+2]=g; od[i+3]=255;
      } else if (rA_ < 200 && rB_ >= 200) {
        // In A but not B → red
        od[i]=220; od[i+1]=38; od[i+2]=38; od[i+3]=200;
      } else if (rA_ >= 200 && rB_ < 200) {
        // In B but not A → blue
        od[i]=37; od[i+1]=99; od[i+2]=235; od[i+3]=200;
      } else {
        // Both different → amber
        od[i]=234; od[i+1]=179; od[i+2]=8; od[i+3]=200;
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  // Status label
  const statusColors = { same:'#16a34a', added:'#2563eb', removed:'#dc2626', changed:'#d97706' };
  ctx.fillStyle = statusColors[r.status] || '#6b7280';
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`Page ${pageNum} — ${r.status.toUpperCase()}${r.similarity ? ' (' + Math.round(r.similarity*100) + '% similar)' : ''}`, 10, 20);
  ctx.textAlign = 'start';
}

document.getElementById('ovPrev').addEventListener('click', () => { if (ovPage > 1) buildOverlay(ovPage - 1); });
document.getElementById('ovNext').addEventListener('click', () => { if (ovPage < pageResults.length) buildOverlay(ovPage + 1); });

// ── Text diff ──────────────────────────────────────────────────────────────────
function buildTextDiff(pageNum) {
  tdPage = pageNum;
  document.getElementById('tdCur').textContent = pageNum;
  document.getElementById('tdPrev').disabled = pageNum <= 1;
  document.getElementById('tdNext').disabled = pageNum >= pageResults.length;

  const tA = textsA[pageNum] || '';
  const tB = textsB[pageNum] || '';

  const wordsA = tA.split(/\s+/).filter(Boolean);
  const wordsB = tB.split(/\s+/).filter(Boolean);

  document.getElementById('textColA').innerHTML = buildWordDiff(wordsA, wordsB, 'A');
  document.getElementById('textColB').innerHTML = buildWordDiff(wordsB, wordsA, 'B');
}

function buildWordDiff(words, other, side) {
  if (!words.length) return '<span style="color:#9ca3af;font-style:italic">No text on this page</span>';
  const otherSet = new Set(other);
  return words.map(w => {
    if (otherSet.has(w)) return `<span>${w}</span>`;
    const cls = side === 'A' ? 'diff-rem' : 'diff-add';
    return `<span class="${cls}">${w}</span>`;
  }).join(' ');
}

document.getElementById('tdPrev').addEventListener('click', () => { if (tdPage > 1) buildTextDiff(tdPage - 1); });
document.getElementById('tdNext').addEventListener('click', () => { if (tdPage < pageResults.length) buildTextDiff(tdPage + 1); });

// ── View tabs ─────────────────────────────────────────────────────────────────
document.querySelectorAll('.ctab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ctab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['sidebyside','overlay','textdiff'].forEach(v => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== btn.dataset.view);
    });
    if (btn.dataset.view === 'overlay') buildOverlay(ovPage);
    if (btn.dataset.view === 'textdiff') buildTextDiff(tdPage);
  });
});

// ── Download report ───────────────────────────────────────────────────────────
document.getElementById('dlReportBtn').addEventListener('click', () => {
  if (!reportData) return;
  const json = JSON.stringify(reportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'pdf_comparison_report.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

document.getElementById('compareAnotherBtn').addEventListener('click', () => {
  docA = null; docB = null; fileA = null; fileB = null;
  pageResults = []; textsA = []; textsB = []; renderedA = {}; renderedB = {};

  ['A','B'].forEach(slot => {
    const el = document.getElementById(`slot${slot}`);
    el.classList.remove('loaded');
    const isA = slot === 'A';
    el.innerHTML = `
      <div class="slot-label">${isA?'Original (A)':'Modified (B)'}</div>
      <div class="slot-icon-wrap"><i class="fas fa-file-pdf"></i></div>
      <h3>Drop PDF here</h3>
      <p>${isA?'The original / older version':'The revised / newer version'}</p>
      <button class="btn-slot" id="btn${isA?'SlotA':'SlotB'}"><i class="fas fa-folder-open"></i> Choose File</button>
      <input type="file" id="file${slot}" accept=".pdf" style="display:none">
    `;
    document.getElementById(`btn${isA?'SlotA':'SlotB'}`).addEventListener('click', () => document.getElementById(`file${slot}`).click());
    document.getElementById(`file${slot}`).addEventListener('change', async e => {
      if (e.target.files.length) await loadSlot(slot, e.target.files[0]); e.target.value='';
    });
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drag-over'); });
    el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
    el.addEventListener('drop', async e => { e.preventDefault(); el.classList.remove('drag-over'); if (e.dataTransfer.files.length) await loadSlot(slot, e.dataTransfer.files[0]); });
  });

  document.getElementById('compareBtn').disabled = true;
  document.getElementById('resultsPanel').classList.add('hidden');
  showToast('Ready to compare new PDFs');
});

showToast('PDF compare tool ready — load two PDFs to begin');