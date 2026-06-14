'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ─── State ────────────────────────────────────────────────────────────────────
let pdfDoc       = null;
let currentFile  = null;
let extractedPages = [];  // [{pageNum, text, lines}]
let chapters     = [];    // [{title, pages: [{pageNum, text}]}]
let activeChapterIdx = 0;

// ─── DOM ─────────────────────────────────────────────────────────────────────
const uploadWrapper    = document.getElementById('uploadWrapper');
const editorPanel      = document.getElementById('editorPanel');
const dropZone         = document.getElementById('dropZone');
const fileInput        = document.getElementById('fileInput');
const epubPreview      = document.getElementById('epubPreview');
const chapterList      = document.getElementById('chapterList');
const chapterTabs      = document.getElementById('chapterTabs');
const progressArea     = document.getElementById('progressArea');
const progressFill     = document.getElementById('progressFill');
const progressPct      = document.getElementById('progressPct');
const progressMsg      = document.getElementById('progressMsg');
const convertBtn       = document.getElementById('convertBtn');
const convertAnotherBtn= document.getElementById('convertAnotherBtn');
const bookTitleInput   = document.getElementById('bookTitle');
const bookAuthorInput  = document.getElementById('bookAuthor');

// ─── Utilities ────────────────────────────────────────────────────────────────
function toast(msg, err=false) {
  const t = document.createElement('div');
  t.className = 'toast-message';
  t.innerHTML = `${err?'⚠️':'✅'} ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(), 4500);
}

function setProgress(pct, msg, stepIdx=-1) {
  progressFill.style.width = pct + '%';
  progressPct.textContent  = Math.round(pct) + '%';
  if (msg) progressMsg.textContent = msg;
  if (stepIdx >= 0) {
    document.querySelectorAll('.pstep').forEach((s,i) => {
      s.className = 'pstep' + (i < stepIdx ? ' done' : i === stepIdx ? ' active' : '');
    });
  }
}

function escHtml(s) {
  return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function uid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random()*16|0;
    return (c==='x'?r:(r&0x3|0x8)).toString(16);
  });
}

function wordCount(text) {
  return (text.match(/\S+/g)||[]).length;
}

// ─── Text extraction from PDF ─────────────────────────────────────────────────
async function extractTextFromPDF(pdf) {
  const pages = [];
  const total = pdf.numPages;
  for (let pg = 1; pg <= total; pg++) {
    setProgress(5 + (pg/total)*35, `Extracting page ${pg} of ${total}…`, 0);
    const page    = await pdf.getPage(pg);
    const content = await page.getTextContent();

    // Group items into lines by Y position
    const itemsByY = {};
    content.items.forEach(item => {
      if (!item.str) return;
      const y = Math.round(item.transform[5]);
      if (!itemsByY[y]) itemsByY[y] = [];
      itemsByY[y].push(item);
    });

    // Sort lines top→bottom (descending Y in PDF coords)
    const sortedY = Object.keys(itemsByY).map(Number).sort((a,b)=>b-a);
    const lines = sortedY.map(y => {
      const items = itemsByY[y].sort((a,b) => a.transform[4]-b.transform[4]);
      return items.map(i => i.str).join(' ').replace(/\s+/g,' ').trim();
    }).filter(l => l.length > 0);

    const text = lines.join('\n');
    pages.push({ pageNum: pg, text, lines });
  }
  return pages;
}

// ─── Chapter detection ────────────────────────────────────────────────────────
function isHeadingLine(line) {
  const t = line.trim();
  if (!t || t.length > 120) return false;
  // Short all-caps line
  if (t === t.toUpperCase() && t.length >= 3 && t.length <= 60 && /[A-Z]/.test(t)) return true;
  // Chapter N / Part N patterns
  if (/^(chapter|part|section|unit|lesson|book)\s+(\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)/i.test(t)) return true;
  // Numbered heading: "1.", "1.1", "1.1.1"
  if (/^\d+(\.\d+)*\.?\s+\S/.test(t) && t.length < 80) return true;
  // Title Case short line (most words capitalized, no punctuation ending)
  const words = t.split(/\s+/);
  if (words.length >= 2 && words.length <= 10) {
    const capWords = words.filter(w => /^[A-Z]/.test(w) && !/^(a|an|the|and|or|but|in|on|at|to|for|of|with|by)$/i.test(w));
    if (capWords.length / words.length >= 0.7 && !/[.!?;]$/.test(t)) return true;
  }
  return false;
}

function buildChapters(pages, mode) {
  if (mode === 'single') {
    return [{ title: 'Full Document', pages }];
  }

  if (mode === 'page') {
    return pages.map(p => ({ title: `Page ${p.pageNum}`, pages: [p] }));
  }

  if (mode === '5pages' || mode === '10pages') {
    const n = mode === '5pages' ? 5 : 10;
    const chs = [];
    for (let i = 0; i < pages.length; i += n) {
      const chunk = pages.slice(i, i+n);
      const first = chunk[0].pageNum;
      const last  = chunk[chunk.length-1].pageNum;
      chs.push({
        title: first === last ? `Page ${first}` : `Pages ${first}–${last}`,
        pages: chunk
      });
    }
    return chs;
  }

  // Auto mode — detect headings
  const chs = [];
  let current = null;

  pages.forEach(page => {
    const lines = page.lines || page.text.split('\n');
    let foundHeading = false;

    for (let i = 0; i < Math.min(lines.length, 8); i++) {
      const line = lines[i].trim();
      if (line && isHeadingLine(line)) {
        if (current && current.pages.length > 0) chs.push(current);
        current = { title: line.substring(0, 80), pages: [page] };
        foundHeading = true;
        break;
      }
    }

    if (!foundHeading) {
      if (!current) {
        // First page — create intro chapter
        const firstLine = (page.lines||page.text.split('\n'))[0]?.trim() || `Page ${page.pageNum}`;
        current = { title: firstLine.substring(0, 60) || 'Introduction', pages: [page] };
      } else {
        current.pages.push(page);
      }
    }
  });

  if (current && current.pages.length > 0) chs.push(current);

  // If only one chapter detected, group into sensible chunks
  if (chs.length <= 1 && pages.length > 5) {
    return buildChapters(pages, '10pages');
  }

  return chs;
}

// ─── Preview rendering ────────────────────────────────────────────────────────
function renderChapterPreview(chIdx) {
  activeChapterIdx = chIdx;
  const ch = chapters[chIdx];
  if (!ch) return;

  const showPageRefs = document.getElementById('optPageRefs').checked;
  const showLB       = document.getElementById('optLineBreaks').checked;

  let html = `<h1>${escHtml(ch.title)}</h1>`;

  ch.pages.forEach(page => {
    if (showPageRefs) {
      html += `<p><span class="page-ref"><i class="fas fa-file" style="font-size:.55rem"></i> p.${page.pageNum}</span></p>`;
    }
    const lines = (page.lines || page.text.split('\n'));
    const paras = groupLinesToParagraphs(lines, showLB);
    paras.forEach(para => {
      if (!para.trim()) return;
      // Detect sub-headings
      if (isHeadingLine(para) && para !== ch.title) {
        html += `<h2>${escHtml(para)}</h2>`;
      } else {
        html += `<p>${escHtml(para)}</p>`;
      }
    });

    // Chapter divider between pages (only if multi-page chapter)
    if (ch.pages.length > 1 && page !== ch.pages[ch.pages.length-1]) {
      html += `<div class="chapter-divider">— page ${page.pageNum} —</div>`;
    }
  });

  epubPreview.innerHTML = html;

  // Highlight active tab and list item
  document.querySelectorAll('.ch-tab').forEach((t,i) => {
    t.style.background = i===chIdx ? '#dc2626' : 'white';
    t.style.color      = i===chIdx ? 'white' : '#dc2626';
    t.style.borderColor= i===chIdx ? '#dc2626' : '#fecaca';
  });
  document.querySelectorAll('.chapter-item').forEach((el,i) => {
    el.classList.toggle('active', i===chIdx);
  });
}

function groupLinesToParagraphs(lines, preserveBreaks) {
  if (preserveBreaks) return lines;
  // Join consecutive non-blank lines into paragraphs
  const paras = [];
  let current = [];
  lines.forEach(line => {
    if (!line.trim()) {
      if (current.length) { paras.push(current.join(' ')); current = []; }
    } else {
      current.push(line.trim());
    }
  });
  if (current.length) paras.push(current.join(' '));
  return paras;
}

function renderChapterList() {
  chapterList.innerHTML = '';
  chapterTabs.innerHTML = '';

  chapters.forEach((ch, i) => {
    // List item
    const item = document.createElement('div');
    item.className = 'chapter-item' + (i===0?' active':'');
    const pageRange = ch.pages.length > 1
      ? `pp. ${ch.pages[0].pageNum}–${ch.pages[ch.pages.length-1].pageNum}`
      : `p. ${ch.pages[0].pageNum}`;
    item.innerHTML = `
      <div class="ch-num">${i+1}</div>
      <div class="ch-title" title="${escHtml(ch.title)}">${escHtml(ch.title)}</div>
      <div class="ch-pages">${pageRange}</div>`;
    item.addEventListener('click', () => renderChapterPreview(i));
    chapterList.appendChild(item);

    // Tab (only if ≤ 8 chapters)
    if (chapters.length <= 8) {
      const tab = document.createElement('button');
      tab.className = 'ch-tab';
      tab.style.cssText = `padding:4px 11px;border-radius:20px;border:1.5px solid #fecaca;background:${i===0?'#dc2626':'white'};color:${i===0?'white':'#dc2626'};font-size:.72rem;font-weight:700;cursor:pointer;transition:all .15s;white-space:nowrap`;
      tab.textContent = `Ch.${i+1}`;
      tab.addEventListener('click', () => renderChapterPreview(i));
      chapterTabs.appendChild(tab);
    }
  });
}

// ─── Cover page update ────────────────────────────────────────────────────────
function updateCoverPreview() {
  const title  = bookTitleInput.value.trim() || 'Book Title';
  const author = bookAuthorInput.value.trim() || 'Author';
  document.getElementById('coverTitleEl').textContent  = title;
  document.getElementById('coverAuthorEl').textContent = author;
}

bookTitleInput.addEventListener('input',  updateCoverPreview);
bookAuthorInput.addEventListener('input', updateCoverPreview);

// Re-render preview when options change
['optPageRefs','optLineBreaks','chapterMode'].forEach(id => {
  document.getElementById(id).addEventListener('change', () => {
    if (id === 'chapterMode' && extractedPages.length) {
      chapters = buildChapters(extractedPages, document.getElementById('chapterMode').value);
      updateStats();
      renderChapterList();
      renderChapterPreview(0);
    } else {
      renderChapterPreview(activeChapterIdx);
    }
  });
});

function updateStats() {
  const totalWords = extractedPages.reduce((s,p) => s + wordCount(p.text), 0);
  document.getElementById('statPages').textContent    = extractedPages.length;
  document.getElementById('statChapters').textContent = chapters.length;
  document.getElementById('statWords').textContent    = totalWords.toLocaleString();
}

// ─── Load PDF ─────────────────────────────────────────────────────────────────
async function loadPDF(file) {
  currentFile = file;
  document.getElementById('statFile').textContent = file.name;
  uploadWrapper.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  convertBtn.disabled = true;
  convertAnotherBtn.classList.add('hidden');
  progressArea.classList.remove('hidden');
  setProgress(0, 'Loading PDF…', 0);

  try {
    const buf = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({data: buf}).promise;

    setProgress(5, `Extracting text from ${pdfDoc.numPages} pages…`, 0);
    extractedPages = await extractTextFromPDF(pdfDoc);

    setProgress(42, 'Detecting chapters…', 1);
    await new Promise(r => setTimeout(r, 30));

    const mode = document.getElementById('chapterMode').value;
    chapters = buildChapters(extractedPages, mode);

    // Auto-detect title from first page
    const firstLines = extractedPages[0]?.lines || [];
    const detectedTitle = firstLines.find(l => l.trim().length > 3 && l.trim().length < 100)
      || file.name.replace(/\.pdf$/i, '');
    if (!bookTitleInput.value) {
      bookTitleInput.value = detectedTitle.trim().substring(0, 80);
      updateCoverPreview();
    }

    updateStats();
    renderChapterList();
    renderChapterPreview(0);

    setProgress(60, 'Ready to convert!', 1);
    setTimeout(() => progressArea.classList.add('hidden'), 800);
    convertBtn.disabled = false;
    toast(`Loaded ${pdfDoc.numPages} pages, detected ${chapters.length} chapter${chapters.length>1?'s':''}`)

  } catch(err) {
    console.error(err);
    toast('Failed to load PDF: ' + err.message, true);
    progressArea.classList.add('hidden');
    uploadWrapper.classList.remove('hidden');
    editorPanel.classList.add('hidden');
  }
}

// ─── EPUB builder ─────────────────────────────────────────────────────────────

function makeChapterHTML(chapter, chIdx, settings) {
  const { showPageRefs, preserveLB, fontSize, theme } = settings;

  const fonts = { small:'0.85em', medium:'1em', large:'1.2em' };
  const themes = {
    light: { bg:'#ffffff', text:'#1f2937', link:'#dc2626' },
    sepia: { bg:'#f9f3e3', text:'#3c2f1f', link:'#8b4513' },
    paper: { bg:'#f5f5ef', text:'#2c2c2c', link:'#c41e3a' },
  };
  const t = themes[theme] || themes.light;
  const fs = fonts[fontSize] || '1em';

  let body = '';
  chapter.pages.forEach(page => {
    if (showPageRefs) {
      body += `<p class="page-ref">— Page ${page.pageNum} —</p>\n`;
    }
    const lines = page.lines || page.text.split('\n');
    const paras = groupLinesToParagraphs(lines, preserveLB);
    paras.forEach(para => {
      const p = para.trim();
      if (!p) return;
      if (isHeadingLine(p) && p !== chapter.title) {
        body += `<h2>${escHtml(p)}</h2>\n`;
      } else {
        body += `<p>${escHtml(p)}</p>\n`;
      }
    });
  });

  return `'<' + 'xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${escHtml(chapter.title)}</title>
  <link rel="stylesheet" type="text/css" href="../styles/main.css"/>
</head>
<body>
  <div class="chapter">
    <h1 class="chapter-title">${escHtml(chapter.title)}</h1>
    ${body}
  </div>
</body>
</html>`;
}

function makeCoverHTML(title, author, theme) {
  const themes = {
    light: { bg:'#ffffff', accent:'#dc2626' },
    sepia: { bg:'#f9f3e3', accent:'#8b4513' },
    paper: { bg:'#f5f5ef', accent:'#c41e3a' },
  };
  const t = themes[theme] || themes.light;
  return `'<' + 'xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8"/>
  <title>Cover</title>
  <link rel="stylesheet" type="text/css" href="../styles/main.css"/>
</head>
<body>
  <div class="cover-page">
    <div class="cover-inner">
      <div class="cover-accent"></div>
      <h1 class="cover-title">${escHtml(title)}</h1>
      <p class="cover-author">${escHtml(author)}</p>
    </div>
  </div>
</body>
</html>`;
}

function makeTOCHTML(title, chapters) {
  const items = chapters.map((ch, i) =>
    `    <li><a href="../chapters/chapter_${String(i+1).padStart(3,'0')}.xhtml">${escHtml(ch.title)}</a></li>`
  ).join('\n');
  return `'<' + 'xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8"/>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="../styles/main.css"/>
</head>
<body>
  <div class="toc">
    <h1>Table of Contents</h1>
    <ol class="toc-list">
${items}
    </ol>
  </div>
</body>
</html>`;
}

function makeCSS(fontSize, theme) {
  const fonts = { small:'0.85em', medium:'1em', large:'1.15em' };
  const themes = {
    light: { bg:'#ffffff', text:'#1f2937', accent:'#dc2626', muted:'#6b7280', border:'#e5e7eb' },
    sepia: { bg:'#f9f3e3', text:'#3c2f1f', accent:'#8b4513', muted:'#7a6040', border:'#d4c4a0' },
    paper: { bg:'#f5f5ef', text:'#2c2c2c', accent:'#c41e3a', muted:'#666', border:'#ddd' },
  };
  const t = themes[theme] || themes.light;
  const fs = fonts[fontSize] || '1em';
  return `
body { background-color: ${t.bg}; color: ${t.text}; font-family: Georgia, 'Times New Roman', serif; font-size: ${fs}; line-height: 1.75; margin: 0; padding: 0; }
.chapter { max-width: 40em; margin: 0 auto; padding: 2em 1.5em 4em; }
.chapter-title { font-size: 1.8em; font-weight: bold; color: ${t.accent}; border-bottom: 2px solid ${t.border}; padding-bottom: 0.4em; margin-bottom: 1em; line-height: 1.2; }
h1 { font-size: 1.8em; color: ${t.accent}; margin: 0 0 0.8em; line-height: 1.2; }
h2 { font-size: 1.25em; color: ${t.text}; margin: 1.5em 0 0.5em; font-weight: bold; }
h3 { font-size: 1.05em; color: ${t.muted}; margin: 1.2em 0 0.4em; font-weight: bold; }
p { margin: 0 0 0.85em; text-align: left; }
p.page-ref { color: ${t.muted}; font-size: 0.72em; text-align: center; font-style: italic; margin: 1em 0 0.5em; letter-spacing: 0.05em; }
a { color: ${t.accent}; text-decoration: none; }
/* Cover */
.cover-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: ${t.bg}; }
.cover-inner { text-align: center; padding: 3em 2em; max-width: 30em; }
.cover-accent { width: 60px; height: 4px; background: ${t.accent}; margin: 0 auto 1.5em; border-radius: 2px; }
.cover-title { font-size: 2.2em; font-weight: bold; color: ${t.text}; line-height: 1.2; margin: 0 0 0.5em; }
.cover-author { font-size: 1.1em; color: ${t.muted}; font-style: italic; margin: 0; }
/* TOC */
.toc { max-width: 35em; margin: 0 auto; padding: 2em 1.5em; }
.toc h1 { color: ${t.accent}; border-bottom: 2px solid ${t.border}; padding-bottom: 0.4em; margin-bottom: 1em; }
.toc-list { padding-left: 1.5em; }
.toc-list li { margin-bottom: 0.5em; }
.toc-list a { color: ${t.text}; font-size: 0.95em; }
.toc-list a:hover { color: ${t.accent}; }
`;
}

function makeOPF(bookId, title, author, lang, chapters, hasCover, hasTOC) {
  const manifest_items = [];
  const spine_items    = [];

  if (hasCover) {
    manifest_items.push(`    <item id="cover" href="pages/cover.xhtml" media-type="application/xhtml+xml"/>`);
    spine_items.push(`    <itemref idref="cover"/>`);
  }
  if (hasTOC) {
    manifest_items.push(`    <item id="toc" href="pages/toc.xhtml" media-type="application/xhtml+xml"/>`);
    spine_items.push(`    <itemref idref="toc"/>`);
  }
  chapters.forEach((ch, i) => {
    const id   = `chapter_${String(i+1).padStart(3,'0')}`;
    const href = `chapters/${id}.xhtml`;
    manifest_items.push(`    <item id="${id}" href="${href}" media-type="application/xhtml+xml"/>`);
    spine_items.push(`    <itemref idref="${id}"/>`);
  });

  const now = new Date().toISOString().split('T')[0];
  return `'<' + 'xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
    <dc:identifier id="BookId">${escHtml(bookId)}</dc:identifier>
    <dc:title>${escHtml(title)}</dc:title>
    <dc:creator>${escHtml(author)}</dc:creator>
    <dc:language>${escHtml(lang)}</dc:language>
    <dc:date>${now}</dc:date>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/,'Z')}</meta>
  </metadata>
  <manifest>
    <item id="css" href="styles/main.css" media-type="text/css"/>
    <item id="nav" href="pages/nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
${manifest_items.join('\n')}
  </manifest>
  <spine>
${spine_items.join('\n')}
  </spine>
</package>`;
}

function makeNavXHTML(title, chapters, hasCover, hasTOC) {
  const items = [];
  if (hasCover) items.push(`      <li><a href="cover.xhtml">Cover</a></li>`);
  if (hasTOC)   items.push(`      <li><a href="toc.xhtml">Table of Contents</a></li>`);
  chapters.forEach((ch, i) => {
    const href = `../chapters/chapter_${String(i+1).padStart(3,'0')}.xhtml`;
    items.push(`      <li><a href="${href}">${escHtml(ch.title)}</a></li>`);
  });

  return `'<' + 'xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><meta charset="UTF-8"/><title>${escHtml(title)}</title></head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>${escHtml(title)}</h1>
    <ol>
${items.join('\n')}
    </ol>
  </nav>
</body>
</html>`;
}

// ─── Main conversion ──────────────────────────────────────────────────────────
document.getElementById('convertBtn').addEventListener('click', async () => {
  if (!chapters.length) return;

  convertBtn.disabled = true;
  progressArea.classList.remove('hidden');
  setProgress(0, 'Starting EPUB build…', 0);

  const title     = bookTitleInput.value.trim() || 'Untitled';
  const author    = bookAuthorInput.value.trim() || 'Unknown';
  const lang      = document.getElementById('bookLang').value;
  const fontSize  = document.getElementById('epubFont').value;
  const theme     = document.getElementById('epubTheme').value;
  const hasCover  = document.getElementById('optCover').checked;
  const hasTOC    = document.getElementById('optTOC').checked;
  const showPageRefs = document.getElementById('optPageRefs').checked;
  const preserveLB   = document.getElementById('optLineBreaks').checked;

  const settings = { showPageRefs, preserveLB, fontSize, theme };
  const bookId   = uid();

  try {
    const zip = new JSZip();

    // ── mimetype (must be first, uncompressed) ──
    setProgress(5, 'Setting up EPUB structure…', 2);
    zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

    // ── META-INF/container.xml ──
    zip.file('META-INF/container.xml',
`'<' + 'xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="EPUB/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

    // ── CSS ──
    setProgress(10, 'Generating styles…', 2);
    zip.file('EPUB/styles/main.css', makeCSS(fontSize, theme));

    // ── Cover ──
    if (hasCover) {
      setProgress(15, 'Building cover page…', 2);
      zip.file('EPUB/pages/cover.xhtml', makeCoverHTML(title, author, theme));
    }

    // ── TOC page ──
    if (hasTOC) {
      setProgress(20, 'Building table of contents…', 2);
      zip.file('EPUB/pages/toc.xhtml', makeTOCHTML(title, chapters));
    }

    // ── Nav ──
    zip.file('EPUB/pages/nav.xhtml', makeNavXHTML(title, chapters, hasCover, hasTOC));

    // ── Chapters ──
    setProgress(25, `Writing ${chapters.length} chapters…`, 2);
    for (let i = 0; i < chapters.length; i++) {
      const pct = 25 + ((i+1)/chapters.length)*50;
      setProgress(pct, `Writing chapter ${i+1} of ${chapters.length}…`, 2);
      const id   = `chapter_${String(i+1).padStart(3,'0')}`;
      const html = makeChapterHTML(chapters[i], i, settings);
      zip.file(`EPUB/chapters/${id}.xhtml`, html);
      if (i % 5 === 0) await new Promise(r => setTimeout(r, 0)); // yield
    }

    // ── OPF ──
    setProgress(78, 'Building package file…', 3);
    zip.file('EPUB/content.opf', makeOPF(bookId, title, author, lang, chapters, hasCover, hasTOC));

    // ── Generate ZIP ──
    setProgress(82, 'Packaging EPUB ZIP…', 3);
    await new Promise(r => setTimeout(r, 30));

    const blob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
      mimeType: 'application/epub+zip',
    }, meta => {
      setProgress(82 + meta.percent * 0.15, `Compressing… ${Math.round(meta.percent)}%`, 3);
    });

    // ── Download ──
    setProgress(99, 'Downloading…', 4);
    const fname = (currentFile?.name || 'document').replace(/\.pdf$/i, '') + '.epub';
    const url   = URL.createObjectURL(blob);
    const a     = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    setProgress(100, 'Done!', 4);
    setTimeout(() => {
      progressArea.classList.add('hidden');
      document.querySelectorAll('.pstep').forEach(s => s.className = 'pstep done');
    }, 1000);

    convertAnotherBtn.classList.remove('hidden');
    const kb = (blob.size / 1024).toFixed(1);
    toast(`EPUB created — ${chapters.length} chapters, ${kb} KB`);

  } catch(err) {
    console.error(err);
    toast('EPUB build failed: ' + err.message, true);
    progressArea.classList.add('hidden');
  } finally {
    convertBtn.disabled = false;
  }
});

// ─── Convert Another ──────────────────────────────────────────────────────────
convertAnotherBtn.addEventListener('click', () => {
  pdfDoc = null; currentFile = null;
  extractedPages = []; chapters = [];
  bookTitleInput.value = '';
  epubPreview.innerHTML = '<div class="preview-empty"><i class="fas fa-book-open"></i><p>EPUB preview will appear here</p></div>';
  chapterList.innerHTML = '';
  chapterTabs.innerHTML = '';
  uploadWrapper.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  toast('Ready for a new PDF file');
});

// ─── File Input / Drop Zone ───────────────────────────────────────────────────
async function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    toast('Please select a PDF file', true); return;
  }
  await loadPDF(file);
}

dropZone.addEventListener('dragover',  e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', ()  => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', async e => {
  e.preventDefault(); dropZone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) await handleFile(e.dataTransfer.files[0]);
});
document.getElementById('selectBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async e => {
  if (e.target.files[0]) await handleFile(e.target.files[0]);
  fileInput.value = '';
});

toast('PDF to EPUB ready — drop a PDF file to begin');
