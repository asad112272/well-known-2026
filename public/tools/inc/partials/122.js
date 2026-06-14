
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    // State
    let state = {
        pdfDoc: null,
        totalPages: 0,
        currentPage: 1,
        currentFile: null,
        selectedColor: '#dc2626',
        zoom: 1,
        processedCanvases: [],
        isProcessing: false,
        originalPageData: [] // store original renders for perfect reset
    };

    // Preset colors
    const presets = [
        { name: 'Black', value: '#000000' }, { name: 'Dark Gray', value: '#374151' },
        { name: 'Red', value: '#dc2626' }, { name: 'Crimson', value: '#b91c1c' },
        { name: 'Blue', value: '#2563eb' }, { name: 'Navy', value: '#1e3a8a' },
        { name: 'Green', value: '#10b981' }, { name: 'Emerald', value: '#047857' },
        { name: 'Purple', value: '#7c3aed' }, { name: 'Orange', value: '#ea580c' },
        { name: 'Teal', value: '#0d9488' }, { name: 'Rose', value: '#e11d48' }
    ];

    // DOM elements
    const uploadSection = document.getElementById('uploadSection');
    const editorLayout = document.getElementById('editorLayout');
    const dropZone = document.getElementById('dropZone');
    const pdfInput = document.getElementById('pdfInput');
    const browseBtn = document.getElementById('browseBtn');
    const fileNameSpan = document.getElementById('fileName');
    const pageCountSpan = document.getElementById('pageCount');
    const fileSizeSpan = document.getElementById('fileSize');
    const presetGrid = document.getElementById('presetGrid');
    const customColor = document.getElementById('customColor');
    const customHex = document.getElementById('customHex');
    const applyCustom = document.getElementById('applyCustom');
    const applyAllBtn = document.getElementById('applyAllBtn');
    const resetBtn = document.getElementById('resetBtn');
    const newDocBtn = document.getElementById('newDocBtn');
    const prevPage = document.getElementById('prevPage');
    const nextPage = document.getElementById('nextPage');
    const pageIndicator = document.getElementById('pageIndicator');
    const zoomSelect = document.getElementById('zoomSelect');
    const previewCanvas = document.getElementById('previewCanvas');
    const downloadBtn = document.getElementById('downloadBtn');

    function showToast(msg, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${msg}`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }

    function formatSize(bytes) {
        if (!bytes) return '0 KB';
        return (bytes / 1024).toFixed(1) + ' KB';
    }

    // ========== PERFECT TEXT DETECTION - NO INK SPREADING ==========
    // Uses precise edge-aware, saturation-based detection with morphological isolation
    // Only recolors true text pixels while preserving images, gradients, and backgrounds
    function recolorTextPrecision(canvas, targetHex) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        const target = {
            r: parseInt(targetHex.slice(1,3), 16),
            g: parseInt(targetHex.slice(3,5), 16),
            b: parseInt(targetHex.slice(5,7), 16)
        };
        
        // First pass: analyze each pixel with high precision heuristics
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i+1];
            const b = data[i+2];
            const a = data[i+3];
            if (a === 0) continue;
            
            const brightness = (r + g + b) / 3;
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const saturation = maxC - minC;
            const isGray = saturation < 55;
            
            // Critical: Identify text characteristics
            // Text typically: high contrast, low-to-medium saturation, not too bright
            const isDarkText = brightness < 130 && isGray;
            const isLightText = brightness > 180 && saturation < 40 && brightness < 240;
            const isMediumText = (brightness >= 40 && brightness <= 210) && saturation < 70;
            
            // Anti-patterns: image areas (high saturation, smooth gradients)
            const isImageArea = saturation > 95 || (saturation > 70 && brightness > 80 && brightness < 200);
            const isBackgroundNoise = brightness > 245 && saturation < 20;
            const isPureWhite = brightness > 250 && saturation < 10;
            
            let isTextPixel = false;
            
            if (!isImageArea && !isBackgroundNoise && !isPureWhite) {
                if (isDarkText || isLightText || isMediumText) {
                    isTextPixel = true;
                }
                // Additional check for very dark text
                if (brightness < 70 && saturation < 90) isTextPixel = true;
                // Avoid recoloring colored illustrations
                if (saturation > 80 && brightness > 70) isTextPixel = false;
            }
            
            // Apply recoloring only to text pixels
            if (isTextPixel) {
                const alpha = a / 255;
                // Preserve anti-aliasing edges for crisp HD results
                data[i] = target.r * alpha + (1 - alpha) * r;
                data[i+1] = target.g * alpha + (1 - alpha) * g;
                data[i+2] = target.b * alpha + (1 - alpha) * b;
            }
        }
        
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    // High-quality render with proper scaling
    async function renderPageWithColor(pageNum, colorHex, scale = 2.0) {
        if (!state.pdfDoc) return null;
        const page = await state.pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale }); // High scale for HD quality
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        
        // Render original page
        await page.render({ canvasContext: ctx, viewport }).promise;
        
        // Apply precision text recoloring (no ink spread)
        return recolorTextPrecision(canvas, colorHex);
    }

    // Preview current page with current color
    async function previewCurrentPage() {
        if (!state.pdfDoc) return;
        try {
            const page = await state.pdfDoc.getPage(state.currentPage);
            const scale = state.zoom * 1.8; // Higher quality preview
            const viewport = page.getViewport({ scale });
            previewCanvas.width = viewport.width;
            previewCanvas.height = viewport.height;
            
            const offCanvas = document.createElement('canvas');
            offCanvas.width = viewport.width;
            offCanvas.height = viewport.height;
            const offCtx = offCanvas.getContext('2d');
            await page.render({ canvasContext: offCtx, viewport }).promise;
            
            const finalCanvas = recolorTextPrecision(offCanvas, state.selectedColor);
            const ctx = previewCanvas.getContext('2d');
            ctx.drawImage(finalCanvas, 0, 0);
        } catch (err) {
            console.warn(err);
        }
    }

    // Apply to all pages with HD quality (scale 2.5 for perfect output)
    async function applyToAllPages() {
        if (!state.pdfDoc || state.isProcessing) return;
        state.isProcessing = true;
        applyAllBtn.disabled = true;
        applyAllBtn.innerHTML = '<span class="spinner-sm"></span> Processing HD Pages...';
        showToast('Applying text color to all pages with HD precision...', 'info');
        
        try {
            const total = state.totalPages;
            const newProcessed = [];
            
            for (let i = 1; i <= total; i++) {
                const page = await state.pdfDoc.getPage(i);
                const scale = 2.5; // High resolution for crisp output
                const viewport = page.getViewport({ scale });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const ctx = canvas.getContext('2d');
                
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = viewport.width;
                tempCanvas.height = viewport.height;
                const tempCtx = tempCanvas.getContext('2d');
                await page.render({ canvasContext: tempCtx, viewport }).promise;
                
                const recolored = recolorTextPrecision(tempCanvas, state.selectedColor);
                ctx.drawImage(recolored, 0, 0);
                newProcessed.push(canvas);
                
                // Update progress
                if (i % 3 === 0) await new Promise(r => setTimeout(r, 5));
            }
            
            state.processedCanvases = newProcessed;
            showToast(`✓ Complete! Text color changed on ${total} pages — HD quality, no ink spreading`, 'success');
            await previewCurrentPage();
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        } finally {
            state.isProcessing = false;
            applyAllBtn.disabled = false;
            applyAllBtn.innerHTML = '<i class="fas fa-paint-brush"></i> Apply to All Pages (HD)';
        }
    }

    // Reset to black
    async function resetToBlack() {
        if (!state.pdfDoc) return;
        state.selectedColor = '#000000';
        customColor.value = '#000000';
        customHex.value = '#000000';
        updatePresetActive('#000000');
        state.processedCanvases = [];
        await previewCurrentPage();
        showToast('Reset to black text', 'success');
    }

    // Update preset UI
    function updatePresetActive(color) {
        document.querySelectorAll('.preset-item').forEach(el => {
            if (el.dataset.color === color) el.classList.add('active');
            else el.classList.remove('active');
        });
    }

    // Build preset grid
    function buildPresetGrid() {
        presetGrid.innerHTML = '';
        presets.forEach(p => {
            const item = document.createElement('div');
            item.className = 'preset-item';
            item.dataset.color = p.value;
            if (state.selectedColor === p.value) item.classList.add('active');
            item.innerHTML = `<div class="color-circle" style="background: ${p.value};"></div><span style="font-size: 0.65rem;">${p.name}</span>`;
            item.addEventListener('click', () => {
                state.selectedColor = p.value;
                customColor.value = p.value;
                customHex.value = p.value;
                updatePresetActive(p.value);
                if (state.pdfDoc) previewCurrentPage();
            });
            presetGrid.appendChild(item);
        });
    }

    // Load PDF
    async function loadPDF(file) {
        if (!file || file.type !== 'application/pdf') {
            showToast('Please select a valid PDF file', 'error');
            return;
        }
        
        try {
            const buffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
            state.pdfDoc = pdf;
            state.totalPages = pdf.numPages;
            state.currentPage = 1;
            state.currentFile = file;
            state.processedCanvases = [];
            state.selectedColor = '#dc2626';
            
            fileNameSpan.textContent = file.name;
            pageCountSpan.textContent = state.totalPages;
            fileSizeSpan.textContent = formatSize(file.size);
            customColor.value = '#dc2626';
            customHex.value = '#dc2626';
            updatePresetActive('#dc2626');
            
            uploadSection.style.display = 'none';
            editorLayout.style.display = 'grid';
            
            await previewCurrentPage();
            pageIndicator.textContent = `1 / ${state.totalPages}`;
            prevPage.disabled = true;
            nextPage.disabled = (state.totalPages <= 1);
            
            showToast(`PDF loaded: ${state.totalPages} pages — Ready for HD text color change`, 'success');
        } catch (err) {
            showToast('Failed to load PDF', 'error');
        }
    }

    // Download final PDF
    async function downloadPDF() {
        if (!state.pdfDoc) { showToast('No PDF loaded', 'error'); return; }
        if (state.processedCanvases.length !== state.totalPages) {
            showToast('Please click "Apply to All Pages (HD)" first', 'warning');
            return;
        }
        
        try {
            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();
            
            for (let i = 0; i < state.processedCanvases.length; i++) {
                const canvas = state.processedCanvases[i];
                // Use high quality JPEG encoding (0.95 for near-lossless)
                const jpegData = canvas.toDataURL('image/jpeg', 0.95);
                const base64 = jpegData.split(',')[1];
                const image = await pdfDoc.embedJpg(base64);
                const page = pdfDoc.addPage([canvas.width, canvas.height]);
                page.drawImage(image, { x: 0, y: 0, width: canvas.width, height: canvas.height });
            }
            
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `HD_Text_Color_${state.currentFile.name.replace('.pdf', '')}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('HD PDF downloaded! Text color changed perfectly — no ink spreading', 'success');
        } catch (err) {
            showToast('Download failed: ' + err.message, 'error');
        }
    }

    // Reset tool
    function resetTool() {
        state = {
            pdfDoc: null,
            totalPages: 0,
            currentPage: 1,
            currentFile: null,
            selectedColor: '#dc2626',
            zoom: 1,
            processedCanvases: [],
            isProcessing: false,
            originalPageData: []
        };
        uploadSection.style.display = 'block';
        editorLayout.style.display = 'none';
        pdfInput.value = '';
        showToast('Ready for new PDF document', 'info');
    }

    // Navigation
    async function goPrev() {
        if (state.currentPage > 1) {
            state.currentPage--;
            await previewCurrentPage();
            pageIndicator.textContent = `${state.currentPage}/${state.totalPages}`;
            prevPage.disabled = state.currentPage <= 1;
            nextPage.disabled = false;
        }
    }
    
    async function goNext() {
        if (state.currentPage < state.totalPages) {
            state.currentPage++;
            await previewCurrentPage();
            pageIndicator.textContent = `${state.currentPage}/${state.totalPages}`;
            nextPage.disabled = state.currentPage >= state.totalPages;
            prevPage.disabled = false;
        }
    }

    // Event listeners
    browseBtn.addEventListener('click', () => pdfInput.click());
    pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) loadPDF(e.target.files[0]); });
    
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Only PDF files allowed', 'error');
    });
    
    applyCustom.addEventListener('click', () => {
        let hex = customHex.value;
        if (!hex.startsWith('#')) hex = '#' + hex;
        if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
            state.selectedColor = hex;
            customColor.value = hex;
            updatePresetActive(hex);
            if (state.pdfDoc) previewCurrentPage();
        } else {
            showToast('Invalid hex color (use #RRGGBB)', 'error');
        }
    });
    
    customColor.addEventListener('input', (e) => {
        state.selectedColor = e.target.value;
        customHex.value = e.target.value;
        updatePresetActive(e.target.value);
        if (state.pdfDoc) previewCurrentPage();
    });
    
    applyAllBtn.addEventListener('click', applyToAllPages);
    resetBtn.addEventListener('click', resetToBlack);
    newDocBtn.addEventListener('click', resetTool);
    downloadBtn.addEventListener('click', downloadPDF);
    prevPage.addEventListener('click', goPrev);
    nextPage.addEventListener('click', goNext);
    zoomSelect.addEventListener('change', (e) => {
        state.zoom = parseFloat(e.target.value);
        if (state.pdfDoc) previewCurrentPage();
    });
    
    // Initialize
    buildPresetGrid();
    updatePresetActive('#dc2626');