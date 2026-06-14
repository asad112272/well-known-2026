
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null, currentFile=null;
let allImages=[]; // {id, pageNum, dataUrl, w, h, name, selected}
let pageImageMap={}; // pageNum -> [image indices]
let currentFilterPage='all';

function showToast(msg,isErr=false){
  document.querySelectorAll('.toast-message').forEach(t=>t.remove());
  const t=document.createElement('div');t.className='toast-message';
  t.innerHTML=`${isErr?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);setTimeout(()=>t.remove(),4000);
}
function updateProgress(pct,msg){
  const c=163.36,r=22,circ=2*Math.PI*r;
  document.querySelector('.progress-circle .fill').style.strokeDashoffset=c-(pct/100)*c;
  document.getElementById('progressPercent').textContent=`${Math.round(pct)}%`;
  if(msg)document.getElementById('progressMsg').textContent=msg;
}
function fmtExt(mime){
  return mime==='image/jpeg'?'jpg':mime==='image/webp'?'webp':'png';
}
function updateSelCount(){
  const sel=allImages.filter(i=>i.selected).length;
  document.getElementById('selectedImgCount').textContent=sel;
  document.getElementById('selLabel').textContent=`${sel} selected`;
  document.getElementById('dlSelectedBtn').disabled=sel===0;
}

// ── Page strip ────────────────────────────────────────────────────────────────
function buildPageStrip(){
  const strip=document.getElementById('pageStrip');strip.innerHTML='';
  const allChip=document.createElement('div');
  allChip.className='page-chip active-chip';allChip.dataset.pg='all';
  allChip.innerHTML=`<i class="fas fa-th"></i> All Pages <span class="chip-count">${allImages.length}</span>`;
  allChip.addEventListener('click',()=>filterByPage('all'));
  strip.appendChild(allChip);

  for(let i=1;i<=pdfDoc.numPages;i++){
    const imgs=(pageImageMap[i]||[]).length;
    const chip=document.createElement('div');
    chip.className='page-chip';chip.dataset.pg=i;
    chip.innerHTML=`<i class="fas fa-file"></i> Page ${i} <span class="chip-count">${imgs}</span>`;
    chip.addEventListener('click',()=>filterByPage(i));
    strip.appendChild(chip);
  }
}
function filterByPage(pg){
  currentFilterPage=pg;
  document.querySelectorAll('.page-chip').forEach(c=>c.classList.toggle('active-chip',String(c.dataset.pg)===String(pg)));
  renderGrid();
}

// ── Image grid ────────────────────────────────────────────────────────────────
function renderGrid(){
  const grid=document.getElementById('imgGrid');
  const visible=currentFilterPage==='all'?allImages:allImages.filter(i=>i.pageNum===currentFilterPage);

  if(!visible.length){
    grid.innerHTML=`<div class="empty-state"><i class="fas fa-search"></i><p>No images found on ${currentFilterPage==='all'?'any page':`page ${currentFilterPage}`}</p></div>`;
    return;
  }

  grid.innerHTML='';
  visible.forEach(img=>{
    const card=document.createElement('div');
    card.className='img-card'+(img.selected?' selected':'');
    card.innerHTML=`
      <div class="img-wrap"><img src="${img.dataUrl}" alt="${img.name}" loading="lazy"></div>
      <div class="img-info">
        <div class="img-name">${img.name}</div>
        <div class="img-dims">${img.w}×${img.h}px · p${img.pageNum}</div>
      </div>
      <div class="check-mark"><i class="fas fa-check"></i></div>
      <div class="dl-overlay" data-id="${img.id}"><i class="fas fa-download"></i> Download</div>`;

    card.addEventListener('click',e=>{
      if(e.target.closest('.dl-overlay'))return;
      img.selected=!img.selected;
      card.classList.toggle('selected',img.selected);
      updateSelCount();
    });
    card.querySelector('.dl-overlay').addEventListener('click',e=>{
      e.stopPropagation();
      downloadSingle(img);
    });
    grid.appendChild(card);
  });
  document.getElementById('totalImgCount').textContent=allImages.length;
  updateSelCount();
}

function downloadSingle(img){
  const a=document.createElement('a');a.href=img.dataUrl;a.download=img.name;a.click();
}

// ── Select / deselect all ─────────────────────────────────────────────────────
document.getElementById('selectAllImgBtn').addEventListener('click',()=>{
  const visible=currentFilterPage==='all'?allImages:allImages.filter(i=>i.pageNum===currentFilterPage);
  visible.forEach(i=>i.selected=true);renderGrid();
});
document.getElementById('deselectAllImgBtn').addEventListener('click',()=>{
  const visible=currentFilterPage==='all'?allImages:allImages.filter(i=>i.pageNum===currentFilterPage);
  visible.forEach(i=>i.selected=false);renderGrid();
});

// ── ZIP download ──────────────────────────────────────────────────────────────
async function buildZip(imgs){
  const zip=new JSZip();
  imgs.forEach(img=>{
    const b64=img.dataUrl.split(',')[1];
    zip.file(img.name,b64,{base64:true});
  });
  return await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
}

document.getElementById('dlSelectedBtn').addEventListener('click',async()=>{
  const sel=allImages.filter(i=>i.selected);
  if(!sel.length)return;
  const btn=document.getElementById('dlSelectedBtn');
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span> Zipping...';
  const blob=await buildZip(sel);
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;
  a.download=currentFile.name.replace(/\.pdf$/i,'_images_selected.zip');a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  btn.disabled=false;btn.innerHTML='<i class="fas fa-download"></i> Download Selected (ZIP)';
  showToast(`Downloaded ${sel.length} images as ZIP`);
});

document.getElementById('dlAllBtn').addEventListener('click',async()=>{
  if(!allImages.length)return;
  const btn=document.getElementById('dlAllBtn');
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span> Zipping...';
  const blob=await buildZip(allImages);
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;
  a.download=currentFile.name.replace(/\.pdf$/i,'_images_all.zip');a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  btn.disabled=false;btn.innerHTML='<i class="fas fa-file-archive"></i> Download All (ZIP)';
  showToast(`Downloaded all ${allImages.length} images as ZIP`);
});

// ── Core extraction ───────────────────────────────────────────────────────────
// Strategy: render full page at high res, then use PDF.js operator list to
// find image transform matrices and extract each image region via canvas clipping.
async function extractImagesFromPage(pdfPage, pageNum, scale, fmt, minSize, mode){
  const vp=pdfPage.getViewport({scale});
  const pgCanvas=document.createElement('canvas');
  pgCanvas.width=vp.width; pgCanvas.height=vp.height;
  const pgCtx=pgCanvas.getContext('2d');
  pgCtx.fillStyle='white'; pgCtx.fillRect(0,0,vp.width,vp.height);
  await pdfPage.render({canvasContext:pgCtx,viewport:vp}).promise;

  const ext=fmtExt(fmt);
  const results=[];

  if(mode==='fullpage'){
    // Just export the whole page as one image
    const dataUrl=pgCanvas.toDataURL(fmt,0.92);
    results.push({dataUrl,w:vp.width,h:vp.height,name:`page_${pageNum}_full.${ext}`});
    return results;
  }

  // Smart region mode: use operator list to find image paint commands
  try{
    const ops=await pdfPage.getOperatorList();
    const OPS=pdfjsLib.OPS;
    const transformStack=[];
    let currentTransform=[1,0,0,1,0,0];

    // Walk operators to find paintImageXObject calls and their transforms
    const imageRegions=[];

    for(let k=0;k<ops.fnArray.length;k++){
      const fn=ops.fnArray[k];
      const args=ops.argsArray[k];

      if(fn===OPS.save){
        transformStack.push([...currentTransform]);
      } else if(fn===OPS.restore){
        if(transformStack.length)currentTransform=transformStack.pop();
      } else if(fn===OPS.transform){
        // Multiply current transform by args [a,b,c,d,e,f]
        const [a,b,c,d,e,f]=args;
        const [ta,tb,tc,td,te,tf]=currentTransform;
        currentTransform=[
          ta*a+tc*b, tb*a+td*b,
          ta*c+tc*d, tb*c+td*d,
          ta*e+tc*f+te, tb*e+td*f+tf
        ];
      } else if(fn===OPS.paintImageXObject||fn===OPS.paintInlineImageXObject||fn===OPS.paintImageMaskXObject){
        // Image is painted in a 1×1 unit square; transform tells us where/how big
        const [a,b,c,d,e,f]=[...currentTransform];
        // Scale to viewport
        const sx=vp.scale||scale;
        const x=e*sx, y=vp.height-(f*sx), w=Math.sqrt(a*a+b*b)*sx, h=Math.sqrt(c*c+d*d)*sx;
        imageRegions.push({x:Math.round(x),y:Math.round(y-h),w:Math.round(w),h:Math.round(h)});
      }
    }

    // Deduplicate and filter small images
    const seen=new Set();
    const filtered=imageRegions.filter(r=>{
      if(r.w<minSize||r.h<minSize)return false;
      const key=`${Math.round(r.x/10)*10}_${Math.round(r.y/10)*10}_${Math.round(r.w/10)*10}_${Math.round(r.h/10)*10}`;
      if(seen.has(key))return false;
      seen.add(key);return true;
    });

    // Extract each region
    filtered.forEach((r,idx)=>{
      const outCanvas=document.createElement('canvas');
      outCanvas.width=Math.max(1,r.w); outCanvas.height=Math.max(1,r.h);
      const ctx=outCanvas.getContext('2d');
      ctx.drawImage(pgCanvas,r.x,r.y,r.w,r.h,0,0,r.w,r.h);
      const dataUrl=outCanvas.toDataURL(fmt,0.92);
      results.push({dataUrl,w:r.w,h:r.h,name:`page_${pageNum}_img_${idx+1}.${ext}`});
    });

    // Fallback: if no image ops found, do a content-aware scan
    if(!results.length){
      const regions=detectImageRegions(pgCanvas,minSize);
      regions.forEach((r,idx)=>{
        const outCanvas=document.createElement('canvas');
        outCanvas.width=r.w; outCanvas.height=r.h;
        outCanvas.getContext('2d').drawImage(pgCanvas,r.x,r.y,r.w,r.h,0,0,r.w,r.h);
        const dataUrl=outCanvas.toDataURL(fmt,0.92);
        results.push({dataUrl,w:r.w,h:r.h,name:`page_${pageNum}_region_${idx+1}.${ext}`});
      });
    }
  }catch(e){
    // Fallback to full page if operator list fails
    const dataUrl=pgCanvas.toDataURL(fmt,0.92);
    results.push({dataUrl,w:vp.width,h:vp.height,name:`page_${pageNum}_render.${ext}`});
  }

  return results;
}

// Fallback: simple colour-variance based region detector
function detectImageRegions(canvas,minSize){
  const ctx=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height;
  // Sample grid to find non-white blocks
  const cellW=Math.max(20,Math.floor(W/40)),cellH=Math.max(20,Math.floor(H/40));
  const cols=Math.floor(W/cellW),rows=Math.floor(H/cellH);
  const occupied=[];
  for(let r=0;r<rows;r++){
    occupied[r]=[];
    for(let c=0;c<cols;c++){
      const data=ctx.getImageData(c*cellW,r*cellH,cellW,cellH).data;
      let nonWhite=0;
      for(let i=0;i<data.length;i+=4){
        if(data[i]<240||data[i+1]<240||data[i+2]<240)nonWhite++;
      }
      occupied[r][c]=nonWhite>(cellW*cellH*0.05);
    }
  }
  // Find bounding boxes of connected occupied regions (simple flood)
  const visited=Array.from({length:rows},()=>Array(cols).fill(false));
  const regions=[];
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      if(occupied[r][c]&&!visited[r][c]){
        let minR=r,maxR=r,minC=c,maxC=c;
        const queue=[[r,c]];visited[r][c]=true;
        while(queue.length){
          const[cr,cc]=queue.pop();
          minR=Math.min(minR,cr);maxR=Math.max(maxR,cr);minC=Math.min(minC,cc);maxC=Math.max(maxC,cc);
          [[0,1],[1,0],[0,-1],[-1,0]].forEach(([dr,dc])=>{
            const nr=cr+dr,nc=cc+dc;
            if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&occupied[nr][nc]&&!visited[nr][nc]){visited[nr][nc]=true;queue.push([nr,nc]);}
          });
        }
        const x=minC*cellW,y=minR*cellH;
        const w=Math.min((maxC-minC+1)*cellW,W-x);
        const h=Math.min((maxR-minR+1)*cellH,H-y);
        if(w>=minSize&&h>=minSize)regions.push({x,y,w,h});
      }
    }
  }
  return regions.slice(0,20); // cap at 20 regions
}

// ── Main extract handler ──────────────────────────────────────────────────────
document.getElementById('extractBtn').addEventListener('click',async()=>{
  if(!pdfDoc)return;
  const scale=parseFloat(document.getElementById('scaleSelect').value);
  const fmt=document.getElementById('fmtSelect').value;
  const minSize=parseInt(document.getElementById('minSizeSelect').value);
  const mode=document.getElementById('modeSelect').value;
  const ext=fmtExt(fmt);

  const btn=document.getElementById('extractBtn');
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span> Extracting...';
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('summaryCard').classList.add('hidden');
  allImages=[];pageImageMap={};

  updateProgress(0,'Starting extraction...');

  try{
    for(let i=1;i<=pdfDoc.numPages;i++){
      updateProgress(Math.round((i/pdfDoc.numPages)*95),`Scanning page ${i} of ${pdfDoc.numPages}...`);
      const page=await pdfDoc.getPage(i);
      const imgs=await extractImagesFromPage(page,i,scale,fmt,minSize,mode);
      pageImageMap[i]=[];
      imgs.forEach(img=>{
        const id=allImages.length;
        allImages.push({...img,id,pageNum:i,selected:false});
        pageImageMap[i].push(id);
      });
    }

    updateProgress(100,'Done!');
    document.getElementById('progressArea').classList.add('hidden');

    // Summary
    document.getElementById('sumTotal').textContent=`${allImages.length} images`;
    document.getElementById('sumPages').textContent=`${pdfDoc.numPages} pages`;
    document.getElementById('sumFmt').textContent=ext.toUpperCase();
    document.getElementById('sumScale').textContent=`${scale}×`;
    document.getElementById('summaryCard').classList.remove('hidden');

    document.getElementById('dlAllBtn').disabled=allImages.length===0;
    document.getElementById('totalImgCount').textContent=allImages.length;

    buildPageStrip();
    renderGrid();
    showToast(`Found ${allImages.length} image${allImages.length!==1?'s':''} across ${pdfDoc.numPages} pages`);
  }catch(err){
    console.error(err);
    showToast('Extraction failed: '+err.message,true);
    document.getElementById('progressArea').classList.add('hidden');
  }finally{
    btn.disabled=false;btn.innerHTML='<i class="fas fa-magic"></i> Extract All Pages';
  }
});

// ── Load PDF ──────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('fileNameDisplay').textContent=file.name;
  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  document.getElementById('pageCountDisplay').textContent=pdfDoc.numPages;
  allImages=[];pageImageMap={};

  // Build initial page strip (no images yet)
  const strip=document.getElementById('pageStrip');strip.innerHTML='';
  const allChip=document.createElement('div');
  allChip.className='page-chip active-chip';allChip.dataset.pg='all';
  allChip.innerHTML=`<i class="fas fa-th"></i> All Pages <span class="chip-count">0</span>`;
  strip.appendChild(allChip);
  for(let i=1;i<=pdfDoc.numPages;i++){
    const chip=document.createElement('div');chip.className='page-chip';chip.dataset.pg=i;
    chip.innerHTML=`<i class="fas fa-file"></i> Page ${i} <span class="chip-count">0</span>`;
    strip.appendChild(chip);
  }

  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  document.getElementById('imgGrid').innerHTML=`<div class="empty-state"><i class="fas fa-magic"></i><p>Click <strong>Extract All Pages</strong> to scan for images</p></div>`;
  showToast(`Loaded ${pdfDoc.numPages} page(s) — click Extract to find images`);
}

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

document.getElementById('newFileBtn').addEventListener('click',()=>{
  pdfDoc=null;currentFile=null;allImages=[];pageImageMap={};
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('summaryCard').classList.add('hidden');
  document.getElementById('progressArea').classList.add('hidden');
  showToast('Ready for new PDF file');
});

showToast('PDF image extractor ready — drop a PDF to begin');