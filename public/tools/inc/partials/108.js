
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let currentFile = null, pdfDoc = null, reportData = null;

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

// ── Upload ────────────────────────────────────────────────────────────────────
async function handleFile(f) {
  if (!f.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  currentFile = f;
  reportData = null;

  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('reportActions').classList.add('hidden');
  document.getElementById('statusBanner').classList.add('hidden');
  document.getElementById('scoreNum').textContent = '—';
  document.getElementById('scoreLabel').textContent = 'Click Validate';
  document.getElementById('scoreLabel').style.color = '#9ca3af';
  document.getElementById('scoreArc').style.strokeDashoffset = '301.59';
  document.getElementById('scoreArc').style.stroke = '#dc2626';
  resetCounts();

  document.getElementById('fileNameDisplay').textContent = f.name;
  document.getElementById('fileSizeDisplay').textContent = formatBytes(f.size);
  document.getElementById('fileCardName').textContent = f.name;
  document.getElementById('fileCardMeta').textContent = formatBytes(f.size);

  try {
    const buf = await f.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages = pdfDoc.numPages;
    document.getElementById('pageCountDisplay').textContent = pages;
    document.getElementById('fileCardMeta').textContent = formatBytes(f.size) + ' · ' + pages + ' pages';

    // PDF version from fingerprint info
    const meta = await pdfDoc.getMetadata().catch(() => ({}));
    const ver = meta?.info?.PDFFormatVersion || '—';
    document.getElementById('pdfVersionDisplay').textContent = ver ? 'PDF ' + ver : '—';

    renderThumbs();
    showToast('PDF loaded — click Validate PDF to run checks');
  } catch (err) {
    if (err.name === 'PasswordException') {
      showToast('PDF is password protected — unlock it first', true);
      resetAll();
    } else {
      showToast('Failed to load PDF: ' + err.message, true);
      resetAll();
    }
  }
}

async function renderThumbs() {
  const strip = document.getElementById('thumbStrip');
  strip.innerHTML = '';
  const total = Math.min(pdfDoc.numPages, 5);
  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const vp = page.getViewport({ scale: 0.3 });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width; canvas.height = vp.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, vp.width, vp.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const wrap = document.createElement('div'); wrap.className = 'thumb-item';
    const img = document.createElement('img'); img.src = canvas.toDataURL();
    const lbl = document.createElement('span'); lbl.textContent = 'p.' + i;
    wrap.appendChild(img); wrap.appendChild(lbl);
    strip.appendChild(wrap);
  }
  if (pdfDoc.numPages > 5) {
    const more = document.createElement('div');
    more.className = 'thumb-item';
    more.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:90px;color:#9ca3af;font-size:.7rem;font-weight:600;background:#fef2f2;border-radius:6px;border:1px dashed #fecaca;width:70px';
    more.innerHTML = `<i class="fas fa-ellipsis-h" style="margin-bottom:4px"></i>+${pdfDoc.numPages - 5} more`;
    strip.appendChild(more);
  }
}

function resetCounts() {
  ['cntPass','cntWarn','cntFail','cntInfo'].forEach(id => document.getElementById(id).textContent = '0');
}

// ── Validate ──────────────────────────────────────────────────────────────────
document.getElementById('validateBtn').addEventListener('click', async () => {
  if (!pdfDoc) { showToast('Load a PDF first', true); return; }

  const btn = document.getElementById('validateBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validating…';
  document.getElementById('progressArea').classList.remove('hidden');
  updateProgress(0, 'Starting validation…');
  document.getElementById('reportActions').classList.add('hidden');

  const checks = []; // { type:'pass'|'warn'|'fail'|'info', title, desc, category }

  try {
    // ── 1. Basic structure ───────────────────────────────────────────────────
    updateProgress(8, 'Checking PDF structure…');
    await sleep(80);
    checks.push({ type:'pass', title:'Valid PDF file', desc:'File header and cross-reference table are readable by PDF.js.', cat:'structure' });

    const numPages = pdfDoc.numPages;
    if (numPages > 0) {
      checks.push({ type:'pass', title:`Page count: ${numPages}`, desc:'PDF contains at least one page and the page tree is intact.', cat:'structure' });
    } else {
      checks.push({ type:'fail', title:'No pages found', desc:'The PDF page tree returned 0 pages — file may be corrupt.', cat:'structure' });
    }

    // File size checks
    const sizeMB = currentFile.size / 1048576;
    if (sizeMB > 100) {
      checks.push({ type:'warn', title:`Large file size: ${formatBytes(currentFile.size)}`, desc:'Files over 100 MB may cause slow rendering in some viewers.', cat:'structure' });
    } else {
      checks.push({ type:'pass', title:`File size OK: ${formatBytes(currentFile.size)}`, desc:'File size is within a reasonable range.', cat:'structure' });
    }

    // ── 2. Metadata ──────────────────────────────────────────────────────────
    updateProgress(22, 'Reading metadata…');
    await sleep(80);
    let meta = {};
    let metaInfo = {};
    try {
      meta = await pdfDoc.getMetadata();
      metaInfo = meta.info || {};
    } catch(e) {
      checks.push({ type:'warn', title:'Metadata unreadable', desc:'Could not parse PDF metadata: ' + e.message, cat:'metadata' });
    }

    const title = metaInfo.Title || '';
    const author = metaInfo.Author || '';
    const subject = metaInfo.Subject || '';
    const creator = metaInfo.Creator || '';
    const producer = metaInfo.Producer || '';
    const creationDate = metaInfo.CreationDate || '';
    const modDate = metaInfo.ModDate || '';
    const pdfVersion = metaInfo.PDFFormatVersion || '';
    const isTagged = metaInfo.IsXFAPresent || false;
    const isLinearized = metaInfo.IsLinearized !== undefined ? metaInfo.IsLinearized : null;
    const hasXMPMeta = meta.metadata ? true : false;

    if (title) checks.push({ type:'pass', title:'Title set', desc:`"${title.substring(0,60)}"`, cat:'metadata' });
    else checks.push({ type:'warn', title:'Title missing', desc:'No document title found in metadata. Recommended for accessibility and archiving.', cat:'metadata' });

    if (author) checks.push({ type:'pass', title:'Author set', desc:`"${author.substring(0,60)}"`, cat:'metadata' });
    else checks.push({ type:'info', title:'Author not set', desc:'Author field is empty in metadata.', cat:'metadata' });

    if (creator) checks.push({ type:'info', title:`Created with: ${creator.substring(0,60)}`, desc:'Creator application recorded in metadata.', cat:'metadata' });
    if (producer) checks.push({ type:'info', title:`Producer: ${producer.substring(0,60)}`, desc:'PDF producer library recorded in metadata.', cat:'metadata' });
    if (pdfVersion) checks.push({ type:'info', title:`PDF version: ${pdfVersion}`, desc:'PDF format version declared in document header.', cat:'metadata' });
    if (creationDate) checks.push({ type:'info', title:`Created: ${formatPDFDate(creationDate)}`, desc:'Document creation date from metadata.', cat:'metadata' });
    if (modDate && modDate !== creationDate) checks.push({ type:'info', title:`Modified: ${formatPDFDate(modDate)}`, desc:'Document was modified after initial creation.', cat:'metadata' });

    if (hasXMPMeta) checks.push({ type:'pass', title:'XMP metadata present', desc:'Extended XMP metadata block found — good for archival standards.', cat:'metadata' });
    else checks.push({ type:'info', title:'No XMP metadata', desc:'No embedded XMP metadata stream. PDF/A compliance requires XMP.', cat:'metadata' });

    if (isLinearized === true) checks.push({ type:'pass', title:'Linearized (fast web view)', desc:'PDF is optimized for fast streaming — first page loads quickly in browsers.', cat:'structure' });
    else if (isLinearized === false) checks.push({ type:'info', title:'Not linearized', desc:'PDF is not linearized. For web delivery, consider optimizing for fast web view.', cat:'structure' });

    // ── 3. Page checks ───────────────────────────────────────────────────────
    updateProgress(40, 'Inspecting pages…');
    await sleep(80);

    const pageSizes = [];
    let blankPages = 0;
    let errorPages = [];
    const checkCount = Math.min(numPages, 20);

    for (let i = 1; i <= checkCount; i++) {
      updateProgress(40 + Math.round((i / checkCount) * 30), `Inspecting page ${i} of ${checkCount}…`);
      try {
        const page = await pdfDoc.getPage(i);
        const vp = page.getViewport({ scale: 1 });
        pageSizes.push({ w: Math.round(vp.width), h: Math.round(vp.height) });

        // Check for blank by rendering small canvas
        const canvas = document.createElement('canvas');
        const scale = 0.15;
        const miniVp = page.getViewport({ scale });
        canvas.width = miniVp.width; canvas.height = miniVp.height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: miniVp }).promise;
        if (isCanvasBlank(ctx, canvas.width, canvas.height)) blankPages++;
      } catch (err) {
        errorPages.push(i);
      }
    }

    if (errorPages.length === 0) {
      checks.push({ type:'pass', title:`All ${checkCount} inspected pages render OK`, desc:'No rendering errors found in checked pages.', cat:'structure' });
    } else {
      checks.push({ type:'fail', title:`${errorPages.length} page(s) failed to render`, desc:`Pages with errors: ${errorPages.slice(0,10).join(', ')}`, cat:'structure' });
    }

    if (blankPages > 0) {
      checks.push({ type:'warn', title:`${blankPages} blank page(s) detected`, desc:'One or more pages appear to have no visible content.', cat:'structure' });
    } else {
      checks.push({ type:'pass', title:'No blank pages detected', desc:'All checked pages contain visible content.', cat:'structure' });
    }

    // Page size consistency
    const uniqueSizes = [...new Set(pageSizes.map(s => `${s.w}x${s.h}`))];
    if (uniqueSizes.length === 1) {
      const s = pageSizes[0];
      const sizeLabel = getPageSizeLabel(s.w, s.h);
      checks.push({ type:'pass', title:`Consistent page size: ${sizeLabel}`, desc:`All pages are ${s.w}×${s.h} pt (${sizeLabel}).`, cat:'structure' });
    } else if (uniqueSizes.length <= 3) {
      checks.push({ type:'info', title:`Mixed page sizes (${uniqueSizes.length} sizes)`, desc:'Document contains pages of different dimensions — expected for some layouts.', cat:'structure' });
    } else {
      checks.push({ type:'warn', title:`Many different page sizes (${uniqueSizes.length})`, desc:'Unusual number of distinct page sizes — may indicate structural issues.', cat:'structure' });
    }

    if (numPages > checkCount) {
      checks.push({ type:'info', title:`Only first ${checkCount} of ${numPages} pages inspected`, desc:'For large documents, only the first 20 pages are deeply inspected.', cat:'structure' });
    }

    // ── 4. Security ──────────────────────────────────────────────────────────
    updateProgress(78, 'Checking security…');
    await sleep(80);

    try {
      const perms = await pdfDoc.getPermissions();
      if (perms === null) {
        checks.push({ type:'pass', title:'No access restrictions', desc:'PDF has no permission flags set — fully open document.', cat:'security' });
      } else {
        checks.push({ type:'warn', title:'Permission restrictions active', desc:'This PDF has at least one permission restriction flag set.', cat:'security' });
        const permBits = [
          [4,   'Print'],
          [8,   'Modify'],
          [16,  'Copy text/images'],
          [32,  'Add annotations'],
          [256, 'Fill forms'],
          [512, 'Extract content'],
          [1024,'Assemble document'],
          [2048,'Print high-res'],
        ];
        permBits.forEach(([bit, name]) => {
          const allowed = !!(perms & bit);
          checks.push({
            type: allowed ? 'info' : 'info',
            title: `${name}: ${allowed ? '✅ Allowed' : '🚫 Restricted'}`,
            desc: `Permission bit for "${name}" is ${allowed ? 'enabled' : 'disabled'}.`,
            cat: 'security'
          });
        });
      }
    } catch(e) {
      checks.push({ type:'info', title:'Could not read permission flags', desc:'Permissions check skipped: ' + e.message, cat:'security' });
    }

    // Password check (we know if we got here it's not encrypted since we opened it)
    checks.push({ type:'pass', title:'No open password', desc:'PDF opened without a password — no user password is set.', cat:'security' });

    // JavaScript check via fingerprint/metadata hint
    const hasJS = producer.toLowerCase().includes('acrobat') || creator.toLowerCase().includes('acrobat');
    if (hasJS) {
      checks.push({ type:'info', title:'Created with Adobe Acrobat', desc:'Acrobat PDFs may contain JavaScript — inspect with a dedicated PDF/A validator if needed.', cat:'security' });
    }

    // ── 5. Outline / links ───────────────────────────────────────────────────
    updateProgress(88, 'Checking bookmarks & outline…');
    await sleep(60);

    try {
      const outline = await pdfDoc.getOutline();
      if (outline && outline.length > 0) {
        checks.push({ type:'pass', title:`Bookmarks / outline found (${outline.length} top-level items)`, desc:'Document contains a navigation outline — good for usability.', cat:'structure' });
      } else {
        checks.push({ type:'info', title:'No bookmarks/outline', desc:'No document outline found. For long documents, bookmarks improve navigation.', cat:'structure' });
      }
    } catch(e) {
      checks.push({ type:'info', title:'Outline unreadable', desc:'Could not load PDF outline: ' + e.message, cat:'structure' });
    }

    // Attachments
    try {
      const attachments = await pdfDoc.getAttachments();
      if (attachments && Object.keys(attachments).length > 0) {
        checks.push({ type:'info', title:`Embedded attachments: ${Object.keys(attachments).length}`, desc:'PDF contains embedded file attachments — be cautious when opening from untrusted sources.', cat:'security' });
      } else {
        checks.push({ type:'pass', title:'No embedded attachments', desc:'PDF has no embedded file attachments.', cat:'security' });
      }
    } catch(e) { /* skip */ }

    // ── Done ──────────────────────────────────────────────────────────────────
    updateProgress(100, 'Done!');
    reportData = { file: currentFile.name, size: currentFile.size, pages: numPages, checks, meta: metaInfo };

    // Score
    const fails = checks.filter(c => c.type === 'fail').length;
    const warns = checks.filter(c => c.type === 'warn').length;
    const passes = checks.filter(c => c.type === 'pass').length;
    const total = fails + warns + passes;
    const score = total > 0 ? Math.max(0, Math.round(100 - (fails * 20) - (warns * 5))) : 100;

    document.getElementById('cntPass').textContent = passes;
    document.getElementById('cntWarn').textContent = warns;
    document.getElementById('cntFail').textContent = fails;
    document.getElementById('cntInfo').textContent = checks.filter(c => c.type === 'info').length;

    setScore(score, fails, warns);
    renderSummary(checks);
    renderMetadata(metaInfo, meta.metadata, pdfVersion, isLinearized);
    renderStructure(checks, pageSizes, numPages);
    renderSecurity(checks);

    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('reportActions').classList.remove('hidden');
    showToast(`Validation complete — score ${score}/100`);

  } catch(err) {
    console.error(err);
    showToast('Validation failed: ' + err.message, true);
    document.getElementById('progressArea').classList.add('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-clipboard-check"></i> Validate PDF';
  }
});

function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

function isCanvasBlank(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] < 245 || d[i+1] < 245 || d[i+2] < 245) return false;
  }
  return true;
}

function getPageSizeLabel(w, h) {
  const eps = 5;
  const near = (a, b) => Math.abs(a - b) < eps;
  if (near(w, 595) && near(h, 842)) return 'A4 portrait';
  if (near(w, 842) && near(h, 595)) return 'A4 landscape';
  if (near(w, 612) && near(h, 792)) return 'US Letter portrait';
  if (near(w, 792) && near(h, 612)) return 'US Letter landscape';
  if (near(w, 1190) && near(h, 1684)) return 'A0';
  if (near(w, 841) && near(h, 1189)) return 'A1';
  if (near(w, 595) && near(h, 420)) return 'A5 landscape';
  return `${w}×${h} pt`;
}

function formatPDFDate(d) {
  if (!d) return '—';
  // D:YYYYMMDDHHmmss
  const m = d.match(/D:(\d{4})(\d{2})(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return d;
}

function setScore(score, fails, warns) {
  const arc = document.getElementById('scoreArc');
  const circ = 301.59;
  arc.style.strokeDashoffset = circ - (score / 100) * circ;
  let color, label, bannerClass, bannerIcon, bannerTitle, bannerDesc;

  if (fails > 0) {
    color = '#dc2626'; label = 'Issues Found'; bannerClass = 'fail';
    bannerIcon = 'fas fa-times-circle'; bannerTitle = 'Errors detected';
    bannerDesc = `${fails} critical issue(s) found. Review errors in the report below.`;
  } else if (warns > 0) {
    color = '#d97706'; label = 'Warnings'; bannerClass = 'warn';
    bannerIcon = 'fas fa-exclamation-circle'; bannerTitle = 'Warnings found';
    bannerDesc = `${warns} warning(s) found. PDF is functional but could be improved.`;
  } else {
    color = '#16a34a'; label = 'All Checks Pass'; bannerClass = 'pass';
    bannerIcon = 'fas fa-check-circle'; bannerTitle = 'PDF looks healthy';
    bannerDesc = 'No errors or warnings. All validation checks passed.';
  }

  arc.style.stroke = color;
  document.getElementById('scoreNum').textContent = score;
  document.getElementById('scoreNum').style.color = color;
  document.getElementById('scoreLabel').textContent = label;
  document.getElementById('scoreLabel').style.color = color;

  const banner = document.getElementById('statusBanner');
  banner.className = 'status-banner ' + bannerClass;
  banner.classList.remove('hidden');
  document.getElementById('statusIcon').className = bannerIcon;
  document.getElementById('statusTitle').textContent = bannerTitle;
  document.getElementById('statusDesc').textContent = bannerDesc;
}

function checkRow(c) {
  const icons = { pass: 'fas fa-check-circle', warn: 'fas fa-exclamation-circle', fail: 'fas fa-times-circle', info: 'fas fa-info-circle' };
  return `<div class="check-row ${c.type}">
    <i class="check-icon ${icons[c.type]}"></i>
    <div><span class="check-title">${c.title}</span><span class="check-desc">${c.desc}</span></div>
  </div>`;
}

function renderSummary(checks) {
  const el = document.getElementById('summaryList');
  const ordered = [
    ...checks.filter(c => c.type === 'fail'),
    ...checks.filter(c => c.type === 'warn'),
    ...checks.filter(c => c.type === 'pass'),
    ...checks.filter(c => c.type === 'info'),
  ];
  el.innerHTML = ordered.map(checkRow).join('');
}

function renderMetadata(info, xmpMeta, ver, linearized) {
  const el = document.getElementById('metaContent');
  const row = (k, v) => `<div class="meta-row"><span>${k}</span><span>${v || '<em style="color:#9ca3af">Not set</em>'}</span></div>`;
  el.innerHTML = `
    ${row('Title', info.Title)}
    ${row('Author', info.Author)}
    ${row('Subject', info.Subject)}
    ${row('Keywords', info.Keywords)}
    ${row('Creator', info.Creator)}
    ${row('Producer', info.Producer)}
    ${row('PDF Version', ver ? 'PDF ' + ver : '')}
    ${row('Created', formatPDFDate(info.CreationDate))}
    ${row('Modified', formatPDFDate(info.ModDate))}
    ${row('XMP Metadata', xmpMeta ? '✅ Present' : '❌ Not present')}
    ${row('Linearized', linearized === true ? '✅ Yes (fast web view)' : linearized === false ? '❌ No' : '—')}
    ${row('Tagged PDF', info.IsMarked ? '✅ Yes' : '❌ No')}
    ${row('XFA (forms)', info.IsXFAPresent ? '✅ Present' : 'No')}
  `;
}

function renderStructure(checks, pageSizes, numPages) {
  const el = document.getElementById('structContent');
  const structChecks = checks.filter(c => c.cat === 'structure');
  const uniqueSizes = [...new Set(pageSizes.map(s => `${s.w}×${s.h}`))];

  let sizeHtml = uniqueSizes.map(s => {
    const [w, h] = s.split('×').map(Number);
    return `<span class="pbadge pbadge-gray"><i class="fas fa-file"></i> ${getPageSizeLabel(w, h)}</span>`;
  }).join('');

  el.innerHTML = `
    <div style="margin-bottom:1rem">
      <div style="font-size:.8rem;font-weight:700;color:#1f2937;margin-bottom:6px">Page sizes detected</div>
      <div>${sizeHtml || '<span style="color:#9ca3af;font-size:.8rem">No pages inspected</span>'}</div>
    </div>
    <div class="check-list">${structChecks.map(checkRow).join('')}</div>
  `;
}

function renderSecurity(checks) {
  const el = document.getElementById('secContent');
  const secChecks = checks.filter(c => c.cat === 'security');
  el.innerHTML = `<div class="check-list">${secChecks.map(checkRow).join('')}</div>`;
}

// ── Download report ───────────────────────────────────────────────────────────
document.getElementById('dlReportBtn').addEventListener('click', () => {
  if (!reportData) return;
  const json = JSON.stringify(reportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFile.name.replace(/\.pdf$/i, '_validation_report.json');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

document.getElementById('validateAnotherBtn').addEventListener('click', () => {
  pdfDoc = null; currentFile = null; reportData = null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('thumbStrip').innerHTML = '';
  showToast('Ready for new PDF file');
});

function resetAll() {
  pdfDoc = null; currentFile = null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
}

// ── File input ────────────────────────────────────────────────────────────────
const dz = document.getElementById('dropZone');
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag-over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
dz.addEventListener('drop', async e => {
  e.preventDefault(); dz.classList.remove('drag-over');
  if (e.dataTransfer.files.length) await handleFile(e.dataTransfer.files[0]);
});
document.getElementById('selectFilesBtn').addEventListener('click', () => document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change', async e => {
  if (e.target.files.length) await handleFile(e.target.files[0]);
  e.target.value = '';
});

showToast('PDF validate tool ready — drop a PDF to begin');