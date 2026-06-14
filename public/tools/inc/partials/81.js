
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let currentFile = null;
    let extractedData = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pagesGrid = document.getElementById('pagesGrid');
    const extractBtn = document.getElementById('extractBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const resultsContainer = document.getElementById('resultsContainer');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const pageCountDisplay = document.getElementById('pageCountDisplay');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Loading...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.style.display = 'flex';
        } else {
            loadingOverlay.style.display = 'none';
        }
    }

    function updateProgress(percent, text) {
        progressFill.style.width = `${percent}%`;
        progressMsg.textContent = text;
    }

    // Extract emails from text
    function extractEmails(text) {
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const matches = text.match(emailRegex) || [];
        return [...new Set(matches)];
    }

    // Extract phone numbers (US/International format)
    function extractPhones(text) {
        const phoneRegex = /(?:\+?(\d{1,3})[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
        const matches = text.match(phoneRegex) || [];
        return [...new Set(matches)];
    }

    // Extract URLs/links
    function extractUrls(text) {
        const urlRegex = /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)/gi;
        const matches = text.match(urlRegex) || [];
        return [...new Set(matches)];
    }

    // Extract social media handles
    function extractSocialMedia(text) {
        const twitterRegex = /@(\w+)/g;
        const linkedinRegex = /linkedin\.com\/in\/([\w-]+)/gi;
        const twitter = (text.match(twitterRegex) || []).map(h => h);
        const linkedin = (text.match(linkedinRegex) || []);
        return { twitter: [...new Set(twitter)], linkedin: [...new Set(linkedin)] };
    }

    // Extract potential addresses (basic pattern)
    function extractAddresses(text) {
        const addressRegex = /\d{1,5}\s\w+(?:\s\w+){0,3},\s?\w+(?:\s\w+){0,2},\s?[A-Z]{2}\s?\d{5}(?:-\d{4})?/g;
        const matches = text.match(addressRegex) || [];
        return [...new Set(matches)];
    }

    // Extract dates
    function extractDates(text) {
        const dateRegex = /\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{1,2}-\d{1,2}|\w+\s\d{1,2},\s\d{4}/g;
        const matches = text.match(dateRegex) || [];
        return [...new Set(matches)];
    }

    // Extract company names (basic - looks for common patterns)
    function extractCompanies(text) {
        const companyKeywords = /\b(?:Inc\.?|LLC|Ltd\.?|Corporation|Corp\.?|Company|Co\.?|Group|Holdings|Enterprises)\b/gi;
        const lines = text.split(/\n/);
        const companies = [];
        for (let line of lines) {
            if (line.length > 4 && line.length < 120 && companyKeywords.test(line)) {
                let cleanLine = line.trim().replace(/[^\w\s&.,]/g, '');
                if (cleanLine.length > 3) companies.push(cleanLine);
            }
        }
        return [...new Set(companies.slice(0, 25))];
    }

    // Extract names (basic - looks for common name patterns)
    function extractNames(text) {
        const nameRegex = /(?:Mr\.|Ms\.|Mrs\.|Dr\.|Prof\.)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/g;
        const matches = text.match(nameRegex) || [];
        return [...new Set(matches)];
    }

    async function generatePageThumbnail(page, index) {
        const canvas = document.createElement('canvas');
        const viewport = page.getViewport({ scale: 0.3 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        return canvas.toDataURL();
    }

    async function loadPDF(file) {
        if (!file || !file.type === 'application/pdf') {
            showToast('Please select a valid PDF file', true);
            return;
        }
        
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        
        showLoading(true, 'Loading PDF file...');
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            
            pagesGrid.innerHTML = '';
            
            for (let i = 1; i <= pdfDoc.numPages; i++) {
                showLoading(true, `Loading page ${i} of ${pdfDoc.numPages}...`);
                const page = await pdfDoc.getPage(i);
                const thumbnail = await generatePageThumbnail(page, i);
                
                const card = document.createElement('div');
                card.className = 'file-card';
                card.setAttribute('data-page', i);
                card.innerHTML = `
                    <div class="preview-area">
                        <img src="${thumbnail}" class="preview-img" alt="Page ${i}">
                        <div class="page-number-badge">Page ${i}</div>
                    </div>
                    <div class="file-info">
                        <span>Page ${i}</span>
                    </div>
                `;
                pagesGrid.appendChild(card);
            }
            
            pageCountDisplay.textContent = pdfDoc.numPages;
            
            showLoading(false);
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            extractBtn.disabled = false;
            showToast(`✅ Loaded ${pdfDoc.numPages} page(s)`);
        } catch (error) {
            showLoading(false);
            showToast('Failed to load PDF: ' + error.message, true);
            console.error(error);
        }
    }

    async function extractAllText() {
        let fullText = '';
        const totalPages = pdfDoc.numPages;
        
        for (let i = 1; i <= totalPages; i++) {
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            let pageText = '';
            let lastY = null;
            
            for (let item of textContent.items) {
                if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                    pageText += '\n';
                }
                pageText += item.str;
                lastY = item.transform[5];
            }
            fullText += pageText + '\n';
            updateProgress((i / totalPages) * 50, `Extracting page ${i} of ${totalPages}...`);
        }
        
        return fullText;
    }

    async function extractMetadata() {
        try {
            const arrayBuffer = await currentFile.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const doc = await loadingTask.promise;
            const metadata = await doc.getMetadata();
            return {
                title: metadata.info?.Title || 'Not found',
                author: metadata.info?.Author || 'Not found',
                subject: metadata.info?.Subject || 'Not found',
                keywords: metadata.info?.Keywords || 'Not found',
                creator: metadata.info?.Creator || 'Not found',
                producer: metadata.info?.Producer || 'Not found',
                creationDate: metadata.info?.CreationDate || 'Not found',
                modificationDate: metadata.info?.ModDate || 'Not found'
            };
        } catch(e) {
            return { author: 'Not found', title: 'Not found', subject: 'Not found', keywords: 'Not found', creator: 'Not found', producer: 'Not found', creationDate: 'Not found', modificationDate: 'Not found' };
        }
    }

    async function performExtraction() {
        if (!pdfDoc) {
            showToast('Please load a PDF file first', true);
            return;
        }
        
        progressArea.classList.add('show');
        updateProgress(0, 'Extracting text from PDF...');
        
        try {
            const fullText = await extractAllText();
            
            updateProgress(55, 'Analyzing extracted data...');
            
            const metadata = await extractMetadata();
            const emails = extractEmails(fullText);
            const phones = extractPhones(fullText);
            const urls = extractUrls(fullText);
            const social = extractSocialMedia(fullText);
            const addresses = extractAddresses(fullText);
            const dates = extractDates(fullText);
            const companies = extractCompanies(fullText);
            const names = extractNames(fullText);
            
            extractedData = {
                metadata: metadata,
                emails: emails,
                phones: phones,
                urls: urls,
                social: social,
                addresses: addresses,
                dates: dates,
                companies: companies,
                names: names,
                totalPages: pdfDoc.numPages,
                fileName: currentFile.name,
                extractionDate: new Date().toISOString()
            };
            
            displayResults(extractedData);
            
            updateProgress(100, 'Extraction complete!');
            setTimeout(() => {
                progressArea.classList.remove('show');
            }, 1200);
            
            exportJsonBtn.disabled = false;
            exportCsvBtn.disabled = false;
            
            showToast(`✅ Extraction complete! Found ${emails.length} emails, ${phones.length} phones, ${urls.length} links`);
            
        } catch (error) {
            console.error('Extraction error:', error);
            showToast('Error during extraction: ' + error.message, true);
            progressArea.classList.remove('show');
        }
    }

    function displayResults(data) {
        resultsContainer.innerHTML = `
            <div class="result-card">
                <div class="result-category"><i class="fas fa-info-circle"></i> Document Metadata</div>
                <div><strong>File Name:</strong> ${escapeHtml(data.fileName)}</div>
                <div><strong>Total Pages:</strong> ${data.totalPages}</div>
                <div><strong>Author:</strong> ${escapeHtml(data.metadata.author)}</div>
                <div><strong>Title:</strong> ${escapeHtml(data.metadata.title)}</div>
                <div><strong>Subject:</strong> ${escapeHtml(data.metadata.subject)}</div>
                <div><strong>Creator:</strong> ${escapeHtml(data.metadata.creator)}</div>
                <div><strong>Producer:</strong> ${escapeHtml(data.metadata.producer)}</div>
                <div><strong>Created:</strong> ${escapeHtml(data.metadata.creationDate)}</div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-envelope"></i> Email Addresses (${data.emails.length})</div>
                <div class="result-items">
                    ${data.emails.map(email => `<div class="result-item"><i class="fas fa-envelope"></i> ${escapeHtml(email)}</div>`).join('') || '<span style="color:#6c757d;">No emails found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-phone"></i> Phone Numbers (${data.phones.length})</div>
                <div class="result-items">
                    ${data.phones.map(phone => `<div class="result-item"><i class="fas fa-phone"></i> ${escapeHtml(phone)}</div>`).join('') || '<span style="color:#6c757d;">No phone numbers found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-link"></i> URLs & Links (${data.urls.length})</div>
                <div class="result-items">
                    ${data.urls.map(url => `<div class="result-item"><i class="fas fa-link"></i> ${escapeHtml(url)}</div>`).join('') || '<span style="color:#6c757d;">No URLs found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fab fa-twitter"></i> Social Media Handles</div>
                <div class="result-items">
                    ${data.social.twitter.map(t => `<div class="result-item"><i class="fab fa-twitter"></i> ${escapeHtml(t)}</div>`).join('') || '<span style="color:#6c757d;">No Twitter handles found</span>'}
                    ${data.social.linkedin.map(l => `<div class="result-item"><i class="fab fa-linkedin"></i> ${escapeHtml(l)}</div>`).join('') || ''}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-map-marker-alt"></i> Addresses (${data.addresses.length})</div>
                <div class="result-items">
                    ${data.addresses.map(addr => `<div class="result-item"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(addr)}</div>`).join('') || '<span style="color:#6c757d;">No addresses found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-calendar-alt"></i> Dates (${data.dates.length})</div>
                <div class="result-items">
                    ${data.dates.map(date => `<div class="result-item"><i class="fas fa-calendar-alt"></i> ${escapeHtml(date)}</div>`).join('') || '<span style="color:#6c757d;">No dates found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-building"></i> Companies/Organizations (${data.companies.length})</div>
                <div class="result-items">
                    ${data.companies.map(company => `<div class="result-item"><i class="fas fa-building"></i> ${escapeHtml(company)}</div>`).join('') || '<span style="color:#6c757d;">No companies found</span>'}
                </div>
            </div>
            
            <div class="result-card">
                <div class="result-category"><i class="fas fa-user"></i> Names (${data.names.length})</div>
                <div class="result-items">
                    ${data.names.map(name => `<div class="result-item"><i class="fas fa-user"></i> ${escapeHtml(name)}</div>`).join('') || '<span style="color:#6c757d;">No names found</span>'}
                </div>
            </div>
        `;
    }

    function escapeHtml(text) {
        if (!text) return '';
        return String(text).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function escapeCsv(str) {
        if (!str) return '';
        return '"' + String(str).replace(/"/g, '""') + '"';
    }

    function exportToJSON() {
        if (!extractedData) {
            showToast('No data to export. Please extract data first.', true);
            return;
        }
        const jsonStr = JSON.stringify(extractedData, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_extracted_data.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('JSON exported successfully');
    }

    function exportToCSV() {
        if (!extractedData) {
            showToast('No data to export. Please extract data first.', true);
            return;
        }
        let csvRows = [];
        csvRows.push(['Category', 'Value']);
        csvRows.push(['File Name', extractedData.fileName]);
        csvRows.push(['Total Pages', extractedData.totalPages]);
        csvRows.push(['Author', extractedData.metadata.author]);
        csvRows.push(['Title', extractedData.metadata.title]);
        
        extractedData.emails.forEach(email => csvRows.push(['Email', email]));
        extractedData.phones.forEach(phone => csvRows.push(['Phone', phone]));
        extractedData.urls.forEach(url => csvRows.push(['URL', url]));
        extractedData.addresses.forEach(addr => csvRows.push(['Address', addr]));
        extractedData.dates.forEach(date => csvRows.push(['Date', date]));
        extractedData.companies.forEach(company => csvRows.push(['Company', company]));
        extractedData.names.forEach(name => csvRows.push(['Name', name]));
        extractedData.social.twitter.forEach(t => csvRows.push(['Twitter', t]));
        extractedData.social.linkedin.forEach(l => csvRows.push(['LinkedIn', l]));
        
        const csvContent = csvRows.map(row => row.map(cell => escapeCsv(cell)).join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentFile.name.replace(/\.pdf$/i, '')}_extracted_data.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('CSV exported successfully');
    }

    // FIXED: Proper event handling to prevent double dialog
    function openFileDialog(event) {
        event.stopPropagation();
        fileInput.click();
    }
    
    // Only attach click listener to the button, not the whole dropzone
    selectFilesBtn.addEventListener('click', openFileDialog);
    
    // Handle file selection
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            loadPDF(e.target.files[0]);
            // Reset file input value to allow re-uploading the same file again if needed
            fileInput.value = '';
        }
    });
    
    extractBtn.addEventListener('click', performExtraction);
    exportJsonBtn.addEventListener('click', exportToJSON);
    exportCsvBtn.addEventListener('click', exportToCSV);
    
    // Drag & drop functionality (doesn't trigger file dialog)
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            if (file.type === 'application/pdf') {
                loadPDF(file);
            } else {
                showToast('Please drop a valid PDF file', true);
            }
        }
    });