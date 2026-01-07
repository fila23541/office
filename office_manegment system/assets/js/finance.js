// finance.js - Finance module functionality

document.addEventListener('DOMContentLoaded', function() {
    // Load components
    loadComponents();
    
    // Initialize charts
    initializeCharts();
    
    // Load data tables
    loadPendingPayments();
    loadRecentTransactions();
    
    // Setup event listeners
    setupEventListeners();
});

// Load header, sidebar and footer components
function loadComponents() {
    // In a real application, these would be fetched from the components directory
    // For this example, we'll create them dynamically
    
    // Header
    const headerContainer = document.getElementById('header-container');
    headerContainer.innerHTML = `
        <header class="header">
            <div class="logo">
                <img src="../assets/images/logo.png" alt="Office Management System">
                <h1>Office Management System</h1>
            </div>
            <div class="user-menu">
                <div class="user-info">
                    <span class="user-name">Finance User</span>
                    <span class="user-role">Finance Department</span>
                </div>
                <div class="user-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div class="dropdown-menu">
                    <a href="#"><i class="fas fa-user"></i> Profile</a>
                    <a href="#"><i class="fas fa-cog"></i> Settings</a>
                    <a href="../index.html"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>
        </header>
    `;
    
    // Sidebar
    const sidebarContainer = document.getElementById('sidebar-container');
    sidebarContainer.innerHTML = `
        <aside class="sidebar">
            <nav class="sidebar-nav">
                <ul>
                    <li>
                        <a href="../dashboard.html">
                            <i class="fas fa-tachometer-alt"></i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    <li>
                        <a href="../pages/operations.html">
                            <i class="fas fa-cogs"></i>
                            <span>Operations</span>
                        </a>
                    </li>
                    <li>
                        <a href="../pages/hr.html">
                            <i class="fas fa-users"></i>
                            <span>Human Resources</span>
                        </a>
                    </li>
                    <li class="active">
                        <a href="../pages/finance.html">
                            <i class="fas fa-money-bill-wave"></i>
                            <span>Finance</span>
                        </a>
                    </li>
                    <li>
                        <a href="../pages/approvals.html">
                            <i class="fas fa-clipboard-check"></i>
                            <span>Approvals</span>
                        </a>
                    </li>
                    <li>
                        <a href="../pages/reports.html">
                            <i class="fas fa-chart-bar"></i>
                            <span>Reports</span>
                        </a>
                    </li>
                </ul>
            </nav>
        </aside>
    `;
    
    // Footer
    const footerContainer = document.getElementById('footer-container');
    footerContainer.innerHTML = `
        <footer class="footer">
            <p>Office Management System &copy; ${new Date().getFullYear()}. All rights reserved.</p>
            <p class="footer-links">
                <a href="#">Privacy Policy</a> | 
                <a href="#">Terms of Service</a> | 
                <a href="#">Help & Support</a>
            </p>
        </footer>
    `;
}

// Initialize charts
function initializeCharts() {
    // Budget Utilization Chart
    const budgetCtx = document.getElementById('budgetChart').getContext('2d');
    const budgetChart = new Chart(budgetCtx, {
        type: 'doughnut',
        data: {
            labels: ['Utilized', 'Remaining'],
            datasets: [{
                data: [75, 25],
                backgroundColor: ['#3a7bd5', '#e9ecef'],
                borderWidth: 1,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.parsed}%`;
                        }
                    }
                }
            }
        }
    });
    
    // Payment Status Chart
    const paymentCtx = document.getElementById('paymentChart').getContext('2d');
    const paymentChart = new Chart(paymentCtx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Approved',
                    data: [12, 19, 15, 25, 22, 30],
                    backgroundColor: '#00b09b'
                },
                {
                    label: 'Pending',
                    data: [8, 12, 10, 15, 18, 12],
                    backgroundColor: '#ffc107'
                },
                {
                    label: 'Rejected',
                    data: [2, 3, 1, 5, 4, 3],
                    backgroundColor: '#dc3545'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value;
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            }
        }
    });
    
    // Store chart instances for later updates
    window.budgetChart = budgetChart;
    window.paymentChart = paymentChart;
}

// Load pending payments data
function loadPendingPayments() {
    const pendingPayments = [
        {
            id: 'PAY-2023-0456',
            description: 'Office furniture purchase',
            department: 'Operations',
            requestedBy: 'John Smith',
            amount: '$2,450.00',
            date: '2023-11-15',
            priority: 'high'
        },
        {
            id: 'PAY-2023-0457',
            description: 'Software license renewal',
            department: 'IT',
            requestedBy: 'Sarah Johnson',
            amount: '$1,200.00',
            date: '2023-11-14',
            priority: 'medium'
        },
        {
            id: 'PAY-2023-0458',
            description: 'Marketing campaign materials',
            department: 'Marketing',
            requestedBy: 'Michael Chen',
            amount: '$3,500.00',
            date: '2023-11-13',
            priority: 'high'
        },
        {
            id: 'PAY-2023-0459',
            description: 'Training workshop fees',
            department: 'HR',
            requestedBy: 'Lisa Rodriguez',
            amount: '$850.00',
            date: '2023-11-12',
            priority: 'low'
        },
        {
            id: 'PAY-2023-0460',
            description: 'Monthly utility bills',
            department: 'Operations',
            requestedBy: 'Robert Williams',
            amount: '$1,750.00',
            date: '2023-11-11',
            priority: 'medium'
        }
    ];
    
    const tableBody = document.getElementById('pending-payments-table');
    tableBody.innerHTML = '';
    
    pendingPayments.forEach(payment => {
        const priorityClass = `priority-${payment.priority}`;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${payment.id}</td>
            <td>${payment.description}</td>
            <td><span class="department-badge">${payment.department}</span></td>
            <td>${payment.requestedBy}</td>
            <td><strong>${payment.amount}</strong></td>
            <td>${payment.date}</td>
            <td><span class="${priorityClass}">${payment.priority.charAt(0).toUpperCase() + payment.priority.slice(1)}</span></td>
            <td>
                <button class="btn-action btn-approve" data-id="${payment.id}">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn-action btn-reject" data-id="${payment.id}">
                    <i class="fas fa-times"></i>
                </button>
                <button class="btn-action btn-view" data-id="${payment.id}">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Load recent transactions
function loadRecentTransactions() {
    const transactions = [
        {
            id: 'TRX-2023-1024',
            vendor: 'Cloud Services Inc.',
            category: 'Software',
            amount: '$1,250.00',
            date: '2023-11-10',
            status: 'approved',
            approvedBy: 'Jane Wilson'
        },
        {
            id: 'TRX-2023-1023',
            vendor: 'Office Supply Co.',
            category: 'Supplies',
            amount: '$450.00',
            date: '2023-11-09',
            status: 'approved',
            approvedBy: 'Mark Thompson'
        },
        {
            id: 'TRX-2023-1022',
            vendor: 'Tech Solutions Ltd.',
            category: 'Services',
            amount: '$3,200.00',
            date: '2023-11-08',
            status: 'pending',
            approvedBy: '-'
        },
        {
            id: 'TRX-2023-1021',
            vendor: 'Travel Express',
            category: 'Travel',
            amount: '$1,850.00',
            date: '2023-11-07',
            status: 'approved',
            approvedBy: 'Jane Wilson'
        },
        {
            id: 'TRX-2023-1020',
            vendor: 'Marketing Pro',
            category: 'Services',
            amount: '$5,000.00',
            date: '2023-11-06',
            status: 'rejected',
            approvedBy: 'Mark Thompson'
        },
        {
            id: 'TRX-2023-1019',
            vendor: 'Utilities Corp',
            category: 'Utilities',
            amount: '$1,750.00',
            date: '2023-11-05',
            status: 'approved',
            approvedBy: 'Jane Wilson'
        }
    ];
    
    const tableBody = document.getElementById('transactions-table');
    tableBody.innerHTML = '';
    
    transactions.forEach(transaction => {
        const statusClass = `status-${transaction.status}`;
        const statusText = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${transaction.id}</td>
            <td>${transaction.vendor}</td>
            <td>${transaction.category}</td>
            <td><strong>${transaction.amount}</strong></td>
            <td>${transaction.date}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>${transaction.approvedBy}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Setup event listeners
function setupEventListeners() {
    // New payment button
    const newPaymentBtn = document.getElementById('new-payment-btn');
    const newPaymentModal = document.getElementById('new-payment-modal');
    const closePaymentModal = document.getElementById('close-payment-modal');
    const cancelPayment = document.getElementById('cancel-payment');
    
    newPaymentBtn.addEventListener('click', () => {
        newPaymentModal.style.display = 'flex';
    });
    
    closePaymentModal.addEventListener('click', () => {
        newPaymentModal.style.display = 'none';
    });
    
    cancelPayment.addEventListener('click', () => {
        newPaymentModal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === newPaymentModal) {
            newPaymentModal.style.display = 'none';
        }
    });
    
    // New payment form submission
    const newPaymentForm = document.getElementById('new-payment-form');
    newPaymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const description = document.getElementById('payment-description').value;
        const amount = document.getElementById('payment-amount').value;
        const category = document.getElementById('payment-category').value;
        const department = document.getElementById('payment-department').value;
        const vendor = document.getElementById('payment-vendor').value;
        
        // In a real application, you would send this data to a server
        console.log('New payment request:', {
            description, amount, category, department, vendor
        });
        
        // Show success message
        alert('Payment request submitted successfully! It will now go through the approval process.');
        
        // Reset form and close modal
        newPaymentForm.reset();
        newPaymentModal.style.display = 'none';
        
        // Reload pending payments to show new request
        loadPendingPayments();
    });
    
    // Generate report button
    const generateReportBtn = document.getElementById('generate-report-btn');
    generateReportBtn.addEventListener('click', () => {
        // In a real application, this would generate and download a report
        alert('Finance report generation started. You will receive a notification when it is ready for download.');
    });
    
    // View all pending button
    const viewAllPending = document.getElementById('view-all-pending');
    viewAllPending.addEventListener('click', () => {
        alert('This would navigate to a detailed view of all pending payments.');
    });
    
    // View all transactions button
    const viewAllTransactions = document.getElementById('view-all-transactions');
    viewAllTransactions.addEventListener('click', () => {
        alert('This would navigate to a detailed view of all transactions.');
    });
    
    // Filter change events
    const filterDepartment = document.getElementById('filter-department');
    const filterStatus = document.getElementById('filter-status');
    
    filterDepartment.addEventListener('change', () => {
        // In a real application, this would filter the table data
        console.log('Filter by department:', filterDepartment.value);
    });
    
    filterStatus.addEventListener('change', () => {
        // In a real application, this would filter the table data
        console.log('Filter by status:', filterStatus.value);
    });
    
    // Budget period change
    const budgetPeriod = document.getElementById('budget-period');
    budgetPeriod.addEventListener('change', () => {
        // In a real application, this would update the chart data
        console.log('Budget period changed to:', budgetPeriod.value);
    });
    
    // Approve/Reject buttons (delegated event handling)
    document.addEventListener('click', (e) => {
        if (e.target.closest('.btn-approve')) {
            const paymentId = e.target.closest('.btn-approve').getAttribute('data-id');
            approvePayment(paymentId);
        }
        
        if (e.target.closest('.btn-reject')) {
            const paymentId = e.target.closest('.btn-reject').getAttribute('data-id');
            rejectPayment(paymentId);
        }
        
        if (e.target.closest('.btn-view')) {
            const paymentId = e.target.closest('.btn-view').getAttribute('data-id');
            viewPayment(paymentId);
        }
    });
}

// Payment approval function
function approvePayment(paymentId) {
    if (confirm(`Are you sure you want to approve payment ${paymentId}?`)) {
        // In a real application, this would send an API request
        console.log(`Payment ${paymentId} approved`);
        alert(`Payment ${paymentId} has been approved successfully.`);
        
        // Update UI
        loadPendingPayments();
        loadRecentTransactions();
    }
}

// Payment rejection function
function rejectPayment(paymentId) {
    const reason = prompt(`Please provide a reason for rejecting payment ${paymentId}:`);
    if (reason !== null) {
        // In a real application, this would send an API request
        console.log(`Payment ${paymentId} rejected. Reason: ${reason}`);
        alert(`Payment ${paymentId} has been rejected.`);
        
        // Update UI
        loadPendingPayments();
        loadRecentTransactions();
    }
}

// View payment details
function viewPayment(paymentId) {
    alert(`This would show detailed information for payment ${paymentId}. In a real application, this might open a detailed view or modal.`);
}