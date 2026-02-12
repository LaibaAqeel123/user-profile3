---

## File 7: script.js
```javascript
// Global Variables
let currentUser = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuth();
});

function initializeApp() {
    // Check if we're on a dashboard page
    if (document.querySelector('.dashboard-body')) {
        loadUserData();
        setupSidebar();
        setupSettingsTabs();
        setupProfileEdit();
    }
}

function setupEventListeners() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Change Password Form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
    
    // Profile Form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Avatar Upload
    const avatarInput = document.getElementById('avatarInput');
    if (avatarInput) {
        avatarInput.addEventListener('change', handleAvatarUpload);
    }
}

// Authentication Functions
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate credentials
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Save session
        currentUser = user;
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(user));
        }
        
        showNotification('Login successful!', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validation
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 8) {
        showNotification('Password must be at least 8 characters', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showNotification('Please agree to the terms and conditions', 'error');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.some(u => u.email === email)) {
        showNotification('Email already registered', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        password,
        createdAt: new Date().toISOString(),
        profile: {
            phone: '',
            bio: '',
            dob: '',
            gender: '',
            address: '',
            city: 'Lahore',
            country: 'Pakistan'
        }
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Registration successful! Please login.', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function checkAuth() {
    // Check if user is logged in
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (user) {
        currentUser = JSON.parse(user);
        
        // Redirect to dashboard if on login/register page
        if (window.location.pathname.includes('index.html') || window.location.pathname.includes('register.html')) {
            window.location.href = 'dashboard.html';
        }
    } else {
        // Redirect to login if on protected page
        const protectedPages = ['dashboard.html', 'profile.html', 'settings.html'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    showNotification('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// User Data Functions
function loadUserData() {
    if (!currentUser) return;
    
    const fullName = `${currentUser.firstName} ${currentUser.lastName}`;
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=6366f1&color=fff&size=120`;
    
    // Update dashboard
    const dashboardUserName = document.getElementById('dashboardUserName');
    if (dashboardUserName) {
        dashboardUserName.textContent = currentUser.firstName;
    }
    
    // Update profile page
    const profileName = document.getElementById('profileName');
    if (profileName) {
        profileName.textContent = fullName;
    }
    
    const profileEmail = document.getElementById('profileEmail');
    if (profileEmail) {
        profileEmail.textContent = currentUser.email;
    }
    
    // Update profile form
    if (document.getElementById('profileFirstName')) {
        document.getElementById('profileFirstName').value = currentUser.firstName;
        document.getElementById('profileLastName').value = currentUser.lastName;
        document.getElementById('profileEmailInput').value = currentUser.email;
        
        if (currentUser.profile) {
            document.getElementById('profilePhone').value = currentUser.profile.phone || '';
            document.getElementById('profileBio').value = currentUser.profile.bio || '';
            document.getElementById('profileDOB').value = currentUser.profile.dob || '';
            document.getElementById('profileGender').value = currentUser.profile.gender || '';
            document.getElementById('profileAddress').value = currentUser.profile.address || '';
            document.getElementById('profileCity').value = currentUser.profile.city || 'Lahore';
            document.getElementById('profileCountry').value = currentUser.profile.country || 'Pakistan';
        }
    }
    
    // Update avatar
    const avatars = document.querySelectorAll('.user-avatar img, #profileAvatarLarge');
    avatars.forEach(avatar => {
        avatar.src = avatarUrl;
    });
}

function handleProfileUpdate(e) {
    e.preventDefault();
    
    if (!currentUser) return;
    
    // Update userdata
currentUser.firstName = document.getElementById('profileFirstName').value;
currentUser.lastName = document.getElementById('profileLastName').value;currentUser.profile = {
    phone: document.getElementById('profilePhone').value,
    bio: document.getElementById('profileBio').value,
    dob: document.getElementById('profileDOB').value,
    gender: document.getElementById('profileGender').value,
    address: document.getElementById('profileAddress').value,
    city: document.getElementById('profileCity').value,
    country: document.getElementById('profileCountry').value
};// Save to storage
const users = JSON.parse(localStorage.getItem('users') || '[]');
const userIndex = users.findIndex(u => u.id === currentUser.id);
if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
}// Update session
if (localStorage.getItem('currentUser')) {
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
} else {
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
}showNotification('Profile updated successfully!', 'success');
loadUserData();
cancelEditMode();
}function handleChangePassword(e) {
e.preventDefault();const currentPassword = document.getElementById('currentPassword').value;
const newPassword = document.getElementById('newPassword').value;
const confirmNewPassword = document.getElementById('confirmNewPassword').value;if (currentPassword !== currentUser.password) {
    showNotification('Current password is incorrect', 'error');
    return;
}if (newPassword !== confirmNewPassword) {
    showNotification('New passwords do not match', 'error');
    return;
}if (newPassword.length < 8) {
    showNotification('Password must be at least 8 characters', 'error');
    return;
}// Update password
currentUser.password = newPassword;const users = JSON.parse(localStorage.getItem('users') || '[]');
const userIndex = users.findIndex(u => u.id === currentUser.id);
if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
}showNotification('Password changed successfully!', 'success');
document.getElementById('changePasswordForm').reset();
}function handleAvatarUpload(e) {
const file = e.target.files[0];
if (file) {
const reader = new FileReader();
reader.onload = function(event) {
const avatarUrl = event.target.result;
document.querySelectorAll('.user-avatar img, #profileAvatarLarge').forEach(img => {
img.src = avatarUrl;
});
showNotification('Avatar updated!', 'success');
};
reader.readAsDataURL(file);
}
}// UI Functions
function setupSidebar() {
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}
}function setupSettingsTabs() {
const settingsMenuItems = document.querySelectorAll('.settings-menu-item');settingsMenuItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();        const tabId = this.getAttribute('data-tab');        // Update active states
        settingsMenuItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');        // Show selected tab
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');
    });
});
}function setupProfileEdit() {
// This function is called from the HTML onclick attributes
}function enableEditMode() {
const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
inputs.forEach(input => {
if (input.id !== 'profileEmailInput') { // Keep email disabled
input.disabled = false;
}
});document.getElementById('formActions').style.display = 'flex';
document.getElementById('editToggle').style.display = 'none';
}function cancelEditMode() {
const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
inputs.forEach(input => {
input.disabled = true;
});document.getElementById('formActions').style.display = 'none';
document.getElementById('editToggle').style.display = 'block';loadUserData(); // Reload original data
}function showNotification(message, type = 'info') {
// Create notification element
const notification = document.createElement('div');
notification.className = notification notification-${type};
notification.style.cssText =         position: fixed;         top: 20px;         right: 20px;         padding: 16px 24px;         background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};         color: white;         border-radius: 8px;         box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);         z-index: 10000;         animation: slideIn 0.3s ease;         font-size: 14px;         font-weight: 500;    ;
notification.textContent = message;document.body.appendChild(notification);// Remove after 3 seconds
setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
}, 3000);
}// Add notification animations
const style = document.createElement('style');
style.textContent = data
currentUser.firstName = document.getElementById('profileFirstName').value;
currentUser.lastName = document.getElementById('profileLastName').value;
currentUser.profile = {
    phone: document.getElementById('profilePhone').value,
    bio: document.getElementById('profileBio').value,
    dob: document.getElementById('profileDOB').value,
    gender: document.getElementById('profileGender').value,
    address: document.getElementById('profileAddress').value,
    city: document.getElementById('profileCity').value,
    country: document.getElementById('profileCountry').value
};

// Save to storage
const users = JSON.parse(localStorage.getItem('users') || '[]');
const userIndex = users.findIndex(u => u.id === currentUser.id);
if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
}

// Update session
if (localStorage.getItem('currentUser')) {
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
} else {
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
}

showNotification('Profile updated successfully!', 'success');
loadUserData();
cancelEditMode();
}
function handleChangePassword(e) {
e.preventDefault();
const currentPassword = document.getElementById('currentPassword').value;
const newPassword = document.getElementById('newPassword').value;
const confirmNewPassword = document.getElementById('confirmNewPassword').value;

if (currentPassword !== currentUser.password) {
    showNotification('Current password is incorrect', 'error');
    return;
}

if (newPassword !== confirmNewPassword) {
    showNotification('New passwords do not match', 'error');
    return;
}

if (newPassword.length < 8) {
    showNotification('Password must be at least 8 characters', 'error');
    return;
}

// Update password
currentUser.password = newPassword;

const users = JSON.parse(localStorage.getItem('users') || '[]');
const userIndex = users.findIndex(u => u.id === currentUser.id);
if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
}

showNotification('Password changed successfully!', 'success');
document.getElementById('changePasswordForm').reset();
}
function handleAvatarUpload(e) {
const file = e.target.files[0];
if (file) {
const reader = new FileReader();
reader.onload = function(event) {
const avatarUrl = event.target.result;
document.querySelectorAll('.user-avatar img, #profileAvatarLarge').forEach(img => {
img.src = avatarUrl;
});
showNotification('Avatar updated!', 'success');
};
reader.readAsDataURL(file);
}
}
// UI Functions
function setupSidebar() {
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}
}
function setupSettingsTabs() {
const settingsMenuItems = document.querySelectorAll('.settings-menu-item');
settingsMenuItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        
        const tabId = this.getAttribute('data-tab');
        
        // Update active states
        settingsMenuItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        
        // Show selected tab
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');
    });
});
}
function setupProfileEdit() {
// This function is called from the HTML onclick attributes
}
function enableEditMode() {
const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
inputs.forEach(input => {
if (input.id !== 'profileEmailInput') { // Keep email disabled
input.disabled = false;
}
});
document.getElementById('formActions').style.display = 'flex';
document.getElementById('editToggle').style.display = 'none';
}
function cancelEditMode() {
const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
inputs.forEach(input => {
input.disabled = true;
});
document.getElementById('formActions').style.display = 'none';
document.getElementById('editToggle').style.display = 'block';

loadUserData(); // Reload original data
}
