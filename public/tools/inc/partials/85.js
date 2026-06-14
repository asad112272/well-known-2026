
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    class ListenToPDF {
        constructor() {
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.extractedText = '';
            this.speechSynthesis = window.speechSynthesis;
            this.currentUtterance = null;
            this.isPlaying = false;
            this.currentSpeed = 1;
            this.availableVoices = [];
            this.currentVoice = null;

            this.elements = {
                uploadSection: document.getElementById('uploadSection'),
                editorLayout: document.getElementById('editorLayout'),
                dropArea: document.getElementById('dropArea'),
                pdfInput: document.getElementById('pdfInput'),
                browseBtn: document.getElementById('browseBtn'),
                fileName: document.getElementById('fileName'),
                fileStats: document.getElementById('fileStats'),
                extractedText: document.getElementById('extractedText'),
                playPauseBtn: document.getElementById('playPauseBtn'),
                progressBar: document.getElementById('progressBar'),
                progressFill: document.getElementById('progressFill'),
                currentTime: document.getElementById('currentTime'),
                totalTime: document.getElementById('totalTime'),
                voiceSelect: document.getElementById('voiceSelect'),
                volume: document.getElementById('volume'),
                processBtn: document.getElementById('processBtn'),
                resetBtn: document.getElementById('resetBtn'),
                toastContainer: document.getElementById('toastContainer'),
                loadingOverlay: document.getElementById('loadingOverlay'),
                loadingText: document.getElementById('loadingText')
            };

            this.init();
        }

        showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `${type === 'success' ? '✅' : '⚠️'} ${message}`;
            this.elements.toastContainer.appendChild(toast);
            setTimeout(() => toast.remove(), 4000);
        }

        showLoading(show, text = 'Processing...') {
            if (show) {
                this.elements.loadingText.textContent = text;
                this.elements.loadingOverlay.classList.add('show');
            } else {
                this.elements.loadingOverlay.classList.remove('show');
            }
        }

        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
        }

        setupDragAndDrop() {
            const drop = this.elements.dropArea;
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e => drop.addEventListener(e, (e) => e.preventDefault()));
            ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, () => drop.classList.add('drag-over')));
            ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, () => drop.classList.remove('drag-over')));
            drop.addEventListener('drop', (e) => {
                const file = e.dataTransfer.files[0];
                if (file && file.type === 'application/pdf') this.loadPdfFile(file);
                else this.showToast('Please upload a PDF file', 'error');
            });
        }

        async loadPdfFile(file) {
            try {
                this.elements.dropArea.innerHTML = `<div class="spinner"></div><p style="margin-top:1rem;">Loading PDF...</p>`;
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                this.pdfDoc = await loadingTask.promise;
                this.totalPages = this.pdfDoc.numPages;
                this.currentFile = file;

                this.elements.fileName.textContent = file.name;
                this.elements.fileStats.textContent = `${this.formatFileSize(file.size)} • ${this.totalPages} pages`;

                await this.extractText();
                
                this.elements.uploadSection.style.display = 'none';
                this.elements.editorLayout.style.display = 'grid';
                
                this.showToast('PDF loaded successfully', 'success');
            } catch (error) {
                this.showToast('Failed to load PDF', 'error');
                this.resetUploadArea();
            }
        }

        async extractText() {
            let fullText = '';
            for (let i = 1; i <= this.totalPages; i++) {
                const page = await this.pdfDoc.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + ' ';
            }
            this.extractedText = fullText.replace(/\s+/g, ' ').trim();
            this.elements.extractedText.innerHTML = `<div style="white-space: pre-wrap;">${this.escapeHtml(this.extractedText.substring(0, 3000))}${this.extractedText.length > 3000 ? '...' : ''}</div>`;
        }

        loadVoices() {
            const loadVoicesHandler = () => {
                this.availableVoices = this.speechSynthesis.getVoices();
                this.elements.voiceSelect.innerHTML = '';
                
                const englishVoices = this.availableVoices.filter(voice => 
                    voice.lang.startsWith('en') || voice.lang.startsWith('en-US') || voice.lang.startsWith('en-GB')
                );
                
                const voicesToShow = englishVoices.length > 0 ? englishVoices : this.availableVoices;
                
                voicesToShow.forEach(voice => {
                    const option = document.createElement('option');
                    option.value = voice.name;
                    option.textContent = `${voice.name} (${voice.lang})`;
                    this.elements.voiceSelect.appendChild(option);
                });
                
                if (voicesToShow.length > 0) {
                    this.currentVoice = voicesToShow[0];
                }
            };
            
            if (this.speechSynthesis.getVoices().length > 0) {
                loadVoicesHandler();
            } else {
                this.speechSynthesis.onvoiceschanged = loadVoicesHandler;
            }
        }

        processText() {
            if (!this.extractedText) {
                this.showToast('Please upload and process a PDF first', 'warning');
                return;
            }
            
            if (this.currentUtterance) {
                this.speechSynthesis.cancel();
            }
            
            const textToSpeak = this.extractedText;
            if (textToSpeak.length === 0) {
                this.showToast('No text found in PDF', 'error');
                return;
            }
            
            this.currentUtterance = new SpeechSynthesisUtterance(textToSpeak);
            
            const selectedVoiceName = this.elements.voiceSelect.value;
            const selectedVoice = this.availableVoices.find(v => v.name === selectedVoiceName);
            if (selectedVoice) {
                this.currentUtterance.voice = selectedVoice;
                this.currentVoice = selectedVoice;
            }
            
            this.currentUtterance.rate = this.currentSpeed;
            this.currentUtterance.volume = this.elements.volume.value / 100;
            
            this.currentUtterance.onend = () => {
                this.isPlaying = false;
                this.elements.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
                this.elements.progressFill.style.width = '100%';
                setTimeout(() => {
                    this.elements.progressFill.style.width = '0%';
                    this.elements.currentTime.textContent = '0:00';
                }, 1000);
            };
            
            this.currentUtterance.onboundary = (event) => {
                const totalDuration = this.estimateDuration(this.extractedText, this.currentSpeed);
                const progress = (event.charIndex / this.extractedText.length) * 100;
                this.elements.progressFill.style.width = `${progress}%`;
                
                const currentMinutes = Math.floor((event.charIndex / this.extractedText.length) * totalDuration / 60);
                const currentSeconds = Math.floor((event.charIndex / this.extractedText.length) * totalDuration) % 60;
                this.elements.currentTime.textContent = `${currentMinutes}:${currentSeconds.toString().padStart(2, '0')}`;
            };
            
            const totalDuration = this.estimateDuration(this.extractedText, this.currentSpeed);
            const totalMinutes = Math.floor(totalDuration / 60);
            const totalSeconds = Math.floor(totalDuration % 60);
            this.elements.totalTime.textContent = `${totalMinutes}:${totalSeconds.toString().padStart(2, '0')}`;
            
            this.speechSynthesis.speak(this.currentUtterance);
            this.isPlaying = true;
            this.elements.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            
            this.updateProgressInterval = setInterval(() => {
                if (!this.isPlaying) {
                    clearInterval(this.updateProgressInterval);
                }
            }, 100);
        }
        
        estimateDuration(text, speed) {
            const words = text.split(/\s+/).length;
            const wordsPerMinute = 150 * speed;
            const minutes = words / wordsPerMinute;
            return minutes * 60;
        }

        togglePlayPause() {
            if (!this.currentUtterance) {
                this.showToast('Process the PDF first', 'warning');
                return;
            }
            
            if (this.isPlaying) {
                this.speechSynthesis.cancel();
                this.isPlaying = false;
                this.elements.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            } else {
                this.processText();
            }
        }

        setSpeed(speed) {
            this.currentSpeed = speed;
            document.querySelectorAll('.speed-btn').forEach(btn => {
                btn.classList.remove('active');
                if (parseFloat(btn.dataset.speed) === speed) {
                    btn.classList.add('active');
                }
            });
            
            if (this.currentUtterance && this.isPlaying) {
                this.speechSynthesis.cancel();
                this.processText();
            }
        }

        updateVolume() {
            if (this.currentUtterance) {
                this.currentUtterance.volume = this.elements.volume.value / 100;
            }
        }

        resetTool() {
            if (this.currentUtterance) {
                this.speechSynthesis.cancel();
                this.isPlaying = false;
            }
            
            this.pdfDoc = null;
            this.totalPages = 0;
            this.currentFile = null;
            this.extractedText = '';
            
            this.elements.uploadSection.style.display = 'block';
            this.elements.editorLayout.style.display = 'none';
            this.elements.pdfInput.value = '';
            this.elements.extractedText.innerHTML = '<p style="color: #6b7280;">Upload a PDF to extract text and listen...</p>';
            this.elements.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            this.elements.progressFill.style.width = '0%';
            this.elements.currentTime.textContent = '0:00';
            this.elements.totalTime.textContent = '0:00';
            this.resetUploadArea();
        }

        resetUploadArea() {
            this.elements.dropArea.innerHTML = `
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Choose a PDF file</h3>
                <p>Drag and drop or click to browse</p>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
                </div>
            `;
            this.elements.browseBtn = document.getElementById('browseBtn');
            this.elements.browseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.elements.pdfInput.click();
            });
            this.setupDragAndDrop();
        }

        escapeHtml(str) {
            if (!str) return '';
            return str.replace(/[&<>]/g, function(m) {
                if (m === '&') return '&amp;';
                if (m === '<') return '&lt;';
                if (m === '>') return '&gt;';
                return m;
            });
        }

        init() {
            this.setupDragAndDrop();
            this.loadVoices();
            
            this.elements.browseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.elements.pdfInput.click();
            });
            
            this.elements.pdfInput.addEventListener('change', (e) => {
                if (e.target.files && e.target.files.length > 0) {
                    this.loadPdfFile(e.target.files[0]);
                }
                this.elements.pdfInput.value = '';
            });
            
            this.elements.processBtn.addEventListener('click', () => this.processText());
            this.elements.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
            this.elements.volume.addEventListener('input', () => this.updateVolume());
            this.elements.resetBtn.addEventListener('click', () => this.resetTool());
            
            document.querySelectorAll('.speed-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const speed = parseFloat(btn.dataset.speed);
                    this.setSpeed(speed);
                });
            });
            
            this.showToast('Listen to PDF ready - Upload a PDF to get started', 'info');
        }
    }

    document.addEventListener('DOMContentLoaded', () => new ListenToPDF());