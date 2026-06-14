
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let currentAnalysis = null;
    let chart = null;

    function showToast(msg, type = 'info', duration = 4000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
        document.getElementById('toastContainer').appendChild(toast);
        setTimeout(() => toast.remove(), duration);
    }

    function showLoading(show, text = 'Processing...', progress = 0) {
        const overlay = document.getElementById('loadingOverlay');
        const loadingText = document.getElementById('loadingText');
        const progressFill = document.getElementById('progressFill');
        if (show) {
            loadingText.textContent = text;
            progressFill.style.width = `${progress}%`;
            overlay.style.display = 'flex';
        } else {
            overlay.style.display = 'none';
        }
    }

    function updateProgress(percent, text) {
        document.getElementById('loadingText').textContent = text;
        document.getElementById('progressFill').style.width = `${percent}%`;
    }

    async function extractText(pdfDoc, onProgress) {
        let fullText = '';
        for (let i = 1; i <= pdfDoc.numPages; i++) {
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
            if (onProgress) onProgress(i, pdfDoc.numPages);
        }
        return fullText;
    }

    async function extractMetadata(pdfDoc) {
        try {
            const metadata = await pdfDoc.getMetadata();
            const info = metadata.info || {};
            return {
                title: info.Title || '',
                author: info.Author || '',
                subject: info.Subject || '',
                keywords: info.Keywords || '',
                creator: info.Creator || '',
                producer: info.Producer || '',
                creationDate: info.CreationDate || '',
                modDate: info.ModDate || ''
            };
        } catch (e) {
            return { title: '', author: '', subject: '', keywords: '', creator: '', producer: '', creationDate: '', modDate: '' };
        }
    }

    function extractUrls(text) {
        const urlRegex = /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)/gi;
        const matches = text.match(urlRegex) || [];
        return [...new Set(matches)];
    }

    function extractKeywords(text, topN = 20) {
        const stopWords = new Set([
            'the', 'and', 'of', 'to', 'in', 'for', 'on', 'with', 'by', 'at', 'from', 'is', 'are', 'was', 'were', 
            'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'this', 
            'that', 'these', 'those', 'it', 'they', 'we', 'you', 'he', 'she', 'it', 'them', 'us', 'your', 'their', 
            'our', 'its', 'also', 'can', 'may', 'will', 'would', 'could', 'should', 'use', 'using', 'used', 'like', 
            'just', 'but', 'so', 'very', 'too', 'more', 'most', 'some', 'any', 'no', 'only', 'such', 'same', 
            'different', 'each', 'every', 'both', 'all', 'many', 'much', 'into', 'than', 'then', 'now', 'over', 
            'under', 'above', 'below', 'between', 'through', 'during', 'without', 'within', 'along', 'following'
        ]);
        
        const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
        const freq = new Map();
        
        for (const word of words) {
            if (!stopWords.has(word) && word.length > 3 && !word.match(/^\d+$/)) {
                freq.set(word, (freq.get(word) || 0) + 1);
            }
        }
        
        const sorted = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, topN);
        return sorted.map(([word, count]) => ({ word, count }));
    }

    function calculateReadability(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
        const words = text.split(/\s+/).filter(w => w.length > 0).length;
        const syllables = (text.match(/[aeiouy]+/gi) || []).length;
        
        if (sentences === 0 || words === 0) return 50;
        
        const score = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / Math.max(1, words));
        return Math.min(100, Math.max(0, Math.round(score)));
    }

    function estimateImageCount(pdfDoc) {
        return Math.floor(pdfDoc.numPages * 0.5);
    }

    function extractHeadings(text) {
        const headingPatterns = [
            /^#+\s+(.+)$/gm,
            /^[A-Z][A-Z\s]{4,}$/gm,
            /^\d+\.\s+[A-Z]/gm
        ];
        const headings = [];
        for (const pattern of headingPatterns) {
            const matches = text.match(pattern) || [];
            headings.push(...matches);
        }
        return [...new Set(headings.map(h => h.trim()))].slice(0, 10);
    }

    async function analyzePDF(file) {
        showLoading(true, 'Loading PDF...', 0);
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdfDoc = await loadingTask.promise;
            const numPages = pdfDoc.numPages;
            
            updateProgress(10, 'Extracting metadata...');
            const metadata = await extractMetadata(pdfDoc);
            
            updateProgress(15, 'Extracting text content...');
            let extractedText = '';
            for (let i = 1; i <= numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                extractedText += pageText + '\n';
                updateProgress(15 + (i / numPages) * 35, `Extracting page ${i} of ${numPages}...`);
            }
            
            const fullText = extractedText;
            const wordCount = fullText.split(/\s+/).filter(w => w.length > 0).length;
            const charCount = fullText.length;
            
            updateProgress(55, 'Analyzing keywords...');
            const keywords = extractKeywords(fullText);
            
            updateProgress(65, 'Extracting links...');
            const urls = extractUrls(fullText);
            
            updateProgress(70, 'Analyzing headings...');
            const headings = extractHeadings(fullText);
            
            updateProgress(75, 'Calculating readability...');
            const readabilityScore = calculateReadability(fullText);
            
            updateProgress(80, 'Analyzing images...');
            const imageCount = estimateImageCount(pdfDoc);
            const hasImages = imageCount > 0;
            
            // Calculate SEO Scores
            let metadataScore = 0;
            if (metadata.title && metadata.title.length > 10) metadataScore += 20;
            if (metadata.title && metadata.title.length < 60) metadataScore += 15;
            if (metadata.author && metadata.author.length > 0) metadataScore += 15;
            if (metadata.subject && metadata.subject.length > 20) metadataScore += 20;
            if (metadata.keywords && metadata.keywords.length > 10) metadataScore += 20;
            if (metadata.keywords && metadata.keywords.length > 0) metadataScore += 10;
            metadataScore = Math.min(100, metadataScore);
            
            let contentScore = 0;
            if (wordCount > 500) contentScore += 40;
            else if (wordCount > 300) contentScore += 30;
            else if (wordCount > 150) contentScore += 20;
            else if (wordCount > 50) contentScore += 10;
            
            if (readabilityScore > 70) contentScore += 35;
            else if (readabilityScore > 50) contentScore += 25;
            else if (readabilityScore > 30) contentScore += 15;
            
            if (numPages > 5) contentScore += 15;
            else if (numPages > 2) contentScore += 10;
            else if (numPages > 1) contentScore += 5;
            
            contentScore = Math.min(100, contentScore);
            
            let keywordScore = 0;
            if (keywords.length > 12) keywordScore += 40;
            else if (keywords.length > 8) keywordScore += 30;
            else if (keywords.length > 5) keywordScore += 20;
            else if (keywords.length > 3) keywordScore += 10;
            
            const hasStrongKeywords = keywords.some(k => k.count > 5);
            if (hasStrongKeywords) keywordScore += 30;
            
            if (metadata.keywords && metadata.keywords.length > 10) keywordScore += 20;
            else if (metadata.keywords && metadata.keywords.length > 0) keywordScore += 10;
            
            keywordScore = Math.min(100, keywordScore);
            
            let linkScore = 0;
            if (urls.length > 0) linkScore += 40;
            if (urls.length > 3) linkScore += 30;
            if (urls.length > 5) linkScore += 15;
            if (numPages > 3) linkScore += 10;
            if (metadata.title && metadata.title.length > 0) linkScore += 5;
            linkScore = Math.min(100, linkScore);
            
            let imageScore = 0;
            if (hasImages) imageScore += 40;
            if (imageCount > 5) imageScore += 30;
            if (imageCount > 2) imageScore += 20;
            if (numPages > 3) imageScore += 10;
            imageScore = Math.min(100, imageScore);
            
            let headingScore = 0;
            if (headings.length > 0) headingScore += 40;
            if (headings.length > 3) headingScore += 30;
            if (headings.length > 5) headingScore += 20;
            if (numPages > 2) headingScore += 10;
            headingScore = Math.min(100, headingScore);
            
            const overallScore = Math.round((metadataScore + contentScore + keywordScore + linkScore + imageScore + headingScore) / 6);
            
            // Update UI
            document.getElementById('overallScore').textContent = overallScore;
            document.getElementById('metadataScore').textContent = metadataScore;
            document.getElementById('contentScore').textContent = contentScore;
            document.getElementById('keywordScore').textContent = keywordScore;
            document.getElementById('linkScore').textContent = linkScore;
            document.getElementById('imageScore').textContent = imageScore;
            document.getElementById('headingScore').textContent = headingScore;
            
            document.getElementById('metadataFill').style.width = metadataScore + '%';
            document.getElementById('contentFill').style.width = contentScore + '%';
            document.getElementById('keywordFill').style.width = keywordScore + '%';
            document.getElementById('linkFill').style.width = linkScore + '%';
            document.getElementById('imageFill').style.width = imageScore + '%';
            document.getElementById('headingFill').style.width = headingScore + '%';
            
            if (chart) chart.destroy();
            const ctx = document.getElementById('scoreChart').getContext('2d');
            chart = new Chart(ctx, {
                type: 'doughnut',
                data: { 
                    datasets: [{ 
                        data: [overallScore, 100 - overallScore], 
                        backgroundColor: ['#dc2626', '#fecaca'], 
                        borderWidth: 0 
                    }] 
                },
                options: { 
                    cutout: '70%', 
                    plugins: { 
                        tooltip: { enabled: false }, 
                        legend: { display: false } 
                    } 
                }
            });
            
            // Metadata display
            document.getElementById('metadataContent').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">Title:</span><span class="metadata-value">${escapeHtml(metadata.title) || '<span style="color:#f59e0b;">❌ Missing - Important for SEO</span>'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Author:</span><span class="metadata-value">${escapeHtml(metadata.author) || 'Not specified'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Subject:</span><span class="metadata-value">${escapeHtml(metadata.subject) || 'Not specified'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Keywords:</span><span class="metadata-value">${escapeHtml(metadata.keywords) || 'Not specified'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Creator:</span><span class="metadata-value">${escapeHtml(metadata.creator) || 'Unknown'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Producer:</span><span class="metadata-value">${escapeHtml(metadata.producer) || 'Unknown'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Pages:</span><span class="metadata-value">${numPages}</span></div>
            `;
            
            // Content analysis
            document.getElementById('contentAnalysis').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">Word Count:</span><span class="metadata-value">${wordCount.toLocaleString()} words</span></div>
                <div class="metadata-row"><span class="metadata-label">Character Count:</span><span class="metadata-value">${charCount.toLocaleString()} chars</span></div>
                <div class="metadata-row"><span class="metadata-label">Readability Score:</span><span class="metadata-value">${readabilityScore}/100</span></div>
                <div class="metadata-row"><span class="metadata-label">Word Status:</span><span class="metadata-value">${wordCount > 500 ? '<span class="status-badge status-pass">✅ Excellent length</span>' : wordCount > 300 ? '<span class="status-badge status-pass">✅ Good length</span>' : wordCount > 150 ? '<span class="status-badge status-warning">⚠️ Average length</span>' : '<span class="status-badge status-fail">❌ Too short</span>'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Readability:</span><span class="metadata-value">${readabilityScore > 70 ? '<span class="status-badge status-pass">✅ Very easy to read</span>' : readabilityScore > 60 ? '<span class="status-badge status-pass">✅ Easy to read</span>' : readabilityScore > 40 ? '<span class="status-badge status-warning">⚠️ Moderate</span>' : '<span class="status-badge status-fail">❌ Hard to read</span>'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Pages:</span><span class="metadata-value">${numPages} page${numPages !== 1 ? 's' : ''}</span></div>
            `;
            
            // Keywords display
            const keywordsHtml = keywords.map(k => `<span class="keyword-tag">${escapeHtml(k.word)} (${k.count})</span>`).join('');
            document.getElementById('keywordsList').innerHTML = keywordsHtml || '<p>No keywords detected</p>';
            
            // Links display
            document.getElementById('linksContent').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">Total Links Found:</span><span class="metadata-value">${urls.length}</span></div>
                ${urls.slice(0, 5).map(url => `<div class="metadata-row"><span class="metadata-label">Link:</span><span class="metadata-value" style="font-size:0.7rem; word-break:break-all;">${escapeHtml(url)}</span></div>`).join('')}
                ${urls.length === 0 ? '<div class="metadata-row"><span class="metadata-label">Status:</span><span class="metadata-value"><span class="status-badge status-warning">⚠️ No external links found</span></span></div>' : '<div class="metadata-row"><span class="metadata-label">Status:</span><span class="metadata-value"><span class="status-badge status-pass">✅ ${urls.length} links detected</span></span></div>'}
            `;
            
            // Images analysis
            document.getElementById('imagesContent').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">Estimated Images:</span><span class="metadata-value">${imageCount}</span></div>
                <div class="metadata-row"><span class="metadata-label">Alt Text:</span><span class="metadata-value">${hasImages ? '<span class="status-badge status-warning">⚠️ PDF images may lack alt text</span>' : '<span class="status-badge status-warning">⚠️ No images detected</span>'}</span></div>
                <div class="metadata-row"><span class="metadata-label">Recommendation:</span><span class="metadata-value">Add descriptive alt text to images for better accessibility and SEO</span></div>
            `;
            
            // Headings analysis
            document.getElementById('headingsContent').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">Headings Detected:</span><span class="metadata-value">${headings.length}</span></div>
                ${headings.slice(0, 5).map(h => `<div class="metadata-row"><span class="metadata-label">Heading:</span><span class="metadata-value" style="font-size:0.75rem;">${escapeHtml(h.substring(0, 50))}</span></div>`).join('')}
                ${headings.length === 0 ? '<div class="metadata-row"><span class="metadata-label">Status:</span><span class="metadata-value"><span class="status-badge status-warning">⚠️ No heading structure detected</span></span></div>' : '<div class="metadata-row"><span class="metadata-label">Status:</span><span class="metadata-value"><span class="status-badge status-pass">✅ Heading structure found</span></span></div>'}
                <div class="metadata-row"><span class="metadata-label">Recommendation:</span><span class="metadata-value">Use H1, H2, H3 tags to create a clear document hierarchy</span></div>
            `;
            
            // Document stats
            document.getElementById('documentStats').innerHTML = `
                <div class="metadata-row"><span class="metadata-label">File Name:</span><span class="metadata-value">${escapeHtml(file.name)}</span></div>
                <div class="metadata-row"><span class="metadata-label">File Size:</span><span class="metadata-value">${formatFileSize(file.size)}</span></div>
                <div class="metadata-row"><span class="metadata-label">Total Pages:</span><span class="metadata-value">${numPages}</span></div>
                <div class="metadata-row"><span class="metadata-label">Analysis Date:</span><span class="metadata-value">${new Date().toLocaleString()}</span></div>
                <div class="metadata-row"><span class="metadata-label">Content Density:</span><span class="metadata-value">${Math.round(wordCount / numPages)} words/page</span></div>
            `;
            
            // Generate recommendations
            const recommendations = [];
            if (!metadata.title) recommendations.push({ icon: 'fa-heading', text: 'Add a descriptive title in PDF metadata (File → Properties → Description)' });
            if (metadata.title && metadata.title.length > 60) recommendations.push({ icon: 'fa-heading', text: 'Shorten title to under 60 characters for better search display' });
            if (!metadata.author) recommendations.push({ icon: 'fa-user', text: 'Add author name to improve document credibility' });
            if (!metadata.keywords) recommendations.push({ icon: 'fa-key', text: 'Add relevant keywords in metadata to help search engines categorize your PDF' });
            if (wordCount < 300) recommendations.push({ icon: 'fa-file-alt', text: 'Increase content length to at least 300 words for better SEO' });
            if (wordCount < 150) recommendations.push({ icon: 'fa-file-alt', text: 'Your document is very short. Add more detailed content.' });
            if (readabilityScore < 50) recommendations.push({ icon: 'fa-chart-line', text: 'Improve readability by using shorter sentences and simpler words' });
            if (urls.length === 0) recommendations.push({ icon: 'fa-link', text: 'Add relevant outbound links to authoritative sources' });
            if (keywords.length < 5) recommendations.push({ icon: 'fa-key', text: 'Use more relevant keywords naturally throughout your document' });
            if (numPages === 1 && wordCount < 200) recommendations.push({ icon: 'fa-copy', text: 'Consider adding more pages with valuable content' });
            if (!metadata.subject) recommendations.push({ icon: 'fa-tag', text: 'Add a subject/description in metadata to improve search visibility' });
            if (headings.length === 0) recommendations.push({ icon: 'fa-heading', text: 'Add heading structure (H1, H2, H3) to improve document organization' });
            if (imageCount > 0 && imageCount < 3) recommendations.push({ icon: 'fa-image', text: 'Add more images with descriptive alt text to enhance engagement' });
            
            if (recommendations.length === 0) {
                recommendations.push({ icon: 'fa-star', text: 'Excellent SEO! Your PDF is well optimized for search engines.' });
            }
            
            const recList = document.getElementById('recommendations');
            recList.innerHTML = recommendations.map(rec => `
                <li class="recommendation-item">
                    <div class="rec-icon"><i class="fas ${rec.icon}"></i></div>
                    <div class="rec-text">${rec.text}</div>
                </li>
            `).join('');
            
            currentAnalysis = { 
                fileName: file.name, 
                fileSize: file.size,
                fileSizeFormatted: formatFileSize(file.size),
                metadata, 
                wordCount, 
                charCount,
                readabilityScore, 
                keywords, 
                urls, 
                numPages,
                headings,
                imageCount,
                contentDensity: Math.round(wordCount / numPages),
                scores: { 
                    overall: overallScore, 
                    metadata: metadataScore, 
                    content: contentScore, 
                    keyword: keywordScore, 
                    link: linkScore,
                    image: imageScore,
                    heading: headingScore
                }, 
                recommendations,
                analysisDate: new Date().toISOString(),
                analysisDateFormatted: new Date().toLocaleString()
            };
            
            showLoading(false);
            document.getElementById('uploadSection').classList.add('hidden');
            document.getElementById('resultsDashboard').classList.remove('hidden');
            showToast('✅ SEO analysis complete!', 'success');
            
        } catch (error) {
            console.error('Analysis error:', error);
            showLoading(false);
            showToast('Error analyzing PDF: ' + error.message, 'error');
        }
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    function exportAsJSON() {
        if (!currentAnalysis) {
            showToast('No analysis to export', 'error');
            return;
        }
        const dataStr = JSON.stringify(currentAnalysis, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_seo_report_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('JSON report exported!', 'success');
    }
    
    function exportAsTXT() {
        if (!currentAnalysis) {
            showToast('No analysis to export', 'error');
            return;
        }
        
        // Build TXT content
        let txtContent = '';
        
        // Header
        txtContent += '=' .repeat(70) + '\n';
        txtContent += '                    PDF SEO ANALYSIS REPORT\n';
        txtContent += '=' .repeat(70) + '\n\n';
        
        // File Information
        txtContent += '📄 FILE INFORMATION\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `File Name: ${currentAnalysis.fileName}\n`;
        txtContent += `File Size: ${currentAnalysis.fileSizeFormatted}\n`;
        txtContent += `Pages: ${currentAnalysis.numPages}\n`;
        txtContent += `Analysis Date: ${currentAnalysis.analysisDateFormatted}\n\n`;
        
        // Overall Score
        txtContent += '⭐ OVERALL SEO SCORE\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `Score: ${currentAnalysis.scores.overall}/100\n`;
        
        // Score Breakdown
        let scoreBar = '';
        if (currentAnalysis.scores.overall >= 80) scoreBar = 'Excellent 🏆';
        else if (currentAnalysis.scores.overall >= 60) scoreBar = 'Good ✅';
        else if (currentAnalysis.scores.overall >= 40) scoreBar = 'Average ⚠️';
        else scoreBar = 'Poor ❌';
        txtContent += `Status: ${scoreBar}\n\n`;
        
        // Score Breakdown
        txtContent += '📊 SCORE BREAKDOWN\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `Metadata Score:      ${currentAnalysis.scores.metadata}/100\n`;
        txtContent += `Content Quality:     ${currentAnalysis.scores.content}/100\n`;
        txtContent += `Keywords Score:      ${currentAnalysis.scores.keyword}/100\n`;
        txtContent += `Links Score:         ${currentAnalysis.scores.link}/100\n`;
        txtContent += `Images Score:        ${currentAnalysis.scores.image}/100\n`;
        txtContent += `Heading Structure:   ${currentAnalysis.scores.heading}/100\n\n`;
        
        // Metadata Information
        txtContent += '📋 METADATA INFORMATION\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `Title:    ${currentAnalysis.metadata.title || 'Not specified'}\n`;
        txtContent += `Author:   ${currentAnalysis.metadata.author || 'Not specified'}\n`;
        txtContent += `Subject:  ${currentAnalysis.metadata.subject || 'Not specified'}\n`;
        txtContent += `Keywords: ${currentAnalysis.metadata.keywords || 'Not specified'}\n`;
        txtContent += `Creator:  ${currentAnalysis.metadata.creator || 'Unknown'}\n`;
        txtContent += `Producer: ${currentAnalysis.metadata.producer || 'Unknown'}\n\n`;
        
        // Content Statistics
        txtContent += '📝 CONTENT STATISTICS\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `Word Count:      ${currentAnalysis.wordCount.toLocaleString()} words\n`;
        txtContent += `Character Count: ${currentAnalysis.charCount.toLocaleString()} chars\n`;
        txtContent += `Readability:     ${currentAnalysis.readabilityScore}/100\n`;
        txtContent += `Content Density: ${currentAnalysis.contentDensity} words/page\n\n`;
        
        // Top Keywords
        txtContent += '🔑 TOP KEYWORDS\n';
        txtContent += '-'.repeat(50) + '\n';
        currentAnalysis.keywords.slice(0, 15).forEach((kw, idx) => {
            txtContent += `${(idx + 1).toString().padStart(2)}. ${kw.word.padEnd(20)} (${kw.count} times)\n`;
        });
        txtContent += '\n';
        
        // Links Found
        txtContent += '🔗 LINKS FOUND\n';
        txtContent += '-'.repeat(50) + '\n';
        if (currentAnalysis.urls.length > 0) {
            currentAnalysis.urls.slice(0, 10).forEach((url, idx) => {
                txtContent += `${idx + 1}. ${url}\n`;
            });
            if (currentAnalysis.urls.length > 10) {
                txtContent += `... and ${currentAnalysis.urls.length - 10} more\n`;
            }
        } else {
            txtContent += 'No external links found in this PDF.\n';
        }
        txtContent += '\n';
        
        // Images Analysis
        txtContent += '🖼️ IMAGES ANALYSIS\n';
        txtContent += '-'.repeat(50) + '\n';
        txtContent += `Estimated Images: ${currentAnalysis.imageCount}\n`;
        txtContent += `Alt Text Status: ${currentAnalysis.imageCount > 0 ? 'Images detected but may lack alt text' : 'No images detected'}\n\n`;
        
        // Heading Structure
        txtContent += '📑 HEADING STRUCTURE\n';
        txtContent += '-'.repeat(50) + '\n';
        if (currentAnalysis.headings.length > 0) {
            currentAnalysis.headings.slice(0, 5).forEach((heading, idx) => {
                txtContent += `${idx + 1}. ${heading}\n`;
            });
        } else {
            txtContent += 'No heading structure detected. Consider adding H1, H2, H3 tags.\n';
        }
        txtContent += '\n';
        
        // SEO Recommendations
        txtContent += '💡 SEO RECOMMENDATIONS\n';
        txtContent += '-'.repeat(50) + '\n';
        currentAnalysis.recommendations.forEach((rec, idx) => {
            txtContent += `${idx + 1}. ${rec.text}\n`;
        });
        txtContent += '\n';
        
        // Footer
        txtContent += '=' .repeat(70) + '\n';
        txtContent += 'Generated by PDF SEO Analyzer | All processing is local and private\n';
        txtContent += '=' .repeat(70) + '\n';
        
        // Download TXT file
        const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf_seo_report_${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('TXT report exported!', 'success');
    }
    
    function resetTool() {
        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('resultsDashboard').classList.add('hidden');
        document.getElementById('pdfInput').value = '';
        currentAnalysis = null;
        if (chart) {
            chart.destroy();
            chart = null;
        }
    }
    
    // Event listeners
    document.getElementById('browseBtn').addEventListener('click', () => document.getElementById('pdfInput').click());
    document.getElementById('pdfInput').addEventListener('change', (e) => { 
        if (e.target.files && e.target.files[0]) {
            if (e.target.files[0].type === 'application/pdf') {
                analyzePDF(e.target.files[0]);
            } else {
                showToast('Please select a valid PDF file', 'error');
            }
        }
    });
    document.getElementById('exportJsonBtn').addEventListener('click', exportAsJSON);
    document.getElementById('exportTxtBtn').addEventListener('click', exportAsTXT);
    document.getElementById('newAnalysisBtn').addEventListener('click', resetTool);
    
    // Drag and drop
    const dropArea = document.getElementById('uploadSection');
    dropArea.addEventListener('dragover', (e) => { 
        e.preventDefault(); 
        dropArea.classList.add('dragover'); 
    });
    dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
    dropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dropArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            analyzePDF(file);
        } else {
            showToast('Please drop a valid PDF file', 'error');
        }
    });
    
    showToast('📄 Upload a PDF to analyze its SEO performance', 'info', 5000);