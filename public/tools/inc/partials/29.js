
    let txtFiles = [];
    let txtPreviews = [];
    let sortableInstance = null;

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
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const qualitySelect = document.getElementById('qualitySelect');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '<i class="fas fa-exclamation-triangle"></i>' : '<i class="fas fa-check-circle"></i>'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        txtFiles.forEach((file, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <img class="preview-img" src="${txtPreviews[idx]}" alt="preview">
                <div class="file-info">
                    <span class="file-name" title="${file.name}">${file.name}</span>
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
        sortableInstance = new Sortable(fileGridContainer, { animation: 200, onEnd: () => renderFileGrid() });
    }

    function removeFileAtIndex(idx) {
        URL.revokeObjectURL(txtPreviews[idx]);
        txtFiles.splice(idx, 1);
        txtPreviews.splice(idx, 1);
        if (txtFiles.length === 0) resetToUploadArea();
        else renderFileGrid();
    }

    function resetToUploadArea() {
        txtPreviews.forEach(url => URL.revokeObjectURL(url));
        txtFiles = [];
        txtPreviews = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type === 'text/plain' || f.name.toLowerCase().endsWith('.txt')
        );

        if (validFiles.length === 0) {
            showToast('Only .txt files are supported', true);
            return;
        }

        progressArea.classList.remove('hidden');
        progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Reading text files...`;

        const newPreviews = [];
        for (let file of validFiles) {
            try {
                const text = await file.text();
                const tempDiv = document.createElement('div');
                tempDiv.style.width = '800px';
                tempDiv.style.padding = '30px';
                tempDiv.style.fontFamily = 'monospace';
                tempDiv.style.fontSize = '15px';
                tempDiv.style.lineHeight = '1.6';
                tempDiv.style.whiteSpace = 'pre-wrap';
                tempDiv.style.position = 'absolute';
                tempDiv.style.left = '-9999px';
                tempDiv.textContent = text;
                document.body.appendChild(tempDiv);

                const canvas = await html2canvas(tempDiv, { scale: 1.5 });
                newPreviews.push(canvas.toDataURL('image/png'));

                document.body.removeChild(tempDiv);
            } catch (e) {
                newPreviews.push('https://via.placeholder.com/300x140/ede9fe/7c3aed?text=TXT+Preview');
            }
        }

        txtFiles.push(...validFiles);
        txtPreviews.push(...newPreviews);

        progressArea.classList.add('hidden');
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        renderFileGrid();
        showToast(`Added ${validFiles.length} text file(s)`);
    }

    // Upload handlers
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
        input.accept = '.txt,text/plain';
        input.onchange = e => addNewFiles(e.target.files);
        input.click();
    });

    // Convert to PDF
    convertBtn.addEventListener('click', async () => {
        if (txtFiles.length === 0) return showToast('No text files to convert', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const fontSize = parseInt(fontSizeSelect.value);

        try {
            for (let i = 0; i < txtFiles.length; i++) {
                progressFill.style.width = `${((i + 1) / txtFiles.length) * 100}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Converting ${txtFiles[i].name}...`;

                const text = await txtFiles[i].text();

                const tempDiv = document.createElement('div');
                tempDiv.style.width = '900px';
                tempDiv.style.padding = '40px';
                tempDiv.style.fontFamily = 'monospace';
                tempDiv.style.fontSize = fontSize + 'px';
                tempDiv.style.lineHeight = '1.7';
                tempDiv.style.whiteSpace = 'pre-wrap';
                tempDiv.style.position = 'absolute';
                tempDiv.style.left = '-99999px';
                tempDiv.textContent = text;
                document.body.appendChild(tempDiv);

                const canvas = await html2canvas(tempDiv, {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff'
                });

                document.body.removeChild(tempDiv);

                const imageDataUrl = canvas.toDataURL('image/jpeg', parseFloat(qualitySelect.value));

                let pageWidth = 210, pageHeight = 297;
                if (pageSizeSelect.value === 'FitImage') {
                    pageWidth = Math.min(280, canvas.width / 5);
                    pageHeight = Math.min(400, canvas.height / 5);
                }

                if (isFirstPage) {
                    pdf = new jsPDF({ unit: 'mm', format: [pageWidth, pageHeight], compress: true });
                    isFirstPage = false;
                } else {
                    pdf.addPage([pageWidth, pageHeight]);
                }

                const ratio = canvas.width / canvas.height;
                let w = pageWidth, h = pageHeight, x = 0, y = 0;

                if (ratio > pageWidth / pageHeight) {
                    h = pageWidth / ratio;
                    y = (pageHeight - h) / 2;
                } else {
                    w = pageHeight * ratio;
                    x = (pageWidth - w) / 2;
                }

                pdf.addImage(imageDataUrl, 'JPEG', x, y, w, h);
            }

            const fileName = `txt_to_pdf_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`;
            pdf.save(fileName);

            showToast('✅ Text files successfully converted to PDF!');
            progressArea.classList.add('hidden');
            convertAnotherBtn.classList.remove('hidden');

        } catch (error) {
            console.error(error);
            showToast('Conversion failed. Please try again.', true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    resetToUploadArea();