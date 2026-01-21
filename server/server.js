// ===== NODE.JS EXPRESS SERVER =====

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'CodeCompiler API'
    });
});

app.get('/api/languages', (req, res) => {
    const languages = [
        { id: 'python', name: 'Python', version: '3.9' },
        { id: 'javascript', name: 'JavaScript', version: 'ES2022' },
        { id: 'java', name: 'Java', version: '17' },
        { id: 'cpp', name: 'C++', version: 'C++17' },
        { id: 'csharp', name: 'C#', version: '10.0' },
        { id: 'typescript', name: 'TypeScript', version: '4.9' },
        { id: 'go', name: 'Go', version: '1.19' },
        { id: 'rust', name: 'Rust', version: '1.65' },
        { id: 'sql', name: 'SQL', version: 'SQL:2016' },
        { id: 'php', name: 'PHP', version: '8.1' },
        { id: 'htmlcssjs', name: 'HTML/CSS/JS', version: 'HTML5/CSS3/ES2022' }
    ];
    
    res.json(languages);
});

app.post('/api/convert', (req, res) => {
    const { sourceCode, sourceLang, targetLang, useAI } = req.body;
    
    // Simple conversion simulation
    let convertedCode = `// Converted from ${sourceLang} to ${targetLang}\n`;
    convertedCode += `// ${useAI ? 'AI-assisted conversion' : 'Basic conversion'}\n\n`;
    convertedCode += sourceCode;
    
    res.json({
        success: true,
        convertedCode,
        timestamp: new Date().toISOString(),
        analysis: useAI ? {
            complexity: 'Medium',
            suggestions: ['Add comments', 'Use better variable names'],
            rating: 7
        } : null
    });
});

app.post('/api/execute', (req, res) => {
    const { code, language } = req.body;
    
    // Simulate execution
    setTimeout(() => {
        res.json({
            success: true,
            output: `Execution simulated for ${language} code\n\nOutput:\nHello World!\nCode executed successfully.`,
            executionTime: '1.2s',
            language
        });
    }, 1000);
});

app.post('/api/analyze', (req, res) => {
    const { code, language } = req.body;
    
    const analysis = {
        language,
        linesOfCode: code.split('\n').length,
        complexity: code.length > 500 ? 'High' : code.length > 200 ? 'Medium' : 'Low',
        suggestions: [
            'Add error handling',
            'Use const for variables that dont change',
            'Add comments for complex logic'
        ],
        securityIssues: ['None detected'],
        rating: 8
    };
    
    res.json({
        success: true,
        analysis,
        timestamp: new Date().toISOString()
    });
});

// Authentication routes
app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body;
    
    // In a real app, you would:
    // 1. Hash the password
    // 2. Save to database
    // 3. Generate JWT token
    
    res.json({
        success: true,
        message: 'Registration successful (simulated)',
        user: {
            id: Date.now(),
            username,
            email,
            joined: new Date().toISOString()
        }
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    // In a real app, you would:
    // 1. Verify credentials
    // 2. Generate JWT token
    
    res.json({
        success: true,
        message: 'Login successful (simulated)',
        user: {
            id: 1,
            username: email.split('@')[0],
            email,
            joined: new Date().toISOString()
        }
    });
});

// Serve static files
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Serving static files from: ${path.join(__dirname, '../public')}`);
});