// file name: main.js (updated)
document.addEventListener('DOMContentLoaded', () => {
    // Initialize auth system
    const auth = window.Auth;
    
    // Enhanced login functionality
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // Password toggle
        const togglePassword = document.getElementById('togglePassword');
        if (togglePassword) {
            togglePassword.addEventListener('click', function() {
                const passwordInput = document.getElementById('password');
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                this.classList.toggle('fa-eye');
                this.classList.toggle('fa-eye-slash');
            });
        }
        
        // Login form submission
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            const errorMsg = document.getElementById('errorMsg');
            
            // Show loading
            const submitBtn = loginForm.querySelector('.login-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
            submitBtn.disabled = true;
            
            try {
                // Attempt login
                const result = auth.login(username, password);
                
                if (result.success) {
                    // Remember me functionality
                    const rememberMe = document.getElementById('rememberMe').checked;
                    if (rememberMe) {
                        localStorage.setItem('rememberedUser', username);
                    } else {
                        localStorage.removeItem('rememberedUser');
                    }
                    
                    // Show success message
                    errorMsg.style.color = '#4caf50';
                    errorMsg.textContent = 'Login successful! Redirecting...';
                    
                    // Redirect to dashboard after delay
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1000);
                } else {
                    throw new Error(result.message || 'Invalid credentials');
                }
            } catch (error) {
                errorMsg.style.color = '#f44336';
                errorMsg.textContent = error.message;
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Shake animation for error
                loginForm.classList.add('shake');
                setTimeout(() => loginForm.classList.remove('shake'), 500);
            }
        });
        
        // Load remembered user
        const rememberedUser = localStorage.getItem('rememberedUser');
        if (rememberedUser) {
            document.getElementById('username').value = rememberedUser;
            document.getElementById('rememberMe').checked = true;
        }
    }
    
    // Load common components only if authenticated
    if (document.getElementById('header') && auth.isLoggedIn()) {
        loadCommonComponents();
        setupLogout();
    } else if (window.location.pathname.includes('dashboard') || 
               window.location.pathname.includes('pages/')) {
        // Redirect to login if trying to access protected pages without auth
        if (!auth.isLoggedIn()) {
            window.location.href = 'index.html';
        }
    }
    
    // Check page permissions
    checkPagePermissions();
});

function loadCommonComponents() {
    // Load header, sidebar, footer
    const components = ['header', 'sidebar', 'footer'];
    
    components.forEach(component => {
        const element = document.getElementById(component);
        if (element) {
            fetch(`components/${component}.html`)
                .then(res => res.text())
                .then(data => {
                    element.innerHTML = data;
                    // Initialize component-specific scripts
                    if (component === 'sidebar') {
                        initSidebar();
                    }
                })
                .catch(error => console.error(`Error loading ${component}:`, error));
        }
    });
}

function initSidebar() {
    // Add active class to current page
    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.sidebar a').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
    
    // Add user info to sidebar
    const auth = window.Auth;
    const user = auth.getCurrentUser();
    if (user) {
        const userInfo = document.createElement('div');
        userInfo.className = 'sidebar-user-info';
        userInfo.innerHTML = `
            <div class="user-avatar-mini">
                <i class="fas fa-user-circle"></i>
            </div>
            <div class="user-details-mini">
                <div class="user-name-mini">${user.name}</div>
                <div class="user-role-mini">${auth.formatRole(user.role)}</div>
            </div>
        `;
        
        const sidebar = document.querySelector('.sidebar');
        const nav = sidebar.querySelector('nav');
        sidebar.insertBefore(userInfo, nav);
    }
}

function setupLogout() {
    // Add logout functionality to all logout buttons
    document.addEventListener('click', (e) => {
        if (e.target.closest('#logoutBtn') || e.target.closest('.logout-btn')) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                window.Auth.logout();
            }
        }
    });
}

function checkPagePermissions() {
    const auth = window.Auth;
    if (!auth.isLoggedIn()) return;
    
    const pagePermissions = {
        'operations.html': auth.permissions.VIEW_OWN_PAYMENT_REQUESTS,
        'hr.html': auth.permissions.VIEW_EMPLOYEE_DATA,
        'finance.html': auth.permissions.VIEW_FINANCIAL_REPORTS,
        'approvals.html': auth.permissions.VIEW_ALL_APPROVALS,
        'reports.html': auth.permissions.GENERATE_REPORTS
    };
    
    const currentPage = window.location.pathname.split('/').pop();
    
    if (pagePermissions[currentPage] && !auth.hasPermission(pagePermissions[currentPage])) {
        alert('You do not have permission to access this page.');
        window.location.href = 'dashboard.html';
    }
}

// Make auth available globally
window.checkPermission = function(permission) {
    return window.Auth.hasPermission(permission);
};

window.requirePermission = function(permission) {
    return window.Auth.requirePermission(permission);
};