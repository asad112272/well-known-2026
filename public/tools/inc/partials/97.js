
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null, currentFile=null;
let currentPage=1, totalPages=0;
let previewScale=1.5;
let pageCanvases={}; // cache rendered previews

// Per-page crop regions stored as fractions [x0,y0,x1,y1] of page (0..1)
let pageCrops={};

// Current drag state
let dragging=false, dragMode=null; // 'draw' | 'move' | 'nw','ne','sw','se','n','s','e','w'
let dragStart={x:0,y:0};
let boxStart=null;

// Current displayed crop in canvas px
let cropBox={x:0,y:0,w:0,h:0}; // px on canvas
let hasCrop=false;

const uploadAreaWrapper=document.getElementById('uploadAreaWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const canvasWrap=document.getElementById('canvasWrap');
const pageCanvas=document.getElementById('pageCanvas');
const cropOverlay=document.getElementById('cropOverlay');
const prevBtn=document.getElementById('prevBtn');
const nextBtn=document.getElementById('nextBtn');
const resetCropBtn=document.getElementById('resetCropBtn');
const curPageNum=document.getElementById('curPageNum');
const totalPagesEl=document.getElementById('totalPages');
const cropDimsLabel=document.getElementById('cropDimsLabel');
const cropBtn=document.getElementById('cropBtn');
const progressArea=document.getElementById('progressArea');
const progressMsg=document.getElementById('progressMsg');
const progressPercent=document.getElementById('progressPercent');
const progressCircleFill=document.querySelector('.progress-circle .fill');
const cropAnotherBtn=document.getElementById('cropAnotherBtn');
const applyAllCheck=document.getElementById('applyAllCheck');
const inLeft=document.getElementById('inLeft');
const inTop=document.getElementById('inTop');
const inRight=document.getElementById('inRight');
const inBottom=document.getElementById('inBottom');

function showToast(msg,isErr=false){
  const t=document.createElement('div');
  t.className='toast-message';
  t.innerHTML=`${isErr?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),4000);
}
function updateProgress(pct,msg){
  progressCircleFill.style.strokeDashoffset=163.36-(pct/100)*163.36;
  progressPercent.textContent=`${Math.round(pct)}%`;
  if(msg)progressMsg.textContent=msg;
}

// ── Crop overlay rendering ────────────────────────────────────────────────────
function renderOverlay(){
  cropOverlay.innerHTML='';
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;
  if(!hasCrop){cropDimsLabel.textContent='Drag to select crop area';return;}

  const {x,y,w,h}=cropBox;
  // Clamp
  const x0=Math.max(0,Math.min(x,cw-1));
  const y0=Math.max(0,Math.min(y,ch-1));
  const x1=Math.max(x0+4,Math.min(x+w,cw));
  const y1=Math.max(y0+4,Math.min(y+h,ch));

  // Four backdrop pieces (top, bottom, left, right)
  const pieces=[
    {top:0,left:0,width:cw,height:y0},
    {top:y1,left:0,width:cw,height:ch-y1},
    {top:y0,left:0,width:x0,height:y1-y0},
    {top:y0,left:x1,width:cw-x1,height:y1-y0}
  ];
  pieces.forEach(p=>{
    const d=document.createElement('div');
    d.className='crop-backdrop';
    Object.assign(d.style,{top:p.top+'px',left:p.left+'px',width:p.width+'px',height:p.height+'px'});
    cropOverlay.appendChild(d);
  });

  // Crop box
  const box=document.createElement('div');
  box.className='crop-box';
  Object.assign(box.style,{top:y0+'px',left:x0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});

  // Thirds lines
  for(let i=1;i<3;i++){
    const v=document.createElement('div');
    v.className='thirds-line';
    Object.assign(v.style,{left:`${(i/3)*100}%`,top:0,width:'1px',height:'100%'});
    box.appendChild(v);
    const h=document.createElement('div');
    h.className='thirds-line';
    Object.assign(h.style,{top:`${(i/3)*100}%`,left:0,height:'1px',width:'100%'});
    box.appendChild(h);
  }

  // Handles
  ['nw','n','ne','w','e','sw','s','se'].forEach(pos=>{
    const hd=document.createElement('div');
    hd.className=`handle ${pos}`;
    hd.dataset.handle=pos;
    box.appendChild(hd);
  });

  cropOverlay.appendChild(box);

  // Update dims label & inputs
  const fracX0=x0/cw, fracY0=y0/ch, fracX1=x1/cw, fracY1=y1/ch;
  const pctW=Math.round((fracX1-fracX0)*100);
  const pctH=Math.round((fracY1-fracY0)*100);
  cropDimsLabel.textContent=`${pctW}% × ${pctH}% of page`;
  inLeft.value=(fracX0*100).toFixed(1);
  inTop.value=(fracY0*100).toFixed(1);
  inRight.value=((1-fracX1)*100).toFixed(1);
  inBottom.value=((1-fracY1)*100).toFixed(1);
}

function getCropFraction(){
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;
  if(!hasCrop)return null;
  const {x,y,w,h}=cropBox;
  return{
    x0:Math.max(0,x/cw),
    y0:Math.max(0,y/ch),
    x1:Math.min(1,(x+w)/cw),
    y1:Math.min(1,(y+h)/ch)
  };
}

function setCropFromFraction(fr){
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;
  cropBox={x:fr.x0*cw,y:fr.y0*ch,w:(fr.x1-fr.x0)*cw,h:(fr.y1-fr.y0)*ch};
  hasCrop=true;
  renderOverlay();
}

// ── Pointer events ─────────────────────────────────────────────────────────────
function getCanvasPos(e){
  const rect=pageCanvas.getBoundingClientRect();
  const cl=e.touches?e.touches[0].clientX:e.clientX;
  const ct=e.touches?e.touches[0].clientY:e.clientY;
  return{x:cl-rect.left,y:ct-rect.top};
}

canvasWrap.addEventListener('mousedown',startDrag);
canvasWrap.addEventListener('touchstart',startDrag,{passive:false});

function startDrag(e){
  e.preventDefault();
  const pos=getCanvasPos(e);
  const target=e.target;
  if(target.classList.contains('handle')){
    dragMode=target.dataset.handle;
    boxStart={...cropBox};
  } else if(target.classList.contains('crop-box')||target.closest('.crop-box')){
    dragMode='move';
    boxStart={...cropBox};
  } else {
    dragMode='draw';
    cropBox={x:pos.x,y:pos.y,w:0,h:0};
    hasCrop=true;
  }
  dragStart={...pos};
  dragging=true;
}

window.addEventListener('mousemove',onDrag);
window.addEventListener('touchmove',onDrag,{passive:false});
function onDrag(e){
  if(!dragging)return;
  e.preventDefault();
  const pos=getCanvasPos(e);
  const dx=pos.x-dragStart.x, dy=pos.y-dragStart.y;
  const cw=pageCanvas.offsetWidth||pageCanvas.width;
  const ch=pageCanvas.offsetHeight||pageCanvas.height;

  if(dragMode==='draw'){
    cropBox.w=pos.x-cropBox.x;
    cropBox.h=pos.y-cropBox.y;
  } else if(dragMode==='move'){
    cropBox.x=Math.max(0,Math.min(boxStart.x+dx,cw-boxStart.w));
    cropBox.y=Math.max(0,Math.min(boxStart.y+dy,ch-boxStart.h));
  } else {
    // resize handles
    let{x,y,w,h}=boxStart;
    if(dragMode.includes('e'))w=Math.max(20,boxStart.w+dx);
    if(dragMode.includes('s'))h=Math.max(20,boxStart.h+dy);
    if(dragMode.includes('w')){const nw=boxStart.w-dx;if(nw>20){x=boxStart.x+dx;w=nw;}}
    if(dragMode.includes('n')){const nh=boxStart.h-dy;if(nh>20){y=boxStart.y+dy;h=nh;}}
    cropBox={x,y,w,h};
  }
  renderOverlay();
}

window.addEventListener('mouseup',endDrag);
window.addEventListener('touchend',endDrag);
function endDrag(){
  if(!dragging)return;
  dragging=false;
  // Normalise negative w/h
  if(cropBox.w<0){cropBox.x+=cropBox.w;cropBox.w=Math.abs(cropBox.w);}
  if(cropBox.h<0){cropBox.y+=cropBox.h;cropBox.h=Math.abs(cropBox.h);}
  if(cropBox.w<10||cropBox.h<10){hasCrop=false;}
  saveCropForPage(currentPage);
  renderOverlay();
}

function saveCropForPage(pg){
  const fr=getCropFraction();
  if(fr)pageCrops[pg]=fr;
  else delete pageCrops[pg];
  if(applyAllCheck.checked&&fr){
    for(let i=1;i<=totalPages;i++)pageCrops[i]={...fr};
  }
}

// ── Page rendering ─────────────────────────────────────────────────────────────
async function renderPage(pg){
  curPageNum.textContent=pg;
  prevBtn.disabled=pg<=1;
  nextBtn.disabled=pg>=totalPages;

  const page=await pdfDoc.getPage(pg);
  const vp=page.getViewport({scale:previewScale});
  pageCanvas.width=vp.width;
  pageCanvas.height=vp.height;
  const ctx=pageCanvas.getContext('2d');
  ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;

  document.getElementById('pageDimsDisplay').textContent=`${Math.round(vp.width/previewScale)}×${Math.round(vp.height/previewScale)}pt`;

  // Restore crop if exists
  if(pageCrops[pg]){setCropFromFraction(pageCrops[pg]);}
  else{hasCrop=false;cropBox={x:0,y:0,w:0,h:0};renderOverlay();}
}

// ── PDF loading ───────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('fileNameDisplay').textContent=file.name;
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  totalPages=pdfDoc.numPages;
  currentPage=1;
  pageCrops={};
  document.getElementById('pageCountDisplay').textContent=totalPages;
  totalPagesEl.textContent=totalPages;
  await renderPage(1);
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  showToast(`Loaded ${totalPages} page(s) — drag to select crop area`);
}

async function handleFile(file){
  if(!file.name.toLowerCase().endsWith('.pdf')){showToast('Please select a PDF file',true);return;}
  await loadPDF(file);
}

dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over')});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{e.preventDefault();dropZone.classList.remove('drag-over');if(e.dataTransfer.files.length)await handleFile(e.dataTransfer.files[0])});
document.getElementById('selectFilesBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{if(e.target.files.length)await handleFile(e.target.files[0]);fileInput.value=''});

// ── Page navigation ───────────────────────────────────────────────────────────
prevBtn.addEventListener('click',async()=>{if(currentPage>1){currentPage--;await renderPage(currentPage);}});
nextBtn.addEventListener('click',async()=>{if(currentPage<totalPages){currentPage++;await renderPage(currentPage);}});

resetCropBtn.addEventListener('click',()=>{
  hasCrop=false; cropBox={x:0,y:0,w:0,h:0};
  delete pageCrops[currentPage];
  if(applyAllCheck.checked)pageCrops={};
  renderOverlay();
  showToast('Crop reset');
});

// ── Precise inputs ────────────────────────────────────────────────────────────
document.getElementById('applyInputsBtn').addEventListener('click',()=>{
  const l=Math.min(99,Math.max(0,parseFloat(inLeft.value)||0))/100;
  const t=Math.min(99,Math.max(0,parseFloat(inTop.value)||0))/100;
  const r=Math.min(99,Math.max(0,parseFloat(inRight.value)||0))/100;
  const b=Math.min(99,Math.max(0,parseFloat(inBottom.value)||0))/100;
  if(l+r>=1||t+b>=1){showToast('Margins too large — crop would be empty',true);return;}
  const fr={x0:l,y0:t,x1:1-r,y1:1-b};
  setCropFromFraction(fr);
  saveCropForPage(currentPage);
});

// ── Quick presets ─────────────────────────────────────────────────────────────
document.querySelectorAll('.quick-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const cw=pageCanvas.offsetWidth||pageCanvas.width;
    const ch=pageCanvas.offsetHeight||pageCanvas.height;
    const p=btn.dataset.preset;
    let fr;
    const cx=cw/2, cy=ch/2;
    if(p==='square'){const s=Math.min(cw,ch)*0.9;fr={x0:(cw-s)/(2*cw),y0:(ch-s)/(2*ch),x1:(cw+s)/(2*cw),y1:(ch+s)/(2*ch)};}
    else if(p==='4:3'){const w=cw*0.9,h=w*(3/4);fr={x0:.05,y0:(ch-h)/(2*ch),x1:.95,y1:(ch+h)/(2*ch)};}
    else if(p==='16:9'){const w=cw*0.95,h=w*(9/16);fr={x0:.025,y0:(ch-h)/(2*ch),x1:.975,y1:(ch+h)/(2*ch)};}
    else if(p==='a4'){const w=cw*0.9,h=w*(297/210);fr={x0:.05,y0:(ch-h)/(2*ch),x1:.95,y1:(ch+h)/(2*ch)};}
    else if(p==='center')fr={x0:.1,y0:.1,x1:.9,y1:.9};
    else if(p==='top-half')fr={x0:0,y0:0,x1:1,y1:.5};
    else if(p==='bottom-half')fr={x0:0,y0:.5,x1:1,y1:1};
    else if(p==='left-half')fr={x0:0,y0:0,x1:.5,y1:1};
    else if(p==='right-half')fr={x0:.5,y0:0,x1:1,y1:1};
    // clamp
    fr.y0=Math.max(0,fr.y0); fr.y1=Math.min(1,fr.y1);
    fr.x0=Math.max(0,fr.x0); fr.x1=Math.min(1,fr.x1);
    setCropFromFraction(fr);
    saveCropForPage(currentPage);
  });
});

// ── Export cropped PDF ────────────────────────────────────────────────────────
cropBtn.addEventListener('click',async()=>{
  // Check at least one page has a crop
  const hasSome=Object.keys(pageCrops).length>0;
  if(!hasSome){showToast('Draw a crop region first',true);return;}

  cropBtn.disabled=true;
  progressArea.classList.remove('hidden');
  updateProgress(0,'Loading pages...');

  const scale=parseFloat(document.getElementById('scaleSelect').value);
  const quality=parseFloat(document.getElementById('qualitySelect').value);

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;
    const {jsPDF}=window.jspdf;
    let pdf=null;

    for(let i=1;i<=totalPages;i++){
      updateProgress(Math.round((i/totalPages)*90),`Cropping page ${i} of ${totalPages}...`);
      const page=await hiDoc.getPage(i);
      const vp=page.getViewport({scale});

      // Render full page
      const fullCanvas=document.createElement('canvas');
      fullCanvas.width=vp.width; fullCanvas.height=vp.height;
      const ctx=fullCanvas.getContext('2d');
      ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      // Determine crop region in px
      const fr=pageCrops[i]||{x0:0,y0:0,x1:1,y1:1};
      const cx=Math.round(fr.x0*vp.width);
      const cy=Math.round(fr.y0*vp.height);
      const cw=Math.round((fr.x1-fr.x0)*vp.width);
      const ch=Math.round((fr.y1-fr.y0)*vp.height);

      // Draw crop to output canvas
      const outCanvas=document.createElement('canvas');
      outCanvas.width=cw; outCanvas.height=ch;
      outCanvas.getContext('2d').drawImage(fullCanvas,cx,cy,cw,ch,0,0,cw,ch);

      const imgData=outCanvas.toDataURL('image/jpeg',quality);
      const wMm=(cw*0.2646).toFixed(2);
      const hMm=(ch*0.2646).toFixed(2);
      const orient=cw>ch?'l':'p';

      if(i===1){
        pdf=new jsPDF({orientation:orient,unit:'mm',format:[parseFloat(wMm),parseFloat(hMm)],compress:true});
      } else {
        pdf.addPage([parseFloat(wMm),parseFloat(hMm)],orient);
      }
      pdf.addImage(imgData,'JPEG',0,0,parseFloat(wMm),parseFloat(hMm),undefined,'FAST');
    }

    updateProgress(97,'Writing PDF...');
    const blob=new Blob([pdf.output('arraybuffer')],{type:'application/pdf'});
    const url=URL.createObjectURL(blob);
    const fname=currentFile.name.replace(/\.pdf$/i,'_cropped.pdf');
    const a=document.createElement('a');
    a.href=url; a.download=fname; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);

    updateProgress(100,'Done!');
    progressArea.classList.add('hidden');
    cropAnotherBtn.classList.remove('hidden');
    showToast(`Cropped PDF downloaded — ${totalPages} page(s)`);

  }catch(err){
    console.error(err);
    showToast('Export failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    cropBtn.disabled=false;
  }
});

cropAnotherBtn.addEventListener('click',()=>{
  pdfDoc=null; currentFile=null; pageCrops={}; hasCrop=false;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  cropAnotherBtn.classList.add('hidden');
  pageCanvas.width=0; pageCanvas.height=0;
  cropOverlay.innerHTML='';
  showToast('Ready for new PDF file');
});

showToast('PDF crop tool is ready — drop a PDF to begin');