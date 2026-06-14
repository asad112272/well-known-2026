
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let extractedData = null;
    let currentPdfDoc = null;
    let currentFileName = '';

    // DOM elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const selectFileBtn = document.getElementById('selectFileBtn');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const jsonOutput = document.getElementById('jsonOutput');
    const copyJsonBtn = document.getElementById('copyJsonBtn');
    const downloadJsonBtn = document.getElementById('downloadJsonBtn');
    const copyRagFormatBtn = document.getElementById('copyRagFormatBtn');
    const statsPanel = document.getElementById('statsPanel');
    const pageCountSpan = document.getElementById('pageCount');
    const charCountSpan = document.getElementById('charCount');
    const chunkCountSpan = document.getElementById('chunkCount');
    const chunkSizeInput = document.getElementById('chunkSize');
    const chunkOverlapInput = document.getElementById('chunkOverlap');
    const includeMetadataSelect = document.getElementById('includeMetadata');

    function showToast(message, isError = false) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `${isError ? '⚠️' : '✅'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function updateProgress(percent, message) {
        progressFill.style.width = percent + '%';
        progressText.textContent = message;
    }

    // Extract text from PDF
    async function extractPDFText(pdfDoc) {
        const numPages = pdfDoc.numPages;
        const pages = [];
        let totalText = '';
        
        for (let i = 1; i <= numPages; i++) {
            updateProgress((i / numPages) * 100, `Extracting page ${i} of ${numPages}...`);
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            pages.push({
                page_number: i,
                text: pageText,
                char_count: pageText.length
            });
            totalText += pageText + '\n\n';
        }
        
        return { pages, totalText, numPages };
    }

    // Chunk text into overlapping segments
    function chunkText(text, chunkSize, overlap) {
        const chunks = [];
        if (!text || text.length === 0) return chunks;
        
        let start = 0;
        let chunkId = 0;
        
        while (start < text.length) {
            let end = Math.min(start + chunkSize, text.length);
            
            // Try to end at a sentence boundary
            if (end < text.length) {
                const lastPeriod = text.lastIndexOf('.', end);
                const lastNewline = text.lastIndexOf('\n', end);
                const lastSpace = text.lastIndexOf(' ', end);
                const breakPoint = Math.max(lastPeriod, lastNewline, lastSpace);
                if (breakPoint > start + chunkSize * 0.5) {
                    end = breakPoint + 1;
                }
            }
            
            const chunkText = text.substring(start, end).trim();
            if (chunkText.length > 0) {
                chunks.push({
                    id: chunkId,
                    text: chunkText,
                    start_char: start,
                    end_char: end,
                    char_count: chunkText.length
                });
                chunkId++;
            }
            
            start = end - overlap;
            if (start >= text.length - overlap) break;
            if (start < 0) start = 0;
        }
        
        return chunks;
    }

    // Generate LlamaIndex compatible JSON
    function generateLlamaIndexJSON(pages, chunks, fileName, totalText, includeMetadata) {
        const timestamp = new Date().toISOString();
        
        // Document node (similar to LlamaIndex Document)
        const document = {
            id_: `doc_${Date.now()}`,
            text: totalText,
            metadata: includeMetadata === 'true' ? {
                file_name: fileName,
                source: fileName,
                page_count: pages.length,
                total_characters: totalText.length,
                extraction_date: timestamp,
                parser: "pdf.js",
                format: "LlamaIndex Document"
            } : {
                source: fileName
            },
            embedding: null,
            excluded_embed_metadata_keys: [],
            excluded_llm_metadata_keys: [],
            relationships: {},
            text_template: "{metadata_str}\n\n{content}",
            metadata_template: "{key}: {value}",
            metadata_seperator: "\n"
        };
        
        // Nodes (chunks) - similar to LlamaIndex TextNode
        const nodes = chunks.map((chunk, idx) => ({
            id_: `node_${Date.now()}_${idx}`,
            text: chunk.text,
            metadata: {
                chunk_index: idx,
                chunk_id: chunk.id,
                start_char: chunk.start_char,
                end_char: chunk.end_char,
                char_count: chunk.char_count,
                source: fileName,
                doc_id: document.id_
            },
            embedding: null,
            excluded_embed_metadata_keys: [],
            excluded_llm_metadata_keys: [],
            relationships: {
                source: document.id_
            },
            node_type: "TextNode"
        }));
        
        // Page nodes for additional context
        const pageNodes = pages.map((page, idx) => ({
            id_: `page_${Date.now()}_${idx}`,
            text: page.text,
            metadata: {
                page_number: page.page_number,
                char_count: page.char_count,
                source: fileName,
                is_page_break: true
            },
            node_type: "TextNode"
        }));
        
        return {
            schema_version: "1.0",
            document_type: "llamaindex",
            extraction_info: {
                timestamp: timestamp,
                chunk_size: parseInt(chunkSizeInput.value),
                chunk_overlap: parseInt(chunkOverlapInput.value),
                total_pages: pages.length,
                total_chunks: chunks.length,
                total_characters: totalText.length
            },
            document: document,
            nodes: nodes,
            page_nodes: pageNodes,
            // For compatibility with LlamaIndex's SimpleDirectoryReader output
            documents: [document, ...nodes, ...pageNodes]
        };
    }

    // Generate simplified RAG-ready format
    function generateRAGFormat(pages, chunks, fileName) {
        return {
            source: fileName,
            extracted_at: new Date().toISOString(),
            total_pages: pages.length,
            total_chunks: chunks.length,
            content: chunks.map(chunk => ({
                chunk_id: chunk.id,
                text: chunk.text,
                character_count: chunk.char_count
            })),
            pages: pages.map(page => ({
                page: page.page_number,
                preview: page.text.substring(0, 500) + (page.text.length > 500 ? '...' : '')
            }))
        };
    }

    async function processPDF(file) {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        currentPdfDoc = await loadingTask.promise;
        
        const { pages, totalText, numPages } = await extractPDFText(currentPdfDoc);
        
        const chunkSize = parseInt(chunkSizeInput.value);
        const chunkOverlap = parseInt(chunkOverlapInput.value);
        const chunks = chunkText(totalText, chunkSize, chunkOverlap);
        
        const includeMetadata = includeMetadataSelect.value;
        const jsonData = generateLlamaIndexJSON(pages, chunks, currentFileName, totalText, includeMetadata);
        const ragFormat = generateRAGFormat(pages, chunks, currentFileName);
        
        extractedData = {
            llamaindex_json: jsonData,
            rag_format: ragFormat,
            stats: {
                pages: numPages,
                characters: totalText.length,
                chunks: chunks.length
            }
        };
        
        // Update UI
        pageCountSpan.textContent = numPages;
        charCountSpan.textContent = totalText.length.toLocaleString();
        chunkCountSpan.textContent = chunks.length;
        statsPanel.classList.remove('hidden');
        
        // Display JSON
        jsonOutput.textContent = JSON.stringify(jsonData, null, 2);
        copyJsonBtn.disabled = false;
        downloadJsonBtn.disabled = false;
        copyRagFormatBtn.disabled = false;
        
        showToast(`Successfully extracted ${numPages} pages, ${chunks.length} chunks`);
    }

    async function loadPDF(file) {
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
            showToast('Please select a valid PDF file', true);
            return;
        }
        
        currentFileName = file.name.replace('.pdf', '');
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        fileInfo.classList.remove('hidden');
        
        loadingIndicator.classList.add('show');
        progressContainer.classList.remove('hidden');
        jsonOutput.textContent = 'Processing PDF...';
        copyJsonBtn.disabled = true;
        downloadJsonBtn.disabled = true;
        copyRagFormatBtn.disabled = true;
        statsPanel.classList.add('hidden');
        
        try {
            await processPDF(file);
        } catch (error) {
            console.error('Error processing PDF:', error);
            jsonOutput.textContent = `Error: ${error.message}\n\nMake sure the PDF is not corrupted and contains extractable text.`;
            showToast('Failed to extract text from PDF', true);
        } finally {
            loadingIndicator.classList.remove('show');
            setTimeout(() => {
                progressContainer.classList.add('hidden');
            }, 500);
        }
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function copyJSON() {
        if (extractedData) {
            navigator.clipboard.writeText(JSON.stringify(extractedData.llamaindex_json, null, 2));
            showToast('JSON copied to clipboard');
        }
    }

    function downloadJSON() {
        if (extractedData) {
            const blob = new Blob([JSON.stringify(extractedData.llamaindex_json, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentFileName}_llamaindex.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('JSON file downloaded');
        }
    }

    function copyRAGFormat() {
        if (extractedData) {
            navigator.clipboard.writeText(JSON.stringify(extractedData.rag_format, null, 2));
            showToast('RAG format copied to clipboard');
        }
    }

    // Drag and drop handlers
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0 && files[0].name.toLowerCase().endsWith('.pdf')) {
            loadPDF(files[0]);
        } else {
            showToast('Please drop a valid PDF file', true);
        }
    });
    
    selectFileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            loadPDF(e.target.files[0]);
        }
        fileInput.value = '';
    });
    
    copyJsonBtn.addEventListener('click', copyJSON);
    downloadJsonBtn.addEventListener('click', downloadJSON);
    copyRagFormatBtn.addEventListener('click', copyRAGFormat);
    
    // Regenerate on settings change
    chunkSizeInput.addEventListener('change', () => {
        if (currentPdfDoc && fileInput.files[0]) {
            loadPDF(fileInput.files[0]);
        }
    });
    chunkOverlapInput.addEventListener('change', () => {
        if (currentPdfDoc && fileInput.files[0]) {
            loadPDF(fileInput.files[0]);
        }
    });
    includeMetadataSelect.addEventListener('change', () => {
        if (currentPdfDoc && fileInput.files[0]) {
            loadPDF(fileInput.files[0]);
        }
    });
    
    showToast('PDF to LlamaIndex JSON ready - Upload a PDF to extract structured data for RAG pipelines');