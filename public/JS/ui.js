// ===== UI INTERACTIONS AND ANIMATIONS =====

class UI {
    constructor() {
        this.initializeUI();
        this.bindEvents();
    }
    
    initializeUI() {
        // Initialize tooltips
        this.initializeTooltips();
        
        // Initialize animations
        this.initializeAnimations();
        
        // Initialize theme
        this.initializeTheme();
    }
    
    bindEvents() {
        // Theme toggle
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                this.toggleTheme();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+Enter to convert code
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                if (typeof convertCode === 'function') {
                    convertCode();
                }
            }
            
            // Ctrl+S to save snippet
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                if (typeof saveSnippet === 'function') {
                    saveSnippet();
                }
            }
            
            // Ctrl+L to clear output
            if (e.ctrlKey && e.key === 'l') {
                e.preventDefault();
                if (typeof clearOutput === 'function') {
                    clearOutput();
                }
            }
        });
    }
    
    // ===== THEME MANAGEMENT =====
    
    initializeTheme() {
        const savedTheme = storage.getSettings().theme;
        this.setTheme(savedTheme);
    }
    
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        storage.updateSetting('theme', theme);
        
        // Update theme icon
        const themeBtn = document.getElementById('themeToggle');
        if (themeBtn) {
            themeBtn.innerHTML = theme === 'dark' 
                ? '<i class="fas fa-sun"></i>'
                : '<i class="fas fa-moon"></i>';
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        showNotification(`Switched to ${newTheme} theme`, 'info');
    }
    
    // ===== ANIMATIONS =====
    
    initializeAnimations() {
        // Add scroll animations
        this.initializeScrollAnimations();
        
        // Add hover effects
        this.initializeHoverEffects();
    }
    
    initializeScrollAnimations() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);
        
        // Observe elements with animation class
        document.querySelectorAll('.animate-on-scroll').forEach(element => {
            observer.observe(element);
        });
    }
    
    initializeHoverEffects() {
        // Add ripple effect to buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
                this.createRipple(e);
            }
        });
    }
    
    createRipple(event) {
        const button = event.target.classList.contains('btn') 
            ? event.target 
            : event.target.closest('.btn');
        
        if (!button) return;
        
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
        circle.classList.add('ripple');
        
        const ripple = button.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }
        
        button.appendChild(circle);
    }
    
    // ===== TOOLTIPS =====
    
    initializeTooltips() {
        const tooltipElements = document.querySelectorAll('[data-tooltip]');
        
        tooltipElements.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target);
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }
    
    showTooltip(element) {
        const tooltipText = element.getAttribute('data-tooltip');
        if (!tooltipText) return;
        
        // Remove existing tooltip
        this.hideTooltip();
        
        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = tooltipText;
        
        // Position tooltip
        const rect = element.getBoundingClientRect();
        tooltip.style.position = 'fixed';
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
        tooltip.style.transform = 'translate(-50%, -100%)';
        
        document.body.appendChild(tooltip);
        
        // Store reference
        element._tooltip = tooltip;
    }
    
    hideTooltip() {
        const tooltip = document.querySelector('.tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
    
    // ===== NOTIFICATIONS =====
    
    showToast(message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add to toast container
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        
        container.appendChild(toast);
        
        // Auto remove
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
    }
    
    getToastIcon(type) {
        const icons = {
            'success': 'fa-check-circle',
            'error': 'fa-exclamation-circle',
            'warning': 'fa-exclamation-triangle',
            'info': 'fa-info-circle'
        };
        return icons[type] || 'fa-info-circle';
    }
    
    // ===== MODAL CONTROLS =====
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Focus first input
            const firstInput = modal.querySelector('input, textarea, select');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    }
    
    closeModal() {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
    
    // ===== PROGRESS BARS =====
    
    createProgressBar(containerId, value, max = 100) {
        const container = document.getElementById(containerId);
        if (!container) return null;
        
        const progress = document.createElement('div');
        progress.className = 'progress-bar';
        progress.innerHTML = `
            <div class="progress-track">
                <div class="progress-fill" style="width: ${(value / max) * 100}%"></div>
            </div>
            <div class="progress-label">${value}/${max}</div>
        `;
        
        container.appendChild(progress);
        return progress;
    }
    
    updateProgressBar(progressBar, value, max = 100) {
        const fill = progressBar.querySelector('.progress-fill');
        const label = progressBar.querySelector('.progress-label');
        
        if (fill) {
            fill.style.width = `${(value / max) * 100}%`;
        }
        
        if (label) {
            label.textContent = `${value}/${max}`;
        }
    }
    
    // ===== LOADING STATES =====
    
    showLoading(element, text = 'Loading...') {
        const originalContent = element.innerHTML;
        element.innerHTML = `
            <div class="loading-container">
                <div class="loading-spinner-small"></div>
                <span>${text}</span>
            </div>
        `;
        
        element._originalContent = originalContent;
        element.disabled = true;
    }
    
    hideLoading(element) {
        if (element._originalContent) {
            element.innerHTML = element._originalContent;
            element.disabled = false;
        }
    }
    
    // ===== FORM VALIDATION =====
    
    validateForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return true;
        
        const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            this.clearValidation(input);
            
            if (!input.value.trim()) {
                this.showValidationError(input, 'This field is required');
                isValid = false;
            } else if (input.type === 'email' && !this.validateEmail(input.value)) {
                this.showValidationError(input, 'Please enter a valid email');
                isValid = false;
            } else if (input.type === 'password' && input.value.length < 6) {
                this.showValidationError(input, 'Password must be at least 6 characters');
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    showValidationError(input, message) {
        input.classList.add('error');
        
        let errorElement = input.parentElement.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            input.parentElement.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }
    
    clearValidation(input) {
        input.classList.remove('error');
        
        const errorElement = input.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // ===== FILE HANDLING =====
    
    handleFileUpload(inputId, callback) {
        const input = document.getElementById(inputId);
        if (!input) return;
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            // Validate file type
            const allowedTypes = ['.py', '.js', '.java', '.cpp', '.cs', '.ts', '.go', '.rs', '.sql', '.php', '.html', '.css'];
            const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
            
            if (!allowedTypes.includes(fileExtension)) {
                this.showToast(`File type ${fileExtension} is not supported`, 'error');
                return;
            }
            
            // Validate file size (10MB max)
            if (file.size > 10 * 1024 * 1024) {
                this.showToast('File size must be less than 10MB', 'error');
                return;
            }
            
            // Read file
            const reader = new FileReader();
            reader.onload = (event) => {
                callback(event.target.result, file.name);
            };
            reader.onerror = () => {
                this.showToast('Failed to read file', 'error');
            };
            reader.readAsText(file);
        });
    }
    
    // ===== RESPONSIVE HELPERS =====
    
    isMobile() {
        return window.innerWidth <= 768;
    }
    
    isTablet() {
        return window.innerWidth > 768 && window.innerWidth <= 1024;
    }
    
    isDesktop() {
        return window.innerWidth > 1024;
    }
    
    // ===== COPY TO CLIPBOARD =====
    
    copyToClipboard(text, successMessage = 'Copied to clipboard!') {
        navigator.clipboard.writeText(text)
            .then(() => this.showToast(successMessage, 'success'))
            .catch(() => this.showToast('Failed to copy', 'error'));
    }
}

// Initialize UI manager
const ui = new UI();

// Export to global scope
window.ui = ui;

// Add CSS for UI components
const style = document.createElement('style');
style.textContent = `
    /* Tooltip styles */
    .tooltip {
        position: fixed;
        background: var(--bg-card);
        color: var(--text-primary);
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.875rem;
        z-index: 9999;
        box-shadow: var(--shadow-lg);
        border: 1px solid var(--border);
        pointer-events: none;
        max-width: 300px;
        white-space: nowrap;
    }
    
    .tooltip:before {
        content: '';
        position: absolute;
        bottom: -5px;
        left: 50%;
        transform: translateX(-50%);
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 5px solid var(--bg-card);
    }
    
    /* Toast styles */
    .toast-container {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    
    .toast {
        background: var(--bg-card);
        border-left: 4px solid var(--primary);
        border-radius: 8px;
        padding: 1rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        box-shadow: var(--shadow-lg);
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    }
    
    .toast.success {
        border-left-color: var(--success);
    }
    
    .toast.error {
        border-left-color: var(--danger);
    }
    
    .toast.warning {
        border-left-color: var(--warning);
    }
    
    .toast.info {
        border-left-color: var(--info);
    }
    
    .toast-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex: 1;
    }
    
    .toast-close {
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
        transition: var(--transition);
    }
    
    .toast-close:hover {
        color: var(--text-primary);
        background: rgba(255, 255, 255, 0.1);
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    /* Progress bar styles */
    .progress-bar {
        margin: 1rem 0;
    }
    
    .progress-track {
        height: 8px;
        background: var(--bg-light);
        border-radius: 4px;
        overflow: hidden;
    }
    
    .progress-fill {
        height: 100%;
        background: var(--primary);
        border-radius: 4px;
        transition: width 0.3s ease;
    }
    
    .progress-label {
        margin-top: 0.5rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
        text-align: center;
    }
    
    /* Loading states */
    .loading-container {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: var(--text-secondary);
    }
    
    .loading-spinner-small {
        width: 16px;
        height: 16px;
        border: 2px solid var(--border);
        border-radius: 50%;
        border-top-color: var(--primary);
        animation: spin 1s linear infinite;
    }
    
    /* Ripple effect */
    .ripple {
        position: absolute;
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        background: rgba(255, 255, 255, 0.3);
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    /* Form validation */
    .error {
        border-color: var(--danger) !important;
    }
    
    .error-message {
        color: var(--danger);
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }
    
    /* Empty states */
    .empty-state {
        text-align: center;
        padding: 3rem 1rem;
        color: var(--text-secondary);
    }
    
    .empty-state i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--text-muted);
    }
    
    /* Theme styles */
    [data-theme="light"] {
        --bg-dark: #f8fafc;
        --bg-card: #ffffff;
        --bg-light: #e2e8f0;
        --text-primary: #1e293b;
        --text-secondary: #475569;
        --text-muted: #64748b;
        --border: #cbd5e1;
        --border-light: #e2e8f0;
    }
    
    /* Animation classes */
    .animate-on-scroll {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .animate-in {
        opacity: 1;
        transform: translateY(0);
    }
`;

document.head.appendChild(style);