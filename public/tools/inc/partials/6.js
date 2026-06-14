
    let csvData = null;
    let currentFile = null;
    let conversionCompleted = false;
    
    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const convertBtn = document.getElementById('convertBtn');
    const progressArea = document.getElementById('progressArea');
    const progressFill = document.getElementById('progressFill');
    const progressMsg = document.getElementById('progressMsg');
    const convertAnotherBtn = document.getElementById('convertAnotherBtn');
    const dataPreview = document.getElementById('dataPreview');
    const fileInfo = document.getElementById('fileInfo');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const themeSelect = document.getElementById('themeSelect');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const headerSelect = document.getElementById('headerSelect');
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
    
    function parseCSV(file) {
        return new Promise((resolve, reject) => {
            Papa.parse(file, {
                header: false,
                skipEmptyLines: true,
                complete: function(results) {
                    if (results.data && results.data.length > 0) {
                        // Filter out empty rows
                        const validData = results.data.filter(row => 
                            row.some(cell => cell !== null && cell !== undefined && cell !== '')
                        );
                        if (validData.length > 0) {
                            resolve(validData);
                        } else {
                            reject(new Error('No valid data found in CSV'));
                        }
                    } else {
                        reject(new Error('No data found in CSV'));
                    }
                },
                error: function(error) {
                    reject(error);
                }
            });
        });
    }
    
    function renderDataPreview(data, fileName) {
        if (!data || data.length === 0) return;
        
        const rowCount = data.length;
        const colCount = data[0].length;
        
        fileInfo.innerHTML = `
            <span class="file-name-badge"><i class="fas fa-file-csv"></i> ${fileName}</span>
            <span class="stats-item"><i class="fas fa-rows"></i> ${rowCount} rows</span>
            <span class="stats-item"><i class="fas fa-columns"></i> ${colCount} columns</span>
            <button class="remove-file" id="removeFileBtn"><i class="fas fa-trash-alt"></i> Remove</button>
        `;
        
        document.getElementById('removeFileBtn')?.addEventListener('click', () => {
            resetToUploadArea();
        });
        
        const table = document.createElement('table');
        table.className = 'data-table';
        
        const maxPreviewRows = Math.min(data.length, 100);
        
        for (let i = 0; i < maxPreviewRows; i++) {
            const tr = document.createElement('tr');
            const row = data[i];
            for (let j = 0; j < row.length; j++) {
                const cell = row[j] !== undefined && row[j] !== null ? String(row[j]) : '';
                const cellElem = i === 0 && headerSelect.value === 'true' ? document.createElement('th') : document.createElement('td');
                cellElem.textContent = cell.length > 50 ? cell.substring(0, 50) + '...' : cell;
                cellElem.title = cell;
                tr.appendChild(cellElem);
            }
            table.appendChild(tr);
        }
        
        dataPreview.innerHTML = '';
        dataPreview.appendChild(table);
        
        if (data.length > 100) {
            const note = document.createElement('div');
            note.style.padding = '10px';
            note.style.textAlign = 'center';
            note.style.color = '#6c757d';
            note.style.fontSize = '0.8rem';
            note.innerHTML = `<i class="fas fa-info-circle"></i> Showing first 100 of ${data.length} rows`;
            dataPreview.appendChild(note);
        }
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.name.toLowerCase().endsWith('.csv')
        );
        
        if (validFiles.length === 0) {
            showToast('Please select a valid CSV file (.csv)', true);
            return;
        }
        
        const file = validFiles[0];
        
        try {
            showToast(`Loading ${file.name}...`, false);
            const data = await parseCSV(file);
            csvData = data;
            currentFile = file;
            
            renderDataPreview(data, file.name);
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast(`✅ Loaded ${data.length} rows, ${data[0]?.length || 0} columns`);
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        } catch(err) {
            console.error('Error loading CSV:', err);
            showToast(`Failed to load: ${file.name} - ${err.message}`, true);
        }
    }
    
    function resetToUploadArea() {
        csvData = null;
        currentFile = null;
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        dataPreview.innerHTML = '';
        fileInfo.innerHTML = '';
        progressFill.style.width = '0%';
    }
    
    function getPageOrientation(pageSize) {
        return pageSize.includes('-L') ? 'landscape' : 'portrait';
    }
    
    function getPageFormat(pageSize) {
        const formats = {
            'A4': 'a4',
            'A4-L': 'a4',
            'Letter': 'letter',
            'Letter-L': 'letter'
        };
        return formats[pageSize] || 'a4';
    }
    
    function getThemeStyle(theme) {
        switch(theme) {
            case 'striped':
                return { 
                    headFillColor: [2, 132, 199],
                    headTextColor: [255, 255, 255]
                };
            case 'grid':
                return { 
                    headFillColor: [226, 232, 240],
                    headTextColor: [15, 23, 42]
                };
            default:
                return { 
                    headFillColor: [241, 245, 249],
                    headTextColor: [15, 23, 42]
                };
        }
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
    fileInput.addEventListener('change', (e) => { if (e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });
    
    convertBtn.addEventListener('click', async () => {
        if (!csvData || csvData.length === 0) { 
            showToast('No CSV data to convert', true); 
            return; 
        }
        if (conversionCompleted) {
            showToast('Already converted. Use "Convert Another" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Converting CSV to PDF...';
        
        const { jsPDF } = jspdf;
        
        try {
            const pageSize = pageSizeSelect.value;
            const orientation = getPageOrientation(pageSize);
            const format = getPageFormat(pageSize);
            const theme = themeSelect.value;
            const fontSize = parseInt(fontSizeSelect.value);
            const includeHeader = headerSelect.value === 'true';
            
            const themeStyle = getThemeStyle(theme);
            
            let headers = [];
            let dataRows = [];
            
            if (includeHeader && csvData.length > 0) {
                headers = csvData[0].map(cell => (cell !== null && cell !== undefined) ? String(cell) : '');
                dataRows = csvData.slice(1);
            } else {
                const colCount = csvData[0]?.length || 1;
                headers = Array.from({ length: colCount }, (_, i) => `Column ${i + 1}`);
                dataRows = csvData;
            }
            
            dataRows = dataRows.filter(row => row.some(cell => cell !== null && cell !== undefined && String(cell).trim() !== ''));
            
            if (dataRows.length === 0) {
                showToast('No data rows to convert', true);
                convertBtn.disabled = false;
                progressArea.classList.add('hidden');
                return;
            }
            
            const doc = new jsPDF({ orientation: orientation, unit: 'mm', format: format });
            
            // Title
            const title = currentFile ? currentFile.name.replace(/\.csv$/i, '') : 'CSV Data';
            doc.setFontSize(16);
            doc.setTextColor(2, 132, 199);
            doc.text(title, 14, 15);
            
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 23);
            
            doc.autoTable({
                head: [headers],
                body: dataRows,
                startY: 32,
                theme: theme === 'striped' ? 'striped' : (theme === 'grid' ? 'grid' : 'plain'),
                styles: {
                    fontSize: fontSize,
                    cellPadding: 3,
                    overflow: 'linebreak',
                    lineColor: [200, 200, 200],
                    lineWidth: 0.1
                },
                headStyles: {
                    fillColor: themeStyle.headFillColor,
                    textColor: themeStyle.headTextColor,
                    fontStyle: 'bold',
                    halign: 'center'
                },
                margin: { left: 14, right: 14 },
                pageBreak: 'auto'
            });
            
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.getWidth() - 20, doc.internal.pageSize.getHeight() - 10);
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Creating PDF...';
            await new Promise(r => setTimeout(r, 100));
            
            const fileName = `${title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.pdf`;
            doc.save(fileName);
            
            showToast(`✅ PDF created! ${dataRows.length} rows converted.`);
            conversionCompleted = true;
            progressArea.classList.add('hidden');
            convertBtn.disabled = true;
            convertAnotherBtn.classList.remove('hidden');
            
        } catch(error) {
            console.error('Error:', error);
            showToast('Error: ' + error.message, true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });
    
    convertAnotherBtn.addEventListener('click', () => {
        resetToUploadArea();
        showToast('Ready for new conversion');
    });
    
    resetToUploadArea();
    showToast('CSV to PDF converter is ready');