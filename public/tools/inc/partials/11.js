  let gifFiles = [];
    let gifPreviews = [];
    let sortableInstance = null;
    let currentOrientation = 'portrait';
    let conversionCompleted = false;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileGridContainer = document.getElementById('fileGridContainer');
    const addMoreBtn = document.getElementById('addMoreBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const qualitySelect = document.getElementById('qualitySelect');
    const portraitOption = document.getElementById('portraitOption');
    const landscapeOption = document.getElementById('landscapeOption');

    portraitOption.addEventListener('click', () => {
        portraitOption.classList.add('selected');
        landscapeOption.classList.remove('selected');
        currentOrientation = 'portrait';
    });

    landscapeOption.addEventListener('click', () => {
        landscapeOption.classList.add('selected');
        portraitOption.classList.remove('selected');
        currentOrientation = 'landscape';
    });

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '<i class="fas fa-exclamation-triangle"></i>' : '<i class="fas fa-check-circle"></i>'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    function revokePreviews() {
        gifPreviews.forEach(url => URL.revokeObjectURL(url));
        gifPreviews = [];
    }

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        gifFiles.forEach((file, idx) => {
            const previewUrl = gifPreviews[idx];
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <img class="preview-img" src="${previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${file.name}"><i class="fas fa-film"></i> ${file.name}</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            fileGridContainer.appendChild(card);
        });

        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'));
                removeFileAtIndex(idx);
            });
        });

        if(sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGridContainer, {
            animation: 200,
            onEnd: (evt) => {
                const [movedFile] = gifFiles.splice(evt.oldIndex, 1);
                const [movedPreview] = gifPreviews.splice(evt.oldIndex, 1);
                gifFiles.splice(evt.newIndex, 0, movedFile);
                gifPreviews.splice(evt.newIndex, 0, movedPreview);
                renderFileGrid();
            }
        });
    }

    function removeFileAtIndex(idx) {
        if (idx >= 0 && idx < gifFiles.length) {
            URL.revokeObjectURL(gifPreviews[idx]);
            gifFiles.splice(idx, 1);
            gifPreviews.splice(idx, 1);
            if (gifFiles.length === 0) resetToUploadArea();
            else renderFileGrid();
        }
    }

    function resetToUploadArea() {
        revokePreviews();
        gifFiles = [];
        gifPreviews = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
    }

    function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => f.type === 'image/gif');
        
        if (validFiles.length === 0) {
            showToast('Only GIF files are accepted.', true);
            return;
        }

        const newPreviews = validFiles.map(file => URL.createObjectURL(file));

        gifFiles.push(...validFiles);
        gifPreviews.push(...newPreviews);

        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');

        renderFileGrid();
        showToast(`Added ${validFiles.length} GIF file(s)`);
    }

    // Drag & Drop + Click Upload
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        addNewFiles(e.dataTransfer.files);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => {
        if (e.target.files.length) addNewFiles(e.target.files);
        fileInput.value = '';
    });

    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/gif';
        input.onchange = e => addNewFiles(e.target.files);
        input.click();
    });

    // Convert GIFs to PDF
    convertBtn.addEventListener('click', async () => {
        if (gifFiles.length === 0) return showToast('No GIF files to convert', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;

        try {
            for (let i = 0; i < gifFiles.length; i++) {
                const percent = ((i + 1) / gifFiles.length) * 100;
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing GIF ${i+1}/${gifFiles.length}...`;

                const img = new Image();
                img.src = gifPreviews[i];

                await new Promise(resolve => { img.onload = resolve; });

                const quality = parseFloat(qualitySelect.value);
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const imageDataUrl = canvas.toDataURL('image/jpeg', quality);

                let pageWidth = 210, pageHeight = 297; // A4 default
                if (pageSizeSelect.value === 'FitImage') {
                    pageWidth = Math.min(280, img.width / 3);
                    pageHeight = Math.min(400, img.height / 3);
                }

                if (currentOrientation === 'landscape') [pageWidth, pageHeight] = [pageHeight, pageWidth];

                if (isFirstPage) {
                    pdf = new jsPDF({ unit: 'mm', format: [pageWidth, pageHeight], compress: true });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pageWidth, pageHeight]);
                }

                const ratio = img.width / img.height;
                let w = pageWidth, h = pageHeight;

                if (ratio > pageWidth / pageHeight) {
                    h = pageWidth / ratio;
                    w = pageWidth;
                } else {
                    w = pageHeight * ratio;
                    h = pageHeight;
                }

                const x = (pageWidth - w) / 2;
                const y = (pageHeight - h) / 2;

                pdf.addImage(imageDataUrl, 'JPEG', x, y, w, h);
                await new Promise(r => setTimeout(r, 10));
            }

            const fileName = `gif_to_pdf_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`;
            pdf.save(fileName);

            showToast('✅ GIFs successfully converted to PDF!');
            conversionCompleted = true;
            convertBtn.disabled = true;
            convertAnotherBtn.classList.remove('hidden');

        } catch (error) {
            showToast('Error during conversion: ' + error.message, true);
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);

    // Initialize
    resetToUploadArea();