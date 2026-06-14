
    const { jsPDF } = window.jspdf;
    let wpdFiles = [];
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
    const lineHeight = document.getElementById('lineHeight');
    const bgColor = document.getElementById('bgColor');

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
        wpdFiles.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-index', idx);
            card.innerHTML = `
                <div class="file-preview">
                    <div class="file-icon"><i class="fas fa-file-alt"></i></div>
                    <div class="file-name">${escapeHtml(item.name)}</div>
                    <div class="file-meta">${item.metadata?.charCount || '?'} chars • WPD</div>
                    ${item.metadata?.preview ? `<div class="preview-text">${escapeHtml(item.metadata.preview.substring(0, 60))}...</div>` : ''}
                </div>
                <div class="file-actions">
                    <span class="status-badge status-${item.status}">${getStatusText(item.status)}</span>
                    <button class="delete-file-btn" data-index="${idx}"><i class="fas fa-times-circle"></i></button>
                </div>
            `;
            filesGrid.appendChild(card);
            card.querySelector('.delete-file-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                wpdFiles.splice(idx, 1);
                updateFileGrid();
                updateStats();
                showToast(`Removed ${item.name}`);
            });
        });
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(filesGrid, { animation: 200, onEnd: () => {
            const newOrder = [];
            document.querySelectorAll('.file-card').forEach(card => newOrder.push(wpdFiles[parseInt(card.dataset.index)]));
            wpdFiles = newOrder;
            updateFileGrid();
        }});
        updateStats();
    }

    function getStatusText(status) {
        const map = { pending: 'Pending', extracting: 'Extracting', success: 'Ready', error: 'Error' };
        return map[status] || 'Pending';
    }

    function updateStats() {
        fileCountDisplay.textContent = wpdFiles.length;
        convertAllBtn.disabled = wpdFiles.length === 0;
    }

    function escapeHtml(str) { if (!str) return ''; return String(str).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }

    // Extract text from WPD file (binary format - extract readable ASCII/Unicode text)
    async function extractTextFromWPD(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const buffer = e.target.result;
                    const bytes = new Uint8Array(buffer);
                    
                    // WPD files contain text interspersed with formatting codes
                    // Extract readable text (ASCII printable characters and Unicode)
                    let text = '';
                    let inText = false;
                    
                    for (let i = 0; i < bytes.length; i++) {
                        const byte = bytes[i];
                        // Printable ASCII range or extended characters
                        if ((byte >= 32 && byte <= 126) || byte >= 160) {
                            // Check for common WPD control codes to skip
                            if (byte !== 0 && byte !== 1 && byte !== 2 && byte !== 3 && byte !== 4 && byte !== 5 && byte !== 6 && byte !== 7 && byte !== 8 && byte !== 11 && byte !== 12 && byte !== 14 && byte !== 15 && byte !== 16 && byte !== 17 && byte !== 18 && byte !== 19 && byte !== 20 && byte !== 21 && byte !== 22 && byte !== 23 && byte !== 24 && byte !== 25 && byte !== 26 && byte !== 27 && byte !== 28 && byte !== 29 && byte !== 30 && byte !== 31) {
                                // Decode as UTF-8 character
                                if (byte < 128) {
                                    text += String.fromCharCode(byte);
                                } else if (byte >= 192) {
                                    // Try to decode multi-byte UTF-8
                                    let codePoint = byte;
                                    let bytesNeeded = 0;
                                    if ((byte & 0xE0) === 0xC0) bytesNeeded = 1;
                                    else if ((byte & 0xF0) === 0xE0) bytesNeeded = 2;
                                    else if ((byte & 0xF8) === 0xF0) bytesNeeded = 3;
                                    
                                    if (bytesNeeded > 0 && i + bytesNeeded < bytes.length) {
                                        let utf8Bytes = [byte];
                                        for (let j = 1; j <= bytesNeeded; j++) utf8Bytes.push(bytes[i + j]);
                                        const decoder = new TextDecoder('utf-8');
                                        const chunk = new Uint8Array(utf8Bytes);
                                        text += decoder.decode(chunk);
                                        i += bytesNeeded;
                                    } else {
                                        text += '?';
                                    }
                                } else {
                                    text += String.fromCharCode(byte);
                                }
                            }
                        } else if (byte === 10 || byte === 13) {
                            // Line breaks
                            if (text.length > 0 && text[text.length - 1] !== '\n') {
                                text += '\n';
                            }
                        }
                    }
                    
                    // Clean up text: remove excessive whitespace and null characters
                    text = text.replace(/\0/g, '').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
                    
                    if (text.length === 0) {
                        reject(new Error('No readable text found in WPD file. The file may be corrupted or contain only formatting codes.'));
                        return;
                    }
                    
                    // Get preview (first 100 chars)
                    const preview = text.substring(0, 100);
                    resolve({ text, charCount: text.length, preview });
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    // Convert extracted text to PDF with proper formatting
    async function textToPDF(text, fileName, settings) {
        return new Promise((resolve, reject) => {
            try {
                const { jsPDF } = window.jspdf;
                const pageSizeMap = { a4: [210, 297], letter: [215.9, 279.4], legal: [215.9, 355.6] };
                const [pageWidth, pageHeight] = pageSizeMap[settings.pageSize];
                const margin = 15; // mm
                const fontSizePt = settings.fontSize;
                const lineHeightFactor = parseFloat(settings.lineHeight);
                const lineHeightMm = fontSizePt * 0.352778 * lineHeightFactor;
                const textWidth = pageWidth - (margin * 2);
                
                const doc = new jsPDF({ unit: 'mm', format: settings.pageSize, orientation: 'portrait' });
                
                // Set font
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(fontSizePt);
                doc.setTextColor(0, 0, 0);
                
                // Add title from filename
                let yPos = margin;
                const title = fileName.replace(/\.wpd$/i, '').replace(/_/g, ' ');
                doc.setFontSize(fontSizePt + 4);
                doc.setFont('helvetica', 'bold');
                const titleLines = doc.splitTextToSize(title, textWidth);
                doc.text(titleLines, margin, yPos);
                yPos += titleLines.length * (fontSizePt + 4) * 0.352778 + 8;
                
                // Add content
                doc.setFontSize(fontSizePt);
                doc.setFont('helvetica', 'normal');
                
                // Split text into paragraphs
                const paragraphs = text.split(/\n+/);
                
                for (let para of paragraphs) {
                    if (para.trim().length === 0) continue;
                    
                    const lines = doc.splitTextToSize(para.trim(), textWidth);
                    for (let line of lines) {
                        if (yPos + lineHeightMm > pageHeight - margin) {
                            doc.addPage();
                            yPos = margin;
                        }
                        doc.text(line, margin, yPos);
                        yPos += lineHeightMm;
                    }
                    // Add paragraph spacing
                    yPos += lineHeightMm * 0.5;
                    if (yPos > pageHeight - margin) {
                        doc.addPage();
                        yPos = margin;
                    }
                }
                
                const pdfBlob = doc.output('blob');
                resolve(pdfBlob);
            } catch (err) {
                reject(err);
            }
        });
    }

    async function convertSingleFile(fileItem, settings) {
        try {
            fileItem.status = 'extracting';
            updateFileGrid();
            
            progressMsg.textContent = `Extracting text from ${fileItem.name}...`;
            const { text, charCount, preview } = await extractTextFromWPD(fileItem.file);
            
            if (!text || text.length === 0) throw new Error('No text content extracted');
            
            progressMsg.textContent = `Converting ${fileItem.name} to PDF (${charCount} characters)...`;
            const pdfBlob = await textToPDF(text, fileItem.name, settings);
            
            fileItem.status = 'success';
            fileItem.pdfBlob = pdfBlob;
            fileItem.metadata = { charCount, preview };
            updateFileGrid();
            
            return { success: true, charCount };
        } catch (err) {
            console.error(err);
            fileItem.status = 'error';
            fileItem.pdfBlob = null;
            updateFileGrid();
            return { success: false, error: err.message };
        }
    }

    async function convertAllFiles() {
        if (wpdFiles.length === 0) { showToast('No files to convert', true); return; }
        
        convertAllBtn.disabled = true;
        progressArea.classList.remove('hidden');
        resultSection.classList.remove('show');
        progressBar.style.width = '0%';
        
        const settings = {
            fontSize: parseInt(fontSize.value),
            pageSize: pageSize.value,
            lineHeight: lineHeight.value,
            bgColor: bgColor.value
        };
        
        let successCount = 0;
        let totalChars = 0;
        
        for (let i = 0; i < wpdFiles.length; i++) {
            const percent = Math.round(((i + 1) / wpdFiles.length) * 100);
            progressBar.style.width = `${percent}%`;
            
            const result = await convertSingleFile(wpdFiles[i], settings);
            if (result.success) {
                successCount++;
                totalChars += result.charCount;
            }
        }
        
        progressMsg.textContent = `Complete! ${successCount}/${wpdFiles.length} converted.`;
        
        let message = `Successfully converted ${successCount} of ${wpdFiles.length} WPD document(s) to PDF.<br>📝 Total characters processed: ${totalChars.toLocaleString()}`;
        if (successCount > 0) message += `<br>📄 PDF files ready for download`;
        
        resultMessage.innerHTML = message;
        resultSection.classList.add('show');
        progressArea.classList.add('hidden');
        convertAllBtn.disabled = false;
        
        if (successCount > 0) showToast(`✅ Converted ${successCount} WPD file(s) successfully`);
    }

    function downloadAllAsZip() {
        const successFiles = wpdFiles.filter(f => f.status === 'success' && f.pdfBlob);
        if (successFiles.length === 0) { showToast('No converted files to download', true); return; }
        
        showLoading(true, 'Creating ZIP archive...');
        const zip = new JSZip();
        
        successFiles.forEach(file => {
            let safeName = file.name.replace(/\.wpd$/i, '').replace(/[^a-z0-9]/gi, '_').substring(0, 50);
            zip.file(`${safeName}.pdf`, file.pdfBlob);
        });
        
        zip.generateAsync({ type: 'blob' }).then(zipBlob => {
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `wpd_to_pdf_converted.zip`;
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
            if (ext.endsWith('.wpd') || ext.endsWith('.wp')) {
                wpdFiles.push({ file, name: file.name, type: 'wpd', status: 'pending', pdfBlob: null, metadata: {} });
                added++;
            } else {
                showToast(`Skipped ${file.name} (not a WPD file)`, true);
            }
        }
        if (added > 0) {
            updateFileGrid();
            showToast(`Added ${added} WPD file(s)`);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            resultSection.classList.remove('show');
        }
    }

    function resetToUpload() {
        wpdFiles = [];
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
    clearAllBtn.addEventListener('click', () => { if (wpdFiles.length && confirm('Remove all files?')) resetToUpload(); });
    convertAllBtn.addEventListener('click', convertAllFiles);
    downloadAllBtn.addEventListener('click', downloadAllAsZip);
    convertAnotherBtn.addEventListener('click', resetToUpload);
    
    showToast('📄 WPD Converter Ready — Upload WordPerfect files to convert to PDF');