
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null,pagesData=[],currentFile=null,sortableInstance=null;
let firstPageAspect=null;

const uploadAreaWrapper=document.getElementById('uploadAreaWrapper');
const editorPanel=document.getElementById('editorPanel');
const dropZone=document.getElementById('dropZone');
const fileInput=document.getElementById('fileInput');
const pageGrid=document.getElementById('pageGrid');
const convertBtn=document.getElementById('convertBtn');
const progressArea=document.getElementById('progressArea');
const progressMsg=document.getElementById('progressMsg');
const convertedSection=document.getElementById('convertedSection');
const fileNameDisplay=document.getElementById('fileNameDisplay');
const pageCountDisplay=document.getElementById('pageCountDisplay');
const layoutDisplay=document.getElementById('layoutDisplay');
const layoutSelect=document.getElementById('layoutSelect');
const scaleSelect=document.getElementById('scaleSelect');
const bgSelect=document.getElementById('bgSelect');
const titleInput=document.getElementById('titleInput');
const authorInput=document.getElementById('authorInput');
const progressPercent=document.getElementById('progressPercent');
const progressCircleFill=document.querySelector('.progress-circle .fill');
const resultArea=document.getElementById('resultArea');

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

function formatBytes(b){
  if(b<1048576)return (b/1024).toFixed(1)+'KB';
  return (b/1048576).toFixed(2)+'MB';
}

// Determine slide dimensions in inches from layout key + aspect ratio
function getSlideDims(layoutKey, aspect){
  const layouts={
    'LAYOUT_16x9':{w:10,h:5.625,label:'16:9'},
    'LAYOUT_4x3':{w:10,h:7.5,label:'4:3'},
    'LAYOUT_WIDE':{w:13.3,h:7.5,label:'Wide'},
    'LAYOUT_16x10':{w:10,h:6.25,label:'16:10'},
  };
  if(layoutKey==='auto'){
    // snap to nearest standard or use custom
    const w=10, h=+(w/aspect).toFixed(3);
    const label=`${w}"×${h}"`;
    return {w,h,label,custom:true};
  }
  return layouts[layoutKey]||layouts['LAYOUT_16x9'];
}

async function loadPDF(file){
  currentFile=file;
  fileNameDisplay.textContent=file.name;
  titleInput.value=file.name.replace(/\.pdf$/i,'');
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  pagesData=[];
  pageGrid.innerHTML='';
  firstPageAspect=null;

  for(let i=1;i<=pdfDoc.numPages;i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:1.5});
    if(i===1){
      firstPageAspect=vp.width/vp.height;
      const dims=getSlideDims('auto',firstPageAspect);
      layoutDisplay.textContent=dims.label;
    }
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;
    const url=canvas.toDataURL('image/jpeg',0.8);
    pagesData.push({pageNum:i,url});

    const card=document.createElement('div');
    card.className='file-card';
    card.setAttribute('data-page',i);
    card.innerHTML=`<div class="preview-area"><img src="${url}" class="preview-img" alt="Slide ${i}"><button class="delete-btn" data-page="${i}"><i class="fas fa-trash-alt"></i></button></div><div class="page-number">Slide ${i}</div>`;
    pageGrid.appendChild(card);
    card.querySelector('.delete-btn').onclick=e=>{e.stopPropagation();pagesData=pagesData.filter(p=>p.pageNum!==i);renderPageGrid()};
  }

  pageCountDisplay.textContent=pdfDoc.numPages;
  initSortable();
  showToast(`Loaded ${pdfDoc.numPages} page(s)`);
}

function renderPageGrid(){
  pageGrid.innerHTML='';
  pagesData.forEach((page,fi)=>{
    const card=document.createElement('div');
    card.className='file-card';
    card.setAttribute('data-page',page.pageNum);
    card.innerHTML=`<div class="preview-area"><img src="${page.url}" class="preview-img"><button class="delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i></button></div><div class="page-number">Slide ${fi+1}</div>`;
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
      pageGrid.querySelectorAll('.page-number').forEach((el,i)=>el.textContent=`Slide ${i+1}`);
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

layoutSelect.addEventListener('change',()=>{
  if(!firstPageAspect)return;
  const dims=getSlideDims(layoutSelect.value,firstPageAspect);
  layoutDisplay.textContent=dims.label||layoutSelect.options[layoutSelect.selectedIndex].text;
});

convertBtn.addEventListener('click',async()=>{
  if(!pagesData.length){showToast('No slides to convert',true);return;}
  convertBtn.disabled=true;
  progressArea.classList.remove('hidden');
  updateProgress(0,'Rendering slides...');

  const scale=parseFloat(scaleSelect.value);
  const bg=bgSelect.value;
  const layoutKey=layoutSelect.value;
  const presTitle=titleInput.value||'Presentation';
  const presAuthor=authorInput.value||'';

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;

    // Render all pages at high res
    const renderedFrames=[];
    for(let i=0;i<pagesData.length;i++){
      updateProgress(Math.round(((i+1)/pagesData.length)*50),`Rendering slide ${i+1} of ${pagesData.length}...`);
      const page=await hiDoc.getPage(pagesData[i].pageNum);
      const vp=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width; canvas.height=vp.height;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=bg; ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;
      // base64 without header
      const dataUrl=canvas.toDataURL('image/jpeg',0.92);
      const b64=dataUrl.split(',')[1];
      renderedFrames.push({b64,w:vp.width,h:vp.height,aspect:vp.width/vp.height});
    }

    updateProgress(55,'Building PowerPoint file...');

    // Determine slide dimensions
    const aspect=renderedFrames[0].aspect;
    const dims=getSlideDims(layoutKey,aspect);

    // Create PptxGenJS presentation
    const pres=new PptxGenJS();
    pres.title=presTitle;
    if(presAuthor)pres.author=presAuthor;

    if(dims.custom){
      pres.defineLayout({name:'CUSTOM',width:dims.w,height:dims.h});
      pres.layout='CUSTOM';
    } else {
      pres.layout=layoutKey;
    }

    for(let i=0;i<renderedFrames.length;i++){
      updateProgress(55+Math.round(((i+1)/renderedFrames.length)*40),`Adding slide ${i+1} of ${renderedFrames.length}...`);
      const frame=renderedFrames[i];
      const slide=pres.addSlide();
      slide.background={color: bg==='black'?'000000':'FFFFFF'};
      slide.addImage({
        data:'image/jpeg;base64,'+frame.b64,
        x:0, y:0,
        w:dims.w, h:dims.h,
        sizing:{type:'contain', w:dims.w, h:dims.h}
      });
    }

    updateProgress(97,'Writing file...');

    // Save as blob
    const pptxBlob=await pres.write({outputType:'blob'});
    const pptxUrl=URL.createObjectURL(pptxBlob);
    const sizeStr=formatBytes(pptxBlob.size);

    document.querySelector('.editor-layout').classList.add('hidden');
    resultArea.innerHTML='';

    // Thumbnail strip (first 6 slides)
    const thumbsHtml=pagesData.slice(0,6).map(p=>`<img src="${p.url}" class="slide-thumb" alt="slide">`).join('');
    const moreLabel=pagesData.length>6?`<span style="font-size:.72rem;color:#9ca3af;align-self:center">+${pagesData.length-6} more</span>`:'';

    const card=document.createElement('div');
    card.className='result-card';
    card.innerHTML=`
      <div class="pptx-icon-wrap">
        <i class="fas fa-file-powerpoint"></i>
        <span>.PPTX</span>
      </div>
      <div class="result-meta">
        <h3>${presTitle}</h3>
        <div class="meta-row"><span>Slides</span><span>${renderedFrames.length}</span></div>
        <div class="meta-row"><span>Layout</span><span>${dims.w}" × ${dims.h}"</span></div>
        <div class="meta-row"><span>Render scale</span><span>${scale}×</span></div>
        <div class="meta-row"><span>Background</span><span style="text-transform:capitalize">${bg}</span></div>
        <div class="meta-row"><span>File size</span><span>${sizeStr}</span></div>
        ${presAuthor?`<div class="meta-row"><span>Author</span><span>${presAuthor}</span></div>`:''}
        <div class="slide-thumbs">${thumbsHtml}${moreLabel}</div>
        <button class="download-big" id="dlPptxBtn"><i class="fas fa-download"></i> Download PPTX</button>
      </div>`;
    resultArea.appendChild(card);

    document.getElementById('dlPptxBtn').addEventListener('click',()=>{
      const fname=(presTitle||'presentation').replace(/[^a-z0-9_\-]/gi,'_')+'.pptx';
      const a=document.createElement('a');
      a.href=pptxUrl; a.download=fname; a.click();
    });

    updateProgress(100,'Done!');
    convertedSection.classList.remove('hidden');
    progressArea.classList.add('hidden');
    showToast(`PPTX created — ${renderedFrames.length} slides, ${sizeStr}`);

  }catch(err){
    console.error(err);
    showToast('Conversion failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    convertBtn.disabled=false;
  }
});

document.getElementById('convertAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null; pagesData=[]; currentFile=null; firstPageAspect=null;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  convertedSection.classList.add('hidden');
  pageGrid.innerHTML=''; resultArea.innerHTML='';
  document.querySelector('.editor-layout').classList.remove('hidden');
  if(sortableInstance){sortableInstance.destroy();sortableInstance=null;}
  showToast('Ready for new PDF file');
});

showToast('PDF to PPTX converter is ready');