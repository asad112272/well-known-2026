
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null,pagesData=[],convertedICOs=[],currentFile=null,sortableInstance=null;

const uploadAreaWrapper=document.getElementById('uploadAreaWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const pageGrid=document.getElementById('pageGrid');
const convertedGrid=document.getElementById('convertedGrid');
const convertBtn=document.getElementById('convertBtn');
const progressArea=document.getElementById('progressArea');
const progressMsg=document.getElementById('progressMsg');
const convertedSection=document.getElementById('convertedSection');
const fileNameDisplay=document.getElementById('fileNameDisplay');
const pageCountDisplay=document.getElementById('pageCountDisplay');
const bgSelect=document.getElementById('bgSelect');
const cropSelect=document.getElementById('cropSelect');
const progressPercent=document.getElementById('progressPercent');
const progressCircleFill=document.querySelector('.progress-circle .fill');

// size checkbox styling
document.querySelectorAll('.size-check input').forEach(cb=>{
  cb.addEventListener('change',()=>{
    cb.closest('.size-check').classList.toggle('checked',cb.checked);
  });
});

function showToast(msg,isErr=false){
  const t=document.createElement('div');
  t.className='toast-message';
  t.innerHTML=`${isErr?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),4000);
}

function updateProgress(pct){
  progressCircleFill.style.strokeDashoffset=163.36-(pct/100)*163.36;
  progressPercent.textContent=`${Math.round(pct)}%`;
}

function getSelectedSizes(){
  const sizes=[];
  document.querySelectorAll('.size-check input:checked').forEach(cb=>sizes.push(parseInt(cb.value)));
  return sizes.sort((a,b)=>a-b);
}

// Draw a page onto a canvas at a given icon size with crop mode
function renderIconSize(srcCanvas, size, bg, crop){
  const dst=document.createElement('canvas');
  dst.width=size; dst.height=size;
  const ctx=dst.getContext('2d');

  if(bg==='white'){ctx.fillStyle='white';ctx.fillRect(0,0,size,size);}
  else if(bg==='black'){ctx.fillStyle='black';ctx.fillRect(0,0,size,size);}

  const sw=srcCanvas.width, sh=srcCanvas.height;
  if(crop==='stretch'){
    ctx.drawImage(srcCanvas,0,0,size,size);
  } else if(crop==='fill'){
    const scale=Math.max(size/sw,size/sh);
    const dw=sw*scale, dh=sh*scale;
    ctx.drawImage(srcCanvas,(size-dw)/2,(size-dh)/2,dw,dh);
  } else { // fit
    const scale=Math.min(size/sw,size/sh);
    const dw=sw*scale, dh=sh*scale;
    ctx.drawImage(srcCanvas,(size-dw)/2,(size-dh)/2,dw,dh);
  }
  return dst;
}

// Build a proper ICO binary from an array of {canvas, size} objects
function buildICO(frames){
  // Each frame: PNG-encoded image data
  const pngDataList=frames.map(f=>{
    const url=f.toDataURL('image/png');
    const b64=url.split(',')[1];
    const bin=atob(b64);
    const arr=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    return arr;
  });

  const count=frames.length;
  const headerSize=6;
  const dirEntrySize=16;
  const dirSize=headerSize+count*dirEntrySize;

  let totalSize=dirSize;
  pngDataList.forEach(d=>totalSize+=d.length);

  const buf=new ArrayBuffer(totalSize);
  const view=new DataView(buf);

  // ICO header
  view.setUint16(0,0,true);  // reserved
  view.setUint16(2,1,true);  // type: 1=ICO
  view.setUint16(4,count,true);

  let offset=dirSize;
  pngDataList.forEach((png,i)=>{
    const size=frames[i].width;
    const dirOff=headerSize+i*dirEntrySize;
    view.setUint8(dirOff, size>=256?0:size);   // width (0=256)
    view.setUint8(dirOff+1, size>=256?0:size); // height
    view.setUint8(dirOff+2,0);  // color count
    view.setUint8(dirOff+3,0);  // reserved
    view.setUint16(dirOff+4,1,true); // color planes
    view.setUint16(dirOff+6,32,true); // bit count
    view.setUint32(dirOff+8,png.length,true); // data size
    view.setUint32(dirOff+12,offset,true); // data offset

    new Uint8Array(buf).set(png,offset);
    offset+=png.length;
  });

  return new Uint8Array(buf);
}

async function loadPDF(file){
  currentFile=file;
  fileNameDisplay.textContent=file.name;
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  pagesData=[];
  pageGrid.innerHTML='';

  for(let i=1;i<=pdfDoc.numPages;i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:2});
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    const url=canvas.toDataURL('image/jpeg',0.8);
    pagesData.push({pageNum:i,url,canvas});

    const card=document.createElement('div');
    card.className='file-card';
    card.setAttribute('data-page',i);
    card.innerHTML=`<div class="preview-area"><img src="${url}" class="preview-img" alt="Page ${i}"><button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button></div><div class="page-number">Page ${i}</div>`;
    pageGrid.appendChild(card);
    card.querySelector('.delete-btn').onclick=e=>{e.stopPropagation();pagesData=pagesData.filter(p=>p.pageNum!==i);renderPageGrid()};
  }

  pageCountDisplay.textContent=pdfDoc.numPages;
  initSortable();
  showToast(`Loaded ${pdfDoc.numPages} page(s)`);
}

function renderPageGrid(){
  pageGrid.innerHTML='';
  pagesData.forEach(page=>{
    const card=document.createElement('div');
    card.className='file-card';
    card.setAttribute('data-page',page.pageNum);
    card.innerHTML=`<div class="preview-area"><img src="${page.url}" class="preview-img"><button class="delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i></button></div><div class="page-number">Page ${page.pageNum}</div>`;
    pageGrid.appendChild(card);
    card.querySelector('.delete-btn').onclick=e=>{e.stopPropagation();pagesData=pagesData.filter(p=>p.pageNum!==page.pageNum);renderPageGrid()};
  });
  initSortable();
}

function initSortable(){
  if(sortableInstance)sortableInstance.destroy();
  sortableInstance=new Sortable(pageGrid,{
    animation:200,
    onEnd:()=>{
      const newOrder=[];
      pageGrid.querySelectorAll('.file-card').forEach(card=>{
        const pn=parseInt(card.querySelector('.delete-btn').dataset.page);
        const pg=pagesData.find(p=>p.pageNum===pn);
        if(pg)newOrder.push(pg);
      });
      if(newOrder.length===pagesData.length)pagesData=newOrder;
    }
  });
}

async function handleFile(file){
  if(!file.name.toLowerCase().endsWith('.pdf')){showToast('Please select a PDF file',true);return;}
  await loadPDF(file);
  uploadAreaWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  convertedSection.classList.add('hidden');
}

dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over')});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{e.preventDefault();dropZone.classList.remove('drag-over');if(e.dataTransfer.files.length)await handleFile(e.dataTransfer.files[0])});
document.getElementById('selectFilesBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async e=>{if(e.target.files.length)await handleFile(e.target.files[0]);fileInput.value=''});

convertBtn.addEventListener('click',async()=>{
  const sizes=getSelectedSizes();
  if(!sizes.length){showToast('Select at least one icon size',true);return;}
  if(!pagesData.length){showToast('No pages to convert',true);return;}

  convertBtn.disabled=true;
  progressArea.classList.remove('hidden');
  updateProgress(0);
  progressMsg.textContent='Building ICO files...';
  convertedICOs=[];

  const bg=bgSelect.value;
  const crop=cropSelect.value;

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;

    for(let i=0;i<pagesData.length;i++){
      updateProgress(Math.round(((i+1)/pagesData.length)*100));
      progressMsg.textContent=`Processing page ${i+1} of ${pagesData.length}...`;

      const page=await hiDoc.getPage(pagesData[i].pageNum);
      const vp=page.getViewport({scale:3});
      const srcCanvas=document.createElement('canvas');
      srcCanvas.width=vp.width; srcCanvas.height=vp.height;
      const ctx=srcCanvas.getContext('2d');
      if(bg==='white'){ctx.fillStyle='white';ctx.fillRect(0,0,vp.width,vp.height);}
      else if(bg==='black'){ctx.fillStyle='black';ctx.fillRect(0,0,vp.width,vp.height);}
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      const frames=sizes.map(s=>renderIconSize(srcCanvas,s,bg,crop));
      const icoBytes=buildICO(frames);

      // preview thumbnails
      const thumbUrls=frames.slice(-3).map(f=>f.toDataURL('image/png'));

      convertedICOs.push({pageNum:pagesData[i].pageNum,icoBytes,thumbUrls,sizes});
    }

    document.querySelector('.editor-layout').classList.add('hidden');
    convertedGrid.innerHTML='';

    convertedICOs.forEach((item,idx)=>{
      const card=document.createElement('div');
      card.className='converted-card';

      const thumbsHtml=item.thumbUrls.map((u,ti)=>{
        const sz=item.sizes[item.sizes.length-3+ti]||item.sizes[ti]||32;
        const disp=Math.min(sz,56);
        return `<img src="${u}" class="ico-thumb" width="${disp}" height="${disp}" title="${sz}×${sz}px">`;
      }).join('');

      const sizesLabel=item.sizes.map(s=>`${s}px`).join(', ');

      card.innerHTML=`
        <div class="converted-preview">${thumbsHtml}</div>
        <div style="padding:10px;text-align:center">
          <div style="font-size:.75rem;color:#334155;margin-bottom:3px">Page ${item.pageNum} <span style="background:#fee2e2;color:#dc2626;padding:2px 7px;border-radius:10px;font-size:.65rem;font-weight:700">.ICO</span></div>
          <div style="font-size:.63rem;color:#9ca3af;margin-bottom:6px">${sizesLabel}</div>
          <div class="download-icon" data-idx="${idx}"><i class="fas fa-download"></i> Download ICO</div>
        </div>`;
      convertedGrid.appendChild(card);
    });

    document.querySelectorAll('.download-icon').forEach(icon=>{
      icon.addEventListener('click',()=>{
        const item=convertedICOs[parseInt(icon.dataset.idx)];
        const blob=new Blob([item.icoBytes],{type:'image/x-icon'});
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');
        a.href=url; a.download=`page_${item.pageNum}.ico`; a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
    });

    convertedSection.classList.remove('hidden');
    progressArea.classList.add('hidden');
    showToast(`Converted ${convertedICOs.length} page(s) to ICO`);
  }catch(err){
    console.error(err);
    showToast('Conversion failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    convertBtn.disabled=false;
  }
});

document.getElementById('downloadAllBtn').addEventListener('click',async()=>{
  if(!convertedICOs.length){showToast('No files to download',true);return;}
  const zip=new JSZip();
  convertedICOs.forEach(item=>{
    zip.file(`page_${item.pageNum}.ico`,item.icoBytes);
  });
  const blob=await zip.generateAsync({type:'blob'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=`pdf_to_ico_${Date.now()}.zip`; a.click();
  URL.revokeObjectURL(url);
  showToast('ZIP downloaded successfully');
});

document.getElementById('convertAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null; pagesData=[]; convertedICOs=[]; currentFile=null;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  convertedSection.classList.add('hidden');
  pageGrid.innerHTML=''; convertedGrid.innerHTML='';
  document.querySelector('.editor-layout').classList.remove('hidden');
  if(sortableInstance){sortableInstance.destroy();sortableInstance=null;}
  showToast('Ready for new PDF file');
});

showToast('PDF to ICO converter is ready');