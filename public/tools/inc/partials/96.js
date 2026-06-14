
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null,currentFile=null,compressedBlob=null;
let activePreset={scale:1.5,quality:0.82,label:'Ebook'};

const uploadAreaWrapper=document.getElementById('uploadAreaWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const pageThumbs=document.getElementById('pageThumbs');
const compressBtn=document.getElementById('compressBtn');
const progressArea=document.getElementById('progressArea');
const progressMsg=document.getElementById('progressMsg');
const resultSection=document.getElementById('resultSection');
const fileNameDisplay=document.getElementById('fileNameDisplay');
const origSizeDisplay=document.getElementById('origSizeDisplay');
const pageCountDisplay=document.getElementById('pageCountDisplay');
const scaleSelect=document.getElementById('scaleSelect');
const qualitySelect=document.getElementById('qualitySelect');
const bgSelect=document.getElementById('bgSelect');
const progressPercent=document.getElementById('progressPercent');
const progressCircleFill=document.querySelector('.progress-circle .fill');

function formatBytes(b){
  if(b<1024)return b+'B';
  if(b<1048576)return (b/1024).toFixed(1)+' KB';
  return (b/1048576).toFixed(2)+' MB';
}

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

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const scale=btn.dataset.scale;
    const quality=btn.dataset.quality;
    activePreset={scale:parseFloat(scale),quality:parseFloat(quality),label:btn.dataset.label};
    scaleSelect.value=scale;
    // find closest quality
    let closest=null,bestDiff=999;
    Array.from(qualitySelect.options).forEach(o=>{
      const d=Math.abs(parseFloat(o.value)-parseFloat(quality));
      if(d<bestDiff){bestDiff=d;closest=o.value;}
    });
    if(closest)qualitySelect.value=closest;
  });
});

// Deselect preset when manually changed
scaleSelect.addEventListener('change',()=>{
  document.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));
  activePreset.label='Custom';
});
qualitySelect.addEventListener('change',()=>{
  document.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));
  activePreset.label='Custom';
});

async function loadPDF(file){
  currentFile=file;
  fileNameDisplay.textContent=file.name;
  origSizeDisplay.textContent=formatBytes(file.size);
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  pageCountDisplay.textContent=pdfDoc.numPages;
  pageThumbs.innerHTML='';

  for(let i=1;i<=Math.min(pdfDoc.numPages,20);i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:0.4});
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;
    const url=canvas.toDataURL('image/jpeg',0.7);
    const card=document.createElement('div');
    card.className='thumb-card';
    card.innerHTML=`<img src="${url}" class="thumb-img" alt="Page ${i}"><div class="thumb-label">Page ${i}</div>`;
    pageThumbs.appendChild(card);
  }
  if(pdfDoc.numPages>20){
    const note=document.createElement('div');
    note.style.cssText='font-size:.72rem;color:#9ca3af;padding:.5rem;text-align:center;grid-column:1/-1';
    note.textContent=`+ ${pdfDoc.numPages-20} more pages`;
    pageThumbs.appendChild(note);
  }

  showToast(`Loaded ${pdfDoc.numPages} page(s) — ${formatBytes(file.size)}`);
}

async function handleFile(file){
  if(!file.name.toLowerCase().endsWith('.pdf')){showToast('Please select a PDF file',true);return;}
  await loadPDF(file);
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  resultSection.classList.add('hidden');
}

dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over')});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{e.preventDefault();dropZone.classList.remove('drag-over');if(e.dataTransfer.files.length)await handleFile(e.dataTransfer.files[0])});
document.getElementById('selectFilesBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{if(e.target.files.length)await handleFile(e.target.files[0]);fileInput.value=''});

compressBtn.addEventListener('click',async()=>{
  if(!pdfDoc){showToast('No PDF loaded',true);return;}
  compressBtn.disabled=true;
  progressArea.classList.remove('hidden');
  resultSection.classList.add('hidden');
  updateProgress(0,'Starting compression...');

  const scale=parseFloat(scaleSelect.value);
  const quality=parseFloat(qualitySelect.value);
  const bg=bgSelect.value;
  const presetLabel=activePreset.label;

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;
    const {jsPDF}=window.jspdf;

    // Use first page to determine orientation & size
    const firstPage=await hiDoc.getPage(1);
    const firstVp=firstPage.getViewport({scale:1});
    const isLandscape=firstVp.width>firstVp.height;

    // Build PDF page by page
    let pdf=null;

    for(let i=1;i<=hiDoc.numPages;i++){
      const pct=Math.round((i/hiDoc.numPages)*90);
      updateProgress(pct,`Compressing page ${i} of ${hiDoc.numPages}...`);

      const page=await hiDoc.getPage(i);
      const vp=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width; canvas.height=vp.height;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=bg; ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      const imgData=canvas.toDataURL('image/jpeg',quality);

      // Page dimensions in mm (at 96dpi: 1px=0.2646mm)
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

    updateProgress(95,'Finalising PDF...');
    const pdfOutput=pdf.output('arraybuffer');
    compressedBlob=new Blob([pdfOutput],{type:'application/pdf'});

    const origSize=currentFile.size;
    const compSize=compressedBlob.size;
    const saved=origSize-compSize;
    const savedPct=((saved/origSize)*100).toFixed(1);
    const bigger=compSize>origSize;

    // Update result UI
    document.getElementById('origSizeVal').textContent=formatBytes(origSize);
    document.getElementById('compSizeVal').textContent=formatBytes(compSize);
    document.getElementById('savingPct').textContent=bigger?`+${Math.abs(parseFloat(savedPct))}% larger`:`${savedPct}% smaller`;
    document.getElementById('savingBytes').textContent=bigger?`File grew by ${formatBytes(Math.abs(saved))} — try a lower quality setting`:`Saved ${formatBytes(Math.abs(saved))}`;
    document.getElementById('resPgCount').textContent=hiDoc.numPages;
    document.getElementById('resPreset').textContent=presetLabel;
    document.getElementById('resScale').textContent=`${scale}×`;
    document.getElementById('resQuality').textContent=`${Math.round(quality*100)}%`;

    const ratio=Math.min(compSize/origSize,1);
    document.getElementById('barFillComp').style.width=`${ratio*100}%`;

    const badge=document.getElementById('savingBadge');
    if(bigger){badge.className='saving-badge saving-neg';}
    else{badge.className='saving-badge';}

    updateProgress(100,'Done!');
    resultSection.classList.remove('hidden');
    progressArea.classList.add('hidden');

    const msg=bigger?`File is ${formatBytes(compSize)} — try lower quality for better results`:`Compressed to ${formatBytes(compSize)} — saved ${savedPct}%`;
    showToast(msg,bigger);

  }catch(err){
    console.error(err);
    showToast('Compression failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    compressBtn.disabled=false;
  }
});

document.getElementById('dlCompBtn').addEventListener('click',()=>{
  if(!compressedBlob)return;
  const url=URL.createObjectURL(compressedBlob);
  const fname=currentFile.name.replace(/\.pdf$/i,'_compressed.pdf');
  const a=document.createElement('a');
  a.href=url; a.download=fname; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});

document.getElementById('compressAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null; currentFile=null; compressedBlob=null;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  resultSection.classList.add('hidden');
  pageThumbs.innerHTML='';
  showToast('Ready for new PDF file');
});

showToast('PDF compressor is ready');