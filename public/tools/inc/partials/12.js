
    // JavaScript remains exactly the same as the previous full version
    let heicFiles = [];
    let jpegPreviews = [];
    let sortableInstance = null;
    let currentOrientation = 'portrait';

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
    const scaleSelect = document.getElementById('scaleSelect');
    const bgColorSelect = document.getElementById('bgColorSelect');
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
        setTimeout(() => toast.remove(), 4000);
    }

    function revokePreviews() {
        jpegPreviews.forEach(url => URL.revokeObjectURL(url));
        jpegPreviews = [];
    }

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        heicFiles.forEach((file, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <img class="preview-img" src="${jpegPreviews[idx]}" alt="${file.name}">
                <div class="file-info">
                    <span style="font-weight:500; max-width:130px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${file.name}</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            fileGridContainer.appendChild(card);
        });

        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.dataset.index);
                if (!isNaN(idx)) removeFileAtIndex(idx);
            });
        });

        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGridContainer, { animation: 200, onEnd: () => renderFileGrid() });
    }

    function removeFileAtIndex(idx) {
        URL.revokeObjectURL(jpegPreviews[idx]);
        heicFiles.splice(idx, 1);
        jpegPreviews.splice(idx, 1);
        if (heicFiles.length === 0) resetToUploadArea();
        else renderFileGrid();
    }

    function resetToUploadArea() {
        revokePreviews();
        heicFiles = [];
        jpegPreviews = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
    }

    async function convertHeicToJpeg(file) {
        try {
            const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
            return URL.createObjectURL(blob);
        } catch (err) {
            throw new Error(`Failed to convert ${file.name}`);
        }
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type === 'image/heic' || f.type === 'image/heif' ||
            f.name.toLowerCase().endsWith('.heic') || f.name.toLowerCase().endsWith('.heif')
        );

        if (validFiles.length === 0) return showToast('Only HEIC/HEIF files are accepted.', true);

        progressArea.classList.remove('hidden');
        progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Converting HEIC files...`;

        const newPreviews = [];
        for (let i = 0; i < validFiles.length; i++) {
            progressFill.style.width = `${((i+1)/validFiles.length)*100}%`;
            try {
                const url = await convertHeicToJpeg(validFiles[i]);
                newPreviews.push(url);
            } catch (e) {
                showToast(e.message, true);
            }
        }

        heicFiles.push(...validFiles);
        jpegPreviews.push(...newPreviews);

        progressArea.classList.add('hidden');
        progressFill.style.width = '0%';

        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        renderFileGrid();
        showToast(`Added ${validFiles.length} HEIC file(s)`);
    }

    // Upload Events
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); addNewFiles(e.dataTransfer.files); });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if(e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });

    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/heic,image/heif,.heic,.heif';
        input.onchange = e => addNewFiles(e.target.files);
        input.click();
    });

    // PDF Conversion (same as before)
    convertBtn.addEventListener('click', async () => {
        if (heicFiles.length === 0) return showToast('No files to convert', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;

        try {
            for (let i = 0; i < heicFiles.length; i++) {
                progressFill.style.width = `${((i+1)/heicFiles.length)*100}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing image ${i+1}/${heicFiles.length}...`;

                const img = new Image();
                img.src = jpegPreviews[i];
                await new Promise(r => img.onload = r);

                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');

                if (bgColorSelect.value === 'white') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                } else if (bgColorSelect.value === 'black') {
                    ctx.fillStyle = '#000000';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0);

                const imageDataUrl = canvas.toDataURL('image/jpeg', parseFloat(qualitySelect.value));

                let pageWidth = 210, pageHeight = 297;
                if (pageSizeSelect.value === 'FitImage') {
                    pageWidth = Math.min(280, img.width * 0.75);
                    pageHeight = Math.min(400, img.height * 0.75);
                }
                if (currentOrientation === 'landscape') [pageWidth, pageHeight] = [pageHeight, pageWidth];

                if (isFirstPage) {
                    pdf = new jsPDF({ unit: 'mm', format: [pageWidth, pageHeight], compress: true });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pageWidth, pageHeight]);
                }

                const imgRatio = img.width / img.height;
                let w = pageWidth, h = pageHeight, x = 0, y = 0;

                if (scaleSelect.value === 'contain') {
                    if (imgRatio > pageWidth / pageHeight) { h = pageWidth / imgRatio; y = (pageHeight - h)/2; }
                    else { w = pageHeight * imgRatio; x = (pageWidth - w)/2; }
                } else if (scaleSelect.value === 'cover') {
                    if (imgRatio > pageWidth / pageHeight) { w = pageHeight * imgRatio; x = (pageWidth - w)/2; }
                    else { h = pageWidth / imgRatio; y = (pageHeight - h)/2; }
                }

                pdf.addImage(imageDataUrl, 'JPEG', x, y, w, h);
            }

            pdf.save(`heic_to_pdf_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`);
            showToast('✅ Successfully converted to PDF!');
            progressArea.classList.add('hidden');
            convertAnotherBtn.classList.remove('hidden');

        } catch (err) {
            showToast('Conversion failed. Please try again.', true);
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    resetToUploadArea();