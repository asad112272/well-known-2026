
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentJsonData = null;

    function showToast(msg, type = 'info', duration = 4000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), duration);
    }

    function showLoading(show, text = 'Processing...', progress = 0) {
        const overlay = document.getElementById('loadingOverlay');
        const loadingText = document.getElementById('loadingText');
        const progressFill = document.getElementById('progressFill');
        if (show) {
            loadingText.textContent = text;
            progressFill.style.width = `${progress}%`;
            overlay.style.display = 'flex';
        } else {
            overlay.style.display = 'none';
        }
    }

    function updateProgress(percent, text) {
        document.getElementById('loadingText').textContent = text;
        document.getElementById('progressFill').style.width = `${percent}%`;
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    async function extractMetadata(pdfDoc) {
        try {
            const metadata = await pdfDoc.getMetadata();
            const info = metadata.info || {};
            return {
                title: info.Title || '',
                author: info.Author || '',
                subject: info.Subject || '',
                keywords: info.Keywords || '',
                creator: info.Creator || '',
                producer: info.Producer || '',
                creationDate: info.CreationDate || '',
                modDate: info.ModDate || '',
                trapped: info.Trapped || ''
            };
        } catch (e) {
            return {
                title: '', author: '', subject: '', keywords: '', 
                creator: '', producer: '', creationDate: '', modDate: '', trapped: ''
            };
        }
    }

    async function convertPDFToJSON(file) {
        showLoading(true, 'Loading PDF...', 0);
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdfDoc = await loadingTask.promise;
            const numPages = pdfDoc.numPages;
            
            updateProgress(10, 'Extracting metadata...');
            const metadata = await extractMetadata(pdfDoc);
            
            updateProgress(15, 'Extracting text from pages...');
            
            const pages = [];
            let fullText = '';
            
            for (let i = 1; i <= numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                const pageTextTrimmed = pageText.trim();
                
                pages.push({
                    pageNumber: i,
                    text: pageTextTrimmed,
                    charCount: pageTextTrimmed.length,
                    wordCount: pageTextTrimmed.split(/\s+/).filter(w => w.length > 0).length
                });
                
                fullText += pageTextTrimmed + ' ';
                updateProgress(15 + (i / numPages) * 70, `Extracting page ${i} of ${numPages}...`);
            }
            
            updateProgress(90, 'Building JSON structure...');
            
            const totalWords = fullText.split(/\s+/).filter(w => w.length > 0).length;
            const totalChars = fullText.length;
            
            // Extract URLs from text
            const urlRegex = /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)/gi;
            const urls = [...new Set(fullText.match(urlRegex) || [])];
            
            // Extract emails
            const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
            const emails = [...new Set(fullText.match(emailRegex) || [])];
            
            // Build JSON object
            const jsonData = {
                conversionInfo: {
                    fileName: file.name,
                    fileSize: file.size,
                    fileSizeFormatted: formatFileSize(file.size),
                    conversionDate: new Date().toISOString(),
                    conversionDateFormatted: new Date().toLocaleString(),
                    totalPages: numPages,
                    totalWords: totalWords,
                    totalCharacters: totalChars
                },
                metadata: metadata,
                documentStats: {
                    wordCount: totalWords,
                    characterCount: totalChars,
                    averageWordsPerPage: Math.round(totalWords / numPages),
                    averageCharsPerPage: Math.round(totalChars / numPages)
                },
                links: {
                    totalUrls: urls.length,
                    urls: urls,
                    totalEmails: emails.length,
                    emails: emails
                },
                pages: pages,
                fullText: fullText.trim()
            };
            
            currentJsonData = jsonData;
            
            // Update UI
            document.getElementById('fileName').textContent = file.name;
            document.getElementById('fileSize').textContent = formatFileSize(file.size);
            document.getElementById('pageCount').textContent = numPages;
            document.getElementById('wordCount').textContent = totalWords.toLocaleString();
            document.getElementById('charCount').textContent = totalChars.toLocaleString();
            
            // Preview content (first 3 pages)
            const previewHtml = pages.slice(0, 3).map(page => `
                <div class="page-preview">
                    <div class="page-title">Page ${page.pageNumber} (${page.wordCount} words, ${page.charCount} chars)</div>
                    <div class="page-text">${escapeHtml(page.text.substring(0, 300))}${page.text.length > 300 ? '...' : ''}</div>
                </div>
            `).join('');
            
            document.getElementById('previewContent').innerHTML = previewHtml || '<p>No content extracted</p>';
            
            // Display JSON
            const jsonString = JSON.stringify(jsonData, null, 2);
            document.getElementById('jsonOutput').textContent = jsonString;
            
            updateProgress(100, 'Complete!');
            setTimeout(() => {
                showLoading(false);
                document.getElementById('uploadSection').classList.add('hidden');
                document.getElementById('resultsContainer').classList.remove('hidden');
                showToast('✅ PDF successfully converted to JSON!', 'success');
            }, 500);
            
        } catch (error) {
            console.error('Conversion error:', error);
            showLoading(false);
            showToast('Error converting PDF: ' + error.message, 'error');
        }
    }
    
    function copyJSON() {
        if (!currentJsonData) {
            showToast('No JSON data to copy', 'error');
            return;
        }
        
        const jsonString = JSON.stringify(currentJsonData, null, 2);
        navigator.clipboard.writeText(jsonString).then(() => {
            showToast('JSON copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy JSON', 'error');
        });
    }
    
    function downloadJSON() {
        if (!currentJsonData) {
            showToast('No JSON data to download', 'error');
            return;
        }
        
        const jsonString = JSON.stringify(currentJsonData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentJsonData.conversionInfo.fileName.replace('.pdf', '')}_converted.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('JSON file downloaded!', 'success');
    }
    
    function resetTool() {
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('resultsContainer').classList.add('hidden');
        document.getElementById('pdfInput').value = '';
        currentJsonData = null;
    }
    
    // Event listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', (e) => { 
        if (e.target.files && e.target.files[0]) {
            if (e.target.files[0].type === 'application/pdf') {
                convertPDFToJSON(e.target.files[0]);
            } else {
                showToast('Please select a valid PDF file', 'error');
            }
        }
    });
    document.getElementById('copyJsonBtn').addEventListener('click', copyJSON);
    document.getElementById('downloadJsonBtn').addEventListener('click', downloadJSON);
    document.getElementById('newConversionBtn').addEventListener('click', resetTool);
    
    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', (e) => { 
        e.preventDefault(); 
        dropArea.classList.add('dragover'); 
    });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            convertPDFToJSON(file);
        } else {
            showToast('Please drop a valid PDF file', 'error');
        }
    });
    
    showToast('📄 Upload a PDF to convert it to JSON format', 'info', 5000);