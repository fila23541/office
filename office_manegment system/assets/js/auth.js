// file name: auth.js
/**
 * Authentication & Authorization System
 * Enhanced User Roles & Permissions
 */

class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.roles = this.defineRoles();
        this.permissions = this.definePermissions();
        this.init();
    }

    defineRoles() {
        return {
            SUPER_ADMIN: 'super_admin',
            MANAGING_DIRECTOR: 'md',
            DEPUTY_MANAGING_DIRECTOR: 'dmd',
            DEPARTMENT_HEAD: 'department_head',
            FINANCE_MANAGER: 'finance_manager',
            HR_MANAGER: 'hr_manager',
            OPERATIONS_MANAGER: 'operations_manager',
            SUPERVISOR: 'supervisor',
            EMPLOYEE: 'employee',
            VIEWER: 'viewer'
        };
    }

    definePermissions() {
        return {
            // Dashboard
            VIEW_DASHBOARD: 'view_dashboard',
            
            // Operations
            CREATE_PAYMENT_REQUEST: 'create_payment_request',
            VIEW_ALL_PAYMENT_REQUESTS: 'view_all_payment_requests',
            VIEW_OWN_PAYMENT_REQUESTS: 'view_own_payment_requests',
            APPROVE_OPERATIONS: 'approve_operations',
            REJECT_OPERATIONS: 'reject_operations',
            EXPORT_OPERATIONS: 'export_operations',
            
            // HR
            VIEW_EMPLOYEE_DATA: 'view_employee_data',
            EDIT_EMPLOYEE_DATA: 'edit_employee_data',
            MANAGE_ATTENDANCE: 'manage_attendance',
            PROCESS_PAYROLL: 'process_payroll',
            VIEW_SALARY_INFO: 'view_salary_info',
            
            // Finance
            CREATE_PAYMENT: 'create_payment',
            APPROVE_PAYMENTS: 'approve_payments',
            VIEW_FINANCIAL_REPORTS: 'view_financial_reports',
            MANAGE_BUDGET: 'manage_budget',
            EXPORT_FINANCE_DATA: 'export_finance_data',
            
            // Approvals
            APPROVE_ALL: 'approve_all',
            APPROVE_BY_DEPARTMENT: 'approve_by_department',
            APPROVE_BY_AMOUNT: 'approve_by_amount',
            ESCALATE_APPROVALS: 'escalate_approvals',
            DELEGATE_APPROVALS: 'delegate_approvals',
            VIEW_ALL_APPROVALS: 'view_all_approvals',
            BULK_APPROVE: 'bulk_approve',
            
            // Reports
            GENERATE_REPORTS: 'generate_reports',
            VIEW_ANALYTICS: 'view_analytics',
            EXPORT_REPORTS: 'export_reports',
            
            // Administration
            MANAGE_USERS: 'manage_users',
            MANAGE_ROLES: 'manage_roles',
            VIEW_AUDIT_LOGS: 'view_audit_logs',
            SYSTEM_SETTINGS: 'system_settings'
        };
    }

    getRolePermissions(role) {
        const permissionMatrix = {
            [this.roles.SUPER_ADMIN]: [
                // All permissions
                ...Object.values(this.permissions)
            ],
            
            [this.roles.MANAGING_DIRECTOR]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.VIEW_ALL_PAYMENT_REQUESTS,
                this.permissions.APPROVE_ALL,
                this.permissions.VIEW_ALL_APPROVALS,
                this.permissions.BULK_APPROVE,
                this.permissions.ESCALATE_APPROVALS,
                this.permissions.DELEGATE_APPROVALS,
                this.permissions.VIEW_FINANCIAL_REPORTS,
                this.permissions.GENERATE_REPORTS,
                this.permissions.VIEW_ANALYTICS,
                this.permissions.EXPORT_REPORTS,
                this.permissions.VIEW_AUDIT_LOGS
            ],
            
            [this.roles.DEPUTY_MANAGING_DIRECTOR]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.VIEW_ALL_PAYMENT_REQUESTS,
                this.permissions.APPROVE_BY_AMOUNT,
                this.permissions.APPROVE_BY_DEPARTMENT,
                this.permissions.VIEW_ALL_APPROVALS,
                this.permissions.BULK_APPROVE,
                this.permissions.VIEW_FINANCIAL_REPORTS,
                this.permissions.GENERATE_REPORTS,
                this.permissions.VIEW_ANALYTICS,
                this.permissions.VIEW_AUDIT_LOGS
            ],
            
            [this.roles.DEPARTMENT_HEAD]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.CREATE_PAYMENT_REQUEST,
                this.permissions.VIEW_OWN_PAYMENT_REQUESTS,
                this.permissions.VIEW_ALL_PAYMENT_REQUESTS,
                this.permissions.APPROVE_OPERATIONS,
                this.permissions.REJECT_OPERATIONS,
                this.permissions.APPROVE_BY_DEPARTMENT,
                this.permissions.EXPORT_OPERATIONS,
                this.permissions.VIEW_EMPLOYEE_DATA,
                this.permissions.VIEW_SALARY_INFO,
                this.permissions.GENERATE_REPORTS
            ],
            
            [this.roles.FINANCE_MANAGER]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.CREATE_PAYMENT,
                this.permissions.APPROVE_PAYMENTS,
                this.permissions.VIEW_FINANCIAL_REPORTS,
                this.permissions.MANAGE_BUDGET,
                this.permissions.EXPORT_FINANCE_DATA,
                this.permissions.VIEW_ALL_APPROVALS,
                this.permissions.GENERATE_REPORTS,
                this.permissions.VIEW_ANALYTICS
            ],
            
            [this.roles.HR_MANAGER]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.VIEW_EMPLOYEE_DATA,
                this.permissions.EDIT_EMPLOYEE_DATA,
                this.permissions.MANAGE_ATTENDANCE,
                this.permissions.PROCESS_PAYROLL,
                this.permissions.VIEW_SALARY_INFO,
                this.permissions.GENERATE_REPORTS,
                this.permissions.VIEW_ANALYTICS
            ],
            
            [this.roles.OPERATIONS_MANAGER]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.CREATE_PAYMENT_REQUEST,
                this.permissions.VIEW_ALL_PAYMENT_REQUESTS,
                this.permissions.VIEW_OWN_PAYMENT_REQUESTS,
                this.permissions.APPROVE_OPERATIONS,
                this.permissions.REJECT_OPERATIONS,
                this.permissions.EXPORT_OPERATIONS,
                this.permissions.GENERATE_REPORTS
            ],
            
            [this.roles.SUPERVISOR]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.CREATE_PAYMENT_REQUEST,
                this.permissions.VIEW_OWN_PAYMENT_REQUESTS,
                this.permissions.APPROVE_OPERATIONS,
                this.permissions.REJECT_OPERATIONS,
                this.permissions.VIEW_EMPLOYEE_DATA,
                this.permissions.MANAGE_ATTENDANCE
            ],
            
            [this.roles.EMPLOYEE]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.CREATE_PAYMENT_REQUEST,
                this.permissions.VIEW_OWN_PAYMENT_REQUESTS,
                this.permissions.VIEW_OWN_ATTENDANCE,
                this.permissions.VIEW_OWN_SALARY
            ],
            
            [this.roles.VIEWER]: [
                this.permissions.VIEW_DASHBOARD,
                this.permissions.VIEW_ANALYTICS,
                this.permissions.GENERATE_REPORTS
            ]
        };
        
        return permissionMatrix[role] || [];
    }

    init() {
        // Check for existing session
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.applyPermissions();
        }
    }

    login(username, password) {
        // In real app, this would be an API call
        const users = this.getSampleUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            // Remove password before storing
            const { password, ...userWithoutPassword } = user;
            this.currentUser = userWithoutPassword;
            
            // Get permissions for role
            this.currentUser.permissions = this.getRolePermissions(user.role);
            
            // Save to localStorage
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            // Apply permissions to UI
            this.applyPermissions();
            
            // Log login
            this.logActivity('LOGIN', `User ${username} logged in`);
            
            return { success: true, user: this.currentUser };
        }
        
        return { success: false, message: 'Invalid credentials' };
    }

    logout() {
        if (this.currentUser) {
            this.logActivity('LOGOUT', `User ${this.currentUser.username} logged out`);
        }
        
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    hasPermission(permission) {
        if (!this.currentUser) return false;
        
        // Super admin has all permissions
        if (this.currentUser.role === this.roles.SUPER_ADMIN) {
            return true;
        }
        
        return this.currentUser.permissions.includes(permission);
    }

    hasAnyPermission(permissions) {
        return permissions.some(permission => this.hasPermission(permission));
    }

    hasAllPermissions(permissions) {
        return permissions.every(permission => this.hasPermission(permission));
    }

    applyPermissions() {
        // Apply permission-based UI changes
        this.hideUnauthorizedElements();
        this.disableUnauthorizedActions();
        this.updateSidebar();
        this.updateUserDisplay();
    }

    hideUnauthorizedElements() {
        // Hide elements based on permissions
        const permissionSelectors = {
            [this.permissions.MANAGE_USERS]: '.user-management-section',
            [this.permissions.APPROVE_ALL]: '.md-approval-actions',
            [this.permissions.APPROVE_PAYMENTS]: '.finance-approval-actions',
            [this.permissions.MANAGE_ATTENDANCE]: '.attendance-management',
            [this.permissions.PROCESS_PAYROLL]: '.payroll-processing'
        };

        Object.entries(permissionSelectors).forEach(([permission, selector]) => {
            if (!this.hasPermission(permission)) {
                document.querySelectorAll(selector).forEach(el => {
                    el.style.display = 'none';
                });
            }
        });
    }

    disableUnauthorizedActions() {
        // Disable buttons based on permissions
        const actionSelectors = {
            [this.permissions.CREATE_PAYMENT_REQUEST]: '#addRequestBtn',
            [this.permissions.APPROVE_OPERATIONS]: '.approve-btn',
            [this.permissions.REJECT_OPERATIONS]: '.reject-btn',
            [this.permissions.BULK_APPROVE]: '.bulk-approve-btn'
        };

        Object.entries(actionSelectors).forEach(([permission, selector]) => {
            if (!this.hasPermission(permission)) {
                document.querySelectorAll(selector).forEach(btn => {
                    btn.disabled = true;
                    btn.title = 'Permission denied';
                    btn.classList.add('disabled');
                });
            }
        });
    }

    updateSidebar() {
        // Update sidebar based on role
        const sidebarItems = {
            [this.roles.EMPLOYEE]: ['dashboard', 'operations', 'reports'],
            [this.roles.SUPERVISOR]: ['dashboard', 'operations', 'hr', 'reports'],
            [this.roles.OPERATIONS_MANAGER]: ['dashboard', 'operations', 'reports'],
            [this.roles.HR_MANAGER]: ['dashboard', 'hr', 'reports'],
            [this.roles.FINANCE_MANAGER]: ['dashboard', 'finance', 'approvals', 'reports'],
            [this.roles.DEPARTMENT_HEAD]: ['dashboard', 'operations', 'hr', 'finance', 'reports'],
            [this.roles.DEPUTY_MANAGING_DIRECTOR]: ['dashboard', 'operations', 'finance', 'approvals', 'reports'],
            [this.roles.MANAGING_DIRECTOR]: ['dashboard', 'operations', 'hr', 'finance', 'approvals', 'reports'],
            [this.roles.SUPER_ADMIN]: ['dashboard', 'operations', 'hr', 'finance', 'approvals', 'reports', 'admin']
        };

        if (this.currentUser && sidebarItems[this.currentUser.role]) {
            const allowedModules = sidebarItems[this.currentUser.role];
            
            document.querySelectorAll('.sidebar a').forEach(link => {
                const module = link.getAttribute('href')?.split('/').pop()?.replace('.html', '');
                if (module && !allowedModules.includes(module) && module !== 'dashboard') {
                    link.parentElement.style.display = 'none';
                }
            });
        }
    }

    updateUserDisplay() {
        // Update UI with user info
        const userDisplays = document.querySelectorAll('.user-info-display');
        userDisplays.forEach(display => {
            if (this.currentUser) {
                display.innerHTML = `
                    <div class="user-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="user-details">
                        <div class="user-name">${this.currentUser.name}</div>
                        <div class="user-role">${this.formatRole(this.currentUser.role)}</div>
                        <div class="user-department">${this.currentUser.department || ''}</div>
                    </div>
                `;
            }
        });
    }

    formatRole(role) {
        const roleNames = {
            [this.roles.SUPER_ADMIN]: 'Super Administrator',
            [this.roles.MANAGING_DIRECTOR]: 'Managing Director',
            [this.roles.DEPUTY_MANAGING_DIRECTOR]: 'Deputy Managing Director',
            [this.roles.DEPARTMENT_HEAD]: 'Department Head',
            [this.roles.FINANCE_MANAGER]: 'Finance Manager',
            [this.roles.HR_MANAGER]: 'HR Manager',
            [this.roles.OPERATIONS_MANAGER]: 'Operations Manager',
            [this.roles.SUPERVISOR]: 'Supervisor',
            [this.roles.EMPLOYEE]: 'Employee',
            [this.roles.VIEWER]: 'Viewer'
        };
        
        return roleNames[role] || role;
    }

    getSampleUsers() {
        return [
            {
                id: 1,
                username: 'superadmin',
                password: 'admin123',
                name: 'System Administrator',
                email: 'admin@company.com',
                role: this.roles.SUPER_ADMIN,
                department: 'IT',
                employeeId: 'SA001',
                joinDate: '2023-01-01',
                status: 'active'
            },
            {
                id: 2,
                username: 'md',
                password: 'md123',
                name: 'John Smith',
                email: 'md@company.com',
                role: this.roles.MANAGING_DIRECTOR,
                department: 'Management',
                employeeId: 'MD001',
                joinDate: '2022-05-15',
                status: 'active'
            },
            {
                id: 3,
                username: 'dmd',
                password: 'dmd123',
                name: 'Sarah Johnson',
                email: 'dmd@company.com',
                role: this.roles.DEPUTY_MANAGING_DIRECTOR,
                department: 'Management',
                employeeId: 'DMD001',
                joinDate: '2022-06-20',
                status: 'active'
            },
            {
                id: 4,
                username: 'finance_mgr',
                password: 'finance123',
                name: 'Michael Chen',
                email: 'finance@company.com',
                role: this.roles.FINANCE_MANAGER,
                department: 'Finance',
                employeeId: 'FM001',
                joinDate: '2023-02-10',
                status: 'active'
            },
            {
                id: 5,
                username: 'hr_mgr',
                password: 'hr123',
                name: 'Lisa Rodriguez',
                email: 'hr@company.com',
                role: this.roles.HR_MANAGER,
                department: 'Human Resources',
                employeeId: 'HRM001',
                joinDate: '2023-03-15',
                status: 'active'
            },
            {
                id: 6,
                username: 'ops_mgr',
                password: 'ops123',
                name: 'Robert Williams',
                email: 'ops@company.com',
                role: this.roles.OPERATIONS_MANAGER,
                department: 'Operations',
                employeeId: 'OM001',
                joinDate: '2023-04-01',
                status: 'active'
            },
            {
                id: 7,
                username: 'supervisor',
                password: 'sup123',
                name: 'Emma Wilson',
                email: 'supervisor@company.com',
                role: this.roles.SUPERVISOR,
                department: 'Operations',
                employeeId: 'SUP001',
                joinDate: '2023-05-10',
                status: 'active'
            },
            {
                id: 8,
                username: 'employee',
                password: 'emp123',
                name: 'David Brown',
                email: 'employee@company.com',
                role: this.roles.EMPLOYEE,
                department: 'Operations',
                employeeId: 'EMP001',
                joinDate: '2023-06-01',
                status: 'active'
            },
            {
                id: 9,
                username: 'viewer',
                password: 'view123',
                name: 'Analyst Team',
                email: 'viewer@company.com',
                role: this.roles.VIEWER,
                department: 'Analytics',
                employeeId: 'VW001',
                joinDate: '2023-07-01',
                status: 'active'
            }
        ];
    }

    logActivity(action, details) {
        const log = {
            timestamp: new Date().toISOString(),
            userId: this.currentUser?.id,
            username: this.currentUser?.username,
            action: action,
            details: details,
            ip: '127.0.0.1' // In real app, get from server
        };
        
        // Save to localStorage (in real app, send to server)
        const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
        logs.push(log);
        localStorage.setItem('auditLogs', JSON.stringify(logs.slice(-1000))); // Keep last 1000 logs
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isLoggedIn() {
        return !!this.currentUser;
    }

    requirePermission(permission, redirectUrl = 'dashboard.html') {
        if (!this.hasPermission(permission)) {
            alert('You do not have permission to access this feature.');
            window.location.href = redirectUrl;
            return false;
        }
        return true;
    }

    requireLogin(redirectUrl = 'index.html') {
        if (!this.isLoggedIn()) {
            window.location.href = redirectUrl;
            return false;
        }
        return true;
    }
}

// Create global instance
window.Auth = new AuthSystem();