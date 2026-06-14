 let htmlFiles = [];
    let htmlPreviews = [];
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

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        htmlFiles.forEach((file, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <img class="preview-img" src="${htmlPreviews[idx]}" alt="preview">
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
        URL.revokeObjectURL(htmlPreviews[idx]);
        htmlFiles.splice(idx, 1);
        htmlPreviews.splice(idx, 1);
        if (htmlFiles.length === 0) resetToUploadArea();
        else renderFileGrid();
    }

    function resetToUploadArea() {
        htmlPreviews.forEach(url => URL.revokeObjectURL(url));
        htmlFiles = [];
        htmlPreviews = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
    }

    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.type === 'text/html' || f.name.toLowerCase().endsWith('.html')
        );

        if (validFiles.length === 0) {
            showToast('Only .html files are supported', true);
            return;
        }

        progressArea.classList.remove('hidden');
        progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Reading HTML files...`;

        const newPreviews = [];
        for (let file of validFiles) {
            try {
                const text = await file.text();

                // Create temporary element for preview
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = text;
                tempDiv.style.width = '800px';
                tempDiv.style.position = 'absolute';
                tempDiv.style.left = '-9999px';
                document.body.appendChild(tempDiv);

                const canvas = await html2canvas(tempDiv, {
                    scale: 1.5,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff'
                });

                document.body.removeChild(tempDiv);

                newPreviews.push(canvas.toDataURL('image/png'));
            } catch (e) {
                console.error(e);
                newPreviews.push('https://via.placeholder.com/300x140/ede9fe/7c3aed?text=HTML+Preview');
            }
        }

        htmlFiles.push(...validFiles);
        htmlPreviews.push(...newPreviews);

        progressArea.classList.add('hidden');
        uploadAreaWrapper.classList.add('hidden');
        editorPanel.classList.remove('hidden');
        renderFileGrid();
        showToast(`Added ${validFiles.length} HTML file(s)`);
    }

    // Drag & Drop + Click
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
        input.accept = '.html,text/html';
        input.onchange = e => addNewFiles(e.target.files);
        input.click();
    });

    // Convert to PDF - Fixed version
    convertBtn.addEventListener('click', async () => {
        if (htmlFiles.length === 0) return showToast('No HTML files selected', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;

        try {
            for (let i = 0; i < htmlFiles.length; i++) {
                progressFill.style.width = `${((i + 1) / htmlFiles.length) * 100}%`;
                progressMsg.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Converting ${htmlFiles[i].name}...`;

                const htmlText = await htmlFiles[i].text();

                // Create temporary container
                const tempContainer = document.createElement('div');
                tempContainer.innerHTML = htmlText;
                tempContainer.style.position = 'absolute';
                tempContainer.style.left = '-99999px';
                tempContainer.style.top = '0';
                tempContainer.style.width = '900px';   // Reasonable width for rendering
                document.body.appendChild(tempContainer);

                // Wait a bit for styles to apply
                await new Promise(r => setTimeout(r, 100));

                const canvas = await html2canvas(tempContainer, {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff',
                    scrollX: 0,
                    scrollY: 0,
                    width: tempContainer.scrollWidth,
                    height: tempContainer.scrollHeight
                });

                document.body.removeChild(tempContainer);

                const imageDataUrl = canvas.toDataURL('image/jpeg', parseFloat(qualitySelect.value));

                let pageWidth = 210, pageHeight = 297;
                if (pageSizeSelect.value === 'FitImage') {
                    pageWidth = Math.min(280, canvas.width / 5);
                    pageHeight = Math.min(400, canvas.height / 5);
                }
                if (currentOrientation === 'landscape') [pageWidth, pageHeight] = [pageHeight, pageWidth];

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

            const fileName = `html_to_pdf_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`;
            pdf.save(fileName);

            showToast('✅ HTML files successfully converted to PDF!');
            progressArea.classList.add('hidden');
            convertAnotherBtn.classList.remove('hidden');

        } catch (error) {
            console.error("Conversion error:", error);
            showToast('Conversion failed. The HTML may be too complex or contain unsupported elements.', true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);
    resetToUploadArea();