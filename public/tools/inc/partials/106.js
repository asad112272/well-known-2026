
let files=[]; // {id, file, name, customName, size}
let nextId=0;
let dragSrcId=null;
let outputBlob=null;

// ── Helpers ───────────────────────────────────────────────────────────────────
function showToast(msg,isErr=false){
  document.querySelectorAll('.toast-message').forEach(t=>t.remove());
  const t=document.createElement('div');t.className='toast-message';
  t.innerHTML=`${isErr?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);setTimeout(()=>t.remove(),4000);
}
function formatBytes(b){
  if(b<1024)return b+' B';
  if(b<1048576)return (b/1024).toFixed(1)+' KB';
  return (b/1048576).toFixed(2)+' MB';
}
function updateProgress(pct,label,sub){
  document.getElementById('progFill').style.width=`${pct}%`;
  if(label)document.getElementById('progLabel').textContent=label;
  if(sub!==undefined)document.getElementById('progSub').textContent=sub;
}

// ── File management ───────────────────────────────────────────────────────────
function addFiles(newFiles){
  let added=0;
  Array.from(newFiles).forEach(f=>{
    if(!f.name.toLowerCase().endsWith('.pdf')){showToast(`${f.name} is not a PDF — skipped`,true);return;}
    // Deduplicate by name+size
    if(files.some(x=>x.file.name===f.name&&x.file.size===f.size))return;
    files.push({id:nextId++,file:f,name:f.name,customName:f.name,size:f.size});
    added++;
  });
  if(added)renderAll();
  if(added)showToast(`Added ${added} file${added!==1?'s':''}`);
}

function removeFile(id){
  files=files.filter(f=>f.id!==id);
  renderAll();
}

function renderAll(){
  const hasFiles=files.length>0;
  document.getElementById('fileListWrap').classList.toggle('hidden',!hasFiles);
  document.getElementById('settingsRow').classList.toggle('hidden',!hasFiles);
  document.getElementById('actionBar').classList.toggle('hidden',!hasFiles);
  document.getElementById('dropZone').classList.toggle('has-files',hasFiles);

  if(hasFiles){
    document.getElementById('dropZone').innerHTML=`
      <i class="fas fa-check-circle" style="font-size:2rem;color:#dc2626;margin-bottom:.5rem"></i>
      <div class="dz-title" style="font-size:.95rem">${files.length} PDF${files.length!==1?'s':''} ready</div>
      <div class="dz-sub">Drop more files here to add them</div>`;
  } else {
    document.getElementById('dropZone').innerHTML=`
      <i class="fas fa-file-pdf dz-icon"></i>
      <div class="dz-title">Drop PDF files here</div>
      <div class="dz-sub">Drag &amp; drop multiple PDFs • Click to browse</div>
      <button id="browseBtn" class="btn-browse"><i class="fas fa-folder-open"></i> Browse Files</button>
      <input type="file" id="fileInput" accept=".pdf" multiple style="display:none">`;
    document.getElementById('browseBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
    document.getElementById('fileInput').addEventListener('change',e=>addFiles(e.target.files));
  }

  renderFileList();
  updateSummary();
  updateFolderPreview();
}

function renderFileList(){
  const list=document.getElementById('fileList');
  list.innerHTML='';
  document.getElementById('fileCountPill').textContent=`${files.length} file${files.length!==1?'s':''}`;

  files.forEach((f,idx)=>{
    const row=document.createElement('div');
    row.className='file-row';
    row.dataset.id=f.id;
    row.draggable=true;
    row.innerHTML=`
      <i class="fas fa-grip-vertical drag-handle" title="Drag to reorder"></i>
      <i class="fas fa-file-pdf file-icon"></i>
      <div class="file-details">
        <div class="file-name" id="fn-${f.id}">${escHtml(f.customName)}</div>
        <div class="file-size">${formatBytes(f.size)}</div>
        <div class="file-order">#${idx+1} in archive</div>
      </div>
      <button class="list-btn" title="Rename" data-rename="${f.id}" style="padding:5px 8px"><i class="fas fa-pen"></i></button>
      <button class="rm-btn" title="Remove" data-rm="${f.id}"><i class="fas fa-times"></i></button>`;

    row.querySelector(`[data-rm="${f.id}"]`).addEventListener('click',()=>removeFile(f.id));
    row.querySelector(`[data-rename="${f.id}"]`).addEventListener('click',()=>startRename(f.id));

    // Drag to reorder
    row.addEventListener('dragstart',e=>{dragSrcId=f.id;row.classList.add('dragging-row');e.dataTransfer.effectAllowed='move';});
    row.addEventListener('dragend',()=>{row.classList.remove('dragging-row');document.querySelectorAll('.file-row').forEach(r=>r.classList.remove('drag-over-row'));});
    row.addEventListener('dragover',e=>{e.preventDefault();if(f.id!==dragSrcId)row.classList.add('drag-over-row');});
    row.addEventListener('dragleave',()=>row.classList.remove('drag-over-row'));
    row.addEventListener('drop',e=>{
      e.preventDefault();row.classList.remove('drag-over-row');
      if(dragSrcId===null||dragSrcId===f.id)return;
      const fromIdx=files.findIndex(x=>x.id===dragSrcId);
      const toIdx=files.findIndex(x=>x.id===f.id);
      if(fromIdx<0||toIdx<0)return;
      const [moved]=files.splice(fromIdx,1);files.splice(toIdx,0,moved);
      renderAll();
    });

    list.appendChild(row);
  });
}

function startRename(id){
  const f=files.find(x=>x.id===id);if(!f)return;
  const nameEl=document.getElementById(`fn-${id}`);
  const baseName=f.customName.replace(/\.pdf$/i,'');
  nameEl.innerHTML=`<input class="rename-input" value="${escHtml(baseName)}" id="ri-${id}">`;
  const inp=document.getElementById(`ri-${id}`);
  inp.focus();inp.select();
  inp.addEventListener('blur',()=>finishRename(id));
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')finishRename(id);if(e.key==='Escape'){f.customName=f.file.name;renderFileList();}});
}
function finishRename(id){
  const f=files.find(x=>x.id===id);if(!f)return;
  const inp=document.getElementById(`ri-${id}`);if(!inp)return;
  let val=inp.value.trim()||f.file.name.replace(/\.pdf$/i,'');
  if(!val.toLowerCase().endsWith('.pdf'))val+='.pdf';
  f.customName=val;
  renderFileList();
  updateFolderPreview();
}
function escHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function updateSummary(){
  document.getElementById('sumFiles').textContent=files.length;
  const total=files.reduce((a,f)=>a+f.size,0);
  document.getElementById('sumSize').textContent=formatBytes(total);
  document.getElementById('archiveName').value=document.getElementById('archiveName').value||'my_pdfs';
}

function getArchivePath(f,idx,mode){
  const name=document.getElementById('preserveNames').checked?f.customName:`file_${String(idx+1).padStart(3,'0')}.pdf`;
  if(mode==='flat')return name;
  if(mode==='single')return `pdfs/${name}`;
  if(mode==='grouped'){
    const letter=f.customName[0].toUpperCase().replace(/[^A-Z]/g,'#');
    return `${letter}/${name}`;
  }
  if(mode==='numbered'){
    const folder=Math.floor(idx/10)+1;
    return `folder_${String(folder).padStart(2,'0')}/${name}`;
  }
  return name;
}

function updateFolderPreview(){
  const mode=document.getElementById('folderMode').value;
  const archiveName=(document.getElementById('archiveName').value||'my_pdfs').replace(/\.zip$/i,'');
  const lines=[`<span class="dir">📦 ${escHtml(archiveName)}.zip</span>`];
  if(document.getElementById('addIndex').checked)lines.push(`<span class="file">  📄 index.txt</span>`);
  const shown=files.slice(0,8);
  shown.forEach((f,i)=>{
    const path=getArchivePath(f,i,mode);
    const parts=path.split('/');
    if(parts.length>1){
      lines.push(`<span class="dir">  📁 ${escHtml(parts[0])}/</span>`);
      lines.push(`<span class="file">    📄 ${escHtml(parts[1])}</span>`);
    } else {
      lines.push(`<span class="file">  📄 ${escHtml(parts[0])}</span>`);
    }
  });
  if(files.length>8)lines.push(`<span class="file" style="color:#9ca3af">  ... and ${files.length-8} more</span>`);
  document.getElementById('folderPreview').innerHTML=lines.join('\n');
}

['folderMode','addIndex','preserveNames'].forEach(id=>{
  document.getElementById(id).addEventListener('change',updateFolderPreview);
});
document.getElementById('archiveName').addEventListener('input',updateFolderPreview);

// ── Sort ──────────────────────────────────────────────────────────────────────
document.getElementById('sortNameBtn').addEventListener('click',()=>{
  files.sort((a,b)=>a.customName.localeCompare(b.customName));renderAll();showToast('Sorted A–Z');
});
document.getElementById('sortSizeBtn').addEventListener('click',()=>{
  files.sort((a,b)=>b.size-a.size);renderAll();showToast('Sorted by size (largest first)');
});
document.getElementById('clearAllBtn').addEventListener('click',()=>{files=[];renderAll();showToast('Cleared all files');});

// ── Add more ──────────────────────────────────────────────────────────────────
document.getElementById('addMoreBtn').addEventListener('click',()=>{
  const inp=document.createElement('input');inp.type='file';inp.accept='.pdf';inp.multiple=true;
  inp.addEventListener('change',e=>addFiles(e.target.files));inp.click();
});

// ── Pack ──────────────────────────────────────────────────────────────────────
document.getElementById('packBtn').addEventListener('click',async()=>{
  if(!files.length){showToast('Add some PDF files first',true);return;}
  const btn=document.getElementById('packBtn');
  btn.disabled=true;btn.innerHTML=`<span class="spinner"></span> Packing...`;
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultCard').classList.add('hidden');

  const mode=document.getElementById('folderMode').value;
  const level=parseInt(document.getElementById('compressionLevel').value);
  const addIdx=document.getElementById('addIndex').checked;
  const addTs=document.getElementById('addTimestamp').checked;
  let archiveName=document.getElementById('archiveName').value.trim().replace(/\.zip$/i,'')||'my_pdfs';
  if(addTs){
    const now=new Date();
    archiveName+=`_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
  }

  const compression=level===0?'STORE':'DEFLATE';
  const zip=new JSZip();

  // Build index
  if(addIdx){
    const lines=[`Archive: ${archiveName}.zip`,`Created: ${new Date().toISOString()}`,`Files: ${files.length}`,``,`File listing:`];
    files.forEach((f,i)=>{const path=getArchivePath(f,i,mode);lines.push(`  ${i+1}. ${path} (${formatBytes(f.size)})`);});
    zip.file('index.txt',lines.join('\n'));
  }

  // Add PDFs
  const origTotal=files.reduce((a,f)=>a+f.size,0);
  for(let i=0;i<files.length;i++){
    const f=files[i];
    updateProgress(Math.round(((i+1)/files.length)*88),`Adding file ${i+1} of ${files.length}...`,f.customName);
    const path=getArchivePath(f,i,mode);
    const buf=await f.file.arrayBuffer();
    zip.file(path,buf,{compression,compressionOptions:{level}});
    await new Promise(r=>setTimeout(r,0)); // yield UI
  }

  updateProgress(92,'Compressing archive...');
  await new Promise(r=>setTimeout(r,50));

  try{
    outputBlob=await zip.generateAsync({
      type:'blob',
      mimeType:'application/zip',
      compression,
      compressionOptions:{level},
      platform:'UNIX'
    },metadata=>{
      updateProgress(92+Math.round(metadata.percent*0.08),'Compressing...',`${Math.round(metadata.percent)}%`);
    });

    updateProgress(100,'Done!');
    document.getElementById('progressArea').classList.add('hidden');

    // Result
    const saved=Math.max(0,origTotal-outputBlob.size);
    const savedPct=origTotal>0?((saved/origTotal)*100).toFixed(1):0;

    const resFiles=document.getElementById('resultFiles');
    resFiles.innerHTML='';
    files.slice(0,6).forEach(f=>{
      resFiles.innerHTML+=`<div class="res-file-card"><i class="fas fa-file-pdf"></i><div class="res-info"><div class="res-name">${escHtml(f.customName)}</div><div class="res-size">${formatBytes(f.size)}</div></div></div>`;
    });
    if(files.length>6)resFiles.innerHTML+=`<div class="res-file-card" style="justify-content:center;color:#9ca3af;font-size:.78rem">+${files.length-6} more</div>`;

    document.getElementById('resPacked').textContent=`${files.length} files`;
    document.getElementById('resOrigSize').textContent=formatBytes(origTotal);
    document.getElementById('resZipSize').textContent=formatBytes(outputBlob.size);
    document.getElementById('resSaved').textContent=saved>0?`${formatBytes(saved)} (${savedPct}%)`:'—';
    document.getElementById('resLevel').textContent=level===0?'Store only':`DEFLATE Level ${level}`;
    document.getElementById('resultCard').classList.remove('hidden');

    showToast(`Packed ${files.length} files → ${formatBytes(outputBlob.size)}`);
  }catch(err){
    console.error(err);showToast('Packing failed: '+err.message,true);
    document.getElementById('progressArea').classList.add('hidden');
  }finally{
    btn.disabled=false;btn.innerHTML='<i class="fas fa-file-archive"></i> Create ZIP Archive';
  }
});

// ── Download ──────────────────────────────────────────────────────────────────
document.getElementById('dlBtn').addEventListener('click',()=>{
  if(!outputBlob)return;
  const addTs=document.getElementById('addTimestamp').checked;
  let archiveName=document.getElementById('archiveName').value.trim().replace(/\.zip$/i,'')||'my_pdfs';
  if(addTs){
    const now=new Date();
    archiveName+=`_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
  }
  const url=URL.createObjectURL(outputBlob);
  const a=document.createElement('a');a.href=url;a.download=`${archiveName}.zip`;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  showToast('ZIP downloaded');
});

document.getElementById('packAnotherBtn').addEventListener('click',()=>{
  outputBlob=null;
  document.getElementById('resultCard').classList.add('hidden');
  document.getElementById('progressArea').classList.add('hidden');
  showToast('Ready — add more files or adjust settings');
});

document.getElementById('resetBtn').addEventListener('click',()=>{
  files=[];outputBlob=null;renderAll();
  document.getElementById('resultCard').classList.add('hidden');
  document.getElementById('progressArea').classList.add('hidden');
  showToast('Reset — ready for new files');
});

// ── Drop zone events ──────────────────────────────────────────────────────────
const dz=document.getElementById('dropZone');
dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag-over');});
dz.addEventListener('dragleave',()=>dz.classList.remove('drag-over'));
dz.addEventListener('drop',e=>{
  e.preventDefault();dz.classList.remove('drag-over');
  if(e.dataTransfer.files.length)addFiles(e.dataTransfer.files);
});
document.getElementById('browseBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change',e=>addFiles(e.target.files));

showToast('PDF to ZIP tool ready — drop your PDFs to begin');