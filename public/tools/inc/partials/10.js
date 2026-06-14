      const fileInput = document.getElementById('fileInput');
        const dropArea = document.getElementById('dropArea');
        const fileCard = document.getElementById('fileCard');
        const fileName = document.getElementById('fileName');
        const fileMeta = document.getElementById('fileMeta');
        const removeBtn = document.getElementById('removeBtn');
        const convertBtn = document.getElementById('convertBtn');
        const progressArea = document.getElementById('progressArea');
        const resultArea = document.getElementById('resultArea');
        const errorArea = document.getElementById('errorArea');
        const chooseBtn = document.getElementById('chooseBtn');

        let selectedFile = null;
        let pdfBlobUrl = '';
        let pdfFileName = 'converted.pdf';

        // File selection
        fileInput.addEventListener('change', () => setFile(fileInput.files[0]));
        chooseBtn.addEventListener('click', () => fileInput.click());

        function setFile(file) {
            if (!file) return;
            if (!file.name.match(/\.(docx|doc)$/i)) {
                showToast('⚠️ Please select an Excel file (.docx or .xls)');
                return;
            }
            selectedFile = file;
            fileName.textContent = file.name;
            fileMeta.textContent = formatBytes(file.size) + ' · ' + file.name.split('.').pop().toUpperCase();
            fileCard.classList.add('show');
            dropArea.classList.add('has-file');
            convertBtn.disabled = false;
            hideResults();
        }

        removeBtn.addEventListener('click', e => {
            e.stopPropagation();
            clearFile();
        });

        function clearFile() {
            selectedFile = null;
            fileInput.value = '';
            fileCard.classList.remove('show');
            dropArea.classList.remove('has-file');
            convertBtn.disabled = true;
            hideResults();
            if (pdfBlobUrl) {
                URL.revokeObjectURL(pdfBlobUrl);
                pdfBlobUrl = '';
            }
        }

        // Drag & drop
        dropArea.addEventListener('dragover', e => {
            e.preventDefault();
            dropArea.classList.add('dragover');
        });
        dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
        dropArea.addEventListener('drop', e => {
            e.preventDefault();
            dropArea.classList.remove('dragover');
            if (e.dataTransfer.files.length) setFile(e.dataTransfer.files[0]);
        });

        // Convert
        convertBtn.addEventListener('click', convertFile);

        function convertFile() {
            if (!selectedFile) return;

            hideResults();
            errorArea.classList.remove('show');
            progressArea.classList.add('show');
            convertBtn.disabled = true;
            convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting…';

            setProgress(10, 1);

            const formData = new FormData();
            formData.append('file', selectedFile);

            setTimeout(() => setProgress(40, 2), 600);

            fetch('', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.blob();
            })
            .then(blob => {
                setProgress(90, 3);
                
                setTimeout(() => {
                    if (blob.type === 'application/pdf') {
                        pdfBlobUrl = URL.createObjectURL(blob);
                        pdfFileName = selectedFile.name.replace(/\.(docx|doc)$/i, '.pdf');

                        setProgress(100, 3, true);

                        setTimeout(() => {
                            progressArea.classList.remove('show');

                            // Show result on same page
                            document.getElementById('resOrigName').textContent = selectedFile.name;
                            document.getElementById('resOrigSize').textContent = formatBytes(selectedFile.size);
                            document.getElementById('resPdfSize').textContent = formatBytes(blob.size);
                            document.getElementById('resultSub').textContent = pdfFileName;
                            resultArea.classList.add('show');

                            // Auto-download immediately
                            triggerDownload();
                            showToast('✅ PDF downloaded successfully!');

                            convertBtn.disabled = false;
                            convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
                        }, 500);
                    } else {
                        // Try to read error message from blob
                        blob.text().then(text => {
                            if (text.startsWith('ERROR::')) {
                                showError(text.replace('ERROR::', ''));
                            } else {
                                showError('Conversion failed. Please try again.');
                            }
                        }).catch(() => {
                            showError('Conversion failed. Please try again.');
                        });
                        
                        convertBtn.disabled = false;
                        convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
                    }
                }, 400);
            })
            .catch(err => {
                showError('Network error. Please check your connection and try again.');
                console.error(err);
                convertBtn.disabled = false;
                convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
            });
        }

        // Download
        document.getElementById('dlBtn').addEventListener('click', triggerDownload);

        function triggerDownload() {
            if (!pdfBlobUrl) return;
            const a = document.createElement('a');
            a.href = pdfBlobUrl;
            a.download = pdfFileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }

        // Convert another
        document.getElementById('anotherBtn').addEventListener('click', () => {
            clearFile();
            resultArea.classList.remove('show');
            showToast('Ready for a new file!');
        });

        // Progress UI
        function setProgress(pct, activeStep, done = false) {
            const circ = 175.93;
            const progressArc = document.getElementById('progressArc');
            if (progressArc) {
                progressArc.style.strokeDashoffset = circ - (pct / 100) * circ;
            }
            document.getElementById('progressPct').textContent = pct + '%';

            [1, 2, 3].forEach(n => {
                const el = document.getElementById('step' + n);
                if (el) {
                    el.classList.remove('active', 'done');
                    if (n < activeStep || (n === activeStep && done)) el.classList.add('done');
                    else if (n === activeStep) el.classList.add('active');
                }
            });
        }

        // Error UI
        function showError(msg) {
            progressArea.classList.remove('show');
            document.getElementById('errorText').textContent = msg;
            errorArea.classList.add('show');
            convertBtn.disabled = false;
            convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
        }

        function hideResults() {
            resultArea.classList.remove('show');
            progressArea.classList.remove('show');
            errorArea.classList.remove('show');
        }

        // Helpers
        function formatBytes(b) {
            if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
            return (b / 1048576).toFixed(2) + ' MB';
        }

        function showToast(msg) {
            document.querySelectorAll('.toast').forEach(t => t.remove());
            const t = document.createElement('div');
            t.className = 'toast';
            t.innerHTML = '<i class="fas fa-info-circle"></i> ' + msg;
            document.body.appendChild(t);
            setTimeout(() => t.remove(), 4000);
        }