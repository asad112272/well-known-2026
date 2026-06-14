
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentFile = null;
    let totalPages = 0;
    let currentMethod = 'parts';
    let splitRanges = [];
    let splitBlobs = [];
    let currentFileName = '';

    function showToast(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }

    function showLoading(show, text = 'Processing...') {
        const el = document.getElementById('loadingOverlay');
        document.getElementById('loadingText').textContent = text;
        el.style.display = show ? 'flex' : 'none';
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    async function loadPDF(file) {
        currentFile = file;
        currentFileName = file.name;
        showLoading(true, 'Loading PDF...');
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);

        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        totalPages = pdfDoc.numPages;
        document.getElementById('pageCount').textContent = totalPages;

        // Render page preview
        const grid = document.getElementById('pagesPreviewGrid');
        grid.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const badge = document.createElement('div');
            badge.className = 'page-badge';
            badge.textContent = i;
            grid.appendChild(badge);
        }

        updatePartsInfo();

        document.getElementById('uploadSection').classList.add('hidden');
        document.getElementById('editorPanel').classList.remove('hidden');
        document.getElementById('resultSection').classList.remove('show');
        showLoading(false);
        showToast(`Loaded ${totalPages} page(s)`, 'success');
    }

    function updatePartsInfo() {
        const numParts = parseInt(document.getElementById('numParts').value);
        const pagesPerPart = Math.ceil(totalPages / numParts);
        const lastPartPages = totalPages - (pagesPerPart * (numParts - 1));
        document.getElementById('partsInfo').innerHTML = `${totalPages} pages ÷ ${numParts} parts = ~${pagesPerPart} pages per part<br>Part ${numParts} will have ${lastPartPages} pages`;
    }

    function calculateSplitRanges() {
        const ranges = [];
        if (currentMethod === 'parts') {
            const numParts = parseInt(document.getElementById('numParts').value);
            const pagesPerPart = Math.ceil(totalPages / numParts);
            let start = 1;
            for (let i = 0; i < numParts; i++) {
                let end = Math.min(start + pagesPerPart - 1, totalPages);
                ranges.push({ start, end, name: `part_${i + 1}` });
                start = end + 1;
                if (start > totalPages) break;
            }
        } else {
            // Custom ranges from input
            const rangesInput = document.getElementById('customRanges').value;
            if (!rangesInput.trim()) {
                showToast('Please enter page ranges', 'error');
                return null;
            }
            const rangeParts = rangesInput.split(',');
            for (let i = 0; i < rangeParts.length; i++) {
                const part = rangeParts[i].trim();
                if (part.includes('-')) {
                    const [start, end] = part.split('-').map(Number);
                    if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= totalPages && start <= end) {
                        ranges.push({ start, end, name: `part_${i + 1}` });
                    } else {
                        showToast(`Invalid range: ${part}`, 'error');
                        return null;
                    }
                } else {
                    const page = parseInt(part);
                    if (!isNaN(page) && page >= 1 && page <= totalPages) {
                        ranges.push({ start: page, end: page, name: `part_${i + 1}` });
                    } else {
                        showToast(`Invalid page: ${part}`, 'error');
                        return null;
                    }
                }
            }
        }
        return ranges;
    }

    async function splitPDF() {
        if (!currentFile) {
            showToast('No PDF loaded', 'error');
            return;
        }

        const ranges = calculateSplitRanges();
        if (!ranges || ranges.length === 0) {
            showToast('No valid ranges to split', 'error');
            return;
        }

        showLoading(true, 'Splitting PDF...');
        document.getElementById('progressContainer').style.display = 'block';
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        try {
            const { PDFDocument } = PDFLib;
            const arrayBuffer = await currentFile.arrayBuffer();
            const sourcePdf = await PDFDocument.load(arrayBuffer);
            splitBlobs = [];

            for (let i = 0; i < ranges.length; i++) {
                const range = ranges[i];
                const newPdf = await PDFDocument.create();
                const pageIndices = [];
                for (let p = range.start; p <= range.end; p++) {
                    pageIndices.push(p - 1);
                }
                const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
                copiedPages.forEach(page => newPdf.addPage(page));
                const pdfBytes = await newPdf.save();
                splitBlobs.push(new Blob([pdfBytes], { type: 'application/pdf' }));
                
                progressFill.style.width = `${((i + 1) / ranges.length) * 100}%`;
                progressText.textContent = `Creating part ${i + 1} of ${ranges.length}...`;
            }

            // Create ZIP file
            const zip = new JSZip();
            for (let i = 0; i < splitBlobs.length; i++) {
                const blob = splitBlobs[i];
                const fileName = `${currentFileName.replace('.pdf', '')}_part_${String(i + 1).padStart(2, '0')}.pdf`;
                zip.file(fileName, blob);
            }
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            splitBlobs.zipBlob = zipBlob;

            // Show result section
            document.getElementById('editorPanel').classList.add('hidden');
            const resultSection = document.getElementById('resultSection');
            resultSection.classList.add('show');
            document.getElementById('resultMessage').innerHTML = `✅ Split ${totalPages} pages into ${ranges.length} parts.<br>📦 Download ZIP containing all parts.`;

            showLoading(false);
            showToast(`Split complete! Created ${ranges.length} parts`, 'success');
        } catch (err) {
            showLoading(false);
            showToast('Error: ' + err.message, 'error');
        }
        document.getElementById('progressContainer').style.display = 'none';
    }

    function downloadSplit() {
        if (!splitBlobs.zipBlob) {
            showToast('No split files available', 'error');
            return;
        }
        const url = URL.createObjectURL(splitBlobs.zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = currentFileName.replace('.pdf', '_split_parts.zip');
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
        showToast('Download started!', 'success');
    }

    function resetTool() {
        currentFile = null;
        splitBlobs = [];
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('editorPanel').classList.add('hidden');
        document.getElementById('resultSection').classList.remove('show');
        document.getElementById('pdfInput').value = '';
        document.getElementById('progressContainer').style.display = 'none';
    }

    // Event Listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', e => {
        if (e.target.files[0]) loadPDF(e.target.files[0]);
    });

    document.getElementById('splitBtn').addEventListener('click', splitPDF);
    document.getElementById('clearBtn').addEventListener('click', resetTool);
    document.getElementById('downloadResultBtn').addEventListener('click', downloadSplit);
    document.getElementById('newSplitBtn').addEventListener('click', resetTool);
    document.getElementById('applyRangesBtn').addEventListener('click', () => {
        const ranges = calculateSplitRanges();
        if (ranges) {
            showToast(`${ranges.length} ranges applied`, 'success');
        }
    });

    // Method switching
    document.querySelectorAll('.method-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMethod = btn.dataset.method;
            
            if (currentMethod === 'parts') {
                document.getElementById('partsControl').style.display = 'block';
                document.getElementById('customControl').style.display = 'none';
                updatePartsInfo();
            } else {
                document.getElementById('partsControl').style.display = 'none';
                document.getElementById('customControl').style.display = 'block';
            }
        });
    });

    document.getElementById('numParts').addEventListener('input', updatePartsInfo);

    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', e => { e.preventDefault(); dropArea.classList.add('dragover'); });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', e => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') loadPDF(file);
        else showToast('Please drop a PDF file', 'error');
    });

    showToast('Upload a PDF to split into multiple parts', 'info', 4000);