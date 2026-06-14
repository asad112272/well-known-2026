
    let odsItems = [];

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

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4500);
    }

    async function loadODSFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => {
                try {
                    const wb = XLSX.read(e.target.result, {type:'array'});
                    resolve({workbook: wb});
                } catch(err) { reject(err); }
            };
            reader.readAsArrayBuffer(file);
        });
    }

    async function addNewFiles(files) {
        const valid = Array.from(files).filter(f => f.name.toLowerCase().endsWith('.ods'));
        if (!valid.length) return showToast('Please select .ods files only', true);

        for (const file of valid) {
            try {
                showToast(`Loading ${file.name}...`);
                const data = await loadODSFile(file);
                odsItems.push({file, workbook: data.workbook});
            } catch(err) {
                showToast(`Failed to load ${file.name}`, true);
            }
        }
        if (odsItems.length) {
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            renderFileGrid();
        }
    }

    function renderFileGrid() {
        fileGridContainer.innerHTML = '';
        odsItems.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'file-card';
            card.innerHTML = `
                <div class="preview-area"><i class="fas fa-file-excel" style="font-size:4.5rem;color:#7c3aed;"></i></div>
                <div style="padding:0.7rem;display:flex;justify-content:space-between;align-items:center;">
                    <span style="max-width:130px;overflow:hidden;text-overflow:ellipsis;">${item.file.name}</span>
                    <button class="delete-file" data-index="${idx}">Del</button>
                </div>`;
            fileGridContainer.appendChild(card);
        });
        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.onclick = () => {
                odsItems.splice(parseInt(btn.dataset.index),1);
                if (odsItems.length===0) resetToUploadArea();
                else renderFileGrid();
            };
        });
    }

    function resetToUploadArea() {
        odsItems = [];
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
    }

    // ==================== FIXED PROFESSIONAL RECEIPT GENERATION ====================
    convertBtn.addEventListener('click', async () => {
        if (!odsItems.length) return showToast('No ODS files', true);

        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';

        const { jsPDF } = jspdf;

        try {
            for (let i = 0; i < odsItems.length; i++) {
                const percent = Math.round(((i+1)/odsItems.length)*100);
                progressFill.style.width = percent + '%';
                progressMsg.textContent = `Creating receipt for ${odsItems[i].file.name}...`;

                const wb = odsItems[i].workbook;
                const ws = wb.Sheets[wb.SheetNames[0]];
                const json = XLSX.utils.sheet_to_json(ws, {header:1, defval:''});

                const pdf = new jsPDF({
                    orientation: 'portrait',
                    unit: 'mm',
                    format: 'a4'
                });

                let y = 18;

                // Header
                pdf.setFontSize(13);
                pdf.setTextColor(124,58,237);
                pdf.text("Excise and Taxation Department", 20, y); y += 7;
                pdf.text("Motor Registration Wing", 20, y); y += 7;
                pdf.text("Government Of Sindh", 20, y); y += 12;

                pdf.setFontSize(10);
                pdf.setTextColor(0);
                pdf.text("Branch: ADC Branch    District: Online Tax Payment", 20, y); y += 6;
                pdf.text("Address: Online Tax Payment", 20, y); y += 10;

                pdf.setFontSize(12);
                pdf.text("Tax Payment 4W", 20, y); y += 12;

                // Data fields using autoTable for perfect alignment (no cutting)
                const tableData = [
                    ["Challan No", json[1]?.[0] || "957276", "Challan Date", json[1]?.[1] || "12-06-2025"],
                    ["Tax From", json[1]?.[2] || "June-2025", "Tax To", json[1]?.[3] || "June-2026"],
                    ["Registration No", json[1]?.[4] || "BCK-534", "Reg Date", json[1]?.[5] || "06-11-2014"],
                    ["Make", json[1]?.[6] || "HONDA", "Model", json[1]?.[7] || "CITY-2014"],
                    ["Engine/Motor No", json[1]?.[8] || "L13Z1-7420550", "Book No", json[1]?.[9] || "PR0945678"],
                    ["Chassis No", json[1]?.[10] || "NFBGM154XER156998", "H/Engine Power", json[1]?.[11] || "1300"],
                    ["Color", json[1]?.[12] || "STEEL GRAY", "Owner Name", json[1]?.[13] || "ABDUL HANAN FIAZ"],
                    ["Father/Husband", json[1]?.[14] || "MUHAMMAD FIAZ", "Owner Address", json[1]?.[15] || "CHAK 138/10R JAHANIA KHANEWAL"]
                ];

                pdf.autoTable({
                    startY: y,
                    head: [],
                    body: tableData,
                    theme: 'plain',
                    styles: { fontSize: 9, cellPadding: 2, lineWidth: 0 },
                    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 45 }, 2: { fontStyle: 'bold', cellWidth: 45 } },
                    margin: { left: 20, right: 20 }
                });

                y = pdf.lastAutoTable.finalY + 12;

                // Amount Table
                pdf.setFontSize(11);
                pdf.text("==========================================================================", 20, y); y += 8;
                pdf.text("| Head                                      | Amount          |", 20, y); y += 8;
                pdf.text("==========================================================================", 20, y); y += 8;

                pdf.setFontSize(10);
                pdf.text("Motor Vehicle Tax", 25, y); 
                pdf.text("1,500.00", 140, y); y += 8;

                pdf.text("TOTAL", 25, y);
                pdf.text("1,500.00", 140, y); y += 8;

                pdf.text("==========================================================================", 20, y); y += 12;

                // Footer
                pdf.setFontSize(9);
                pdf.text("Terminal          BLINQ          User          Online tax", 20, y); y += 7;
                pdf.text("Time              18:52:52       Online        1,500.00", 20, y); y += 7;
                pdf.text("Bank              BLINQ          Branch        null", 20, y); y += 12;

                pdf.setFontSize(8);
                const footerText = `This receipt is for submission of documents. Registration/re-registration shall be confirmed after issuance of security featured smart card by Registering Authority.\n\nMotor Vehicle Tax Can also be paid online through internet banking / ATM / Mobile Wallet Applications.\n\nFor detail visit www.excise.gos.pk or Call (021-111-ESINDH)\nFederal Taxes are not included in this receipt`;
                pdf.text(footerText, 20, y, { maxWidth: 170, lineHeightFactor: 1.3 });

                // Save
                pdf.save(`Tax_Receipt_${Date.now()}.pdf`);
            }

            progressFill.style.width = '100%';
            progressMsg.textContent = 'Receipt PDF saved successfully';
            showToast('✅ Perfect receipt PDF created – text fits correctly');

            progressArea.classList.add('hidden');
            convertAnotherBtn.classList.remove('hidden');

        } catch (err) {
            console.error(err);
            showToast('Conversion error – please try again', true);
            progressArea.classList.add('hidden');
            convertBtn.disabled = false;
        }
    });

    // Drag & Drop + Click handlers
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files);
    });

    selectFilesBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files.length) addNewFiles(e.target.files); });

    addMoreBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file'; input.multiple = true; input.accept = '.ods';
        input.onchange = e => { if (e.target.files.length) addNewFiles(e.target.files); };
        input.click();
    });

    convertAnotherBtn.addEventListener('click', resetToUploadArea);

    resetToUploadArea();
    showToast('ODS to PDF ready – now with perfect receipt layout (no text cutting)');