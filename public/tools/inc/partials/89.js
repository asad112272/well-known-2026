
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

    let pdfText = "", pdfFileName = "", pdfLoaded = false, extractedLinks = [], validatedLinks = [], isScanning = false;
    const urlPattern = /(https?:\/\/[^\s<>"{}|\\^`[\]]+)/gi;

    function showToast(msg, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    async function processPDF(file) {
        pdfFileName = file.name;
        document.getElementById('fileName').textContent = file.name;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        document.getElementById('pageCount').textContent = pdf.numPages;
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map(item => item.str).join(' ') + " ";
        }
        pdfText = fullText.replace(/\s+/g, ' ').trim();
        extractedLinks = extractLinks(pdfText);
        document.getElementById('linkCount').textContent = extractedLinks.length;
        document.getElementById('fileInfo').classList.add('show');
        pdfLoaded = true;
        showToast(`PDF loaded! Found ${extractedLinks.length} links.`, 'success');
    }

    function extractLinks(text) {
        const links = [], seenUrls = new Set();
        const matches = text.matchAll(urlPattern);
        for (const match of matches) {
            let url = match[0].replace(/[.,;:!?)]+$/, '').replace(/^[(\[]+/, '');
            if (!seenUrls.has(url)) {
                seenUrls.add(url);
                const startIdx = Math.max(0, match.index - 60);
                const endIdx = Math.min(text.length, match.index + url.length + 60);
                links.push({ url, context: text.substring(startIdx, endIdx).trim(), page: 1 });
            }
        }
        return links;
    }

    async function validateLink(url, timeoutMs, retries) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                const response = await fetch(url, { method: 'HEAD', mode: 'no-cors', signal: controller.signal, cache: 'no-cache' });
                clearTimeout(timeoutId);
                return { status: 200, statusText: 'OK (reachable)', valid: true };
            } catch (error) {
                if (attempt === retries) {
                    clearTimeout(timeoutId);
                    let errorMsg = error.name === 'AbortError' ? 'Timeout - Server not responding' : 'Network error - URL may be unreachable';
                    return { status: 0, statusText: errorMsg, valid: false };
                }
                await new Promise(r => setTimeout(r, 1000));
            }
        }
        return { status: 0, statusText: 'Failed after retries', valid: false };
    }

    async function validateAllLinks() {
        if (!pdfLoaded || extractedLinks.length === 0) { showToast('No links found to validate', 'error'); return; }
        if (isScanning) return;
        isScanning = true;
        document.getElementById('scanBtn').disabled = true;
        document.getElementById('scanBtn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scanning...';
        document.getElementById('loading').classList.add('show');
        document.getElementById('resultsArea').style.display = 'none';
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('progressContainer').style.display = 'block';
        
        const options = document.getElementById('checkOptions').value;
        const timeoutMs = parseInt(document.getElementById('timeout').value) * 1000;
        const retries = parseInt(document.getElementById('retryCount').value);
        let linksToCheck = options === 'http' ? extractedLinks.filter(l => l.url.startsWith('http')) : extractedLinks;
        validatedLinks = [];
        let valid = 0, broken = 0;
        
        for (let i = 0; i < linksToCheck.length; i++) {
            const progress = ((i + 1) / linksToCheck.length) * 100;
            document.getElementById('progressFill').style.width = `${progress}%`;
            document.getElementById('progressText').textContent = `Checking link ${i + 1} of ${linksToCheck.length}...`;
            const result = await validateLink(linksToCheck[i].url, timeoutMs, retries);
            validatedLinks.push({ ...linksToCheck[i], status: result.status, statusText: result.statusText, valid: result.valid });
            if (result.valid) valid++; else broken++;
        }
        
        document.getElementById('validCount').textContent = valid;
        document.getElementById('brokenCount').textContent = broken;
        const successRate = linksToCheck.length > 0 ? ((valid / linksToCheck.length) * 100).toFixed(1) : 0;
        document.getElementById('summaryText').innerHTML = `• Total links checked: ${linksToCheck.length}<br>• Valid links: ${valid} (${successRate}%)<br>• Broken links: ${broken}<br>• Scan completed at: ${new Date().toLocaleTimeString()}`;
        displayResults(validatedLinks);
        document.getElementById('loading').classList.remove('show');
        document.getElementById('resultsArea').style.display = 'block';
        document.getElementById('progressContainer').style.display = 'none';
        document.getElementById('exportReportBtn').disabled = false;
        document.getElementById('copyResultsBtn').disabled = false;
        showToast(`Scan complete! Found ${valid} valid and ${broken} broken links.`, 'success');
        isScanning = false;
        document.getElementById('scanBtn').disabled = false;
        document.getElementById('scanBtn').innerHTML = '<i class="fas fa-search"></i> Scan for Broken Links';
    }

    function displayResults(links) {
        const container = document.getElementById('resultsList');
        container.innerHTML = '';
        const sorted = [...links].sort((a, b) => a.valid === b.valid ? 0 : a.valid ? 1 : -1);
        for (const link of sorted) {
            const div = document.createElement('div');
            div.className = `result-item ${link.valid ? 'valid' : 'broken'}`;
            div.innerHTML = `
                <div class="result-url"><i class="fas fa-link"></i> ${escapeHtml(link.url)}</div>
                <div class="result-status">
                    <span class="status-badge ${link.valid ? 'valid' : 'broken'}">${link.valid ? '✓ Valid' : '✗ Broken'}</span>
                    <span>${link.statusText}</span>
                    <button class="retry-btn" onclick="retryLink('${escapeHtml(link.url)}')">Retry</button>
                </div>
                <div class="result-context"><i class="fas fa-quote-left"></i> ${escapeHtml(link.context.substring(0, 120))}...</div>
            `;
            container.appendChild(div);
        }
        if (links.length === 0) container.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8;">No links found in this document</div>';
    }

    window.retryLink = async function(url) {
        const timeoutMs = parseInt(document.getElementById('timeout').value) * 1000;
        const retries = parseInt(document.getElementById('retryCount').value);
        const result = await validateLink(url, timeoutMs, retries);
        const idx = validatedLinks.findIndex(l => l.url === url);
        if (idx !== -1) {
            validatedLinks[idx] = { ...validatedLinks[idx], status: result.status, statusText: result.statusText, valid: result.valid };
            const valid = validatedLinks.filter(l => l.valid).length;
            const broken = validatedLinks.length - valid;
            document.getElementById('validCount').textContent = valid;
            document.getElementById('brokenCount').textContent = broken;
            displayResults(validatedLinks);
            showToast(`Retry complete: ${result.valid ? 'Link is now valid!' : 'Link is still broken'}`, result.valid ? 'success' : 'error');
        }
    };

    function exportReport() {
        if (validatedLinks.length === 0) { showToast('No scan results to export', 'error'); return; }
        const report = { filename: pdfFileName, scanDate: new Date().toISOString(), summary: { total: validatedLinks.length, valid: validatedLinks.filter(l => l.valid).length, broken: validatedLinks.filter(l => !l.valid).length }, links: validatedLinks.map(l => ({ url: l.url, status: l.valid ? 'Valid' : 'Broken', message: l.statusText, context: l.context })) };
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = pdfFileName.replace('.pdf', '_link_report.json');
        link.click();
        URL.revokeObjectURL(link.href);
        showToast('Report exported successfully!', 'success');
    }

    function copyResults() {
        if (validatedLinks.length === 0) { showToast('No results to copy', 'error'); return; }
        let text = `PDF Link Analysis Report\nFile: ${pdfFileName}\nDate: ${new Date().toLocaleString()}\nValid: ${validatedLinks.filter(l => l.valid).length} | Broken: ${validatedLinks.filter(l => !l.valid).length}\n\n`;
        validatedLinks.forEach((l, i) => { text += `${i+1}. ${l.url}\n   Status: ${l.valid ? 'VALID' : 'BROKEN'} - ${l.statusText}\n\n`; });
        navigator.clipboard.writeText(text).then(() => showToast('Results copied to clipboard!', 'success')).catch(() => showToast('Failed to copy', 'error'));
    }

    function escapeHtml(str) { return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }

    document.getElementById('dropZone').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', e => { if (e.target.files[0]) processPDF(e.target.files[0]); });
    document.getElementById('scanBtn').addEventListener('click', validateAllLinks);
    document.getElementById('exportReportBtn').addEventListener('click', exportReport);
    document.getElementById('copyResultsBtn').addEventListener('click', copyResults);
    document.getElementById('timeout').addEventListener('input', e => document.getElementById('timeoutValue').textContent = `${e.target.value} seconds`);
    
    const dropZone = document.getElementById('dropZone');
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]?.type === 'application/pdf') processPDF(e.dataTransfer.files[0]); else showToast('Please drop a PDF file', 'error'); });
    
    showToast('Upload a PDF to check for broken links', 'success', 4000);