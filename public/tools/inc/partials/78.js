// Configure PDF.js worker (CDN)
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

    // DOM elements
    const pdfAInput = document.getElementById('pdfAInput');
    const pdfBInput = document.getElementById('pdfBInput');
    const fileAStatus = document.getElementById('fileAStatus');
    const fileBStatus = document.getElementById('fileBStatus');
    const checkBtn = document.getElementById('checkBtn');
    const resetBtn = document.getElementById('resetBtn');
    const resultsContainer = document.getElementById('resultsContainer');

    // Store extracted text & file names
    let pdfAText = "";
    let pdfBText = "";
    let pdfAName = "";
    let pdfBName = "";
    let pdfALoaded = false;
    let pdfBLoaded = false;

    // Helper: extract text from PDF file using pdf.js
    async function extractTextFromPDF(file) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";
        // Iterate all pages
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += " " + pageText;
        }
        // Clean & normalize: collapse whitespace, trim, keep sentences structure
        fullText = fullText.replace(/\s+/g, ' ').trim();
        return fullText;
    }

    // Update file status UI
    pdfAInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) {
            pdfAText = ""; pdfAName = ""; pdfALoaded = false;
            fileAStatus.innerHTML = "⚠️ No file selected";
            return;
        }
        pdfAName = file.name;
        fileAStatus.innerHTML = `📄 ${pdfAName} — loading...`;
        try {
            pdfAText = await extractTextFromPDF(file);
            pdfALoaded = true;
            const wordCount = pdfAText.split(/\s+/).filter(w => w.length > 0).length;
            fileAStatus.innerHTML = `✅ "${pdfAName}" — ${wordCount} words extracted`;
        } catch (err) {
            console.error(err);
            pdfALoaded = false;
            pdfAText = "";
            fileAStatus.innerHTML = `❌ Error reading PDF: ${err.message}`;
        }
    });

    pdfBInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) {
            pdfBText = ""; pdfBName = ""; pdfBLoaded = false;
            fileBStatus.innerHTML = "⚠️ No file selected";
            return;
        }
        pdfBName = file.name;
        fileBStatus.innerHTML = `📄 ${pdfBName} — loading...`;
        try {
            pdfBText = await extractTextFromPDF(file);
            pdfBLoaded = true;
            const wordCount = pdfBText.split(/\s+/).filter(w => w.length > 0).length;
            fileBStatus.innerHTML = `✅ "${pdfBName}" — ${wordCount} words extracted`;
        } catch (err) {
            console.error(err);
            pdfBLoaded = false;
            pdfBText = "";
            fileBStatus.innerHTML = `❌ Error reading PDF: ${err.message}`;
        }
    });

    // Helper: split text into sentences (basic but robust)
    function splitIntoSentences(text) {
        // Improved sentence split: ., !, ? followed by space or end-of-string.
        // Also handle abbreviations etc, but for plagiarism detection it's acceptable.
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
        if (sentences.length === 0 && text.trim().length > 0) {
            // If no punctuation, treat whole as one sentence
            return [text.trim()];
        }
        return sentences.map(s => s.trim()).filter(s => s.length > 0);
    }

    // Normalize text: lower case, remove punctuation except spaces, collapse spaces
    function normalizeForComparison(str) {
        return str.toLowerCase()
            .replace(/[^\w\s]/g, ' ')   // remove punctuation, keep letters/numbers/spaces
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Generate n-grams (word-level) from a sentence (array of words)
    function getNGrams(words, n) {
        const grams = [];
        for (let i = 0; i <= words.length - n; i++) {
            grams.push(words.slice(i, i + n).join(' '));
        }
        return grams;
    }

    // Core similarity & duplicate detection between two texts
    // Returns array of match objects: { sentenceA, sentenceB, similarityScore, overlapPhrase }
    function findDuplicateContent(textA, textB, minWordLen = 4, minSimilarity = 0.65) {
        const sentencesA = splitIntoSentences(textA);
        const sentencesB = splitIntoSentences(textB);
        
        const matches = [];
        
        // Pre-process sentences: store normalized versions and word arrays
        const processedA = sentencesA.map(sent => {
            const norm = normalizeForComparison(sent);
            const words = norm.split(/\s+/).filter(w => w.length > 0);
            return { original: sent, normalized: norm, words, wordCount: words.length };
        }).filter(item => item.wordCount >= minWordLen);
        
        const processedB = sentencesB.map(sent => {
            const norm = normalizeForComparison(sent);
            const words = norm.split(/\s+/).filter(w => w.length > 0);
            return { original: sent, normalized: norm, words, wordCount: words.length };
        }).filter(item => item.wordCount >= minWordLen);
        
        // For each sentence in A, find best match in B using Jaccard / n-gram overlap
        for (let i = 0; i < processedA.length; i++) {
            const sentA = processedA[i];
            let bestMatch = null;
            let bestScore = 0;
            
            for (let j = 0; j < processedB.length; j++) {
                const sentB = processedB[j];
                // Compute n-gram similarity (bigram + trigram weighted)
                const setAWords = new Set(sentA.words);
                const setBWords = new Set(sentB.words);
                // Jaccard index on words for baseline
                const intersection = new Set([...setAWords].filter(x => setBWords.has(x)));
                const union = new Set([...setAWords, ...setBWords]);
                const jaccard = union.size === 0 ? 0 : intersection.size / union.size;
                
                // n-gram overlap: bigrams + trigrams for more accurate phrase matching
                const bigramsA = getNGrams(sentA.words, 2);
                const bigramsB = getNGrams(sentB.words, 2);
                const trigramsA = getNGrams(sentA.words, 3);
                const trigramsB = getNGrams(sentB.words, 3);
                
                const setBigA = new Set(bigramsA);
                const setBigB = new Set(bigramsB);
                const setTriA = new Set(trigramsA);
                const setTriB = new Set(trigramsB);
                
                const bigramOverlap = setBigA.size + setBigB.size === 0 ? 0 : 
                    (new Set([...setBigA].filter(x => setBigB.has(x))).size * 2) / (setBigA.size + setBigB.size);
                const trigramOverlap = setTriA.size + setTriB.size === 0 ? 0 :
                    (new Set([...setTriA].filter(x => setTriB.has(x))).size * 2) / (setTriA.size + setTriB.size);
                
                // Combined similarity: jaccard (40%) + bigram (30%) + trigram (30%)
                let combined = (jaccard * 0.4) + (bigramOverlap * 0.3) + (trigramOverlap * 0.3);
                // Also boost if one sentence contains the other significantly
                const shorter = sentA.words.length < sentB.words.length ? sentA.words : sentB.words;
                const longer = sentA.words.length >= sentB.words.length ? sentA.words : sentB.words;
                let containScore = 0;
                if (shorter.length >= 3) {
                    const shortStr = shorter.join(' ');
                    const longStr = longer.join(' ');
                    if (longStr.includes(shortStr)) containScore = 0.25;
                }
                combined = Math.min(1.0, combined + containScore);
                
                if (combined > bestScore && combined >= minSimilarity) {
                    bestScore = combined;
                    // extract overlapping phrase sample: get the longest common word sequence (preview)
                    let overlapSample = "";
                    const commonBigrams = bigramsA.filter(bg => setBigB.has(bg));
                    if (commonBigrams.length > 0) overlapSample = commonBigrams[0];
                    else if (intersection.size > 0) overlapSample = Array.from(intersection).slice(0, 3).join(' ');
                    else overlapSample = sentA.words.slice(0, 5).join(' ');
                    
                    bestMatch = {
                        sentenceA: sentA.original,
                        sentenceB: sentB.original,
                        similarityScore: combined,
                        overlapPhrase: overlapSample.length > 60 ? overlapSample.slice(0,60)+"..." : overlapSample
                    };
                }
            }
            
            if (bestMatch && bestMatch.similarityScore >= minSimilarity) {
                // Avoid duplicate matches: if similar pair already exists (approx), but we push each A->best B.
                // To reduce redundancy we keep but it's fine.
                matches.push(bestMatch);
            }
        }
        
        // Deduplicate matches based on sentence pair hashes (avoid near-identical pairs from both sides)
        const uniqueMatches = [];
        const pairKeySet = new Set();
        for (const match of matches) {
            const keyA = match.sentenceA.substring(0, 60) + "|" + match.sentenceB.substring(0, 60);
            if (!pairKeySet.has(keyA)) {
                pairKeySet.add(keyA);
                uniqueMatches.push(match);
            }
        }
        
        // Sort by highest similarity
        uniqueMatches.sort((a,b) => b.similarityScore - a.similarityScore);
        return uniqueMatches;
    }
    
    // Compute global similarity score (weighted average of top matches)
    function computeGlobalScore(matches, totalSentencesA, totalSentencesB) {
        if (matches.length === 0) return 0;
        let weightedSum = 0;
        for (let m of matches) {
            weightedSum += m.similarityScore;
        }
        let rawAvg = weightedSum / matches.length;
        // Normalize by coverage: how many unique matches relative to total sentences in smaller doc
        let coverage = Math.min(1.0, (matches.length / Math.max(1, Math.min(totalSentencesA, totalSentencesB))) * 1.2);
        let finalScore = Math.min(100, Math.round((rawAvg * 0.7 + coverage * 0.3) * 100));
        return finalScore;
    }
    
    // Render results inside container
    function renderResults(matches, globalPercent, docAName, docBName, textA, textB) {
        if (!matches || matches.length === 0) {
            resultsContainer.innerHTML = `
                <div class="empty-state" style="background:#f1f8e9; border-radius:2rem;">
                    ✅ No significant duplicate content found! <br>
                    The documents appear to have low textual overlap (below threshold). <br>
                    <span style="font-size:0.8rem;">✔️ Plagiarism risk: Low</span>
                </div>
            `;
            return;
        }
        
        const totalSentencesA = splitIntoSentences(textA).length;
        const totalSentencesB = splitIntoSentences(textB).length;
        
        let verdictText = "";
        if (globalPercent >= 70) verdictText = "⚠️ High Plagiarism Risk — Substantial overlap detected";
        else if (globalPercent >= 40) verdictText = "🟠 Moderate Similarity — Review highlighted sections";
        else verdictText = "🟢 Low Similarity — Some phrases match but overall distinct";
        
        let matchHtml = `<div class="similarity-card">
                            <div><strong>📊 Global Similarity Index</strong><br><span class="score">${globalPercent}%</span></div>
                            <div class="verdict">${verdictText}</div>
                            <div><span class="badge">🔎 ${matches.length} matching segments</span></div>
                        </div>
                        <div class="match-list">`;
        
        for (let idx = 0; idx < Math.min(matches.length, 35); idx++) {
            const m = matches[idx];
            const percentMatch = Math.round(m.similarityScore * 100);
            matchHtml += `
                <div class="match-item">
                    <div class="match-header">
                        <span>📌 Match #${idx+1} · Similarity: ${percentMatch}%</span>
                        <span class="match-percent">⛓️ overlap: "${escapeHtml(m.overlapPhrase)}"</span>
                    </div>
                    <div style="margin-bottom: 8px;"><strong style="color:#2563eb;">📖 From Document A:</strong></div>
                    <div class="text-preview">${escapeHtml(m.sentenceA.length > 280 ? m.sentenceA.substring(0,280)+'…' : m.sentenceA)}</div>
                    <div style="margin: 12px 0 6px 0;"><strong style="color:#b45309;">📖 From Document B:</strong></div>
                    <div class="text-preview">${escapeHtml(m.sentenceB.length > 280 ? m.sentenceB.substring(0,280)+'…' : m.sentenceB)}</div>
                </div>
            `;
        }
        if (matches.length > 35) matchHtml += `<div style="text-align:center; padding:1rem;">... and ${matches.length-35} more matches (scroll to review)</div>`;
        matchHtml += `</div>`;
        resultsContainer.innerHTML = matchHtml;
    }
    
    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
            return c;
        });
    }
    
    // Main check action
    async function performCheck() {
        if (!pdfALoaded || !pdfBLoaded || !pdfAText.trim() || !pdfBText.trim()) {
            resultsContainer.innerHTML = `<div class="empty-state" style="background:#ffe8e8;">❌ Please load both PDF files (valid PDF content). Wait for extraction to complete.</div>`;
            return;
        }
        
        if (pdfAText.length < 50 || pdfBText.length < 50) {
            resultsContainer.innerHTML = `<div class="empty-state" style="background:#fff3e0;">⚠️ Extracted text is very short. Ensure PDF contains readable text (not scanned images).</div>`;
            return;
        }
        
        resultsContainer.innerHTML = `<div class="empty-state" style="background:#eef2ff;">🔍 Analyzing documents for duplicate content... This may take a moment.</div>`;
        
        // Small delay to allow UI refresh
        await new Promise(r => setTimeout(r, 10));
        
        // Find duplicate matches (min word length 4, similarity threshold 0.55 for sensitive detection)
        const matches = findDuplicateContent(pdfAText, pdfBText, 4, 0.55);
        
        // Compute global score based on matches quality
        const sentencesACount = splitIntoSentences(pdfAText).filter(s => s.split(/\s+/).length >= 4).length;
        const sentencesBCount = splitIntoSentences(pdfBText).filter(s => s.split(/\s+/).length >= 4).length;
        const globalScore = computeGlobalScore(matches, sentencesACount, sentencesBCount);
        
        renderResults(matches, globalScore, pdfAName || "Document A", pdfBName || "Document B", pdfAText, pdfBText);
    }
    
    // Reset everything
    function resetAll() {
        pdfAInput.value = "";
        pdfBInput.value = "";
        pdfAText = "";
        pdfBText = "";
        pdfALoaded = false;
        pdfBLoaded = false;
        pdfAName = "";
        pdfBName = "";
        fileAStatus.innerHTML = "⚡ No file selected";
        fileBStatus.innerHTML = "⚡ No file selected";
        resultsContainer.innerHTML = `<div class="empty-state">📌 Ready to analyze. Select two PDFs and click "Check Plagiarism". <br> Identical or highly similar sentences/phrases will be flagged.</div>`;
    }
    
    checkBtn.addEventListener('click', performCheck);
    resetBtn.addEventListener('click', resetAll);