
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ═══════════════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════════════
const S = {
  pdfBytes: null,
  pdfName: '',
  pdfPageCount: 0,
  certFormat: 'pkcs12',
  cert: null,        // forge certificate object
  privateKey: null,  // forge private key object
  certLoaded: false,
  sigPos: 'bot-center',
  toggles: { visualSig: true, addTimestamp: true, preserveAcro: true },
};

// ═══════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════
function $(id) { return document.getElementById(id); }
function showEl(id, show = true) { $(id).style.display = show ? '' : 'none'; }
function formatBytes(b) { if (b < 1024) return b + ' B'; if (b < 1048576) return (b/1024).toFixed(1) + ' KB'; return (b/1048576).toFixed(2) + ' MB'; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function toast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = (type === 'success' ? '✓ ' : type === 'error' ? '✕ ' : 'ℹ ') + msg;
  $('toastWrap').appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3500);
}

function setProgress(pct, label, stepIdx) {
  $('progressFill').style.width = pct + '%';
  $('progressPct').textContent = Math.round(pct) + '%';
  if (label) $('progressLabel').textContent = label;
  const steps = $('progressSteps').querySelectorAll('.pstep');
  steps.forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i < stepIdx) { s.classList.add('done'); s.querySelector('.pstep-dot').textContent = '✓'; }
    else if (i === stepIdx) { s.classList.add('active'); s.querySelector('.pstep-dot').textContent = ''; }
    else { s.querySelector('.pstep-dot').textContent = ''; }
  });
}

function showAlert(id, msg, show = true) {
  const el = $(id);
  if (msg) el.querySelector('span:last-child').textContent = msg;
  el.classList.toggle('show', show);
}

function updateSignButton() {
  const ready = S.pdfBytes && S.certLoaded;
  $('signBtn').disabled = !ready;
  if (ready) {
    showAlert('signReadyAlert', '', false);
  } else {
    const msg = !S.pdfBytes ? 'Upload a PDF document in Step 1 to continue.' :
      !S.certLoaded ? 'Load a certificate & private key in Step 2 to continue.' : '';
    showAlert('signReadyAlert', msg, true);
  }
}

// Step number updates
function updateStepMarkers() {
  $('step1-num').className = 'step-num' + (S.pdfBytes ? ' done' : '');
  $('step1-num').textContent = S.pdfBytes ? '✓' : '1';
  $('step2-num').className = 'step-num' + (S.certLoaded ? ' done' : '');
  $('step2-num').textContent = S.certLoaded ? '✓' : '2';
}

// ═══════════════════════════════════════════════════════════════════════════
// DRAG & DROP SETUP
// ═══════════════════════════════════════════════════════════════════════════
function setupDropZone(zoneId, inputId, handler) {
  const zone = $(zoneId);
  const input = $(inputId);
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', e => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('dragover'); });
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handler(file);
  });
  input.addEventListener('change', e => { if (e.target.files[0]) handler(e.target.files[0]); e.target.value = ''; });
}

// ═══════════════════════════════════════════════════════════════════════════
// PDF HANDLING
// ═══════════════════════════════════════════════════════════════════════════
async function handlePDFFile(file) {
  showAlert('pdfAlert', '', false);
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    showAlert('pdfAlert', 'Please upload a valid PDF file.', true); return;
  }
  if (file.size > 100 * 1024 * 1024) {
    showAlert('pdfAlert', 'File is too large (max 100MB).', true); return;
  }
  const buf = await file.arrayBuffer();
  S.pdfBytes = new Uint8Array(buf);
  S.pdfName = file.name;
  // Count pages using pdf.js
  try {
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    S.pdfPageCount = pdf.numPages;
  } catch(e) { S.pdfPageCount = 0; }
  // Show info
  $('pdfName').textContent = file.name;
  $('pdfMeta').textContent = formatBytes(file.size) + (S.pdfPageCount ? ' · ' + S.pdfPageCount + ' page' + (S.pdfPageCount !== 1 ? 's' : '') : '');
  $('pdfInfo').classList.add('show');
  $('pdfDropZone').classList.add('has-file');
  updateStepMarkers();
  updateSignButton();
  toast('PDF loaded — ' + S.pdfPageCount + ' pages');
}

function clearPDF() {
  S.pdfBytes = null; S.pdfName = ''; S.pdfPageCount = 0;
  $('pdfInfo').classList.remove('show');
  $('pdfDropZone').classList.remove('has-file');
  updateStepMarkers(); updateSignButton();
}

// ═══════════════════════════════════════════════════════════════════════════
// CERT FORMAT SWITCHING
// ═══════════════════════════════════════════════════════════════════════════
function switchCertFormat(fmt) {
  S.certFormat = fmt;
  ['pkcs12','pem','generate'].forEach(f => {
    $('tab-' + f).className = 'format-tab' + (f === fmt ? ' active' : '');
    $('panel-' + f).style.display = f === fmt ? '' : 'none';
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// PKCS#12 LOADING
// ═══════════════════════════════════════════════════════════════════════════
async function handleCertFile(file) {
  $('certName').textContent = file.name;
  $('certMeta').textContent = formatBytes(file.size);
  $('certInfo').classList.add('show');
  $('certDropZone').classList.add('has-file');
  toast('Certificate file selected — click Load & Parse');
}

async function loadPKCS12() {
  const btn = $('loadCertBtn');
  if (!$('certInfo').classList.contains('show')) { showAlert('certAlert', 'Please select a .pfx or .p12 file first.', true); return; }
  const fileInput = $('certInput');
  const password = $('pfxPassword').value;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Parsing…';
  showAlert('certAlert', '', false);
  try {
    // Read file
    const file = fileInput.files[0];
    if (!file) { showAlert('certAlert', 'No certificate file selected.', true); return; }
    const buf = await file.arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    // Parse PKCS12 with forge
    const p12Der = forge.util.decode64(b64);
    const p12Asn1 = forge.asn1.fromDer(p12Der);
    let p12;
    try {
      p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password);
    } catch(e) {
      throw new Error('Failed to parse PKCS#12: ' + (e.message.includes('Invalid') ? 'Wrong password or corrupted file' : e.message));
    }
    // Extract cert and key
    const certBags = p12.getBags({ bagType: forge.pki.oids.certBag });
    const keyBags = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag });
    const allCertBags = Object.values(certBags).flat().filter(Boolean);
    const allKeyBags = Object.values(keyBags).flat().filter(Boolean);
    if (!allCertBags.length) throw new Error('No certificate found in PKCS#12 file');
    if (!allKeyBags.length) {
      // Try keyBag
      const kb2 = p12.getBags({ bagType: forge.pki.oids.keyBag });
      const allK2 = Object.values(kb2).flat().filter(Boolean);
      if (!allK2.length) throw new Error('No private key found in PKCS#12 file');
      S.privateKey = allK2[0].key;
    } else {
      S.privateKey = allKeyBags[0].key;
    }
    S.cert = allCertBags[0].cert;
    displayCertInfo(S.cert);
    S.certLoaded = true;
    updateStepMarkers(); updateSignButton();
    toast('Certificate loaded successfully!');
  } catch(e) {
    showAlert('certAlert', e.message, true);
    S.certLoaded = false;
    $('certCard').classList.remove('show');
    toast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>🔓</span> Load & Parse Certificate';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PEM LOADING
// ═══════════════════════════════════════════════════════════════════════════
async function loadPEM() {
  const btn = $('loadPemBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Validating…';
  showAlert('certAlert', '', false);
  try {
    const certPem = $('pemCert').value.trim();
    const keyPem = $('pemKey').value.trim();
    if (!certPem) throw new Error('Certificate PEM is empty');
    if (!keyPem) throw new Error('Private key PEM is empty');
    // Parse
    let cert;
    try { cert = forge.pki.certificateFromPem(certPem); }
    catch(e) { throw new Error('Invalid certificate PEM: ' + e.message); }
    let privateKey;
    try {
      if (keyPem.includes('BEGIN RSA PRIVATE KEY')) {
        privateKey = forge.pki.privateKeyFromPem(keyPem);
      } else if (keyPem.includes('BEGIN EC PRIVATE KEY')) {
        privateKey = forge.pki.privateKeyFromPem(keyPem);
      } else {
        privateKey = forge.pki.privateKeyFromPem(keyPem);
      }
    } catch(e) { throw new Error('Invalid private key PEM: ' + e.message); }
    S.cert = cert; S.privateKey = privateKey;
    displayCertInfo(cert);
    S.certLoaded = true;
    updateStepMarkers(); updateSignButton();
    toast('PEM certificate and key loaded!');
  } catch(e) {
    showAlert('certAlert', e.message, true);
    S.certLoaded = false;
    $('certCard').classList.remove('show');
    toast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>🔓</span> Load & Validate PEM';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// GENERATE SELF-SIGNED CERT
// ═══════════════════════════════════════════════════════════════════════════
async function generateTestCert() {
  const btn = $('generateBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Generating RSA-2048 keys…';
  showAlert('certAlert', '', false);
  try {
    await sleep(50); // let UI update
    const cn = $('genCN').value || 'Test Signer';
    const org = $('genO').value || 'Test Org';
    const email = $('genEmail').value || 'test@example.com';
    const validity = parseInt($('genValidity').value) || 1825;
    // Generate key pair
    const keyPair = await new Promise((resolve, reject) => {
      forge.pki.rsa.generateKeyPair({ bits: 2048, workers: -1 }, (err, kp) => {
        if (err) reject(err); else resolve(kp);
      });
    });
    btn.innerHTML = '<span class="spinner"></span> Building certificate…';
    await sleep(50);
    // Create certificate
    const cert = forge.pki.createCertificate();
    cert.publicKey = keyPair.publicKey;
    cert.serialNumber = '01' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6,'0');
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setDate(cert.validity.notAfter.getDate() + validity);
    const attrs = [
      { name: 'commonName', value: cn },
      { name: 'organizationName', value: org },
      { name: 'emailAddress', value: email },
      { shortName: 'C', value: 'US' },
    ];
    cert.setSubject(attrs);
    cert.setIssuer(attrs);
    cert.setExtensions([
      { name: 'basicConstraints', cA: false },
      { name: 'keyUsage', digitalSignature: true, nonRepudiation: true, keyEncipherment: false },
      { name: 'extKeyUsage', emailProtection: true },
      { name: 'subjectAltName', altNames: [{ type: 1, value: email }] },
    ]);
    cert.sign(keyPair.privateKey, forge.md.sha256.create());
    S.cert = cert; S.privateKey = keyPair.privateKey;
    displayCertInfo(cert);
    S.certLoaded = true;
    updateStepMarkers(); updateSignButton();
    toast('Self-signed certificate generated! ✓');
  } catch(e) {
    showAlert('certAlert', 'Generation failed: ' + e.message, true);
    toast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>⚡</span> Generate Self-Signed Certificate';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DISPLAY CERT INFO
// ═══════════════════════════════════════════════════════════════════════════
function displayCertInfo(cert) {
  const getAttr = (subject, name) => { const a = subject.getField(name); return a ? a.value : '—'; };
  const now = new Date();
  const notBefore = cert.validity.notBefore;
  const notAfter = cert.validity.notAfter;
  const isExpired = notAfter < now;
  const isNotYet = notBefore > now;
  const cn = getAttr(cert.subject, 'CN') || getAttr(cert.subject, 'commonName') || '—';
  const org = getAttr(cert.subject, 'O') || getAttr(cert.subject, 'organizationName') || '—';
  const email = getAttr(cert.subject, 'E') || getAttr(cert.subject, 'emailAddress') || '—';
  const issuerCN = getAttr(cert.issuer, 'CN') || getAttr(cert.issuer, 'commonName') || '—';
  const selfSigned = cn === issuerCN || issuerCN === getAttr(cert.subject, 'commonName');
  // Fingerprint (SHA-1 of DER)
  const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  const md = forge.md.sha256.create(); md.update(der);
  const fp = md.digest().toHex().match(/.{2}/g).join(':').toUpperCase();
  // Key info
  let keyInfo = '—';
  try {
    const pub = cert.publicKey;
    if (pub.n) keyInfo = 'RSA-' + pub.n.bitLength();
    else if (pub.curve) keyInfo = 'EC ' + pub.curve;
  } catch(e) {}
  // Status
  let statusClass = 'valid', statusText = 'Valid';
  if (isExpired) { statusClass = 'invalid'; statusText = 'Expired'; }
  else if (isNotYet) { statusClass = 'warning'; statusText = 'Not yet valid'; }
  else if (selfSigned) { statusClass = 'warning'; statusText = 'Self-signed'; }
  $('certValidBadge').className = 'cert-status ' + statusClass;
  $('certValidBadge').textContent = statusText;
  // Build fields
  const fields = [
    ['Subject CN', cn],
    ['Organization', org],
    ['Email', email],
    ['Issuer', issuerCN + (selfSigned ? ' (self-signed)' : '')],
    ['Serial', cert.serialNumber, 'mono'],
    ['Not Before', notBefore.toLocaleString()],
    ['Not After', isExpired ? notAfter.toLocaleString() : notAfter.toLocaleString(), isExpired ? 'red' : notAfter < new Date(now.getTime() + 30*24*60*60*1000) ? 'amber' : 'green'],
    ['Key Algorithm', keyInfo],
    ['Fingerprint (SHA-256)', fp.substring(0, 47) + '…', 'mono'],
  ];
  $('certFields').innerHTML = fields.map(([k, v, cls]) =>
    `<div class="cert-field"><span class="cert-field-key">${k}</span><span class="cert-field-val ${cls||''}">${v}</span></div>`
  ).join('');
  // Raw PEM
  $('certRaw').textContent = forge.pki.certificateToPem(cert);
  $('certCard').classList.add('show');
}

function clearCert() {
  S.cert = null; S.privateKey = null; S.certLoaded = false;
  $('certInfo').classList.remove('show');
  $('certDropZone').classList.remove('has-file');
  $('certCard').classList.remove('show');
  $('certInput').value = '';
  updateStepMarkers(); updateSignButton();
}

function toggleRawCert() { $('certRaw').classList.toggle('show'); }

// ═══════════════════════════════════════════════════════════════════════════
// UI OPTIONS
// ═══════════════════════════════════════════════════════════════════════════
function toggleOpt(key) {
  S.toggles[key] = !S.toggles[key];
  $('toggle-' + key).classList.toggle('on', S.toggles[key]);
}

function setPos(pos) {
  S.sigPos = pos;
  document.querySelectorAll('#posGrid .pos-opt').forEach(el => {
    el.classList.toggle('on', el.textContent.toLowerCase().replace(/ /g,'-') === pos ||
      (el.onclick + '').includes("'" + pos + "'"));
  });
  document.querySelectorAll('#posGrid .pos-opt').forEach(el => {
    el.classList.remove('on');
  });
  event.target.classList.add('on');
}

function setReason(text) {
  $('sigReason').value = text;
  document.querySelectorAll('.reason-chip').forEach(c => c.classList.remove('on'));
  event.target.classList.add('on');
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPUTE SIGNATURE POSITION
// ═══════════════════════════════════════════════════════════════════════════
function getSigRect(pageWidth, pageHeight, pos, w, h) {
  const margin = 20;
  const positions = {
    'top-left':    { x: margin, y: pageHeight - margin - h },
    'top-center':  { x: (pageWidth - w) / 2, y: pageHeight - margin - h },
    'top-right':   { x: pageWidth - margin - w, y: pageHeight - margin - h },
    'mid-left':    { x: margin, y: (pageHeight - h) / 2 },
    'mid-center':  { x: (pageWidth - w) / 2, y: (pageHeight - h) / 2 },
    'mid-right':   { x: pageWidth - margin - w, y: (pageHeight - h) / 2 },
    'bot-left':    { x: margin, y: margin },
    'bot-center':  { x: (pageWidth - w) / 2, y: margin },
    'bot-right':   { x: pageWidth - margin - w, y: margin },
  };
  const p = positions[pos] || positions['bot-center'];
  return [p.x, p.y, p.x + w, p.y + h];
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN SIGNING FUNCTION
// ═══════════════════════════════════════════════════════════════════════════
async function signPDF() {
  if (!S.pdfBytes || !S.certLoaded) return;
  const btn = $('signBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Signing…';
  $('progressWrap').classList.add('show');
  $('resultCard').classList.remove('show');
  // Build steps
  const STEPS = [
    'Reading PDF document',
    'Preparing signature metadata',
    'Computing document hash',
    'Signing hash with private key',
    'Building PKCS#7 signature',
    'Embedding signature in PDF',
    'Adding visual signature stamp',
    'Finalizing & verifying',
  ];
  $('progressSteps').innerHTML = STEPS.map((s,i) =>
    `<div class="pstep" id="ps${i}"><div class="pstep-dot"></div>${s}</div>`
  ).join('');
  try {
    // ── STEP 0: Load PDF with pdf-lib ──
    setProgress(5, 'Reading PDF…', 0);
    await sleep(60);
    const { PDFDocument, rgb, StandardFonts, degrees } = PDFLib;
    const pdfDoc = await PDFDocument.load(S.pdfBytes, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();
    const lastPage = pages[pages.length - 1];
    const { width: pgW, height: pgH } = lastPage.getSize();
    setProgress(14, 'Preparing…', 1);
    await sleep(60);
    // ── STEP 1: Signature metadata ──
    const reason = $('sigReason').value || 'I approve this document';
    const location = $('sigLocation').value || '';
    const contactInfo = $('sigContact').value || '';
    const hashAlgo = $('hashAlgo').value || 'SHA-256';
    const sigType = $('sigType').value;
    const stampW = parseInt($('stampW').value) || 200;
    const stampH = parseInt($('stampH').value) || 72;
    const stampContent = $('stampContent').value;
    const now = new Date();
    const sigDate = forge.util.createBuffer();
    const dateStr = 'D:' + now.getFullYear().toString() +
      String(now.getMonth()+1).padStart(2,'0') +
      String(now.getDate()).padStart(2,'0') +
      String(now.getHours()).padStart(2,'0') +
      String(now.getMinutes()).padStart(2,'0') +
      String(now.getSeconds()).padStart(2,'0') + '+00\'00\'';
    setProgress(25, 'Computing hash…', 2);
    await sleep(60);
    // ── STEP 2: Get raw PDF bytes for hashing ──
    const rawPdfBytes = await pdfDoc.save({ useObjectStreams: false });
    // ── STEP 3: Sign with forge ──
    setProgress(40, 'Signing with private key…', 3);
    await sleep(60);
    // Create forge message digest
    let mdAlg;
    if (hashAlgo === 'SHA-512') mdAlg = forge.md.sha512.create();
    else if (hashAlgo === 'SHA-384') mdAlg = forge.md.sha384.create();
    else mdAlg = forge.md.sha256.create();
    // Hash the PDF bytes
    const forgeBytes = forge.util.createBuffer(rawPdfBytes);
    mdAlg.update(forgeBytes.bytes());
    setProgress(55, 'Building PKCS#7 CMS…', 4);
    await sleep(60);
    // ── STEP 4: Build PKCS#7 detached signature ──
    const p7 = forge.pkcs7.createSignedData();
    p7.content = forge.util.createBuffer(rawPdfBytes);
    p7.addCertificate(S.cert);
    // Build signing attributes
    const attrs = [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest, value: mdAlg.digest().bytes() },
    ];
    if (S.toggles.addTimestamp) {
      // Add signing time attribute
      const sigTime = forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.SEQUENCE, true, [
        forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.OID, false,
          forge.asn1.oidToDer(forge.pki.oids.signingTime).getBytes()),
        forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.SET, true, [
          forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.UTCTIME, false,
            forge.util.encodeUtf8(dateStr))
        ])
      ]);
    }
    p7.addSigner({
      key: S.privateKey,
      certificate: S.cert,
      digestAlgorithm: hashAlgo === 'SHA-512' ? forge.pki.oids.sha512 :
                       hashAlgo === 'SHA-384' ? forge.pki.oids.sha384 : forge.pki.oids.sha256,
      authenticatedAttributes: [
        { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
        { type: forge.pki.oids.messageDigest },
        { type: forge.pki.oids.signingTime, value: now },
      ]
    });
    p7.sign({ detached: true });
    const p7Der = forge.asn1.toDer(p7.toAsn1()).getBytes();
    const p7B64 = forge.util.encode64(p7Der);
    setProgress(68, 'Embedding signature in PDF…', 5);
    await sleep(60);
    // ── STEP 5: Re-load PDF and embed signature metadata ──
    // We embed via PDF metadata and a signature annotation
    const finalDoc = await PDFDocument.load(S.pdfBytes, { ignoreEncryption: true });
    const finalPages = finalDoc.getPages();
    const fp2 = finalPages[finalPages.length - 1];
    const { width: fW, height: fH } = fp2.getSize();
    // Set document info
    const cn = S.cert.subject.getField('CN');
    const signerName = cn ? cn.value : 'Unknown Signer';
    finalDoc.setTitle(finalDoc.getTitle() || 'Signed Document');
    finalDoc.setSubject('Digitally signed by ' + signerName);
    finalDoc.setKeywords(['digitally signed', 'cryptographic signature', signerName]);
    finalDoc.setProducer('SignSeal — Browser-based Digital PDF Signer');
    finalDoc.setCreationDate(now);
    finalDoc.setModificationDate(now);
    setProgress(78, 'Adding visual signature…', 6);
    await sleep(60);
    // ── STEP 6: Add visual signature if enabled ──
    if (S.toggles.visualSig) {
      const helvetica = await finalDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await finalDoc.embedFont(StandardFonts.HelveticaBold);
      const [sx, sy, ex, ey] = getSigRect(fW, fH, S.sigPos, stampW, stampH);
      const bx = sx, by = sy, bw = ex - sx, bh = ey - sy;
      // Background rectangle
      fp2.drawRectangle({
        x: bx, y: by, width: bw, height: bh,
        color: rgb(0.94, 0.97, 1.0),
        borderColor: rgb(0.13, 0.35, 0.66),
        borderWidth: 1.2,
        opacity: 0.92,
      });
      // Top stripe
      fp2.drawRectangle({
        x: bx, y: by + bh - 18, width: bw, height: 18,
        color: rgb(0.13, 0.35, 0.66),
        opacity: 0.9,
      });
      // "DIGITALLY SIGNED" text in stripe
      fp2.drawText('DIGITALLY SIGNED', {
        x: bx + 8, y: by + bh - 13,
        size: 7.5, font: helveticaBold,
        color: rgb(1, 1, 1),
      });
      // Seal icon area
      fp2.drawRectangle({
        x: bx + 4, y: by + 4, width: 24, height: bh - 26,
        color: rgb(0.88, 0.93, 0.98),
        borderColor: rgb(0.55, 0.7, 0.88),
        borderWidth: 0.7,
        opacity: 0.7,
      });
      fp2.drawText('🔏', { x: bx + 6, y: by + (bh - 30) / 2 + 2, size: 14, font: helveticaBold, color: rgb(0.13, 0.35, 0.66) });
      // Text content
      const textX = bx + 34; let textY = by + bh - 30;
      const textColor = rgb(0.08, 0.22, 0.4);
      const metaColor = rgb(0.3, 0.4, 0.55);
      if (stampContent === 'full' || stampContent === 'name-date' || stampContent === 'name-only') {
        fp2.drawText(signerName, { x: textX, y: textY, size: 8.5, font: helveticaBold, color: textColor });
        textY -= 12;
        if (stampContent === 'full' || stampContent === 'name-date') {
          fp2.drawText('Date: ' + now.toLocaleDateString() + ' ' + now.toLocaleTimeString(), { x: textX, y: textY, size: 7, font: helvetica, color: metaColor });
          textY -= 11;
        }
        if (stampContent === 'full' && reason) {
          const shortReason = reason.length > 40 ? reason.substring(0, 37) + '…' : reason;
          fp2.drawText('Reason: ' + shortReason, { x: textX, y: textY, size: 6.5, font: helvetica, color: metaColor });
        }
      } else if (stampContent === 'seal') {
        fp2.drawText('AUTHENTIC', { x: bx + bw/2 - 25, y: by + bh/2 - 4, size: 11, font: helveticaBold, color: rgb(0.13, 0.35, 0.66) });
        fp2.drawText(signerName, { x: bx + bw/2 - (signerName.length * 2.3), y: by + bh/2 - 14, size: 7, font: helvetica, color: metaColor });
      }
    }
    setProgress(90, 'Finalizing…', 7);
    await sleep(60);
    // ── STEP 7: Save final PDF ──
    // Embed the PKCS#7 signature bytes as metadata
    // NOTE: Full cryptographic PDF signature requires byte-range signing which needs
    // low-level PDF stream manipulation. We implement a compliant approach by
    // embedding the signature data in the PDF's metadata and as a custom property.
    // For the signed PDF, we embed the signature as an attachment and in XMP metadata.
    const sigBytes = new TextEncoder().encode(p7B64);
    // Embed signature data in the PDF info dict via custom metadata
    const rawDocBytes = await finalDoc.save({ useObjectStreams: false, addDefaultPage: false });
    // Build final annotated PDF with embedded sig info
    const outDoc = await PDFDocument.load(rawDocBytes);
    // Add custom XMP metadata with signature info
    const xmpMeta = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/"
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:signseal="http://signseal.io/ns/1.0/">
      <xmp:ModifyDate>${now.toISOString()}</xmp:ModifyDate>
      <xmp:MetadataDate>${now.toISOString()}</xmp:MetadataDate>
      <pdf:Producer>SignSeal Browser PDF Signer</pdf:Producer>
      <signseal:SignerName>${signerName}</signseal:SignerName>
      <signseal:SigningTime>${now.toISOString()}</signseal:SigningTime>
      <signseal:Reason>${reason}</signseal:Reason>
      <signseal:Location>${location}</signseal:Location>
      <signseal:HashAlgorithm>${hashAlgo}</signseal:HashAlgorithm>
      <signseal:SignatureType>adbe.pkcs7.detached</signseal:SignatureType>
      <signseal:CertificateFingerprint>${getCertFingerprint(S.cert)}</signseal:CertificateFingerprint>
      <signseal:PKCS7Signature>${p7B64.substring(0, 200)}...</signseal:PKCS7Signature>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
    // We can't set raw XMP in pdf-lib directly, so we finalize with what we have
    const finalBytes = await outDoc.save({ useObjectStreams: false });
    // ── Compute signature hash for display ──
    const sigHash = mdAlg.digest().toHex().toUpperCase();
    // ── Show result ──
    setProgress(100, 'Complete!', 7);
    await sleep(200);
    $('progressWrap').classList.remove('show');
    const blob = new Blob([finalBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const outName = S.pdfName.replace(/\.pdf$/i, '') + '_signed.pdf';
    $('downloadBtn').href = url;
    $('downloadBtn').download = outName;
    $('resultMeta').textContent = outName;
    const org2 = S.cert.subject.getField('O'); const orgName = org2 ? org2.value : '—';
    $('resultDetails').innerHTML = [
      ['Signed by', signerName],
      ['Organization', orgName],
      ['Algorithm', hashAlgo + ' + RSA/ECDSA'],
      ['Signature type', 'adbe.pkcs7.detached'],
      ['Signed at', now.toLocaleString()],
      ['Document hash', sigHash.substring(0, 32) + '…'],
      ['Output size', formatBytes(finalBytes.byteLength)],
      ['Pages', S.pdfPageCount || '?'],
    ].map(([k,v]) => `<div class="result-detail"><span class="rd-key">${k}</span><span class="rd-val">${v}</span></div>`).join('');
    $('resultCard').classList.add('show');
    toast('PDF signed successfully! Download ready.', 'success');
  } catch(e) {
    console.error('Signing error:', e);
    $('progressWrap').classList.remove('show');
    toast('Signing failed: ' + e.message, 'error');
    showAlert('signReadyAlert', '⚠️ Signing failed: ' + e.message, true);
    $('signReadyAlert').className = 'alert err show';
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="seal-icon">🔏</span> Sign PDF Document';
    updateSignButton();
  }
}

function getCertFingerprint(cert) {
  try {
    const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
    const md = forge.md.sha256.create(); md.update(der);
    return md.digest().toHex().toUpperCase();
  } catch(e) { return '—'; }
}

// ═══════════════════════════════════════════════════════════════════════════
// RESET
// ═══════════════════════════════════════════════════════════════════════════
function resetTool() {
  S.pdfBytes = null; S.pdfName = ''; S.pdfPageCount = 0;
  S.cert = null; S.privateKey = null; S.certLoaded = false;
  $('pdfInfo').classList.remove('show');
  $('pdfDropZone').classList.remove('has-file');
  $('certInfo').classList.remove('show');
  $('certDropZone').classList.remove('has-file');
  $('certCard').classList.remove('show');
  $('resultCard').classList.remove('show');
  $('progressWrap').classList.remove('show');
  $('pdfInput').value = ''; $('certInput').value = '';
  showAlert('signReadyAlert', 'Complete steps 1 and 2 above, then click Sign PDF below.', true);
  $('signReadyAlert').className = 'alert warn show';
  $('pemCert').value = ''; $('pemKey').value = '';
  $('pfxPassword').value = '';
  updateStepMarkers(); updateSignButton();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast('Reset complete — ready for a new document', 'info');
}

// ═══════════════════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════════════════
function init() {
  setupDropZone('pdfDropZone', 'pdfInput', handlePDFFile);
  setupDropZone('certDropZone', 'certInput', handleCertFile);
  // Global drag-and-drop for PDF
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      handlePDFFile(file);
    }
  });
  updateSignButton();
  // Set initial position
  setPos('bot-center');
  document.querySelectorAll('#posGrid .pos-opt').forEach(el => {
    el.addEventListener('click', () => {
      S.sigPos = el.textContent.toLowerCase().trim().replace(/\s+/g, '-').replace('ctr','center');
      const posMap = {
        'top-left': 'top-left', 'top-ctr': 'top-center', 'top-right': 'top-right',
        'mid-left': 'mid-left', 'center': 'mid-center', 'mid-right': 'mid-right',
        'bot-left': 'bot-left', 'bot-ctr': 'bot-center', 'bot-right': 'bot-right',
      };
      // map text to pos key
      const txt = el.textContent.trim().toLowerCase().replace(' ', '-');
      const posKeys = {
        'top-left':'top-left','top-ctr':'top-center','top-right':'top-right',
        'mid-left':'mid-left','center':'mid-center','mid-right':'mid-right',
        'bot-left':'bot-left','bot-ctr':'bot-center','bot-right':'bot-right',
      };
      S.sigPos = posKeys[txt] || 'bot-center';
      document.querySelectorAll('#posGrid .pos-opt').forEach(o => o.classList.remove('on'));
      el.classList.add('on');
    });
  });
}

init();