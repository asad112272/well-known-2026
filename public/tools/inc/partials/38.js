
    // Set PDF.js worker path
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    document.addEventListener('DOMContentLoaded', function() {
        // DOM elements
        const uploadArea = document.getElementById('uploadArea');
        const uploadBtn = document.getElementById('uploadBtn');
        const fileInput = document.getElementById('pdf-upload');
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const conversionSection = document.getElementById('conversionSection');
        const convertBtn = document.getElementById('convertBtn');
        const progressContainer = document.getElementById('progressContainer');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        const successMessage = document.getElementById('successMessage');
        const errorMessage = document.getElementById('errorMessage');
        const actionButtons = document.getElementById('actionButtons');
        const resetBtn = document.getElementById('resetBtn');

        let currentFile = null;

        // Initialize event listeners
        initEventListeners();

        function initEventListeners() {
            // Upload button click
            uploadBtn.addEventListener('click', () => fileInput.click());
            
            // File input change
            fileInput.addEventListener('change', handleFileSelect);

            // Drag and drop events
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('active');
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('active');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('active');
                
                if (e.dataTransfer.files.length) {
                    const file = e.dataTransfer.files[0];
                    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
                        fileInput.files = e.dataTransfer.files;
                        handleFileSelect({ target: fileInput });
                    } else {
                        showToast('Please select a valid PDF file', true);
                    }
                }
            });

            // Convert button
            convertBtn.addEventListener('click', convertPdfToExcel);
            
            // Reset button
            resetBtn.addEventListener('click', resetApp);
        }

        function handleFileSelect(event) {
            const file = event.target.files[0];
            
            if (!file) return;
            
            if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
                showToast('Please select a valid PDF file.', true);
                return;
            }
            
            currentFile = file;
            
            // Hide upload area and show file info
            uploadArea.style.display = 'none';
            fileInfo.style.display = 'block';
            conversionSection.style.display = 'block';
            
            // Set file name
            fileName.textContent = file.name;
            
            // Hide any previous messages
            successMessage.style.display = 'none';
            errorMessage.style.display = 'none';
            actionButtons.style.display = 'none';
            progressContainer.style.display = 'none';
            
            showToast(`PDF loaded: ${file.name}`);
        }

        async function convertPdfToExcel() {
            const file = fileInput.files[0];
            if (!file) {
                showToast('Please select a PDF file first.', true);
                return;
            }

            try {
                convertBtn.disabled = true;
                convertBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processing...';
                progressContainer.style.display = 'block';
                progressBar.style.width = '0%';
                progressText.textContent = '0%';
                successMessage.style.display = 'none';
                errorMessage.style.display = 'none';
                actionButtons.style.display = 'none';
                
                const reader = new FileReader();
                
                reader.onload = async function() {
                    try {
                        const typedArray = new Uint8Array(reader.result);
                        const pdf = await pdfjsLib.getDocument(typedArray).promise;
                        
                        const workbook = XLSX.utils.book_new();
                        const totalPages = pdf.numPages;
                        
                        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                            const page = await pdf.getPage(pageNum);
                            const textContent = await page.getTextContent();
                            const pageText = textContent.items.map(item => item.str);
                            
                            // Filter out empty strings and clean up
                            const cleanText = pageText.filter(text => text && text.trim().length > 0);
                            
                            // Create worksheet with text data - each line as a row
                            const worksheetData = cleanText.map(text => ({ 
                                [`Page ${pageNum} Content`]: text 
                            }));
                            
                            const worksheet = XLSX.utils.json_to_sheet(worksheetData);
                            
                            // Set column width
                            worksheet['!cols'] = [{ wch: 60 }];
                            
                            // Add worksheet to workbook
                            const sheetName = `Page_${pageNum}`;
                            XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
                            
                            // Update progress
                            const progress = Math.round((pageNum / totalPages) * 100);
                            progressBar.style.width = `${progress}%`;
                            progressText.textContent = `${progress}%`;
                        }
                        
                        // Generate Excel file
                        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
                        saveAsExcel(excelBuffer, `${file.name.replace('.pdf', '')}_converted.xlsx`);
                        
                        // Show success message
                        progressBar.style.width = '100%';
                        progressText.textContent = 'Conversion complete!';
                        successMessage.style.display = 'block';
                        actionButtons.style.display = 'flex';
                        convertBtn.disabled = false;
                        convertBtn.innerHTML = '<i class="fas fa-file-excel"></i> Convert to Excel';
                        
                        showToast(`✅ Successfully converted ${totalPages} page(s) to Excel`);
                        
                    } catch (error) {
                        console.error('PDF processing error:', error);
                        showToast(`Conversion failed: ${error.message}`, true);
                        errorMessage.textContent = `Conversion failed: ${error.message}`;
                        errorMessage.style.display = 'block';
                        progressContainer.style.display = 'none';
                        convertBtn.disabled = false;
                        convertBtn.innerHTML = '<i class="fas fa-file-excel"></i> Convert to Excel';
                    }
                };
                
                reader.onerror = function() {
                    showToast('Error reading PDF file', true);
                    errorMessage.textContent = 'Error reading PDF file';
                    errorMessage.style.display = 'block';
                    progressContainer.style.display = 'none';
                    convertBtn.disabled = false;
                    convertBtn.innerHTML = '<i class="fas fa-file-excel"></i> Convert to Excel';
                };
                
                reader.readAsArrayBuffer(file);
                
            } catch (error) {
                console.error('Conversion error:', error);
                showToast(`Conversion failed: ${error.message}`, true);
                errorMessage.textContent = `Conversion failed: ${error.message}`;
                errorMessage.style.display = 'block';
                progressContainer.style.display = 'none';
                convertBtn.disabled = false;
                convertBtn.innerHTML = '<i class="fas fa-file-excel"></i> Convert to Excel';
            }
        }

        function saveAsExcel(buffer, filename) {
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const a = document.createElement('a');
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 100);
        }

        function resetApp() {
            // Reset file input
            fileInput.value = '';
            currentFile = null;
            
            // Show upload area and hide other sections
            uploadArea.style.display = 'block';
            fileInfo.style.display = 'none';
            conversionSection.style.display = 'none';
            progressContainer.style.display = 'none';
            errorMessage.style.display = 'none';
            successMessage.style.display = 'none';
            actionButtons.style.display = 'none';
            
            // Clear file name
            fileName.textContent = '';
            
            // Reset convert button
            convertBtn.disabled = false;
            convertBtn.innerHTML = '<i class="fas fa-file-excel"></i> Convert to Excel';
            
            showToast('Ready for new PDF file');
        }
        
        showToast('PDF to Excel converter ready! Drop your PDF file.');
    });