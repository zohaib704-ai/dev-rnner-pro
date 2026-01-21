// ===== LOCAL STORAGE MANAGEMENT =====

class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            USER: 'currentUser',
            USERS: 'users',
            HISTORY: 'conversionHistory',
            SNIPPETS: 'savedSnippets',
            SETTINGS: 'appSettings'
        };
    }
    
    // ===== USER MANAGEMENT =====
    
    getCurrentUser() {
        const user = localStorage.getItem(this.STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    }
    
    setCurrentUser(user) {
        localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(user));
    }
    
    clearCurrentUser() {
        localStorage.removeItem(this.STORAGE_KEYS.USER);
    }
    
    // ===== USERS DATABASE =====
    
    getAllUsers() {
        const users = localStorage.getItem(this.STORAGE_KEYS.USERS);
        return users ? JSON.parse(users) : [];
    }
    
    getUserByEmail(email) {
        const users = this.getAllUsers();
        return users.find(user => user.email === email);
    }
    
    saveUser(user) {
        const users = this.getAllUsers();
        const existingIndex = users.findIndex(u => u.email === user.email);
        
        if (existingIndex >= 0) {
            users[existingIndex] = user;
        } else {
            users.push(user);
        }
        
        localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    
    // ===== CONVERSION HISTORY =====
    
    getConversionHistory() {
        const history = localStorage.getItem(this.STORAGE_KEYS.HISTORY);
        return history ? JSON.parse(history) : [];
    }
    
    saveConversionHistory(history) {
        localStorage.setItem(this.STORAGE_KEYS.HISTORY, JSON.stringify(history));
    }
    
    addToHistory(item) {
        const history = this.getConversionHistory();
        history.unshift(item);
        
        // Keep only last 100 items
        if (history.length > 100) {
            history.pop();
        }
        
        this.saveConversionHistory(history);
        return history;
    }
    
    clearHistory() {
        localStorage.removeItem(this.STORAGE_KEYS.HISTORY);
    }
    
    // ===== SNIPPETS MANAGEMENT =====
    
    getSavedSnippets() {
        const snippets = localStorage.getItem(this.STORAGE_KEYS.SNIPPETS);
        return snippets ? JSON.parse(snippets) : [];
    }
    
    saveSnippets(snippets) {
        localStorage.setItem(this.STORAGE_KEYS.SNIPPETS, JSON.stringify(snippets));
    }
    
    addSnippet(snippet) {
        const snippets = this.getSavedSnippets();
        snippets.unshift(snippet);
        
        // Keep only last 100 snippets
        if (snippets.length > 100) {
            snippets.pop();
        }
        
        this.saveSnippets(snippets);
        return snippets;
    }
    
    deleteSnippet(id) {
        let snippets = this.getSavedSnippets();
        snippets = snippets.filter(snippet => snippet.id !== id);
        this.saveSnippets(snippets);
        return snippets;
    }
    
    // ===== APP SETTINGS =====
    
    getSettings() {
        const settings = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
        const defaultSettings = {
            theme: 'dark',
            fontSize: 14,
            enableAI: true,
            autoSave: true,
            showLineNumbers: true,
            language: 'javascript'
        };
        
        return settings ? { ...defaultSettings, ...JSON.parse(settings) } : defaultSettings;
    }
    
    saveSettings(settings) {
        localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }
    
    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        this.saveSettings(settings);
        return settings;
    }
    
    // ===== STATISTICS =====
    
    getStatistics() {
        const history = this.getConversionHistory();
        const snippets = this.getSavedSnippets();
        
        return {
            totalConversions: history.length,
            totalSnippets: snippets.length,
            aiUsageCount: history.filter(item => item.aiUsed).length,
            mostUsedLanguage: this.getMostUsedLanguage(),
            recentActivity: history.slice(0, 10)
        };
    }
    
    getMostUsedLanguage() {
        const history = this.getConversionHistory();
        if (history.length === 0) return 'javascript';
        
        const languageCount = {};
        history.forEach(item => {
            languageCount[item.sourceLang] = (languageCount[item.sourceLang] || 0) + 1;
        });
        
        return Object.keys(languageCount).reduce((a, b) => 
            languageCount[a] > languageCount[b] ? a : b
        );
    }
    
    // ===== EXPORT/IMPORT =====
    
    exportData() {
        const data = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            user: this.getCurrentUser(),
            history: this.getConversionHistory(),
            snippets: this.getSavedSnippets(),
            settings: this.getSettings()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `codecompiler-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        return data;
    }
    
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    // Validate data structure
                    if (!data.version || !data.exportDate) {
                        throw new Error('Invalid backup file format');
                    }
                    
                    // Import data
                    if (data.user) {
                        this.setCurrentUser(data.user);
                    }
                    
                    if (data.history) {
                        this.saveConversionHistory(data.history);
                    }
                    
                    if (data.snippets) {
                        this.saveSnippets(data.snippets);
                    }
                    
                    if (data.settings) {
                        this.saveSettings(data.settings);
                    }
                    
                    resolve(true);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
    
    // ===== CLEANUP =====
    
    clearAllData() {
        localStorage.clear();
    }
    
    clearUserData() {
        this.clearCurrentUser();
        this.clearHistory();
        
        // Clear only user's snippets
        const snippets = this.getSavedSnippets();
        const user = this.getCurrentUser();
        if (user) {
            const userSnippets = snippets.filter(snippet => snippet.userId !== user.id);
            this.saveSnippets(userSnippets);
        }
    }
    
    // ===== UTILITIES =====
    
    getStorageUsage() {
        let total = 0;
        
        for (const key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length * 2; // Approximate size in bytes
            }
        }
        
        return {
            bytes: total,
            kilobytes: (total / 1024).toFixed(2),
            megabytes: (total / (1024 * 1024)).toFixed(2)
        };
    }
    
    isStorageAvailable() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }
}

// Create global storage instance
const storage = new StorageManager();

// Export to global scope
window.storage = storage;

// Initialize storage check
if (!storage.isStorageAvailable()) {
    console.warn('LocalStorage is not available. Some features may not work.');
    showNotification('LocalStorage is disabled. Please enable it for full functionality.', 'warning');
}