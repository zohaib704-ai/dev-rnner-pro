// ===== AUTHENTICATION FUNCTIONS =====

function submitAuth() {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value.trim();
    
    if (isRegisterMode) {
        const username = document.getElementById('registerUsername').value.trim();
        registerUser(username, email, password);
    } else {
        loginUser(email, password);
    }
}

function registerUser(username, email, password) {
    if (!username || !email || !password) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    showLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const existingUser = users.find(user => user.email === email);
        
        if (existingUser) {
            showLoading(false);
            showNotification('User with this email already exists', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            username,
            email,
            password: btoa(password), // Simple encoding (not secure for production!)
            joined: new Date().toISOString(),
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=4361ee&color=fff`
        };
        
        // Save to localStorage
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Login the new user
        currentUser = {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            joined: newUser.joined,
            avatar: newUser.avatar
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showLoading(false);
        closeModal();
        updateUI();
        showNotification('Registration successful! Welcome to CodeCompiler', 'success');
        
        // Show profile section
        showSection('profile');
    }, 1500);
}

function loginUser(email, password) {
    if (!email || !password) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    showLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && atob(u.password) === password);
        
        if (!user) {
            showLoading(false);
            showNotification('Invalid email or password', 'error');
            return;
        }
        
        // Set current user
        currentUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            joined: user.joined,
            avatar: user.avatar
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showLoading(false);
        closeModal();
        updateUI();
        showNotification('Login successful!', 'success');
    }, 1500);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        updateUI();
        showSection('home');
        showNotification('Logged out successfully', 'info');
    }
}

// ===== USER PROFILE FUNCTIONS =====

function updateProfile() {
    if (!currentUser) return;
    
    // In a real app, this would update the user profile
    showNotification('Profile updated successfully!', 'success');
}

// ===== HELPER FUNCTIONS =====

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

// ===== INITIALIZATION =====

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateUI();
    }
});

// Expose functions to global scope
window.showAuthModal = showAuthModal;
window.switchAuthMode = switchAuthMode;
window.submitAuth = submitAuth;
window.logout = logout;
window.closeModal = closeModal;