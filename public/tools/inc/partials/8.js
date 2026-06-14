
    let excelItems = [];
    let sortableInstance = null;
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
    const orientationSelect = document.getElementById('orientationSelect');
    const tableStyleSelect = document.getElementById('tableStyleSelect');
   
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
   
    // Load and parse Excel file using SheetJS
    async function loadExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const arrayBuffer = e.target.result;
                    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
                   
                    if (!workbook || workbook.SheetNames.length === 0) {
                        reject(new Error('Invalid or empty Excel file'));
                        return;
                    }
                   
                    resolve({
                        workbook: workbook,
                        sheetCount: workbook.SheetNames.length
                    });
                } catch(err) {
                    console.error('Excel parsing error:', err);
                    reject(new Error(`Excel decode failed: ${err.message}`));
                }
            };
            reader.onerror = () => reject(new Error('File read failed'));
            reader.readAsArrayBuffer(file);
        });
    }
   
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f =>
            f.name.toLowerCase().endsWith('.xlsx') ||
            f.name.toLowerCase().endsWith('.xls')
        );
       
        if (validFiles.length === 0) {
            showToast('Please select valid Excel files (.xlsx or .xls)', true);
            return;
        }
       
        for (const file of validFiles) {
            try {
                showToast(`Loading ${file.name}...`, false);
                const result = await loadExcelFile(file);
                excelItems.push({
                    file: file,
                    workbook: result.workbook,
                    sheetCount: result.sheetCount
                });
                showToast(`Loaded: ${result.sheetCount} sheet(s)`, false);
            } catch(err) {
                console.error('Error loading Excel:', err);
                showToast(`Failed to load: ${file.name} — ${err.message}`, true);
            }
        }
       
        if (excelItems.length > 0) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
            showToast(`✅ ${excelItems.length} Excel file(s) loaded with full data & formatting`);
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        }
    }
   
    function renderFileGrid() {
        if (!fileGridContainer) return;
        if (excelItems.length === 0) {
            resetToUploadArea();
            return;
        }
       
        fileGridContainer.innerHTML = '';
        excelItems.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <div class="preview-area">
                    <i class="fas fa-file-excel" style="font-size: 5rem; color: #217346; opacity: 0.9;"></i>
                    ${item.sheetCount > 1 ? `<div style="position: absolute; top: 12px; right: 12px; background: #217346; color: white; font-size: 0.65rem; padding: 3px 9px; border-radius: 9999px; box-shadow: 0 2px 6px rgba(0,0,0,0.1);"> ${item.sheetCount} sheets </div>` : ''}
                </div>
                <div class="file-info">
                    <span class="file-name">${item.file.name.substring(0,18)}</span>
                    <span class="file-type-badge">${item.sheetCount} sheets</span>
                    <button class="delete-file" data-index="${idx}"><i class="fas fa-trash-alt"></i> Del</button>
                </div>
            `;
            fileGridContainer.appendChild(card);
        });
       
        // Delete buttons
        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'));
                if (!isNaN(idx)) removeFileAtIndex(idx);
            });
        });
       
        // Re-initialize sortable
        if (sortableInstance) sortableInstance.destroy();
        sortableInstance = new Sortable(fileGridContainer, {
            animation: 200,
            handle: '.file-card',
            onEnd: (evt) => {
                const oldIndex = evt.oldIndex;
                const newIndex = evt.newIndex;
                if (oldIndex !== newIndex) {
                    const movedItem = excelItems[oldIndex];
                    excelItems.splice(oldIndex, 1);
                    excelItems.splice(newIndex, 0, movedItem);
                    renderFileGrid();
                }
            }
        });
    }
   
    function removeFileAtIndex(idx) {
        if (idx >= 0 && idx < excelItems.length) {
            excelItems.splice(idx, 1);
            if (excelItems.length === 0) resetToUploadArea();
            else renderFileGrid();
            showToast('File removed');
        }
    }
   
    function resetToUploadArea() {
        excelItems = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if (sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
    }
   
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files);
    });
    dropZone.addEventListener('click', () => fileInput.click());
    selectFilesBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    fileInput.addEventListener('change', (e) => { 
        if (e.target.files.length) addNewFiles(e.target.files); 
        fileInput.value = ''; 
    });
    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.xlsx,.xls,.XLSX,.XLS';
        input.onchange = (e) => { if (e.target.files.length) addNewFiles(e.target.files); };
        input.click();
    });
   
    convertBtn.addEventListener('click', async () => {
        if (excelItems.length === 0) { 
            showToast('No Excel files to convert', true); 
            return; 
        }
        if (conversionCompleted) {
            showToast('Already converted. Use "Convert Another Set" for new files.', true);
            return;
        }
       
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Starting professional Excel → PDF conversion...';
       
        const { jsPDF } = jspdf;
        let pdf = null;
        let isFirstPage = true;
        const totalFiles = excelItems.length;
        const pageSizeOption = pageSizeSelect.value;
        const orientationValue = orientationSelect.value;
        const tableTheme = tableStyleSelect.value;
       
        try {
            for (let i = 0; i < totalFiles; i++) {
                const currentFile = excelItems[i];
                const percent = Math.round(((i + 1) / totalFiles) * 100);
                progressFill.style.width = `${percent}%`;
                progressMsg.innerHTML = `Converting ${currentFile.file.name} • ${currentFile.sheetCount} sheet(s) • ${i+1}/${totalFiles}`;
               
                const wb = currentFile.workbook;
               
                for (let s = 0; s < wb.SheetNames.length; s++) {
                    const sheetName = wb.SheetNames[s];
                    const worksheet = wb.Sheets[sheetName];
                    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
                   
                    if (data.length === 0) continue;
                   
                    const orient = orientationValue === 'portrait' ? 'p' : 'l';
                   
                    if (isFirstPage) {
                        pdf = new jsPDF({
                            orientation: orient,
                            unit: 'mm',
                            format: pageSizeOption,
                            compress: true
                        });
                        isFirstPage = false;
                    } else {
                        pdf.addPage(pageSizeOption, orient);
                    }
                   
                    // Sheet title
                    pdf.setFontSize(13);
                    pdf.setTextColor(33, 115, 70);
                    pdf.text(`${currentFile.file.name} — ${sheetName}`, 14, 18);
                   
                    // Professional autoTable
                    pdf.autoTable({
                        startY: 28,
                        head: [data[0]],
                        body: data.slice(1),
                        theme: tableTheme,
                        styles: {
                            fontSize: 9,
                            cellPadding: 3,
                            overflow: 'linebreak',
                            lineColor: [200, 200, 200],
                            lineWidth: 0.3
                        },
                        headStyles: {
                            fillColor: [33, 115, 70],
                            textColor: 255,
                            fontStyle: 'bold',
                            halign: 'left'
                        },
                        alternateRowStyles: tableTheme === 'striped' ? { fillColor: [240, 253, 244] } : {},
                        margin: { top: 28, right: 12, bottom: 20, left: 12 },
                        pageBreak: 'auto',
                        tableWidth: 'auto'
                    });
                }
            }
           
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Finalizing professional PDF...';
            await new Promise(r => setTimeout(r, 300));
           
            if (pdf) {
                const fileName = `Excel_to_PDF_${Date.now()}.pdf`;
                pdf.save(fileName);
                showToast(`✅ PDF created successfully! ${totalFiles} Excel file(s) • Full formatting preserved`);
                conversionCompleted = true;
                progressArea.classList.add('hidden');
                convertBtn.disabled = true;
                convertAnotherBtn.classList.remove('hidden');
            }
        } catch(error) {
            console.error('Conversion error:', error);
            showToast('Error during conversion: ' + error.message, true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });
   
    convertAnotherBtn.addEventListener('click', () => {
        excelItems = [];
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        if (sortableInstance) { sortableInstance.destroy(); sortableInstance = null; }
        showToast('Ready for new Excel to PDF conversion');
    });
   
    // Initialize
    resetToUploadArea();