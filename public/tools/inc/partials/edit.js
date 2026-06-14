'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ─── State ────────────────────────────────────────────────────────────────────
let pdfDoc=null, currentFile=null, totalPages=0, currentPage=1;
let zoom=1.0;
const BASE_SCALE=1.5; // render scale for preview
// pages[pg] = { pdfCanvas, drawCanvas, drawCtx, overlayDiv, annotations[] }
const pages={};
// annotations: {id, type, pg, ...props}
let annotations={}; // pg → [{id, type, ...}]
let annIdCounter=0;
// undo/redo stacks
let undoStack=[], redoStack=[];
// current tool
let currentTool='select';
// drawing state
let isDrawing=false, drawPath=[], drawStartX=0, drawStartY=0;
// drag state for annotations
let dragState=null, resizeState=null;
// tool settings
let toolSettings={
  penColor:'#dc2626', penSize:3,
  highlightColor:'#ffd700', highlightOpacity:0.4,
  textColor:'#1f2937', textSize:16, textFont:'Arial',
  shapeType:'rect', shapeColor:'#dc2626', shapeFill:false, shapeSize:2,
  lineType:'line', lineColor:'#dc2626', lineSize:2,
  eraserSize:20,
};
let selectedAnnotation=null; // {pg, id}
let shapeDrawing=false, shapeStart={x:0,y:0};
let highlightDrawing=false, hlStart={x:0,y:0};

// ─── DOM ─────────────────────────────────────────────────────────────────────
const uploadWrap=document.getElementById('uploadWrap');
const editorWrap=document.getElementById('editorWrap');
const canvasArea=document.getElementById('canvasArea');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');

// ─── Utils ───────────────────────────────────────────────────────────────────
function toast(msg,err=false){
  const t=document.createElement('div');
  t.className='toast-message';
  t.innerHTML=`${err?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),3500);
}
function uid(){return 'a'+(annIdCounter++).toString(36)+(Math.random()*1e9|0).toString(36)}
function hexToRgba(hex,alpha){
  hex=hex.replace('#','');
  if(hex.length===3) hex=hex.split('').map(c=>c+c).join('');
  const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ─── Snapshot for undo ───────────────────────────────────────────────────────
function snapshot(){
  const state=JSON.parse(JSON.stringify(annotations));
  undoStack.push(state);
  if(undoStack.length>30) undoStack.shift();
  redoStack=[];
}
function undo(){
  if(!undoStack.length){toast('Nothing to undo');return;}
  redoStack.push(JSON.parse(JSON.stringify(annotations)));
  annotations=undoStack.pop();
  rebuildAllOverlays();
  redrawAllCanvases();
}
function redo(){
  if(!redoStack.length){toast('Nothing to redo');return;}
  undoStack.push(JSON.parse(JSON.stringify(annotations)));
  annotations=redoStack.pop();
  rebuildAllOverlays();
  redrawAllCanvases();
}

// ─── Page setup ──────────────────────────────────────────────────────────────
async function setupPage(pgNum){
  if(pages[pgNum]) return;
  const page=await pdfDoc.getPage(pgNum);
  const vp=page.getViewport({scale:BASE_SCALE*zoom});

  const container=document.createElement('div');
  container.className='page-container';
  container.dataset.pg=pgNum;
  container.style.width=vp.width+'px';
  container.style.height=vp.height+'px';

  // PDF render canvas
  const pdfCanvas=document.createElement('canvas');
  pdfCanvas.className='pdf-canvas';
  pdfCanvas.width=vp.width; pdfCanvas.height=vp.height;
  const pdfCtx=pdfCanvas.getContext('2d');
  pdfCtx.fillStyle='white'; pdfCtx.fillRect(0,0,vp.width,vp.height);
  await page.render({canvasContext:pdfCtx,viewport:vp}).promise;

  // Drawing canvas (freehand)
  const drawCanvas=document.createElement('canvas');
  drawCanvas.className='draw-canvas';
  drawCanvas.width=vp.width; drawCanvas.height=vp.height;
  drawCanvas.style.cssText=`position:absolute;top:0;left:0;width:${vp.width}px;height:${vp.height}px`;

  // Overlay div for text, shapes, images
  const overlayDiv=document.createElement('div');
  overlayDiv.id='overlay-'+pgNum;
  overlayDiv.style.cssText=`position:absolute;top:0;left:0;width:${vp.width}px;height:${vp.height}px;pointer-events:none`;

  container.appendChild(pdfCanvas);
  container.appendChild(drawCanvas);
  container.appendChild(overlayDiv);
  canvasArea.appendChild(container);

  pages[pgNum]={page, vp, pdfCanvas, pdfCtx, drawCanvas, drawCtx:drawCanvas.getContext('2d'), overlayDiv, container};
  if(!annotations[pgNum]) annotations[pgNum]=[];

  // Wire up events
  wirePageEvents(pgNum, drawCanvas, overlayDiv, container);
}

async function renderAllPages(){
  canvasArea.innerHTML='';
  for(const k in pages) delete pages[k];
  for(let pg=1;pg<=totalPages;pg++) await setupPage(pg);
}

// ─── Cursor ──────────────────────────────────────────────────────────────────
function updateCursor(){
  const cursors={select:'default',text:'text',draw:'crosshair',eraser:'cell',
    shape:'crosshair',line:'crosshair',highlight:'text',image:'copy',whiteout:'crosshair'};
  canvasArea.style.cursor=cursors[currentTool]||'default';
}

// ─── Tool panel ──────────────────────────────────────────────────────────────
function renderToolPanel(){
  const c=document.getElementById('toolOptsContent');
  const ts=toolSettings;

  const colorSwatches=(key,val)=>{
    const colors=['#dc2626','#1d4ed8','#15803d','#1f2937','#7c3aed','#d97706','#ffffff','#ffd700'];
    return `<div class="color-row">
      ${colors.map(col=>`<div class="csw${col==val?' active':''} ${col==='#ffffff'?'white-sw':''}"
        data-key="${key}" data-color="${col}" style="background:${col}" title="${col}"></div>`).join('')}
      <input type="color" value="${val}" data-key="${key}-picker" style="margin-left:3px">
    </div>`;
  };

  let html='';
  if(currentTool==='select'){
    html=`<p style="font-size:.75rem;color:#9ca3af;text-align:center;padding:.5rem">Click an annotation to select &amp; move it.<br>Use the delete button to remove.</p>`;
  }
  else if(currentTool==='text'){
    html=`
      <div class="rp-row"><label class="ctrl-label">Color</label>${colorSwatches('textColor',ts.textColor)}</div>
      <div class="rp-row"><label class="ctrl-label">Font</label>
        <select class="rp-select" data-key="textFont">
          ${['Arial','Georgia','Courier New','Impact','Verdana','Times New Roman'].map(f=>`<option${ts.textFont===f?' selected':''}>${f}</option>`).join('')}
        </select></div>
      <div class="rp-row"><label class="ctrl-label">Size</label>
        <div class="range-row"><input type="range" min="8" max="72" value="${ts.textSize}" data-key="textSize">
        <span class="val-display" id="textSizeVal">${ts.textSize}px</span></div></div>`;
  }
  else if(currentTool==='draw'){
    html=`
      <div class="rp-row"><label class="ctrl-label">Color</label>${colorSwatches('penColor',ts.penColor)}</div>
      <div class="rp-row"><label class="ctrl-label">Size</label>
        <div class="range-row"><input type="range" min="1" max="30" value="${ts.penSize}" data-key="penSize">
        <span class="val-display" id="penSizeVal">${ts.penSize}px</span></div></div>`;
  }
  else if(currentTool==='eraser'){
    html=`<div class="rp-row"><label class="ctrl-label">Size</label>
      <div class="range-row"><input type="range" min="5" max="80" value="${ts.eraserSize}" data-key="eraserSize">
      <span class="val-display" id="eraserSizeVal">${ts.eraserSize}px</span></div></div>`;
  }
  else if(currentTool==='highlight'){
    html=`
      <div class="rp-row"><label class="ctrl-label">Color</label>${colorSwatches('highlightColor',ts.highlightColor)}</div>
      <div class="rp-row"><label class="ctrl-label">Opacity</label>
        <div class="range-row"><input type="range" min="10" max="80" value="${ts.highlightOpacity*100}" data-key="hlOpacity">
        <span class="val-display" id="hlOpacVal">${Math.round(ts.highlightOpacity*100)}%</span></div></div>`;
  }
  else if(currentTool==='shape'){
    html=`
      <div class="rp-row"><label class="ctrl-label">Shape</label>
        <div class="shape-row">
          ${[['rect','Rectangle',`<i class="fas fa-square-full"></i>`],
             ['roundrect','Rounded Rect',`<i class="fas fa-square"></i>`],
             ['circle','Circle',`<i class="fas fa-circle"></i>`],
             ['triangle','Triangle',`<i class="fas fa-play"></i>`]].map(([t,n,ic])=>
            `<div class="shape-chip${ts.shapeType===t?' active':''}" data-shapetype="${t}">${ic} ${n}</div>`).join('')}
        </div></div>
      <div class="rp-row"><label class="ctrl-label">Color</label>${colorSwatches('shapeColor',ts.shapeColor)}</div>
      <div class="rp-row"><label class="ctrl-label">Fill</label>
        <label style="display:flex;align-items:center;gap:6px;font-size:.78rem;cursor:pointer">
          <input type="checkbox" id="shapeFill" ${ts.shapeFill?'checked':''}> Filled shape
        </label></div>
      <div class="rp-row"><label class="ctrl-label">Border</label>
        <div class="range-row"><input type="range" min="1" max="12" value="${ts.shapeSize}" data-key="shapeSize">
        <span class="val-display" id="shapeSizeVal">${ts.shapeSize}px</span></div></div>`;
  }
  else if(currentTool==='line'){
    html=`
      <div class="rp-row"><label class="ctrl-label">Type</label>
        <div class="shape-row">
          <div class="shape-chip${ts.lineType==='line'?' active':''}" data-linetype="line"><i class="fas fa-minus"></i> Line</div>
          <div class="shape-chip${ts.lineType==='arrow'?' active':''}" data-linetype="arrow"><i class="fas fa-arrow-right"></i> Arrow</div>
        </div></div>
      <div class="rp-row"><label class="ctrl-label">Color</label>${colorSwatches('lineColor',ts.lineColor)}</div>
      <div class="rp-row"><label class="ctrl-label">Width</label>
        <div class="range-row"><input type="range" min="1" max="12" value="${ts.lineSize}" data-key="lineSize">
        <span class="val-display" id="lineSizeVal">${ts.lineSize}px</span></div></div>`;
  }
  else if(currentTool==='image'){
    html=`<p style="font-size:.75rem;color:#6b7280;margin-bottom:.5rem">Click the canvas to place an image, or use the button below.</p>
      <button class="rp-btn" id="pickImgBtn"><i class="fas fa-folder-open"></i> Browse Image</button>`;
  }
  else if(currentTool==='whiteout'){
    html=`<p style="font-size:.75rem;color:#6b7280">Drag to draw a white rectangle — covers content underneath.</p>`;
  }

  c.innerHTML=html;

  // Wire panel controls
  c.querySelectorAll('.csw').forEach(sw=>{
    sw.addEventListener('click',()=>{
      toolSettings[sw.dataset.key]=sw.dataset.color;
      renderToolPanel();
    });
  });
  c.querySelectorAll('input[type=color]').forEach(el=>{
    el.addEventListener('input',()=>{
      const key=el.dataset.key.replace('-picker','');
      toolSettings[key]=el.value;
      renderToolPanel();
    });
  });
  c.querySelectorAll('input[type=range]').forEach(el=>{
    el.addEventListener('input',()=>{
      const k=el.dataset.key, v=parseInt(el.value);
      if(k==='textSize'){toolSettings.textSize=v;const d=document.getElementById('textSizeVal');if(d)d.textContent=v+'px';}
      if(k==='penSize'){toolSettings.penSize=v;const d=document.getElementById('penSizeVal');if(d)d.textContent=v+'px';}
      if(k==='eraserSize'){toolSettings.eraserSize=v;const d=document.getElementById('eraserSizeVal');if(d)d.textContent=v+'px';}
      if(k==='shapeSize'){toolSettings.shapeSize=v;const d=document.getElementById('shapeSizeVal');if(d)d.textContent=v+'px';}
      if(k==='lineSize'){toolSettings.lineSize=v;const d=document.getElementById('lineSizeVal');if(d)d.textContent=v+'px';}
      if(k==='hlOpacity'){toolSettings.highlightOpacity=v/100;const d=document.getElementById('hlOpacVal');if(d)d.textContent=v+'%';}
    });
  });
  const sf=document.getElementById('shapeFill');
  if(sf) sf.addEventListener('change',()=>{toolSettings.shapeFill=sf.checked;});
  const pb=document.getElementById('pickImgBtn');
  if(pb) pb.addEventListener('click',()=>document.getElementById('imgInput').click());
  c.querySelectorAll('.shape-chip[data-shapetype]').forEach(el=>{
    el.addEventListener('click',()=>{toolSettings.shapeType=el.dataset.shapetype;renderToolPanel();});
  });
  c.querySelectorAll('.shape-chip[data-linetype]').forEach(el=>{
    el.addEventListener('click',()=>{toolSettings.lineType=el.dataset.linetype;renderToolPanel();});
  });
  const tf=c.querySelector('select[data-key=textFont]');
  if(tf) tf.addEventListener('change',()=>{toolSettings.textFont=tf.value;});
}

// ─── Wire page events ─────────────────────────────────────────────────────────
function wirePageEvents(pgNum, drawCanvas, overlayDiv, container){
  // All interaction is on the container level so text & shapes work too
  container.addEventListener('mousedown', e=>onPageMouseDown(e,pgNum));
  container.addEventListener('mousemove', e=>onPageMouseMove(e,pgNum));
  container.addEventListener('mouseup',   e=>onPageMouseUp(e,pgNum));
  container.addEventListener('mouseleave',e=>onPageMouseUp(e,pgNum));
  // Touch
  container.addEventListener('touchstart',e=>{e.preventDefault();const t=e.touches[0];onPageMouseDown({clientX:t.clientX,clientY:t.clientY,target:e.target},pgNum);},{passive:false});
  container.addEventListener('touchmove', e=>{e.preventDefault();const t=e.touches[0];onPageMouseMove({clientX:t.clientX,clientY:t.clientY},pgNum);},{passive:false});
  container.addEventListener('touchend',  e=>{e.preventDefault();onPageMouseUp({},pgNum);},{passive:false});
}

function getPagePos(e, pgNum){
  const c=pages[pgNum].pdfCanvas;
  const rect=c.getBoundingClientRect();
  return {x:(e.clientX-rect.left)*(c.width/rect.width), y:(e.clientY-rect.top)*(c.height/rect.height)};
}

function onPageMouseDown(e,pgNum){
  if(!pages[pgNum]) return;
  if(e.target.closest('.annotation')) return; // handled by annotation
  const pos=getPagePos(e,pgNum);

  if(currentTool==='text'){
    addTextAnnotation(pgNum,pos.x,pos.y);
    return;
  }
  if(currentTool==='draw'){
    isDrawing=true;
    drawPath=[pos];
    const dc=pages[pgNum].drawCanvas; dc.classList.add('active');
    return;
  }
  if(currentTool==='eraser'){
    isDrawing=true;
    eraseAt(pgNum,pos.x,pos.y);
    return;
  }
  if(currentTool==='shape'||currentTool==='line'||currentTool==='whiteout'){
    shapeDrawing=true; shapeStart=pos;
    return;
  }
  if(currentTool==='highlight'){
    highlightDrawing=true; hlStart=pos;
    return;
  }
  if(currentTool==='image'){
    pendingImagePage=pgNum; pendingImagePos=pos;
    document.getElementById('imgInput').click();
    return;
  }
  if(currentTool==='select'){
    selectedAnnotation=null;
    rebuildOverlay(pgNum);
  }
}

function onPageMouseMove(e,pgNum){
  if(!pages[pgNum]) return;
  const pos=getPagePos(e,pgNum);

  if(currentTool==='draw'&&isDrawing){
    drawPath.push(pos);
    const dc=pages[pgNum].drawCtx;
    const last=drawPath[drawPath.length-2];
    dc.strokeStyle=toolSettings.penColor;
    dc.lineWidth=toolSettings.penSize;
    dc.lineCap='round'; dc.lineJoin='round';
    dc.beginPath(); dc.moveTo(last.x,last.y); dc.lineTo(pos.x,pos.y); dc.stroke();
    return;
  }
  if(currentTool==='eraser'&&isDrawing){
    eraseAt(pgNum,pos.x,pos.y);
    return;
  }
  if((currentTool==='shape'||currentTool==='line'||currentTool==='whiteout')&&shapeDrawing){
    drawShapePreview(pgNum,shapeStart,pos);
    return;
  }
  if(currentTool==='highlight'&&highlightDrawing){
    drawHlPreview(pgNum,hlStart,pos);
  }
}

function onPageMouseUp(e,pgNum){
  if(!pages[pgNum]&&pgNum) return;
  if(!pgNum) pgNum=findActivePg();

  if(currentTool==='draw'&&isDrawing){
    isDrawing=false;
    if(drawPath.length>1){
      snapshot();
      const ann={id:uid(),type:'drawing',pg:pgNum,
        path:drawPath.map(p=>({...p})),
        color:toolSettings.penColor,size:toolSettings.penSize};
      addAnnotation(pgNum,ann);
      redrawCanvas(pgNum);
    }
    drawPath=[];
    pages[pgNum]?.drawCanvas.classList.remove('active');
    return;
  }
  if(currentTool==='eraser'&&isDrawing){
    isDrawing=false; return;
  }
  if((currentTool==='shape'||currentTool==='line'||currentTool==='whiteout')&&shapeDrawing){
    shapeDrawing=false;
    if(e.clientX!==undefined){
      const pos=getPagePos(e,pgNum);
      const dx=pos.x-shapeStart.x, dy=pos.y-shapeStart.y;
      if(Math.abs(dx)<4&&Math.abs(dy)<4) return;
      snapshot();
      const x=Math.min(shapeStart.x,pos.x), y=Math.min(shapeStart.y,pos.y);
      const w=Math.abs(dx), h=Math.abs(dy);
      let type, extra={};
      if(currentTool==='whiteout') type='whiteout';
      else if(currentTool==='line') type='line', extra={x1:shapeStart.x,y1:shapeStart.y,x2:pos.x,y2:pos.y,lineType:toolSettings.lineType,color:toolSettings.lineColor,size:toolSettings.lineSize};
      else type='shape', extra={shapeType:toolSettings.shapeType,color:toolSettings.shapeColor,fill:toolSettings.shapeFill,size:toolSettings.shapeSize};
      const ann={id:uid(),type,pg:pgNum,x,y,w,h,...extra};
      addAnnotation(pgNum,ann);
      redrawCanvas(pgNum);
      rebuildOverlay(pgNum);
    }
    return;
  }
  if(currentTool==='highlight'&&highlightDrawing){
    highlightDrawing=false;
    if(e.clientX!==undefined){
      const pos=getPagePos(e,pgNum);
      const dx=pos.x-hlStart.x, dy=pos.y-hlStart.y;
      if(Math.abs(dx)<4&&Math.abs(dy)<4) return;
      snapshot();
      const x=Math.min(hlStart.x,pos.x), y=Math.min(hlStart.y,pos.y);
      const w=Math.abs(dx), h=Math.abs(dy);
      const ann={id:uid(),type:'highlight',pg:pgNum,x,y,w,h,
        color:toolSettings.highlightColor,opacity:toolSettings.highlightOpacity};
      addAnnotation(pgNum,ann);
      rebuildOverlay(pgNum);
    }
  }
}

function findActivePg(){
  // Return currently visible page
  return currentPage||1;
}

// ─── Eraser ───────────────────────────────────────────────────────────────────
function eraseAt(pgNum,x,y){
  const dc=pages[pgNum].drawCtx;
  const s=toolSettings.eraserSize;
  dc.clearRect(x-s/2,y-s/2,s,s);
  // Also erase drawing annotations near this point
  const anns=annotations[pgNum]||[];
  const before=anns.length;
  const filtered=anns.filter(a=>{
    if(a.type==='drawing'){
      return !a.path.some(p=>Math.hypot(p.x-x,p.y-y)<s*0.7);
    }
    return true;
  });
  if(filtered.length!==before){
    annotations[pgNum]=filtered;
    redrawCanvas(pgNum);
  }
}

// ─── Drawing helpers ──────────────────────────────────────────────────────────
let shapePreviewCanvas=null;
function drawShapePreview(pgNum,start,pos){
  // Draw preview directly on drawCanvas
  const pg=pages[pgNum]; if(!pg) return;
  redrawCanvas(pgNum); // clear previous preview
  const ctx=pg.drawCtx;
  const x=Math.min(start.x,pos.x), y=Math.min(start.y,pos.y);
  const w=Math.abs(pos.x-start.x), h=Math.abs(pos.y-start.y);
  ctx.save();
  ctx.setLineDash([5,3]);
  if(currentTool==='whiteout'){
    ctx.fillStyle='white'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='#aaa'; ctx.lineWidth=1; ctx.strokeRect(x,y,w,h);
  } else if(currentTool==='line'){
    ctx.strokeStyle=toolSettings.lineColor; ctx.lineWidth=toolSettings.lineSize;
    ctx.beginPath(); ctx.moveTo(start.x,start.y); ctx.lineTo(pos.x,pos.y); ctx.stroke();
  } else {
    drawShapeOnCtx(ctx,{x,y,w,h,shapeType:toolSettings.shapeType,
      color:toolSettings.shapeColor,fill:toolSettings.shapeFill,size:toolSettings.shapeSize});
  }
  ctx.restore();
}

function drawHlPreview(pgNum,start,pos){
  const pg=pages[pgNum]; if(!pg) return;
  redrawCanvas(pgNum);
  const ctx=pg.drawCtx;
  const x=Math.min(start.x,pos.x), y=Math.min(start.y,pos.y);
  const w=Math.abs(pos.x-start.x), h=Math.abs(pos.y-start.y);
  ctx.save();
  ctx.globalAlpha=toolSettings.highlightOpacity;
  ctx.fillStyle=toolSettings.highlightColor;
  ctx.fillRect(x,y,w,h);
  ctx.restore();
}

function drawShapeOnCtx(ctx,ann){
  ctx.save();
  ctx.strokeStyle=ann.color; ctx.lineWidth=ann.size;
  ctx.setLineDash([]);
  if(ann.fill){ctx.fillStyle=hexToRgba(ann.color,0.25);}
  ctx.beginPath();
  if(ann.shapeType==='rect'||ann.shapeType==='whiteout'){
    ctx.rect(ann.x,ann.y,ann.w,ann.h);
  } else if(ann.shapeType==='roundrect'){
    const r=Math.min(10,ann.w/4,ann.h/4);
    ctx.moveTo(ann.x+r,ann.y);
    ctx.arcTo(ann.x+ann.w,ann.y,ann.x+ann.w,ann.y+ann.h,r);
    ctx.arcTo(ann.x+ann.w,ann.y+ann.h,ann.x,ann.y+ann.h,r);
    ctx.arcTo(ann.x,ann.y+ann.h,ann.x,ann.y,r);
    ctx.arcTo(ann.x,ann.y,ann.x+ann.w,ann.y,r);
    ctx.closePath();
  } else if(ann.shapeType==='circle'){
    ctx.ellipse(ann.x+ann.w/2,ann.y+ann.h/2,ann.w/2,ann.h/2,0,0,Math.PI*2);
  } else if(ann.shapeType==='triangle'){
    ctx.moveTo(ann.x+ann.w/2,ann.y);
    ctx.lineTo(ann.x+ann.w,ann.y+ann.h);
    ctx.lineTo(ann.x,ann.y+ann.h);
    ctx.closePath();
  }
  if(ann.fill) ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ─── Redraw canvas from annotations ──────────────────────────────────────────
function redrawCanvas(pgNum){
  const pg=pages[pgNum]; if(!pg) return;
  const ctx=pg.drawCtx;
  ctx.clearRect(0,0,pg.drawCanvas.width,pg.drawCanvas.height);
  (annotations[pgNum]||[]).forEach(ann=>{
    if(ann.type==='drawing'){
      if(ann.path.length<2) return;
      ctx.save();
      ctx.strokeStyle=ann.color; ctx.lineWidth=ann.size;
      ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.beginPath(); ctx.moveTo(ann.path[0].x,ann.path[0].y);
      ann.path.forEach(p=>ctx.lineTo(p.x,p.y));
      ctx.stroke(); ctx.restore();
    }
    if(ann.type==='shape'){
      drawShapeOnCtx(ctx,ann);
    }
    if(ann.type==='line'){
      ctx.save();
      ctx.strokeStyle=ann.color; ctx.lineWidth=ann.size;
      ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(ann.x1,ann.y1); ctx.lineTo(ann.x2,ann.y2); ctx.stroke();
      if(ann.lineType==='arrow'){
        const angle=Math.atan2(ann.y2-ann.y1,ann.x2-ann.x1);
        const al=14;
        ctx.beginPath();
        ctx.moveTo(ann.x2,ann.y2);
        ctx.lineTo(ann.x2-al*Math.cos(angle-Math.PI/7),ann.y2-al*Math.sin(angle-Math.PI/7));
        ctx.moveTo(ann.x2,ann.y2);
        ctx.lineTo(ann.x2-al*Math.cos(angle+Math.PI/7),ann.y2-al*Math.sin(angle+Math.PI/7));
        ctx.stroke();
      }
      ctx.restore();
    }
    if(ann.type==='whiteout'){
      ctx.save(); ctx.fillStyle='white'; ctx.fillRect(ann.x,ann.y,ann.w,ann.h); ctx.restore();
    }
  });
}

function redrawAllCanvases(){
  for(const pg in pages) redrawCanvas(parseInt(pg));
}

// ─── Overlay (text, highlight, image) ────────────────────────────────────────
function rebuildOverlay(pgNum){
  const pg=pages[pgNum]; if(!pg) return;
  pg.overlayDiv.innerHTML='';
  pg.overlayDiv.style.pointerEvents='none';
  (annotations[pgNum]||[]).forEach(ann=>{
    if(ann.type==='text') renderTextAnn(pgNum,ann);
    if(ann.type==='highlight') renderHighlightAnn(pgNum,ann);
    if(ann.type==='image') renderImageAnn(pgNum,ann);
  });
}

function rebuildAllOverlays(){
  for(const pg in pages) rebuildOverlay(parseInt(pg));
}

// ── Text annotation ───────────────────────────────────────────────────────────
function addTextAnnotation(pgNum,x,y){
  snapshot();
  const ann={id:uid(),type:'text',pg:pgNum,x,y,
    text:'',color:toolSettings.textColor,
    size:toolSettings.textSize,font:toolSettings.textFont,w:200,h:40};
  addAnnotation(pgNum,ann);
  // auto-focus
  setTimeout(()=>{
    const el=document.querySelector(`[data-annid="${ann.id}"]`);
    if(el){el.focus();const s=window.getSelection();const r=document.createRange();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r);}
  },50);
}

function renderTextAnn(pgNum,ann){
  const pg=pages[pgNum]; if(!pg) return;
  const el=document.createElement('div');
  el.className='annotation text-ann'+(selectedAnnotation?.id===ann.id?' selected':'');
  el.dataset.annid=ann.id;
  el.contentEditable='true';
  el.spellcheck=false;
  el.textContent=ann.text;
  el.style.cssText=`left:${ann.x}px;top:${ann.y}px;width:${ann.w}px;min-height:${ann.h}px;
    color:${ann.color};font-size:${ann.size}px;font-family:${ann.font};
    background:transparent;border:1px dashed rgba(220,38,38,.35);padding:2px;
    pointer-events:all;cursor:move;outline:none;white-space:pre-wrap;word-break:break-word;
    line-height:1.4;z-index:5`;

  // Delete button
  const del=document.createElement('div');
  del.style.cssText='position:absolute;top:-10px;right:-10px;width:20px;height:20px;background:#dc2626;border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:.55rem;color:white;z-index:10;display:none';
  del.innerHTML='<i class="fas fa-times"></i>';
  del.addEventListener('click',e=>{e.stopPropagation();snapshot();removeAnnotation(pgNum,ann.id);});
  el.appendChild(del);
  el.addEventListener('mouseenter',()=>del.style.display='flex');
  el.addEventListener('mouseleave',()=>del.style.display='none');

  // Input handler
  el.addEventListener('input',()=>{ann.text=el.innerText||el.textContent;});
  el.addEventListener('blur',()=>{ann.text=el.innerText||el.textContent;ann.h=el.offsetHeight;});

  // Click to select
  el.addEventListener('mousedown',e=>{
    if(currentTool!=='select') return;
    e.stopPropagation();
    selectedAnnotation={pg:pgNum,id:ann.id};
    rebuildOverlay(pgNum);
    startDragAnnotation(e,pgNum,ann,el);
  });

  pg.overlayDiv.style.pointerEvents='all';
  pg.overlayDiv.appendChild(el);
}

// ── Highlight annotation ──────────────────────────────────────────────────────
function renderHighlightAnn(pgNum,ann){
  const pg=pages[pgNum]; if(!pg) return;
  const el=document.createElement('div');
  el.className='annotation highlight-ann';
  el.dataset.annid=ann.id;
  el.style.cssText=`left:${ann.x}px;top:${ann.y}px;width:${ann.w}px;height:${ann.h}px;
    background:${hexToRgba(ann.color,ann.opacity)};pointer-events:all;z-index:3;
    ${selectedAnnotation?.id===ann.id?'outline:2px dashed #dc2626;':''}}`;
  el.addEventListener('mousedown',e=>{
    if(currentTool!=='select') return;
    e.stopPropagation();
    selectedAnnotation={pg:pgNum,id:ann.id};
    rebuildOverlay(pgNum);
    startDragAnnotation(e,pgNum,ann,el);
  });
  el.addEventListener('dblclick',e=>{e.stopPropagation();snapshot();removeAnnotation(pgNum,ann.id);});
  el.title='Double-click to remove';
  pg.overlayDiv.style.pointerEvents='all';
  pg.overlayDiv.appendChild(el);
}

// ── Image annotation ──────────────────────────────────────────────────────────
let pendingImagePage=null, pendingImagePos=null;
document.getElementById('imgInput').addEventListener('change',async e=>{
  const file=e.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    const pgNum=pendingImagePage||currentPage;
    const pos=pendingImagePos||{x:50,y:50};
    snapshot();
    const ann={id:uid(),type:'image',pg:pgNum,x:pos.x,y:pos.y,w:200,h:150,src:ev.target.result};
    addAnnotation(pgNum,ann);
    rebuildOverlay(pgNum);
    toast('Image added — drag to reposition, resize from corner');
  };
  reader.readAsDataURL(file);
  e.target.value='';
  pendingImagePage=null; pendingImagePos=null;
});

function renderImageAnn(pgNum,ann){
  const pg=pages[pgNum]; if(!pg) return;
  const el=document.createElement('div');
  el.className='annotation image-ann'+(selectedAnnotation?.id===ann.id?' selected':'');
  el.dataset.annid=ann.id;
  el.style.cssText=`left:${ann.x}px;top:${ann.y}px;width:${ann.w}px;height:${ann.h}px;pointer-events:all;z-index:4`;
  const img=document.createElement('img');
  img.src=ann.src; img.style.cssText='width:100%;height:100%;display:block;object-fit:contain;pointer-events:none';
  el.appendChild(img);

  // Delete
  const del=document.createElement('div');
  del.style.cssText='position:absolute;top:-10px;right:-10px;width:20px;height:20px;background:#dc2626;border:2px solid white;border-radius:50%;display:none;align-items:center;justify-content:center;cursor:pointer;font-size:.55rem;color:white;z-index:10';
  del.innerHTML='<i class="fas fa-times"></i>';
  del.addEventListener('click',e=>{e.stopPropagation();snapshot();removeAnnotation(pgNum,ann.id);});
  el.appendChild(del);
  el.addEventListener('mouseenter',()=>del.style.display='flex');
  el.addEventListener('mouseleave',()=>del.style.display='none');

  // Resize handle
  const rh=document.createElement('div');
  rh.className='shape-resize-handle';
  rh.addEventListener('mousedown',e=>{
    e.stopPropagation();e.preventDefault();
    resizeState={pgNum,ann,el,startX:e.clientX,startY:e.clientY,origW:ann.w,origH:ann.h};
  });
  el.appendChild(rh);

  el.addEventListener('mousedown',e=>{
    if(e.target===rh) return;
    if(currentTool!=='select') return;
    e.stopPropagation();
    selectedAnnotation={pg:pgNum,id:ann.id};
    rebuildOverlay(pgNum);
    startDragAnnotation(e,pgNum,ann,el);
  });

  pg.overlayDiv.style.pointerEvents='all';
  pg.overlayDiv.appendChild(el);
}

// ─── Drag annotations ────────────────────────────────────────────────────────
function startDragAnnotation(e,pgNum,ann,el){
  const pg=pages[pgNum]; if(!pg) return;
  const rect=pg.pdfCanvas.getBoundingClientRect();
  const scaleX=pg.pdfCanvas.width/rect.width;
  const scaleY=pg.pdfCanvas.height/rect.height;
  const startX=(e.clientX-rect.left)*scaleX, startY=(e.clientY-rect.top)*scaleY;
  const origX=ann.x, origY=ann.y;
  const isLineAnn=ann.type==='line';
  const origX1=ann.x1,origY1=ann.y1,origX2=ann.x2,origY2=ann.y2;

  function onMove(ev){
    const cx=(ev.clientX-rect.left)*scaleX, cy=(ev.clientY-rect.top)*scaleY;
    const dx=cx-startX, dy=cy-startY;
    if(isLineAnn){ann.x1=origX1+dx;ann.y1=origY1+dy;ann.x2=origX2+dx;ann.y2=origY2+dy;
      ann.x=Math.min(ann.x1,ann.x2);ann.y=Math.min(ann.y1,ann.y2);
      redrawCanvas(pgNum);
    } else {
      ann.x=origX+dx; ann.y=origY+dy;
      el.style.left=ann.x+'px'; el.style.top=ann.y+'px';
    }
  }
  function onUp(){
    window.removeEventListener('mousemove',onMove);
    window.removeEventListener('mouseup',onUp);
    if(isLineAnn) rebuildOverlay(pgNum);
  }
  window.addEventListener('mousemove',onMove);
  window.addEventListener('mouseup',onUp);
}

// Global resize handler
window.addEventListener('mousemove',e=>{
  if(!resizeState) return;
  const {pgNum,ann,el}=resizeState;
  const pg=pages[pgNum]; if(!pg) return;
  const rect=pg.pdfCanvas.getBoundingClientRect();
  const scaleX=pg.pdfCanvas.width/rect.width;
  const scaleY=pg.pdfCanvas.height/rect.height;
  const dx=(e.clientX-resizeState.startX)*scaleX;
  const dy=(e.clientY-resizeState.startY)*scaleY;
  ann.w=Math.max(30,resizeState.origW+dx);
  ann.h=Math.max(20,resizeState.origH+dy);
  el.style.width=ann.w+'px'; el.style.height=ann.h+'px';
});
window.addEventListener('mouseup',()=>{resizeState=null;});

// ─── Annotation management ────────────────────────────────────────────────────
function addAnnotation(pgNum,ann){
  if(!annotations[pgNum]) annotations[pgNum]=[];
  annotations[pgNum].push(ann);
  rebuildOverlay(pgNum);
}
function removeAnnotation(pgNum,id){
  if(!annotations[pgNum]) return;
  annotations[pgNum]=annotations[pgNum].filter(a=>a.id!==id);
  if(selectedAnnotation?.id===id) selectedAnnotation=null;
  redrawCanvas(pgNum);
  rebuildOverlay(pgNum);
  updateStats();
}

function updateStats(){
  const total=Object.values(annotations).reduce((s,a)=>s+a.length,0);
  document.getElementById('headerFileName').textContent=
    currentFile?.name+` — ${total} annotation${total!==1?'s':''}`;
}

// ─── Load PDF ─────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('headerFileName').textContent=file.name+' — Loading…';
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  totalPages=pdfDoc.numPages;
  annotations={};
  undoStack=[]; redoStack=[];
  currentPage=1;
  document.getElementById('totPg').textContent=totalPages;
  document.getElementById('curPg').textContent=1;
  document.getElementById('prevBtn').disabled=true;
  document.getElementById('nextBtn').disabled=totalPages<=1;

  uploadWrap.classList.add('hidden');
  editorWrap.classList.remove('hidden');

  canvasArea.innerHTML='';
  for(const k in pages) delete pages[k];
  zoom=1.0; document.getElementById('zoomVal').textContent='100%';

  for(let pg=1;pg<=totalPages;pg++) await setupPage(pg);

  updateStats();
  renderToolPanel();
  scrollToPage(1);
  toast(`Loaded ${totalPages} page${totalPages>1?'s':''} — pick a tool and start editing`);
}

// ─── Page navigation ──────────────────────────────────────────────────────────
function scrollToPage(pg){
  const pg_data=pages[pg]; if(!pg_data) return;
  pg_data.container.scrollIntoView({behavior:'smooth',block:'start'});
}

// Intersection Observer to update current page indicator
const pgObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      const pg=parseInt(e.target.dataset.pg);
      if(pg){
        currentPage=pg;
        document.getElementById('curPg').textContent=pg;
        document.getElementById('prevBtn').disabled=pg<=1;
        document.getElementById('nextBtn').disabled=pg>=totalPages;
      }
    }
  });
},{threshold:0.3,root:canvasArea});

const originalSetupPage=setupPage;
// After setup, observe
(async()=>{})(); // no-op

document.getElementById('prevBtn').addEventListener('click',()=>{
  if(currentPage>1){currentPage--;scrollToPage(currentPage);}
});
document.getElementById('nextBtn').addEventListener('click',()=>{
  if(currentPage<totalPages){currentPage++;scrollToPage(currentPage);}
});

// ─── Zoom ─────────────────────────────────────────────────────────────────────
async function applyZoom(newZoom){
  zoom=Math.max(0.25,Math.min(3,newZoom));
  document.getElementById('zoomVal').textContent=Math.round(zoom*100)+'%';
  canvasArea.innerHTML='';
  for(const k in pages) delete pages[k];
  for(let pg=1;pg<=totalPages;pg++) await setupPage(pg);
  // Re-register observer
  canvasArea.querySelectorAll('.page-container').forEach(c=>pgObserver.observe(c));
  redrawAllCanvases();
  rebuildAllOverlays();
  scrollToPage(currentPage);
}

document.getElementById('zoomInBtn').addEventListener('click',()=>applyZoom(zoom+0.25));
document.getElementById('zoomOutBtn').addEventListener('click',()=>applyZoom(zoom-0.25));
document.getElementById('zoomFitBtn').addEventListener('click',async()=>{
  const w=canvasArea.clientWidth-40;
  const pg=await pdfDoc.getPage(1);
  const vp=pg.getViewport({scale:1});
  const fitZoom=w/(vp.width*BASE_SCALE);
  await applyZoom(fitZoom);
});

// ─── Tool selection ───────────────────────────────────────────────────────────
document.querySelector('.left-toolbar').addEventListener('click',e=>{
  const btn=e.target.closest('.tool-btn[data-tool]');
  if(!btn) return;
  const tool=btn.dataset.tool;
  if(tool==='image'){document.getElementById('imgInput').click();return;}
  currentTool=tool;
  document.querySelectorAll('.tool-btn').forEach(b=>b.classList.toggle('active',b.dataset.tool===tool));
  updateCursor();
  renderToolPanel();
  // Enable draw canvas pointer events
  Object.values(pages).forEach(pg=>{
    pg.drawCanvas.classList.toggle('active',tool==='draw'||tool==='eraser');
  });
});

// ─── Undo/Redo ────────────────────────────────────────────────────────────────
document.getElementById('undoBtn').addEventListener('click',undo);
document.getElementById('redoBtn').addEventListener('click',redo);
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!e.shiftKey){e.preventDefault();undo();}
  if((e.ctrlKey||e.metaKey)&&(e.key==='y'||(e.key==='z'&&e.shiftKey))){e.preventDefault();redo();}
  if(e.key==='Delete'&&selectedAnnotation){
    snapshot();removeAnnotation(selectedAnnotation.pg,selectedAnnotation.id);
    selectedAnnotation=null;
  }
});

// ─── Clear ────────────────────────────────────────────────────────────────────
document.getElementById('clearPageBtn').addEventListener('click',()=>{
  snapshot(); annotations[currentPage]=[]; redrawCanvas(currentPage); rebuildOverlay(currentPage);
  toast('Cleared annotations on this page');
});
document.getElementById('clearAllBtn').addEventListener('click',()=>{
  if(!confirm('Remove all annotations from all pages?')) return;
  snapshot(); annotations={};
  redrawAllCanvases(); rebuildAllOverlays();
  toast('All annotations cleared');
});

// ─── Export PDF ───────────────────────────────────────────────────────────────
async function doExport(){
  const expBtn=document.getElementById('exportBtn');
  const expBtn2=document.getElementById('exportBtn2');
  const progArea=document.getElementById('exportProgress');
  const progFill=document.getElementById('expProgFill');
  const progPct=document.getElementById('expProgPct');
  const progMsgEl=document.getElementById('expProgMsg');

  expBtn.disabled=true; expBtn2.disabled=true;
  progArea.classList.remove('hidden');

  const scale=parseFloat(document.getElementById('exportScale').value)||2;
  const quality=parseFloat(document.getElementById('exportQuality').value)||0.88;
  const {jsPDF}=window.jspdf;
  let pdf=null;

  function setP(pct,msg){
    progFill.style.width=pct+'%';
    progPct.textContent=Math.round(pct)+'%';
    progMsgEl.textContent=msg;
  }

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;

    for(let pg=1;pg<=totalPages;pg++){
      setP((pg/totalPages)*88,`Rendering page ${pg} of ${totalPages}…`);
      await new Promise(r=>setTimeout(r,0));

      const page=await hiDoc.getPage(pg);
      const vp=page.getViewport({scale});
      const c=document.createElement('canvas');
      c.width=vp.width; c.height=vp.height;
      const ctx=c.getContext('2d');
      ctx.fillStyle='white'; ctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      // Draw annotations onto export canvas
      // Scale factor: export scale vs preview scale
      const prevPg=pages[pg];
      const scaleRatio= prevPg ? (vp.width / prevPg.pdfCanvas.width) : (scale/BASE_SCALE);

      (annotations[pg]||[]).forEach(ann=>{
        const sr=scaleRatio;
        if(ann.type==='drawing'){
          if(ann.path.length<2) return;
          ctx.save();
          ctx.strokeStyle=ann.color; ctx.lineWidth=ann.size*sr;
          ctx.lineCap='round'; ctx.lineJoin='round';
          ctx.beginPath(); ctx.moveTo(ann.path[0].x*sr,ann.path[0].y*sr);
          ann.path.forEach(p=>ctx.lineTo(p.x*sr,p.y*sr));
          ctx.stroke(); ctx.restore();
        }
        if(ann.type==='shape'){
          drawShapeOnCtx(ctx,{...ann,x:ann.x*sr,y:ann.y*sr,w:ann.w*sr,h:ann.h*sr,size:ann.size*sr});
        }
        if(ann.type==='line'){
          ctx.save();
          ctx.strokeStyle=ann.color; ctx.lineWidth=ann.size*sr; ctx.lineCap='round';
          ctx.beginPath(); ctx.moveTo(ann.x1*sr,ann.y1*sr); ctx.lineTo(ann.x2*sr,ann.y2*sr); ctx.stroke();
          if(ann.lineType==='arrow'){
            const angle=Math.atan2(ann.y2-ann.y1,ann.x2-ann.x1);
            const al=14*sr;
            ctx.beginPath();
            ctx.moveTo(ann.x2*sr,ann.y2*sr);
            ctx.lineTo(ann.x2*sr-al*Math.cos(angle-Math.PI/7),ann.y2*sr-al*Math.sin(angle-Math.PI/7));
            ctx.moveTo(ann.x2*sr,ann.y2*sr);
            ctx.lineTo(ann.x2*sr-al*Math.cos(angle+Math.PI/7),ann.y2*sr-al*Math.sin(angle+Math.PI/7));
            ctx.stroke();
          }
          ctx.restore();
        }
        if(ann.type==='whiteout'){
          ctx.save(); ctx.fillStyle='white'; ctx.fillRect(ann.x*sr,ann.y*sr,ann.w*sr,ann.h*sr); ctx.restore();
        }
        if(ann.type==='highlight'){
          ctx.save(); ctx.globalAlpha=ann.opacity;
          ctx.fillStyle=ann.color; ctx.fillRect(ann.x*sr,ann.y*sr,ann.w*sr,ann.h*sr);
          ctx.restore();
        }
        if(ann.type==='text' && ann.text.trim()){
          ctx.save();
          ctx.fillStyle=ann.color;
          ctx.font=`${ann.size*sr}px "${ann.font}"`;
          ctx.textBaseline='top';
          // Word-wrap
          const lines=ann.text.split('\n');
          const lineH=ann.size*sr*1.4;
          lines.forEach((line,li)=>{
            ctx.fillText(line,ann.x*sr,(ann.y*sr)+li*lineH);
          });
          ctx.restore();
        }
        if(ann.type==='image' && ann.src){
          const img=new Image();
          // synchronously draw if already loaded
          img.src=ann.src;
          if(img.complete) ctx.drawImage(img,ann.x*sr,ann.y*sr,ann.w*sr,ann.h*sr);
        }
      });

      // For images, we need async load — do a separate pass
      const imgAnns=(annotations[pg]||[]).filter(a=>a.type==='image');
      if(imgAnns.length){
        await Promise.all(imgAnns.map(ann=>new Promise(res=>{
          const img=new Image(); img.src=ann.src;
          img.onload=()=>{
            ctx.drawImage(img,ann.x*scaleRatio,ann.y*scaleRatio,ann.w*scaleRatio,ann.h*scaleRatio);
            res();
          };
          img.onerror=res;
          if(img.complete){ctx.drawImage(img,ann.x*scaleRatio,ann.y*scaleRatio,ann.w*scaleRatio,ann.h*scaleRatio);res();}
        })));
      }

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

    setP(96,'Writing PDF…');
    await new Promise(r=>setTimeout(r,30));
    const blob=new Blob([pdf.output('arraybuffer')],{type:'application/pdf'});
    const url=URL.createObjectURL(blob);
    const fname=currentFile.name.replace(/\.pdf$/i,'_edited.pdf');
    const a=document.createElement('a'); a.href=url; a.download=fname; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),4000);

    setP(100,'Done!');
    setTimeout(()=>progArea.classList.add('hidden'),1200);
    const kb=(blob.size/1024).toFixed(1);
    toast(`Exported — ${kb} KB`);

  }catch(err){
    console.error(err);
    toast('Export failed: '+err.message,true);
    progArea.classList.add('hidden');
  }finally{
    expBtn.disabled=false; expBtn2.disabled=false;
  }
}
document.getElementById('exportBtn').addEventListener('click',doExport);
document.getElementById('exportBtn2').addEventListener('click',doExport);

// ─── New File ─────────────────────────────────────────────────────────────────
document.getElementById('newFileBtn').addEventListener('click',()=>{
  if(Object.values(annotations).some(a=>a.length>0)){
    if(!confirm('Open a new file? Unsaved changes will be lost.')) return;
  }
  pdfDoc=null; currentFile=null; annotations={}; undoStack=[]; redoStack=[];
  canvasArea.innerHTML=''; for(const k in pages) delete pages[k];
  uploadWrap.classList.remove('hidden'); editorWrap.classList.add('hidden');
});

// ─── Drop Zone / File Input ───────────────────────────────────────────────────
dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{
  e.preventDefault(); dropZone.classList.remove('drag-over');
  const f=e.dataTransfer.files[0];
  if(f&&f.name.toLowerCase().endsWith('.pdf')) await loadPDF(f);
  else toast('Please select a PDF file',true);
});
document.getElementById('selectBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{
  if(e.target.files[0]) await loadPDF(e.target.files[0]);
  fileInput.value='';
});

// ─── Observer ────────────────────────────────────────────────────────────────
// Observe page containers after render
const origCanvasAreaObserver=new MutationObserver(()=>{
  canvasArea.querySelectorAll('.page-container:not([data-observed])').forEach(c=>{
    c.dataset.observed='1';
    pgObserver.observe(c);
  });
});
origCanvasAreaObserver.observe(canvasArea,{childList:true});

toast('PDF Editor ready — drop a PDF to begin editing');