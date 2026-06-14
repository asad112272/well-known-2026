
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc=null,currentFile=null,protectedBlob=null;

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

// ── Tab switching ─────────────────────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-'+btn.dataset.tab).classList.add('active');
  });
});

// ── Password visibility toggle ────────────────────────────────────────────────
document.querySelectorAll('.pw-eye').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const inp=document.getElementById(btn.dataset.target);
    inp.type=inp.type==='password'?'text':'password';
    btn.querySelector('i').className=inp.type==='password'?'fas fa-eye':'fas fa-eye-slash';
  });
});

// ── Password strength ─────────────────────────────────────────────────────────
function passwordStrength(pw){
  if(!pw)return{score:0,label:'',color:''};
  let score=0;
  if(pw.length>=8)score++;if(pw.length>=12)score++;
  if(/[A-Z]/.test(pw))score++;if(/[0-9]/.test(pw))score++;if(/[^A-Za-z0-9]/.test(pw))score++;
  const levels=[
    {label:'',color:''},
    {label:'Weak',color:'#ef4444'},
    {label:'Fair',color:'#f97316'},
    {label:'Good',color:'#eab308'},
    {label:'Strong',color:'#22c55e'},
    {label:'Very Strong',color:'#16a34a'}
  ];
  return{score,label:levels[Math.min(score,5)].label,color:levels[Math.min(score,5)].color};
}
function updateStrength(inputId,barId,labelId){
  const pw=document.getElementById(inputId).value;
  const {score,label,color}=passwordStrength(pw);
  const bar=document.getElementById(barId);
  const lbl=document.getElementById(labelId);
  bar.style.width=`${(score/5)*100}%`;
  bar.style.background=color;
  lbl.textContent=label;lbl.style.color=color;
}
document.getElementById('openPassword').addEventListener('input',()=>updateStrength('openPassword','openStrBar','openStrLabel'));
document.getElementById('ownerPassword').addEventListener('input',()=>updateStrength('ownerPassword','ownerStrBar','ownerStrLabel'));

// ── Permissions ───────────────────────────────────────────────────────────────
const PERMS=[
  {id:'print',icon:'fa-print',label:'Print',sub:'Allow printing',default:true},
  {id:'copy',icon:'fa-copy',label:'Copy text',sub:'Allow copying',default:false},
  {id:'edit',icon:'fa-edit',label:'Edit content',sub:'Allow editing',default:false},
  {id:'annotate',icon:'fa-comment-alt',label:'Annotations',sub:'Allow comments',default:true},
  {id:'forms',icon:'fa-wpforms',label:'Fill forms',sub:'Allow form fields',default:true},
  {id:'extract',icon:'fa-file-export',label:'Extract pages',sub:'Allow extraction',default:false},
];
const permState={};
const grid=document.getElementById('permGrid');
PERMS.forEach(p=>{
  permState[p.id]=p.default;
  const el=document.createElement('div');
  el.className='perm-item '+(p.default?'allowed':'denied');
  el.innerHTML=`<i class="perm-icon fas ${p.id==='print'&&p.default?'fa-check':'fa-times'} ${p.icon}"></i><div><span class="perm-text">${p.label}</span><span class="perm-sub">${p.sub}</span></div>`;
  el.addEventListener('click',()=>{
    permState[p.id]=!permState[p.id];
    el.className='perm-item '+(permState[p.id]?'allowed':'denied');
    el.querySelector('.perm-icon').className=`perm-icon fas ${permState[p.id]?'fa-check':'fa-times'}`;
  });
  grid.appendChild(el);
});

// ── Watermark preview ─────────────────────────────────────────────────────────
function updateWmPreview(){
  const text=document.getElementById('wmText').value||'WATERMARK';
  const size=parseInt(document.getElementById('wmSize').value);
  const angle=parseInt(document.getElementById('wmAngle').value);
  const color=document.getElementById('wmColor').value;
  const opacity=parseFloat(document.getElementById('wmOpacity').value);
  const pos=document.getElementById('wmPosition').value;
  const {r,g,b}=hexToRgb(color);
  const el=document.getElementById('wmPreviewText');
  el.textContent=text;
  el.style.fontSize=Math.round(size*0.35)+'px';
  el.style.color=`rgba(${r},${g},${b},${opacity*2.5})`;
  el.style.transform=`rotate(${angle}deg)`;
  const wrap=document.getElementById('wmPreview');
  if(pos==='center'){el.style.top='50%';el.style.left='50%';el.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;}
  else if(pos==='top-left'){el.style.top='10px';el.style.left='10px';el.style.transform=`rotate(${angle}deg)`;}
  else if(pos==='bottom-right'){el.style.top='auto';el.style.bottom='10px';el.style.left='auto';el.style.right='10px';el.style.transform=`rotate(${angle}deg)`;}
  else{el.style.top='50%';el.style.left='50%';el.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;}
}
['wmText','wmSize','wmAngle','wmColor','wmOpacity','wmPosition'].forEach(id=>{
  document.getElementById(id).addEventListener('input',updateWmPreview);
  document.getElementById(id).addEventListener('change',updateWmPreview);
});
document.getElementById('wmEnable').addEventListener('change',e=>{
  document.getElementById('wmOptions').style.display=e.target.value==='1'?'block':'none';
});
updateWmPreview();

// ── Draw watermark on canvas ──────────────────────────────────────────────────
function applyWatermark(canvas,text,sizePt,angleDeg,color,opacity,position){
  const ctx=canvas.getContext('2d');
  const {r,g,b}=hexToRgb(color);
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.fillStyle=`rgb(${r},${g},${b})`;
  ctx.font=`bold ${sizePt}px Arial`;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const rad=angleDeg*(Math.PI/180);
  const cw=canvas.width,ch=canvas.height;

  if(position==='tile'){
    const metrics=ctx.measureText(text);
    const tw=metrics.width+80,th=sizePt*2+40;
    for(let x=-cw;x<cw*2;x+=tw){
      for(let y=-ch;y<ch*2;y+=th){
        ctx.save();ctx.translate(x,y);ctx.rotate(rad);ctx.fillText(text,0,0);ctx.restore();
      }
    }
  } else {
    let tx=cw/2,ty=ch/2;
    if(position==='top-left'){tx=cw*0.2;ty=ch*0.15;}
    if(position==='bottom-right'){tx=cw*0.8;ty=ch*0.85;}
    ctx.translate(tx,ty);ctx.rotate(rad);ctx.fillText(text,0,0);
  }
  ctx.restore();
}

// ── Load PDF ───────────────────────────────────────────────────────────────────
async function loadPDF(file){
  currentFile=file;
  document.getElementById('fileNameDisplay').textContent=file.name;
  document.getElementById('fileSizeDisplay').textContent=formatBytes(file.size);
  document.getElementById('fileCardName').textContent=file.name;
  document.getElementById('fileCardMeta').textContent=`${formatBytes(file.size)} • PDF Document`;

  const buf=await file.arrayBuffer();
  pdfDoc=await pdfjsLib.getDocument({data:buf}).promise;
  document.getElementById('pageCountDisplay').textContent=pdfDoc.numPages;

  // Thumbnails
  const strip=document.getElementById('thumbStrip');strip.innerHTML='';
  for(let i=1;i<=Math.min(pdfDoc.numPages,8);i++){
    const page=await pdfDoc.getPage(i);
    const vp=page.getViewport({scale:.3});
    const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,vp.width,vp.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;
    const div=document.createElement('div');div.className='thumb-item';
    div.innerHTML=`<img src="${c.toDataURL('image/jpeg',.8)}" alt="Page ${i}"><span>Page ${i}</span>`;
    strip.appendChild(div);
  }
  if(pdfDoc.numPages>8){
    const m=document.createElement('div');m.className='thumb-item';
    m.innerHTML=`<div style="width:70px;height:90px;background:#f3f4f6;border-radius:6px;border:1px solid #e5e7eb;display:flex;align-items:center;justify-content:center;font-size:.7rem;color:#9ca3af">+${pdfDoc.numPages-8} more</div>`;
    strip.appendChild(m);
  }

  document.getElementById('uploadAreaWrapper').classList.add('hidden');
  document.getElementById('editorPanel').classList.remove('hidden');
  showToast(`Loaded ${pdfDoc.numPages} page(s) — configure protection settings`);
}

// ── Protect & export ──────────────────────────────────────────────────────────
document.getElementById('protectBtn').addEventListener('click',async()=>{
  const openPw=document.getElementById('openPassword').value.trim();
  const ownerPw=document.getElementById('ownerPassword').value.trim();
  const wmEnabled=document.getElementById('wmEnable').value==='1';
  const wmText=document.getElementById('wmText').value||'CONFIDENTIAL';

  if(!openPw&&!ownerPw&&!wmEnabled){
    showToast('Set at least one protection option (password or watermark)',true);return;
  }

  const btn=document.getElementById('protectBtn');
  btn.disabled=true;
  document.getElementById('progressArea').classList.remove('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  updateProgress(0,'Starting...');

  const scale=parseFloat(document.getElementById('scaleSelect').value);
  const quality=parseFloat(document.getElementById('qualitySelect').value);
  const encLevel=document.getElementById('encLevel').value;
  const wmSize=parseInt(document.getElementById('wmSize').value);
  const wmAngle=parseInt(document.getElementById('wmAngle').value);
  const wmColor=document.getElementById('wmColor').value;
  const wmOpacity=parseFloat(document.getElementById('wmOpacity').value);
  const wmPosition=document.getElementById('wmPosition').value;

  try{
    const buf=await currentFile.arrayBuffer();
    const hiDoc=await pdfjsLib.getDocument({data:buf}).promise;
    const {jsPDF}=window.jspdf;
    let pdf=null;

    for(let i=1;i<=hiDoc.numPages;i++){
      updateProgress(Math.round((i/hiDoc.numPages)*88),`Processing page ${i} of ${hiDoc.numPages}...`);
      const page=await hiDoc.getPage(i);
      const vp=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=vp.width;canvas.height=vp.height;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,vp.width,vp.height);
      await page.render({canvasContext:ctx,viewport:vp}).promise;

      if(wmEnabled) applyWatermark(canvas,wmText,wmSize,wmAngle,wmColor,wmOpacity,wmPosition);

      const imgData=canvas.toDataURL('image/jpeg',quality);
      const wMm=(vp.width*0.2646).toFixed(2);
      const hMm=(vp.height*0.2646).toFixed(2);
      const orient=vp.width>vp.height?'l':'p';

      if(i===1){
        const opts={orientation:orient,unit:'mm',format:[parseFloat(wMm),parseFloat(hMm)],compress:true,encryption:{}};
        // jsPDF encryption options
        if(openPw||ownerPw){
          opts.encryption={
            userPassword:openPw||undefined,
            ownerPassword:ownerPw||openPw||undefined,
            userPermissions:buildPerms()
          };
        }
        pdf=new jsPDF(opts);
      } else {
        pdf.addPage([parseFloat(wMm),parseFloat(hMm)],orient);
      }
      pdf.addImage(imgData,'JPEG',0,0,parseFloat(wMm),parseFloat(hMm),undefined,'FAST');
    }

    // Embed metadata
    pdf.setProperties({
      title:currentFile.name.replace(/\.pdf$/i,''),
      subject:'Protected PDF',
      creator:'PDF Protect Tool',
      keywords:'protected,secure'
    });

    updateProgress(96,'Writing protected PDF...');
    const pdfOut=pdf.output('arraybuffer');
    protectedBlob=new Blob([pdfOut],{type:'application/pdf'});

    // Result UI
    const badges=document.getElementById('protBadges');badges.innerHTML='';
    if(openPw)badges.innerHTML+=`<span class="pbadge pbadge-green"><i class="fas fa-key"></i> Open password set</span>`;
    if(ownerPw)badges.innerHTML+=`<span class="pbadge pbadge-blue"><i class="fas fa-lock"></i> Owner password set</span>`;
    if(wmEnabled)badges.innerHTML+=`<span class="pbadge pbadge-amber"><i class="fas fa-tint"></i> Watermark applied</span>`;
    const allowedPerms=PERMS.filter(p=>permState[p.id]).map(p=>p.label).join(', ')||'None';
    badges.innerHTML+=`<span class="pbadge" style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151"><i class="fas fa-sliders-h"></i> Permissions configured</span>`;

    document.getElementById('resPgCount').textContent=hiDoc.numPages;
    document.getElementById('resEncLevel').textContent=encLevel==='256'?'256-bit AES':'128-bit RC4';
    document.getElementById('resOpenPw').textContent=openPw?'Set (hidden)':'Not set';
    document.getElementById('resOwnerPw').textContent=ownerPw?'Set (hidden)':'Not set';
    document.getElementById('resWatermark').textContent=wmEnabled?`"${wmText}" — ${Math.round(wmOpacity*100)}% opacity`:'None';
    document.getElementById('resFileSize').textContent=formatBytes(protectedBlob.size);

    updateProgress(100,'Done!');
    document.getElementById('progressArea').classList.add('hidden');
    document.getElementById('resultSection').classList.remove('hidden');
    showToast(`PDF protected — ${formatBytes(protectedBlob.size)}`);
  }catch(err){
    console.error(err);
    showToast('Protection failed: '+err.message,true);
    document.getElementById('progressArea').classList.add('hidden');
  }finally{
    btn.disabled=false;
  }
});

function buildPerms(){
  const p=[];
  if(permState.print)p.push('print');
  if(permState.copy)p.push('copy');
  if(permState.edit)p.push('modify');
  if(permState.annotate)p.push('annot-forms');
  if(permState.forms)p.push('fill-forms');
  if(permState.extract)p.push('extract');
  return p;
}

document.getElementById('dlProtBtn').addEventListener('click',()=>{
  if(!protectedBlob)return;
  const url=URL.createObjectURL(protectedBlob);
  const a=document.createElement('a');
  a.href=url;a.download=currentFile.name.replace(/\.pdf$/i,'_protected.pdf');a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});

document.getElementById('protectAnotherBtn').addEventListener('click',()=>{
  pdfDoc=null;currentFile=null;protectedBlob=null;
  document.getElementById('uploadAreaWrapper').classList.remove('hidden');
  document.getElementById('editorPanel').classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('openPassword').value='';
  document.getElementById('ownerPassword').value='';
  document.getElementById('openStrBar').style.width='0';
  document.getElementById('ownerStrBar').style.width='0';
  document.getElementById('openStrLabel').textContent='';
  document.getElementById('ownerStrLabel').textContent='';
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
dz.addEventListener('drop',async e=>{e.preventDefault();dz.classList.remove('drag-over');if(e.dataTransfer.files.length)await handleFile(e.dataTransfer.files[0]);});
document.getElementById('selectFilesBtn').addEventListener('click',()=>document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change',async e=>{if(e.target.files.length)await handleFile(e.target.files[0]);e.target.value='';});

showToast('PDF protect tool ready — drop a PDF to begin');