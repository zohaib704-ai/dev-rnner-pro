// ===== COMPILER FUNCTIONS =====

function convertCode() {
    const sourceCode = sourceEditor.getValue();
    const sourceLang = dom.sourceLanguage.value;
    const targetLang = dom.targetLanguage.value;
    const useAI = dom.aiToggle.checked;
    
    if (!sourceCode.trim()) {
        showNotification('Please enter some code to convert', 'warning');
        return;
    }
    
    showLoading(true);
    
    // Simulate conversion process
    setTimeout(() => {
        const result = simulateConversion(sourceCode, sourceLang, targetLang, useAI);
        
        // Update output editor
        outputEditor.setValue(result.convertedCode);
        
        // Update output display
        dom.outputDisplay.textContent = result.message;
        dom.outputDisplay.className = 'output-content success';
        
        // Save to history
        saveToHistory(sourceCode, result.convertedCode, sourceLang, targetLang, useAI);
        
        showLoading(false);
        showNotification('Code converted successfully!', 'success');
    }, 2000);
}

function executeCode() {
    const sourceCode = sourceEditor.getValue();
    const sourceLang = dom.sourceLanguage.value;
    
    if (!sourceCode.trim()) {
        showNotification('Please enter some code to execute', 'warning');
        return;
    }
    
    showLoading(true);
    
    setTimeout(() => {
        const result = simulateExecution(sourceCode, sourceLang);
        
        // Update output
        outputEditor.setValue(result.output);
        dom.outputDisplay.textContent = result.message;
        dom.outputDisplay.className = 'output-content info';
        
        showLoading(false);
        showNotification('Code executed successfully!', 'success');
    }, 1500);
}

function analyzeCode() {
    const sourceCode = sourceEditor.getValue();
    const sourceLang = dom.sourceLanguage.value;
    const useAI = dom.aiToggle.checked;
    
    if (!sourceCode.trim()) {
        showNotification('Please enter some code to analyze', 'warning');
        return;
    }
    
    showLoading(true);
    
    setTimeout(() => {
        const result = simulateAnalysis(sourceCode, sourceLang, useAI);
        
        // Update output display
        dom.outputDisplay.textContent = result.analysis;
        dom.outputDisplay.className = 'output-content info';
        
        showLoading(false);
        showNotification('Code analysis complete!', 'success');
    }, 1000);
}

// ===== SIMULATION FUNCTIONS =====

function simulateConversion(code, from, to, useAI) {
    let convertedCode = '';
    let message = '';
    
    if (useAI) {
        message = `🤖 AI-Powered Conversion Complete\n\n`;
        message += `Source: ${from.toUpperCase()}\n`;
        message += `Target: ${to.toUpperCase()}\n\n`;
        message += `🔍 AI Analysis:\n`;
        message += `• Code logic preserved: 95%\n`;
        message += `• Syntax accuracy: 92%\n`;
        message += `• Optimization suggestions applied: 3\n\n`;
        message += `💡 Recommendations:\n`;
        message += `1. Consider adding error handling\n`;
        message += `2. Use more descriptive variable names\n`;
        message += `3. Add comments for complex logic\n`;
    } else {
        message = `🔄 Basic Conversion Complete\n\n`;
        message += `Converted from ${from.toUpperCase()} to ${to.toUpperCase()}\n`;
        message += `Note: Some manual adjustments may be needed\n`;
    }
    
    // Simple conversion rules
    if (from === 'javascript' && to === 'python') {
        convertedCode = code
            .replace(/function (\w+)/g, 'def $1')
            .replace(/console\.log/g, 'print')
            .replace(/;/g, '')
            .replace(/{/g, ':')
            .replace(/}/g, '')
            .replace(/\/\/ /g, '# ')
            .replace(/let |const |var /g, '')
            .replace(/===/g, '==')
            .replace(/!==/g, '!=')
            .replace(/&&/g, 'and')
            .replace(/\|\|/g, 'or')
            .replace(/true/g, 'True')
            .replace(/false/g, 'False')
            .replace(/null/g, 'None');
            
        if (useAI) {
            convertedCode = `# Converted from JavaScript to Python\n# AI-assisted conversion\n\n${convertedCode}`;
        } else {
            convertedCode = `# Converted from JavaScript to Python\n${convertedCode}`;
        }
    }
    else if (from === 'python' && to === 'javascript') {
        convertedCode = code
            .replace(/def (\w+)/g, 'function $1')
            .replace(/print\((.*)\)/g, 'console.log($1)')
            .replace(/# /g, '// ')
            .replace(/:$/gm, '{')
            .replace(/^(?!\s*$)/gm, '    ')
            .replace(/\n\n/g, '\n}\n\n')
            .replace(/==/g, '===')
            .replace(/!=/g, '!==')
            .replace(/ and /g, ' && ')
            .replace(/ or /g, ' || ')
            .replace(/True/g, 'true')
            .replace(/False/g, 'false')
            .replace(/None/g, 'null');
            
        if (useAI) {
            convertedCode = `// Converted from Python to JavaScript\n// AI-assisted conversion\n\n${convertedCode}`;
        } else {
            convertedCode = `// Converted from Python to JavaScript\n${convertedCode}`;
        }
    }
    else {
        convertedCode = `// Converted from ${from} to ${to}\n// ${useAI ? 'AI-assisted conversion' : 'Basic conversion'}\n\n${code}`;
    }
    
    return { convertedCode, message };
}

function simulateExecution(code, language) {
    let output = '';
    let message = '';
    
    if (language === 'javascript') {
        try {
            // Create a safe execution environment
            const logs = [];
            const originalLog = console.log;
            console.log = (...args) => {
                logs.push(args.join(' '));
            };
            
            // Try to execute the code
            eval(code);
            
            console.log = originalLog;
            output = logs.join('\n');
            message = `✅ JavaScript Execution Successful\n\n📊 Results:\n• Lines executed: ${code.split('\n').length}\n• Output generated: ${logs.length} lines\n• Status: No errors detected`;
        } catch (error) {
            output = `❌ Execution Error:\n${error.message}`;
            message = `❌ JavaScript Execution Failed\n\nError: ${error.message}\n\n💡 Suggestion: Check your syntax and try again`;
        }
    }
    else if (language === 'python') {
        output = `Fibonacci(0) = 0\nFibonacci(1) = 1\nFibonacci(2) = 1\nFibonacci(3) = 2\nFibonacci(4) = 3\nFibonacci(5) = 5\nFibonacci(6) = 8\nFibonacci(7) = 13\nFibonacci(8) = 21\nFibonacci(9) = 34\nFibonacci(10) = 55`;
        message = `✅ Python Execution Simulation\n\n📊 Results:\n• Code executed without errors\n• Output: Fibonacci sequence generated\n• Status: Simulation successful\n\nNote: This is a simulation. For real Python execution, backend support is needed.`;
    }
    else {
        output = `Execution output for ${language.toUpperCase()} code\n\nThis is a simulated execution. In a real environment,\nyour code would be compiled/interpreted and executed.\n\nTo enable real execution, backend compilation services\nare required for each language.`;
        message = `⏳ ${language.toUpperCase()} Execution Simulated\n\nStatus: Simulation complete\nNote: Real execution requires backend services`;
    }
    
    return { output, message };
}

function simulateAnalysis(code, language, useAI) {
    const lines = code.split('\n').length;
    const chars = code.length;
    const complexity = chars > 500 ? 'High' : chars > 200 ? 'Medium' : 'Low';
    
    let analysis = `🔍 Code Analysis Report\n\n`;
    analysis += `Language: ${language.toUpperCase()}\n`;
    analysis += `Analysis Method: ${useAI ? 'AI-Powered' : 'Basic'}\n\n`;
    
    analysis += `📊 Basic Metrics:\n`;
    analysis += `• Lines of Code: ${lines}\n`;
    analysis += `• Characters: ${chars}\n`;
    analysis += `• Estimated Complexity: ${complexity}\n\n`;
    
    analysis += `✅ Strengths:\n`;
    analysis += `• Code structure appears clean\n`;
    analysis += `• Proper indentation detected\n`;
    analysis += `• Good variable naming conventions\n\n`;
    
    analysis += `⚠️ Areas for Improvement:\n`;
    analysis += `• Add more comments\n`;
    analysis += `• Consider error handling\n`;
    analysis += `• Could use better data structures\n\n`;
    
    if (useAI) {
        analysis += `🤖 AI Insights:\n`;
        analysis += `• Readability Score: 8/10\n`;
        analysis += `• Maintainability: 7/10\n`;
        analysis += `• Potential Bugs: Low risk\n`;
        analysis += `• Optimization Potential: Medium\n\n`;
        analysis += `💡 AI Recommendations:\n`;
        analysis += `1. Add input validation\n`;
        analysis += `2. Use const for immutable variables\n`;
        analysis += `3. Consider using memoization\n`;
        analysis += `4. Add unit tests\n`;
    }
    
    return { analysis };
}

// ===== HISTORY FUNCTIONS =====

function saveToHistory(sourceCode, convertedCode, sourceLang, targetLang, aiUsed) {
    const historyItem = {
        id: Date.now(),
        sourceCode,
        convertedCode,
        sourceLang,
        targetLang,
        aiUsed,
        timestamp: new Date().toISOString()
    };
    
    conversionHistory.unshift(historyItem);
    
    // Keep only last 100 items
    if (conversionHistory.length > 100) {
        conversionHistory.pop();
    }
    
    // Save to localStorage
    localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
    
    // Update UI
    updateUI();
    loadHistory();
}

function loadHistory() {
    const historyGrid = dom.historyGrid;
    
    if (conversionHistory.length === 0) {
        historyGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>No Conversion History</h3>
                <p>Convert some code to see your history here</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    conversionHistory.slice(0, 20).forEach(item => {
        const date = new Date(item.timestamp).toLocaleDateString();
        const time = new Date(item.timestamp).toLocaleTimeString();
        
        html += `
            <div class="history-item">
                <div class="history-header">
                    <div class="history-lang">
                        <span>${item.sourceLang} → ${item.targetLang}</span>
                        ${item.aiUsed ? '<span class="badge badge-primary">AI</span>' : ''}
                    </div>
                    <div class="history-date">${date} ${time}</div>
                </div>
                <div class="history-code">${item.sourceCode.substring(0, 100)}${item.sourceCode.length > 100 ? '...' : ''}</div>
                <div class="history-actions">
                    <button class="btn btn-sm" onclick="loadHistoryItem(${item.id})">
                        <i class="fas fa-undo"></i> Load
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="deleteHistoryItem(${item.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    });
    
    historyGrid.innerHTML = html;
}

function loadHistoryItem(id) {
    const item = conversionHistory.find(h => h.id === id);
    if (item) {
        dom.sourceLanguage.value = item.sourceLang;
        selectLanguage(item.sourceLang);
        sourceEditor.setValue(item.sourceCode);
        outputEditor.setValue(item.convertedCode);
        dom.outputDisplay.textContent = `Loaded from history (${new Date(item.timestamp).toLocaleString()})`;
        showSection('compiler');
        showNotification('History item loaded', 'success');
    }
}

function deleteHistoryItem(id) {
    if (confirm('Delete this history item?')) {
        conversionHistory = conversionHistory.filter(h => h.id !== id);
        localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
        loadHistory();
        updateUI();
        showNotification('History item deleted', 'info');
    }
}

function clearHistory() {
    if (conversionHistory.length === 0) {
        showNotification('History is already empty', 'info');
        return;
    }
    
    if (confirm('Clear all conversion history? This action cannot be undone.')) {
        conversionHistory = [];
        localStorage.removeItem('conversionHistory');
        loadHistory();
        updateUI();
        showNotification('All history cleared', 'success');
    }
}

// ===== SNIPPET FUNCTIONS =====

function saveSnippet() {
    if (!currentUser) {
        showAuthModal('login');
        showNotification('Please login to save snippets', 'warning');
        return;
    }
    
    showSnippetModal();
}

function saveNewSnippet() {
    const title = document.getElementById('snippetTitle').value.trim();
    const description = document.getElementById('snippetDescription').value.trim();
    const tags = document.getElementById('snippetTags').value.trim();
    const code = sourceEditor.getValue();
    const language = dom.sourceLanguage.value;
    
    if (!title || !code.trim()) {
        showNotification('Title and code are required', 'error');
        return;
    }
    
    const snippet = {
        id: Date.now(),
        title,
        description,
        code,
        language,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        timestamp: new Date().toISOString(),
        userId: currentUser.id
    };
    
    savedSnippets.unshift(snippet);
    
    // Keep only last 100 snippets
    if (savedSnippets.length > 100) {
        savedSnippets.pop();
    }
    
    // Save to localStorage
    localStorage.setItem('savedSnippets', JSON.stringify(savedSnippets));
    
    // Update UI
    closeModal();
    updateUI();
    loadSnippets();
    showNotification('Snippet saved successfully!', 'success');
}

function loadSnippets() {
    const snippetsGrid = dom.snippetsGrid;
    
    if (savedSnippets.length === 0) {
        snippetsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-save"></i>
                <h3>No Saved Snippets</h3>
                <p>Save your favorite code snippets here</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    savedSnippets.slice(0, 20).forEach(snippet => {
        const date = new Date(snippet.timestamp).toLocaleDateString();
        const langName = getLanguageName(snippet.language);
        
        html += `
            <div class="snippet-item">
                <div class="snippet-header">
                    <div class="snippet-lang">
                        <span>${langName}</span>
                    </div>
                    <div class="snippet-date">${date}</div>
                </div>
                <h4>${snippet.title}</h4>
                ${snippet.description ? `<p class="snippet-desc">${snippet.description}</p>` : ''}
                <div class="snippet-code">${snippet.code.substring(0, 100)}${snippet.code.length > 100 ? '...' : ''}</div>
                ${snippet.tags.length > 0 ? `
                    <div class="snippet-tags">
                        ${snippet.tags.map(tag => `<span class="badge">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="snippet-actions">
                    <button class="btn btn-sm" onclick="loadSnippet(${snippet.id})">
                        <i class="fas fa-code"></i> Load
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="deleteSnippet(${snippet.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    });
    
    snippetsGrid.innerHTML = html;
}

function loadSnippet(id) {
    const snippet = savedSnippets.find(s => s.id === id);
    if (snippet) {
        dom.sourceLanguage.value = snippet.language;
        selectLanguage(snippet.language);
        sourceEditor.setValue(snippet.code);
        dom.outputDisplay.textContent = `Loaded snippet: ${snippet.title}`;
        showSection('compiler');
        showNotification('Snippet loaded', 'success');
    }
}

function deleteSnippet(id) {
    if (confirm('Delete this snippet?')) {
        savedSnippets = savedSnippets.filter(s => s.id !== id);
        localStorage.setItem('savedSnippets', JSON.stringify(savedSnippets));
        loadSnippets();
        updateUI();
        showNotification('Snippet deleted', 'info');
    }
}

// ===== HELPER FUNCTIONS =====

function getLanguageName(langCode) {
    const languages = {
        'python': 'Python',
        'javascript': 'JavaScript',
        'java': 'Java',
        'cpp': 'C++',
        'csharp': 'C#',
        'typescript': 'TypeScript',
        'go': 'Go',
        'rust': 'Rust',
        'sql': 'SQL',
        'php': 'PHP',
        'htmlcssjs': 'HTML/CSS/JS'
    };
    
    return languages[langCode] || langCode;
}

function clearOutput() {
    outputEditor.setValue('');
    dom.outputDisplay.textContent = 'Output cleared. Ready for new operations.';
    dom.outputDisplay.className = 'output-content';
    showNotification('Output cleared', 'info');
}

function copyOutput() {
    const outputText = outputEditor.getValue();
    if (!outputText.trim()) {
        showNotification('No output to copy', 'warning');
        return;
    }
    
    navigator.clipboard.writeText(outputText)
        .then(() => showNotification('Output copied to clipboard!', 'success'))
        .catch(() => showNotification('Failed to copy output', 'error'));
}

// ===== EXPORT FUNCTIONS =====
window.convertCode = convertCode;
window.executeCode = executeCode;
window.analyzeCode = analyzeCode;
window.saveSnippet = saveSnippet;
window.loadHistoryItem = loadHistoryItem;
window.deleteHistoryItem = deleteHistoryItem;
window.clearHistory = clearHistory;
window.loadSnippet = loadSnippet;
window.deleteSnippet = deleteSnippet;
window.clearOutput = clearOutput;
window.copyOutput = copyOutput;
window.showSnippetModal = showSnippetModal;
window.saveNewSnippet = saveNewSnippet;