document.addEventListener('DOMContentLoaded', () => {
    // Initialize variables
    const approvalDetailModal = document.getElementById('approvalDetailModal');
    const approvalActionModal = document.getElementById('approvalActionModal');
    const bulkApprovalModal = document.getElementById('bulkApprovalModal');
    const printModal = document.getElementById('printModal');
    
    const closeBtns = document.querySelectorAll('.close-btn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const filterStatus = document.getElementById('filterStatus');
    const filterType = document.getElementById('filterType');
    const filterDate = document.getElementById('filterDate');
    const refreshBtn = document.getElementById('refreshBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    // Current user (simulated - in real app, get from authentication)
    const currentUser = {
        id: 'MD001',
        name: 'John Smith',
        role: 'md', // md, dmd, director
        department: 'Management',
        permissions: ['approve', 'reject', 'escalate', 'delegate', 'view_all']
    };
    
    // Approval types and statuses
    const APPROVAL_TYPES = {
        PAYMENT: 'Payment Request',
        PURCHASE: 'Purchase Order',
        CONTRACT: 'Contract',
        HR: 'HR Request',
        EXPENSE: 'Expense Claim',
        CAPEX: 'Capital Expenditure'
    };
    
    const APPROVAL_STATUS = {
        PENDING: 'pending',
        UNDER_REVIEW: 'under_review',
        APPROVED: 'approved',
        REJECTED: 'rejected',
        ESCALATED: 'escalated',
        DELEGATED: 'delegated'
    };
    
    const PRIORITY_LEVELS = {
        HIGH: 'high',
        MEDIUM: 'medium',
        LOW: 'low'
    };
    
    // Sample data (in real app, fetch from API)
    let approvalsData = JSON.parse(localStorage.getItem('approvalsData')) || generateSampleData();
    let selectedApprovals = new Set();
    let currentPage = 1;
    let itemsPerPage = 10;
    let currentTab = 'all';
    let currentFilters = {
        status: 'all',
        type: 'all',
        date: null
    };
    
    // Initialize the approvals module
    initApprovals();
    
    function initApprovals() {
        // Set up event listeners
        setupEventListeners();
        
        // Set user info
        document.getElementById('userNameDisplay').textContent = currentUser.name;
        document.getElementById('userRoleDisplay').textContent = 
            currentUser.role.toUpperCase() === 'MD' ? 'Managing Director' : 
            currentUser.role.toUpperCase() === 'DMD' ? 'Deputy Managing Director' : 
            currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
        
        // Load approvals
        loadApprovals();
        
        // Update summary cards
        updateSummaryCards();
    }
    
    function setupEventListeners() {
        // Modal close buttons
        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                if (modal) modal.style.display = 'none';
            });
        });
        
        // Tab buttons
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all tabs
                tabBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked tab
                btn.classList.add('active');
                currentTab = btn.dataset.tab;
                currentPage = 1;
                loadApprovals();
            });
        });
        
        // Filter controls
        filterStatus.addEventListener('change', () => {
            currentFilters.status = filterStatus.value;
            currentPage = 1;
            loadApprovals();
        });
        
        filterType.addEventListener('change', () => {
            currentFilters.type = filterType.value;
            currentPage = 1;
            loadApprovals();
        });
        
        filterDate.addEventListener('change', () => {
            currentFilters.date = filterDate.value;
            currentPage = 1;
            loadApprovals();
        });
        
        // Refresh button
        refreshBtn.addEventListener('click', () => {
            refreshData();
        });
        
        // Pagination
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                loadApprovals();
            }
        });
        
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(getFilteredApprovals().length / itemsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                loadApprovals();
            }
        });
        
        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
        
        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                // In real app, redirect to logout
                window.location.href = '../login.html';
            }
        });
    }
    
    function generateSampleData() {
        const sampleData = [];
        const departments = ['Operations', 'Finance', 'HR', 'IT', 'Procurement', 'Sales'];
        const requestors = ['Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson', 'Eva Brown'];
        
        // Generate 50 sample approvals
        for (let i = 1; i <= 50; i++) {
            const type = Object.values(APPROVAL_TYPES)[Math.floor(Math.random() * Object.values(APPROVAL_TYPES).length)];
            const status = Object.values(APPROVAL_STATUS)[Math.floor(Math.random() * Object.values(APPROVAL_STATUS).length)];
            const priority = Object.values(PRIORITY_LEVELS)[Math.floor(Math.random() * Object.values(PRIORITY_LEVELS).length)];
            
            const approval = {
                id: `APP-${new Date().getFullYear()}-${String(i).padStart(4, '0')}`,
                type: type,
                typeCode: Object.keys(APPROVAL_TYPES).find(key => APPROVAL_TYPES[key] === type).toLowerCase(),
                description: `${type} for ${['Project X', 'Annual Maintenance', 'Software License', 'Office Supplies', 'Training Program'][i % 5]}`,
                department: departments[Math.floor(Math.random() * departments.length)],
                amount: Math.floor(Math.random() * 100000) + 1000,
                currency: 'USD',
                requestedBy: requestors[Math.floor(Math.random() * requestors.length)],
                requestorEmail: `${requestors[Math.floor(Math.random() * requestors.length)].toLowerCase().replace(' ', '.')}@company.com`,
                requestDate: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                dueDate: new Date(Date.now() + Math.floor(Math.random() * 14) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                priority: priority,
                status: status,
                statusText: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
                approvalLevel: Math.floor(Math.random() * 3) + 1,
                requiresMD: Math.random() > 0.5,
                requiresDMD: Math.random() > 0.7,
                attachments: Math.floor(Math.random() * 3),
                notes: 'Sample notes for the approval request',
                timeline: generateSampleTimeline(status),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            sampleData.push(approval);
        }
        
        // Save to localStorage
        localStorage.setItem('approvalsData', JSON.stringify(sampleData));
        return sampleData;
    }
    
    function generateSampleTimeline(status) {
        const timeline = [];
        const actions = ['Submitted', 'Under Review', 'Department Approved'];
        
        actions.forEach((action, index) => {
            const date = new Date(Date.now() - (actions.length - index) * 24 * 60 * 60 * 1000);
            timeline.push({
                action: action,
                actor: ['System', 'Department Head', 'Finance Manager'][index],
                timestamp: date.toISOString(),
                comments: `${action} for processing`
            });
        });
        
        if (status === APPROVAL_STATUS.APPROVED) {
            timeline.push({
                action: 'Approved',
                actor: currentUser.name,
                timestamp: new Date().toISOString(),
                comments: 'Approved by Management'
            });
        } else if (status === APPROVAL_STATUS.REJECTED) {
            timeline.push({
                action: 'Rejected',
                actor: currentUser.name,
                timestamp: new Date().toISOString(),
                comments: 'Rejected due to budget constraints'
            });
        }
        
        return timeline;
    }
    
    function getFilteredApprovals() {
        return approvalsData.filter(approval => {
            // Filter by tab
            if (currentTab !== 'all' && approval.typeCode !== currentTab) {
                return false;
            }
            
            // Filter by status
            if (currentFilters.status !== 'all' && approval.status !== currentFilters.status) {
                return false;
            }
            
            // Filter by type
            if (currentFilters.type !== 'all' && approval.typeCode !== currentFilters.type) {
                return false;
            }
            
            // Filter by date
            if (currentFilters.date) {
                if (approval.requestDate !== currentFilters.date) {
                    return false;
                }
            }
            
            return true;
        });
    }
    
    function loadApprovals() {
        const filteredApprovals = getFilteredApprovals();
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedApprovals = filteredApprovals.slice(startIndex, endIndex);
        
        const tableBody = document.getElementById('approvalsTableBody');
        tableBody.innerHTML = '';
        
        if (paginatedApprovals.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10" class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <h3>No approvals found</h3>
                        <p>Try adjusting your filters or check back later</p>
                    </td>
                </tr>
            `;
        } else {
            paginatedApprovals.forEach((approval, index) => {
                const row = document.createElement('tr');
                const isSelected = selectedApprovals.has(approval.id);
                const canTakeAction = canUserTakeAction(approval);
                
                row.innerHTML = `
                    <td>
                        <input type="checkbox" class="bulk-checkbox" 
                               ${isSelected ? 'checked' : ''} 
                               onchange="toggleApprovalSelection('${approval.id}', this.checked)">
                        ${approval.id}
                    </td>
                    <td>
                        <span class="type-badge ${approval.typeCode}">
                            ${approval.type}
                        </span>
                    </td>
                    <td>${approval.description}</td>
                    <td>${approval.department}</td>
                    <td>$${approval.amount.toLocaleString()}</td>
                    <td>
                        <div>${approval.requestedBy}</div>
                        <small>${approval.requestorEmail}</small>
                    </td>
                    <td>${formatDate(approval.requestDate)}</td>
                    <td class="priority-${approval.priority}">
                        ${approval.priority.charAt(0).toUpperCase() + approval.priority.slice(1)}
                    </td>
                    <td>
                        <span class="status-badge status-${approval.status}">
                            ${approval.statusText}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button onclick="viewApprovalDetail('${approval.id}')" 
                                    class="action-btn view-btn">
                                <i class="fas fa-eye"></i> View
                            </button>
                            ${canTakeAction ? `
                                <button onclick="showActionModal('${approval.id}', 'approve')" 
                                        class="action-btn approve-btn">
                                    <i class="fas fa-check"></i> Approve
                                </button>
                                <button onclick="showActionModal('${approval.id}', 'reject')" 
                                        class="action-btn reject-btn">
                                    <i class="fas fa-times"></i> Reject
                                </button>
                                <button onclick="showActionModal('${approval.id}', 'escalate')" 
                                        class="action-btn escalate-btn">
                                    <i class="fas fa-arrow-up"></i> Escalate
                                </button>
                            ` : ''}
                        </div>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }
        
        // Update pagination controls
        updatePagination(filteredApprovals.length);
        
        // Update page info
        document.getElementById('pageInfo').textContent = 
            `Page ${currentPage} of ${Math.ceil(filteredApprovals.length / itemsPerPage)}`;
    }
    
    function canUserTakeAction(approval) {
        if (!currentUser.permissions.includes('approve')) return false;
        
        // Check if approval requires MD/DMD level
        if (approval.requiresMD && currentUser.role !== 'md') return false;
        if (approval.requiresDMD && currentUser.role !== 'dmd') return false;
        
        // Only allow actions on pending or under review items
        return approval.status === APPROVAL_STATUS.PENDING || 
               approval.status === APPROVAL_STATUS.UNDER_REVIEW;
    }
    
    function updatePagination(totalItems) {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    }
    
    function updateSummaryCards() {
        const today = new Date().toISOString().split('T')[0];
        
        const pendingCount = approvalsData.filter(a => a.status === APPROVAL_STATUS.PENDING).length;
        const todayCount = approvalsData.filter(a => a.dueDate === today).length;
        const escalatedCount = approvalsData.filter(a => a.status === APPROVAL_STATUS.ESCALATED).length;
        const totalThisMonth = approvalsData.filter(a => {
            const requestDate = new Date(a.requestDate);
            const now = new Date();
            return requestDate.getMonth() === now.getMonth() && 
                   requestDate.getFullYear() === now.getFullYear();
        }).length;
        
        document.getElementById('pendingCount').textContent = pendingCount;
        document.getElementById('todayCount').textContent = todayCount;
        document.getElementById('escalatedCount').textContent = escalatedCount;
        document.getElementById('totalCount').textContent = totalThisMonth;
    }
    
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }
    
    function refreshData() {
        // Show loading state
        document.getElementById('refreshBtn').classList.add('loading');
        document.getElementById('refreshBtn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing';
        
        // Simulate API call
        setTimeout(() => {
            // In real app, fetch from API
            // approvalsData = await fetchApprovalsFromAPI();
            
            // For demo, just reload from localStorage
            approvalsData = JSON.parse(localStorage.getItem('approvalsData')) || approvalsData;
            
            loadApprovals();
            updateSummaryCards();
            
            // Reset button
            document.getElementById('refreshBtn').classList.remove('loading');
            document.getElementById('refreshBtn').innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
            
            // Show success message
            showNotification('Data refreshed successfully', 'success');
        }, 1000);
    }
    
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) existingNotification.remove();
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 1000;
                animation: slideIn 0.3s ease;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
    
    // Global functions (accessible from HTML onclick)
    window.toggleApprovalSelection = function(approvalId, isChecked) {
        if (isChecked) {
            selectedApprovals.add(approvalId);
        } else {
            selectedApprovals.delete(approvalId);
        }
        
        // Update bulk modal count
        const bulkCount = document.getElementById('bulkSelectionCount');
        if (bulkCount) {
            bulkCount.textContent = `${selectedApprovals.size} items selected`;
        }
    };
    
    window.viewApprovalDetail = function(approvalId) {
        const approval = approvalsData.find(a => a.id === approvalId);
        if (!approval) return;
        
        const modalContent = document.getElementById('approvalDetailContent');
        const title = document.getElementById('approvalTitle');
        
        title.textContent = `${approval.type} - ${approval.id}`;
        
        // Format timeline
        let timelineHtml = '';
        if (approval.timeline && approval.timeline.length > 0) {
            timelineHtml = `
                <div class="detail-section">
                    <h4>Approval Timeline</h4>
                    <div class="timeline">
                        ${approval.timeline.map(item => `
                            <div class="timeline-item">
                                <div class="timeline-date">
                                    ${formatDate(item.timestamp)} - ${new Date(item.timestamp).toLocaleTimeString()}
                                </div>
                                <div class="timeline-content">
                                    <strong>${item.action}</strong> by ${item.actor}
                                    ${item.comments ? `<p>${item.comments}</p>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
        
        modalContent.innerHTML = `
            <div class="approval-detail">
                <div class="detail-section">
                    <h4>Request Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Request ID</label>
                            <span>${approval.id}</span>
                        </div>
                        <div class="detail-item">
                            <label>Type</label>
                            <span>${approval.type}</span>
                        </div>
                        <div class="detail-item">
                            <label>Department</label>
                            <span>${approval.department}</span>
                        </div>
                        <div class="detail-item">
                            <label>Amount</label>
                            <span>${approval.currency} ${approval.amount.toLocaleString()}</span>
                        </div>
                        <div class="detail-item">
                            <label>Requested By</label>
                            <span>${approval.requestedBy}</span>
                        </div>
                        <div class="detail-item">
                            <label>Request Date</label>
                            <span>${formatDate(approval.requestDate)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Due Date</label>
                            <span>${formatDate(approval.dueDate)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Priority</label>
                            <span class="priority-${approval.priority}">${approval.priority.charAt(0).toUpperCase() + approval.priority.slice(1)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Status</label>
                            <span class="status-badge status-${approval.status}">${approval.statusText}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Description</h4>
                    <p>${approval.description}</p>
                    ${approval.notes ? `<p><strong>Notes:</strong> ${approval.notes}</p>` : ''}
                </div>
                
                ${timelineHtml}
                
                <div class="detail-section">
                    <h4>Attachments</h4>
                    <p>${approval.attachments > 0 ? 
                        `${approval.attachments} file(s) attached` : 
                        'No attachments'}</p>
                    ${approval.attachments > 0 ? `
                        <button class="secondary-btn">
                            <i class="fas fa-download"></i> Download All
                        </button>
                    ` : ''}
                </div>
                
                ${canUserTakeAction(approval) ? `
                    <div class="action-buttons-group">
                        <button onclick="showActionModal('${approval.id}', 'approve')" class="primary-btn">
                            <i class="fas fa-check"></i> Approve
                        </button>
                        <button onclick="showActionModal('${approval.id}', 'reject')" class="secondary-btn reject-btn">
                            <i class="fas fa-times"></i> Reject
                        </button>
                        <button onclick="showActionModal('${approval.id}', 'escalate')" class="secondary-btn escalate-btn">
                            <i class="fas fa-arrow-up"></i> Escalate
                        </button>
                        <button onclick="showActionModal('${approval.id}', 'delegate')" class="secondary-btn delegate-btn">
                            <i class="fas fa-user-friends"></i> Delegate
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        approvalDetailModal.style.display = 'block';
    };
    
    window.showActionModal = function(approvalId, action) {
        const approval = approvalsData.find(a => a.id === approvalId);
        if (!approval) return;
        
        const actionTitle = document.getElementById('actionTitle');
        const actionContent = document.getElementById('actionContent');
        
        const actionLabels = {
            approve: 'Approve',
            reject: 'Reject',
            escalate: 'Escalate',
            delegate: 'Delegate'
        };
        
        actionTitle.textContent = `${actionLabels[action]} Request - ${approval.id}`;
        
        let additionalFields = '';
        if (action === 'delegate') {
            additionalFields = `
                <div class="form-group">
                    <label for="delegateTo">Delegate To</label>
                    <select id="delegateTo" class="form-control">
                        <option value="">Select Person</option>
                        <option value="director1">Director of Operations</option>
                        <option value="director2">Director of Finance</option>
                        <option value="manager1">Senior Manager</option>
                    </select>
                </div>
            `;
        } else if (action === 'escalate') {
            additionalFields = `
                <div class="form-group">
                    <label for="escalateReason">Reason for Escalation</label>
                    <select id="escalateReason" class="form-control">
                        <option value="">Select Reason</option>
                        <option value="budget">Budget Exceeded</option>
                        <option value="authority">Outside Authority Limit</option>
                        <option value="complexity">High Complexity</option>
                        <option value="risk">High Risk</option>
                    </select>
                </div>
            `;
        }
        
        actionContent.innerHTML = `
            <div class="action-form">
                <div class="detail-section">
                    <h4>Request Details</h4>
                    <p><strong>${approval.type}:</strong> ${approval.description}</p>
                    <p><strong>Amount:</strong> ${approval.currency} ${approval.amount.toLocaleString()}</p>
                    <p><strong>Department:</strong> ${approval.department}</p>
                </div>
                
                <div class="form-group">
                    <label for="actionComments">Comments</label>
                    <textarea id="actionComments" 
                              placeholder="Enter your comments here..." 
                              rows="4"></textarea>
                </div>
                
                ${additionalFields}
                
                <div class="form-group">
                    <label for="actionNotify">
                        <input type="checkbox" id="actionNotify" checked>
                        Notify requestor and department
                    </label>
                </div>
                
                <div class="action-buttons-group">
                    <button onclick="processSingleAction('${approvalId}', '${action}')" 
                            class="primary-btn">
                        <i class="fas fa-${action === 'approve' ? 'check' : action === 'reject' ? 'times' : 'paper-plane'}"></i>
                        ${actionLabels[action]}
                    </button>
                    <button onclick="document.getElementById('approvalActionModal').style.display = 'none'" 
                            class="secondary-btn">
                        Cancel
                    </button>
                </div>
            </div>
        `;
        
        approvalActionModal.style.display = 'block';
    };
    
    window.processSingleAction = function(approvalId, action) {
        const approval = approvalsData.find(a => a.id === approvalId);
        if (!approval) return;
        
        const comments = document.getElementById('actionComments')?.value || '';
        const notify = document.getElementById('actionNotify')?.checked || false;
        
        // Update approval status
        approval.status = action === 'approve' ? APPROVAL_STATUS.APPROVED :
                         action === 'reject' ? APPROVAL_STATUS.REJECTED :
                         action === 'escalate' ? APPROVAL_STATUS.ESCALATED :
                         APPROVAL_STATUS.DELEGATED;
        
        approval.statusText = action.charAt(0).toUpperCase() + action.slice(1);
        approval.updatedAt = new Date().toISOString();
        
        // Add to timeline
        if (!approval.timeline) approval.timeline = [];
        approval.timeline.push({
            action: action.charAt(0).toUpperCase() + action.slice(1),
            actor: currentUser.name,
            timestamp: new Date().toISOString(),
            comments: comments || `${action} by ${currentUser.name}`
        });
        
        // Save changes
        localStorage.setItem('approvalsData', JSON.stringify(approvalsData));
        
        // Close modal
        document.getElementById('approvalActionModal').style.display = 'none';
        document.getElementById('approvalDetailModal').style.display = 'none';
        
        // Reload data
        loadApprovals();
        updateSummaryCards();
        
        // Show notification
        const actionLabels = {
            approve: 'approved',
            reject: 'rejected',
            escalate: 'escalated',
            delegate: 'delegated'
        };
        
        showNotification(`Request ${approvalId} has been ${actionLabels[action]} successfully`, 'success');
        
        // Send notification (simulated)
        if (notify) {
            console.log(`Notification sent to ${approval.requestorEmail} about ${action} action`);
        }
    };
    
    window.processBulkAction = function(action) {
        if (selectedApprovals.size === 0) {
            showNotification('Please select at least one approval', 'error');
            return;
        }
        
        const comments = document.getElementById('bulkComments')?.value || '';
        const confirmed = confirm(`Are you sure you want to ${action} ${selectedApprovals.size} item(s)?`);
        
        if (!confirmed) return;
        
        // Process each selected approval
        selectedApprovals.forEach(approvalId => {
            const approval = approvalsData.find(a => a.id === approvalId);
            if (approval && canUserTakeAction(approval)) {
                approval.status = action === 'approve' ? APPROVAL_STATUS.APPROVED :
                                 action === 'reject' ? APPROVAL_STATUS.REJECTED :
                                 APPROVAL_STATUS.ESCALATED;
                
                approval.statusText = action.charAt(0).toUpperCase() + action.slice(1);
                approval.updatedAt = new Date().toISOString();
                
                if (!approval.timeline) approval.timeline = [];
                approval.timeline.push({
                    action: action.charAt(0).toUpperCase() + action.slice(1),
                    actor: currentUser.name,
                    timestamp: new Date().toISOString(),
                    comments: `Bulk ${action}: ${comments || `Processed by ${currentUser.name}`}`
                });
            }
        });
        
        // Save changes
        localStorage.setItem('approvalsData', JSON.stringify(approvalsData));
        
        // Close modal and clear selection
        bulkApprovalModal.style.display = 'none';
        selectedApprovals.clear();
        
        // Reload data
        loadApprovals();
        updateSummaryCards();
        
        // Show success message
        showNotification(`Successfully ${action}d ${selectedApprovals.size} item(s)`, 'success');
    };
    
    window.generatePrintReport = function() {
        const printOption = document.querySelector('input[name="printOption"]:checked').value;
        const format = document.getElementById('printFormat').value;
        
        let dataToPrint = [];
        
        if (printOption === 'selected') {
            dataToPrint = approvalsData.filter(a => selectedApprovals.has(a.id));
        } else if (printOption === 'filtered') {
            dataToPrint = getFilteredApprovals();
        } else {
            dataToPrint = approvalsData;
        }
        
        if (dataToPrint.length === 0) {
            showNotification('No data to print', 'warning');
            return;
        }
        
        // Generate print content
        const printContent = generatePrintContent(dataToPrint, format);
        
        // Open print window
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Approvals Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .print-header { text-align: center; margin-bottom: 30px; }
                    .print-header h1 { margin: 0; color: #333; }
                    .print-header .subtitle { color: #666; margin-top: 5px; }
                    .report-info { margin-bottom: 20px; font-size: 14px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f5f5f5; font-weight: bold; }
                    .summary { margin-bottom: 30px; padding: 15px; background-color: #f9f9f9; border-radius: 5px; }
                    .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
                    .status-badge { padding: 3px 8px; border-radius: 3px; font-size: 12px; }
                    .approved { background-color: #d4edda; color: #155724; }
                    .pending { background-color: #fff3cd; color: #856404; }
                    .rejected { background-color: #f8d7da; color: #721c24; }
                </style>
            </head>
            <body>
                ${printContent}
                <div class="footer">
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                    <p>Generated by: ${currentUser.name} (${currentUser.role.toUpperCase()})</p>
                    <p>Office Management System - Confidential</p>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => window.close(), 1000);
                    }
                </script>
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printModal.style.display = 'none';
    };
    
    function generatePrintContent(data, format) {
        const today = new Date().toLocaleDateString();
        
        if (format === 'summary') {
            return `
                <div class="print-header">
                    <h1>Approvals Summary Report</h1>
                    <div class="subtitle">Generated: ${today}</div>
                </div>
                
                <div class="summary">
                    <h3>Summary Statistics</h3>
                    <p>Total Items: ${data.length}</p>
                    <p>Pending: ${data.filter(d => d.status === 'pending').length}</p>
                    <p>Approved: ${data.filter(d => d.status === 'approved').length}</p>
                    <p>Rejected: ${data.filter(d => d.status === 'rejected').length}</p>
                    <p>Total Amount: $${data.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}</p>
                </div>
            `;
        }
        
        // Detailed report
        let tableRows = '';
        data.forEach(item => {
            tableRows += `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.type}</td>
                    <td>${item.description}</td>
                    <td>${item.department}</td>
                    <td>$${item.amount.toLocaleString()}</td>
                    <td>${item.requestedBy}</td>
                    <td>${formatDate(item.requestDate)}</td>
                    <td><span class="status-badge ${item.status}">${item.statusText}</span></td>
                </tr>
            `;
        });
        
        return `
            <div class="print-header">
                <h1>Approvals Detailed Report</h1>
                <div class="subtitle">Generated: ${today} | Total Items: ${data.length}</div>
            </div>
            
            <div class="report-info">
                <p><strong>Generated By:</strong> ${currentUser.name}</p>
                <p><strong>Filters Applied:</strong> 
                    Status: ${currentFilters.status === 'all' ? 'All' : currentFilters.status} |
                    Type: ${currentFilters.type === 'all' ? 'All' : currentFilters.type} |
                    Date: ${currentFilters.date || 'All dates'}
                </p>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Type</th>
                        <th>Description</th>
                        <th>Department</th>
                        <th>Amount</th>
                        <th>Requested By</th>
                        <th>Request Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="4" style="text-align: right;"><strong>Total:</strong></td>
                        <td><strong>$${data.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}</strong></td>
                        <td colspan="3"></td>
                    </tr>
                </tfoot>
            </table>
        `;
    }
    
    // Additional helper functions
    window.showBulkApprovalModal = function() {
        if (selectedApprovals.size === 0) {
            showNotification('Please select at least one approval', 'warning');
            return;
        }
        
        document.getElementById('bulkSelectionCount').textContent = 
            `${selectedApprovals.size} item(s) selected`;
        
        // Show comments section for bulk actions
        const commentsSection = document.getElementById('bulkCommentsSection');
        commentsSection.style.display = 'block';
        
        bulkApprovalModal.style.display = 'block';
    };
    
    window.showPrintModal = function() {
        printModal.style.display = 'block';
    };
    
    // Export to Excel (simulated)
    window.exportToExcel = function() {
        const dataToExport = getFilteredApprovals();
        
        if (dataToExport.length === 0) {
            showNotification('No data to export', 'warning');
            return;
        }
        
        // Simulate export
        showNotification('Preparing Excel export...', 'info');
        
        setTimeout(() => {
            // In real app, generate and download Excel file
            const csvContent = generateCSV(dataToExport);
            downloadCSV(csvContent, `approvals_${new Date().toISOString().split('T')[0]}.csv`);
            
            showNotification('Export completed successfully', 'success');
        }, 1500);
    };
    
    function generateCSV(data) {
        const headers = ['ID', 'Type', 'Description', 'Department', 'Amount', 'Requested By', 'Request Date', 'Status', 'Priority'];
        const rows = data.map(item => [
            item.id,
            item.type,
            `"${item.description.replace(/"/g, '""')}"`,
            item.department,
            item.amount,
            item.requestedBy,
            item.requestDate,
            item.statusText,
            item.priority
        ]);
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    
    function downloadCSV(content, filename) {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl + F for filter focus
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            filterStatus.focus();
        }
        
        // Esc to close modals
        if (e.key === 'Escape') {
            [approvalDetailModal, approvalActionModal, bulkApprovalModal, printModal].forEach(modal => {
                if (modal.style.display === 'block') {
                    modal.style.display = 'none';
                }
            });
        }
        
        // Ctrl + A to select all on current page
        if (e.ctrlKey && e.key === 'a') {
            e.preventDefault();
            const currentPageApprovals = getFilteredApprovals()
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map(a => a.id);
            
            currentPageApprovals.forEach(id => selectedApprovals.add(id));
            loadApprovals();
            showNotification(`${currentPageApprovals.length} items selected`, 'info');
        }
    });
});
function saveToApprovalsData(requestData) {
    // Get existing approvals data or create empty array
    let approvalsData = JSON.parse(localStorage.getItem('approvalsData')) || [];
    
    // Convert to approval format
    const approvalRecord = {
        id: requestData.id,
        type: 'Payment Request',
        typeCode: 'payment',
        description: `Payment for ${requestData.project}`,
        department: requestData.sector || 'Operations',
        amount: requestData.totalAmount,
        requestedBy: requestData.createdBy,
        requestDate: requestData.createdAt.split('T')[0],
        status: requestData.status,
        statusText: requestData.status.charAt(0).toUpperCase() + requestData.status.slice(1),
        // Add all other required fields
        project: requestData.project,
        vendor: requestData.vendor,
        priority: requestData.totalAmount > 50000 ? 'high' : 'medium',
        requiresMD: requestData.requiresMD || false,
        requiresDMD: requestData.requiresDMD || false,
        timeline: requestData.approvals || []
    };
    
    // Add to approvals data
    approvalsData.push(approvalRecord);
    
    // Save back to localStorage
    localStorage.setItem('approvalsData', JSON.stringify(approvalsData));
}