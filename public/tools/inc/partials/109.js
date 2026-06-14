
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null, currentFile=null, outputBlob=null;
let curPage=1, totalPgs=0;
let wmImageEl=null; // loaded watermark image element
let activePos='center-left';
let wmType='text';
const PREVIEW_SCALE=1.4;

// ── Helpers ───────────────────────────────────────────────────────────────────
function showToast(msg,isErr=false){
  document.querySelectorAll('.toast-message').forEach(t=>t.remove());
  const t=document.createElement('div');t.className='toast-message';
  t.innerHTML=`${isErr?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);setTimeout(()=>t.remove(),4000);
}
function formatBytes(b){
  if(b<1048576)return (b/1024).toFixed(1)+' KB';
  return (b/1048576).toFixed(2)+' MB';
}
function updateProgress(pct,msg){
  const c=163.36;
  document.querySelector('.progress-circle .fill').style.strokeDashoffset=c-(pct/100)*c;
  document.getElementById('progressPercent').textContent=`${Math.round(pct)}%`;
  if(msg)document.getElementById('progressMsg').textContent=msg;
}
function hexToRgb(hex){
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return{r,g,b};
}
function shouldWatermark(pg,rule){
  if(rule==='all')return true;
  if(rule==='odd')return pg%2===1;
  if(rule==='even')return pg%2===0;
  if(rule==='first')return pg===1;
  if(rule==='except-first')return pg!==1;
  return true;
}

// ── Color swatches ────────────────────────────────────────────────────────────
const TEXT_COLORS=['#dc2626','#000000','#1f2937','#2563eb','#16a34a','#d97706','#7c3aed','#6b7280','#ffffff'];
const swWrap=document.getElementById('textColorSwatches');
TEXT_COLORS.forEach(c=>{
  const s=document.createElement('div');
  s.className='color-swatch'+(c==='#dc2626'?' active':'');
  s.style.background=c; s.dataset.c=c;
  if(c==='#ffffff')s.style.border='2px solid #e5e7eb';
  s.addEventListener('click',()=>{
    document.querySelectorAll('.color-swatch').forEach(x=>x.classList.remove('active'));
    s.classList.add('active');
    document.getElementById('wmTextColor').value=c;
    refreshPreview();
  });
  swWrap.appendChild(s);
});
document.getElementById('wmTextColor').addEventListener('input',()=>{
  document.querySelectorAll('.color-swatch').forEach(x=>x.classList.remove('active'));
  refreshPreview();
});

// ── Type tabs ─────────────────────────────────────────────────────────────────
document.querySelectorAll('.wm-type-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    wmType=btn.dataset.type;
    document.querySelectorAll('.wm-type-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.wm-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-'+wmType).classList.add('active');
    refreshPreview();
  });
});

// ── Position grid ─────────────────────────────────────────────────────────────
document.querySelectorAll('.pos-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.pos-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    activePos=btn.dataset.pos;
    refreshPreview();
  });
});

// ── Layout toggle ─────────────────────────────────────────────────────────────
document.getElementById('wmLayout').addEventListener('change',e=>{
  const show=e.target.value==='custom';
  document.getElementById('customPosSection').classList.toggle('hidden',!show);
  refreshPreview();
});

// ── Range inputs live update ──────────────────────────────────────────────────
function liveRange(id,labelId,suffix,cb){
  const r=document.getElementById(id),l=document.getElementById(labelId);
  r.addEventListener('input',()=>{l.textContent=r.value+suffix;if(cb)cb();});
}
liveRange('wmFontSize','wmFontSizeVal','pt',refreshPreview);
liveRange('wmOpacity','wmOpacityVal','%',refreshPreview);
liveRange('wmRotation','wmRotationVal','°',refreshPreview);
liveRange('wmImgSize','wmImgSizeVal','%',refreshPreview);

// ── Live text input ───────────────────────────────────────────────────────────
document.getElementById('wmText').addEventListener('input',refreshPreview);
['wmFont','wmFontStyle','wmLayout','wmPages','scaleSelect','qualitySelect'].forEach(id=>{
  document.getElementById(id).addEventListener('change',refreshPreview);
});

// ── Image upload ──────────────────────────────────────────────────────────────
const imgZone=document.getElementById('imgUploadZone');
const wmImgInput=document.getElementById('wmImgInput');
imgZone.addEventListener('click',()=>wmImgInput.click());
imgZone.addEventListener('dragover',e=>{e.preventDefault();imgZone.style.background='#fef2f2';});
imgZone.addEventListener('dragleave',()=>imgZone.style.background='white');
imgZone.addEventListener('drop',e=>{
  e.preventDefault();imgZone.style.background='white';
  if(e.dataTransfer.files[0])loadWmImage(e.dataTransfer.files[0]);
});
wmImgInput.addEventListener('change',e=>{if(e.target.files[0])loadWmImage(e.target.files[0]);});
function loadWmImage(file){
  const reader=new FileReader();
  reader.onload=ev=>{
    const img=new Image();
    img.onload=()=>{
      wmImageEl=img;
      const prev=document.getElementById('wmImgPreview');
      prev.src=ev.target.result; prev.style.display='block';
      refreshPreview();
      showToast('Watermark image loaded');
    };
    img.src=ev.target.result;
  };
  reader.readAsDataURL(file);
}

// ── Core: draw watermark onto canvas ─────────────────────────────────────────
function drawWatermark(canvas, pageNum){
  const ctx=canvas.getContext('2d');
  const cw=canvas.width, ch=canvas.height;
  const opacity=parseFloat(document.getElementById('wmOpacity').value)/100;
  const rotation=parseFloat(document.getElementById('wmRotation').value)*Math.PI/180;
  const layout=document.getElementById('wmLayout').value;
  const pagesRule=document.getElementById('wmPages').value;

  if(!shouldWatermark(pageNum,pagesRule))return;

  ctx.save();
  ctx.globalAlpha=opacity;

  if(wmType==='text'){
    const text=document.getElementById('wmText').value||'WATERMARK';
    const fontSize=Math.round(parseFloat(document.getElementById('wmFontSize').value)*(cw/794));
    const font=document.getElementById('wmFont').value;
    const style=document.getElementById('wmFontStyle').value;
    const color=document.getElementById('wmTextColor').value;
    const {r,g,b}=hexToRgb(color);
    ctx.fillStyle=`rgb(${r},${g},${b})`;
    ctx.font=`${style} ${fontSize}px "${font}"`;
    ctx.textAlign='center';
    ctx.textBaseline='middle';

    const metrics=ctx.measureText(text);
    const tw=metrics.width, th=fontSize;

    if(layout==='tile'){
      const gapX=tw*1.6, gapY=th*3;
      for(let x=-cw;x<cw*2;x+=gapX){
        for(let y=-ch;y<ch*2;y+=gapY){
          ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.fillText(text,0,0);ctx.restore();
        }
      }
    } else {
      const {tx,ty}=resolvePos(layout,activePos,cw,ch);
      ctx.translate(tx,ty);ctx.rotate(rotation);ctx.fillText(text,0,0);
    }
  } else {
    if(!wmImageEl)return;
    const sizePct=parseFloat(document.getElementById('wmImgSize').value)/100;
    const iw=cw*sizePct;
    const ih=(wmImageEl.naturalHeight/wmImageEl.naturalWidth)*iw;

    if(layout==='tile'){
      const gapX=iw*1.8, gapY=ih*1.8;
      for(let x=-cw;x<cw*2;x+=gapX){
        for(let y=-ch;y<ch*2;y+=gapY){
          ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
          ctx.drawImage(wmImageEl,-iw/2,-ih/2,iw,ih);
          ctx.restore();
        }
      }
    } else {
      const {tx,ty}=resolvePos(layout,activePos,cw,ch);
      ctx.translate(tx,ty);ctx.rotate(rotation);
      ctx.drawImage(wmImageEl,-iw/2,-ih/2,iw,ih);
    }
  }
  ctx.restore();
}

function resolvePos(layout,pos,cw,ch){
  if(layout==='center')return{tx:cw/2,ty:ch/2};
  const map={
    'top-left':{tx:cw*.12,ty:ch*.1},
    'top-center':{tx:cw*.5,ty:ch*.1},
    'top-right':{tx:cw*.88,ty:ch*.1},
    'center-left':{tx:cw*.12,ty:ch*.5},
    'center':{tx:cw*.5,ty:ch*.5},
    'center-right':{tx:cw*.88,ty:ch*.5},
    'bottom-left':{tx:cw*.12,ty:ch*.9},
    'bottom-center':{tx:cw*.5,ty:ch*.9},
    'bottom-right':{tx:cw*.88,ty:ch*.9},
  };
  return map[pos]||{tx:cw/2,ty:ch/2};
}

// ── Live preview ───────────────────────────────────────────────────────────────
let previewDebounce=null;
function refreshPreview(){
  clearTimeout(previewDebounce);
  previewDebounce=setTimeout(doPreview,120);
}
async function doPreview(){
  if(!pdfDoc)return;
  const page=await pdfDoc.getPage(curPage);
  const vp=page.getViewport({scale:PREVIEW_SCALE});
  const pdfCanvas=document.createElement('canvas');
  pdfCanvas.width=vp.width; pdfCanvas.height=vp.height;
  const ctx=pdfCanvas.getContext('2d');
  ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;
  drawWatermark(pdfCanvas,curPage);

  const out=document.getElementById('previewCanvas');
  out.width=pdfCanvas.width; out.height=pdfCanvas.height;
  out.getContext('2d').drawImage(pdfCanvas,0,0);
}

// ── PDF load ───────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('fileNameDisplay').textContent=file.name;
  document.getElementById('fileSizeDisplay').textContent=formatBytes(file.size);
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  totalPgs=pdfDoc.numPages;
  curPage=1;
  document.getElementById('pageCountDisplay').textContent=totalPgs;
  document.getElementById('totPg').textContent=totalPgs;
  document.getElementById('curPg').textContent=1;
  document.getElementById('prevBtn').disabled=true;
  document.getElementById('nextBtn').disabled=totalPgs<=1;
  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  await doPreview();
  showToast(`Loaded ${totalPgs} page(s) — configure watermark settings`);
}

// ── Page navigation ───────────────────────────────────────────────────────────
document.getElementById('prevBtn').addEventListener('click',async()=>{
  if(curPage>1){curPage--;document.getElementById('curPg').textContent=curPage;document.getElementById('prevBtn').disabled=curPage<=1;document.getElementById('nextBtn').disabled=false;await doPreview();}
});
document.getElementById('nextBtn').addEventListener('click',async()=>{
  if(curPage<totalPgs){curPage++;document.getElementById('curPg').textContent=curPage;document.getElementById('nextBtn').disabled=curPage>=totalPgs;document.getElementById('prevBtn').disabled=false;await doPreview();}
});
document.getElementById('refreshPreviewBtn').addEventListener('click',doPreview);

// ── Export ─────────────────────────────────────────────────────────────────────
document.getElementById('applyBtn').addEventListener('click',async()=>{
  if(!pdfDoc){showToast('No PDF loaded',true);return;}
  if(wmType==='image'&&!wmImageEl){showToast('Please upload a watermark image first',true);return;}

  const btn=document.getElementById('applyBtn');
  btn.disabled=true;
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  updateProgress(0,'Rendering pages...');

  const scale=parseFloat(document.getElementById('scaleSelect').value);
  const quality=parseFloat(document.getElementById('qualitySelect').value);
  const layout=document.getElementById('wmLayout').value;
  const opacity=document.getElementById('wmOpacity').value;
  const rotation=document.getElementById('wmRotation').value;
  const pagesRule=document.getElementById('wmPages').value;

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;
    const {jsPDF}=window.jspdf;
    let pdf=null;

    for(let i=1;i<=hiDoc.numPages;i++){
      updateProgress(Math.round((i/hiDoc.numPages)*92),`Watermarking page ${i} of ${hiDoc.numPages}...`);
      const page=await hiDoc.getPage(i);
      const vp=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width; canvas.height=vp.height;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;
      drawWatermark(canvas,i);

      const imgData=canvas.toDataURL('image/jpeg',quality);
      const wMm=(vp.width*0.2646).toFixed(2);
      const hMm=(vp.height*0.2646).toFixed(2);
      const orient=vp.width>vp.height?'l':'p';

      if(i===1){
        pdf=new jsPDF({orientation:orient,unit:'mm',format:[parseFloat(wMm),parseFloat(hMm)],compress:true});
      } else {
        pdf.addPage([parseFloat(wMm),parseFloat(hMm)],orient);
      }
      pdf.addImage(imgData,'JPEG',0,0,parseFloat(wMm),parseFloat(hMm),undefined,'FAST');
    }

    updateProgress(97,'Finalising...');
    outputBlob=new Blob([pdf.output('arraybuffer')],{type:'application/pdf'});

    // Count watermarked pages
    let wmCount=0;
    for(let i=1;i<=hiDoc.numPages;i++)if(shouldWatermark(i,pagesRule))wmCount++;

    document.getElementById('resPgCount').textContent=`${wmCount} of ${hiDoc.numPages} pages`;
    document.getElementById('resWmType').textContent=wmType==='text'?`Text — "${document.getElementById('wmText').value}"`:'Image';
    document.getElementById('resLayout').textContent=layout==='tile'?'Tiled (repeat)':layout==='custom'?`Custom — ${activePos}`:'Center';
    document.getElementById('resOpacity').textContent=`${opacity}%`;
    document.getElementById('resRotation').textContent=`${rotation}°`;
    document.getElementById('resFileSize').textContent=formatBytes(outputBlob.size);

    updateProgress(100,'Done!');
    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    showToast(`Watermark applied to ${wmCount} page(s)`);
  }catch(err){
    console.error(err);
    showToast('Export failed: '+err.message,true);
    document.getElementById('progressArea').classList.add('hidden');
  }finally{
    btn.disabled=false;
  }
});

document.getElementById('dlBtn').addEventListener('click',()=>{
  if(!outputBlob)return;
  const url=URL.createObjectURL(outputBlob);
  const a=document.createElement('a');
  a.href=url; a.download=currentFile.name.replace(/\.pdf$/i,'_watermarked.pdf'); a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});

document.getElementById('newFileBtn').addEventListener('click',()=>{
  pdfDoc=null;currentFile=null;outputBlob=null;wmImageEl=null;curPage=1;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('wmImgPreview').style.display='none';
  showToast('Ready for new PDF file');
});

// ── Upload ─────────────────────────────────────────────────────────────────────
async function handleFile(f){
  if(!f.name.toLowerCase().endsWith('.pdf')){showToast('Please select a PDF file',true);return;}
  await loadPDF(f);
}
const dz=document.getElementById('dropZone');
dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag-over');});
dz.addEventListener('dragleave',()=>dz.classList.remove('drag-over'));
dz.addEventListener('drop',async e=>{e.preventDefault();dz.classList.remove('drag-over');if(e.dataTransfer.files[0])await handleFile(e.dataTransfer.files[0]);});
document.getElementById('selectFilesBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change',async e=>{if(e.target.files[0])await handleFile(e.target.files[0]);e.target.value='';});

showToast('PDF watermark tool ready — drop a PDF to begin');