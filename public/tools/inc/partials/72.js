'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ─── State ────────────────────────────────────────────────────────────────────
let pdfDoc=null, currentFile=null, currentPage=1, totalPages=0;
const previewScale=1.5;

// Stamp config (what we draw)
let cfg={
  text:'APPROVED', subText:'', style:'rect',
  color:'#dc2626', fillMode:'outline',
  font:'Arial', fontSize:28,
  borderWidth:3, opacity:85, rotation:-30,
  w:220, h:80
};

// pageStamps[pg] = [{...stampDef, x, y, w, h, rotation, …}]
let pageStamps={};

// Drag / resize for placed stamps
let dragState=null, resizeState=null;
let selectedStampKey=null; // "pg_idx"

// ─── DOM ─────────────────────────────────────────────────────────────────────
const uploadWrapper=document.getElementById('uploadWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const pageCanvas=document.getElementById('pageCanvas');
const stampOverlay=document.getElementById('stampOverlay');
const canvasWrap=document.getElementById('canvasWrap');
const progressArea=document.getElementById('progressArea');
const progressFill=document.querySelector('.progress-circle .fill');
const exportBtn=document.getElementById('exportBtn');
const startOverBtn=document.getElementById('startOverBtn');
const stampPreviewCanvas=document.getElementById('stampPreviewCanvas');
const previewCtx=stampPreviewCanvas.getContext('2d');

// ─── Utilities ────────────────────────────────────────────────────────────────
function toast(msg,err=false){
  const t=document.createElement('div');
  t.className='toast-message';
  t.innerHTML=`${err?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),4500);
}

function setProgress(pct,msg){
  const total=138.2;
  progressFill.style.strokeDashoffset=total-(pct/100)*total;
  document.getElementById('pctTxt').textContent=Math.round(pct)+'%';
  if(msg)document.getElementById('progMsg').textContent=msg;
}

function hexToRgba(hex,alpha){
  hex=hex.replace('#','');
  if(hex.length===3) hex=hex.split('').map(c=>c+c).join('');
  const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function updateStats(){
  let total=0,pagesSet=new Set();
  for(const pg in pageStamps){
    const n=pageStamps[pg].length;
    total+=n;
    if(n>0) pagesSet.add(pg);
  }
  document.getElementById('statStamps').textContent=total;
  document.getElementById('statPagesStamped').textContent=pagesSet.size;
  document.getElementById('placedCount').textContent=total;
  exportBtn.disabled=(total===0);
}

// ─── Stamp Canvas Drawing ──────────────────────────────────────────────────────
function drawStampOnCanvas(ctx, x, y, w, h, c, renderCfg){
  const {text,subText,style,color,fillMode,font,fontSize,borderWidth,opacity,rotation}=renderCfg||cfg;
  const alpha=opacity/100;

  ctx.save();
  ctx.translate(x+w/2, y+h/2);
  ctx.rotate((rotation*Math.PI)/180);
  ctx.globalAlpha=alpha;

  const bw=borderWidth;
  const hw=w/2, hh=h/2;

  // Fill color
  const fillAlpha=fillMode==='filled'?alpha:fillMode==='light'?alpha*0.12:0;
  const strokeAlpha=alpha;

  // ── Draw shape ──────────────────────────────────────────────────────────────
  ctx.beginPath();
  if(style==='rect'){
    ctx.rect(-hw,-hh,w,h);
  } else if(style==='rounded'){
    const r=Math.min(12,h*0.25);
    ctx.moveTo(-hw+r,-hh);
    ctx.lineTo(hw-r,-hh); ctx.arcTo(hw,-hh,hw,-hh+r,r);
    ctx.lineTo(hw,hh-r);  ctx.arcTo(hw,hh,hw-r,hh,r);
    ctx.lineTo(-hw+r,hh); ctx.arcTo(-hw,hh,-hw,hh-r,r);
    ctx.lineTo(-hw,-hh+r);ctx.arcTo(-hw,-hh,-hw+r,-hh,r);
    ctx.closePath();
  } else if(style==='oval'){
    ctx.ellipse(0,0,hw,hh,0,0,Math.PI*2);
  } else if(style==='diagonal'){
    // Diagonal lines across the stamp area
    ctx.rect(-hw,-hh,w,h);
  } else if(style==='badge'){
    // Jagged badge
    const points=12, outerR=Math.min(hw,hh), innerR=outerR*0.82;
    for(let i=0;i<points*2;i++){
      const ang=(i*Math.PI)/points-Math.PI/2;
      const r=i%2===0?outerR:innerR;
      const px=Math.cos(ang)*r*(hw/Math.min(hw,hh));
      const py=Math.sin(ang)*r*(hh/Math.min(hw,hh));
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.closePath();
  } else {
    // plain — no border, just text
  }

  if(style!=='plain'){
    if(fillMode!=='outline'){
      ctx.fillStyle=hexToRgba(color,fillMode==='filled'?alpha:alpha*0.12);
      ctx.fill();
    }
    ctx.strokeStyle=hexToRgba(color,strokeAlpha);
    ctx.lineWidth=bw;
    ctx.stroke();

    // Extra inner border for badge/rect
    if(style==='rect'||style==='rounded'||style==='oval'){
      ctx.beginPath();
      if(style==='rect')         ctx.rect(-hw+bw+3,-hh+bw+3,w-bw*2-6,h-bw*2-6);
      else if(style==='rounded'){
        const r2=Math.max(2,Math.min(10,h*0.18));
        const off=bw+4;
        ctx.moveTo(-hw+off+r2,-hh+off);
        ctx.lineTo(hw-off-r2,-hh+off); ctx.arcTo(hw-off,-hh+off,hw-off,-hh+off+r2,r2);
        ctx.lineTo(hw-off,hh-off-r2);  ctx.arcTo(hw-off,hh-off,hw-off-r2,hh-off,r2);
        ctx.lineTo(-hw+off+r2,hh-off); ctx.arcTo(-hw+off,hh-off,-hw+off,-hh+off+r2,r2);
        ctx.lineTo(-hw+off,-hh+off+r2);ctx.arcTo(-hw+off,-hh+off,-hw+off+r2,-hh+off,r2);
        ctx.closePath();
      } else if(style==='oval'){
        ctx.ellipse(0,0,hw-bw-3,hh-bw-3,0,0,Math.PI*2);
      }
      ctx.strokeStyle=hexToRgba(color,strokeAlpha*0.4);
      ctx.lineWidth=1;
      ctx.stroke();
    }
  }

  // Diagonal lines for diagonal style
  if(style==='diagonal'){
    ctx.save();
    ctx.rect(-hw,-hh,w,h);
    ctx.clip();
    ctx.strokeStyle=hexToRgba(color,strokeAlpha*0.35);
    ctx.lineWidth=bw*0.7;
    const step=20;
    for(let i=-w;i<w+h;i+=step){
      ctx.beginPath();
      ctx.moveTo(i-h,-hh);
      ctx.lineTo(i,hh);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.rect(-hw,-hh,w,h);
    ctx.strokeStyle=hexToRgba(color,strokeAlpha);
    ctx.lineWidth=bw;
    ctx.stroke();
  }

  // ── Draw text ─────────────────────────────────────────────────────────────
  const hasSubText=subText&&subText.trim();
  const mainFontSize=fontSize;
  const subFontSize=Math.max(8,Math.round(fontSize*0.52));
  const lineSpacing=hasSubText?mainFontSize*0.3:0;
  const totalTextH=hasSubText?(mainFontSize+subFontSize+lineSpacing):mainFontSize;
  const mainY=hasSubText?-totalTextH/2+mainFontSize*0.35:mainFontSize*0.35;
  const subY=mainY+mainFontSize*0.6+lineSpacing;

  ctx.fillStyle=hexToRgba(color,strokeAlpha);
  ctx.textAlign='center';
  ctx.textBaseline='middle';

  // Main text
  ctx.font=`bold ${mainFontSize}px "${font}"`;
  // Shrink if too wide
  let finalFS=mainFontSize;
  while(ctx.measureText(text).width>w*0.88 && finalFS>8){
    finalFS--;
    ctx.font=`bold ${finalFS}px "${font}"`;
  }
  ctx.fillText(text,0,mainY);

  // Sub-text
  if(hasSubText){
    ctx.font=`${subFontSize}px "${font}"`;
    let subFS=subFontSize;
    while(ctx.measureText(subText).width>w*0.85 && subFS>6){
      subFS--;
      ctx.font=`${subFS}px "${font}"`;
    }
    ctx.fillText(subText,0,subY);
  }

  ctx.restore();
}

// ─── Live Stamp Preview ────────────────────────────────────────────────────────
function updateStampPreview(){
  const W=300,H=90;
  stampPreviewCanvas.width=W;
  stampPreviewCanvas.height=H;
  previewCtx.clearRect(0,0,W,H);
  // Draw on white
  previewCtx.fillStyle='#f9fafb';
  previewCtx.fillRect(0,0,W,H);

  // Scale stamp to fit preview
  const sw=Math.min(cfg.w,W-20), sh=Math.min(cfg.h,H-20);
  const scale=Math.min(sw/cfg.w, sh/cfg.h, 1);
  const px=(W-cfg.w*scale)/2, py=(H-cfg.h*scale)/2;

  previewCtx.save();
  previewCtx.scale(scale,scale);
  drawStampOnCanvas(previewCtx, px/scale, py/scale, cfg.w, cfg.h, null, cfg);
  previewCtx.restore();
}

// ─── Overlay rendering ────────────────────────────────────────────────────────
function renderOverlay(){
  stampOverlay.innerHTML='';
  const stamps=pageStamps[currentPage]||[];
  stamps.forEach((s,idx)=>{
    const el=document.createElement('div');
    el.className='stamp-el'+((`${currentPage}_${idx}`===selectedStampKey)?' selected':'');
    el.style.cssText=`left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;`;

    // Render stamp to a small canvas inside the overlay
    const c=document.createElement('canvas');
    c.width=s.w; c.height=s.h;
    c.style.cssText='width:100%;height:100%;display:block;pointer-events:none';
    const sctx=c.getContext('2d');
    drawStampOnCanvas(sctx,0,0,s.w,s.h,null,s);
    el.appendChild(c);

    // Selection border
    const bb=document.createElement('div');
    bb.className='stamp-border-box';
    bb.style.cssText='position:absolute;inset:0';
    el.appendChild(bb);

    // Delete button
    const del=document.createElement('div');
    del.className='stamp-del';
    del.innerHTML='<i class="fas fa-times"></i>';
    del.addEventListener('click',e=>{e.stopPropagation(); removeStamp(currentPage,idx);});
    el.appendChild(del);

    // Resize handle
    const rh=document.createElement('div');
    rh.className='stamp-resize';
    rh.addEventListener('mousedown',e=>{e.stopPropagation();e.preventDefault();
      resizeState={pg:currentPage,idx,startX:e.clientX,startY:e.clientY,origW:s.w,origH:s.h};
    });
    el.appendChild(rh);

    // Drag
    el.addEventListener('mousedown',e=>{
      if(e.target===rh||e.target.closest('.stamp-del')) return;
      e.stopPropagation();e.preventDefault();
      selectedStampKey=`${currentPage}_${idx}`;
      dragState={pg:currentPage,idx,startX:e.clientX,startY:e.clientY,origX:s.x,origY:s.y};
      renderOverlay();
    });

    stampOverlay.appendChild(el);
  });
  updateStats();
  renderPlacedList();
}

// ─── Mouse events for drag/resize ─────────────────────────────────────────────
window.addEventListener('mousemove',e=>{
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;

  if(dragState){
    const {pg,idx,startX,startY,origX,origY}=dragState;
    const s=pageStamps[pg]?.[idx]; if(!s) return;
    const dx=e.clientX-startX, dy=e.clientY-startY;
    s.x=Math.max(0,Math.min(origX+dx,cw-s.w));
    s.y=Math.max(0,Math.min(origY+dy,ch-s.h));
    // Move DOM directly for smoothness
    const els=stampOverlay.querySelectorAll('.stamp-el');
    if(els[idx]){els[idx].style.left=s.x+'px';els[idx].style.top=s.y+'px';}
  }
  if(resizeState){
    const {pg,idx,startX,startY,origW,origH}=resizeState;
    const s=pageStamps[pg]?.[idx]; if(!s) return;
    const dx=e.clientX-startX, dy=e.clientY-startY;
    s.w=Math.max(40,origW+dx);
    s.h=Math.max(20,origH+dy);
    const els=stampOverlay.querySelectorAll('.stamp-el');
    if(els[idx]){
      els[idx].style.width=s.w+'px';
      els[idx].style.height=s.h+'px';
      // Re-render stamp canvas
      const c=els[idx].querySelector('canvas');
      if(c){c.width=s.w;c.height=s.h;drawStampOnCanvas(c.getContext('2d'),0,0,s.w,s.h,null,s);}
    }
  }
});

window.addEventListener('mouseup',()=>{
  dragState=resizeState=null;
});

// Click on canvas to deselect
canvasWrap.addEventListener('click',e=>{
  if(!e.target.closest('.stamp-el')){
    selectedStampKey=null;
    renderOverlay();
  }
});

// ─── Place stamp ──────────────────────────────────────────────────────────────
function placeStampAt(xFrac,yFrac){
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;
  const sw=Math.min(cfg.w,cw-10), sh=Math.min(cfg.h,ch-10);
  const x=Math.max(0,Math.min(xFrac*cw-sw/2,cw-sw));
  const y=Math.max(0,Math.min(yFrac*ch-sh/2,ch-sh));
  addStampToPage(currentPage,x,y,sw,sh);
}

function getPositionFrac(pos){
  const m={tl:[.1,.1],tc:[.5,.1],tr:[.9,.1],ml:[.1,.5],mc:[.5,.5],mr:[.9,.5],bl:[.1,.9],bc:[.5,.9],br:[.9,.9]};
  return m[pos]||[.5,.5];
}

function addStampToPage(pg,x,y,w,h){
  if(!pageStamps[pg]) pageStamps[pg]=[];
  pageStamps[pg].push({...cfg,x,y,w:w||cfg.w,h:h||cfg.h});
  renderOverlay();
  toast(`Stamp placed on page ${pg}`);
}

function removeStamp(pg,idx){
  pageStamps[pg].splice(idx,1);
  selectedStampKey=null;
  renderOverlay();
  toast('Stamp removed');
}

document.getElementById('clearPageBtn').addEventListener('click',()=>{
  pageStamps[currentPage]=[];
  selectedStampKey=null;
  renderOverlay();
  toast('Cleared stamps on this page');
});

// Place stamp button
document.getElementById('placeBtn').addEventListener('click',()=>{
  const scope=document.querySelector('.scope-btn.active[data-scope]')?.dataset.scope||'current';
  const pos=document.querySelector('.scope-btn.active[data-pos]')?.dataset.pos||'mc';
  const [xf,yf]=getPositionFrac(pos);

  const pagesToStamp=scope==='all'
    ? Array.from({length:totalPages},(_,i)=>i+1)
    : scope==='odd'
    ? Array.from({length:totalPages},(_,i)=>i+1).filter(p=>p%2!==0)
    : scope==='even'
    ? Array.from({length:totalPages},(_,i)=>i+1).filter(p=>p%2===0)
    : [currentPage];

  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;
  const sw=Math.min(cfg.w,cw-10), sh=Math.min(cfg.h,ch-10);
  const x=Math.max(0,Math.min(xf*cw-sw/2,cw-sw));
  const y=Math.max(0,Math.min(yf*ch-sh/2,ch-sh));

  pagesToStamp.forEach(pg=>{
    if(!pageStamps[pg]) pageStamps[pg]=[];
    pageStamps[pg].push({...cfg,x,y,w:sw,h:sh});
  });
  renderOverlay();
  toast(`Stamp placed on ${pagesToStamp.length} page${pagesToStamp.length>1?'s':''}`);
});

// Click on page to place stamp
canvasWrap.addEventListener('click',e=>{
  if(e.target.closest('.stamp-el')||e.target.closest('.stamp-resize')) return;
  const rect=pageCanvas.getBoundingClientRect();
  const xf=(e.clientX-rect.left)/rect.width;
  const yf=(e.clientY-rect.top)/rect.height;
  placeStampAt(xf,yf);
});

// ─── Placed stamps list ───────────────────────────────────────────────────────
function renderPlacedList(){
  const list=document.getElementById('placedList');
  const items=[];
  for(const pg in pageStamps){
    pageStamps[pg].forEach((s,i)=>{items.push({pg:parseInt(pg),idx:i,s});});
  }
  if(!items.length){
    list.innerHTML='<div style="font-size:.75rem;color:#d1d5db;text-align:center;padding:.3rem">No stamps yet</div>';
    return;
  }
  list.innerHTML='';
  items.forEach(({pg,idx,s})=>{
    const row=document.createElement('div');
    row.className='placed-item';
    row.innerHTML=`<span class="pi-icon"><i class="fas fa-stamp"></i></span>
      <span class="pi-info">"${s.text.substring(0,18)}" — ${s.style}</span>
      <span class="pi-pg">p.${pg}</span>
      <button class="pi-del" data-pg="${pg}" data-idx="${idx}"><i class="fas fa-times"></i></button>`;
    row.addEventListener('click',async e=>{
      if(e.target.closest('.pi-del')) return;
      if(pg!==currentPage) await renderPage(pg);
    });
    row.querySelector('.pi-del').addEventListener('click',e=>{
      e.stopPropagation();
      removeStamp(pg,idx);
    });
    list.appendChild(row);
  });
}

// ─── Page rendering ───────────────────────────────────────────────────────────
async function renderPage(pg){
  currentPage=pg;
  document.getElementById('curPageNum').textContent=pg;
  document.getElementById('prevBtn').disabled=pg<=1;
  document.getElementById('nextBtn').disabled=pg>=totalPages;
  const page=await pdfDoc.getPage(pg);
  const vp=page.getViewport({scale:previewScale});
  pageCanvas.width=vp.width;
  pageCanvas.height=vp.height;
  const ctx=pageCanvas.getContext('2d');
  ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;
  renderOverlay();
}

document.getElementById('prevBtn').addEventListener('click',async()=>{if(currentPage>1)await renderPage(currentPage-1);});
document.getElementById('nextBtn').addEventListener('click',async()=>{if(currentPage<totalPages)await renderPage(currentPage+1);});

// ─── Load PDF ─────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('statFile').textContent=file.name;
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  totalPages=pdfDoc.numPages;
  pageStamps={};
  document.getElementById('statPages').textContent=totalPages;
  document.getElementById('totalPagesEl').textContent=totalPages;
  uploadWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  startOverBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  await renderPage(1);
  updateStampPreview();
  toast(`Loaded ${totalPages} page(s) — design your stamp and click to place`);
}

// ─── Config update & preview refresh ─────────────────────────────────────────
function readCfg(){
  cfg.text=document.getElementById('stampText').value||'STAMP';
  cfg.subText=document.getElementById('stampSubText').value||'';
  cfg.font=document.getElementById('stampFont').value;
  cfg.fontSize=parseInt(document.getElementById('fontSize').value);
  cfg.borderWidth=parseInt(document.getElementById('borderWidth').value);
  cfg.opacity=parseInt(document.getElementById('stampOpacity').value);
  cfg.rotation=parseInt(document.getElementById('stampRotation').value);
  cfg.fillMode=document.getElementById('fillMode').value;
  cfg.w=parseInt(document.getElementById('stampW').value)||220;
  cfg.h=parseInt(document.getElementById('stampH').value)||80;
}

function refreshAll(){readCfg();updateStampPreview();}

// Wire all inputs to refreshAll
['stampText','stampSubText','stampFont','fillMode','stampW','stampH'].forEach(id=>{
  const el=document.getElementById(id);
  el.addEventListener('input',refreshAll);
  el.addEventListener('change',refreshAll);
});

// Sliders
[['fontSize','fontSizeVal','px'],['borderWidth','borderWidthVal','px'],
 ['stampOpacity','stampOpacityVal','%'],['stampRotation','stampRotationVal','°']].forEach(([id,vid,unit])=>{
  const el=document.getElementById(id);
  el.addEventListener('input',()=>{
    document.getElementById(vid).textContent=el.value+unit;
    refreshAll();
  });
});

// Style tabs
document.getElementById('styleTabs').addEventListener('click',e=>{
  const btn=e.target.closest('.style-tab');
  if(!btn)return;
  document.querySelectorAll('.style-tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  cfg.style=btn.dataset.style;
  updateStampPreview();
});

// Color swatches
document.getElementById('stampColorRow').addEventListener('click',e=>{
  const sw=e.target.closest('.csw');
  if(!sw)return;
  document.querySelectorAll('.csw').forEach(s=>s.classList.remove('active'));
  sw.classList.add('active');
  cfg.color=sw.dataset.color;
  document.getElementById('customColor').value=cfg.color;
  updateStampPreview();
});
document.getElementById('customColor').addEventListener('input',e=>{
  cfg.color=e.target.value;
  document.querySelectorAll('.csw').forEach(s=>s.classList.remove('active'));
  updateStampPreview();
});

// Preset chips
const PRESETS={
  approved:{text:'APPROVED',subText:'',color:'#15803d',style:'rect',rotation:-30},
  rejected:{text:'REJECTED',subText:'',color:'#dc2626',style:'rounded',rotation:-25},
  confidential:{text:'CONFIDENTIAL',subText:'',color:'#1d4ed8',style:'rect',rotation:-20},
  draft:{text:'DRAFT',subText:'',color:'#9ca3af',style:'rounded',rotation:-15},
  final:{text:'FINAL',subText:'',color:'#15803d',style:'badge',rotation:0},
  urgent:{text:'URGENT',subText:'',color:'#f97316',style:'diagonal',rotation:-30},
  reviewed:{text:'REVIEWED',subText:'',color:'#7c3aed',style:'rounded',rotation:-20},
  void:{text:'VOID',subText:'',color:'#dc2626',style:'oval',rotation:0},
  custom:{text:'CUSTOM',subText:'',color:'#dc2626',style:'rect',rotation:-30},
};
document.getElementById('presetGrid').addEventListener('click',e=>{
  const chip=e.target.closest('.preset-chip');
  if(!chip)return;
  document.querySelectorAll('.preset-chip').forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');
  const p=PRESETS[chip.dataset.preset];
  if(p){
    cfg={...cfg,...p};
    document.getElementById('stampText').value=p.text;
    document.getElementById('stampSubText').value=p.subText||'';
    // Update color swatch
    document.querySelectorAll('.csw').forEach(s=>{s.classList.toggle('active',s.dataset.color===p.color);});
    document.getElementById('stampRotation').value=p.rotation;
    document.getElementById('stampRotationVal').textContent=p.rotation+'°';
    // Update style tab
    document.querySelectorAll('.style-tab').forEach(b=>{b.classList.toggle('active',b.dataset.style===p.style);});
    updateStampPreview();
  }
});

// Position grid
document.getElementById('posGrid').addEventListener('click',e=>{
  const btn=e.target.closest('[data-pos]');
  if(!btn)return;
  document.querySelectorAll('[data-pos]').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
});

// Scope buttons
document.getElementById('scopeBtns').addEventListener('click',e=>{
  const btn=e.target.closest('.scope-btn');
  if(!btn)return;
  document.querySelectorAll('#scopeBtns .scope-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
});

// ─── Export PDF ───────────────────────────────────────────────────────────────
exportBtn.addEventListener('click',async()=>{
  const total=Object.values(pageStamps).reduce((s,a)=>s+a.length,0);
  if(!total){toast('Place at least one stamp first',true);return;}

  exportBtn.disabled=true;
  progressArea.classList.remove('hidden');
  setProgress(0,'Preparing export…');

  const scale=parseFloat(document.getElementById('scaleSelect').value);
  const quality=parseFloat(document.getElementById('qualitySelect').value);

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;
    const {jsPDF}=window.jspdf;
    let pdf=null;

    for(let pg=1;pg<=totalPages;pg++){
      const pct=Math.round((pg/totalPages)*90);
      setProgress(pct,`Stamping page ${pg} of ${totalPages}…`);

      const page=await hiDoc.getPage(pg);
      const vp=page.getViewport({scale});
      const c=document.createElement('canvas');
      c.width=vp.width; c.height=vp.height;
      const ctx=c.getContext('2d');
      ctx.fillStyle='white'; ctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      // Draw all stamps for this page
      const stamps=pageStamps[pg]||[];
      const previewW=pageCanvas.offsetWidth||pageCanvas.width;
      const previewH=pageCanvas.offsetHeight||pageCanvas.height;
      const scaleX=c.width/previewW, scaleY=c.height/previewH;

      stamps.forEach(s=>{
        const sx=s.x*scaleX, sy=s.y*scaleY;
        const sw=s.w*scaleX, sh=s.h*scaleY;
        // Scale font size proportionally
        const scaledCfg={...s,fontSize:Math.round(s.fontSize*scaleX),
          borderWidth:Math.max(1,Math.round(s.borderWidth*scaleX))};
        drawStampOnCanvas(ctx,sx,sy,sw,sh,null,scaledCfg);
      });

      const imgData=c.toDataURL('image/jpeg',quality);
      const wMm=+(c.width*0.2646).toFixed(2);
      const hMm=+(c.height*0.2646).toFixed(2);
      const orient=c.width>=c.height?'l':'p';

      if(pg===1){
        pdf=new jsPDF({orientation:orient,unit:'mm',format:[wMm,hMm],compress:true});
      } else {
        pdf.addPage([wMm,hMm],orient);
      }
      pdf.addImage(imgData,'JPEG',0,0,wMm,hMm,undefined,'FAST');
    }

    setProgress(97,'Writing PDF…');
    const blob=new Blob([pdf.output('arraybuffer')],{type:'application/pdf'});
    const url=URL.createObjectURL(blob);
    const fname=currentFile.name.replace(/\.pdf$/i,'_stamped.pdf');
    const a=document.createElement('a'); a.href=url; a.download=fname; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
    setProgress(100,'Done!');
    setTimeout(()=>progressArea.classList.add('hidden'),1200);
    startOverBtn.classList.remove('hidden');
    toast(`Exported — ${total} stamp${total>1?'s':''} applied`);

  }catch(err){
    console.error(err);
    toast('Export failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    exportBtn.disabled=false;
  }
});

// ─── Start Over ───────────────────────────────────────────────────────────────
startOverBtn.addEventListener('click',()=>{
  pdfDoc=null;currentFile=null;pageStamps={};selectedStampKey=null;
  pageCanvas.width=0;pageCanvas.height=0;
  stampOverlay.innerHTML='';
  uploadWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  toast('Ready for a new PDF file');
});

// ─── File Input / Drop Zone ───────────────────────────────────────────────────
dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{
  e.preventDefault();dropZone.classList.remove('drag-over');
  if(e.dataTransfer.files[0])await loadPDF(e.dataTransfer.files[0]);
});
document.getElementById('selectBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{
  if(e.target.files[0])await loadPDF(e.target.files[0]);
  fileInput.value='';
});

// Init
updateStampPreview();
toast('Add Stamp to PDF ready — drop a PDF to begin');