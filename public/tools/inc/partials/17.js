
    const { jsPDF } = window.jspdf;

    let filesData = [];
    let convertedPDFUrl = null;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const pageGrid = document.getElementById('pageGrid');
    const convertedGrid = document.getElementById('convertedGrid');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressMsg = document.getElementById('progressMsg');
    const progressPercent = document.getElementById('progressPercent');
    const progressCircleFill = document.querySelector('.progress-circle .fill');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const convertedSection = document.getElementById('convertedSection');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function updateProgress(percent) {
        const circumference = 163.36;
        const offset = circumference - (percent / 100) * circumference;
        progressCircleFill.style.strokeDashoffset = offset;
        progressPercent.textContent = `${Math.round(percent)}%`;
    }

    function renderPageGrid() {
        pageGrid.innerHTML = '';
        filesData.forEach((file, index) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <div class="preview-area">
                    <img src="${file.preview}" class="preview-img" alt="${file.name}">
                    <button class="delete-btn" data-index="${index}"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div class="page-number">${file.name}</div>`;
            pageGrid.appendChild(card);

            card.querySelector('.delete-btn').onclick = (e) => {
                e.stopPropagation();
                filesData.splice(index, 1);
                renderPageGrid();
            };
        });
    }

    // Upload handlers
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        await handleFiles(e.dataTransfer.files);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) await handleFiles(e.target.files);
    });

    async function handleFiles(fileList) {
        const validFiles = Array.from(fileList).filter(f => 
            f.name.toLowerCase().endsWith('.jfif') || 
            f.name.toLowerCase().endsWith('.jpg') || 
            f.name.toLowerCase().endsWith('.jpeg')
        );
        if (!validFiles.length) return showToast('Please select JFIF / JPG files only', true);

        for (const file of validFiles) {
            const reader = new FileReader();
            reader.onload = function(e) {
                filesData.push({
                    file: file,
                    name: file.name,
                    preview: e.target.result
                });
                renderPageGrid();
            };
            reader.readAsDataURL(file);
        }

        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
    }

    // Convert to PDF
    convertBtn.addEventListener('click', async () => {
        if (!filesData.length) return showToast('No files to convert', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        updateProgress(0);
        progressMsg.textContent = 'Converting to PDF...';

        try {
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            for (let i = 0; i < filesData.length; i++) {
                const percent = Math.round(((i + 1) / filesData.length) * 100);
                updateProgress(percent);
                progressMsg.textContent = `Converting ${filesData[i].name}...`;

                const img = new Image();
                img.src = filesData[i].preview;
                await new Promise(r => img.onload = r);

                if (i > 0) pdf.addPage();

                pdf.addImage(img, 'JPEG', 0, 0, pageWidth, pageHeight);
            }

            const blob = pdf.output('blob');
            const url = URL.createObjectURL(blob);

            // Show converted section
            document.querySelector('.editor-layout').classList.add('hidden');
            convertedSection.classList.remove('hidden');

            convertedGrid.innerHTML = '';
            filesData.forEach(file => {
                const card = document.createElement('div');
                card.className = 'converted-card';
                card.innerHTML = `
                    <div class="converted-preview">
                        <img src="${file.preview}" class="converted-img" alt="${file.name}">
                    </div>
                    <div style="padding:10px;text-align:center;font-size:0.75rem;color:#334155;">${file.name}</div>`;
                convertedGrid.appendChild(card);
            });

            downloadAllBtn.onclick = () => {
                const a = document.createElement('a');
                a.href = url;
                a.download = `JFIF_to_PDF_${Date.now()}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('✅ PDF downloaded successfully!');
            };

            progressArea.classList.add('hidden');
            showToast(`✅ Converted ${filesData.length} file(s) to PDF`);

        } catch (err) {
            console.error(err);
            showToast('Conversion failed', true);
            progressArea.classList.add('hidden');
        } finally {
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', () => location.reload());

    showToast('JFIF to PDF converter is ready');