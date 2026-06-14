
    const { jsPDF } = window.jspdf;
    let fb2Files = [];
    let sortableInstance = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const filesGrid = document.getElementById('filesGrid');
    const fileCountDisplay = document.getElementById('fileCountDisplay');
    const convertAllBtn = document.getElementById('convertAllBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const addMoreFilesBtn = document.getElementById('addMoreFilesBtn');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const progressMsg = document.getElementById('progressMsg');
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const fontSize = document.getElementById('fontSize');
    const fontSizeVal = document.getElementById('fontSizeVal');
    const pageSize = document.getElementById('pageSize');
    const bgColor = document.getElementById('bgColor');
    const renderContainer = document.getElementById('renderContainer');

    fontSize.addEventListener('input', () => fontSizeVal.textContent = fontSize.value);

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Processing...') {
        if (show) { loadingText.textContent = text; loadingOverlay.classList.add('show'); }
        else { loadingOverlay.classList.remove('show'); }
    }

    function updateFileGrid() {
        filesGrid.innerHTML = '';
        fb2Files.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-index', idx);
            card.innerHTML = `
                <div class="file-preview">
                    <div class="file-icon"><i class="fas fa-book"></i></div>
                    <div class="file-name">${escapeHtml(item.name)}</div>
                    <div class="file-meta">${item.metadata?.title || 'FB2 eBook'} • ${item.metadata?.pageCount || '?'} pages</div>
                </div>
                <div class="file-actions">
                    <span class="status-badge status-${item.status}">${item.status === 'pending' ? 'Pending' : (item.status === 'success' ? 'Ready' : 'Error')}</span>
                    <button class="delete-file-btn" data-index="${idx}"><i class="fas fa-times-circle"></i></button>
                </div>
            `;
            filesGrid.appendChild(card);
            card.querySelector('.delete-file-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                fb2Files.splice(idx, 1);
                updateFileGrid();
                updateStats();
                showToast(`Removed ${item.name}`);
            });
        });
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(filesGrid, { animation: 200, onEnd: () => {
            const newOrder = [];
            document.querySelectorAll('.file-card').forEach(card => newOrder.push(fb2Files[parseInt(card.dataset.index)]));
            fb2Files = newOrder;
            updateFileGrid();
        }});
        updateStats();
    }

    function updateStats() {
        fileCountDisplay.textContent = fb2Files.length;
        convertAllBtn.disabled = fb2Files.length === 0;
    }

    function escapeHtml(str) { if (!str) return ''; return String(str).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }

    // Extract and properly decode base64 images from FB2 binary elements
    function extractImagesFromFB2(xmlDoc) {
        const images = {};
        const binaryNodes = xmlDoc.querySelectorAll('binary');
        binaryNodes.forEach(bin => {
            const id = bin.getAttribute('id');
            const contentType = bin.getAttribute('content-type') || 'image/jpeg';
            let base64Data = bin.textContent.trim();
            if (id && base64Data) {
                // Determine image format from content-type
                let mime = contentType;
                if (mime.includes('png')) mime = 'image/png';
                else if (mime.includes('jpeg') || mime.includes('jpg')) mime = 'image/jpeg';
                else if (mime.includes('gif')) mime = 'image/gif';
                else mime = 'image/jpeg';
                
                const dataUrl = `data:${mime};base64,${base64Data}`;
                images[id] = dataUrl;
            }
        });
        return images;
    }

    // Recursively process FB2 nodes and convert to HTML with proper image embedding
    function processFB2Node(node, imagesMap) {
        if (node.nodeType === Node.TEXT_NODE) {
            return node.textContent;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return '';
        
        const tag = node.tagName.toLowerCase();
        let innerHtml = '';
        for (let child of node.childNodes) {
            innerHtml += processFB2Node(child, imagesMap);
        }
        
        // Handle images - CRITICAL FIX: extract actual image data
        if (tag === 'image') {
            let href = node.getAttribute('href') || node.getAttribute('xlink:href');
            if (href && href.startsWith('#')) {
                const imageId = href.substring(1);
                if (imagesMap[imageId]) {
                    return `<img src="${imagesMap[imageId]}" style="max-width: 100%; height: auto; display: block; margin: 1rem auto; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" alt="Book image" />`;
                } else {
                    console.warn(`Image not found: ${imageId}`);
                    return `<div style="background:#f3f4f6; padding:1rem; text-align:center; margin:1rem 0; border-radius:8px;"><i class="fas fa-image"></i> [Image: ${imageId}]</div>`;
                }
            }
            return '';
        }
        
        // Text formatting
        if (tag === 'strong' || tag === 'b') return `<strong>${innerHtml}</strong>`;
        if (tag === 'emphasis' || tag === 'i') return `<em>${innerHtml}</em>`;
        if (tag === 'strikethrough') return `<del>${innerHtml}</del>`;
        if (tag === 'subtitle') return `<h3 style="font-style: italic; text-align: center; margin: 1rem 0;">${innerHtml}</h3>`;
        if (tag === 'title') return `<h2 style="font-weight: bold; margin: 1.2rem 0 0.5rem 0; font-size: 1.3em;">${innerHtml}</h2>`;
        if (tag === 'p') return `<p style="margin: 0 0 0.8em 0; line-height: 1.5; text-align: justify;">${innerHtml}</p>`;
        if (tag === 'section') return `<div style="margin-bottom: 1em;">${innerHtml}</div>`;
        if (tag === 'poem') return `<div style="margin: 1rem 0; font-style: italic; border-left: 3px solid #7c3aed; padding-left: 1rem;">${innerHtml}</div>`;
        if (tag === 'stanza') return `<div style="margin: 0.5rem 0;">${innerHtml}</div>`;
        if (tag === 'v') return `<div style="margin-left: 2rem;">${innerHtml}</div>`;
        if (tag === 'empty-line') return `<div style="height: 1rem;"></div>`;
        
        // Default: just return inner content
        return innerHtml;
    }

    async function parseFB2ToFullHTML(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const xmlText = e.target.result;
                    const parser = new DOMParser();
                    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
                    if (xmlDoc.querySelector('parsererror')) throw new Error('Invalid FB2 XML structure');
                    
                    // Extract metadata
                    const titleElem = xmlDoc.querySelector('title-info book-title');
                    const title = titleElem ? titleElem.textContent : 'Unknown Title';
                    const firstName = xmlDoc.querySelector('author first-name');
                    const lastName = xmlDoc.querySelector('author last-name');
                    const author = `${firstName ? firstName.textContent : ''} ${lastName ? lastName.textContent : ''}`.trim() || 'Unknown Author';
                    
                    // Extract cover image if exists
                    const coverpage = xmlDoc.querySelector('coverpage');
                    let coverHtml = '';
                    if (coverpage) {
                        const coverImage = coverpage.querySelector('image');
                        if (coverImage) {
                            const href = coverImage.getAttribute('href') || coverImage.getAttribute('xlink:href');
                            if (href && href.startsWith('#')) {
                                const imagesMap = extractImagesFromFB2(xmlDoc);
                                if (imagesMap[href.substring(1)]) {
                                    coverHtml = `<div style="text-align: center; margin: 1rem 0 2rem 0;"><img src="${imagesMap[href.substring(1)]}" style="max-width: 80%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" alt="Cover" /></div>`;
                                }
                            }
                        }
                    }
                    
                    // Extract all images from binary elements
                    const imagesMap = extractImagesFromFB2(xmlDoc);
                    
                    // Process body content
                    const body = xmlDoc.querySelector('body');
                    if (!body) throw new Error('No body section found in FB2 file');
                    
                    let contentHtml = '';
                    for (let child of body.childNodes) {
                        contentHtml += processFB2Node(child, imagesMap);
                    }
                    
                    // Build complete HTML document for rendering
                    const fullHtml = `
                        <!DOCTYPE html>
                        <html>
                        <head><meta charset="UTF-8"><title>${escapeHtml(title)}</title></head>
                        <body style="font-family: 'Georgia', 'Times New Roman', serif; max-width: 650px; margin: 0 auto; padding: 40px 30px; background: ${bgColor.value};">
                            <h1 style="text-align: center; margin-bottom: 0.2em; font-size: 1.8em;">${escapeHtml(title)}</h1>
                            <p style="text-align: center; margin-bottom: 2em; color: #555; font-size: 1em;">${escapeHtml(author)}</p>
                            ${coverHtml}
                            <div style="line-height: 1.5;">
                                ${contentHtml}
                            </div>
                        </body>
                        </html>
                    `;
                    
                    resolve({ title, author, html: fullHtml, imageCount: Object.keys(imagesMap).length });
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    async function renderHTMLToPDF(htmlContent, settings) {
        return new Promise(async (resolve, reject) => {
            try {
                renderContainer.innerHTML = '';
                renderContainer.style.width = '650px';
                renderContainer.style.background = settings.bgColor;
                renderContainer.innerHTML = htmlContent;
                
                // Wait for all images to load completely
                const images = renderContainer.querySelectorAll('img');
                await Promise.all(Array.from(images).map(img => {
                    if (img.complete && img.naturalHeight > 0) return Promise.resolve();
                    return new Promise((resolveImg) => {
                        img.onload = () => resolveImg();
                        img.onerror = () => resolveImg(); // Continue even if image fails
                        if (img.complete) resolveImg();
                    });
                }));
                
                // Additional delay for rendering
                await new Promise(r => setTimeout(r, 200));
                
                const canvas = await html2canvas(renderContainer, {
                    scale: 2,
                    backgroundColor: settings.bgColor,
                    logging: false,
                    useCORS: true,
                    allowTaint: false,
                    windowWidth: renderContainer.scrollWidth,
                    windowHeight: renderContainer.scrollHeight
                });
                
                const imgData = canvas.toDataURL('image/jpeg', 0.92);
                const pdf = new jsPDF({ unit: 'mm', format: settings.pageSize, orientation: 'portrait' });
                
                const pageWidth = settings.pageSize === 'a4' ? 210 : 215.9;
                const pageHeight = settings.pageSize === 'a4' ? 297 : 279.4;
                const margin = 10;
                const imgWidth = pageWidth - (margin * 2);
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                let heightLeft = imgHeight;
                let position = 0;
                let pageCount = 1;
                
                pdf.addImage(imgData, 'JPEG', margin, margin + position, imgWidth, imgHeight);
                heightLeft -= (pageHeight - margin * 2);
                
                while (heightLeft > 0) {
                    position = heightLeft - imgHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'JPEG', margin, margin - position, imgWidth, imgHeight);
                    heightLeft -= (pageHeight - margin * 2);
                    pageCount++;
                }
                
                const blob = pdf.output('blob');
                resolve({ blob, pageCount });
            } catch (err) {
                reject(err);
            }
        });
    }

    async function convertSingleFile(fileItem, settings) {
        try {
            progressMsg.textContent = `Parsing ${fileItem.name} - extracting images...`;
            const { title, author, html, imageCount } = await parseFB2ToFullHTML(fileItem.file);
            progressMsg.textContent = `Rendering ${fileItem.name} with ${imageCount} image(s)...`;
            const { blob, pageCount } = await renderHTMLToPDF(html, settings);
            fileItem.status = 'success';
            fileItem.pdfBlob = blob;
            fileItem.metadata = { title, author, pageCount, imageCount };
            updateFileGrid();
            return true;
        } catch (err) {
            console.error(err);
            fileItem.status = 'error';
            fileItem.pdfBlob = null;
            showToast(`Error: ${fileItem.name} - ${err.message}`, true);
            updateFileGrid();
            return false;
        }
    }

    async function convertAllFiles() {
        if (fb2Files.length === 0) { showToast('No files to convert', true); return; }
        
        convertAllBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        const settings = {
            fontSize: parseInt(fontSize.value),
            pageSize: pageSize.value,
            bgColor: bgColor.value
        };
        
        let successCount = 0;
        let totalImages = 0;
        
        for (let i = 0; i < fb2Files.length; i++) {
            const percent = Math.round(((i + 1) / fb2Files.length) * 100);
            progressBar.style.width = `${percent}%`;
            const success = await convertSingleFile(fb2Files[i], settings);
            if (success) {
                successCount++;
                totalImages += (fb2Files[i].metadata.imageCount || 0);
            }
        }
        
        progressMsg.textContent = `Complete! ${successCount}/${fb2Files.length} converted.`;
        resultMessage.innerHTML = `<i class="fas fa-check-circle"></i> Successfully converted ${successCount} of ${fb2Files.length} FB2 files.<br>📄 Total pages: ${fb2Files.filter(f=>f.status==='success').reduce((sum,f)=>sum+(f.metadata.pageCount||0),0)}<br>🖼️ Total images embedded: ${totalImages}`;
        resultSection.classList.add('show');
        progressArea.classList.add('hidden');
        convertAllBtn.disabled = false;
        if (successCount > 0) showToast(`✅ Converted ${successCount} file(s) with all images preserved`);
    }

    function downloadAllAsZip() {
        const successFiles = fb2Files.filter(f => f.status === 'success' && f.pdfBlob);
        if (successFiles.length === 0) { showToast('No converted files to download', true); return; }
        showLoading(true, 'Creating ZIP archive...');
        const zip = new JSZip();
        successFiles.forEach(file => {
            let safeName = file.name.replace(/\.(fb2|xml)$/i, '').replace(/[^a-z0-9]/gi, '_').substring(0, 50);
            zip.file(`${safeName}.pdf`, file.pdfBlob);
        });
        zip.generateAsync({ type: 'blob' }).then(zipBlob => {
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `fb2_to_pdf_export.zip`;
            a.click();
            URL.revokeObjectURL(url);
            showLoading(false);
            showToast(`Downloaded ${successFiles.length} PDF files with images`);
        }).catch(() => { showLoading(false); showToast('ZIP creation failed', true); });
    }

    function addFiles(files) {
        let added = 0;
        for (let file of files) {
            if (file.name.toLowerCase().endsWith('.fb2') || file.name.toLowerCase().endsWith('.xml')) {
                fb2Files.push({ file, name: file.name, status: 'pending', pdfBlob: null, metadata: {} });
                added++;
            } else showToast(`Skipped ${file.name} (not FB2)`, true);
        }
        if (added > 0) {
            updateFileGrid();
            showToast(`Added ${added} FB2 file(s) - Images will be extracted`);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
        }
    }

    function resetToUpload() {
        fb2Files = [];
        updateFileGrid();
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files.length) addFiles(Array.from(e.dataTransfer.files)); });
    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files.length) addFiles(Array.from(e.target.files)); fileInput.value = ''; });
    addMoreFilesBtn.addEventListener('click', () => fileInput.click());
    clearAllBtn.addEventListener('click', () => { if (fb2Files.length && confirm('Remove all files?')) resetToUpload(); });
    convertAllBtn.addEventListener('click', convertAllFiles);
    downloadAllBtn.addEventListener('click', downloadAllAsZip);
    convertAnotherBtn.addEventListener('click', resetToUpload);
    showToast('🔥 FB2 Converter Ready - Images will appear correctly in PDF!');