
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── State ─────────────────────────────────────────────────────────────────────
let pdfDoc = null, currentFile = null, outputBlob = null;
let currentPage = 1, zoomLevel = 1.0;
const toggles = { invert: false, grayscale: false, border: true };

const style = {
  bgColor:     '#ffffff',
  bgOpacity:   100,
  tintColor:   '#000000',
  tintStrength:0,
  brightness:  100,
  contrast:    100,
  saturation:  100,
  hueRotate:   0,
  sepia:       0,
  invert:      false,
  grayscale:   false,
  border:      true,
  borderColor: '#dc2626',
  borderWidth: 6,
  borderStyle: 'solid',
};

// ── Themes ────────────────────────────────────────────────────────────────────
const THEMES = [
  { id:'default',   name:'Default',    bg:'#ffffff', tint:'#000000', tintStr:0,  bright:100, cont:100, sat:100, hue:0,  sep:0,  inv:false, gray:false, border:false, bcolor:'#e5e7eb' },
  { id:'dark',      name:'Dark Mode',  bg:'#1a1a2e', tint:'#e2e8f0', tintStr:55, bright:95,  cont:105, sat:100, hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#4f46e5' },
  { id:'night',     name:'Night',      bg:'#0f172a', tint:'#94a3b8', tintStr:60, bright:90,  cont:110, sat:90,  hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#1e40af' },
  { id:'sepia',     name:'Sepia',      bg:'#e8e0d0', tint:'#5c3d11', tintStr:30, bright:100, cont:95,  sat:80,  hue:0,  sep:50, inv:false, gray:false, border:true,  bcolor:'#92400e' },
  { id:'print',     name:'Print',      bg:'#fffef9', tint:'#1a1a1a', tintStr:10, bright:100, cont:110, sat:85,  hue:0,  sep:10, inv:false, gray:false, border:false, bcolor:'#d1d5db' },
  { id:'grayscale', name:'Grayscale',  bg:'#f5f5f5', tint:'#111111', tintStr:20, bright:100, cont:115, sat:0,   hue:0,  sep:0,  inv:false, gray:true,  border:false, bcolor:'#9ca3af' },
  { id:'ocean',     name:'Ocean',      bg:'#0c4a6e', tint:'#bae6fd', tintStr:60, bright:95,  cont:105, sat:110, hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#0284c7' },
  { id:'forest',    name:'Forest',     bg:'#134e4a', tint:'#d1fae5', tintStr:55, bright:95,  cont:105, sat:120, hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#059669' },
  { id:'sunset',    name:'Sunset',     bg:'#451a03', tint:'#fef3c7', tintStr:55, bright:100, cont:105, sat:130, hue:10, sep:0,  inv:false, gray:false, border:true,  bcolor:'#d97706' },
  { id:'lavender',  name:'Lavender',   bg:'#1e1b4b', tint:'#e0e7ff', tintStr:55, bright:95,  cont:105, sat:110, hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#7c3aed' },
  { id:'blueprint', name:'Blueprint',  bg:'#1e3a5f', tint:'#e0f2fe', tintStr:60, bright:95,  cont:110, sat:100, hue:0,  sep:0,  inv:false, gray:false, border:true,  bcolor:'#0ea5e9' },
  { id:'paper',     name:'Paper',      bg:'#fdf6e3', tint:'#3b2f2f', tintStr:20, bright:100, cont:95,  sat:75,  hue:0,  sep:20, inv:false, gray:false, border:true,  bcolor:'#d6b98f' },
];

function buildThemeGrid() {
  const grid = document.getElementById('themeGrid');
  grid.innerHTML = '';
  THEMES.forEach(t => {
    const card = document.createElement('div');
    card.className = 'theme-card' + (t.id === 'default' ? ' active' : '');
    card.dataset.id = t.id;
    // Swatch shows bg color with a mini text sample in tint color
    const txtColor = t.tintStr > 20 ? t.tint : '#333333';
    card.innerHTML = `
      <div class="theme-swatch" style="background:${t.bg};color:${txtColor};font-size:.55rem;font-weight:800;border:1px solid rgba(0,0,0,.08)">Aa</div>
      <div class="theme-name">${t.name}</div>`;
    card.addEventListener('click', () => applyTheme(t));
    grid.appendChild(card);
  });
}

function applyTheme(t) {
  document.querySelectorAll('.theme-card').forEach(c => c.classList.toggle('active', c.dataset.id === t.id));
  document.getElementById('statTheme').textContent = t.name;

  setStyleVal('bgColor',     t.bg);
  setStyleVal('bgOpacity',   100);
  setStyleVal('tintColor',   t.tint);
  setStyleVal('tintStrength',t.tintStr);
  setStyleVal('brightness',  t.bright);
  setStyleVal('contrast',    t.cont);
  setStyleVal('saturation',  t.sat);
  setStyleVal('hueRotate',   t.hue);
  setStyleVal('sepia',       t.sep);

  toggles.invert    = t.inv;
  toggles.grayscale = t.gray;
  toggles.border    = t.border;
  style.invert      = t.inv;
  style.grayscale   = t.gray;
  style.border      = t.border;
  document.getElementById('toggleInvert').classList.toggle('on', t.inv);
  document.getElementById('toggleGrayscale').classList.toggle('on', t.gray);
  document.getElementById('toggleBorder').classList.toggle('on', t.border);
  document.getElementById('borderOptions').style.display = t.border ? '' : 'none';

  setStyleVal('borderColor', t.bcolor);
  syncColorUI('bg',     t.bg);
  syncColorUI('tint',   t.tint);
  syncColorUI('border', t.bcolor);

  refreshPreview();
}

function setStyleVal(key, val) {
  style[key] = val;
  const sliderMap = { bgOpacity:'bgOpacity', tintStrength:'tintStrength', brightness:'brightness', contrast:'contrast', saturation:'saturation', hueRotate:'hueRotate', sepia:'sepia', borderWidth:'borderWidth' };
  if (sliderMap[key]) {
    const sl = document.getElementById(sliderMap[key]);
    if (sl) { sl.value = val; updateSliderLabel(sliderMap[key]); }
  }
}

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
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return [r, g, b];
}
function isValidHex(h) { return /^#[0-9a-fA-F]{6}$/.test(h); }

// ── Color UI sync ─────────────────────────────────────────────────────────────
function syncColorUI(which, hex) {
  const pickerMap = { bg:'bgColorPicker', tint:'tintColorPicker', border:'borderColorPicker' };
  const hexMap    = { bg:'bgHex', tint:'tintHex', border:'borderHex' };
  const prevMap   = { bg:'bgPreviewBox', tint:'tintPreviewBox', border:'borderPreviewBox' };
  const swatchGrp = { bg:'bgSwatches', tint:'tintSwatches' };

  document.getElementById(pickerMap[which]).value = hex;
  document.getElementById(hexMap[which]).value    = hex;
  document.getElementById(prevMap[which]).style.background = hex;
  if (swatchGrp[which]) {
    document.querySelectorAll(`#${swatchGrp[which]} .color-swatch`).forEach(s => s.classList.toggle('active', s.dataset.color === hex));
  }
}

// ── Slider labels ─────────────────────────────────────────────────────────────
function updateSliderLabel(id) {
  const el = document.getElementById(id);
  const val = el.value;
  const units = { bgOpacity:'%', tintStrength:'%', brightness:'%', contrast:'%', saturation:'%', hueRotate:'°', sepia:'%', borderWidth:'px' };
  const labelId = id + 'Val';
  const lbl = document.getElementById(labelId);
  if (lbl) lbl.textContent = val + (units[id] || '');
  style[id] = parseFloat(val);
}

['bgOpacity','tintStrength','brightness','contrast','saturation','hueRotate','sepia','borderWidth'].forEach(id => {
  const el = document.getElementById(id);
  if (el) { el.addEventListener('input', () => { updateSliderLabel(id); refreshPreview(); }); }
});

// ── Color pickers ─────────────────────────────────────────────────────────────
function wireColorPicker(which) {
  const pickerMap = { bg:'bgColorPicker', tint:'tintColorPicker', border:'borderColorPicker' };
  const styleMap  = { bg:'bgColor', tint:'tintColor', border:'borderColor' };
  const picker = document.getElementById(pickerMap[which]);
  const hexEl  = document.getElementById(which + 'Hex');
  picker.addEventListener('input', e => {
    style[styleMap[which]] = e.target.value;
    syncColorUI(which, e.target.value);
    document.getElementById('statTheme').textContent = 'Custom';
    document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
    refreshPreview();
  });
  hexEl.addEventListener('input', e => {
    if (isValidHex(e.target.value)) {
      style[styleMap[which]] = e.target.value;
      syncColorUI(which, e.target.value);
      refreshPreview();
    }
  });
}
['bg','tint','border'].forEach(wireColorPicker);

// BG swatches
document.getElementById('bgSwatches').querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    style.bgColor = sw.dataset.color;
    syncColorUI('bg', sw.dataset.color);
    document.getElementById('statTheme').textContent = 'Custom';
    document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
    refreshPreview();
  });
});
// Tint swatches
document.getElementById('tintSwatches').querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    style.tintColor = sw.dataset.color;
    syncColorUI('tint', sw.dataset.color);
    refreshPreview();
  });
});

// ── Toggles ───────────────────────────────────────────────────────────────────
['invert','grayscale','border'].forEach(key => {
  document.getElementById(`toggle${key.charAt(0).toUpperCase()+key.slice(1)}`).addEventListener('click', () => {
    toggles[key] = !toggles[key];
    style[key] = toggles[key];
    document.getElementById(`toggle${key.charAt(0).toUpperCase()+key.slice(1)}`).classList.toggle('on', toggles[key]);
    if (key === 'border') document.getElementById('borderOptions').style.display = toggles[key] ? '' : 'none';
    refreshPreview();
  });
});

document.getElementById('borderStyle').addEventListener('change', () => { style.borderStyle = document.getElementById('borderStyle').value; refreshPreview(); });

// ── Page range ────────────────────────────────────────────────────────────────
document.getElementById('applyTo').addEventListener('change', e => {
  document.getElementById('customRangeWrap').classList.toggle('hidden', e.target.value !== 'custom');
});

function resolvePageRange(total) {
  const mode = document.getElementById('applyTo').value;
  if (mode === 'all')     return Array.from({length:total},(_,i)=>i+1);
  if (mode === 'current') return [currentPage];
  if (mode === 'odd')     return Array.from({length:total},(_,i)=>i+1).filter(p=>p%2===1);
  if (mode === 'even')    return Array.from({length:total},(_,i)=>i+1).filter(p=>p%2===0);
  const raw = document.getElementById('customRange').value.trim();
  if (!raw) return Array.from({length:total},(_,i)=>i+1);
  const pages = new Set();
  raw.split(',').forEach(part => {
    part = part.trim();
    if (part.includes('-')) {
      const [a,b] = part.split('-').map(Number);
      for (let i=Math.max(1,a);i<=Math.min(total,b);i++) pages.add(i);
    } else {
      const n = parseInt(part);
      if (n>=1 && n<=total) pages.add(n);
    }
  });
  return [...pages].sort((a,b)=>a-b);
}

// ── Load PDF ──────────────────────────────────────────────────────────────────
async function handleFile(f) {
  if (!f.name.toLowerCase().endsWith('.pdf')) { showToast('Please select a PDF file', true); return; }
  currentFile = f;
  const buf = await f.arrayBuffer();
  try { pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise; }
  catch(e) {
    if (e.name === 'PasswordException') { showToast('PDF is password protected — unlock it first', true); return; }
    showToast('Failed to load PDF: ' + e.message, true); return;
  }
  currentPage = 1;
  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('statFile').textContent  = f.name;
  document.getElementById('statPages').textContent = pdfDoc.numPages;
  document.getElementById('totPages').textContent  = pdfDoc.numPages;

  const page = await pdfDoc.getPage(1);
  const vp = page.getViewport({scale:1});
  document.getElementById('statSize').textContent = `${Math.round(vp.width)}×${Math.round(vp.height)} pt`;

  buildThemeGrid();
  await refreshPreview();
  showToast('PDF loaded — pick a theme or customize the style');
}

// ── Preview render ────────────────────────────────────────────────────────────
let previewPending = false;
async function refreshPreview() {
  if (!pdfDoc) return;
  if (previewPending) return;
  previewPending = true;
  await renderPageWithStyle(currentPage, document.getElementById('pdfCanvas'), zoomLevel);
  previewPending = false;
}

async function renderPageWithStyle(pageNum, canvas, zoom) {
  const page = await pdfDoc.getPage(pageNum);
  const scroll = document.getElementById('previewCanvas') || document.getElementById('pdfCanvas').parentElement.parentElement;
  const availW = (scroll.clientWidth || 500) - 32;
  const baseVp = page.getViewport({ scale: 1 });
  const fitScale = (availW / baseVp.width) * zoom;

  const vp = page.getViewport({ scale: fitScale });
  canvas.width  = vp.width;
  canvas.height = vp.height;
  const ctx = canvas.getContext('2d');

  // ── 1. Fill background ────────────────────────────────────────────────────
  const [br, bg_, bb] = hexToRgb(style.bgColor);
  const bgAlpha = style.bgOpacity / 100;
  ctx.fillStyle = `rgba(${br},${bg_},${bb},${bgAlpha})`;
  ctx.fillRect(0, 0, vp.width, vp.height);

  // ── 2. Render PDF page ────────────────────────────────────────────────────
  const offscreen = document.createElement('canvas');
  offscreen.width = vp.width; offscreen.height = vp.height;
  const offCtx = offscreen.getContext('2d');
  offCtx.fillStyle = 'white'; offCtx.fillRect(0,0,vp.width,vp.height);
  await page.render({ canvasContext: offCtx, viewport: vp }).promise;

  // ── 3. Apply pixel-level adjustments ─────────────────────────────────────
  const imgData = offCtx.getImageData(0, 0, vp.width, vp.height);
  const d = imgData.data;
  const brt = style.brightness / 100;
  const ctr = style.contrast / 100;
  const sat = style.saturation / 100;
  const hue = style.hueRotate;
  const sep = style.sepia / 100;
  const inv = style.invert || toggles.invert;
  const gray= style.grayscale || toggles.grayscale;
  const tStr= style.tintStrength / 100;
  const [tr, tg, tb] = hexToRgb(style.tintColor);

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i+1], b = d[i+2];

    // Brightness
    r *= brt; g *= brt; b *= brt;

    // Contrast: (val - 128) * contrast + 128
    r = (r-128)*ctr+128;
    g = (g-128)*ctr+128;
    b = (b-128)*ctr+128;

    // Saturation
    const lum = 0.299*r + 0.587*g + 0.114*b;
    r = lum + (r-lum)*sat;
    g = lum + (g-lum)*sat;
    b = lum + (b-lum)*sat;

    // Sepia
    if (sep > 0) {
      const rs = Math.min(255, r*0.393 + g*0.769 + b*0.189);
      const gs = Math.min(255, r*0.349 + g*0.686 + b*0.168);
      const bs = Math.min(255, r*0.272 + g*0.534 + b*0.131);
      r = r*(1-sep) + rs*sep;
      g = g*(1-sep) + gs*sep;
      b = b*(1-sep) + bs*sep;
    }

    // Grayscale
    if (gray) { const g2 = 0.299*r+0.587*g+0.114*b; r=g=b=g2; }

    // Invert
    if (inv) { r=255-r; g=255-g; b=255-b; }

    // Tint: blend content toward tint color for non-white pixels
    if (tStr > 0) {
      const isLight = (r+g+b) > 600;
      if (!isLight) {
        r = r*(1-tStr) + tr*tStr;
        g = g*(1-tStr) + tg*tStr;
        b = b*(1-tStr) + tb*tStr;
      }
    }

    // Hue rotation (approximate)
    if (hue !== 0) {
      const hrad = hue * Math.PI / 180;
      const cosH = Math.cos(hrad), sinH = Math.sin(hrad);
      const nr =  r*(0.213+0.787*cosH-0.213*sinH) + g*(0.715-0.715*cosH-0.715*sinH) + b*(0.072-0.072*cosH+0.928*sinH);
      const ng =  r*(0.213-0.213*cosH+0.143*sinH) + g*(0.715+0.285*cosH+0.140*sinH) + b*(0.072-0.072*cosH-0.283*sinH);
      const nb =  r*(0.213-0.213*cosH-0.787*sinH) + g*(0.715-0.715*cosH+0.715*sinH) + b*(0.072+0.928*cosH+0.072*sinH);
      r=nr; g=ng; b=nb;
    }

    d[i]   = Math.min(255, Math.max(0, Math.round(r)));
    d[i+1] = Math.min(255, Math.max(0, Math.round(g)));
    d[i+2] = Math.min(255, Math.max(0, Math.round(b)));
  }
  offCtx.putImageData(imgData, 0, 0);

  // ── 4. Composite onto canvas ──────────────────────────────────────────────
  ctx.drawImage(offscreen, 0, 0);

  // ── 5. Border ─────────────────────────────────────────────────────────────
  if (style.border || toggles.border) {
    const bw = Math.round(style.borderWidth * fitScale / 2);
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = bw * 2;
    if (style.borderStyle === 'dashed') ctx.setLineDash([bw*3, bw*2]);
    else if (style.borderStyle === 'double') { ctx.setLineDash([]); }
    else ctx.setLineDash([]);
    if (style.borderStyle === 'rounded') {
      const r2 = Math.min(20, bw*3);
      ctx.beginPath();
      ctx.moveTo(r2, 0); ctx.lineTo(vp.width-r2, 0);
      ctx.arcTo(vp.width, 0, vp.width, r2, r2);
      ctx.lineTo(vp.width, vp.height-r2);
      ctx.arcTo(vp.width, vp.height, vp.width-r2, vp.height, r2);
      ctx.lineTo(r2, vp.height);
      ctx.arcTo(0, vp.height, 0, vp.height-r2, r2);
      ctx.lineTo(0, r2);
      ctx.arcTo(0, 0, r2, 0, r2);
      ctx.closePath(); ctx.stroke();
    } else {
      ctx.strokeRect(0, 0, vp.width, vp.height);
      if (style.borderStyle === 'double') {
        ctx.lineWidth = Math.max(1, bw * 0.6);
        ctx.strokeRect(bw*1.5, bw*1.5, vp.width-bw*3, vp.height-bw*3);
      }
    }
    ctx.setLineDash([]);
  }

  document.getElementById('curPage').textContent = pageNum;
  document.getElementById('prevPage').disabled = pageNum <= 1;
  document.getElementById('nextPage').disabled = pageNum >= pdfDoc.numPages;
  document.getElementById('zoomLabel').textContent = Math.round(zoom * 100) + '%';
}

// ── Page nav & zoom ───────────────────────────────────────────────────────────
document.getElementById('prevPage').addEventListener('click', async () => { if (currentPage > 1) { currentPage--; await refreshPreview(); }});
document.getElementById('nextPage').addEventListener('click', async () => { if (currentPage < pdfDoc.numPages) { currentPage++; await refreshPreview(); }});
document.getElementById('zoomIn').addEventListener('click',  () => { zoomLevel = Math.min(3, zoomLevel+0.25); refreshPreview(); });
document.getElementById('zoomOut').addEventListener('click', () => { zoomLevel = Math.max(0.25, zoomLevel-0.25); refreshPreview(); });
document.getElementById('zoomFit').addEventListener('click', () => { zoomLevel = 1.0; refreshPreview(); });
document.getElementById('previewBtn').addEventListener('click', refreshPreview);

// ── Export ────────────────────────────────────────────────────────────────────
document.getElementById('exportBtn').addEventListener('click', async () => {
  if (!pdfDoc) return;
  const btn = document.getElementById('exportBtn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting…';
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  updateProgress(0, 'Starting…');

  const scale = parseFloat(document.getElementById('renderScale').value);
  const quality = parseFloat(document.getElementById('jpegQuality').value);
  const pages = resolvePageRange(pdfDoc.numPages);

  try {
    const { jsPDF } = window.jspdf;
    let pdf = null;

    for (let idx = 0; idx < pages.length; idx++) {
      const pageNum = pages[idx];
      updateProgress(Math.round(((idx+1)/pages.length)*92), `Styling page ${idx+1} of ${pages.length}…`);

      const page = await pdfDoc.getPage(pageNum);
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      await renderPageWithStyle(pageNum, canvas, scale / (page.getViewport({scale:1}).width / canvas.width));

      // Re-render properly at full scale
      const fullCanvas = document.createElement('canvas');
      fullCanvas.width  = vp.width;
      fullCanvas.height = vp.height;
      const fCtx = fullCanvas.getContext('2d');

      // Background
      const [br,bg_,bb] = hexToRgb(style.bgColor);
      fCtx.fillStyle = `rgba(${br},${bg_},${bb},${style.bgOpacity/100})`;
      fCtx.fillRect(0,0,vp.width,vp.height);

      // Render PDF
      const off = document.createElement('canvas');
      off.width=vp.width; off.height=vp.height;
      const offCtx=off.getContext('2d');
      offCtx.fillStyle='white'; offCtx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:offCtx,viewport:vp}).promise;

      // Apply pixel adjustments
      const imgData=offCtx.getImageData(0,0,vp.width,vp.height);
      const d=imgData.data;
      const brt=style.brightness/100,ctr=style.contrast/100,sat=style.saturation/100;
      const hue=style.hueRotate,sep=style.sepia/100,inv=style.invert||toggles.invert,gray=style.grayscale||toggles.grayscale;
      const tStr=style.tintStrength/100;
      const [tr2,tg2,tb2]=hexToRgb(style.tintColor);

      for(let i=0;i<d.length;i+=4){
        let r=d[i],g=d[i+1],b=d[i+2];
        r*=brt;g*=brt;b*=brt;
        r=(r-128)*ctr+128;g=(g-128)*ctr+128;b=(b-128)*ctr+128;
        const lum=0.299*r+0.587*g+0.114*b;
        r=lum+(r-lum)*sat;g=lum+(g-lum)*sat;b=lum+(b-lum)*sat;
        if(sep>0){const rs=Math.min(255,r*0.393+g*0.769+b*0.189),gs=Math.min(255,r*0.349+g*0.686+b*0.168),bs=Math.min(255,r*0.272+g*0.534+b*0.131);r=r*(1-sep)+rs*sep;g=g*(1-sep)+gs*sep;b=b*(1-sep)+bs*sep;}
        if(gray){const g2=0.299*r+0.587*g+0.114*b;r=g=b=g2;}
        if(inv){r=255-r;g=255-g;b=255-b;}
        if(tStr>0){const isLight=(r+g+b)>600;if(!isLight){r=r*(1-tStr)+tr2*tStr;g=g*(1-tStr)+tg2*tStr;b=b*(1-tStr)+tb2*tStr;}}
        if(hue!==0){const hrad=hue*Math.PI/180,cosH=Math.cos(hrad),sinH=Math.sin(hrad);const nr=r*(0.213+0.787*cosH-0.213*sinH)+g*(0.715-0.715*cosH-0.715*sinH)+b*(0.072-0.072*cosH+0.928*sinH);const ng=r*(0.213-0.213*cosH+0.143*sinH)+g*(0.715+0.285*cosH+0.140*sinH)+b*(0.072-0.072*cosH-0.283*sinH);const nb=r*(0.213-0.213*cosH-0.787*sinH)+g*(0.715-0.715*cosH+0.715*sinH)+b*(0.072+0.928*cosH+0.072*sinH);r=nr;g=ng;b=nb;}
        d[i]=Math.min(255,Math.max(0,Math.round(r)));d[i+1]=Math.min(255,Math.max(0,Math.round(g)));d[i+2]=Math.min(255,Math.max(0,Math.round(b)));
      }
      offCtx.putImageData(imgData,0,0);
      fCtx.drawImage(off,0,0);

      // Border
      if(style.border||toggles.border){
        const bw=style.borderWidth*scale/2;
        fCtx.strokeStyle=style.borderColor;fCtx.lineWidth=bw*2;
        if(style.borderStyle==='dashed')fCtx.setLineDash([bw*3,bw*2]);else fCtx.setLineDash([]);
        if(style.borderStyle==='rounded'){const r2=Math.min(30,bw*3);fCtx.beginPath();fCtx.moveTo(r2,0);fCtx.lineTo(vp.width-r2,0);fCtx.arcTo(vp.width,0,vp.width,r2,r2);fCtx.lineTo(vp.width,vp.height-r2);fCtx.arcTo(vp.width,vp.height,vp.width-r2,vp.height,r2);fCtx.lineTo(r2,vp.height);fCtx.arcTo(0,vp.height,0,vp.height-r2,r2);fCtx.lineTo(0,r2);fCtx.arcTo(0,0,r2,0,r2);fCtx.closePath();fCtx.stroke();}
        else{fCtx.strokeRect(0,0,vp.width,vp.height);if(style.borderStyle==='double'){fCtx.lineWidth=Math.max(1,bw*0.6);fCtx.strokeRect(bw*1.5,bw*1.5,vp.width-bw*3,vp.height-bw*3);}}
        fCtx.setLineDash([]);
      }

      const imgOut = fullCanvas.toDataURL('image/jpeg', quality);
      const wMm = (vp.width*0.2646).toFixed(2);
      const hMm = (vp.height*0.2646).toFixed(2);
      const orient = vp.width > vp.height ? 'l' : 'p';

      if (idx === 0) {
        pdf = new jsPDF({orientation:orient,unit:'mm',format:[+wMm,+hMm],compress:true});
      } else {
        pdf.addPage([+wMm,+hMm],orient);
      }
      pdf.addImage(imgOut,'JPEG',0,0,+wMm,+hMm,undefined,'FAST');
    }

    pdf.setProperties({title:currentFile.name.replace(/\.pdf$/i,''),creator:'PDF Style Editor',subject:'Styled PDF'});
    updateProgress(97,'Writing PDF…');
    const out = pdf.output('arraybuffer');
    outputBlob = new Blob([out],{type:'application/pdf'});

    // Result
    const themeName = document.getElementById('statTheme').textContent;
    const adjs = [];
    if (style.brightness!==100) adjs.push(`Brightness ${style.brightness}%`);
    if (style.contrast!==100)   adjs.push(`Contrast ${style.contrast}%`);
    if (style.saturation!==100) adjs.push(`Saturation ${style.saturation}%`);
    if (style.sepia>0)          adjs.push(`Sepia ${style.sepia}%`);
    if (toggles.invert)         adjs.push('Inverted');
    if (toggles.grayscale)      adjs.push('Grayscale');
    if (style.tintStrength>0)   adjs.push(`Tint ${style.tintStrength}%`);

    const badges = document.getElementById('resBadges');
    badges.innerHTML = `
      <span class="pbadge pbadge-green"><i class="fas fa-palette"></i> ${themeName}</span>
      <span class="pbadge pbadge-blue"><i class="fas fa-fill-drip"></i> BG: ${style.bgColor}</span>
      ${(style.border||toggles.border)?`<span class="pbadge pbadge-amber"><i class="fas fa-border-all"></i> Border</span>`:''}
      ${pages.length < pdfDoc.numPages?`<span class="pbadge" style="background:#f3f4f6;color:#374151;border:1px solid #e5e7eb"><i class="fas fa-list-ol"></i> ${pages.length} pages</span>`:''}
    `;
    document.getElementById('resFile').textContent  = currentFile.name;
    document.getElementById('resPgs').textContent   = pages.length + (pages.length<pdfDoc.numPages?` of ${pdfDoc.numPages}`:'');
    document.getElementById('resTheme').textContent = themeName;
    document.getElementById('resBg').textContent    = `${style.bgColor} (${style.bgOpacity}% opacity)`;
    document.getElementById('resAdj').textContent   = adjs.length ? adjs.join(', ') : 'None';
    document.getElementById('resSize').textContent  = formatBytes(outputBlob.size);

    updateProgress(100,'Done!');
    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    document.getElementById('resultSection').scrollIntoView({behavior:'smooth',block:'start'});
    showToast(`Styled PDF ready — ${formatBytes(outputBlob.size)}`);

  } catch(err) {
    console.error(err);
    showToast('Export failed: '+err.message, true);
    document.getElementById('progressArea').classList.add('hidden');
  } finally {
    btn.disabled=false;
    btn.innerHTML='<i class="fas fa-download"></i> Export Styled PDF';
  }
});

// ── Result actions ────────────────────────────────────────────────────────────
document.getElementById('dlBtn').addEventListener('click', () => {
  if (!outputBlob) return;
  const url = URL.createObjectURL(outputBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFile.name.replace(/\.pdf$/i,'_styled.pdf');
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});
document.getElementById('keepEditingBtn').addEventListener('click',()=>{ document.getElementById('resultSection').classList.add('hidden'); });
document.getElementById('styleAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null;currentFile=null;outputBlob=null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  showToast('Ready for a new PDF');
});

// ── Upload wiring ─────────────────────────────────────────────────────────────
const dz = document.getElementById('dropZone');
dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag-over');});
dz.addEventListener('dragleave',()=>dz.classList.remove('drag-over'));
dz.addEventListener('drop',async e=>{e.preventDefault();dz.classList.remove('drag-over');if(e.dataTransfer.files.length)await handleFile(e.dataTransfer.files[0]);});
document.getElementById('selectFilesBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change',async e=>{if(e.target.files.length)await handleFile(e.target.files[0]);e.target.value='';});

showToast('PDF Style Editor ready — drop a PDF to begin');