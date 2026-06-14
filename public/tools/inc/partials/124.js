
    const { jsPDF } = window.jspdf;
    let comicFiles = [];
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
    const imageQuality = document.getElementById('imageQuality');
    const qualityVal = document.getElementById('qualityVal');
    const pageFit = document.getElementById('pageFit');
    const pageSize = document.getElementById('pageSize');
    const bgColor = document.getElementById('bgColor');

    imageQuality.addEventListener('input', () => qualityVal.textContent = imageQuality.value);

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
        comicFiles.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-index', idx);
            card.innerHTML = `
                <div class="file-preview">
                    <div class="file-icon"><i class="fas ${item.type === 'cbz' ? 'fa-file-archive' : 'fa-file-archive'}"></i></div>
                    <div class="file-name">${escapeHtml(item.name)}</div>
                    <div class="file-meta">${item.metadata?.pageCount || '?'} pages • ${item.type.toUpperCase()}</div>
                </div>
                <div class="file-actions">
                    <span class="status-badge status-${item.status}">${getStatusText(item.status)}</span>
                    <button class="delete-file-btn" data-index="${idx}"><i class="fas fa-times-circle"></i></button>
                </div>
            `;
            filesGrid.appendChild(card);
            card.querySelector('.delete-file-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                comicFiles.splice(idx, 1);
                updateFileGrid();
                updateStats();
                showToast(`Removed ${item.name}`);
            });
        });
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(filesGrid, { animation: 200, onEnd: () => {
            const newOrder = [];
            document.querySelectorAll('.file-card').forEach(card => newOrder.push(comicFiles[parseInt(card.dataset.index)]));
            comicFiles = newOrder;
            updateFileGrid();
        }});
        updateStats();
    }

    function getStatusText(status) {
        const map = { pending: 'Pending', extracting: 'Extracting', success: 'Ready', error: 'Error' };
        return map[status] || 'Pending';
    }

    function updateStats() {
        fileCountDisplay.textContent = comicFiles.length;
        convertAllBtn.disabled = comicFiles.length === 0;
    }

    function escapeHtml(str) { if (!str) return ''; return String(str).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }

    // Extract images from CBZ (ZIP) or CBR (using JSZip for both, CBR needs conversion note)
    async function extractImagesFromArchive(file, fileName) {
        return new Promise(async (resolve, reject) => {
            try {
                const isCbz = fileName.toLowerCase().endsWith('.cbz') || fileName.toLowerCase().endsWith('.zip');
                const isCbr = fileName.toLowerCase().endsWith('.cbr') || fileName.toLowerCase().endsWith('.rar');
                
                if (isCbr) {
                    // CBR (RAR) support note - browser can't extract RAR natively, provide guidance
                    reject(new Error('CBR (RAR) files require external extraction. Please convert to CBZ (ZIP) first or use CBZ format.'));
                    return;
                }
                
                // Handle CBZ/ZIP
                const arrayBuffer = await file.arrayBuffer();
                const zip = await JSZip.loadAsync(arrayBuffer);
                
                const imageFiles = [];
                const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
                
                for (let [filename, zipEntry] of Object.entries(zip.files)) {
                    if (!zipEntry.dir && imageExtensions.some(ext => filename.toLowerCase().endsWith(ext))) {
                        const blob = await zipEntry.async('blob');
                        const url = URL.createObjectURL(blob);
                        imageFiles.push({ name: filename, url, blob });
                    }
                }
                
                // Sort by filename (natural order for comic pages)
                imageFiles.sort((a, b) => {
                    const numA = parseInt(a.name.match(/\d+/)?.[0] || '0');
                    const numB = parseInt(b.name.match(/\d+/)?.[0] || '0');
                    return numA - numB;
                });
                
                if (imageFiles.length === 0) {
                    reject(new Error('No images found in archive'));
                    return;
                }
                
                resolve(imageFiles);
            } catch (err) {
                reject(err);
            }
        });
    }

    async function convertComicToPDF(comicItem, settings) {
        try {
            comicItem.status = 'extracting';
            updateFileGrid();
            
            progressMsg.textContent = `Extracting images from ${comicItem.name}...`;
            const images = await extractImagesFromArchive(comicItem.file, comicItem.name);
            
            if (!images || images.length === 0) throw new Error('No images extracted');
            
            progressMsg.textContent = `Converting ${images.length} pages to PDF...`;
            
            // Get page dimensions based on settings
            const pageSizeMap = { a4: [210, 297], letter: [215.9, 279.4], legal: [215.9, 355.6] };
            const [pageWidth, pageHeight] = pageSizeMap[settings.pageSize];
            
            const pdf = new jsPDF({ unit: 'mm', format: settings.pageSize, orientation: 'portrait' });
            let isFirstPage = true;
            let successCount = 0;
            
            for (let i = 0; i < images.length; i++) {
                const img = new Image();
                const imgUrl = images[i].url;
                
                await new Promise((resolve, reject) => {
                    img.onload = () => resolve();
                    img.onerror = () => reject(new Error(`Failed to load image: ${images[i].name}`));
                    img.src = imgUrl;
                });
                
                // Calculate image dimensions
                const imgWidthMm = (img.width * 25.4) / 96; // approximate DPI conversion
                const imgHeightMm = (img.height * 25.4) / 96;
                
                let finalWidth, finalHeight, x, y;
                const fit = settings.pageFit;
                
                if (fit === 'contain') {
                    const scale = Math.min(pageWidth / imgWidthMm, pageHeight / imgHeightMm);
                    finalWidth = imgWidthMm * scale;
                    finalHeight = imgHeightMm * scale;
                    x = (pageWidth - finalWidth) / 2;
                    y = (pageHeight - finalHeight) / 2;
                } else if (fit === 'cover') {
                    const scale = Math.max(pageWidth / imgWidthMm, pageHeight / imgHeightMm);
                    finalWidth = imgWidthMm * scale;
                    finalHeight = imgHeightMm * scale;
                    x = (pageWidth - finalWidth) / 2;
                    y = (pageHeight - finalHeight) / 2;
                } else {
                    finalWidth = imgWidthMm;
                    finalHeight = imgHeightMm;
                    x = (pageWidth - finalWidth) / 2;
                    y = (pageHeight - finalHeight) / 2;
                }
                
                if (!isFirstPage) pdf.addPage();
                isFirstPage = false;
                
                // Convert image to JPEG data URL with quality setting
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const imgData = canvas.toDataURL('image/jpeg', settings.imageQuality / 100);
                
                pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
                successCount++;
                
                // Clean up blob URL
                URL.revokeObjectURL(imgUrl);
                
                // Update progress within file
                const percent = Math.round(((i + 1) / images.length) * 100);
                progressMsg.textContent = `Converting ${comicItem.name}: ${percent}% (${i+1}/${images.length})`;
            }
            
            const pdfBlob = pdf.output('blob');
            comicItem.status = 'success';
            comicItem.pdfBlob = pdfBlob;
            comicItem.metadata = { pageCount: successCount };
            updateFileGrid();
            
            return { success: true, pageCount: successCount };
        } catch (err) {
            console.error(err);
            comicItem.status = 'error';
            updateFileGrid();
            return { success: false, error: err.message };
        }
    }

    async function convertAllFiles() {
        if (comicFiles.length === 0) { showToast('No files to convert', true); return; }
        
        convertAllBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        const settings = {
            imageQuality: parseInt(imageQuality.value),
            pageFit: pageFit.value,
            pageSize: pageSize.value,
            bgColor: bgColor.value
        };
        
        let successCount = 0;
        let totalPages = 0;
        let cbrSkipped = 0;
        
        for (let i = 0; i < comicFiles.length; i++) {
            const percent = Math.round(((i + 1) / comicFiles.length) * 100);
            progressBar.style.width = `${percent}%`;
            
            const result = await convertComicToPDF(comicFiles[i], settings);
            if (result.success) {
                successCount++;
                totalPages += result.pageCount;
            } else if (result.error && result.error.includes('RAR')) {
                cbrSkipped++;
                showToast(`${comicFiles[i].name}: ${result.error}`, true);
            }
        }
        
        progressMsg.textContent = `Complete! ${successCount}/${comicFiles.length} converted.`;
        
        let message = `Successfully converted ${successCount} comic(s) to PDF.<br>📄 Total pages: ${totalPages}`;
        if (cbrSkipped > 0) message += `<br>⚠️ ${cbrSkipped} CBR file(s) skipped (convert to CBZ first)`;
        
        resultMessage.innerHTML = message;
        resultSection.classList.add('show');
        progressArea.classList.add('hidden');
        convertAllBtn.disabled = false;
        
        if (successCount > 0) showToast(`✅ Converted ${successCount} comic(s) with ${totalPages} total pages`);
    }

    function downloadAllAsZip() {
        const successFiles = comicFiles.filter(f => f.status === 'success' && f.pdfBlob);
        if (successFiles.length === 0) { showToast('No converted files to download', true); return; }
        
        showLoading(true, 'Creating ZIP archive...');
        const zip = new JSZip();
        
        successFiles.forEach(file => {
            let safeName = file.name.replace(/\.(cbz|cbr|zip|rar)$/i, '').replace(/[^a-z0-9]/gi, '_').substring(0, 50);
            zip.file(`${safeName}.pdf`, file.pdfBlob);
        });
        
        zip.generateAsync({ type: 'blob' }).then(zipBlob => {
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `comics_to_pdf.zip`;
            a.click();
            URL.revokeObjectURL(url);
            showLoading(false);
            showToast(`Downloaded ${successFiles.length} PDF files`);
        }).catch(() => { showLoading(false); showToast('ZIP creation failed', true); });
    }

    function addFiles(files) {
        let added = 0;
        for (let file of files) {
            const ext = file.name.toLowerCase();
            if (ext.endsWith('.cbz') || ext.endsWith('.zip')) {
                comicFiles.push({ file, name: file.name, type: 'cbz', status: 'pending', pdfBlob: null, metadata: {} });
                added++;
            } else if (ext.endsWith('.cbr') || ext.endsWith('.rar')) {
                // CBR support warning
                comicFiles.push({ file, name: file.name, type: 'cbr', status: 'pending', pdfBlob: null, metadata: {} });
                added++;
                showToast(`Note: ${file.name} is CBR format. Browser support is limited. Consider converting to CBZ.`, false);
            } else {
                showToast(`Skipped ${file.name} (not CBZ/CBR)`, true);
            }
        }
        if (added > 0) {
            updateFileGrid();
            showToast(`Added ${added} comic file(s)`);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
        }
    }

    function resetToUpload() {
        comicFiles = [];
        updateFileGrid();
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        resultSection.classList.remove('show');
        progressArea.classList.add('hidden');
        progressBar.style.width = '0%';
        fileInput.value = '';
    }

    // Event handlers
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files.length) addFiles(Array.from(e.dataTransfer.files)); });
    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files.length) addFiles(Array.from(e.target.files)); fileInput.value = ''; });
    addMoreFilesBtn.addEventListener('click', () => fileInput.click());
    clearAllBtn.addEventListener('click', () => { if (comicFiles.length && confirm('Remove all files?')) resetToUpload(); });
    convertAllBtn.addEventListener('click', convertAllFiles);
    downloadAllBtn.addEventListener('click', downloadAllAsZip);
    convertAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('🎨 Comic Converter Ready — Upload CBZ files to convert to PDF');