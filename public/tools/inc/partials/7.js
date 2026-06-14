// ── State ──────────────────────────────────────────────────────────────
let epubZip     = null;
let epubMeta    = {};
let chapters    = [];   // [{title, htmlContent}]
let currentChIdx = 0;
let currentFile = null;

// ── Utils ──────────────────────────────────────────────────────────────
function fmtSize(b) {
    if (!b) return '—';
    const k = 1024, s = ['B','KB','MB','GB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return parseFloat((b / Math.pow(k, i)).toFixed(2)) + ' ' + s[i];
}

function toast(msg, type = 'info', dur = 4500) {
    const icons = { success:'fa-check-circle', error:'fa-times-circle', warning:'fa-exclamation-triangle', info:'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="fas ${icons[type]||icons.info}"></i><span>${msg}</span>`;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), dur);
}

function setProgress(pct, msg) {
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressText').textContent = msg;
}

function tick(ms = 0) { return new Promise(r => setTimeout(r, ms)); }

// ── Load EPUB ──────────────────────────────────────────────────────────
async function loadEPUB(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.epub')) {
        toast('Please select a valid .epub file.', 'error'); return;
    }
    currentFile = file;
    toast('Parsing EPUB…', 'info');

    try {
        const ab = await file.arrayBuffer();
        epubZip  = await JSZip.loadAsync(ab);

        // 1. Find container.xml → OPF path
        const containerXml = await readZipText(epubZip, 'META-INF/container.xml');
        const opfPath       = parseContainerXml(containerXml);
        if (!opfPath) throw new Error('Could not locate OPF file in EPUB.');

        // 2. Parse OPF for metadata + spine
        const opfText  = await readZipText(epubZip, opfPath);
        const opfBase  = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/') + 1) : '';
        const parsed   = parseOPF(opfText, opfBase);
        epubMeta       = parsed.meta;
        chapters       = parsed.chapters;

        // 3. Load HTML content for each spine item
        await loadChapterContents(opfBase);

        // 4. Update UI
        populateUI(file);

    } catch (err) {
        console.error(err);
        toast('Error parsing EPUB: ' + err.message, 'error', 8000);
    }
}

async function readZipText(zip, path) {
    // Try exact path, then case-insensitive
    let entry = zip.file(path);
    if (!entry) {
        const lower = path.toLowerCase();
        const keys  = Object.keys(zip.files);
        const key   = keys.find(k => k.toLowerCase() === lower);
        if (key) entry = zip.file(key);
    }
    if (!entry) throw new Error('File not found in EPUB: ' + path);
    return await entry.async('text');
}

function parseContainerXml(xml) {
    const match = xml.match(/full-path=["']([^"']+)["']/);
    return match ? match[1] : null;
}

function parseOPF(xml, base) {
    const parser = new DOMParser();
    const doc    = parser.parseFromString(xml, 'application/xml');

    // Metadata
    const get = (tag) => {
        const ns  = doc.querySelector(tag) || doc.querySelector(`*|${tag}`);
        return ns ? ns.textContent.trim() : '—';
    };

    const meta = {
        title    : get('title')    || get('dc\\:title'),
        author   : get('creator')  || get('dc\\:creator'),
        language : get('language') || get('dc\\:language'),
        publisher: get('publisher')|| '—',
        date     : get('date')     || '—',
    };

    // Fix DOMParser namespace quirks
    ['title','author','language'].forEach(k => {
        if (!meta[k] || meta[k] === '—') {
            const m = xml.match(new RegExp(`<dc:${k === 'author' ? 'creator' : k}[^>]*>([^<]+)</`));
            if (m) meta[k] = m[1].trim();
        }
    });

    // Manifest: id → href
    const manifest = {};
    doc.querySelectorAll('manifest item, item').forEach(item => {
        const id   = item.getAttribute('id');
        const href = item.getAttribute('href');
        const mt   = item.getAttribute('media-type') || '';
        if (id && href) manifest[id] = { href: base + href, mediaType: mt };
    });

    // Spine: ordered list of idref
    const spineItems = [];
    doc.querySelectorAll('spine itemref, itemref').forEach(ref => {
        const idref = ref.getAttribute('idref');
        if (idref && manifest[idref]) spineItems.push(manifest[idref]);
    });

    // Build chapter list from spine
    const chapters = spineItems
        .filter(s => s.mediaType.includes('html') || s.mediaType.includes('xhtml') || s.href.match(/\.(html|xhtml|htm)$/i))
        .map((s, i) => ({ title: `Chapter ${i + 1}`, href: s.href, htmlContent: '' }));

    // Try to get chapter titles from NCX or NAV
    const ncxItem = Object.values(manifest).find(v => v.mediaType.includes('ncx') || v.href.endsWith('.ncx'));
    const navItem = Object.values(manifest).find(v => v.mediaType.includes('nav') || v.href.match(/nav\.x?html$/i));

    return { meta, chapters, manifest, ncxHref: ncxItem?.href, navHref: navItem?.href };
}

async function loadChapterContents(opfBase) {
    // Load each chapter's HTML
    let hasNCX = false;

    for (let i = 0; i < chapters.length; i++) {
        try {
            const text = await readZipText(epubZip, chapters[i].href);
            chapters[i].htmlContent = text;

            // Extract a title from the HTML if possible
            const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i)
                || text.match(/<h1[^>]*>([^<]+)<\/h1>/i)
                || text.match(/<h2[^>]*>([^<]+)<\/h2>/i);
            if (titleMatch) {
                const rawTitle = titleMatch[1].replace(/<[^>]+>/g, '').trim();
                if (rawTitle.length > 0 && rawTitle.length < 100) {
                    chapters[i].title = rawTitle;
                }
            }
        } catch (e) {
            chapters[i].htmlContent = '<p><em>Chapter content could not be loaded.</em></p>';
        }
    }

    // Trim empty chapters
    chapters = chapters.filter(c => c.htmlContent.trim().length > 50);
}

// ── Populate UI ─────────────────────────────────────────────────────────
function populateUI(file) {
    const t = (id, val) => { if (document.getElementById(id)) document.getElementById(id).textContent = val; };

    const title  = epubMeta.title  || file.name.replace('.epub','');
    const author = epubMeta.author || 'Unknown Author';
    const lang   = epubMeta.language || '—';

    t('epubTitle',    title);
    t('epubAuthor',   author);
    t('chapterCount', chapters.length);
    t('fileSize',     fmtSize(file.size));
    t('cardTitle',    title);
    t('cardAuthor',   author);
    t('cardChapters', chapters.length);
    t('cardLang',     lang);
    t('totCh',        chapters.length);

    // Build TOC list
    const toc = document.getElementById('tocList');
    toc.innerHTML = chapters.map((ch, i) =>
        `<div class="toc-item">
            <span class="ch-num">${i+1}.</span>
            <i class="fas fa-file-alt"></i>
            <span>${escHtml(ch.title)}</span>
        </div>`
    ).join('');

    // Show first chapter preview
    currentChIdx = 0;
    renderPreview(0);

    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('editorPanel').classList.remove('hidden');

    toast(`Loaded "${title}" — ${chapters.length} chapter(s) found`, 'success');
}

// ── Preview ────────────────────────────────────────────────────────────
function renderPreview(idx) {
    if (idx < 0 || idx >= chapters.length) return;
    currentChIdx = idx;

    const ch  = chapters[idx];
    const box = document.getElementById('previewBox');

    // Parse HTML and sanitize a bit
    const parser = new DOMParser();
    const doc    = parser.parseFromString(ch.htmlContent, 'text/html');

    // Remove scripts, styles, nav elements
    doc.querySelectorAll('script, style, nav, [epub\\:type="toc"]').forEach(el => el.remove());

    // Get body content
    const body = doc.body ? doc.body.innerHTML : doc.documentElement.innerHTML;
    box.innerHTML = body;

    // Fix images: remove broken ones (since blob URLs won't resolve)
    box.querySelectorAll('img').forEach(img => img.remove());

    document.getElementById('curCh').textContent = idx + 1;
    document.getElementById('prevCh').disabled = idx <= 0;
    document.getElementById('nextCh').disabled = idx >= chapters.length - 1;

    box.scrollTop = 0;
}

function changeChapter(delta) {
    const next = currentChIdx + delta;
    if (next >= 0 && next < chapters.length) renderPreview(next);
}

// ── Convert to PDF ─────────────────────────────────────────────────────
async function convertToPDF() {
    if (!chapters.length) { toast('No EPUB loaded.', 'error'); return; }

    const btn = document.getElementById('convertBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting…';

    const pw = document.getElementById('progressWrap');
    pw.style.display = 'block';
    setProgress(0, 'Initializing…');

    try {
        const { jsPDF } = window.jspdf;

        const pageSize  = document.getElementById('pageSize').value;
        const fontSize  = parseInt(document.getElementById('fontSize').value);
        const fontStyle = document.getElementById('fontStyle').value;
        const margVal   = document.getElementById('margins').value;
        const addTOC    = document.getElementById('addTOC').checked;
        const addNums   = document.getElementById('addPageNums').checked;
        const chBreak   = document.getElementById('chBreak').checked;

        const marginMap = { narrow: 12, normal: 20, wide: 30 };
        const margin    = marginMap[margVal] || 20;

        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: pageSize });

        const pW = pdf.internal.pageSize.getWidth();
        const pH = pdf.internal.pageSize.getHeight();
        const usableW = pW - margin * 2;
        const lineH   = fontSize * 0.45;
        const bodyFont = fontStyle === 'times' ? 'times' : fontStyle === 'courier' ? 'courier' : 'helvetica';

        let curY = margin;
        let pageNum = 1;

        function addNewPage() {
            pdf.addPage();
            pageNum++;
            curY = margin;
        }

        function checkY(needed = lineH * 2) {
            if (curY + needed > pH - margin - 8) {
                addNewPage();
                return true;
            }
            return false;
        }

        function drawPageNum() {
            if (!addNums) return;
            const pnFontSize = 9;
            pdf.setFont(bodyFont, 'normal');
            pdf.setFontSize(pnFontSize);
            pdf.setTextColor(150, 150, 150);
            pdf.text(String(pageNum), pW / 2, pH - 8, { align: 'center' });
        }

        // ── Cover Page ─────────────────────────────────────────────────
        setProgress(5, 'Creating cover page…');

        pdf.setFillColor(37, 99, 235);
        pdf.rect(0, 0, pW, pH / 3, 'F');
        pdf.setFillColor(29, 78, 216);
        pdf.rect(0, pH / 3, pW, 3, 'F');

        pdf.setFont(bodyFont, 'bold');
        pdf.setFontSize(Math.min(24, fontSize + 12));
        pdf.setTextColor(255, 255, 255);
        const titleLines = pdf.splitTextToSize(epubMeta.title || currentFile.name, usableW - 20);
        pdf.text(titleLines, pW / 2, pH / 6, { align: 'center' });

        pdf.setFontSize(fontSize + 2);
        pdf.setTextColor(191, 219, 254);
        pdf.text(epubMeta.author || '', pW / 2, pH / 4.5, { align: 'center' });

        if (epubMeta.publisher && epubMeta.publisher !== '—') {
            pdf.setFontSize(fontSize - 1);
            pdf.setTextColor(147, 197, 253);
            pdf.text(epubMeta.publisher, pW / 2, pH / 4 + 6, { align: 'center' });
        }

        // Metadata block at bottom of cover
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`${chapters.length} Chapter${chapters.length !== 1 ? 's' : ''}`, margin, pH - 25);
        pdf.text(`Language: ${epubMeta.language || '—'}`, margin, pH - 19);
        pdf.text(`Converted: ${new Date().toLocaleDateString()}`, margin, pH - 13);

        drawPageNum();

        // ── TOC Page ───────────────────────────────────────────────────
        if (addTOC) {
            setProgress(10, 'Adding table of contents…');
            addNewPage();
            curY = margin;

            pdf.setFont(bodyFont, 'bold');
            pdf.setFontSize(fontSize + 6);
            pdf.setTextColor(37, 99, 235);
            pdf.text('Table of Contents', margin, curY);
            curY += lineH * 2.5;

            pdf.setFillColor(37, 99, 235);
            pdf.rect(margin, curY, usableW, 0.5, 'F');
            curY += lineH;

            chapters.forEach((ch, i) => {
                checkY();
                pdf.setFont(bodyFont, 'normal');
                pdf.setFontSize(fontSize);
                pdf.setTextColor(30, 30, 30);

                const chTitle = `${i + 1}.  ${ch.title}`;
                const trunc   = pdf.splitTextToSize(chTitle, usableW - 20)[0];
                pdf.text(trunc, margin + 4, curY);

                // Dots
                pdf.setTextColor(180, 180, 180);
                pdf.setFontSize(fontSize - 2);
                pdf.text('· · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·', margin + 4, curY + lineH * 0.35);

                curY += lineH * 1.5;
            });

            drawPageNum();
        }

        // ── Chapters ───────────────────────────────────────────────────
        const totalChapters = chapters.length;

        for (let ci = 0; ci < totalChapters; ci++) {
            const progress = 15 + Math.round((ci / totalChapters) * 80);
            setProgress(progress, `Converting chapter ${ci + 1} of ${totalChapters}: ${chapters[ci].title}`);
            await tick(0);

            if (chBreak) addNewPage();

            const ch     = chapters[ci];
            const parser = new DOMParser();
            const htmlDoc = parser.parseFromString(ch.htmlContent, 'text/html');
            htmlDoc.querySelectorAll('script, style, nav').forEach(el => el.remove());

            // Chapter heading
            pdf.setFont(bodyFont, 'bold');
            pdf.setFontSize(fontSize + 5);
            pdf.setTextColor(37, 99, 235);
            checkY(lineH * 3);

            // Draw heading rule
            pdf.setFillColor(37, 99, 235);
            pdf.rect(margin, curY - 2, 3, lineH * 1.8, 'F');

            const headLines = pdf.splitTextToSize(ch.title, usableW - 10);
            pdf.text(headLines, margin + 7, curY + lineH * 0.5);
            curY += lineH * 1.8 * headLines.length + lineH;

            pdf.setFillColor(200, 220, 255);
            pdf.rect(margin, curY, usableW, 0.5, 'F');
            curY += lineH * 1.2;

            // Walk through the DOM and render text nodes
            renderNode(htmlDoc.body, pdf, bodyFont, fontSize, margin, usableW, lineH, pH, pW);

            drawPageNum();
        }

        // ── Add page numbers retroactively if needed ───────────────────
        setProgress(97, 'Finalizing…');
        await tick(0);

        const title  = (epubMeta.title || currentFile.name).replace('.epub', '');
        const safe   = title.replace(/[^a-z0-9\-_\s]/gi, '').trim().replace(/\s+/g, '_');
        const output = `${safe}_converted.pdf`;

        pdf.save(output);
        setProgress(100, 'Done! PDF downloaded.');
        toast(`Successfully converted "${title}" — PDF downloaded!`, 'success', 6000);

    } catch (err) {
        console.error(err);
        toast('Conversion error: ' + err.message, 'error', 8000);
        setProgress(0, '');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert &amp; Download PDF';
        setTimeout(() => { document.getElementById('progressWrap').style.display = 'none'; setProgress(0,''); }, 3500);
    }
}

// ── DOM → PDF text renderer ────────────────────────────────────────────
function renderNode(node, pdf, font, baseSize, margin, usableW, lineH, pH, pW) {
    if (!node) return;

    const children = Array.from(node.childNodes);

    for (const child of children) {
        if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent.replace(/\s+/g, ' ').trim();
            if (text.length < 2) continue;
            writeText(pdf, text, font, 'normal', baseSize, 30, 30, 30, margin, usableW, lineH, pH, pW);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
            const tag = child.tagName.toLowerCase();

            if (['script','style','img','svg','figure','nav','aside'].includes(tag)) continue;

            if (['h1','h2'].includes(tag)) {
                const txt = child.textContent.trim();
                if (!txt) continue;
                addSpacing(lineH * 0.8);
                writeText(pdf, txt, font, 'bold', baseSize + 4, 37, 99, 235, margin, usableW, lineH * 1.4, pH, pW);
                addSpacing(lineH * 0.3);
            } else if (['h3','h4','h5','h6'].includes(tag)) {
                const txt = child.textContent.trim();
                if (!txt) continue;
                addSpacing(lineH * 0.5);
                writeText(pdf, txt, font, 'bold', baseSize + 1, 50, 50, 50, margin, usableW, lineH * 1.2, pH, pW);
                addSpacing(lineH * 0.2);
            } else if (tag === 'p') {
                const txt = child.textContent.replace(/\s+/g, ' ').trim();
                if (!txt) continue;
                addSpacing(lineH * 0.25);
                writeText(pdf, txt, font, 'normal', baseSize, 30, 30, 30, margin, usableW, lineH, pH, pW);
                addSpacing(lineH * 0.25);
            } else if (tag === 'blockquote') {
                const txt = child.textContent.replace(/\s+/g, ' ').trim();
                if (!txt) continue;
                addSpacing(lineH * 0.3);
                // Draw left bar
                pdf.setFillColor(37, 99, 235);
                pdf.rect(margin, curY - lineH * 0.5, 2, lineH * 1.5, 'F');
                writeText(pdf, txt, font, 'italic', baseSize - 1, 80, 80, 100, margin + 6, usableW - 6, lineH, pH, pW);
                addSpacing(lineH * 0.3);
            } else if (['li'].includes(tag)) {
                const txt = child.textContent.replace(/\s+/g, ' ').trim();
                if (!txt) continue;
                pdf.setFont(font, 'normal');
                pdf.setFontSize(baseSize);
                pdf.setTextColor(30, 30, 30);
                checkY(lineH);
                pdf.circle(margin + 3, curY - lineH * 0.2, 0.8, 'F');
                const lines = pdf.splitTextToSize(txt, usableW - 10);
                pdf.text(lines, margin + 8, curY);
                curY += lineH * lines.length + lineH * 0.2;
            } else if (['em','i','strong','b','span','a','div','section','article','body'].includes(tag)) {
                renderNode(child, pdf, font, baseSize, margin, usableW, lineH, pH, pW);
            } else {
                renderNode(child, pdf, font, baseSize, margin, usableW, lineH, pH, pW);
            }
        }
    }

    function addSpacing(amt) { curY += amt; }
    function checkY(needed) {
        if (curY + needed > pH - margin - 8) { pdf.addPage(); curY = margin; return true; }
        return false;
    }
    function writeText(pdf2, text, fnt, style, size, r, g, b, mg, uw, lh, ph2, pw2) {
        pdf2.setFont(fnt, style);
        pdf2.setFontSize(size);
        pdf2.setTextColor(r, g, b);
        const lines = pdf2.splitTextToSize(text, uw);
        for (const line of lines) {
            checkY(lh);
            pdf2.text(line, mg, curY);
            curY += lh;
        }
    }
}

// curY needs to be accessible by renderNode helpers above
// We proxy it through a shared closure approach — store on a shared obj
let curY = 20; // will be reset during conversion — this is just a fallback

// ── Reset ──────────────────────────────────────────────────────────────
function resetTool() {
    epubZip = null; epubMeta = {}; chapters = []; currentChIdx = 0; currentFile = null;
    document.getElementById('uploadSection').classList.remove('hidden');
    document.getElementById('editorPanel').classList.add('hidden');
    document.getElementById('epubInput').value = '';
    document.getElementById('progressWrap').style.display = 'none';
    setProgress(0, '');
}

function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Events ─────────────────────────────────────────────────────────────
document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('epubInput').click());
document.getElementById('epubInput').addEventListener('change', e => {
    if (e.target.files[0]) loadEPUB(e.target.files[0]);
});

const dropArea = document.getElementById('uploadSection');
dropArea.addEventListener('dragover',  e => { e.preventDefault(); dropArea.classList.add('dragover'); });
dropArea.addEventListener('dragleave', ()  => dropArea.classList.remove('dragover'));
dropArea.addEventListener('drop',      e  => {
    e.preventDefault(); dropArea.classList.remove('dragover');
    const f = e.dataTransfer.files[0];
    if (f) loadEPUB(f);
    else toast('Please drop a valid .epub file.', 'error');
});

toast('Upload an EPUB file to convert it to PDF.', 'info', 5000);
