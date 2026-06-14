
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null,pagesData=[],currentFile=null,sortableInstance=null;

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
const modeDisplay=document.getElementById('modeDisplay');
const modeSelect=document.getElementById('modeSelect');
const scaleSelect=document.getElementById('scaleSelect');
const qualitySelect=document.getElementById('qualitySelect');
const bgSelect=document.getElementById('bgSelect');
const titleInput=document.getElementById('titleInput');
const progressPercent=document.getElementById('progressPercent');
const progressCircleFill=document.querySelector('.progress-circle .fill');
const resultArea=document.getElementById('resultArea');

modeSelect.addEventListener('change',()=>{
  modeDisplay.textContent=modeSelect.options[modeSelect.selectedIndex].text;
});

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

// ─── ODS builder ──────────────────────────────────────────────────────────────
// ODS = ZIP containing:
//  mimetype, META-INF/manifest.xml, content.xml, meta.xml, styles.xml
// Images embedded as Pictures/imageN.jpg inside the ZIP.

function escXml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function buildODS(frames, mode, docTitle){
  // frames: [{b64, w, h, label}]
  const zip=new JSZip();

  // 1. mimetype (must be first, uncompressed)
  zip.file('mimetype','application/vnd.oasis.opendocument.spreadsheet',{compression:'STORE'});

  // 2. meta.xml
  const now=new Date().toISOString();
  zip.file('meta.xml',`<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.3">
<office:meta>
  <dc:title>${escXml(docTitle)}</dc:title>
  <dc:date>${now}</dc:date>
  <meta:creation-date>${now}</meta:creation-date>
  <meta:generator>PDF to ODS Converter</meta:generator>
</office:meta>
</office:document-meta>`);

  // 3. styles.xml (minimal)
  zip.file('styles.xml',`<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
<office:styles/>
<office:automatic-styles/>
<office:master-styles/>
</office:document-styles>`);

  // 4. Embed images + build content.xml sheets
  const manifestEntries=[];
  let sheetsXml='';

  // ODS uses cm for sizes. 1px ~ 0.0264583 cm at 96dpi
  const pxToCm=px=>(px*0.0264583).toFixed(4);

  if(mode==='per-page'){
    frames.forEach((f,i)=>{
      const imgName=`Pictures/image${i+1}.jpg`;
      const b=atob(f.b64);
      const arr=new Uint8Array(b.length);
      for(let j=0;j<b.length;j++)arr[j]=b.charCodeAt(j);
      zip.file(imgName,arr);
      manifestEntries.push({path:imgName,mime:'image/jpeg'});

      const wCm=pxToCm(f.w), hCm=pxToCm(f.h);
      const sheetName=escXml(f.label||`Page ${i+1}`);

      sheetsXml+=`
<table:table table:name="${sheetName}" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0">
  <table:table-column table:style-name="co${i+1}" table:number-columns-repeated="26"/>
  <table:table-row table:style-name="ro${i+1}">
    <table:table-cell table:number-columns-spanned="26" table:number-rows-spanned="1">
      <draw:frame xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        draw:name="image${i+1}"
        table:end-cell-address="${sheetName}.A1"
        table:end-x="0cm" table:end-y="0cm"
        svg:width="${wCm}cm" svg:height="${hCm}cm"
        svg:x="0cm" svg:y="0cm"
        xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0">
        <draw:image xlink:href="${imgName}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>
      </draw:frame>
    </table:table-cell>
  </table:table-row>
</table:table>`;
    });
  } else {
    // all-in-one: stack images vertically in a single sheet, each in its own row group
    const sheetName='PDF Pages';
    let rowsXml='';
    let rowOffset=1;
    frames.forEach((f,i)=>{
      const imgName=`Pictures/image${i+1}.jpg`;
      const b=atob(f.b64);
      const arr=new Uint8Array(b.length);
      for(let j=0;j<b.length;j++)arr[j]=b.charCodeAt(j);
      zip.file(imgName,arr);
      manifestEntries.push({path:imgName,mime:'image/jpeg'});

      const wCm=pxToCm(f.w), hCm=pxToCm(f.h);
      const cellAddr=`${sheetName}.A${rowOffset}`;

      rowsXml+=`
  <table:table-row xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" table:style-name="roS${i}">
    <table:table-cell table:number-columns-spanned="26" table:number-rows-spanned="1">
      <draw:frame xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
        draw:name="image${i+1}"
        table:end-cell-address="${escXml(cellAddr)}"
        table:end-x="0cm" table:end-y="0cm"
        svg:width="${wCm}cm" svg:height="${hCm}cm"
        svg:x="0cm" svg:y="0cm">
        <draw:image xlink:href="${imgName}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>
      </draw:frame>
    </table:table-cell>
  </table:table-row>`;
      rowOffset++;
    });

    sheetsXml=`
<table:table table:name="${escXml(sheetName)}" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0">
  <table:table-column table:number-columns-repeated="26"/>
  ${rowsXml}
</table:table>`;
  }

  // 5. content.xml
  const contentXml=`<?xml version="1.0" encoding="UTF-8"?>
<office:document-content
  xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
<office:automatic-styles>
  <style:style style:name="ta1" style:family="table"><style:table-properties fo:break-before="auto"/></style:style>
</office:automatic-styles>
<office:body>
<office:spreadsheet>
${sheetsXml}
</office:spreadsheet>
</office:body>
</office:document-content>`;
  zip.file('content.xml',contentXml);

  // 6. META-INF/manifest.xml
  let manifestItems=`<manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.spreadsheet"/>
<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>`;
  manifestEntries.forEach(e=>{
    manifestItems+=`\n<manifest:file-entry manifest:full-path="${escXml(e.path)}" manifest:media-type="${e.mime}"/>`;
  });

  zip.file('META-INF/manifest.xml',`<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
${manifestItems}
</manifest:manifest>`);

  return zip;
}
// ─────────────────────────────────────────────────────────────────────────────

async function loadPDF(file){
  currentFile=file;
  fileNameDisplay.textContent=file.name;
  titleInput.value=file.name.replace(/\.pdf$/i,'');
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  pagesData=[];
  pageGrid.innerHTML='';

  for(let i=1;i<=pdfDoc.numPages;i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:1.5});
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white'; ctx.fillRect(0,0,vp.width,vp.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;
    const url=canvas.toDataURL('image/jpeg',0.78);
    pagesData.push({pageNum:i,url});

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
  pagesData.forEach((page,fi)=>{
    const card=document.createElement('div');
    card.className='file-card';
    card.setAttribute('data-page',page.pageNum);
    card.innerHTML=`<div class="preview-area"><img src="${page.url}" class="preview-img"><button class="delete-btn" data-page="${page.pageNum}"><i class="fas fa-trash-alt"></i></button></div><div class="page-number">Page ${fi+1}</div>`;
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
      pageGrid.querySelectorAll('.page-number').forEach((el,i)=>el.textContent=`Page ${i+1}`);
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
  if(!pagesData.length){showToast('No pages to convert',true);return;}
  convertBtn.disabled=true;
  progressArea.classList.remove('hidden');
  updateProgress(0,'Rendering pages...');

  const scale=parseFloat(scaleSelect.value);
  const quality=parseFloat(qualitySelect.value);
  const bg=bgSelect.value;
  const mode=modeSelect.value;
  const docTitle=titleInput.value||'PDF Document';

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;

    const frames=[];
    for(let i=0;i<pagesData.length;i++){
      updateProgress(Math.round(((i+1)/pagesData.length)*60),`Rendering page ${i+1} of ${pagesData.length}...`);
      const page=await hiDoc.getPage(pagesData[i].pageNum);
      const vp=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width; canvas.height=vp.height;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=bg; ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;
      const dataUrl=canvas.toDataURL('image/jpeg',quality);
      const b64=dataUrl.split(',')[1];
      frames.push({b64,w:vp.width,h:vp.height,label:`Page ${i+1}`});
    }

    updateProgress(65,'Building ODS file...');
    const zip=buildODS(frames,mode,docTitle);

    updateProgress(90,'Compressing...');
    const blob=await zip.generateAsync({
      type:'blob',
      mimeType:'application/vnd.oasis.opendocument.spreadsheet',
      compression:'DEFLATE',
      compressionOptions:{level:6}
    });

    const odsUrl=URL.createObjectURL(blob);
    const sizeStr=formatBytes(blob.size);
    const sheetCount=mode==='per-page'?frames.length:1;

    document.querySelector('.editor-layout').classList.add('hidden');
    resultArea.innerHTML='';

    const thumbsHtml=pagesData.slice(0,6).map(p=>`<img src="${p.url}" class="slide-thumb" alt="page">`).join('');
    const moreLbl=pagesData.length>6?`<span style="font-size:.72rem;color:#9ca3af;align-self:center">+${pagesData.length-6} more</span>`:'';

    const card=document.createElement('div');
    card.className='result-card';
    card.innerHTML=`
      <div class="ods-icon-wrap">
        <i class="fas fa-table"></i>
        <span>.ODS</span>
      </div>
      <div class="result-meta">
        <h3>${escXml(docTitle)}</h3>
        <div class="meta-row"><span>Pages embedded</span><span>${frames.length}</span></div>
        <div class="meta-row"><span>Sheets created</span><span>${sheetCount}</span></div>
        <div class="meta-row"><span>Sheet mode</span><span>${mode==='per-page'?'One per page':'All in one sheet'}</span></div>
        <div class="meta-row"><span>Render scale</span><span>${scale}×</span></div>
        <div class="meta-row"><span>File size</span><span>${sizeStr}</span></div>
        <div class="meta-row"><span>Compatible with</span><span>LibreOffice · Google Sheets</span></div>
        <div class="slide-thumbs">${thumbsHtml}${moreLbl}</div>
        <button class="download-big" id="dlOdsBtn"><i class="fas fa-download"></i> Download ODS</button>
      </div>`;
    resultArea.appendChild(card);

    document.getElementById('dlOdsBtn').addEventListener('click',()=>{
      const fname=(docTitle||'document').replace(/[^a-z0-9_\-]/gi,'_')+'.ods';
      const a=document.createElement('a');
      a.href=odsUrl; a.download=fname; a.click();
    });

    updateProgress(100,'Done!');
    convertedSection.classList.remove('hidden');
    progressArea.classList.add('hidden');
    showToast(`ODS created — ${frames.length} pages, ${sheetCount} sheet(s), ${sizeStr}`);

  }catch(err){
    console.error(err);
    showToast('Conversion failed: '+err.message,true);
    progressArea.classList.add('hidden');
  }finally{
    convertBtn.disabled=false;
  }
});

document.getElementById('convertAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null; pagesData=[]; currentFile=null;
  uploadAreaWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  convertedSection.classList.add('hidden');
  pageGrid.innerHTML=''; resultArea.innerHTML='';
  document.querySelector('.editor-layout').classList.remove('hidden');
  if(sortableInstance){sortableInstance.destroy();sortableInstance=null;}
  showToast('Ready for new PDF file');
});

showToast('PDF to ODS converter is ready');