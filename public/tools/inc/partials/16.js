
    let imageItems = []; // Stores processed items (with preview and canvas data)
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

    // Load regular images (including SVG, ICO, etc.)
    async function loadRegularImage(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                resolve({
                    file: file,
                    previewUrl: canvas.toDataURL('image/png'),
                    canvas: canvas,
                    width: img.width,
                    height: img.height
                });
                URL.revokeObjectURL(url);
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error(`Failed to load ${file.name}`));
            };
            img.src = url;
        });
    }

    // Load TIFF using UTIF.js (supports multi-page)
    async function loadTIFF(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const buffer = e.target.result;
                    const ifds = UTIF.decode(buffer);
                    const pages = [];

                    for (let i = 0; i < ifds.length; i++) {
                        UTIF.decodeImage(buffer, ifds[i]);
                        const rgba = UTIF.toRGBA8(ifds[i]);
                        const canvas = document.createElement('canvas');
                        canvas.width = ifds[i].width;
                        canvas.height = ifds[i].height;
                        const ctx = canvas.getContext('2d');
                        const imageData = ctx.createImageData(ifds[i].width, ifds[i].height);
                        imageData.data.set(rgba);
                        ctx.putImageData(imageData, 0, 0);

                        pages.push({
                            file: file,
                            previewUrl: canvas.toDataURL('image/png'),
                            canvas: canvas,
                            width: ifds[i].width,
                            height: ifds[i].height,
                            pageIndex: i,
                            totalPages: ifds.length
                        });
                    }
                    resolve(pages);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type.startsWith('image/') || 
            /\.(jpg|jpeg|png|gif|bmp|tiff?|webp|heic|heif|svg|ico)$/i.test(f.name)
        );

        if (validFiles.length === 0) {
            showToast('Only image files are supported', true);
            return;
        }

        progressArea.classList.remove('hidden');
        progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Loading images...`;

        let added = 0;
        for (const file of validFiles) {
            try {
                const isTiff = /\.(tiff?|tif)$/i.test(file.name);
                if (isTiff) {
                    const pages = await loadTIFF(file);
                    imageItems.push(...pages);
                    added += pages.length;
                } else {
                    const item = await loadRegularImage(file);
                    imageItems.push(item);
                    added++;
                }
            } catch (err) {
                console.error(err);
                showToast(`Failed to load ${file.name}`, true);
            }
        }

        progressArea.classList.add('hidden');

        if (added > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
            showToast(`Added ${added} image(s)`);
        }
    }

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        imageItems.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <img class="preview-img" src="${item.previewUrl}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${item.file.name}">${item.file.name}</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            fileGridContainer.appendChild(card);
        });

        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'));
                if (!isNaN(idx)) removeFileAtIndex(idx);
            });
        });

        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGridContainer, {
            animation: 200,
            onEnd: () => renderFileGrid()
        });
    }

    function removeFileAtIndex(idx) {
        imageItems.splice(idx, 1);
        if (imageItems.length === 0) resetToUploadArea();
        else renderFileGrid();
    }

    function resetToUploadArea() {
        imageItems = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
    }

    // Upload events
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
        input.accept = 'image/*,.tif,.tiff,.svg,.ico';
        input.onchange = e => addNewFiles(e.target.files);
        input.click();
    });

    // PDF Conversion (simple & reliable)
    convertBtn.addEventListener('click', async () => {
        if (imageItems.length === 0) return showToast('No images to convert', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;

        try {
            for (let i = 0; i < imageItems.length; i++) {
                progressFill.style.width = `${((i + 1) / imageItems.length) * 100}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Processing ${i+1}/${imageItems.length}...`;

                const item = imageItems[i];
                const imgDataUrl = item.canvas.toDataURL('image/jpeg', parseFloat(qualitySelect.value));

                let pageWidth = 210, pageHeight = 297;
                if (pageSizeSelect.value === 'FitImage') {
                    pageWidth = Math.min(280, item.width * 0.75);
                    pageHeight = Math.min(400, item.height * 0.75);
                }
                if (currentOrientation === 'landscape') [pageWidth, pageHeight] = [pageHeight, pageWidth];

                if (isFirstPage) {
                    pdf = new jsPDF({ unit: 'mm', format: [pageWidth, pageHeight], compress: true });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pageWidth, pageHeight]);
                }

                const ratio = item.width / item.height;
                let w = pageWidth, h = pageHeight, x = 0, y = 0;

                if (scaleSelect.value === 'contain') {
                    if (ratio > pageWidth / pageHeight) {
                        h = pageWidth / ratio;
                        y = (pageHeight - h) / 2;
                    } else {
                        w = pageHeight * ratio;
                        x = (pageWidth - w) / 2;
                    }
                } else if (scaleSelect.value === 'cover') {
                    if (ratio > pageWidth / pageHeight) {
                        w = pageHeight * ratio;
                        x = (pageWidth - w) / 2;
                    } else {
                        h = pageWidth / ratio;
                        y = (pageHeight - h) / 2;
                    }
                }

                pdf.addImage(imgDataUrl, 'JPEG', x, y, w, h);
            }

            const fileName = `images_to_pdf_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`;
            pdf.save(fileName);

            showToast('✅ Successfully converted to PDF!');
            progressArea.classList.add('hidden');
            convertAnotherBtn.classList.remove('hidden');

        } catch (error) {
            console.error(error);
            showToast('Conversion error. Please try again.', true);
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    resetToUploadArea();