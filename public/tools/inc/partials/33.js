
    let yamlContent = null;
    let jsonContent = null;
    let currentFile = null;
    let conversionCompleted = false;
    let currentView = 'yaml';
    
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
    const fileInfo = document.getElementById('fileInfo');
    const yamlContentPre = document.getElementById('yamlContent');
    const jsonContentPre = document.getElementById('jsonContent');
    const viewYamlBtn = document.getElementById('viewYamlBtn');
    const viewJsonBtn = document.getElementById('viewJsonBtn');
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const includeTitleSelect = document.getElementById('includeTitleSelect');
    
    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
    
    function escapeHtml(text) {
        if (!text) return '';
        return text.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    function syntaxHighlightYAML(yamlString) {
        let highlighted = escapeHtml(yamlString);
        highlighted = highlighted.replace(/^(\s*)([a-zA-Z_][a-zA-Z0-9_-]*)(\s*:)/gm, '$1<span style="color: #fbbf24;">$2</span>$3');
        highlighted = highlighted.replace(/:(\s*)(&quot;.*?&quot;|'.*?')/g, ':<span style="color: #34d399;">$1$2</span>');
        highlighted = highlighted.replace(/:(\s*)([0-9]+)/g, ':<span style="color: #60a5fa;">$1$2</span>');
        highlighted = highlighted.replace(/\b(true|false|yes|no|on|off)\b/gi, '<span style="color: #f472b6;">$1</span>');
        highlighted = highlighted.replace(/\b(null|~)\b/gi, '<span style="color: #94a3b8;">$1</span>');
        highlighted = highlighted.replace(/(#.*)$/gm, '<span style="color: #6b7280;">$1</span>');
        return highlighted;
    }
    
    function syntaxHighlightJSON(jsonString) {
        let highlighted = escapeHtml(jsonString);
        highlighted = highlighted.replace(/"([^"]+)":/g, '<span style="color: #fbbf24;">"$1"</span>:');
        highlighted = highlighted.replace(/: "([^"]*)"/g, ': <span style="color: #34d399;">"$1"</span>');
        highlighted = highlighted.replace(/: (\d+)/g, ': <span style="color: #60a5fa;">$1</span>');
        highlighted = highlighted.replace(/\b(true|false)\b/g, '<span style="color: #f472b6;">$1</span>');
        highlighted = highlighted.replace(/\bnull\b/g, '<span style="color: #94a3b8;">null</span>');
        return highlighted;
    }
    
    function updatePreview() {
        if (yamlContent) {
            yamlContentPre.innerHTML = syntaxHighlightYAML(yamlContent);
        }
        if (jsonContent) {
            jsonContentPre.innerHTML = syntaxHighlightJSON(jsonContent);
        }
    }
    
    function readYAMLFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                resolve(e.target.result);
            };
            reader.onerror = () => reject(new Error('File read failed'));
            reader.readAsText(file);
        });
    }
    
    async function addNewFiles(files) {
        const validFiles = Array.from(files).filter(f => 
            f.name.toLowerCase().endsWith('.yml') || f.name.toLowerCase().endsWith('.yaml')
        );
        
        if(validFiles.length === 0) {
            showToast('Please select valid YAML files (.yml or .yaml)', true);
            return;
        }
        
        const file = validFiles[0];
        
        try {
            showToast(`Loading ${file.name}...`, false);
            const content = await readYAMLFile(file);
            yamlContent = content;
            currentFile = file;
            
            try {
                const parsed = jsyaml.load(content);
                jsonContent = JSON.stringify(parsed, null, 2);
            } catch(e) {
                jsonContent = 'Invalid YAML format - could not parse to JSON';
            }
            
            fileInfo.innerHTML = `
                <span class="file-name-badge"><i class="fas fa-file-code"></i> ${file.name}</span>
                <span class="stats-item"><i class="fas fa-database"></i> ${content.length.toLocaleString()} characters</span>
                <button class="remove-file" id="removeFileBtn"><i class="fas fa-trash-alt"></i> Remove</button>
            `;
            
            document.getElementById('removeFileBtn')?.addEventListener('click', () => {
                resetToUploadArea();
            });
            
            updatePreview();
            
            uploadAreaWrapper.classList.add('hidden');
            editorPanel.classList.remove('hidden');
            showToast(`✅ Loaded YAML file successfully`);
            convertBtn.disabled = false;
            convertAnotherBtn.classList.add('hidden');
            conversionCompleted = false;
        } catch(err) {
            console.error('Error loading YAML:', err);
            showToast(`Failed to load: ${file.name}`, true);
        }
    }
    
    function resetToUploadArea() {
        yamlContent = null;
        jsonContent = null;
        currentFile = null;
        conversionCompleted = false;
        uploadAreaWrapper.classList.remove('hidden');
        editorPanel.classList.add('hidden');
        progressArea.classList.add('hidden');
        convertAnotherBtn.classList.add('hidden');
        convertBtn.disabled = false;
        yamlContentPre.innerHTML = '';
        jsonContentPre.innerHTML = '';
        fileInfo.innerHTML = '';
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
    
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => { 
        e.preventDefault(); 
        dropZone.classList.remove('drag-over'); 
        if(e.dataTransfer.files.length) addNewFiles(e.dataTransfer.files); 
    });
    dropZone.addEventListener('click', () => fileInput.click());
    selectFilesBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    fileInput.addEventListener('change', (e) => { if(e.target.files.length) addNewFiles(e.target.files); fileInput.value = ''; });
    
    viewYamlBtn.addEventListener('click', () => {
        currentView = 'yaml';
        viewYamlBtn.classList.add('active');
        viewJsonBtn.classList.remove('active');
        yamlContentPre.classList.remove('hidden');
        jsonContentPre.classList.add('hidden');
    });
    
    viewJsonBtn.addEventListener('click', () => {
        currentView = 'json';
        viewJsonBtn.classList.add('active');
        viewYamlBtn.classList.remove('active');
        yamlContentPre.classList.add('hidden');
        jsonContentPre.classList.remove('hidden');
    });
    
    convertBtn.addEventListener('click', async () => {
        if(!yamlContent) { showToast('No YAML data to convert', true); return; }
        if(conversionCompleted) {
            showToast('Already converted. Use "Convert Another" for new files.', true);
            return;
        }
        
        convertBtn.disabled = true;
        progressArea.classList.remove('hidden');
        progressFill.style.width = '0%';
        progressMsg.innerHTML = 'Converting YAML to PDF...';
        
        const { jsPDF } = jspdf;
        
        try {
            const pageSize = pageSizeSelect.value;
            const orientation = getPageOrientation(pageSize);
            const format = getPageFormat(pageSize);
            const fontSize = parseInt(fontSizeSelect.value);
            const includeTitle = includeTitleSelect.value === 'true';
            
            const doc = new jsPDF({ orientation: orientation, unit: 'mm', format: format });
            
            let yOffset = 20;
            const margin = 15;
            const pageWidth = doc.internal.pageSize.getWidth();
            const maxWidth = pageWidth - (margin * 2);
            
            // Add title with black color
            if (includeTitle && currentFile) {
                const title = currentFile.name.replace(/\.(yml|yaml)$/i, '');
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0); // BLACK color
                doc.text(title, margin, yOffset);
                yOffset += 10;
                
                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(100, 100, 100);
                doc.text(`Generated: ${new Date().toLocaleString()}`, margin, yOffset);
                yOffset += 12;
            }
            
            // Add content based on current view - BLACK TEXT
            const contentToPrint = currentView === 'yaml' ? yamlContent : (jsonContent || yamlContent);
            const lines = contentToPrint.split('\n');
            const lineHeight = fontSize * 0.5;
            
            doc.setFontSize(fontSize);
            doc.setFont('courier', 'normal');
            doc.setTextColor(0, 0, 0); // BLACK TEXT COLOR - FIXED
            
            for (let i = 0; i < lines.length; i++) {
                let line = lines[i];
                
                // Check if we need a new page
                if (yOffset > doc.internal.pageSize.getHeight() - 15) {
                    doc.addPage();
                    yOffset = 15;
                    doc.setFontSize(fontSize);
                    doc.setFont('courier', 'normal');
                    doc.setTextColor(0, 0, 0); // Reset black color on new page
                }
                
                // Handle long lines by wrapping
                const textLines = doc.splitTextToSize(line, maxWidth);
                for (let textLine of textLines) {
                    if (yOffset > doc.internal.pageSize.getHeight() - 15) {
                        doc.addPage();
                        yOffset = 15;
                        doc.setFontSize(fontSize);
                        doc.setFont('courier', 'normal');
                        doc.setTextColor(0, 0, 0);
                    }
                    doc.text(textLine, margin, yOffset);
                    yOffset += lineHeight;
                }
            }
            
            progressFill.style.width = '100%';
            progressMsg.innerHTML = 'Creating PDF...';
            await new Promise(r => setTimeout(r, 100));
            
            const fileName = `${currentFile.name.replace(/\.(yml|yaml)$/i, '')}_${Date.now()}.pdf`;
            doc.save(fileName);
            
            showToast(`✅ PDF created! YAML document converted successfully with black text.`);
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
    });
    
    resetToUploadArea();
    showToast('YAML to PDF converter is ready');