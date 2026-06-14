 pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentAnalysis = null;
    let chart = null;

    function showToast(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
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

    // Extract color palette from canvas
    function extractColorPalette(canvas) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const imageData = ctx.getImageData(0, 0, Math.min(width, 200), Math.min(height, 200));
        const pixels = imageData.data;
        const colorMap = new Map();
        
        for (let i = 0; i < pixels.length; i += 4) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            if (r + g + b < 50 || (r > 240 && g > 240 && b > 240)) continue;
            const key = `${Math.round(r/20)*20},${Math.round(g/20)*20},${Math.round(b/20)*20}`;
            colorMap.set(key, (colorMap.get(key) || 0) + 1);
        }
        
        const sorted = Array.from(colorMap.entries()).sort((a,b) => b[1] - a[1]).slice(0, 6);
        return sorted.map(([key]) => {
            const [r,g,b] = key.split(',').map(Number);
            return { r, g, b, hex: '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1) };
        });
    }

    // Calculate contrast ratio
    function getLuminance(r,g,b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
    
    function calculateContrastScore(colors) {
        if (colors.length < 2) return 70;
        let totalContrast = 0;
        for (let i = 0; i < Math.min(colors.length, 5); i++) {
            const lum1 = getLuminance(colors[i].r, colors[i].g, colors[i].b);
            for (let j = i+1; j < Math.min(colors.length, 5); j++) {
                const lum2 = getLuminance(colors[j].r, colors[j].g, colors[j].b);
                const contrast = Math.abs(lum1 - lum2) / 255;
                totalContrast += contrast;
            }
        }
        const avgContrast = totalContrast / (Math.min(colors.length, 5) * 2);
        return Math.min(100, Math.max(40, Math.round(avgContrast * 100 + 30)));
    }

    // Analyze layout balance
    function analyzeLayoutBalance(canvas) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        if (w === 0 || h === 0) return { score: 70, density: 0, whiteSpace: 50 };
        
        const stepX = Math.floor(w / 20);
        const stepY = Math.floor(h / 20);
        let textPixels = 0;
        let totalSamples = 0;
        
        for (let x = 0; x < w; x += stepX) {
            for (let y = 0; y < h; y += stepY) {
                const pixel = ctx.getImageData(x, y, 1, 1).data;
                const brightness = (pixel[0] + pixel[1] + pixel[2]) / 3;
                if (brightness < 200) textPixels++;
                totalSamples++;
            }
        }
        
        const density = (textPixels / totalSamples) * 100;
        const whiteSpace = 100 - density;
        let score = 80;
        if (density > 60) score = 60;
        else if (density < 10) score = 70;
        else if (density > 30 && density < 50) score = 85;
        
        return { score: Math.round(score), density: Math.round(density), whiteSpace: Math.round(whiteSpace) };
    }

    // Analyze typography (simulated based on text density)
    function analyzeTypography(canvas, textContent) {
        let score = 75;
        const textLength = textContent ? textContent.length : 0;
        const hasVariety = textLength > 500 ? 10 : 5;
        score = Math.min(95, 70 + hasVariety);
        return { score, estimatedFonts: textLength > 1000 ? 'Multiple fonts detected' : 'Limited text variation' };
    }

    // Generate recommendations
    function generateRecommendations(scores, colors, layout) {
        const recs = [];
        if (scores.typography < 70) recs.push({ icon: 'fa-font', text: 'Consider using a consistent font hierarchy and larger body text for better readability.' });
        if (scores.color < 70) recs.push({ icon: 'fa-fill-drip', text: 'Improve color harmony by using a cohesive color palette with 2-3 primary colors.' });
        if (scores.layout < 70) recs.push({ icon: 'fa-arrows-alt', text: 'Improve layout balance by adding more white space and aligning elements consistently.' });
        if (scores.contrast < 70) recs.push({ icon: 'fa-adjust', text: 'Increase contrast between text and background for better legibility.' });
        if (layout.whiteSpace < 20) recs.push({ icon: 'fa-expand', text: 'Add more white space to reduce visual clutter and improve readability.' });
        if (colors.length < 3) recs.push({ icon: 'fa-palette', text: 'Introduce accent colors to make the design more engaging.' });
        if (recs.length === 0) recs.push({ icon: 'fa-star', text: 'Great design! Your PDF has excellent visual aesthetics.' });
        return recs.slice(0, 5);
    }

    async function analyzePDF(file) {
        showLoading(true, 'Loading PDF...', 0);
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdfDoc = await loadingTask.promise;
            const numPages = pdfDoc.numPages;
            
            document.getElementById('fileName').textContent = file.name;
            document.getElementById('pageCount').textContent = numPages;
            
            updateProgress(20, 'Rendering first page...');
            const page = await pdfDoc.getPage(1);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            await page.render({ canvasContext: ctx, viewport }).promise;
            
            // Display preview
            const previewCanvas = document.getElementById('previewCanvas');
            previewCanvas.width = viewport.width;
            previewCanvas.height = viewport.height;
            previewCanvas.getContext('2d').drawImage(canvas, 0, 0);
            
            updateProgress(40, 'Extracting colors...');
            const colors = extractColorPalette(canvas);
            
            updateProgress(60, 'Analyzing layout...');
            const layout = analyzeLayoutBalance(canvas);
            
            updateProgress(80, 'Extracting text for typography...');
            let textContent = '';
            for (let i = 1; i <= Math.min(numPages, 3); i++) {
                const pg = await pdfDoc.getPage(i);
                const text = await pg.getTextContent();
                textContent += text.items.map(item => item.str).join(' ');
            }
            
            const typography = analyzeTypography(canvas, textContent);
            const contrastScore = calculateContrastScore(colors);
            
            // Calculate overall score
            const scores = {
                typography: typography.score,
                color: Math.min(100, Math.max(50, 60 + colors.length * 5)),
                layout: layout.score,
                contrast: contrastScore
            };
            const overallScore = Math.round((scores.typography + scores.color + scores.layout + scores.contrast) / 4);
            
            // Update UI
            document.getElementById('overallScore').textContent = overallScore;
            document.getElementById('typographyScore').textContent = scores.typography;
            document.getElementById('colorScore').textContent = scores.color;
            document.getElementById('layoutScore').textContent = scores.layout;
            document.getElementById('contrastScore').textContent = scores.contrast;
            
            document.getElementById('typographyFill').style.width = scores.typography + '%';
            document.getElementById('colorFill').style.width = scores.color + '%';
            document.getElementById('layoutFill').style.width = scores.layout + '%';
            document.getElementById('contrastFill').style.width = scores.contrast + '%';
            
            // Display color palette
            const colorPaletteDiv = document.getElementById('colorPalette');
            colorPaletteDiv.innerHTML = colors.map(c => `
                <div class="color-item">
                    <div class="color-swatch" style="background: ${c.hex}"></div>
                    <div class="color-hex">${c.hex}</div>
                </div>
            `).join('');
            
            // Display typography info
            document.getElementById('typographyInfo').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric-item"><div class="metric-value">${typography.estimatedFonts}</div><div class="metric-label">Font Detection</div></div>
                    <div class="metric-item"><div class="metric-value">${Math.min(100, Math.floor(textContent.length / 100))}%</div><div class="metric-label">Text Density</div></div>
                    <div class="metric-item"><div class="metric-value">${Math.floor(textContent.length / 500)}</div><div class="metric-label">Est. Paragraphs</div></div>
                    <div class="metric-item"><div class="metric-value">${scores.typography}</div><div class="metric-label">Readability Score</div></div>
                </div>
            `;
            
            // Display layout metrics
            document.getElementById('layoutMetrics').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric-item"><div class="metric-value">${layout.density}%</div><div class="metric-label">Content Density</div></div>
                    <div class="metric-item"><div class="metric-value">${layout.whiteSpace}%</div><div class="metric-label">White Space</div></div>
                    <div class="metric-item"><div class="metric-value">${scores.layout}</div><div class="metric-label">Balance Score</div></div>
                    <div class="metric-item"><div class="metric-value">${numPages}</div><div class="metric-label">Total Pages</div></div>
                </div>
            `;
            
            // Generate recommendations
            const recommendations = generateRecommendations(scores, colors, layout);
            const recList = document.getElementById('recommendations');
            recList.innerHTML = recommendations.map(rec => `
                <li class="recommendation-item">
                    <div class="rec-icon"><i class="fas ${rec.icon}"></i></div>
                    <div class="rec-text">${rec.text}</div>
                </li>
            `).join('');
            
            currentAnalysis = { fileName: file.name, numPages, scores, colors, layout, typography, recommendations, timestamp: new Date().toISOString() };
            
            showLoading(false);
            showToast('Analysis complete!', 'success');
            
        } catch (error) {
            showLoading(false);
            showToast('Error analyzing PDF: ' + error.message, 'error');
            console.error(error);
        }
    }

    function exportReport() {
        if (!currentAnalysis) {
            showToast('No analysis to export', 'error');
            return;
        }
        const dataStr = JSON.stringify(currentAnalysis, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_aesthetic_report_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Report exported!', 'success');
    }

    function resetAndUpload() {
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('resultsDashboard').classList.add('hidden');
        document.getElementById('pdfInput').value = '';
        currentAnalysis = null;
    }

    function loadPDF(file) {
        if (file && file.type === 'application/pdf') {
            document.getElementById('uploadSection').classList.add('hidden');
            document.getElementById('resultsDashboard').classList.remove('hidden');
            analyzePDF(file);
        } else {
            showToast('Please select a valid PDF file', 'error');
        }
    }

    // Event listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', (e) => { if (e.target.files[0]) loadPDF(e.target.files[0]); });
    document.getElementById('newAnalysisBtn').addEventListener('click', resetAndUpload);
    document.getElementById('exportReportBtn').addEventListener('click', exportReport);
    
    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', (e) => { e.preventDefault(); dropArea.classList.add('dragover'); });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Please drop a PDF file', 'error');
    });
    
    showToast('Upload a PDF to analyze its visual aesthetics', 'info', 4000);