
const drop=document.getElementById('drop'), fileInput=document.getElementById('fileInput'), convertBtn=document.getElementById('convert'), resetBtn=document.getElementById('reset');
const preview=document.getElementById('preview'), progressFill=document.getElementById('progressFill'), stepText=document.getElementById('stepText'), toasts=document.getElementById('toasts');
const openPreview=document.getElementById('openPreview'), downloadHtml=document.getElementById('downloadHtml');
let fileBuf=null, lastFileName='', currentHTML='';

function showToast(msg,type='info',timeout=4000){ const t=document.createElement('div'); t.className='toast '+(type==='success'?'success':type==='error'?'error':''); t.innerHTML=`<div style="font-size:18px;color:${type==='error'?'#ef4444':'#dc2626'}"><i class="fa-solid fa-circle-info"></i></div><div class='text'>${msg}</div>`; toasts.prepend(t); setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateX(8px)'; setTimeout(()=>t.remove(),500); },timeout); }

['dragenter','dragover'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.add('hover');}));
['dragleave','dragend','drop'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.remove('hover');}));

drop.addEventListener('click',()=>fileInput.click());
drop.addEventListener('drop',ev=>{ const f=ev.dataTransfer.files && ev.dataTransfer.files[0]; if(f) handleFile(f); });
fileInput.addEventListener('change',e=>{ const f=e.target.files[0]; if(f) handleFile(f); });

resetBtn.addEventListener('click',()=>{ fileBuf=null; lastFileName=''; currentHTML=''; preview.innerHTML='Converted HTML preview will appear here.'; convertBtn.disabled=true; progressFill.style.width='0%'; stepText.textContent='Idle'; showToast('Reset complete','success'); });

openPreview.addEventListener('click',()=>{ if(!currentHTML){ showToast('No preview','error'); return; } const blob=new Blob([currentHTML],{type:'text/html'}); window.open(URL.createObjectURL(blob),'_blank'); });
downloadHtml.addEventListener('click',()=>{ if(!currentHTML){ showToast('No HTML to download','error'); return; } const blob=new Blob([currentHTML],{type:'text/html'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(lastFileName||'document')+'.html'; a.click(); showToast('HTML downloaded','success'); });

async function handleFile(file){
  if(!file.name.toLowerCase().endsWith('.docx')){ showToast('Please upload a .docx file','error'); return; }
  lastFileName=file.name.replace(/\.docx$/i,''); step(5,'Reading file');
  fileBuf=await file.arrayBuffer(); step(15,'Parsing .docx → HTML');
  try{
    const result=await mammoth.convertToHtml({arrayBuffer:fileBuf},{convertImage: mammoth.images.inline(el=>el.read('base64').then(buf=>({src:'data:'+el.contentType+';base64,'+buf})))});
    currentHTML=wrapBlocks(result.value||'<div></div>');
    const header=document.getElementById('headerText').value||'', footer=document.getElementById('footerText').value||'';
    currentHTML=injectHeaderFooter(currentHTML,header,footer);
    preview.innerHTML=currentHTML;
    document.querySelectorAll('#preview img').forEach(img=>{ img.style.maxWidth='100%'; img.style.height='auto'; img.style.display='block'; });
    step(80,'Ready to convert'); convertBtn.disabled=false; showToast('File parsed successfully','success');
  }catch(err){ console.error(err); showToast('Parsing failed: '+err,'error'); step(0,'Idle'); }
}

function wrapBlocks(html){ const doc=document.createElement('div'); doc.innerHTML=html; Array.from(doc.children).forEach(ch=>{ const w=document.createElement('div'); w.className='pageBlock'; w.style.pageBreakInside='avoid'; w.style.breakInside='avoid'; w.style.marginBottom='12px'; ch.replaceWith(w); w.appendChild(ch); }); return doc.innerHTML; }
function injectHeaderFooter(html,h,f){ return `<div class='doc-wrapper'>${h?`<header style='text-align:center;font-size:12px;color:#6b7280;margin-bottom:5px'>${h}</header>`:''}${html}${f?`<footer style='text-align:center;font-size:12px;color:#6b7280;margin-top:5px'>${f}</footer>`:''}</div>`; }

convertBtn.addEventListener('click',async()=>{
  if(!currentHTML){ showToast('No document loaded','error'); return; }
  convertBtn.disabled=true; step(85,'Preparing PDF');
  const element=document.querySelector('#preview');
  const opt={ margin:0, filename:(lastFileName||'document')+'.pdf', image:{type:'jpeg',quality:0.95}, html2canvas:{scale:2,useCORS:true,scrollY:0,logging:false}, jsPDF:{unit:'mm',format:'a4',orientation:'portrait'} };
  try{ step(90,'Converting PDF...'); await html2pdf().set(opt).from(element).save(); step(100,'Conversion complete'); showToast('PDF generated successfully','success'); }catch(err){ console.error(err); showToast('PDF generation failed: '+err,'error'); step(0,'Idle'); }
});

function step(percent,text){ progressFill.style.width=percent+'%'; stepText.textContent=text; }