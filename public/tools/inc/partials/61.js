
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.12.313/pdf.worker.min.js';

let extractedPages=[], selectedPages=[], lastFileName='', lastFileSize=0, savedDocBlob=null;

// ── Helpers ────────────────────────────────────────────────────────────────────
function showToast(msg,err=false){
  document.querySelectorAll('.toast-message').forEach(t=>t.remove());
  const t=document.createElement('div');t.className='toast-message';
  t.innerHTML=`${err?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);setTimeout(()=>t.remove(),4500);
}
function formatBytes(b){
  if(b<1048576)return(b/1024).toFixed(1)+' KB';
  return(b/1048576).toFixed(2)+' MB';
}
function setStep(pct,text){
  document.getElementById('progressFill').style.width=pct+'%';
  document.getElementById('progressPct').textContent=pct+'%';
  document.getElementById('stepText').textContent=text;
}
function showStatus(msg,type='info'){
  const el=document.getElementById('statusMsg');
  el.textContent=msg; el.className='status-msg '+type; el.style.display='block';
  setTimeout(()=>{if(el.textContent===msg)el.style.display='none';},5000);
}
function updateSelCount(){
  document.getElementById('selectedCountDisplay').textContent=selectedPages.length;
  document.getElementById('convertBtn').disabled=selectedPages.length===0||extractedPages.length===0;
}

// ── Upload wiring ──────────────────────────────────────────────────────────────
const dropZone=document.getElementById('dropZone');
dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',async e=>{
  e.preventDefault();dropZone.classList.remove('drag-over');
  const f=e.dataTransfer.files[0];if(f&&f.name.toLowerCase().endsWith('.pdf'))await handleFile(f);
  else showToast('Please drop a valid PDF file',true);
});
document.getElementById('selectFilesBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change',async e=>{
  if(e.target.files[0])await handleFile(e.target.files[0]);e.target.value='';
});
document.getElementById('addMoreBtn').addEventListener('click',()=>document.getElementById('fileInput').click());

async function handleFile(file){
  if(!file.name.toLowerCase().endsWith('.pdf')){showToast('Please select a PDF file',true);return;}
  if(file.size>50*1024*1024){showToast('File size exceeds 50MB limit',true);return;}

  lastFileName=file.name.replace(/\.pdf$/i,'');
  lastFileSize=file.size;

  document.getElementById('fileNameDisplay').textContent=file.name;
  document.getElementById('fileSizeDisplay').textContent=formatBytes(file.size);
  document.getElementById('fileCardName').textContent=file.name;
  document.getElementById('fileCardMeta').textContent=formatBytes(file.size)+' · PDF Document';
  document.getElementById('previewTitle').textContent=file.name;
  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('resultCard').classList.add('hidden');

  // Store file for later use
  window._pdfFile=file;
  extractedPages=[];selectedPages=[];
  document.getElementById('pageCountDisplay').textContent='0';
  updateSelCount();
  setStep(0,'Ready — click Preview PDF Pages');
  showStatus('File loaded — click Preview PDF Pages to extract thumbnails','info');
}

// ── Preview ────────────────────────────────────────────────────────────────────
document.getElementById('previewBtn').addEventListener('click',async()=>{
  const file=window._pdfFile;if(!file){showToast('No file loaded',true);return;}

  const btn=document.getElementById('previewBtn');
  btn.disabled=true;btn.innerHTML=`<span class="spinner"></span> Extracting pages...`;
  extractedPages=[];selectedPages=[];

  const grid=document.getElementById('pageGrid');
  grid.innerHTML='<div class="placeholder-box" style="grid-column:1/-1"><i class="fas fa-spinner fa-spin" style="font-size:2rem;color:#fca5a5;margin-bottom:.8rem;display:block"></i><p>Rendering pages...</p></div>';

  document.getElementById('selectAllRow').style.display='none';
  document.getElementById('uploadProgress').style.display='block';

  try{
    const url=URL.createObjectURL(file);
    const loadingTask=pdfjsLib.getDocument({url,withCredentials:false});
    loadingTask.onProgress=p=>{
      const pct=p.total?Math.round((p.loaded/p.total)*100):0;
      document.getElementById('uploadBar').style.width=pct+'%';
    };
    const pdf=await loadingTask.promise;

    setStep(5,`Extracting ${pdf.numPages} pages...`);

    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i);
      const vp=page.getViewport({scale:2.0});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width;canvas.height=vp.height;
      await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
      extractedPages.push({dataUrl:canvas.toDataURL('image/png',1.0),width:vp.width,height:vp.height});
      selectedPages.push(i);
      setStep(Math.round((i/pdf.numPages)*90),`Rendered page ${i} of ${pdf.numPages}`);
    }

    URL.revokeObjectURL(url);
    document.getElementById('pageCountDisplay').textContent=pdf.numPages;
    document.getElementById('thumbCountLabel').textContent=`(${pdf.numPages} pages)`;
    buildThumbnails();
    document.getElementById('selectAllRow').style.display='flex';
    document.getElementById('selectAllChk').checked=true;
    updateSelCount();
    setStep(100,'Preview complete — select pages and convert');
    showStatus(`Extracted ${pdf.numPages} pages successfully`,'success');
    showToast(`${pdf.numPages} pages ready`);
  }catch(e){
    console.error(e);showToast('PDF extract failed: '+e.message,true);setStep(0,'Error');
  }finally{
    btn.disabled=false;btn.innerHTML=`<i class="fas fa-eye"></i> Preview PDF Pages`;
    document.getElementById('uploadProgress').style.display='none';
    document.getElementById('uploadBar').style.width='0';
  }
});

function buildThumbnails(){
  const grid=document.getElementById('pageGrid');
  grid.innerHTML='';
  extractedPages.forEach((pg,i)=>{
    const pgNum=i+1;
    const card=document.createElement('div');
    card.className='page-card'+(selectedPages.includes(pgNum)?' selected':'');

    const img=document.createElement('img');
    img.src=pg.dataUrl;img.alt=`Page ${pgNum}`;

    const chk=document.createElement('input');
    chk.type='checkbox';chk.className='pg-check';
    chk.checked=selectedPages.includes(pgNum);
    chk.dataset.page=pgNum;

    const lbl=document.createElement('div');
    lbl.className='pg-label';lbl.textContent=`Page ${pgNum}`;

    card.appendChild(img);card.appendChild(chk);card.appendChild(lbl);

    card.addEventListener('click',e=>{
      if(e.target===chk)return;
      chk.checked=!chk.checked;
      chk.dispatchEvent(new Event('change'));
    });
    chk.addEventListener('change',()=>{
      if(chk.checked){if(!selectedPages.includes(pgNum))selectedPages.push(pgNum);card.classList.add('selected');}
      else{selectedPages=selectedPages.filter(p=>p!==pgNum);card.classList.remove('selected');}
      updateSelCount();
      const allChk=document.getElementById('selectAllChk');
      allChk.checked=selectedPages.length===extractedPages.length;
      allChk.indeterminate=selectedPages.length>0&&selectedPages.length<extractedPages.length;
    });

    grid.appendChild(card);
  });
}

// Select all
document.getElementById('selectAllChk').addEventListener('change',function(){
  const checks=document.querySelectorAll('.pg-check');
  if(this.checked){
    selectedPages=extractedPages.map((_,i)=>i+1);
    checks.forEach(c=>{c.checked=true;c.closest('.page-card').classList.add('selected');});
  }else{
    selectedPages=[];
    checks.forEach(c=>{c.checked=false;c.closest('.page-card').classList.remove('selected');});
  }
  updateSelCount();
});

// ── Convert ────────────────────────────────────────────────────────────────────
document.getElementById('convertBtn').addEventListener('click',async()=>{
  if(!extractedPages.length){showToast('Preview the PDF first',true);return;}
  if(!selectedPages.length){showToast('Select at least one page',true);return;}

  const btn=document.getElementById('convertBtn');
  btn.disabled=true;btn.innerHTML=`<span class="spinner"></span> Converting...`;
  setStep(85,'Building Word document...');

  const size=document.getElementById('pageSize').value;
  const orient=document.getElementById('pageOrientation').value;
  const marginsTwips={
    top:(parseFloat(document.getElementById('marginTop').value)||1)*1440,
    right:(parseFloat(document.getElementById('marginRight').value)||1)*1440,
    bottom:(parseFloat(document.getElementById('marginBottom').value)||1)*1440,
    left:(parseFloat(document.getElementById('marginLeft').value)||1)*1440,
  };

  const sizes={A4:{w:8.27,h:11.69},Letter:{w:8.5,h:11},Legal:{w:8.5,h:14},A5:{w:5.83,h:8.27}};
  const dims=sizes[size]||sizes.A4;

  try{
    const children=[];
    const sortedPages=[...selectedPages].sort((a,b)=>a-b);

    for(let i=0;i<sortedPages.length;i++){
      setStep(85+Math.round((i/sortedPages.length)*12),`Embedding page ${i+1} of ${sortedPages.length}...`);
      const pg=extractedPages[sortedPages[i]-1];
      const bin=atob(pg.dataUrl.split(',')[1]);
      const bytes=new Uint8Array(bin.length);
      for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);

      // Scale to fit page
      let w=pg.width*0.75,h=pg.height*0.75;
      const maxW=500,maxH=700;
      if(w>maxW){const r=maxW/w;w=maxW;h*=r;}
      if(h>maxH){const r=maxH/h;h=maxH;w*=r;}

      if(i>0)children.push(new docx.Paragraph({children:[new docx.PageBreak()]}));
      children.push(new docx.Paragraph({
        children:[new docx.ImageRun({data:bytes,transformation:{width:Math.round(w),height:Math.round(h)}})],
        spacing:{before:marginsTwips.top/20,after:marginsTwips.bottom/20},
        indent:{left:marginsTwips.left/20,right:marginsTwips.right/20}
      }));
    }

    const doc=new docx.Document({
      sections:[{
        properties:{
          page:{
            margin:marginsTwips,
            size:{
              orientation:orient==='landscape'?docx.PageOrientation.LANDSCAPE:docx.PageOrientation.PORTRAIT,
              width:Math.round((orient==='landscape'?dims.h:dims.w)*1440),
              height:Math.round((orient==='landscape'?dims.w:dims.h)*1440)
            }
          }
        },
        children
      }]
    });

    setStep(98,'Generating file...');
    savedDocBlob=await docx.Packer.toBlob(doc);

    // Result card
    document.getElementById('res_name').textContent=lastFileName+'.pdf';
    document.getElementById('res_pages').textContent=`${sortedPages.length} of ${extractedPages.length} pages`;
    document.getElementById('res_size').textContent=size;
    document.getElementById('res_orient').textContent=orient.charAt(0).toUpperCase()+orient.slice(1);
    document.getElementById('resultCard').classList.remove('hidden');
    document.getElementById('resultCard').scrollIntoView({behavior:'smooth',block:'nearest'});

    setStep(100,'Done!');
    showToast(`Word document created — ${sortedPages.length} pages`);
  }catch(e){
    console.error(e);showToast('Conversion failed: '+e.message,true);setStep(80,'Error');
  }finally{
    btn.disabled=false;btn.innerHTML=`<i class="fas fa-file-word"></i> Convert to Word`;
    updateSelCount();
  }
});

// ── Download ──────────────────────────────────────────────────────────────────
document.getElementById('dlBtn').addEventListener('click',()=>{
  if(!savedDocBlob)return;
  saveAs(savedDocBlob,lastFileName+'_converted.docx');
  showToast('DOCX downloaded');
});

// ── Reset ─────────────────────────────────────────────────────────────────────
function resetAll(){
  window._pdfFile=null;extractedPages=[];selectedPages=[];lastFileName='';savedDocBlob=null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultCard').classList.add('hidden');
  document.getElementById('pageGrid').innerHTML='<div class="placeholder-box"><i class="fas fa-file-pdf"></i><p>Upload a PDF and click <strong>Preview PDF Pages</strong><br>to see thumbnails and select pages to convert</p></div>';
  document.getElementById('selectAllRow').style.display='none';
  setStep(0,'Idle');
}
document.getElementById('resetBtn').addEventListener('click',resetAll);
document.getElementById('convertAnotherBtn').addEventListener('click',resetAll);

showToast('PDF to Word converter ready — drop a PDF to begin');