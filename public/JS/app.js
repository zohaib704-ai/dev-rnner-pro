// ===== MAIN APPLICATION =====

// Global Variables
let currentUser = null;
let conversionHistory = [];
let savedSnippets = [];
let currentLanguage = 'javascript';
let sourceEditor, outputEditor;

// DOM Elements
const dom = {
    // Navigation
    navMenu: document.getElementById('navMenu'),
    navToggle: document.getElementById('navToggle'),
    authButtons: document.getElementById('authButtons'),
    userInfo: document.getElementById('userInfo'),
    usernameDisplay: document.getElementById('usernameDisplay'),
    userAvatar: document.getElementById('userAvatar'),
    profileLink: document.getElementById('profileLink'),
    
    // Sections
    sections: document.querySelectorAll('.section'),
    navLinks: document.querySelectorAll('.nav-link'),
    
    // Compiler Elements
    sourceLanguage: document.getElementById('sourceLanguage'),
    targetLanguage: document.getElementById('targetLanguage'),
    sourceCode: document.getElementById('sourceCode'),
    outputCode: document.getElementById('outputCode'),
    aiToggle: document.getElementById('aiToggle'),
    
    // Output Display
    outputDisplay: document.getElementById('outputDisplay'),
    
    // Grids
    languagesGrid: document.getElementById('languagesGrid'),
    historyGrid: document.getElementById('historyGrid'),
    snippetsGrid: document.getElementById('snippetsGrid'),
    
    // Profile Elements
    profileName: document.getElementById('profileName'),
    profileEmail: document.getElementById('profileEmail'),
    profileJoined: document.getElementById('profileJoined'),
    totalConversions: document.getElementById('totalConversions'),
    totalSnippets: document.getElementById('totalSnippets'),
    aiUsageCount: document.getElementById('aiUsageCount'),
    
    // Modals
    authModal: document.getElementById('authModal'),
    snippetModal: document.getElementById('snippetModal'),
    modalTitle: document.getElementById('modalTitle'),
    authSubmit: document.getElementById('authSubmit'),
    authSwitchText: document.getElementById('authSwitchText'),
    authSwitchBtn: document.getElementById('authSwitchBtn'),
    registerFields: document.getElementById('registerFields')
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Initialize CodeMirror editors
    initializeEditors();
    
    // Load data from localStorage
    loadUserData();
    loadHistory();
    loadSnippets();
    
    // Initialize UI
    initializeLanguages();
    updateUI();
    
    // Check if user is logged in
    checkAuthStatus();
}

function initializeEditors() {
    // Source code editor
    sourceEditor = CodeMirror.fromTextArea(dom.sourceCode, {
        mode: 'javascript',
        theme: 'monokai',
        lineNumbers: true,
        lineWrapping: true,
        autoCloseBrackets: true,
        matchBrackets: true,
        indentUnit: 4,
        tabSize: 4,
        extraKeys: {
            "Ctrl-Space": "autocomplete",
            "Tab": function(cm) {
                cm.replaceSelection("    ", "end");
            }
        }
    });
    
    // Output editor
    outputEditor = CodeMirror.fromTextArea(dom.outputCode, {
        mode: 'javascript',
        theme: 'monokai',
        lineNumbers: true,
        lineWrapping: true,
        readOnly: true,
        cursorBlinkRate: -1 // Disable cursor blinking
    });
    
    // Set initial value
    sourceEditor.setValue(`// Welcome to CodeCompiler!
// Write your code here and click Convert or Execute

function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci(10) =", fibonacci(10));`);
}

function initializeLanguages() {
    const languages = [
        { id: 'python', name: 'Python', icon: '🐍', desc: 'AI & Data Science', color: '#3776AB' },
        { id: 'javascript', name: 'JavaScript', icon: '📜', desc: 'Web Applications', color: '#F7DF1E' },
        { id: 'java', name: 'Java', icon: '☕', desc: 'Enterprise Apps', color: '#007396' },
        { id: 'cpp', name: 'C++', icon: '⚡', desc: 'High Performance', color: '#00599C' },
        { id: 'csharp', name: 'C#', icon: '🎮', desc: 'Desktop & Games', color: '#239120' },
        { id: 'typescript', name: 'TypeScript', icon: '📘', desc: 'Typed JavaScript', color: '#3178C6' },
        { id: 'go', name: 'Go', icon: '🚀', desc: 'Cloud Services', color: '#00ADD8' },
        { id: 'rust', name: 'Rust', icon: '🦀', desc: 'Systems Programming', color: '#000000' },
        { id: 'sql', name: 'SQL', icon: '🗃️', desc: 'Database Queries', color: '#336791' },
        { id: 'php', name: 'PHP', icon: '🐘', desc: 'Web Backend', color: '#777BB4' },
        { id: 'htmlcssjs', name: 'HTML/CSS/JS', icon: '🌐', desc: 'Web Compiler', color: '#E34F26' }
    ];
    
    // Populate language cards
    dom.languagesGrid.innerHTML = '';
    languages.forEach(lang => {
        const card = createLanguageCard(lang);
        dom.languagesGrid.appendChild(card);
    });
    
    // Populate dropdowns
    languages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang.id;
        option.textContent = lang.name;
        
        dom.sourceLanguage.appendChild(option.cloneNode(true));
        dom.targetLanguage.appendChild(option.cloneNode(true));
    });
    
    // Set default values
    dom.sourceLanguage.value = 'javascript';
    dom.targetLanguage.value = 'python';
}

function createLanguageCard(lang) {
    const card = document.createElement('div');
    card.className = 'language-card';
    card.dataset.lang = lang.id;
    
    card.innerHTML = `
        <div class="language-icon">${lang.icon}</div>
        <div class="language-name">${lang.name}</div>
        <div class="language-desc">${lang.desc}</div>
    `;
    
    card.addEventListener('click', () => {
        selectLanguage(lang.id);
    });
    
    return card;
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Navigation toggle for mobile
    dom.navToggle.addEventListener('click', () => {
        dom.navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-container')) {
            dom.navMenu.classList.remove('active');
        }
    });
    
    // Language change
    dom.sourceLanguage.addEventListener('change', (e) => {
        selectLanguage(e.target.value);
    });
    
    // Close modals on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
    
    // Close modals on background click
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
}

// ===== NAVIGATION =====
function showSection(sectionId) {
    // Hide all sections
    dom.sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update active nav link
    dom.navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
        }
    });
    
    // Close mobile menu
    dom.navMenu.classList.remove('active');
    
    // Update page title
    const sectionNames = {
        'home': 'Home',
        'compiler': 'Compiler',
        'history': 'History',
        'snippets': 'Snippets',
        'profile': 'Profile'
    };
    
    document.title = `${sectionNames[sectionId]} - CodeCompiler`;
}

// ===== LANGUAGE FUNCTIONS =====
function selectLanguage(langId) {
    currentLanguage = langId;
    dom.sourceLanguage.value = langId;
    
    // Update editor mode
    updateEditorMode();
    
    // Update active language card
    document.querySelectorAll('.language-card').forEach(card => {
        card.classList.remove('active');
        if (card.dataset.lang === langId) {
            card.classList.add('active');
        }
    });
    
    // Load example for this language
    loadExampleForLanguage(langId);
}

function updateEditorMode() {
    const modeMap = {
        'python': 'python',
        'javascript': 'javascript',
        'java': 'text/x-java',
        'cpp': 'text/x-c++src',
        'csharp': 'text/x-csharp',
        'typescript': 'javascript',
        'go': 'go',
        'rust': 'rust',
        'sql': 'sql',
        'php': 'php',
        'htmlcssjs': 'htmlmixed'
    };
    
    const mode = modeMap[currentLanguage] || 'javascript';
    sourceEditor.setOption('mode', mode);
}

function loadExample() {
    loadExampleForLanguage(currentLanguage);
}

function loadExampleForLanguage(langId) {
    const examples = {
        python: `# Fibonacci Sequence in Python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Calculate first 10 numbers
for i in range(10):
    print(f"Fibonacci({i}) =", fibonacci(i))`,
        
        javascript: `// Fibonacci Sequence in JavaScript
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate first 10 numbers
for (let i = 0; i < 10; i++) {
    console.log(\`Fibonacci(\${i}) = \${fibonacci(i)}\`);
}`,
        
        java: `// Fibonacci Sequence in Java
public class Fibonacci {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n-1) + fibonacci(n-2);
    }
    
    public static void main(String[] args) {
        for (int i = 0; i < 10; i++) {
            System.out.println("Fibonacci(" + i + ") = " + fibonacci(i));
        }
    }
}`,
        
        cpp: `// Fibonacci Sequence in C++
#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n-1) + fibonacci(n-2);
}

int main() {
    for (int i = 0; i < 10; i++) {
        cout << "Fibonacci(" << i << ") = " << fibonacci(i) << endl;
    }
    return 0;
}`
    };
    
    const example = examples[langId] || examples.javascript;
    sourceEditor.setValue(example);
    
    showNotification('Example loaded successfully!', 'success');
}

// ===== UTILITY FUNCTIONS =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function updateUI() {
    // Update user info if logged in
    if (currentUser) {
        dom.usernameDisplay.textContent = currentUser.username;
        dom.profileName.textContent = currentUser.username;
        dom.profileEmail.textContent = currentUser.email;
        dom.profileJoined.textContent = `Joined: ${new Date(currentUser.joined).toLocaleDateString()}`;
        
        dom.authButtons.style.display = 'none';
        dom.userInfo.style.display = 'flex';
        dom.profileLink.style.display = 'flex';
    } else {
        dom.authButtons.style.display = 'flex';
        dom.userInfo.style.display = 'none';
        dom.profileLink.style.display = 'none';
    }
    
    // Update stats
    dom.totalConversions.textContent = conversionHistory.length;
    dom.totalSnippets.textContent = savedSnippets.length;
    
    // Count AI usage
    const aiUsage = conversionHistory.filter(item => item.aiUsed).length;
    dom.aiUsageCount.textContent = aiUsage;
}

// ===== LOADING STATES =====
function showLoading(show = true) {
    if (show) {
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = '<div class="loading-spinner"></div>';
        overlay.id = 'loadingOverlay';
        document.body.appendChild(overlay);
    } else {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.remove();
    }
}

// ===== MODAL FUNCTIONS =====
let currentModal = null;
let isRegisterMode = false;

function showAuthModal(mode) {
    isRegisterMode = mode === 'register';
    currentModal = dom.authModal;
    
    dom.modalTitle.textContent = isRegisterMode ? 'Register' : 'Login';
    dom.authSubmit.textContent = isRegisterMode ? 'Register' : 'Login';
    dom.authSwitchText.textContent = isRegisterMode ? 'Already have an account?' : 'Don\'t have an account?';
    dom.authSwitchBtn.textContent = isRegisterMode ? 'Login' : 'Register';
    dom.registerFields.style.display = isRegisterMode ? 'block' : 'none';
    
    currentModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showSnippetModal() {
    if (!currentUser) {
        showAuthModal('login');
        showNotification('Please login to save snippets', 'warning');
        return;
    }
    
    currentModal = dom.snippetModal;
    currentModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    if (currentModal) {
        currentModal.classList.remove('active');
        currentModal = null;
    }
    document.body.style.overflow = 'auto';
    
    // Clear form fields
    document.getElementById('authEmail').value = '';
    document.getElementById('authPassword').value = '';
    document.getElementById('registerUsername').value = '';
}

function switchAuthMode() {
    showAuthModal(isRegisterMode ? 'login' : 'register');
}

// ===== INITIAL LOAD =====
// Load user data from localStorage
function loadUserData() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
    }
    
    const history = localStorage.getItem('conversionHistory');
    if (history) {
        conversionHistory = JSON.parse(history);
    }
    
    const snippets = localStorage.getItem('savedSnippets');
    if (snippets) {
        savedSnippets = JSON.parse(snippets);
    }
}

// Check authentication status
function checkAuthStatus() {
    if (currentUser) {
        updateUI();
    }
}

// Initialize the application
window.addEventListener('load', () => {
    showSection('home');
});