
 // Set the worker script path for pdf.js
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@3.4.120/build/pdf.worker.min.js`;

        // DOM Elements
        const uploader = document.getElementById('uploader');
        const fileInput = document.getElementById('fileInput');
        const optionsContainer = document.getElementById('options-container');
        const startButton = document.getElementById('startButton');
        const processing = document.getElementById('processing');
        const statusEl = document.getElementById('status');
        const progressBar = document.getElementById('progressBar');
        const results = document.getElementById('results');
        const resultText = document.getElementById('resultText');
        const copyButton = document.getElementById('copyButton');
        const downloadTxt = document.getElementById('downloadTxt');
        const downloadDocx = document.getElementById('downloadDocx');
        const startOver = document.getElementById('startOver');
        const langSelect = document.getElementById('lang');
        const errorMessage = document.getElementById('error-message');

        let currentFile = null;

        // Event Listeners
        uploader.addEventListener('click', () => fileInput.click());
        uploader.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploader.classList.add('ondragover');
        });
        uploader.addEventListener('dragleave', () => uploader.classList.remove('ondragover'));
        uploader.addEventListener('drop', (e) => {
            e.preventDefault();
            uploader.classList.remove('ondragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFile(files[0]);
            }
        });
        fileInput.addEventListener('change', (e) => {
             if (e.target.files.length > 0) {
                handleFile(e.target.files[0]);
            }
        });
        
        startButton.addEventListener('click', processFile);
        copyButton.addEventListener('click', copyToClipboard);
        downloadTxt.addEventListener('click', downloadAsTxt);
        downloadDocx.addEventListener('click', downloadAsDocx);
        startOver.addEventListener('click', resetUI);

        function handleFile(file) {
            if (file && file.type === 'application/pdf') {
                currentFile = file;
                errorMessage.classList.add('hidden');
                uploader.classList.add('hidden');
                optionsContainer.classList.remove('hidden');
            } else {
                showError('Please select a valid PDF file.');
                currentFile = null;
            }
        }

        async function processFile() {
            if (!currentFile) return;

            optionsContainer.classList.add('hidden');
            processing.classList.remove('hidden');
            results.classList.add('hidden');
            resultText.value = '';
            
            const lang = langSelect.value;
            let fullText = '';

            try {
                const fileReader = new FileReader();
                fileReader.readAsArrayBuffer(currentFile);

                fileReader.onload = async (e) => {
                    const typedarray = new Uint8Array(e.target.result);
                    const pdf = await pdfjsLib.getDocument(typedarray).promise;
                    const numPages = pdf.numPages;

                    for (let i = 1; i <= numPages; i++) {
                        statusEl.textContent = `Processing page ${i} of ${numPages}...`;
                        const page = await pdf.getPage(i);
                        const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better quality
                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.height = viewport.height;
                        canvas.width = viewport.width;

                        await page.render({ canvasContext: context, viewport: viewport }).promise;
                        
                        const imageData = canvas.toDataURL('image/png');
                        
                        const { data: { text } } = await Tesseract.recognize(imageData, lang, {
                            logger: m => {
                                if (m.status === 'recognizing text') {
                                    const progress = (m.progress * 100).toFixed(2);
                                    progressBar.style.width = `${progress}%`;
                                    progressBar.textContent = `${progress}%`;
                                }
                            }
                        });
                        fullText += text + '\n\n--- Page ' + i + ' ---\n\n';
                    }
                    
                    resultText.value = fullText;
                    processing.classList.add('hidden');
                    results.classList.remove('hidden');
                };

            } catch(err) {
                console.error(err);
                showError('An error occurred during processing. The PDF might be corrupted or protected.');
                resetUI();
            }
        }

        function copyToClipboard() {
            navigator.clipboard.writeText(resultText.value).then(() => {
                copyButton.textContent = 'Copied!';
                setTimeout(() => { copyButton.textContent = 'Copy'; }, 2000);
            });
        }

        function downloadAsTxt() {
            const blob = new Blob([resultText.value], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFile.name.replace('.pdf', '')}_ocr.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        function downloadAsDocx() {
            const paragraphs = resultText.value.split('\n').map(p => new docx.Paragraph({
                children: [new docx.TextRun(p)]
            }));

            const doc = new docx.Document({
                sections: [{
                    children: paragraphs,
                }],
            });

            docx.Packer.toBlob(doc).then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${currentFile.name.replace('.pdf', '')}_ocr.docx`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            });
        }
        
        function showError(message) {
            errorMessage.textContent = message;
            errorMessage.classList.remove('hidden');
        }

        function resetUI() {
            currentFile = null;
            fileInput.value = '';
            resultText.value = '';
            uploader.classList.remove('hidden');
            optionsContainer.classList.add('hidden');
            processing.classList.add('hidden');
            results.classList.add('hidden');
            errorMessage.classList.add('hidden');
            progressBar.style.width = '0%';
            progressBar.textContent = '0%';
            statusEl.textContent = 'Initializing...';
        }