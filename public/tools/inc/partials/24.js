// ══════════════════════════════════════════════
//  RTF PARSER — full rich-text parsing
// ══════════════════════════════════════════════

/**
 * Parse an RTF string into an array of "runs":
 * { text, bold, italic, underline, strike, fontSize, colorIdx, align, listLevel }
 * Returns { runs, colorTable, fontTable }
 */
function parseRTF(rtf) {
  // Normalize line endings
  rtf = rtf.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  const colorTable = [[0,0,0]]; // index 0 = auto (black)
  const fontTable  = {};

  // ── Extract color table ──────────────────────
  const ctMatch = rtf.match(/\\colortbl([^}]*);/);
  if (ctMatch) {
    const ctStr = ctMatch[1];
    const entries = ctStr.split(';');
    for (const e of entries) {
      const r = (/\\red(\d+)/.exec(e)||[])[1]||0;
      const g = (/\\green(\d+)/.exec(e)||[])[1]||0;
      const b = (/\\blue(\d+)/.exec(e)||[])[1]||0;
      colorTable.push([+r,+g,+b]);
    }
  }

  // ── Strip header groups we don't need ────────
  // Remove stylesheet, info, fonttbl for simplicity (keep body)
  const cleanRTF = rtf
    .replace(/\{\\fonttbl[^}]*\}/gs,'')
    .replace(/\{\\stylesheet[\s\S]*?\}\}/gs,'')
    .replace(/\{\\info[\s\S]*?\}\}/gs,'')
    .replace(/\{\\colortbl[^}]*;[^}]*\}/gs,'')
    .replace(/\{\\pict[\s\S]*?\}\}/gs,'[IMAGE]')
    .replace(/\{\\\*[^}]*\}/gs,'')
    .replace(/\\pard\b/g,'\\pard ');

  // ── Tokenize ─────────────────────────────────
  const runs = [];
  let state = {
    bold:false, italic:false, underline:false, strike:false,
    fontSize:24, colorIdx:0, align:'left', listLevel:0
  };
  const stack = [];
  let i = 0;
  let buf = '';

  function pushRun(text) {
    if (!text) return;
    runs.push({
      text,
      bold: state.bold, italic: state.italic,
      underline: state.underline, strike: state.strike,
      fontSize: state.fontSize, colorIdx: state.colorIdx,
      align: state.align, listLevel: state.listLevel
    });
  }

  function flushBuf() { pushRun(buf); buf = ''; }

  while (i < cleanRTF.length) {
    const ch = cleanRTF[i];

    if (ch === '{') {
      flushBuf();
      stack.push({...state});
      i++; continue;
    }
    if (ch === '}') {
      flushBuf();
      if (stack.length) state = stack.pop();
      i++; continue;
    }
    if (ch === '\\') {
      i++;
      // Escaped char
      if ('\\{}|~-_:'.includes(cleanRTF[i])) {
        buf += cleanRTF[i] === '-' ? '\u00AD' : cleanRTF[i];
        i++; continue;
      }
      if (cleanRTF[i] === '\n') { flushBuf(); buf += '\n'; i++; continue; } // \<newline> = paragraph break in RTF
      if (cleanRTF[i] === '\'') {
        // Hex encoded char
        const hex = cleanRTF.slice(i+1, i+3);
        const code = parseInt(hex, 16);
        if (!isNaN(code)) { buf += String.fromCharCode(code); }
        i += 3; continue;
      }
      // Read control word
      let word = '';
      while (i < cleanRTF.length && /[a-zA-Z]/.test(cleanRTF[i])) { word += cleanRTF[i]; i++; }
      let param = '';
      const neg = cleanRTF[i] === '-';
      if (neg) i++;
      while (i < cleanRTF.length && /\d/.test(cleanRTF[i])) { param += cleanRTF[i]; i++; }
      if (cleanRTF[i] === ' ') i++; // consume optional space delimiter
      const num = param !== '' ? (neg ? -parseInt(param) : parseInt(param)) : null;

      flushBuf();

      switch(word) {
        // Formatting
        case 'b':   state.bold      = (num === null || num !== 0); break;
        case 'i':   state.italic    = (num === null || num !== 0); break;
        case 'ul':  state.underline = (num === null || num !== 0); break;
        case 'ulnone': state.underline = false; break;
        case 'strike': case 'striked1': state.strike = (num === null || num !== 0); break;
        case 'fs':  if (num !== null) state.fontSize = num; break;
        case 'cf':  if (num !== null) state.colorIdx = num; break;
        // Paragraph alignment
        case 'ql': state.align = 'left'; break;
        case 'qr': state.align = 'right'; break;
        case 'qc': state.align = 'center'; break;
        case 'qj': state.align = 'justify'; break;
        // Paragraph reset
        case 'pard':
          state.bold=false;state.italic=false;state.underline=false;state.strike=false;
          state.align='left';state.listLevel=0;state.fontSize=24;state.colorIdx=0;
          break;
        // Lists
        case 'ls': case 'ilvl': state.listLevel = (num||0)+1; break;
        // Line/para breaks
        case 'par': buf += '\n'; break;
        case 'line': buf += '\n'; break;
        case 'tab': buf += '\t'; break;
        case 'page': buf += '\n\f'; break;
        // Unicode
        case 'u': {
          let code2 = num !== null ? num : 0;
          if (code2 < 0) code2 += 65536;
          buf += String.fromCharCode(code2);
          // Skip next char (replacement char in RTF)
          if (cleanRTF[i] === '\\' && cleanRTF[i+1] === '\'') { i+=4; }
          else if (cleanRTF[i] === '?') i++;
          break;
        }
        // Ignore everything else
        default: break;
      }
      continue;
    }
    // Regular text
    if (ch === '\n') { flushBuf(); buf += '\n'; i++; continue; }
    buf += ch;
    i++;
  }
  flushBuf();

  return { runs, colorTable };
}

// ══════════════════════════════════════════════
//  BUILD HTML PREVIEW from runs
// ══════════════════════════════════════════════
function runsToHTML(runs, colorTable, useColors) {
  let html = '';
  let paraRuns = [];
  let currentAlign = 'left';

  function flushPara(runs, align) {
    if (!runs.length) { html += '<div style="height:.6em"></div>'; return; }
    const inner = runs.map(r => {
      let span = r.text
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/\t/g,'&nbsp;&nbsp;&nbsp;&nbsp;');
      let style = '';
      if (r.bold) style += 'font-weight:700;';
      if (r.italic) style += 'font-style:italic;';
      if (r.underline && r.strike) style += 'text-decoration:underline line-through;';
      else if (r.underline) style += 'text-decoration:underline;';
      else if (r.strike) style += 'text-decoration:line-through;';
      const fs = Math.round(r.fontSize / 2);
      if (fs && fs !== 11) style += `font-size:${fs}px;`;
      if (useColors && r.colorIdx > 0) {
        const c = colorTable[r.colorIdx];
        if (c) style += `color:rgb(${c[0]},${c[1]},${c[2]});`;
      }
      return style ? `<span style="${style}">${span}</span>` : span;
    }).join('');
    const alignMap = {left:'left',center:'center',right:'right',justify:'justify'};
    html += `<div style="text-align:${alignMap[align]||'left'};margin-bottom:.3em;word-wrap:break-word">${inner || '&nbsp;'}</div>`;
  }

  for (const run of runs) {
    const parts = run.text.split('\n');
    for (let p = 0; p < parts.length; p++) {
      const txt = parts[p];
      if (txt === '\f') { flushPara(paraRuns, currentAlign); paraRuns=[]; html += '<hr style="border:none;border-top:1px dashed #ccc;margin:.8em 0"/>'; continue; }
      if (txt !== '') {
        currentAlign = run.align;
        paraRuns.push({...run, text: txt});
      }
      if (p < parts.length - 1) {
        flushPara(paraRuns, currentAlign);
        paraRuns = [];
      }
    }
  }
  flushPara(paraRuns, currentAlign);
  return html;
}

// ══════════════════════════════════════════════
//  GENERATE PDF using jsPDF
// ══════════════════════════════════════════════
async function generatePDF(runs, colorTable, opts, fileName) {
  const { jsPDF } = jspdf;
  const { pageSize, orient, baseFont, baseFontSize, lineSpacing, margin,
          useColors, addTitle, addPageNums, addTimestamp } = opts;

  const doc = new jsPDF({ orientation: orient, unit: 'mm', format: pageSize });
  const PW = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  const contentW = PW - margin * 2;

  let y = margin;
  let pageNum = 1;
  const fontPtToMM = pt => pt * 0.352778;

  function newPage() {
    finalizePage(doc, pageNum, PW, PH, margin, addPageNums, addTimestamp);
    doc.addPage();
    pageNum++;
    y = margin;
  }

  function setFont(bold, italic) {
    const style = bold && italic ? 'bolditalic' : bold ? 'bold' : italic ? 'italic' : 'normal';
    try { doc.setFont(baseFont, style); } catch(e) { doc.setFont(baseFont,'normal'); }
  }

  function checkY(neededMM) {
    if (y + neededMM > PH - margin - 10) newPage();
  }

  // Title
  if (addTitle && fileName) {
    setFont(true, false);
    doc.setFontSize(baseFontSize + 4);
    doc.setTextColor(30,100,30);
    const titleLines = doc.splitTextToSize(fileName.replace(/\.rtf$/i,''), contentW);
    for (const tl of titleLines) {
      checkY(fontPtToMM(baseFontSize+4) * 1.4);
      doc.text(tl, margin, y);
      y += fontPtToMM(baseFontSize+4) * 1.4;
    }
    doc.setDrawColor(22,163,74);
    doc.setLineWidth(0.5);
    doc.line(margin, y, PW-margin, y);
    y += 4;
  }

  // Group runs into paragraphs
  const paragraphs = [];
  let curPara = [];
  let curAlign = 'left';

  for (const run of runs) {
    const parts = run.text.split('\n');
    for (let pi = 0; pi < parts.length; pi++) {
      const txt = parts[pi];
      if (txt === '\f') {
        paragraphs.push({runs: curPara, align: curAlign});
        curPara = [];
        paragraphs.push({runs:[], align:'left', pageBreak:true});
        continue;
      }
      if (txt !== '') {
        curAlign = run.align;
        curPara.push({...run, text: txt});
      }
      if (pi < parts.length - 1) {
        paragraphs.push({runs: curPara, align: curAlign});
        curPara = [];
      }
    }
  }
  if (curPara.length) paragraphs.push({runs: curPara, align: curAlign});

  // Render paragraphs
  for (const para of paragraphs) {
    if (para.pageBreak) { newPage(); continue; }

    if (!para.runs.length) {
      y += fontPtToMM(baseFontSize) * lineSpacing * 0.6;
      continue;
    }

    // We need to handle mixed formatting per line.
    // Strategy: break each run into word-wrapped segments and place them.
    // For simplicity, render each run as separate jsPDF text segments on same line if possible.
    // We'll process the paragraph as a series of segments, each with its own style.
    
    // First, collect all the text of the paragraph to estimate wrapping
    const fullText = para.runs.map(r=>r.text).join('');
    const align = para.align;

    // Get primary style (first run)
    const firstRun = para.runs[0];
    const paraFontSize = Math.max(6, Math.round(firstRun.fontSize / 2));
    const lineH = fontPtToMM(paraFontSize) * lineSpacing;

    // If paragraph has uniform style, use splitTextToSize efficiently
    const isUniform = para.runs.every(r =>
      r.bold === firstRun.bold && r.italic === firstRun.italic &&
      r.fontSize === firstRun.fontSize && r.colorIdx === firstRun.colorIdx
    );

    if (isUniform) {
      setFont(firstRun.bold, firstRun.italic);
      doc.setFontSize(paraFontSize);
      if (useColors && firstRun.colorIdx > 0) {
        const c = colorTable[firstRun.colorIdx];
        if (c) doc.setTextColor(c[0],c[1],c[2]); else doc.setTextColor(0,0,0);
      } else { doc.setTextColor(0,0,0); }

      const wrapped = doc.splitTextToSize(fullText, contentW);
      for (const wLine of wrapped) {
        checkY(lineH);
        let x = margin;
        if (align === 'center') x = PW/2;
        else if (align === 'right') x = PW - margin;
        const jsPDFalign = align === 'justify' ? 'left' : align;
        doc.text(wLine, x, y, {align: jsPDFalign, maxWidth: align==='justify'?contentW:undefined});
        // Underline / strikethrough
        if (firstRun.underline || firstRun.strike) {
          const tw = doc.getTextWidth(wLine);
          const lx = align==='right'? x-tw : align==='center'? x-tw/2 : x;
          doc.setDrawColor(0,0,0); doc.setLineWidth(0.3);
          if (firstRun.underline) doc.line(lx, y+0.5, lx+tw, y+0.5);
          if (firstRun.strike) doc.line(lx, y-fontPtToMM(paraFontSize)*0.3, lx+tw, y-fontPtToMM(paraFontSize)*0.3);
        }
        y += lineH;
      }
    } else {
      // Mixed styles: render run by run on same line, breaking when needed
      // Build word array with run references
      let lineBuffer = []; // [{run, word}]
      let lineWidth = 0;

      function flushLine(buf, last) {
        if (!buf.length) return;
        let x = margin;
        // Calculate total line width
        let tw = 0;
        buf.forEach(item => {
          setFont(item.run.bold, item.run.italic);
          doc.setFontSize(Math.max(6, Math.round(item.run.fontSize/2)));
          tw += doc.getTextWidth(item.word + (item.space?' ':'')); 
        });
        if (align==='center') x = margin + (contentW-tw)/2;
        else if (align==='right') x = PW-margin-tw;

        buf.forEach(item => {
          const fs2 = Math.max(6, Math.round(item.run.fontSize/2));
          setFont(item.run.bold, item.run.italic);
          doc.setFontSize(fs2);
          if (useColors && item.run.colorIdx>0) {
            const c2=colorTable[item.run.colorIdx];
            if(c2) doc.setTextColor(c2[0],c2[1],c2[2]); else doc.setTextColor(0,0,0);
          } else { doc.setTextColor(0,0,0); }
          const word = item.word + (item.space?' ':'');
          doc.text(word, x, y);
          const w2 = doc.getTextWidth(word);
          if (item.run.underline) { doc.setDrawColor(0,0,0);doc.setLineWidth(0.2);doc.line(x,y+0.4,x+w2,y+0.4); }
          if (item.run.strike) { doc.setDrawColor(0,0,0);doc.setLineWidth(0.2);doc.line(x,y-fontPtToMM(fs2)*0.3,x+w2,y-fontPtToMM(fs2)*0.3); }
          x += w2;
        });
      }

      for (const run of para.runs) {
        const fs2 = Math.max(6, Math.round(run.fontSize/2));
        setFont(run.bold, run.italic);
        doc.setFontSize(fs2);
        const words = run.text.split(/(\s+)/);
        for (let wi=0; wi<words.length; wi++) {
          const w = words[wi];
          if (!w) continue;
          const isSpace = /^\s+$/.test(w);
          const ww = doc.getTextWidth(w);
          if (!isSpace && lineWidth + ww > contentW && lineBuffer.length) {
            checkY(lineH);
            flushLine(lineBuffer, false);
            y += lineH;
            lineBuffer = []; lineWidth = 0;
          }
          if (!isSpace) {
            lineBuffer.push({run, word:w, space: wi+1<words.length && /^\s/.test(words[wi+1])});
            lineWidth += ww + (lineBuffer[lineBuffer.length-1].space ? doc.getTextWidth(' ') : 0);
          }
        }
      }
      if (lineBuffer.length) {
        checkY(lineH);
        flushLine(lineBuffer, true);
        y += lineH;
        lineBuffer=[]; lineWidth=0;
      }
    }
  }

  // Finalize last page
  finalizePage(doc, pageNum, PW, PH, margin, addPageNums, addTimestamp);
  return { doc, pageNum };
}

function finalizePage(doc, pageNum, PW, PH, margin, addPageNums, addTimestamp) {
  const totalPagesPlaceholder = '{total}'; // jsPDF doesn't know total at render time
  doc.setTextColor(150,150,150);
  doc.setFontSize(8);
  doc.setFont('helvetica','normal');
  if (addPageNums) {
    doc.text(`Page ${pageNum}`, PW/2, PH - margin/2, {align:'center'});
  }
  if (addTimestamp) {
    const ts = new Date().toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
    doc.text(`Generated: ${ts}`, margin, PH - margin/2);
  }
}

// ══════════════════════════════════════════════
//  UI LOGIC
// ══════════════════════════════════════════════
let currentFile = null;
let parsedRuns  = null;
let parsedColors = null;

const dropZone   = document.getElementById('drop-zone');
const fileInput  = document.getElementById('file-input');
const selectBtn  = document.getElementById('select-btn');
const uploadSec  = document.getElementById('upload-section');
const editorLayout = document.getElementById('editor-layout');
const removeBtn  = document.getElementById('remove-btn');
const convertBtn = document.getElementById('convert-btn');
const anotherBtn = document.getElementById('another-btn');
const progWrap   = document.getElementById('prog-wrap');
const progFill   = document.getElementById('prog-fill');
const progText   = document.getElementById('prog-text');
const resultBanner = document.getElementById('result-banner');
const logArea    = document.getElementById('log-area');
const previewPage = document.getElementById('preview-page');

function fmtSize(b){return b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';}

function toast(msg, type='success'){
  const t=document.getElementById('toast');
  t.className='show '+(type==='error'?'error':type==='warn'?'':'success');
  t.innerHTML=(type==='success'?'<i class="fa-solid fa-check-circle"></i> ':'<i class="fa-solid fa-triangle-exclamation"></i> ')+msg;
  setTimeout(()=>t.className='',3200);
}

function addLog(msg, cls=''){
  logArea.style.display='block';
  const d=document.createElement('div');
  d.className=cls;d.textContent=msg;logArea.appendChild(d);logArea.scrollTop=logArea.scrollHeight;
}

function setProgress(pct, text){
  progFill.style.width=pct+'%';
  if(text) progText.textContent=text;
}

dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop',e=>{e.preventDefault();dropZone.classList.remove('drag-over');handleFiles(e.dataTransfer.files);});
dropZone.addEventListener('click',()=>fileInput.click());
selectBtn.addEventListener('click',e=>{e.stopPropagation();fileInput.click();});
fileInput.addEventListener('change',e=>{if(e.target.files.length) handleFiles(e.target.files);fileInput.value='';});
removeBtn.addEventListener('click',resetUI);
anotherBtn.addEventListener('click',resetUI);

function handleFiles(files){
  const file = Array.from(files).find(f=>f.name.toLowerCase().endsWith('.rtf'));
  if(!file){toast('Please select a valid .rtf file','error');return;}
  loadRTF(file);
}

async function loadRTF(file){
  currentFile=file;
  try{
    toast('Loading '+file.name+'…','');
    const text = await file.text();
    addLog('[info] Parsing RTF document…');
    const {runs, colorTable} = parseRTF(text);
    parsedRuns=runs; parsedColors=colorTable;

    const plainText = runs.map(r=>r.text).join('');
    const charCount = plainText.length;
    const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
    const estPages  = Math.max(1,Math.ceil(wordCount/350));

    document.getElementById('bar-fname').textContent = file.name;
    document.getElementById('bar-fmeta').textContent = fmtSize(file.size)+' · '+charCount+' chars · '+wordCount+' words';
    document.getElementById('stat-chars').textContent = charCount.toLocaleString();
    document.getElementById('stat-words').textContent = wordCount.toLocaleString();
    document.getElementById('stat-pages-est').textContent = estPages;

    addLog('[ok] '+runs.length+' text runs parsed','lok');
    addLog('[ok] '+colorTable.length+' colors in palette','lok');

    // Build HTML preview
    const useColors = document.getElementById('t-colors').checked;
    const html = runsToHTML(parsedRuns, parsedColors, useColors);
    previewPage.innerHTML = html || '<p style="color:#aaa">No visible text found.</p>';

    uploadSec.style.display='none';
    editorLayout.classList.add('show');
    toast('RTF loaded — '+runs.length+' text runs','success');
  } catch(err){
    console.error(err);
    toast('Error loading file: '+err.message,'error');
  }
}

// Live preview refresh on settings change
['t-colors','s-fontsize','s-spacing'].forEach(id=>{
  document.getElementById(id)?.addEventListener('change',()=>{
    if(!parsedRuns) return;
    const useColors = document.getElementById('t-colors').checked;
    const html = runsToHTML(parsedRuns, parsedColors, useColors);
    previewPage.innerHTML = html || '<p style="color:#aaa">No visible text.</p>';
  });
});

convertBtn.addEventListener('click', async ()=>{
  if(!parsedRuns){toast('No RTF loaded','error');return;}
  convertBtn.disabled=true;
  progWrap.classList.add('show');
  resultBanner.classList.remove('show');
  anotherBtn.classList.remove('show');
  logArea.style.display='block';
  logArea.innerHTML='';
  setProgress(0,'Preparing…');

  try{
    addLog('[info] Reading settings…');
    setProgress(10,'Reading settings…');

    const opts = {
      pageSize:   document.getElementById('s-pagesize').value,
      orient:     document.getElementById('s-orient').value,
      baseFont:   document.getElementById('s-font').value,
      baseFontSize: parseInt(document.getElementById('s-fontsize').value),
      lineSpacing: parseFloat(document.getElementById('s-spacing').value),
      margin:     parseInt(document.getElementById('s-margin').value)||20,
      useColors:  document.getElementById('t-colors').checked,
      addTitle:   document.getElementById('t-title').checked,
      addPageNums:document.getElementById('t-pagenums').checked,
      addTimestamp:document.getElementById('t-timestamp').checked,
    };

    addLog('[info] Building PDF… ('+parsedRuns.length+' runs)');
    setProgress(25,'Building PDF…');

    // Small delay so UI updates
    await new Promise(r=>setTimeout(r,60));

    setProgress(50,'Rendering paragraphs…');
    const {doc, pageNum} = await generatePDF(parsedRuns, parsedColors, opts, currentFile.name);

    setProgress(85,'Saving file…');
    addLog('[ok] '+pageNum+' page(s) generated','lok');
    await new Promise(r=>setTimeout(r,60));

    const outName = currentFile.name.replace(/\.rtf$/i,'')+'_converted.pdf';
    doc.save(outName);
    setProgress(100,'Done!');

    addLog('[ok] Downloaded: '+outName,'lok');

    document.getElementById('result-desc').textContent =
      pageNum+' page PDF saved as "'+outName+'"';
    resultBanner.classList.add('show');
    anotherBtn.classList.add('show');
    toast('PDF saved: '+outName,'success');

  } catch(err){
    console.error(err);
    addLog('[error] '+err.message,'lerr');
    toast('Conversion failed: '+err.message,'error');
    setProgress(0,'Error');
    convertBtn.disabled=false;
  }
});

function resetUI(){
  currentFile=null;parsedRuns=null;parsedColors=null;
  uploadSec.style.display='block';
  editorLayout.classList.remove('show');
  progWrap.classList.remove('show');
  resultBanner.classList.remove('show');
  anotherBtn.classList.remove('show');
  convertBtn.disabled=false;
  logArea.style.display='none';
  logArea.innerHTML='';
  previewPage.innerHTML='';
  setProgress(0,'Processing…');
}

resetUI();
