// file name: admin.js

// Add to top of admin.js
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Auth to be available
    if (!window.Auth) {
        console.error('Auth system not loaded');
        setTimeout(() => {
            if (window.Auth && window.Auth.hasPermission) {
                initAdminModule();
            } else {
                document.getElementById('permissionMessage').innerHTML = 
                    'Authentication system not loaded. Please refresh the page.';
                document.getElementById('permissionMessage').style.display = 'block';
            }
        }, 1000);
        return;
    }
    
    // Check permissions
    if (!window.Auth.hasPermission(window.Auth.permissions.MANAGE_USERS)) {
        document.getElementById('permissionMessage').style.display = 'block';
        document.getElementById('adminDashboard').style.display = 'none';
        return;
    }

    initAdminModule();
});

/**
 * Admin Module - User & Role Management
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check permissions
    if (!window.Auth.hasPermission(window.Auth.permissions.MANAGE_USERS)) {
        document.getElementById('permissionMessage').style.display = 'block';
        document.getElementById('adminDashboard').style.display = 'none';
        return;
    }

    initAdminModule();
});

function initAdminModule() {
    // Initialize variables
    const tabs = document.querySelectorAll('.admin-tab');
    const tabContents = document.querySelectorAll('.admin-tab-content');
    
    // Load initial data
    loadUsers();
    loadRoles();
    loadAuditLogs();
    loadStats();
    loadSettings();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set up tabs
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show corresponding content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabName}Tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

function setupEventListeners() {
    // Add User button
    document.getElementById('addUserBtn').addEventListener('click', () => {
        showUserModal();
    });
    
    // Add Role button
    document.getElementById('addRoleBtn').addEventListener('click', () => {
        showRoleModal();
    });
    
    // Export Logs button
    document.getElementById('exportLogsBtn').addEventListener('click', exportAuditLogs);
    
    // Save Settings button
    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    
    // Reset Settings button
    document.getElementById('resetSettingsBtn').addEventListener('click', resetSettings);
    
    // User search and filters
    document.getElementById('userSearch').addEventListener('input', filterUsers);
    document.getElementById('filterRole').addEventListener('change', filterUsers);
    document.getElementById('filterStatus').addEventListener('change', filterUsers);
    
    // Audit filters
    document.getElementById('auditDateFrom').addEventListener('change', filterAuditLogs);
    document.getElementById('auditDateTo').addEventListener('change', filterAuditLogs);
    document.getElementById('auditActionType').addEventListener('change', filterAuditLogs);
    
    // User form submission
    document.getElementById('userForm').addEventListener('submit', handleUserFormSubmit);
    
    // Modal close buttons
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').style.display = 'none';
        });
    });
    
    // Cancel buttons
    document.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').style.display = 'none';
        });
    });
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

function loadUsers() {
    // In real app, fetch from API
    const users = JSON.parse(localStorage.getItem('systemUsers')) || 
                  window.Auth.getSampleUsers();
    
    // Save to localStorage for persistence
    localStorage.setItem('systemUsers', JSON.stringify(users));
    
    renderUsersTable(users);
}

function renderUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    const auth = window.Auth;
    
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        const lastLogin = user.lastLogin ? 
            new Date(user.lastLogin).toLocaleString() : 'Never';
        
        row.innerHTML = `
            <td>${user.employeeId || user.id}</td>
            <td>
                <div class="user-cell">
                    <div class="user-avatar-small">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="user-info">
                        <strong>${user.name}</strong>
                        <small>${user.email}</small>
                    </div>
                </div>
            </td>
            <td>${user.username}</td>
            <td>
                <span class="role-badge role-${user.role}">
                    ${auth.formatRole(user.role)}
                </span>
            </td>
            <td>${user.department || 'N/A'}</td>
            <td>${user.email}</td>
            <td>
                <span class="status-badge status-${user.status || 'active'}">
                    ${user.status || 'active'}
                </span>
            </td>
            <td>${lastLogin}</td>
            <td>
                <div class="action-buttons">
                    <button onclick="editUser(${user.id})" class="action-btn edit-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="toggleUserStatus(${user.id})" class="action-btn ${user.status === 'active' ? 'suspend-btn' : 'activate-btn'}">
                        <i class="fas fa-${user.status === 'active' ? 'pause' : 'play'}"></i>
                    </button>
                    <button onclick="resetUserPassword(${user.id})" class="action-btn reset-btn">
                        <i class="fas fa-key"></i>
                    </button>
                    ${user.role !== 'super_admin' ? `
                        <button onclick="deleteUser(${user.id})" class="action-btn delete-btn">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const roleFilter = document.getElementById('filterRole').value;
    const statusFilter = document.getElementById('filterStatus').value;
    
    const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
    
    const filtered = users.filter(user => {
        // Search filter
        if (searchTerm) {
            const searchable = `${user.name} ${user.username} ${user.email} ${user.department}`.toLowerCase();
            if (!searchable.includes(searchTerm)) return false;
        }
        
        // Role filter
        if (roleFilter !== 'all' && user.role !== roleFilter) return false;
        
        // Status filter
        if (statusFilter !== 'all' && user.status !== statusFilter) return false;
        
        return true;
    });
    
    renderUsersTable(filtered);
}

function showUserModal(userId = null) {
    const modal = document.getElementById('userModal');
    const title = document.getElementById('userModalTitle');
    const form = document.getElementById('userForm');
    
    if (userId) {
        // Edit mode
        title.textContent = 'Edit User';
        const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
        const user = users.find(u => u.id == userId);
        
        if (user) {
            document.getElementById('userName').value = user.name;
            document.getElementById('userEmail').value = user.email;
            document.getElementById('userUsername').value = user.username;
            document.getElementById('userRole').value = user.role;
            document.getElementById('userDepartment').value = user.department || '';
            document.getElementById('userStatus').value = user.status || 'active';
            document.getElementById('userPassword').required = false;
            form.dataset.userId = userId;
        }
    } else {
        // Add mode
        title.textContent = 'Add New User';
        form.reset();
        form.dataset.userId = '';
        document.getElementById('userPassword').required = true;
    }
    
    modal.style.display = 'block';
}

function handleUserFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const userId = form.dataset.userId;
    const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
    
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        username: document.getElementById('userUsername').value,
        role: document.getElementById('userRole').value,
        department: document.getElementById('userDepartment').value,
        status: document.getElementById('userStatus').value,
        joinDate: new Date().toISOString().split('T')[0]
    };
    
    if (userId) {
        // Update existing user
        const index = users.findIndex(u => u.id == userId);
        if (index !== -1) {
            const password = document.getElementById('userPassword').value;
            if (password) {
                userData.password = password;
            }
            users[index] = { ...users[index], ...userData };
            
            // Log activity
            window.Auth.logActivity('UPDATE_USER', `Updated user ${userData.username}`);
        }
    } else {
        // Add new user
        userData.id = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
        userData.password = document.getElementById('userPassword').value;
        userData.employeeId = `EMP${String(userData.id).padStart(3, '0')}`;
        users.push(userData);
        
        // Log activity
        window.Auth.logActivity('CREATE_USER', `Created new user ${userData.username}`);
    }
    
    // Save to localStorage
    localStorage.setItem('systemUsers', JSON.stringify(users));
    
    // Close modal and refresh
    document.getElementById('userModal').style.display = 'none';
    loadUsers();
    loadStats();
    
    alert(`User ${userId ? 'updated' : 'created'} successfully!`);
}

// Global functions for action buttons
window.editUser = function(userId) {
    showUserModal(userId);
};

window.toggleUserStatus = function(userId) {
    const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
    const user = users.find(u => u.id == userId);
    
    if (user) {
        const newStatus = user.status === 'active' ? 'suspended' : 'active';
        user.status = newStatus;
        
        // Save
        localStorage.setItem('systemUsers', JSON.stringify(users));
        
        // Log activity
        window.Auth.logActivity('UPDATE_USER_STATUS', 
            `${newStatus === 'active' ? 'Activated' : 'Suspended'} user ${user.username}`);
        
        // Refresh
        loadUsers();
        alert(`User ${user.username} has been ${newStatus}`);
    }
};

window.resetUserPassword = function(userId) {
    const newPassword = prompt('Enter new password for user:', 'Temp123!');
    if (newPassword && newPassword.length >= 8) {
        const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
        const user = users.find(u => u.id == userId);
        
        if (user) {
            user.password = newPassword;
            localStorage.setItem('systemUsers', JSON.stringify(users));
            
            // Log activity
            window.Auth.logActivity('RESET_PASSWORD', `Reset password for user ${user.username}`);
            
            alert('Password reset successfully!');
        }
    }
};

window.deleteUser = function(userId) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        let users = JSON.parse(localStorage.getItem('systemUsers')) || [];
        const user = users.find(u => u.id == userId);
        
        if (user) {
            // Don't delete super admin
            if (user.role === 'super_admin') {
                alert('Cannot delete Super Administrator!');
                return;
            }
            
            // Archive instead of delete
            user.status = 'deleted';
            user.deletedAt = new Date().toISOString();
            localStorage.setItem('systemUsers', JSON.stringify(users));
            
            // Log activity
            window.Auth.logActivity('DELETE_USER', `Deleted user ${user.username}`);
            
            loadUsers();
            loadStats();
            alert('User has been deleted.');
        }
    }
};

function loadRoles() {
    const rolesGrid = document.querySelector('.roles-grid');
    const auth = window.Auth;
    
    let html = '';
    
    Object.entries(auth.roles).forEach(([key, roleCode]) => {
        const permissions = auth.getRolePermissions(roleCode);
        const roleName = auth.formatRole(roleCode);
        
        html += `
            <div class="role-card">
                <div class="role-header">
                    <h3>${roleName}</h3>
                    <span class="role-badge role-${roleCode}">${roleCode}</span>
                </div>
                <div class="role-stats">
                    <div class="stat">
                        <i class="fas fa-users"></i>
                        <span id="count-${roleCode}">0</span> users
                    </div>
                    <div class="stat">
                        <i class="fas fa-key"></i>
                        ${permissions.length} permissions
                    </div>
                </div>
                <div class="permissions-list">
                    <h4>Key Permissions:</h4>
                    <ul>
                        ${permissions.slice(0, 5).map(p => `
                            <li><i class="fas fa-check-circle"></i> ${p.replace(/_/g, ' ')}</li>
                        `).join('')}
                        ${permissions.length > 5 ? `
                            <li class="more-permissions">
                                + ${permissions.length - 5} more permissions
                            </li>
                        ` : ''}
                    </ul>
                </div>
                <div class="role-actions">
                    <button onclick="editRolePermissions('${roleCode}')" class="secondary-btn">
                        <i class="fas fa-edit"></i> Edit Permissions
                    </button>
                </div>
            </div>
        `;
    });
    
    rolesGrid.innerHTML = html;
    updateRoleCounts();
}

function updateRoleCounts() {
    const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
    const auth = window.Auth;
    
    Object.values(auth.roles).forEach(roleCode => {
        const count = users.filter(u => u.role === roleCode && u.status !== 'deleted').length;
        const element = document.getElementById(`count-${roleCode}`);
        if (element) {
            element.textContent = count;
        }
    });
}

function showRoleModal() {
    const modal = document.getElementById('roleModal');
    const auth = window.Auth;
    
    let permissionsHtml = '';
    Object.entries(auth.permissions).forEach(([key, permission]) => {
        permissionsHtml += `
            <div class="permission-checkbox">
                <label>
                    <input type="checkbox" name="permissions" value="${permission}">
                    ${permission.replace(/_/g, ' ')}
                </label>
            </div>
        `;
    });
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="roleForm">
            <div class="form-group">
                <label for="roleName">Role Name *</label>
                <input type="text" id="roleName" required placeholder="e.g., Project Manager">
            </div>
            
            <div class="form-group">
                <label for="roleCode">Role Code *</label>
                <input type="text" id="roleCode" required placeholder="e.g., project_manager">
                <small>Lowercase with underscores (no spaces)</small>
            </div>
            
            <div class="form-group">
                <label>Permissions</label>
                <div class="permissions-grid">
                    ${permissionsHtml}
                </div>
            </div>
            
            <div class="form-actions">
                <button type="button" class="secondary-btn cancel-btn">Cancel</button>
                <button type="submit" class="primary-btn">Create Role</button>
            </div>
        </form>
    `;
    
    modal.style.display = 'block';
}

function loadAuditLogs() {
    const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
    renderAuditTable(logs);
}

function renderAuditTable(logs) {
    const tbody = document.getElementById('auditTableBody');
    
    tbody.innerHTML = '';
    
    // Sort by timestamp (newest first)
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    logs.slice(0, 100).forEach(log => { // Show only latest 100
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${new Date(log.timestamp).toLocaleString()}</td>
            <td>
                <div class="user-cell-small">
                    <strong>${log.username}</strong><br>
                    <small>ID: ${log.userId}</small>
                </div>
            </td>
            <td>
                <span class="action-badge action-${log.action.toLowerCase()}">
                    ${log.action}
                </span>
            </td>
            <td>${log.details}</td>
            <td>${log.ip}</td>
        `;
        tbody.appendChild(row);
    });
}

function filterAuditLogs() {
    const dateFrom = document.getElementById('auditDateFrom').value;
    const dateTo = document.getElementById('auditDateTo').value;
    const actionType = document.getElementById('auditActionType').value;
    
    const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
    
    const filtered = logs.filter(log => {
        const logDate = new Date(log.timestamp).toISOString().split('T')[0];
        
        // Date filter
        if (dateFrom && logDate < dateFrom) return false;
        if (dateTo && logDate > dateTo) return false;
        
        // Action type filter
        if (actionType !== 'all' && log.action !== actionType) return false;
        
        return true;
    });
    
    renderAuditTable(filtered);
}

function exportAuditLogs() {
    const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
    
    // Convert to CSV
    const headers = ['Timestamp', 'User ID', 'Username', 'Action', 'Details', 'IP Address'];
    const csvRows = logs.map(log => [
        log.timestamp,
        log.userId,
        log.username,
        log.action,
        `"${log.details.replace(/"/g, '""')}"`,
        log.ip
    ]);
    
    const csvContent = [headers, ...csvRows]
        .map(row => row.join(','))
        .join('\n');
    
    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    const date = new Date().toISOString().split('T')[0];
    a.href = url;
    a.download = `audit_logs_${date}.csv`;
    a.click();
    
    URL.revokeObjectURL(url);
    
    // Log activity
    window.Auth.logActivity('EXPORT_AUDIT_LOGS', 'Exported audit logs to CSV');
}

function loadStats() {
    const users = JSON.parse(localStorage.getItem('systemUsers')) || [];
    const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    // Total users
    const totalUsers = users.filter(u => u.status !== 'deleted').length;
    document.getElementById('totalUsers').textContent = totalUsers;
    
    // Active users
    const activeUsers = users.filter(u => u.status === 'active').length;
    document.getElementById('activeUsers').textContent = activeUsers;
    
    // Total roles
    document.getElementById('totalRoles').textContent = Object.keys(window.Auth.roles).length;
    
    // Today's logins
    const todayLogins = logs.filter(log => 
        log.action === 'LOGIN' && 
        log.timestamp.startsWith(today)
    ).length;
    document.getElementById('todayLogins').textContent = todayLogins;
}

function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('systemSettings')) || {
        enable2FA: false,
        sessionTimeout: true,
        passwordPolicy: 'medium',
        emailNotifications: true,
        approvalNotifications: true,
        reportNotifications: false,
        maxFileSize: 10,
        sessionDuration: 8,
        maxLoginAttempts: 5
    };
    
    // Load into form
    document.getElementById('enable2FA').checked = settings.enable2FA;
    document.getElementById('sessionTimeout').checked = settings.sessionTimeout;
    document.getElementById('passwordPolicy').value = settings.passwordPolicy;
    document.getElementById('emailNotifications').checked = settings.emailNotifications;
    document.getElementById('approvalNotifications').checked = settings.approvalNotifications;
    document.getElementById('reportNotifications').checked = settings.reportNotifications;
    document.getElementById('maxFileSize').value = settings.maxFileSize;
    document.getElementById('sessionDuration').value = settings.sessionDuration;
    document.getElementById('maxLoginAttempts').value = settings.maxLoginAttempts;
}

function saveSettings() {
    const settings = {
        enable2FA: document.getElementById('enable2FA').checked,
        sessionTimeout: document.getElementById('sessionTimeout').checked,
        passwordPolicy: document.getElementById('passwordPolicy').value,
        emailNotifications: document.getElementById('emailNotifications').checked,
        approvalNotifications: document.getElementById('approvalNotifications').checked,
        reportNotifications: document.getElementById('reportNotifications').checked,
        maxFileSize: parseInt(document.getElementById('maxFileSize').value),
        sessionDuration: parseInt(document.getElementById('sessionDuration').value),
        maxLoginAttempts: parseInt(document.getElementById('maxLoginAttempts').value),
        lastUpdated: new Date().toISOString(),
        updatedBy: window.Auth.getCurrentUser()?.username
    };
    
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    
    // Log activity
    window.Auth.logActivity('UPDATE_SETTINGS', 'Updated system settings');
    
    alert('Settings saved successfully!');
}

function resetSettings() {
    if (confirm('Reset all settings to defaults?')) {
        localStorage.removeItem('systemSettings');
        loadSettings();
        
        // Log activity
        window.Auth.logActivity('RESET_SETTINGS', 'Reset system settings to defaults');
        
        alert('Settings reset to defaults!');
    }
}