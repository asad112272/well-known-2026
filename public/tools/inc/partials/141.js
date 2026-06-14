
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── helpers ──────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
function uid() { return 'f' + Date.now() + Math.random().toString(36).slice(2, 6); }
function snap(v, g) { return g > 0 ? Math.round(v / g) * g : v; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function hex2rgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
}
function toast(msg, type='ok') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = {'ok':'<i class="fas fa-check-circle"></i> ', 'err':'<i class="fas fa-exclamation-circle"></i> ', 'warn':'<i class="fas fa-info-circle"></i> '}[type] + msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// ── state ─────────────────────────────────────────────────────────────────────
let pages = [];           // {id, bgCanvas, fields[], W, H}
let curPgIdx = 0;
let selId = null;         // selected field id
let zoom = 1;
let GRID = 10;
let dragType = null;

// Defaults
const DEF = {
  borderColor: '#dc2626', labelColor: '#dc2626',
  bgAlpha: 0.85, fontSize: 11
};

// Type config
const TC = {
  text:      { w:200, h:32, label:'Text Field',      ph:'Enter text…' },
  multiline: { w:200, h:70, label:'Text Area',       ph:'Enter text…' },
  number:    { w:130, h:32, label:'Number',          ph:'0' },
  email:     { w:200, h:32, label:'Email Address',   ph:'email@example.com' },
  phone:     { w:170, h:32, label:'Phone Number',    ph:'+1 (555) 000-0000' },
  date:      { w:155, h:32, label:'Date',            ph:'MM/DD/YYYY' },
  checkbox:  { w:170, h:28, label:'Checkbox Label',  ph:'' },
  radio:     { w:170, h:28, label:'Option Label',    ph:'' },
  dropdown:  { w:190, h:32, label:'Dropdown',        ph:'Select an option…' },
  signature: { w:220, h:64, label:'Signature',       ph:'Sign here' },
  label:     { w:220, h:30, label:'Section Title',   ph:'' },
  divider:   { w:400, h:12, label:'',                ph:'' },
};

// ── page management ──────────────────────────────────────────────────────────
function addBlankPage() {
  const pg = { id: 'p_' + uid(), bgCanvas: null, fields: [], W: 794, H: 1123 };
  pages.push(pg);
  renderPageDOM(pg);
  switchPage(pages.length - 1);
  $('empty').classList.add('hidden');
  $('exportBtn').disabled = false;
  updatePageList();
  toast('Blank page added');
}

function switchPage(idx) {
  curPgIdx = Math.max(0, Math.min(pages.length - 1, idx));
  document.querySelectorAll('.pg-thumb').forEach((el, i) => el.classList.toggle('on', i === curPgIdx));
  $('pgbadge').textContent = `${curPgIdx + 1} / ${pages.length}`;
}

function updatePageList() {
  const list = $('pgList'); list.innerHTML = '';
  pages.forEach((pg, i) => {
    const d = document.createElement('div');
    d.className = 'pg-thumb' + (i === curPgIdx ? ' on' : '');
    const cv = document.createElement('canvas');
    cv.width = 26; cv.height = 34;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 26, 34);
    if (pg.bgCanvas) { try { ctx.drawImage(pg.bgCanvas, 0, 0, 26, 34); } catch(e){} }
    pg.fields.forEach(f => {
      ctx.fillStyle = 'rgba(220,38,38,.15)';
      ctx.fillRect(f.x * 26 / pg.W, f.y * 34 / pg.H, f.w * 26 / pg.W, f.h * 34 / pg.H);
    });
    d.appendChild(cv);
    const sp = document.createElement('span'); sp.textContent = `Page ${i+1} · ${pg.fields.length}f`; sp.style.flex = '1';
    const del = document.createElement('span');
    del.style.cssText = 'cursor:pointer;color:#ef4444;font-size:10px;font-weight:700;padding:0 3px';
    del.textContent = '×';
    del.addEventListener('click', e => { e.stopPropagation(); if (pages.length <= 1) { toast('Cannot delete last page','warn'); return; } pages.splice(i, 1); const wrap = $('pagesWrap'); const pc = $('pc_' + pg.id); if (pc) pc.remove(); if (curPgIdx >= pages.length) curPgIdx = pages.length - 1; updatePageList(); switchPage(curPgIdx); });
    d.appendChild(sp); d.appendChild(del);
    d.addEventListener('click', () => switchPage(i));
    list.appendChild(d);
  });
  $('pgbadge').textContent = pages.length ? `${curPgIdx + 1} / ${pages.length}` : '— / —';
}

// ── render page DOM ────────────────────────────────────────────────────────────
function renderPageDOM(pg) {
  const wrap = $('pagesWrap');
  const pc = document.createElement('div');
  pc.id = 'pc_' + pg.id;
  pc.className = 'pc';
  pc.style.cssText = `width:${pg.W}px;height:${pg.H}px`;

  const bg = document.createElement('canvas');
  bg.className = 'bg'; bg.width = pg.W; bg.height = pg.H;
  bg.style.cssText = `width:${pg.W}px;height:${pg.H}px;display:block`;
  const bgCtx = bg.getContext('2d');
  bgCtx.fillStyle = '#fff'; bgCtx.fillRect(0, 0, pg.W, pg.H);
  if (pg.bgCanvas) bgCtx.drawImage(pg.bgCanvas, 0, 0, pg.W, pg.H);
  pc.appendChild(bg);

  const fl = document.createElement('div');
  fl.className = 'fl'; fl.id = 'fl_' + pg.id;
  pc.appendChild(fl);

  const dh = document.createElement('div');
  dh.className = 'drop-hl'; pc.appendChild(dh);

  // Drop events
  fl.addEventListener('dragover', e => { e.preventDefault(); pc.classList.add('drag-ov'); });
  fl.addEventListener('dragleave', e => { if (!pc.contains(e.relatedTarget)) pc.classList.remove('drag-ov'); });
  fl.addEventListener('drop', e => { e.preventDefault(); pc.classList.remove('drag-ov'); handleDrop(e, pg); });
  fl.addEventListener('mousedown', e => { if (e.target === fl) { deselect(); } });

  wrap.appendChild(pc);
  // Re-render any existing fields (for template application)
  pg.fields.forEach(f => renderFieldEl(f, pg));
  applyZoomToPage(pc, pg);
}

function applyZoomToPage(pc, pg) {
  pc.style.transform = `scale(${zoom})`;
  pc.style.transformOrigin = 'top center';
  pc.style.marginBottom = `${(zoom - 1) * pg.H}px`;
}

// ── field creation ──────────────────────────────────────────────────────────
function makeField(type, x, y, extra) {
  const tc = TC[type] || { w:180, h:32, label:'Field', ph:'' };
  return Object.assign({
    id: uid(), type, x, y,
    w: tc.w, h: tc.h,
    label: tc.label,
    placeholder: tc.ph,
    required: false, readOnly: false,
    fontSize: DEF.fontSize,
    borderColor: DEF.borderColor,
    labelColor: DEF.labelColor,
    bgAlpha: DEF.bgAlpha,
    options: (type==='dropdown'||type==='radio') ? ['Option 1','Option 2','Option 3'] : [],
    defaultValue: '',
    maxLength: 0,
    tooltip: '',
  }, extra || {});
}

// ── render a field element ─────────────────────────────────────────────────────
// KEY FIX: every property change calls this to re-render the element
function renderFieldEl(f, pg) {
  const layer = $('fl_' + pg.id);
  if (!layer) return;
  // Remove old element if it exists
  const old = $('fe_' + f.id); if (old) old.remove();

  const el = document.createElement('div');
  el.id = 'fe_' + f.id;
  el.className = 'ff' + (selId === f.id ? ' sel' : '');
  el.style.left = f.x + 'px';
  el.style.top = f.y + 'px';
  el.style.width = f.w + 'px';
  el.style.height = f.h + 'px';

  // Background box
  const fb = document.createElement('div');
  fb.className = 'fb';

  if (f.type === 'label') {
    fb.style.cssText = 'background:transparent;border:none';
    const span = document.createElement('span');
    span.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;padding:0 3px;font-size:${f.fontSize}px;font-weight:700;color:${f.labelColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
    span.textContent = f.label;
    fb.appendChild(span);
  } else if (f.type === 'divider') {
    fb.style.cssText = 'background:transparent;border:none;display:flex;align-items:center';
    const line = document.createElement('div');
    line.style.cssText = `width:100%;height:2px;background:${f.borderColor};border-radius:1px`;
    fb.appendChild(line);
  } else if (f.type === 'checkbox') {
    fb.style.cssText = 'background:transparent;border:none;display:flex;align-items:center;gap:5px;padding:0 3px';
    const box = document.createElement('div');
    box.style.cssText = `width:13px;height:13px;border:1.5px solid ${f.borderColor};border-radius:2px;flex-shrink:0;background:#fff`;
    const lbl = document.createElement('span');
    lbl.style.cssText = `font-size:${f.fontSize}px;font-weight:600;color:${f.labelColor};overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
    lbl.textContent = f.label;
    fb.appendChild(box); fb.appendChild(lbl);
  } else if (f.type === 'radio') {
    fb.style.cssText = 'background:transparent;border:none;display:flex;align-items:center;gap:5px;padding:0 3px';
    const circle = document.createElement('div');
    circle.style.cssText = `width:13px;height:13px;border:1.5px solid ${f.borderColor};border-radius:50%;flex-shrink:0;background:#fff`;
    const lbl = document.createElement('span');
    lbl.style.cssText = `font-size:${f.fontSize}px;font-weight:600;color:${f.labelColor};overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
    lbl.textContent = f.label;
    fb.appendChild(circle); fb.appendChild(lbl);
  } else if (f.type === 'signature') {
    const alpha = Math.round(f.bgAlpha * 255).toString(16).padStart(2,'0');
    fb.style.cssText = `background:#ffffff${alpha};border:none;border-bottom:2px solid ${f.borderColor};border-radius:0;display:flex;align-items:center;padding:0 5px`;
    const sig = document.createElement('span');
    sig.style.cssText = `font-size:${f.fontSize+1}px;font-family:cursive;color:${f.borderColor};opacity:.55;font-style:italic`;
    sig.textContent = f.placeholder || 'Sign here';
    fb.appendChild(sig);
  } else if (f.type === 'multiline') {
    const alpha = Math.round(f.bgAlpha * 255).toString(16).padStart(2,'0');
    fb.style.cssText = `background:#ffffff${alpha};border:1.5px solid ${f.borderColor};display:flex;flex-direction:column;padding:4px 5px;gap:2px`;
    const lbl = document.createElement('span');
    lbl.style.cssText = `font-size:${f.fontSize-1}px;font-weight:700;color:${f.labelColor};line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
    lbl.textContent = f.label + (f.required ? ' *' : '');
    const ph = document.createElement('span');
    ph.style.cssText = `font-size:${f.fontSize-1}px;color:#9ca3af;font-style:italic`;
    ph.textContent = f.placeholder;
    fb.appendChild(lbl); fb.appendChild(ph);
  } else {
    // text, number, email, phone, date, dropdown
    const alpha = Math.round(f.bgAlpha * 255).toString(16).padStart(2,'0');
    fb.style.cssText = `background:#ffffff${alpha};border:none;border-bottom:1.5px solid ${f.borderColor};border-radius:0;display:flex;flex-direction:column;justify-content:center;padding:1px 4px`;
    const lbl = document.createElement('span');
    lbl.style.cssText = `font-size:${f.fontSize-1}px;font-weight:700;color:${f.labelColor};line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
    lbl.textContent = f.label + (f.required ? ' *' : '');
    const ph = document.createElement('span');
    ph.style.cssText = `font-size:${f.fontSize}px;color:#9ca3af;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
    ph.textContent = f.type === 'dropdown' ? '▾ ' + f.placeholder : f.placeholder;
    fb.appendChild(lbl); fb.appendChild(ph);
  }
  el.appendChild(fb);

  // Badge
  const badge = document.createElement('div');
  badge.className = 'fbadge';
  badge.style.background = f.borderColor;
  badge.textContent = f.type;
  el.appendChild(badge);

  // Delete btn
  const del = document.createElement('div');
  del.className = 'fdel'; del.textContent = '×';
  del.addEventListener('mousedown', e => { e.stopPropagation(); removeField(f.id, pg); });
  el.appendChild(del);

  // Resize handle (not for divider)
  if (f.type !== 'divider') {
    const rh = document.createElement('div');
    rh.className = 'frh';
    rh.style.background = f.borderColor;
    rh.addEventListener('mousedown', e => { e.stopPropagation(); startResize(e, f, el, pg); });
    el.appendChild(rh);
  }

  // Selection ring
  const ring = document.createElement('div'); ring.className = 'fsel-ring'; el.appendChild(ring);

  // Mouse events
  el.addEventListener('mousedown', e => {
    if (e.target === del || e.target.classList.contains('fdel')) return;
    if (e.target.classList.contains('frh')) return;
    e.stopPropagation();
    selectField(f.id, pg);
    startDrag(e, f, el, pg);
  });

  layer.appendChild(el);
}

// ── select / deselect ──────────────────────────────────────────────────────────
function selectField(id, pg) {
  // Remove old selection visual
  if (selId && selId !== id) {
    const old = $('fe_' + selId); if (old) old.classList.remove('sel');
  }
  selId = id;
  const el = $('fe_' + id); if (el) el.classList.add('sel');
  updatePropsPanel();
  switchTab('props');
}

function deselect() {
  if (selId) { const el = $('fe_' + selId); if (el) el.classList.remove('sel'); }
  selId = null;
  updatePropsPanel();
}

// ── drag fields ─────────────────────────────────────────────────────────────
function startDrag(e, f, el, pg) {
  if (e.button !== 0) return;
  const layer = $('fl_' + pg.id);
  const rect = layer.getBoundingClientRect();
  const scale = pg.W / (rect.width);
  const startX = e.clientX, startY = e.clientY;
  const ox = f.x, oy = f.y;

  function onMove(ev) {
    const dx = (ev.clientX - startX) * scale;
    const dy = (ev.clientY - startY) * scale;
    f.x = snap(clamp(ox + dx, 0, pg.W - f.w), GRID);
    f.y = snap(clamp(oy + dy, 0, pg.H - f.h), GRID);
    el.style.left = f.x + 'px';
    el.style.top = f.y + 'px';
    if (selId === f.id) updateXYInputs(f);
  }
  function onUp() { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); updatePageList(); }
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}

function updateXYInputs(f) {
  const xi = $('prop_x'); const yi = $('prop_y');
  if (xi) xi.value = Math.round(f.x);
  if (yi) yi.value = Math.round(f.y);
}

// ── resize ────────────────────────────────────────────────────────────────────
function startResize(e, f, el, pg) {
  const layer = $('fl_' + pg.id);
  const rect = layer.getBoundingClientRect();
  const scale = pg.W / rect.width;
  const sx = e.clientX, sy = e.clientY, ow = f.w, oh = f.h;
  function onMove(ev) {
    f.w = snap(Math.max(60, ow + (ev.clientX - sx) * scale), GRID);
    f.h = snap(Math.max(20, oh + (ev.clientY - sy) * scale), GRID);
    el.style.width = f.w + 'px'; el.style.height = f.h + 'px';
    if (selId === f.id) { const wi = $('prop_w'); const hi = $('prop_h'); if (wi) wi.value = Math.round(f.w); if (hi) hi.value = Math.round(f.h); }
  }
  function onUp() { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); }
  document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
}

// ── drop from palette ─────────────────────────────────────────────────────────
let dragTypeActive = null;
function paletteDS(e, type) {
  dragTypeActive = type;
  e.dataTransfer.effectAllowed = 'copy';
  e.dataTransfer.setData('text/plain', type);
  if (!pages.length) { setTimeout(addBlankPage, 0); }
}

function handleDrop(e, pg) {
  const type = dragTypeActive || e.dataTransfer.getData('text/plain');
  if (!type || !TC[type]) return;
  const layer = $('fl_' + pg.id);
  const rect = layer.getBoundingClientRect();
  const scale = pg.W / rect.width;
  const tc = TC[type];
  const rawX = (e.clientX - rect.left) * scale;
  const rawY = (e.clientY - rect.top) * scale;
  const x = snap(clamp(rawX - tc.w / 2, 0, pg.W - tc.w), GRID);
  const y = snap(clamp(rawY - tc.h / 2, 0, pg.H - tc.h), GRID);
  const f = makeField(type, x, y);
  pg.fields.push(f);
  renderFieldEl(f, pg);
  selectField(f.id, pg);
  dragTypeActive = null;
  $('exportBtn').disabled = false;
  $('empty').classList.add('hidden');
  updatePageList();
  updateAllFieldsList();
  toast('Field added');
}

// ── field removal ─────────────────────────────────────────────────────────────
function removeField(id, pg) {
  if (!pg) pg = findFieldPage(id);
  if (!pg) return;
  pg.fields = pg.fields.filter(f => f.id !== id);
  const el = $('fe_' + id); if (el) el.remove();
  if (selId === id) { selId = null; updatePropsPanel(); }
  updatePageList(); updateAllFieldsList();
}

function findField(id) { for (const pg of pages) { const f = pg.fields.find(f => f.id === id); if (f) return f; } return null; }
function findFieldPage(id) { for (const pg of pages) { if (pg.fields.find(f => f.id === id)) return pg; } return null; }

// ── PROPERTIES PANEL — KEY FIX: every input immediately calls re-render ────────
function updatePropsPanel() {
  const c = $('tab-props');
  if (!selId) {
    c.innerHTML = '<div class="empty-rp"><i class="fas fa-mouse-pointer"></i><p>Click a field to edit its properties.</p></div>';
    return;
  }
  const f = findField(selId);
  if (!f) { c.innerHTML = '<div class="empty-rp"><i class="fas fa-mouse-pointer"></i><p>Field not found.</p></div>'; return; }
  const pg = findFieldPage(selId);

  // Helper to create a labeled input that immediately updates + re-renders
  function propInput(label, key, type, value, extra) {
    return `<div class="rr"><label class="rl">${label}</label><input class="${extra||'ri'}" type="${type||'text'}" value="${String(value).replace(/"/g,'&quot;')}" id="prop_${key}" onchange="setProp('${key}',this)" oninput="setPropLive('${key}',this)"></div>`;
  }
  function propSelect(label, key, value, opts) {
    const os = opts.map(([v,t]) => `<option value="${v}" ${value===v?'selected':''}>${t}</option>`).join('');
    return `<div class="rr"><label class="rl">${label}</label><select class="ri" id="prop_${key}" onchange="setProp('${key}',this)">${os}</select></div>`;
  }
  function propColor(label, key, value) {
    const cols = ['#dc2626','#2563eb','#16a34a','#374151','#7c3aed','#d97706','#000000','#ffffff'];
    const swatches = cols.map(c => `<div class="sw${value===c?' on':''} ${c==='#ffffff'?'light-border':''}" style="background:${c}" onclick="setColorProp('${key}','${c}')"></div>`).join('');
    return `<div class="rr"><label class="rl">${label}</label><div class="sw-row">${swatches}<input type="color" class="icolor" value="${value}" onchange="setColorProp('${key}',this.value)"></div></div>`;
  }

  let html = `<div class="rps"><div class="rps-title"><i class="fas fa-info-circle"></i> ${f.type.toUpperCase()} FIELD</div>`;

  if (f.type !== 'divider') {
    html += propInput('Label', 'label', 'text', f.label);
  }
  if (!['label','divider','checkbox','radio'].includes(f.type)) {
    html += propInput('Placeholder', 'placeholder', 'text', f.placeholder);
    html += propInput('Default value', 'defaultValue', 'text', f.defaultValue);
    html += propInput('Tooltip / help', 'tooltip', 'text', f.tooltip);
  }
  if (!['label','divider'].includes(f.type)) {
    html += `<label class="rcb" onclick="toggleProp('required')"><input type="checkbox" id="prop_required" ${f.required?'checked':''} onchange="setPropBool('required',this)"> Required field</label>`;
    html += `<label class="rcb" onclick="toggleProp('readOnly')"><input type="checkbox" id="prop_readOnly" ${f.readOnly?'checked':''} onchange="setPropBool('readOnly',this)"> Read-only</label>`;
  }
  html += '</div>';

  // Position & size
  html += `<div class="rps"><div class="rps-title"><i class="fas fa-arrows-alt"></i> Position &amp; Size</div>
    <div class="r2">
      <div><label class="rl">X</label><input class="ri" type="number" id="prop_x" value="${Math.round(f.x)}" onchange="setNumProp('x',+this.value)"></div>
      <div><label class="rl">Y</label><input class="ri" type="number" id="prop_y" value="${Math.round(f.y)}" onchange="setNumProp('y',+this.value)"></div>
    </div>
    <div class="r2">
      <div><label class="rl">Width</label><input class="ri" type="number" id="prop_w" value="${Math.round(f.w)}" onchange="setNumProp('w',Math.max(60,+this.value))"></div>
      <div><label class="rl">Height</label><input class="ri" type="number" id="prop_h" value="${Math.round(f.h)}" onchange="setNumProp('h',Math.max(18,+this.value))"></div>
    </div>
  </div>`;

  // Appearance
  html += `<div class="rps"><div class="rps-title"><i class="fas fa-paint-brush"></i> Appearance</div>`;
  if (f.type !== 'divider') {
    html += `<div class="rr"><label class="rl">Font size</label><div class="rng-row"><input type="range" min="7" max="24" value="${f.fontSize}" id="prop_fontSize" oninput="setRangeProp('fontSize',+this.value);$('prop_fsv').textContent=this.value+'px'"><span class="rv" id="prop_fsv">${f.fontSize}px</span></div></div>`;
  }
  if (f.type !== 'divider') html += propColor('Label color', 'labelColor', f.labelColor);
  html += propColor('Border/line color', 'borderColor', f.borderColor);
  if (!['label','divider','signature'].includes(f.type)) {
    html += `<div class="rr"><label class="rl">Background opacity</label><div class="rng-row"><input type="range" min="0" max="100" value="${Math.round(f.bgAlpha*100)}" id="prop_bgAlpha" oninput="setRangeProp('bgAlpha',+this.value/100);$('prop_bgav').textContent=this.value+'%'"><span class="rv" id="prop_bgav">${Math.round(f.bgAlpha*100)}%</span></div></div>`;
  }
  html += '</div>';

  // Options (dropdown/radio)
  if (f.type === 'dropdown' || f.type === 'radio') {
    html += `<div class="rps"><div class="rps-title"><i class="fas fa-list"></i> Options</div><div class="opt-list" id="optList">`;
    (f.options || []).forEach((opt, i) => {
      html += `<div class="opt-row"><input value="${opt.replace(/"/g,'&quot;')}" onchange="updateOption(${i},this.value)" oninput="updateOption(${i},this.value)"><button class="opt-del" onclick="removeOption(${i})">×</button></div>`;
    });
    html += `</div><button class="add-opt" onclick="addOption()"><i class="fas fa-plus"></i> Add option</button></div>`;
  }

  // Actions
  html += `<div style="display:flex;gap:4px;margin-top:6px">
    <button class="rb half" onclick="dupField()"><i class="fas fa-copy"></i> Duplicate</button>
    <button class="rb half danger" onclick="removeField('${f.id}',null)"><i class="fas fa-trash-alt"></i> Delete</button>
  </div>`;

  c.innerHTML = html;
}

// ── property setters — all re-render the field ────────────────────────────────
function getSelField() { return findField(selId); }
function getSelPg() { return findFieldPage(selId); }

function rerenderSel() {
  const f = getSelField(), pg = getSelPg();
  if (f && pg) renderFieldEl(f, pg);
}

// For text inputs: called on both input and change
function setPropLive(key, el) {
  const f = getSelField(); if (!f) return;
  f[key] = el.value;
  rerenderSel();
  updatePageList();
}
function setProp(key, el) { setPropLive(key, el); }

function setNumProp(key, val) {
  const f = getSelField(), pg = getSelPg(); if (!f || !pg) return;
  f[key] = snap(val, (key==='x'||key==='y'||key==='w'||key==='h') ? GRID : 1);
  if (key === 'x') { const e2 = $('fe_'+f.id); if (e2) e2.style.left = f.x+'px'; }
  if (key === 'y') { const e2 = $('fe_'+f.id); if (e2) e2.style.top = f.y+'px'; }
  if (key === 'w') { const e2 = $('fe_'+f.id); if (e2) e2.style.width = f.w+'px'; }
  if (key === 'h') { const e2 = $('fe_'+f.id); if (e2) e2.style.height = f.h+'px'; }
  rerenderSel(); updatePageList();
}

function setRangeProp(key, val) {
  const f = getSelField(); if (!f) return;
  f[key] = val;
  rerenderSel();
}

function setColorProp(key, val) {
  const f = getSelField(); if (!f) return;
  f[key] = val;
  rerenderSel();
  // Update swatch highlights without full re-render
  updatePropsPanel();
}

function setPropBool(key, el) {
  const f = getSelField(); if (!f) return;
  f[key] = el.checked;
  rerenderSel();
}

function toggleProp(key) { /* handled by checkbox onchange */ }

function updateOption(idx, val) {
  const f = getSelField(); if (!f || !f.options) return;
  f.options[idx] = val;
  rerenderSel();
}
function removeOption(idx) {
  const f = getSelField(); if (!f || !f.options) return;
  f.options.splice(idx, 1);
  updatePropsPanel(); rerenderSel();
}
function addOption() {
  const f = getSelField(); if (!f) return;
  if (!f.options) f.options = [];
  f.options.push('Option ' + (f.options.length + 1));
  updatePropsPanel(); rerenderSel();
}

function dupField() {
  const f = getSelField(), pg = getSelPg(); if (!f || !pg) return;
  const nf = JSON.parse(JSON.stringify(f));
  nf.id = uid();
  nf.x = snap(Math.min(f.x + 20, pg.W - f.w), GRID);
  nf.y = snap(Math.min(f.y + 20, pg.H - f.h), GRID);
  pg.fields.push(nf);
  renderFieldEl(nf, pg);
  selectField(nf.id, pg);
  updatePageList(); updateAllFieldsList();
  toast('Field duplicated');
}

// ── all fields list ──────────────────────────────────────────────────────────
const ICONS = { text:'fa-font', multiline:'fa-align-left', number:'fa-hashtag', email:'fa-envelope', phone:'fa-phone', date:'fa-calendar', checkbox:'fa-check-square', radio:'fa-dot-circle', dropdown:'fa-caret-square-down', signature:'fa-signature', label:'fa-tag', divider:'fa-minus' };

function updateAllFieldsList() {
  const all = pages.flatMap((pg, pi) => pg.fields.map(f => ({f, pi, pg})));
  $('allFieldCount').textContent = all.length;
  const c = $('allFieldsList');
  if (!all.length) { c.innerHTML = '<div style="font-size:11px;color:var(--text4)">No fields yet.</div>'; return; }
  c.innerHTML = all.map(({f, pi, pg}) => `
    <div style="display:flex;align-items:center;gap:5px;padding:5px 6px;border-radius:5px;background:var(--light);border:1.5px solid ${selId===f.id?'var(--red)':'var(--border)'};cursor:pointer;margin-bottom:3px;transition:.12s" onclick="switchPage(${pi});selectField('${f.id}',null);switchTab('props')">
      <div style="width:17px;height:17px;border-radius:3px;background:var(--redbg);color:var(--red);display:flex;align-items:center;justify-content:center;font-size:8px;flex-shrink:0"><i class="fas ${ICONS[f.type]||'fa-circle'}"></i></div>
      <div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:600;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${f.label||f.type}</div><div style="font-size:9px;color:var(--text4)">${f.type} · pg ${pi+1}</div></div>
      ${f.required ? '<span style="font-size:8px;background:var(--redbg);color:var(--red);padding:1px 4px;border-radius:3px;font-weight:700">REQ</span>' : ''}
      <button onclick="event.stopPropagation();removeField('${f.id}',null)" style="width:16px;height:16px;border-radius:3px;border:1px solid #fca5a5;background:#fff;color:#ef4444;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;flex-shrink:0">×</button>
    </div>`).join('');
}

// ── tab switching ────────────────────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.rp-tab').forEach(t => t.classList.toggle('on', t.dataset.tab === tab));
  ['props','form','export'].forEach(t => { const el = $('tab-'+t); if (el) el.classList.toggle('hidden', t !== tab); });
  if (tab === 'form') updateAllFieldsList();
}

// ── zoom ─────────────────────────────────────────────────────────────────────
function setZoom(z) {
  zoom = Math.max(0.2, Math.min(3, z));
  $('zlbl').textContent = Math.round(zoom * 100) + '%';
  pages.forEach(pg => {
    const pc = $('pc_' + pg.id);
    if (pc) {
      pc.style.transform = `scale(${zoom})`;
      pc.style.transformOrigin = 'top center';
      pc.style.marginBottom = `${(zoom - 1) * pg.H + 20}px`;
    }
  });
}
function fitW() {
  if (!pages.length) return;
  const pg = pages[curPgIdx] || pages[0];
  const cw = $('cw');
  setZoom((cw.clientWidth - 48) / pg.W);
}

// ── PDF background loading ───────────────────────────────────────────────────
async function loadBgPDF(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.name.toLowerCase().endsWith('.pdf')) { toast('Please select a PDF file', 'err'); return; }
  toast('Loading PDF…', 'warn');
  try {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    pages = [];
    $('pagesWrap').innerHTML = '';
    $('empty').classList.add('hidden');
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const vp = page.getViewport({ scale: 1.5 });
      const cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, vp.width, vp.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const pg = { id: 'p_' + i + '_' + uid(), bgCanvas: cv, fields: [], W: vp.width, H: vp.height };
      pages.push(pg);
      renderPageDOM(pg);
    }
    curPgIdx = 0;
    updatePageList();
    switchPage(0);
    $('exportBtn').disabled = false;
    toast(`PDF loaded — ${pdf.numPages} page${pdf.numPages > 1 ? 's' : ''}. Drag fields onto the pages!`);
  } catch (e) { console.error(e); toast('Failed to load PDF: ' + e.message, 'err'); }
  event.target.value = '';
}
function handleBgDrop(e) {
  const file = e.dataTransfer.files[0];
  if (file) loadBgPDF({ target: { files: [file], value: '' } });
}

// ── templates ─────────────────────────────────────────────────────────────────
const TPLS = {
  contact: [
    { type:'label',     x:40,  y:28,  w:340, h:34,  label:'Contact Information',   fontSize:17, labelColor:'#dc2626', borderColor:'#dc2626', bgAlpha:0 },
    { type:'text',      x:40,  y:78,  w:320, h:34,  label:'Full Name',             placeholder:'Enter full name',     required:true },
    { type:'email',     x:40,  y:128, w:320, h:34,  label:'Email Address',         placeholder:'email@example.com',  required:true },
    { type:'phone',     x:40,  y:178, w:220, h:34,  label:'Phone Number',          placeholder:'+1 (555) 000-0000' },
    { type:'text',      x:40,  y:228, w:490, h:34,  label:'Street Address',        placeholder:'123 Main St' },
    { type:'text',      x:40,  y:278, w:210, h:34,  label:'City',                  placeholder:'City' },
    { type:'text',      x:265, y:278, w:100, h:34,  label:'State',                 placeholder:'ST' },
    { type:'text',      x:380, y:278, w:150, h:34,  label:'ZIP Code',              placeholder:'00000' },
    { type:'multiline', x:40,  y:340, w:490, h:85,  label:'Message / Notes',       placeholder:'Enter your message…' },
    { type:'signature', x:40,  y:455, w:250, h:64,  label:'Signature',             placeholder:'Sign here' },
    { type:'date',      x:320, y:455, w:165, h:34,  label:'Date',                  placeholder:'MM/DD/YYYY' },
  ],
  survey: [
    { type:'label',     x:40,  y:28,  w:400, h:34,  label:'Customer Satisfaction Survey', fontSize:17, labelColor:'#2563eb', borderColor:'#2563eb', bgAlpha:0 },
    { type:'text',      x:40,  y:80,  w:300, h:34,  label:'Your Name',             placeholder:'Enter name' },
    { type:'date',      x:40,  y:130, w:165, h:34,  label:'Date',                  placeholder:'MM/DD/YYYY' },
    { type:'label',     x:40,  y:185, w:350, h:24,  label:'Overall Satisfaction?', fontSize:12, labelColor:'#374151', borderColor:'#374151', bgAlpha:0 },
    { type:'radio',     x:55,  y:215, w:190, h:28,  label:'Very Satisfied',        borderColor:'#16a34a', labelColor:'#16a34a' },
    { type:'radio',     x:55,  y:252, w:190, h:28,  label:'Satisfied',             borderColor:'#16a34a', labelColor:'#16a34a' },
    { type:'radio',     x:55,  y:289, w:190, h:28,  label:'Neutral',               borderColor:'#374151', labelColor:'#374151' },
    { type:'radio',     x:55,  y:326, w:190, h:28,  label:'Dissatisfied',          borderColor:'#dc2626', labelColor:'#dc2626' },
    { type:'multiline', x:40,  y:380, w:490, h:90,  label:'Additional Comments',   placeholder:'Share your thoughts…' },
    { type:'checkbox',  x:40,  y:490, w:290, h:28,  label:'Subscribe to newsletter', borderColor:'#2563eb', labelColor:'#2563eb' },
  ],
  application: [
    { type:'label',     x:40,  y:25,  w:400, h:34,  label:'Job Application Form',  fontSize:17, labelColor:'#dc2626', borderColor:'#dc2626', bgAlpha:0 },
    { type:'divider',   x:40,  y:66,  w:490, h:12,  borderColor:'#dc2626' },
    { type:'text',      x:40,  y:88,  w:225, h:34,  label:'First Name',            placeholder:'First name',         required:true },
    { type:'text',      x:285, y:88,  w:225, h:34,  label:'Last Name',             placeholder:'Last name',          required:true },
    { type:'email',     x:40,  y:138, w:305, h:34,  label:'Email',                 placeholder:'email@example.com', required:true },
    { type:'phone',     x:365, y:138, w:150, h:34,  label:'Phone',                 placeholder:'+1 (555)…' },
    { type:'text',      x:40,  y:188, w:490, h:34,  label:'Current Job Title',     placeholder:'Your current role' },
    { type:'dropdown',  x:40,  y:238, w:225, h:34,  label:'Years of Experience',   placeholder:'Select…', options:['0-1 years','2-3 years','4-6 years','7-10 years','10+ years'] },
    { type:'text',      x:40,  y:288, w:490, h:34,  label:'LinkedIn / Portfolio',  placeholder:'https://' },
    { type:'multiline', x:40,  y:338, w:490, h:95,  label:'Cover Letter',          placeholder:'Tell us about yourself…' },
    { type:'checkbox',  x:40,  y:455, w:390, h:28,  label:'I certify all information is accurate', required:true },
    { type:'signature', x:40,  y:500, w:250, h:64,  label:'Signature',             placeholder:'Sign here' },
    { type:'date',      x:320, y:500, w:165, h:34,  label:'Date',                  placeholder:'MM/DD/YYYY' },
  ],
  feedback: [
    { type:'label',     x:40,  y:28,  w:400, h:34,  label:'Product Feedback Form', fontSize:17, labelColor:'#7c3aed', borderColor:'#7c3aed', bgAlpha:0 },
    { type:'text',      x:40,  y:80,  w:305, h:34,  label:'Product Name',          placeholder:'Enter product name' },
    { type:'dropdown',  x:40,  y:130, w:225, h:34,  label:'Rating',                placeholder:'Select rating…', options:['1 - Poor','2 - Fair','3 - Good','4 - Very Good','5 - Excellent'] },
    { type:'multiline', x:40,  y:185, w:490, h:85,  label:'What did you like?',    placeholder:'What worked well…' },
    { type:'multiline', x:40,  y:290, w:490, h:85,  label:'What could improve?',   placeholder:'Suggestions…' },
    { type:'checkbox',  x:40,  y:398, w:290, h:28,  label:'Would recommend to others', borderColor:'#7c3aed', labelColor:'#7c3aed' },
    { type:'email',     x:40,  y:445, w:305, h:34,  label:'Contact Email (optional)', placeholder:'email@example.com' },
  ],
  order: [
    { type:'label',     x:40,  y:25,  w:400, h:34,  label:'Order Form',            fontSize:17, labelColor:'#dc2626', borderColor:'#dc2626', bgAlpha:0 },
    { type:'text',      x:40,  y:78,  w:225, h:34,  label:'Full Name',             placeholder:'Enter name',         required:true },
    { type:'email',     x:40,  y:128, w:285, h:34,  label:'Email',                 placeholder:'email@example.com', required:true },
    { type:'phone',     x:40,  y:178, w:205, h:34,  label:'Phone',                 placeholder:'+1 (555)…' },
    { type:'text',      x:40,  y:228, w:490, h:34,  label:'Shipping Address',      placeholder:'123 Main St, City, State, ZIP', required:true },
    { type:'text',      x:40,  y:278, w:305, h:34,  label:'Product / Item',        placeholder:'Enter product name' },
    { type:'number',    x:365, y:278, w:80,  h:34,  label:'Qty',                   placeholder:'1' },
    { type:'text',      x:40,  y:328, w:165, h:34,  label:'Unit Price',            placeholder:'$0.00' },
    { type:'dropdown',  x:40,  y:378, w:225, h:34,  label:'Payment Method',        placeholder:'Select…', options:['Credit Card','Debit Card','Bank Transfer','Check','Cash'] },
    { type:'multiline', x:40,  y:428, w:490, h:75,  label:'Special Instructions', placeholder:'Any special notes…' },
    { type:'checkbox',  x:40,  y:525, w:390, h:28,  label:'I agree to the terms and conditions', required:true },
  ],
  medical: [
    { type:'label',     x:40,  y:25,  w:400, h:34,  label:'Patient Intake Form',   fontSize:17, labelColor:'#16a34a', borderColor:'#16a34a', bgAlpha:0 },
    { type:'text',      x:40,  y:78,  w:225, h:34,  label:'Patient Full Name',     placeholder:'Full name',          required:true },
    { type:'date',      x:285, y:78,  w:165, h:34,  label:'Date of Birth',         placeholder:'MM/DD/YYYY',         required:true },
    { type:'dropdown',  x:40,  y:128, w:165, h:34,  label:'Gender',                placeholder:'Select…', options:['Male','Female','Non-binary','Prefer not to say'] },
    { type:'phone',     x:40,  y:178, w:205, h:34,  label:'Phone',                 placeholder:'+1 (555)…',          required:true },
    { type:'email',     x:265, y:178, w:225, h:34,  label:'Email',                 placeholder:'email@example.com' },
    { type:'text',      x:40,  y:228, w:490, h:34,  label:'Primary Care Physician', placeholder:'Dr. Name' },
    { type:'text',      x:40,  y:278, w:490, h:34,  label:'Insurance Provider',    placeholder:'Insurance company' },
    { type:'multiline', x:40,  y:328, w:490, h:80,  label:'Current Medications',   placeholder:'List medications…' },
    { type:'multiline', x:40,  y:428, w:490, h:80,  label:'Known Allergies',       placeholder:'List allergies…' },
    { type:'signature', x:40,  y:530, w:250, h:64,  label:'Patient Signature',     placeholder:'Sign here' },
    { type:'date',      x:320, y:530, w:165, h:34,  label:'Date',                  placeholder:'MM/DD/YYYY' },
  ],
};

function applyTemplate(name) {
  const tpl = TPLS[name];
  if (!tpl) return;
  if (!pages.length) {
    // Create a blank page first
    const pg = { id: 'p_' + uid(), bgCanvas: null, fields: [], W: 794, H: 1123 };
    pages.push(pg);
    renderPageDOM(pg);
    $('empty').classList.add('hidden');
    $('exportBtn').disabled = false;
  }
  const pg = pages[curPgIdx];
  // Clear existing fields
  pg.fields = [];
  const layer = $('fl_' + pg.id);
  if (layer) layer.querySelectorAll('.ff').forEach(e => e.remove());
  deselect();

  // Add template fields with all defaults merged
  tpl.forEach(def => {
    const f = makeField(def.type, def.x, def.y, {
      w: def.w, h: def.h,
      label: def.label,
      placeholder: def.placeholder || TC[def.type]?.ph || '',
      required: def.required || false,
      fontSize: def.fontSize || DEF.fontSize,
      borderColor: def.borderColor || DEF.borderColor,
      labelColor: def.labelColor || DEF.labelColor,
      bgAlpha: def.bgAlpha !== undefined ? def.bgAlpha : DEF.bgAlpha,
      options: def.options ? [...def.options] : [],
    });
    pg.fields.push(f);
    renderFieldEl(f, pg);
  });

  updatePageList();
  updateAllFieldsList();
  switchPage(curPgIdx);
  toast(`${name.charAt(0).toUpperCase() + name.slice(1)} template applied — click any field to edit`);
}

// ── clear all ─────────────────────────────────────────────────────────────────
function clearAll() {
  if (!pages.length) return;
  if (!confirm('Remove all fields from all pages?')) return;
  pages.forEach(pg => {
    pg.fields = [];
    const layer = $('fl_' + pg.id);
    if (layer) layer.querySelectorAll('.ff').forEach(e => e.remove());
  });
  deselect(); updatePageList(); updateAllFieldsList();
  toast('All fields cleared');
}

// ── preview ──────────────────────────────────────────────────────────────────
function previewForm() {
  if (!pages.length) { toast('No pages to preview', 'warn'); return; }
  const pg = pages[curPgIdx];
  const W = pg.W, H = pg.H;
  let fieldsHtml = pg.fields.map(f => {
    const pW = v => (v / W * 100).toFixed(4) + '%';
    const pH = v => (v / H * 100).toFixed(4) + '%';
    let inner = '';
    if (f.type === 'label') inner = `<span style="font-size:${f.fontSize}px;font-weight:700;color:${f.labelColor}">${f.label}</span>`;
    else if (f.type === 'divider') inner = `<div style="width:100%;height:2px;background:${f.borderColor}"></div>`;
    else if (f.type === 'checkbox') inner = `<label style="display:flex;align-items:center;gap:6px;font-size:${f.fontSize}px;cursor:pointer"><input type="checkbox"> ${f.label}</label>`;
    else if (f.type === 'radio') inner = `<label style="display:flex;align-items:center;gap:6px;font-size:${f.fontSize}px;cursor:pointer"><input type="radio"> ${f.label}</label>`;
    else if (f.type === 'multiline') inner = `<div style="font-size:${f.fontSize-1}px;font-weight:700;color:${f.labelColor};margin-bottom:2px">${f.label}${f.required?'<span style="color:red"> *</span>':''}</div><textarea placeholder="${f.placeholder}" style="width:100%;flex:1;border:none;background:transparent;font-size:${f.fontSize}px;padding:2px;outline:none;resize:none;font-family:inherit;color:#111"></textarea>`;
    else if (f.type === 'dropdown') inner = `<div style="font-size:${f.fontSize-1}px;font-weight:700;color:${f.labelColor};margin-bottom:2px">${f.label}${f.required?'<span style="color:red"> *</span>':''}</div><select style="border:none;background:transparent;font-size:${f.fontSize}px;outline:none;width:100%">${(f.options||[]).map(o=>`<option>${o}</option>`).join('')}</select>`;
    else if (f.type === 'signature') inner = `<span style="font-size:${f.fontSize+1}px;font-family:cursive;color:${f.borderColor};opacity:.5">${f.placeholder}</span>`;
    else inner = `<div style="font-size:${f.fontSize-1}px;font-weight:700;color:${f.labelColor};margin-bottom:1px">${f.label}${f.required?'<span style="color:red"> *</span>':''}</div><input type="${f.type==='email'?'email':f.type==='number'?'number':f.type==='date'?'date':'text'}" placeholder="${f.placeholder}" value="${f.defaultValue||''}" style="border:none;background:transparent;font-size:${f.fontSize}px;outline:none;width:100%;color:#111">`;
    const borderStyle = ['label','divider'].includes(f.type) ? 'border:none;background:transparent' : f.type==='signature' ? `border-bottom:2px solid ${f.borderColor};border-top:none;border-left:none;border-right:none;background:rgba(255,255,255,.7)` : f.type==='multiline'||f.type==='dropdown' ? `border:1.5px solid ${f.borderColor};background:rgba(255,255,255,.8);display:flex;flex-direction:column;padding:4px` : `border-bottom:1.5px solid ${f.borderColor};border-top:none;border-left:none;border-right:none;background:rgba(255,255,255,.7);display:flex;flex-direction:column;justify-content:center;padding:1px 3px`;
    return `<div style="position:absolute;left:${pW(f.x)};top:${pH(f.y)};width:${pW(f.w)};height:${pH(f.h)};box-sizing:border-box;overflow:hidden;${borderStyle}">${inner}</div>`;
  }).join('');
  const bgData = pg.bgCanvas ? pg.bgCanvas.toDataURL('image/jpeg', 0.9) : null;
  const win = window.open('', '_blank', 'width=850,height=720');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Form Preview — ${$('fTitle').value||'Form'}</title><style>*{box-sizing:border-box;margin:0;padding:0;font-family:'Segoe UI',sans-serif}body{background:#e5e7eb;display:flex;flex-direction:column;align-items:center;padding:20px}h2{font-size:16px;color:#1f2937;margin-bottom:14px;font-weight:700}form{background:white;width:100%;max-width:${W}px;position:relative;box-shadow:0 8px 32px rgba(0,0,0,.18)}input:not([type=checkbox]):not([type=radio]),select,textarea{font-family:'Segoe UI',sans-serif}button{display:block;margin:16px auto;padding:10px 32px;background:#dc2626;color:#fff;border:none;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer;font-family:'Segoe UI',sans-serif}button:hover{background:#b91c1c}</style></head><body><h2>${$('fTitle').value||'Form'}</h2><form onsubmit="event.preventDefault();alert('Form submitted!')"><div style="position:relative;width:100%;padding-top:${(H/W*100).toFixed(4)}%">${bgData?`<img src="${bgData}" style="position:absolute;inset:0;width:100%;height:100%;display:block" draggable="false">`:'<div style="position:absolute;inset:0;background:white"></div>'}<div style="position:absolute;inset:0">${fieldsHtml}</div></div><button type="submit">Submit Form</button></form></body></html>`);
  win.document.close();
}

// ── EXPORT PDF — completely rewritten, no setGlobalAlpha ─────────────────────
async function exportPDF() {
  if (!pages.length) { toast('No pages to export', 'err'); return; }
  const hasFields = pages.some(pg => pg.fields.length > 0);
  if (!hasFields) { toast('No fields to export', 'warn'); return; }

  $('exportBtn').disabled = true;
  $('expProgress').classList.remove('hidden');
  const setP = (pct, msg) => { $('expBar').style.width = pct + '%'; $('expMsg').textContent = msg; };
  setP(5, 'Initializing…');

  try {
    const { jsPDF } = window.jspdf;
    const scale = parseFloat($('expScale').value || '2');
    const quality = parseFloat($('expQ').value || '90') / 100;
    const fname = ($('expName').value || $('fTitle').value || 'form').replace(/[^a-z0-9_\-]/gi, '_').toLowerCase();

    // First page to set document dimensions
    const firstPg = pages[0];
    const w0mm = (firstPg.W * 0.26458).toFixed(2);
    const h0mm = (firstPg.H * 0.26458).toFixed(2);
    const pdf = new jsPDF({
      orientation: firstPg.W >= firstPg.H ? 'l' : 'p',
      unit: 'mm',
      format: [parseFloat(w0mm), parseFloat(h0mm)],
      compress: true
    });

    for (let pi = 0; pi < pages.length; pi++) {
      setP(5 + (pi / pages.length) * 88, `Rendering page ${pi + 1} of ${pages.length}…`);
      await new Promise(r => setTimeout(r, 0));

      const pg = pages[pi];
      const W = pg.W, H = pg.H;
      const wMm = parseFloat((W * 0.26458).toFixed(2));
      const hMm = parseFloat((H * 0.26458).toFixed(2));
      const scX = wMm / W, scY = hMm / H;

      if (pi > 0) {
        pdf.addPage([wMm, hMm], W >= H ? 'l' : 'p');
      }

      // Draw background using a canvas, then add as image
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = Math.round(W * scale);
      exportCanvas.height = Math.round(H * scale);
      const ctx = exportCanvas.getContext('2d');

      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw PDF background if available
      if (pg.bgCanvas) {
        ctx.drawImage(pg.bgCanvas, 0, 0, exportCanvas.width, exportCanvas.height);
      }

      // Draw fields on canvas (no jsPDF alpha issues)
      pg.fields.forEach(f => {
        const fx = f.x * scale, fy = f.y * scale;
        const fw = f.w * scale, fh = f.h * scale;
        const fs = f.fontSize * scale * 0.75;
        const [r, g, b] = hex2rgb(f.borderColor || '#dc2626');
        const [lr, lg, lb] = hex2rgb(f.labelColor || '#dc2626');

        if (f.type === 'divider') {
          ctx.save();
          ctx.strokeStyle = f.borderColor;
          ctx.lineWidth = 2 * scale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fx, fy + fh / 2);
          ctx.lineTo(fx + fw, fy + fh / 2);
          ctx.stroke();
          ctx.restore();
          return;
        }

        if (f.type === 'label') {
          ctx.save();
          ctx.fillStyle = f.labelColor;
          ctx.font = `bold ${Math.max(8, fs)}px sans-serif`;
          ctx.textBaseline = 'middle';
          ctx.fillText(f.label, fx + 2 * scale, fy + fh / 2);
          ctx.restore();
          return;
        }

        // Draw semi-transparent background for the field
        if (!['signature'].includes(f.type)) {
          ctx.save();
          ctx.globalAlpha = f.bgAlpha * 0.5;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(fx, fy, fw, fh);
          ctx.globalAlpha = 1;
          ctx.restore();
        }

        // Draw border line
        ctx.save();
        ctx.strokeStyle = f.borderColor;
        ctx.lineWidth = 1.5 * scale;
        if (f.type === 'checkbox' || f.type === 'radio' || f.type === 'multiline' || f.type === 'dropdown') {
          ctx.strokeRect(fx, fy, fw, fh);
        } else {
          ctx.beginPath();
          ctx.moveTo(fx, fy + fh);
          ctx.lineTo(fx + fw, fy + fh);
          ctx.stroke();
        }
        ctx.restore();

        // Draw label text
        ctx.save();
        ctx.fillStyle = f.labelColor;
        ctx.font = `bold ${Math.max(7, fs * 0.82)}px sans-serif`;
        ctx.textBaseline = 'top';

        if (f.type === 'checkbox') {
          // Checkbox box
          ctx.strokeStyle = f.borderColor;
          ctx.lineWidth = 1.5 * scale;
          ctx.strokeRect(fx + 2 * scale, fy + fh / 2 - 6 * scale, 12 * scale, 12 * scale);
          ctx.fillText((f.label + (f.required ? ' *' : '')).substring(0, 35), fx + 18 * scale, fy + fh * 0.3);
        } else if (f.type === 'radio') {
          // Radio circle
          ctx.strokeStyle = f.borderColor;
          ctx.lineWidth = 1.5 * scale;
          ctx.beginPath();
          ctx.arc(fx + 8 * scale, fy + fh / 2, 6 * scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillText((f.label + (f.required ? ' *' : '')).substring(0, 35), fx + 20 * scale, fy + fh * 0.3);
        } else if (f.type === 'signature') {
          ctx.strokeStyle = f.borderColor;
          ctx.lineWidth = 1.5 * scale;
          ctx.beginPath();
          ctx.moveTo(fx, fy + fh);
          ctx.lineTo(fx + fw, fy + fh);
          ctx.stroke();
          ctx.globalAlpha = 0.45;
          ctx.font = `italic ${Math.max(7, fs)}px cursive`;
          ctx.fillStyle = f.borderColor;
          ctx.textBaseline = 'middle';
          ctx.fillText(f.placeholder || 'Sign here', fx + 5 * scale, fy + fh / 2);
        } else {
          const labelText = (f.label + (f.required ? ' *' : '')).substring(0, 50);
          ctx.fillText(labelText, fx + 2 * scale, fy + fh * 0.1);
          // Placeholder text
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#555555';
          ctx.font = `italic ${Math.max(7, fs * 0.85)}px sans-serif`;
          ctx.textBaseline = 'bottom';
          if (f.type === 'dropdown') {
            ctx.fillText('▾ ' + (f.placeholder || '').substring(0, 40), fx + 2 * scale, fy + fh - 2 * scale);
          } else {
            ctx.fillText((f.placeholder || '').substring(0, 50), fx + 2 * scale, fy + fh - 2 * scale);
          }
        }
        ctx.restore();
      });

      // Convert canvas to image data and add to PDF
      const imgData = exportCanvas.toDataURL('image/jpeg', quality);
      pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, `page_${pi}`, 'FAST');
    }

    setP(96, 'Writing file…');
    await new Promise(r => setTimeout(r, 30));

    const blob = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname + '.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    setP(100, 'Done!');
    setTimeout(() => $('expProgress').classList.add('hidden'), 1500);
    toast(`PDF exported — ${(blob.size / 1024).toFixed(0)} KB`);

  } catch (e) {
    console.error('Export error:', e);
    $('expProgress').classList.add('hidden');
    toast('Export failed: ' + e.message, 'err');
  }
  $('exportBtn').disabled = false;
}

// ── keyboard ──────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  const tag = document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); toast('Undo not available in this version','warn'); return; }
  if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); dupField(); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selId) { const pg = findFieldPage(selId); removeField(selId, pg); }
    return;
  }
  if (e.key === 'Escape') { deselect(); return; }
  if (!selId) return;
  const f = findField(selId);
  if (!f) return;
  const pg = findFieldPage(selId);
  const step = e.shiftKey ? 10 : 1;
  if (e.key === 'ArrowUp') { e.preventDefault(); f.y = Math.max(0, f.y - step); const el = $('fe_'+f.id); if (el) el.style.top = f.y+'px'; updateXYInputs(f); }
  if (e.key === 'ArrowDown') { e.preventDefault(); f.y = Math.min(pg.H - f.h, f.y + step); const el = $('fe_'+f.id); if (el) el.style.top = f.y+'px'; updateXYInputs(f); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); f.x = Math.max(0, f.x - step); const el = $('fe_'+f.id); if (el) el.style.left = f.x+'px'; updateXYInputs(f); }
  if (e.key === 'ArrowRight') { e.preventDefault(); f.x = Math.min(pg.W - f.w, f.x + step); const el = $('fe_'+f.id); if (el) el.style.left = f.x+'px'; updateXYInputs(f); }
});

// ── canvas drag-over ─────────────────────────────────────────────────────────
$('cw').addEventListener('dragover', e => e.preventDefault());

// ── init ─────────────────────────────────────────────────────────────────────
updatePageList();
setZoom(1);