    // Global variables
    let pdfFile = null;
    let pdfBytes = null;
    let pdfPageWidth = 595; // Default A4 width in points
    let pdfPageHeight = 842; // Default A4 height in points
    let coverImage = null;
    let coverImageUrl = null;
    let currentTemplate = 1;
    let fileName = '';

    let coverDesign = {
        title: 'Professional Report',
        subtitle: 'Quarterly Analysis & Review',
        author: 'John Smith',
        date: '',
        company: 'Innovate Solutions Inc.',
        bgColor: '#dc2626',
        textColor: '#ffffff',
        titleFont: 'Montserrat',
        titleFontSize: '36',
        subtitleFontSize: '18'
    };

    const elements = {
        pdfInput: document.getElementById('pdfInput'),
        uploadSection: document.getElementById('uploadSection'),
        editorSection: document.getElementById('editorSection'),
        coverPreview: document.getElementById('cover-preview'),
        loadingIndicator: document.getElementById('loadingIndicator'),
        imageInput: document.getElementById('imageInput'),
        imagePreview: document.getElementById('imagePreview'),
        coverTitle: document.getElementById('coverTitle'),
        coverSubtitle: document.getElementById('coverSubtitle'),
        coverAuthor: document.getElementById('coverAuthor'),
        coverDate: document.getElementById('coverDate'),
        coverCompany: document.getElementById('coverCompany'),
        bgColor: document.getElementById('bgColor'),
        textColor: document.getElementById('textColor'),
        titleFontSize: document.getElementById('titleFontSize'),
        subtitleFontSize: document.getElementById('subtitleFontSize'),
        downloadCoverBtn: document.getElementById('downloadCoverBtn'),
        downloadWithCoverBtn: document.getElementById('downloadWithCoverBtn'),
        resetBtn: document.getElementById('resetBtn'),
        toastContainer: document.getElementById('toastContainer'),
        pdfPageSizeInfo: document.getElementById('pdfPageSizeInfo')
    };

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
        elements.toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show) {
        elements.loadingIndicator.classList.toggle('hidden', !show);
    }

    function updateCoverDesignFromInputs() {
        coverDesign.title = elements.coverTitle.value;
        coverDesign.subtitle = elements.coverSubtitle.value;
        coverDesign.author = elements.coverAuthor.value;
        coverDesign.date = elements.coverDate.value;
        coverDesign.company = elements.coverCompany.value;
        coverDesign.bgColor = elements.bgColor.value;
        coverDesign.textColor = elements.textColor.value;
        coverDesign.titleFontSize = elements.titleFontSize.value;
        coverDesign.subtitleFontSize = elements.subtitleFontSize.value;
    }

    function getPageSizeName(width, height) {
        const tolerance = 5;
        if (Math.abs(width - 595) <= tolerance && Math.abs(height - 842) <= tolerance) return 'A4';
        if (Math.abs(width - 612) <= tolerance && Math.abs(height - 792) <= tolerance) return 'Letter';
        if (Math.abs(width - 612) <= tolerance && Math.abs(height - 1008) <= tolerance) return 'Legal';
        if (Math.abs(width - 842) <= tolerance && Math.abs(height - 595) <= tolerance) return 'A4 Landscape';
        return `${Math.round(width)} x ${Math.round(height)} pts`;
    }

    function renderCoverPreview() {
        updateCoverDesignFromInputs();
        const container = document.getElementById('cover-preview-container');
        const cover = elements.coverPreview;
        
        // Set container size to match PDF page size
        container.style.width = `${pdfPageWidth}px`;
        container.style.minHeight = `${pdfPageHeight}px`;
        cover.style.height = `${pdfPageHeight}px`;
        
        cover.innerHTML = '';

        // Background
        const bgDiv = document.createElement('div');
        bgDiv.style.cssText = `position:absolute; top:0; left:0; width:100%; height:100%; background:${coverDesign.bgColor}; z-index:1;`;
        cover.appendChild(bgDiv);

        // Content container
        const content = document.createElement('div');
        content.style.cssText = `position:relative; z-index:2; width:100%; text-align:center; color:${coverDesign.textColor}; padding:40px 20px; box-sizing:border-box;`;

        // Title
        if (coverDesign.title) {
            const titleDiv = document.createElement('div');
            titleDiv.className = 'cover-title';
            titleDiv.innerHTML = `<h1 style="font-family:'${coverDesign.titleFont}',sans-serif; font-size:${coverDesign.titleFontSize}px; font-weight:800; margin:0 0 15px 0; word-wrap:break-word;">${escapeHtml(coverDesign.title)}</h1>`;
            content.appendChild(titleDiv);
        }

        // Subtitle
        if (coverDesign.subtitle) {
            const subtitleDiv = document.createElement('div');
            subtitleDiv.className = 'cover-subtitle';
            subtitleDiv.innerHTML = `<h2 style="font-family:'${coverDesign.titleFont}',sans-serif; font-size:${coverDesign.subtitleFontSize}px; font-weight:400; opacity:0.9; margin:0 0 20px 0; word-wrap:break-word;">${escapeHtml(coverDesign.subtitle)}</h2>`;
            content.appendChild(subtitleDiv);
        }

        // Image
        if (coverImageUrl) {
            const imgDiv = document.createElement('div');
            imgDiv.className = 'cover-image';
            const maxImgHeight = Math.min(200, pdfPageHeight * 0.25);
            imgDiv.innerHTML = `<img src="${coverImageUrl}" style="max-width:70%; max-height:${maxImgHeight}px; object-fit:contain; border-radius:10px; margin:20px 0;">`;
            content.appendChild(imgDiv);
        }

        // Author & Company
        if (coverDesign.author || coverDesign.company) {
            const authorDiv = document.createElement('div');
            authorDiv.className = 'cover-author';
            authorDiv.innerHTML = `
                ${coverDesign.author ? `<div style="font-family:'Roboto',sans-serif; font-size:1.1em; font-weight:500; margin:15px 0 5px 0;">${escapeHtml(coverDesign.author)}</div>` : ''}
                ${coverDesign.company ? `<div style="font-family:'Roboto',sans-serif; font-size:0.9em; opacity:0.8;">${escapeHtml(coverDesign.company)}</div>` : ''}
            `;
            content.appendChild(authorDiv);
        }

        // Date
        if (coverDesign.date) {
            const dateDiv = document.createElement('div');
            dateDiv.className = 'cover-date';
            dateDiv.innerHTML = `<div style="font-family:'Roboto',sans-serif; font-size:0.9em; opacity:0.7; margin-top:30px; padding-top:15px; border-top:1px solid rgba(255,255,255,0.2);">${escapeHtml(coverDesign.date)}</div>`;
            content.appendChild(dateDiv);
        }

        cover.appendChild(content);
        cover.style.position = 'relative';
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function updateCover() {
        renderCoverPreview();
    }

    function applyTemplate(templateId) {
        currentTemplate = templateId;
        document.querySelectorAll('.template-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.template-btn[data-template="${templateId}"]`).classList.add('active');

        switch(templateId) {
            case 1: coverDesign.bgColor = '#dc2626'; coverDesign.textColor = '#ffffff'; coverDesign.titleFont = 'Montserrat'; break;
            case 2: coverDesign.bgColor = '#1f2937'; coverDesign.textColor = '#ffffff'; coverDesign.titleFont = 'Roboto'; break;
            case 3: coverDesign.bgColor = '#e74c3c'; coverDesign.textColor = '#f1c40f'; coverDesign.titleFont = 'Playfair Display'; break;
            case 4: coverDesign.bgColor = '#10b981'; coverDesign.textColor = '#ffffff'; coverDesign.titleFont = 'Poppins'; break;
            case 5: coverDesign.bgColor = '#8b5cf6'; coverDesign.textColor = '#ffffff'; coverDesign.titleFont = 'Poppins'; break;
            case 6: coverDesign.bgColor = '#ffffff'; coverDesign.textColor = '#1f2937'; coverDesign.titleFont = 'Roboto'; break;
        }
        elements.bgColor.value = coverDesign.bgColor;
        elements.textColor.value = coverDesign.textColor;
        updateCover();
        showToast(`Template ${templateId} applied`, 'success');
    }

    function setTitleFont(font) {
        coverDesign.titleFont = font;
        document.querySelectorAll('.font-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.font-btn[data-font="${font}"]`).classList.add('active');
        updateCover();
    }

    async function getPDFPageSize(file) {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1 });
        return { width: viewport.width, height: viewport.height };
    }

    async function handlePDFFile(file) {
        if (file.size > 15 * 1024 * 1024) {
            showToast('File size must be less than 15MB', 'error');
            return;
        }
        pdfFile = file;
        fileName = file.name.replace('.pdf', '_with_cover.pdf');
        
        // Get PDF page size
        try {
            const pageSize = await getPDFPageSize(file);
            pdfPageWidth = pageSize.width;
            pdfPageHeight = pageSize.height;
            const sizeName = getPageSizeName(pdfPageWidth, pdfPageHeight);
            elements.pdfPageSizeInfo.textContent = `PDF Size: ${sizeName} (${Math.round(pdfPageWidth)} x ${Math.round(pdfPageHeight)} pts)`;
        } catch (e) {
            pdfPageWidth = 595;
            pdfPageHeight = 842;
            elements.pdfPageSizeInfo.textContent = `PDF Size: A4 (default)`;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) { pdfBytes = new Uint8Array(e.target.result); };
        reader.readAsArrayBuffer(file);
        elements.uploadSection.style.display = 'none';
        elements.editorSection.classList.remove('hidden');
        showToast('PDF uploaded successfully! Page size detected.', 'success');
        if (!elements.coverDate.value) {
            const today = new Date();
            elements.coverDate.value = today.toLocaleDateString();
        }
        updateCover();
    }

    function handleImageUpload(file) {
        if (!file.type.match('image.*')) { showToast('Please select an image file', 'error'); return; }
        if (file.size > 5 * 1024 * 1024) { showToast('Image size must be less than 5MB', 'error'); return; }
        const reader = new FileReader();
        reader.onload = function(e) {
            coverImageUrl = e.target.result;
            coverImage = file;
            elements.imagePreview.innerHTML = `<img src="${coverImageUrl}" alt="Preview">`;
            updateCover();
            showToast('Image uploaded successfully', 'success');
        };
        reader.readAsDataURL(file);
    }

    function removeImage() {
        coverImage = null;
        coverImageUrl = null;
        elements.imagePreview.innerHTML = '<div class="placeholder"><i class="fas fa-image"></i><br>No image selected</div>';
        updateCover();
        showToast('Image removed', 'info');
    }

    async function downloadCoverOnly() {
        showLoading(true);
        try {
            const container = document.getElementById('cover-preview-container');
            const canvas = await html2canvas(container, { scale: 2, backgroundColor: null, useCORS: true });
            const link = document.createElement('a');
            link.download = `cover_page_${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('Cover image downloaded as PNG!', 'success');
        } catch (error) {
            showToast('Error generating cover image', 'error');
        }
        showLoading(false);
    }

    async function downloadWithCover() {
        if (!pdfFile || !pdfBytes) { showToast('Please upload a PDF file first', 'error'); return; }
        showLoading(true);
        try {
            const container = document.getElementById('cover-preview-container');
            const canvas = await html2canvas(container, { scale: 2, backgroundColor: null, useCORS: true });
            
            // Create PDF with exact same dimensions as the PDF page
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: pdfPageWidth > pdfPageHeight ? 'landscape' : 'portrait',
                unit: 'px',
                format: [pdfPageWidth, pdfPageHeight]
            });
            
            pdf.addImage(canvas.toDataURL('image/jpeg', 1.0), 'JPEG', 0, 0, pdfPageWidth, pdfPageHeight);
            const coverPdfBytes = pdf.output('arraybuffer');

            const { PDFDocument } = PDFLib;
            const coverPdf = await PDFDocument.load(coverPdfBytes);
            const originalPdf = await PDFDocument.load(pdfBytes);
            const mergedPdf = await PDFDocument.create();
            const [coverPage] = await mergedPdf.copyPages(coverPdf, [0]);
            mergedPdf.addPage(coverPage);
            const originalPages = await mergedPdf.copyPages(originalPdf, originalPdf.getPageIndices());
            originalPages.forEach(page => mergedPdf.addPage(page));
            const mergedPdfBytes = await mergedPdf.save();

            const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.click();
            URL.revokeObjectURL(url);
            showToast('PDF with cover downloaded successfully!', 'success');
        } catch (error) {
            showToast('Error creating PDF with cover: ' + error.message, 'error');
        }
        showLoading(false);
    }

    function resetApp() {
        if (confirm('Are you sure you want to start over?')) {
            pdfFile = null; pdfBytes = null; coverImage = null; coverImageUrl = null;
            pdfPageWidth = 595; pdfPageHeight = 842;
            currentTemplate = 1;
            coverDesign = { title: 'Professional Report', subtitle: 'Quarterly Analysis & Review', author: 'John Smith', date: '', company: 'Innovate Solutions Inc.', bgColor: '#dc2626', textColor: '#ffffff', titleFont: 'Montserrat', titleFontSize: '36', subtitleFontSize: '18' };
            elements.pdfInput.value = '';
            elements.imageInput.value = '';
            elements.imagePreview.innerHTML = '<div class="placeholder"><i class="fas fa-image"></i><br>No image selected</div>';
            elements.coverTitle.value = 'Professional Report';
            elements.coverSubtitle.value = 'Quarterly Analysis & Review';
            elements.coverAuthor.value = 'John Smith';
            elements.coverDate.value = '';
            elements.coverCompany.value = 'Innovate Solutions Inc.';
            elements.bgColor.value = '#dc2626';
            elements.textColor.value = '#ffffff';
            elements.titleFontSize.value = '36';
            elements.subtitleFontSize.value = '18';
            elements.pdfPageSizeInfo.textContent = '';
            elements.uploadSection.style.display = 'block';
            elements.editorSection.classList.add('hidden');
            document.querySelectorAll('.template-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelector('.template-btn[data-template="1"]').classList.add('active');
            showToast('Started new cover design', 'info');
        }
    }

    // Event Listeners
    document.getElementById('browseBtn').addEventListener('click', () => elements.pdfInput.click());
    elements.pdfInput.addEventListener('change', (e) => { if (e.target.files[0]) handlePDFFile(e.target.files[0]); });
    elements.imageInput.addEventListener('change', (e) => { if (e.target.files[0]) handleImageUpload(e.target.files[0]); });
    elements.coverTitle.addEventListener('input', () => updateCover());
    elements.coverSubtitle.addEventListener('input', () => updateCover());
    elements.coverAuthor.addEventListener('input', () => updateCover());
    elements.coverDate.addEventListener('input', () => updateCover());
    elements.coverCompany.addEventListener('input', () => updateCover());
    elements.bgColor.addEventListener('input', () => { coverDesign.bgColor = elements.bgColor.value; updateCover(); });
    elements.textColor.addEventListener('input', () => { coverDesign.textColor = elements.textColor.value; updateCover(); });
    elements.titleFontSize.addEventListener('change', () => { coverDesign.titleFontSize = elements.titleFontSize.value; updateCover(); });
    elements.subtitleFontSize.addEventListener('change', () => { coverDesign.subtitleFontSize = elements.subtitleFontSize.value; updateCover(); });
    elements.downloadCoverBtn.addEventListener('click', () => downloadCoverOnly());
    elements.downloadWithCoverBtn.addEventListener('click', () => downloadWithCover());
    elements.resetBtn.addEventListener('click', () => resetApp());

    // Template buttons
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.addEventListener('click', () => applyTemplate(parseInt(btn.dataset.template)));
    });

    // Font buttons
    document.querySelectorAll('.font-btn').forEach(btn => {
        btn.addEventListener('click', () => setTitleFont(btn.dataset.font));
    });

    // Color palette clicks
    document.querySelectorAll('#bgColorPalette .color-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const color = btn.style.backgroundColor;
            elements.bgColor.value = rgbToHex(color);
            coverDesign.bgColor = elements.bgColor.value;
            updateCover();
        });
    });

    document.querySelectorAll('#textColorPalette .color-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const color = btn.style.backgroundColor;
            elements.textColor.value = rgbToHex(color);
            coverDesign.textColor = elements.textColor.value;
            updateCover();
        });
    });

    function rgbToHex(rgb) {
        const result = rgb.match(/\d+/g);
        if (!result) return '#ffffff';
        return '#' + result.slice(0,3).map(x => parseInt(x).toString(16).padStart(2,'0')).join('');
    }

    // Drag and drop
    const dropArea = document.getElementById('dropArea');
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e => dropArea.addEventListener(e, (e) => e.preventDefault()));
    ['dragenter', 'dragover'].forEach(e => dropArea.addEventListener(e, () => dropArea.classList.add('drag-over')));
    ['dragleave', 'drop'].forEach(e => dropArea.addEventListener(e, () => dropArea.classList.remove('drag-over')));
    dropArea.addEventListener('drop', (e) => { const file = e.dataTransfer.files[0]; if (file && file.type === 'application/pdf') handlePDFFile(file); else showToast('Please upload a PDF file', 'error'); });

    // Set default date and initial active states
    const today = new Date();
    elements.coverDate.value = today.toLocaleDateString();
    document.querySelector('.template-btn[data-template="1"]').classList.add('active');
    document.querySelector('.font-btn[data-font="Montserrat"]').classList.add('active');
    showToast('PDF Cover Maker ready! Upload a PDF to get started.', 'info');