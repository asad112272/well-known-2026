
    let workbook = null;
    let currentSheet = null;
    let jpgData = null;
    let currentQuality = 85;

    const uploadAreaWrapper = document.getElementById('uploadAreaWrapper');
    const editorPanel = document.getElementById('editorPanel');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const sheetSelect = document.getElementById('sheetSelect');
    const rangeInput = document.getElementById('rangeInput');
    const tableContainer = document.getElementById('tableContainer');
    const convertBtn = document.getElementById('convertBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const resetBtn = document.getElementById('resetBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityValue = document.getElementById('qualityValue');

    qualitySlider.addEventListener('input', function() {
        currentQuality = parseInt(this.value);
        qualityValue.textContent = currentQuality + '%';
    });

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function showLoading(show, text = 'Processing...') {
        if (show) {
            loadingText.textContent = text;
            loadingOverlay.classList.add('show');
        } else {
            loadingOverlay.classList.remove('show');
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
    }

    function readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsBinaryString(file);
        });
    }

    async function handleFileUpload(file) {
        if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
            showError('Please upload a valid Excel or CSV file (.xlsx, .xls, .csv)');
            return;
        }

        showLoading(true, 'Loading Excel file...');
        
        try {
            const data = await readFile(file);
            workbook = XLSX.read(data, { type: 'binary', cellDates: true });
            
            sheetSelect.innerHTML = '';
            workbook.SheetNames.forEach((sheetName, index) => {
                const option = document.createElement('option');
                option.value = sheetName;
                option.textContent = `${sheetName} (Sheet ${index + 1})`;
                sheetSelect.appendChild(option);
            });
            sheetSelect.disabled = false;
            
            loadSheet(workbook.SheetNames[0]);
            convertBtn.disabled = false;
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast('Excel file loaded successfully');
        } catch (error) {
            showError('Error reading file: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    function loadSheet(sheetName) {
        try {
            currentSheet = workbook.Sheets[sheetName];
            rangeInput.disabled = false;
            updatePreview();
        } catch (error) {
            showError('Error loading sheet: ' + error.message);
        }
    }

    function updatePreview() {
        if (!currentSheet) return;

        try {
            let range = rangeInput.value.trim();
            let jsonData;
            
            if (range) {
                try {
                    const rangeObj = XLSX.utils.decode_range(range);
                    jsonData = XLSX.utils.sheet_to_json(currentSheet, {
                        range: rangeObj,
                        header: 1,
                        defval: ''
                    });
                } catch (rangeError) {
                    showError('Invalid range format. Use format like "A1:D10"');
                    return;
                }
            } else {
                jsonData = XLSX.utils.sheet_to_json(currentSheet, { header: 1, defval: '' });
            }

            if (!jsonData || jsonData.length === 0) {
                tableContainer.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">No data available in selected range</p>';
                return;
            }

            let table = '<table id="excelTable">';
            
            if (jsonData[0] && jsonData[0].length > 0) {
                table += '<thead><tr>';
                jsonData[0].forEach((cell) => {
                    table += `<th>${cell !== null && cell !== undefined ? String(cell) : ''}</th>`;
                });
                table += '</thead>';
            }

            table += '<tbody>';
            for (let i = 1; i < jsonData.length; i++) {
                table += '<tr>';
                jsonData[i].forEach(cell => {
                    table += `<td>${cell !== null && cell !== undefined ? String(cell) : ''}</td>`;
                });
                table += '</tr>';
            }
            table += '</tbody></table>';

            tableContainer.innerHTML = table;
        } catch (error) {
            showError('Error updating preview: ' + error.message);
        }
    }

    async function convertToJPG() {
        if (!currentSheet) {
            showError('No sheet loaded');
            return;
        }

        showLoading(true, 'Converting to JPG...');
        
        try {
            const tableElement = document.querySelector('#excelTable');
            if (!tableElement) {
                throw new Error('No table found to convert');
            }

            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.top = '-9999px';
            tempContainer.style.width = tableElement.offsetWidth + 'px';
            tempContainer.style.background = 'white';
            tempContainer.style.padding = '20px';
            tempContainer.style.borderRadius = '10px';
            
            const clonedTable = tableElement.cloneNode(true);
            clonedTable.style.borderCollapse = 'collapse';
            clonedTable.style.width = '100%';
            clonedTable.style.fontFamily = 'Arial, sans-serif';
            clonedTable.style.fontSize = '14px';
            
            const cells = clonedTable.getElementsByTagName('td');
            for (let cell of cells) {
                cell.style.border = '1px solid #ddd';
                cell.style.padding = '8px';
            }
            
            const headers = clonedTable.getElementsByTagName('th');
            for (let header of headers) {
                header.style.border = '1px solid #ddd';
                header.style.padding = '10px';
                header.style.background = '#dc2626';
                header.style.color = 'white';
                header.style.fontWeight = 'bold';
            }
            
            tempContainer.appendChild(clonedTable);
            document.body.appendChild(tempContainer);
            
            const canvas = await html2canvas(tempContainer, {
                scale: 2,
                backgroundColor: '#ffffff',
                logging: false,
                useCORS: true
            });
            
            document.body.removeChild(tempContainer);
            
            const quality = currentQuality / 100;
            jpgData = canvas.toDataURL('image/jpeg', quality);
            
            const base64Length = jpgData.length - 'data:image/jpeg;base64,'.length;
            const fileSizeKB = ((base64Length * 3) / 4 / 1024).toFixed(2);
            
            downloadBtn.disabled = false;
            showToast(`JPG created successfully! (${fileSizeKB} KB)`);
            
        } catch (error) {
            showError('Error converting to JPG: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    function downloadJPG() {
        if (!jpgData) {
            showError('No JPG data available. Please convert first.', true);
            return;
        }
        
        const link = document.createElement('a');
        link.href = jpgData;
        link.download = `excel-to-jpg-${Date.now()}-q${currentQuality}.jpg`;
        link.click();
        showToast('JPG downloaded successfully');
    }

    function resetTool() {
        workbook = null;
        currentSheet = null;
        jpgData = null;
        currentQuality = 85;
        qualitySlider.value = 85;
        qualityValue.textContent = '85%';
        
        sheetSelect.innerHTML = '<option value="">No sheet available</option>';
        sheetSelect.disabled = true;
        rangeInput.value = '';
        rangeInput.disabled = true;
        tableContainer.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">No file selected. Upload an Excel file to see preview.</p>';
        convertBtn.disabled = true;
        downloadBtn.disabled = true;
        fileInput.value = '';
        
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        showToast('Reset complete');
    }

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            await handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async e => {
        if (e.target.files.length) {
            await handleFileUpload(e.target.files[0]);
        }
        fileInput.value = '';
    });

    sheetSelect.addEventListener('change', (e) => {
        if (workbook && e.target.value) {
            loadSheet(e.target.value);
        }
    });

    rangeInput.addEventListener('input', () => {
        if (currentSheet) {
            updatePreview();
        }
    });

    convertBtn.addEventListener('click', convertToJPG);
    downloadBtn.addEventListener('click', downloadJPG);
    resetBtn.addEventListener('click', resetTool);

    showToast('Excel to JPG converter is ready');