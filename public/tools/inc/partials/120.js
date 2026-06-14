
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ─── State ────────────────────────────────────────────────────────────────────
let pdfDoc=null, currentFile=null, currentPage=1, totalPages=0;
let targetDpi=150;
let origPageSizes=[]; // [{wPt, hPt}] at scale=1 (points)

// PDF points → inches: 1 pt = 1/72 inch, so ppi for a page rendered at scale S
// rendered pixel width = wPt * S   →   DPI = S * 72
// So: renderScale = targetDpi / 72

const PT_PER_INCH = 72;

// ─── DOM ─────────────────────────────────────────────────────────────────────
const uploadWrapper=document.getElementById('uploadWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const pageCanvas=document.getElementById('pageCanvas');
const thumbStrip=document.getElementById('thumbStrip');
const exportBtn=document.getElementById('exportBtn');
const startOverBtn=document.getElementById('startOverBtn');
const progressArea=document.getElementById('progressArea');
const progFill=document.getElementById('progFill');
const progPct=document.getElementById('progPct');
const progMsg=document.getElementById('progMsg');

// ─── Utilities ────────────────────────────────────────────────────────────────
function toast(msg,err=false){
  const t=document.createElement('div');
  t.className='toast-message';
  t.innerHTML=`${err?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),4500);
}

function setProgress(pct,msg,stepIdx=-1){
  progFill.style.width=pct+'%';
  progPct.textContent=Math.round(pct)+'%';
  if(msg) progMsg.textContent=msg;
  if(stepIdx>=0){
    document.querySelectorAll('.pstep').forEach((s,i)=>{
      s.className='pstep'+(i<stepIdx?' done':i===stepIdx?' active':'');
    });
  }
}

function fmtSize(bytes){
  if(bytes<1024) return bytes+' B';
  if(bytes<1024*1024) return (bytes/1024).toFixed(1)+' KB';
  return (bytes/1024/1024).toFixed(2)+' MB';
}

function fmtDims(wPt,hPt,dpi){
  const wPx=Math.round(wPt*(dpi/PT_PER_INCH));
  const hPx=Math.round(hPt*(dpi/PT_PER_INCH));
  return `${wPx}×${hPx}px`;
}

// ─── DPI quality descriptor ───────────────────────────────────────────────────
function getDpiQuality(dpi){
  if(dpi<=72)  return {label:'Screen Low',  color:'#6b7280', bg:'#f3f4f6', pct:8};
  if(dpi<=96)  return {label:'Screen',      color:'#0891b2', bg:'#ecfeff', pct:15};
  if(dpi<=120) return {label:'Web Ready',   color:'#0891b2', bg:'#ecfeff', pct:22};
  if(dpi<=150) return {label:'Balanced',    color:'#d97706', bg:'#fffbeb', pct:35};
  if(dpi<=200) return {label:'Print Ready', color:'#dc2626', bg:'#fef2f2', pct:52};
  if(dpi<=300) return {label:'High Quality',color:'#15803d', bg:'#f0fdf4', pct:72};
  if(dpi<=600) return {label:'Ultra HQ',    color:'#7c3aed', bg:'#faf5ff', pct:90};
  return              {label:'Maximum',     color:'#7c3aed', bg:'#faf5ff', pct:100};
}

// ─── Update DPI meter & comparison ───────────────────────────────────────────
function updateDpiUI(){
  const q=getDpiQuality(targetDpi);
  document.getElementById('dpiDisplay').textContent=targetDpi;
  document.getElementById('dpiMeterFill').style.width=q.pct+'%';
  document.getElementById('dpiMeterFill').style.background=q.color;
  const badge=document.getElementById('qualityBadge');
  badge.style.background=q.bg; badge.style.color=q.color;
  document.getElementById('qualityLabel').textContent=q.label;
  document.getElementById('outDpiVal').textContent=targetDpi+' DPI';
  document.getElementById('customDpi').value=targetDpi;

  // Update output dimensions estimate
  if(origPageSizes.length){
    const pg=origPageSizes[currentPage-1]||origPageSizes[0];
    document.getElementById('outDimVal').textContent=fmtDims(pg.wPt,pg.hPt,targetDpi);
  }

  // Rough file size estimate: w*h * quality * pages * ~0.08 compression factor
  if(origPageSizes.length){
    const q2=parseFloat(document.getElementById('jpegQuality').value)||0.92;
    const pg=origPageSizes[0];
    const wPx=(pg.wPt/PT_PER_INCH)*targetDpi;
    const hPx=(pg.hPt/PT_PER_INCH)*targetDpi;
    const bytesPerPage=wPx*hPx*3*q2*0.07; // rough JPEG estimate
    const total=bytesPerPage*totalPages;
    document.getElementById('estSize').textContent=fmtSize(total);
    document.getElementById('sizeNote').textContent=
      `~${Math.round(wPx)}×${Math.round(hPx)}px per page × ${totalPages} pages`;
  }
}

// ─── DPI preset selection ─────────────────────────────────────────────────────
document.getElementById('dpiPresets').addEventListener('click',e=>{
  const chip=e.target.closest('.dpi-preset');
  if(!chip) return;
  document.querySelectorAll('.dpi-preset').forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');
  targetDpi=parseInt(chip.dataset.dpi);
  updateDpiUI();
  if(pdfDoc) debouncePreview();
});

document.getElementById('applyCustomDpi').addEventListener('click',()=>{
  const v=parseInt(document.getElementById('customDpi').value);
  if(isNaN(v)||v<36||v>1200){toast('DPI must be between 36 and 1200',true);return;}
  targetDpi=v;
  document.querySelectorAll('.dpi-preset').forEach(c=>c.classList.toggle('active',parseInt(c.dataset.dpi)===v));
  updateDpiUI();
  if(pdfDoc) debouncePreview();
});

document.getElementById('customDpi').addEventListener('keydown',e=>{
  if(e.key==='Enter') document.getElementById('applyCustomDpi').click();
});

// Re-estimate on quality change
document.getElementById('jpegQuality').addEventListener('change',()=>updateDpiUI());
document.getElementById('optGrayscale').addEventListener('change',()=>{if(pdfDoc)debouncePreview();});

// ─── Page preview renderer ────────────────────────────────────────────────────
let previewDebounce=null;
function debouncePreview(){
  clearTimeout(previewDebounce);
  previewDebounce=setTimeout(()=>renderPreview(currentPage),300);
}

async function renderPreview(pg){
  if(!pdfDoc) return;
  currentPage=pg;
  document.getElementById('curPageNum').textContent=pg;
  document.getElementById('prevBtn').disabled=pg<=1;
  document.getElementById('nextBtn').disabled=pg>=totalPages;

  const page=await pdfDoc.getPage(pg);
  // Clamp preview scale so canvas isn't huge on screen
  const previewDpi=Math.min(targetDpi,150); // cap preview at 150dpi for speed
  const scale=previewDpi/PT_PER_INCH;
  const vp=page.getViewport({scale});

  pageCanvas.width=vp.width;
  pageCanvas.height=vp.height;
  const ctx=pageCanvas.getContext('2d');

  if(document.getElementById('optWhiteBg').checked){
    ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
  }
  await page.render({canvasContext:ctx,viewport:vp}).promise;

  if(document.getElementById('optGrayscale').checked){
    const imgData=ctx.getImageData(0,0,vp.width,vp.height);
    const d=imgData.data;
    for(let i=0;i<d.length;i+=4){
      const g=d[i]*0.299+d[i+1]*0.587+d[i+2]*0.114;
      d[i]=d[i+1]=d[i+2]=g;
    }
    ctx.putImageData(imgData,0,0);
  }

  // Update comparison dims
  const pg0=origPageSizes[pg-1]||origPageSizes[0];
  document.getElementById('outDimVal').textContent=fmtDims(pg0.wPt,pg0.hPt,targetDpi);

  // Update thumb active state
  document.querySelectorAll('.thumb-card').forEach((c,i)=>c.classList.toggle('active',i===pg-1));
}

// ─── Thumbnail strip ──────────────────────────────────────────────────────────
async function buildThumbStrip(){
  thumbStrip.innerHTML='';
  if(totalPages<=1){thumbStrip.style.display='none';return;}
  thumbStrip.style.display='flex';

  for(let pg=1;pg<=totalPages;pg++){
    const card=document.createElement('div');
    card.className='thumb-card'+(pg===1?' active':'');
    card.dataset.pg=pg;

    const page=await pdfDoc.getPage(pg);
    const vp=page.getViewport({scale:0.22});
    const c=document.createElement('canvas');
    c.width=vp.width; c.height=vp.height;
    const ctx=c.getContext('2d');
    ctx.fillStyle='white'; ctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;

    const lbl=document.createElement('div');
    lbl.className='tn'; lbl.textContent=pg;
    card.appendChild(c); card.appendChild(lbl);

    card.addEventListener('click',async()=>{
      await renderPreview(parseInt(card.dataset.pg));
    });
    thumbStrip.appendChild(card);
  }
}

// ─── Load PDF ─────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('statFile').textContent=file.name;
  document.getElementById('statSize').textContent=fmtSize(file.size);

  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  totalPages=pdfDoc.numPages;
  origPageSizes=[];

  document.getElementById('statPages').textContent=totalPages;
  document.getElementById('totalPagesEl').textContent=totalPages;
  document.getElementById('prevBtn').disabled=true;
  document.getElementById('nextBtn').disabled=totalPages<=1;

  // Collect page sizes
  for(let i=1;i<=totalPages;i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:1});
    origPageSizes.push({wPt:vp.width,hPt:vp.height});
  }

  // Source DPI estimate (PDF points → assuming 72dpi baseline)
  const pg0=origPageSizes[0];
  document.getElementById('statDims').textContent=
    `${Math.round(pg0.wPt)}×${Math.round(pg0.hPt)} pt`;
  document.getElementById('srcDpiVal').textContent='72 DPI (base)';
  document.getElementById('srcDimVal').textContent=
    `${Math.round(pg0.wPt)}×${Math.round(pg0.hPt)} pt`;

  uploadWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  startOverBtn.classList.add('hidden');
  progressArea.classList.add('hidden');
  exportBtn.disabled=false;

  updateDpiUI();
  await buildThumbStrip();
  await renderPreview(1);

  toast(`Loaded ${totalPages} page${totalPages>1?'s':''} — select DPI and export`);
}

// ─── Page navigation ──────────────────────────────────────────────────────────
document.getElementById('prevBtn').addEventListener('click',async()=>{
  if(currentPage>1) await renderPreview(currentPage-1);
});
document.getElementById('nextBtn').addEventListener('click',async()=>{
  if(currentPage<totalPages) await renderPreview(currentPage+1);
});

// ─── Export ───────────────────────────────────────────────────────────────────
exportBtn.addEventListener('click',async()=>{
  exportBtn.disabled=true;
  progressArea.classList.remove('hidden');
  setProgress(0,'Loading source pages…',0);

  const dpi         = targetDpi;
  const renderScale = dpi / PT_PER_INCH;        // e.g. 150/72 ≈ 2.083
  const quality     = parseFloat(document.getElementById('jpegQuality').value);
  const grayscale   = document.getElementById('optGrayscale').checked;
  const whiteBg     = document.getElementById('optWhiteBg').checked;
  const pageSizeMode= document.getElementById('pageSizeMode').value;

  // Page size overrides in mm
  const PAGE_SIZES={a4:[210,297],letter:[215.9,279.4]};

  const {jsPDF}=window.jspdf;
  let pdf=null;

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;

    for(let pg=1;pg<=totalPages;pg++){
      const pct=Math.round((pg/totalPages)*85);
      setProgress(pct,`Rendering page ${pg} of ${totalPages} at ${dpi} DPI…`,1);
      await new Promise(r=>setTimeout(r,0)); // yield UI

      const page=await hiDoc.getPage(pg);
      const vp=page.getViewport({scale:renderScale});

      const c=document.createElement('canvas');
      c.width=Math.round(vp.width);
      c.height=Math.round(vp.height);
      const ctx=c.getContext('2d');

      if(whiteBg){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);}
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      // Grayscale
      if(grayscale){
        const imgData=ctx.getImageData(0,0,c.width,c.height);
        const d=imgData.data;
        for(let i=0;i<d.length;i+=4){
          const g=d[i]*0.299+d[i+1]*0.587+d[i+2]*0.114;
          d[i]=d[i+1]=d[i+2]=g;
        }
        ctx.putImageData(imgData,0,0);
      }

      const imgData=c.toDataURL('image/jpeg',quality);

      // Determine page size in mm
      let wMm,hMm;
      if(pageSizeMode==='a4'){
        [wMm,hMm]=PAGE_SIZES.a4;
      } else if(pageSizeMode==='letter'){
        [wMm,hMm]=PAGE_SIZES.letter;
      } else {
        // Convert pixel dimensions back to mm at the target DPI
        // px / dpi * 25.4 = mm
        wMm=+(c.width  / dpi * 25.4).toFixed(3);
        hMm=+(c.height / dpi * 25.4).toFixed(3);
      }

      const orient=wMm>=hMm?'l':'p';

      if(pg===1){
        pdf=new jsPDF({orientation:orient,unit:'mm',format:[wMm,hMm],compress:true});
      } else {
        pdf.addPage([wMm,hMm],orient);
      }
      pdf.addImage(imgData,'JPEG',0,0,wMm,hMm,undefined,'FAST');
    }

    setProgress(90,'Building PDF file…',2);
    await new Promise(r=>setTimeout(r,30));

    setProgress(95,'Packaging…',3);
    const pdfBlob=new Blob([pdf.output('arraybuffer')],{type:'application/pdf'});
    const url=URL.createObjectURL(pdfBlob);
    const fname=currentFile.name.replace(/\.pdf$/i,`_${dpi}dpi.pdf`);
    const a=document.createElement('a'); a.href=url; a.download=fname; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),4000);

    setProgress(100,'Done!',4);
    setTimeout(()=>progressArea.classList.add('hidden'),1400);
    startOverBtn.classList.remove('hidden');

    const outSize=fmtSize(pdfBlob.size);
    const origSize=fmtSize(currentFile.size);
    const ratio=((pdfBlob.size/currentFile.size)*100).toFixed(0);
    toast(`Exported at ${dpi} DPI — ${outSize} (was ${origSize}, ${ratio}% of original)`);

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
  pdfDoc=null; currentFile=null; origPageSizes=[];
  pageCanvas.width=0; pageCanvas.height=0;
  thumbStrip.innerHTML='';
  uploadWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  toast('Ready for a new PDF file');
});

// ─── File Input / Drop Zone ───────────────────────────────────────────────────
dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{
  e.preventDefault();dropZone.classList.remove('drag-over');
  const f=e.dataTransfer.files[0];
  if(f&&f.name.toLowerCase().endsWith('.pdf')) await loadPDF(f);
  else toast('Please select a PDF file',true);
});
document.getElementById('selectBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{
  if(e.target.files[0]) await loadPDF(e.target.files[0]);
  fileInput.value='';
});

// Init
toast('PDF DPI Changer ready — drop a PDF to begin');