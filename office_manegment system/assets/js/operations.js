document.addEventListener('DOMContentLoaded', () => {
    // Initialize variables
    const modal = document.getElementById('paymentModal');
    const approvalModal = document.getElementById('approvalModal');
    const printPreviewModal = document.getElementById('printPreviewModal');
    const addBtn = document.getElementById('addRequestBtn');
    const closeBtn = document.querySelector('.close-btn');
    const approvalCloseBtn = document.querySelector('.approval-close');
    const printCloseBtn = document.querySelector('.print-close');
    const addRowBtn = document.getElementById('addRowBtn');
    const paymentForm = document.getElementById('paymentForm');
    
    // Current user role (simulated - in real app, get from auth)
    const currentUser = {
        id: 'USER001',
        name: 'John Doe',
        role: 'requester', // requester, approver, finance
        department: 'Operations'
    };

    // Approval workflow stages
    const APPROVAL_STAGES = {
        DRAFT: { status: 'Draft', color: '#ff9800' },
        PENDING_SUPERVISOR: { status: 'Pending Supervisor', color: '#2196f3' },
        PENDING_FINANCE: { status: 'Pending Finance', color: '#673ab7' },
        APPROVED: { status: 'Approved', color: '#4caf50' },
        REJECTED: { status: 'Rejected', color: '#f44336' },
        PAID: { status: 'Paid', color: '#009688' }
    };

    // Sample data (in real app, this would come from backend)
    let paymentRequests = JSON.parse(localStorage.getItem('paymentRequests')) || [
        {
            id: 'PR-2023-001',
            project: 'Solar Farm Project',
            sector: 'Solar',
            vendor: 'Green Energy Inc.',
            requestDate: '2023-10-15',
            dueDate: '2023-11-15',
            items: [
                { description: 'Solar Panels', qty: 100, price: 250, subtotal: 25000 },
                { description: 'Inverters', qty: 10, price: 1200, subtotal: 12000 }
            ],
            totalAmount: 37000,
            purpose: 'Procurement of solar equipment',
            status: APPROVAL_STAGES.PENDING_SUPERVISOR.status,
            stage: 'Supervisor Review',
            createdBy: 'John Doe',
            createdAt: '2023-10-15 09:30:00',
            approvals: []
        }
    ];

    // Initialize
    init();

    function init() {
        // Set default dates
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('requestDate').value = today;
        
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        document.getElementById('dueDate').value = nextWeek.toISOString().split('T')[0];
        
        // Load existing requests
        loadRequests();
        
        // Set up event listeners
        setupEventListeners();
    }

    function setupEventListeners() {
        // Modal open/close
        addBtn.onclick = () => modal.style.display = 'block';
        closeBtn.onclick = () => modal.style.display = 'none';
        approvalCloseBtn.onclick = () => approvalModal.style.display = 'none';
        printCloseBtn.onclick = () => printPreviewModal.style.display = 'none';
        
        window.onclick = (e) => {
            if (e.target == modal) modal.style.display = 'none';
            if (e.target == approvalModal) approvalModal.style.display = 'none';
            if (e.target == printPreviewModal) printPreviewModal.style.display = 'none';
        };

        // Add row button
        addRowBtn.onclick = addNewRow;

        // Form submission
        paymentForm.onsubmit = handleFormSubmit;
    }

    // 1. Add dynamic rows
    function addNewRow() {
        const tbody = document.getElementById('itemsBody');
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="item-desc" required></td>
            <td><input type="number" class="item-qty" value="1" min="1" required></td>
            <td><input type="number" class="item-price" value="0" step="0.01" required></td>
            <td class="item-subtotal">$0.00</td>
            <td class="no-print"><button type="button" class="remove-row-btn" onclick="removeRow(this)">×</button></td>
        `;
        tbody.appendChild(row);
        attachCalcListeners(row);
    }

    // Remove row function (accessible globally)
    window.removeRow = function(button) {
        const row = button.closest('tr');
        if (document.querySelectorAll('#itemsBody tr').length > 1) {
            row.remove();
            updateGrandTotal();
        } else {
            alert('At least one item is required');
        }
    };

    // 2. Calculation Logic
    function attachCalcListeners(row) {
        const qtyInput = row.querySelector('.item-qty');
        const priceInput = row.querySelector('.item-price');
        
        [qtyInput, priceInput].forEach(input => {
            input.addEventListener('input', () => {
                const subtotalCell = row.querySelector('.item-subtotal');
                const qty = parseFloat(qtyInput.value) || 0;
                const price = parseFloat(priceInput.value) || 0;
                const total = qty * price;
                subtotalCell.innerText = `$${total.toFixed(2)}`;
                updateGrandTotal();
            });
        });
    }

    function updateGrandTotal() {
        let grandTotal = 0;
        document.querySelectorAll('.item-subtotal').forEach(cell => {
            grandTotal += parseFloat(cell.innerText.replace('$', '')) || 0;
        });
        document.getElementById('grandTotalText').innerText = `$${grandTotal.toFixed(2)}`;
        return grandTotal;
    }

    // 3. Form Submission Handler
    function handleFormSubmit(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateForm()) return;
        
        // Collect form data
        const requestData = collectFormData();
        
        // Generate ID
        requestData.id = generateRequestId();
        
        // Set initial status
        requestData.status = APPROVAL_STAGES.PENDING_SUPERVISOR.status;
        requestData.stage = 'Supervisor Review';
        requestData.createdBy = currentUser.name;
        requestData.createdAt = new Date().toISOString();
        requestData.approvals = [];
        
        // Add to requests array
        paymentRequests.push(requestData);
        
        // Save to localStorage (simulated backend)
        localStorage.setItem('paymentRequests', JSON.stringify(paymentRequests));
        
        // Show success message
        alert(`Payment Request ${requestData.id} submitted successfully for approval!`);
        
        // Close modal and reset form
        modal.style.display = 'none';
        paymentForm.reset();
        resetItemsTable();
        document.getElementById('grandTotalText').innerText = "$0.00";
        
        // Reload requests table
        loadRequests();
        
        // Send notification to approvers (simulated)
        sendApprovalNotification(requestData);
    }

    function validateForm() {
        const projectName = document.getElementById('projName').value;
        const sector = document.getElementById('projSector').value;
        const vendor = document.getElementById('vendorName').value;
        
        if (!projectName || !sector || !vendor) {
            alert('Please fill all required fields');
            return false;
        }
        
        // Validate items
        const items = document.querySelectorAll('#itemsBody tr');
        let hasItems = false;
        items.forEach(row => {
            const desc = row.querySelector('.item-desc').value;
            const qty = row.querySelector('.item-qty').value;
            const price = row.querySelector('.item-price').value;
            if (desc && qty && price) hasItems = true;
        });
        
        if (!hasItems) {
            alert('Please add at least one item');
            return false;
        }
        
        return true;
    }

    function collectFormData() {
        const items = [];
        document.querySelectorAll('#itemsBody tr').forEach(row => {
            const desc = row.querySelector('.item-desc').value;
            const qty = parseFloat(row.querySelector('.item-qty').value);
            const price = parseFloat(row.querySelector('.item-price').value);
            const subtotal = qty * price;
            
            if (desc && qty && price) {
                items.push({
                    description: desc,
                    qty: qty,
                    price: price,
                    subtotal: subtotal
                });
            }
        });
        
        return {
            project: document.getElementById('projName').value,
            sector: document.getElementById('projSector').value,
            vendor: document.getElementById('vendorName').value,
            requestDate: document.getElementById('requestDate').value,
            dueDate: document.getElementById('dueDate').value,
            items: items,
            totalAmount: updateGrandTotal(),
            purpose: document.getElementById('purpose').value,
            supportingDocs: document.getElementById('supportingDocs').files
        };
    }

    function generateRequestId() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const count = paymentRequests.length + 1;
        return `PR-${year}-${month}-${String(count).padStart(3, '0')}`;
    }

    function resetItemsTable() {
        const tbody = document.getElementById('itemsBody');
        tbody.innerHTML = `
            <tr>
                <td><input type="text" class="item-desc" required></td>
                <td><input type="number" class="item-qty" value="1" min="1" required></td>
                <td><input type="number" class="item-price" value="0" step="0.01" required></td>
                <td class="item-subtotal">$0.00</td>
                <td class="no-print"><button type="button" class="remove-row-btn" onclick="removeRow(this)">×</button></td>
            </tr>
        `;
        attachCalcListeners(tbody.querySelector('tr'));
    }

    // 4. Load and display requests
    function loadRequests() {
        const tbody = document.getElementById('requestTableBody');
        tbody.innerHTML = '';
        
        paymentRequests.forEach((request, index) => {
            const row = document.createElement('tr');
            const statusColor = getStatusColor(request.status);
            
            row.innerHTML = `
                <td>${request.id}</td>
                <td>${request.project}</td>
                <td>${request.sector}</td>
                <td>$${request.totalAmount.toFixed(2)}</td>
                <td><span class="status-badge" style="background-color: ${statusColor}">${request.status}</span></td>
                <td>${request.stage || 'N/A'}</td>
                <td class="no-print">
                    <button onclick="viewRequest('${index}')" class="action-btn view-btn">View</button>
                    ${currentUser.role === 'approver' && request.status === APPROVAL_STAGES.PENDING_SUPERVISOR.status ? 
                        `<button onclick="approveRequest('${index}')" class="action-btn approve-btn">Approve</button>` : ''}
                    ${currentUser.role === 'finance' && request.status === APPROVAL_STAGES.PENDING_FINANCE.status ? 
                        `<button onclick="approveRequest('${index}')" class="action-btn approve-btn">Approve</button>` : ''}
                    <button onclick="printRequest('${index}')" class="action-btn print-btn">Print</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    function getStatusColor(status) {
        for (const stage in APPROVAL_STAGES) {
            if (APPROVAL_STAGES[stage].status === status) {
                return APPROVAL_STAGES[stage].color;
            }
        }
        return '#999';
    }

    // 5. View Request Details
    window.viewRequest = function(index) {
        const request = paymentRequests[index];
        const approvalContent = document.getElementById('approvalContent');
        
        let itemsHtml = '';
        request.items.forEach(item => {
            itemsHtml += `
                <tr>
                    <td>${item.description}</td>
                    <td>${item.qty}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${item.subtotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        let approvalsHtml = '';
        if (request.approvals && request.approvals.length > 0) {
            approvalsHtml = `<h4>Approval History</h4><table class="approval-history"><thead><tr><th>Approver</th><th>Role</th><th>Status</th><th>Date</th><th>Comments</th></tr></thead><tbody>`;
            request.approvals.forEach(approval => {
                approvalsHtml += `
                    <tr>
                        <td>${approval.approver}</td>
                        <td>${approval.role}</td>
                        <td><span class="status-badge" style="background-color: ${approval.status === 'Approved' ? '#4caf50' : '#f44336'}">${approval.status}</span></td>
                        <td>${new Date(approval.timestamp).toLocaleString()}</td>
                        <td>${approval.comments || 'N/A'}</td>
                    </tr>
                `;
            });
            approvalsHtml += '</tbody></table>';
        }
        
        approvalContent.innerHTML = `
            <div class="request-details">
                <div class="detail-row">
                    <strong>Request ID:</strong> ${request.id}
                </div>
                <div class="detail-row">
                    <strong>Project:</strong> ${request.project}
                </div>
                <div class="detail-row">
                    <strong>Sector:</strong> ${request.sector}
                </div>
                <div class="detail-row">
                    <strong>Vendor:</strong> ${request.vendor}
                </div>
                <div class="detail-row">
                    <strong>Total Amount:</strong> $${request.totalAmount.toFixed(2)}
                </div>
                <div class="detail-row">
                    <strong>Purpose:</strong> ${request.purpose}
                </div>
                
                <h4>Items</h4>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>
                
                ${approvalsHtml}
                
                ${(currentUser.role === 'approver' || currentUser.role === 'finance') && 
                  (request.status === APPROVAL_STAGES.PENDING_SUPERVISOR.status || 
                   request.status === APPROVAL_STAGES.PENDING_FINANCE.status) ? `
                    <div class="approval-form">
                        <h4>Action Required</h4>
                        <textarea id="approvalComments" placeholder="Enter your comments..." rows="3"></textarea>
                        <div class="approval-buttons">
                            <button onclick="processApproval('${index}', 'approved')" class="primary-btn">Approve</button>
                            <button onclick="processApproval('${index}', 'rejected')" class="secondary-btn reject-btn">Reject</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
        
        approvalModal.style.display = 'block';
    };

    // 6. Process Approval
    window.processApproval = function(index, action) {
        const request = paymentRequests[index];
        const comments = document.getElementById('approvalComments').value;
        
        if (action === 'approved' && !comments.trim()) {
            alert('Please provide comments for approval');
            return;
        }
        
        // Record approval
        const approvalRecord = {
            approver: currentUser.name,
            role: currentUser.role === 'approver' ? 'Supervisor' : 'Finance Officer',
            status: action === 'approved' ? 'Approved' : 'Rejected',
            comments: comments,
            timestamp: new Date().toISOString()
        };
        
        if (!request.approvals) request.approvals = [];
        request.approvals.push(approvalRecord);
        
        // Update status based on action
        if (action === 'approved') {
            if (request.status === APPROVAL_STAGES.PENDING_SUPERVISOR.status) {
                request.status = APPROVAL_STAGES.PENDING_FINANCE.status;
                request.stage = 'Finance Review';
            } else if (request.status === APPROVAL_STAGES.PENDING_FINANCE.status) {
                request.status = APPROVAL_STAGES.APPROVED.status;
                request.stage = 'Ready for Payment';
            }
        } else {
            request.status = APPROVAL_STAGES.REJECTED.status;
            request.stage = 'Rejected';
        }
        
        // Save changes
        localStorage.setItem('paymentRequests', JSON.stringify(paymentRequests));
        
        // Show notification
        alert(`Request ${request.id} has been ${action === 'approved' ? 'approved' : 'rejected'}`);
        
        // Close modal and reload
        approvalModal.style.display = 'none';
        loadRequests();
        
        // Send notification (simulated)
        sendStatusNotification(request, action);
    };

    // 7. Print Functionality
    window.printRequest = function(index) {
        const request = paymentRequests[index];
        
        let itemsHtml = '';
        request.items.forEach(item => {
            itemsHtml += `
                <tr>
                    <td>${item.description}</td>
                    <td>${item.qty}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${item.subtotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        let approvalsHtml = '';
        if (request.approvals && request.approvals.length > 0) {
            approvalsHtml = `<h3>Approval History</h3>`;
            request.approvals.forEach(approval => {
                approvalsHtml += `
                    <div class="approval-record">
                        <strong>${approval.approver}</strong> (${approval.role}) - 
                        ${approval.status} on ${new Date(approval.timestamp).toLocaleDateString()}<br>
                        Comments: ${approval.comments || 'N/A'}
                    </div>
                `;
            });
        }
        
        const printContent = `
            <div class="print-header">
                <h1>Payment Request</h1>
                <h2>Office Management System</h2>
            </div>
            
            <div class="request-info">
                <table class="info-table">
                    <tr><th>Request ID:</th><td>${request.id}</td></tr>
                    <tr><th>Project:</th><td>${request.project}</td></tr>
                    <tr><th>Sector:</th><td>${request.sector}</td></tr>
                    <tr><th>Vendor:</th><td>${request.vendor}</td></tr>
                    <tr><th>Request Date:</th><td>${request.requestDate}</td></tr>
                    <tr><th>Due Date:</th><td>${request.dueDate}</td></tr>
                    <tr><th>Status:</th><td><strong>${request.status}</strong></td></tr>
                    <tr><th>Total Amount:</th><td><strong>$${request.totalAmount.toFixed(2)}</strong></td></tr>
                </table>
            </div>
            
            <div class="purpose-section">
                <h3>Purpose/Justification</h3>
                <p>${request.purpose}</p>
            </div>
            
            <div class="items-section">
                <h3>Items Details</h3>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" style="text-align: right;"><strong>Grand Total:</strong></td>
                            <td><strong>$${request.totalAmount.toFixed(2)}</strong></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
            
            ${approvalsHtml}
            
            <div class="signature-section">
                <div class="signature-block">
                    <p>___________________________</p>
                    <p>Requested By</p>
                    <p>${request.createdBy}</p>
                    <p>${request.createdAt ? new Date(request.createdAt).toLocaleDateString() : ''}</p>
                </div>
                
                ${request.status === APPROVAL_STAGES.APPROVED.status || request.status === APPROVAL_STAGES.PAID.status ? `
                    <div class="signature-block">
                        <p>___________________________</p>
                        <p>Approved By (Finance)</p>
                        <p>${request.approvals?.find(a => a.role.includes('Finance'))?.approver || 'N/A'}</p>
                    </div>
                ` : ''}
            </div>
            
            <div class="print-footer">
                <p>Printed on: ${new Date().toLocaleString()}</p>
                <p>OMS - Office Management System</p>
            </div>
        `;
        
        document.getElementById('printContent').innerHTML = printContent;
        printPreviewModal.style.display = 'block';
    };

    // 8. Preview Form
    window.previewForm = function() {
        if (!validateForm()) return;
        
        const formData = collectFormData();
        const today = new Date().toLocaleDateString();
        
        let itemsHtml = '';
        formData.items.forEach(item => {
            itemsHtml += `
                <tr>
                    <td>${item.description}</td>
                    <td>${item.qty}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${item.subtotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        const previewContent = `
            <div class="print-header">
                <h2>Payment Request Preview</h2>
                <p><em>This is a preview. Submit to send for approval.</em></p>
            </div>
            
            <div class="request-info">
                <table class="info-table">
                    <tr><th>Project:</th><td>${formData.project}</td></tr>
                    <tr><th>Sector:</th><td>${formData.sector}</td></tr>
                    <tr><th>Vendor:</th><td>${formData.vendor}</td></tr>
                    <tr><th>Request Date:</th><td>${formData.requestDate}</td></tr>
                    <tr><th>Due Date:</th><td>${formData.dueDate}</td></tr>
                    <tr><th>Total Amount:</th><td><strong>$${formData.totalAmount.toFixed(2)}</strong></td></tr>
                </table>
            </div>
            
            <div class="purpose-section">
                <h3>Purpose/Justification</h3>
                <p>${formData.purpose}</p>
            </div>
            
            <div class="items-section">
                <h3>Items Details</h3>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" style="text-align: right;"><strong>Grand Total:</strong></td>
                            <td><strong>$${formData.totalAmount.toFixed(2)}</strong></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
        
        document.getElementById('printContent').innerHTML = previewContent;
        printPreviewModal.style.display = 'block';
    };

    window.closePrintPreview = function() {
        printPreviewModal.style.display = 'none';
    };

    // 9. Notification functions (simulated)
    function sendApprovalNotification(request) {
        console.log(`Notification: New payment request ${request.id} from ${request.createdBy} needs approval.`);
        // In real app, send email/notification to approvers
    }

    function sendStatusNotification(request, action) {
        console.log(`Notification: Request ${request.id} has been ${action}.`);
        // In real app, send email/notification to requester
    }

    // 10. Initialize first row
    attachCalcListeners(document.querySelector('#itemsBody tr'));
});

// Make functions globally accessible for onclick handlers
window.approveRequest = function(index) {
    const js = document.querySelector('script[src*="operations.js"]');
    const event = new Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Use the functions from the main script
    const operationsScript = document.querySelector('script[src*="operations.js"]');
    if (operationsScript) {
        viewRequest(index);
    }
};
// In handleFormSubmit function, after saving payment request:
function handleFormSubmit(e) {
    e.preventDefault();
    
    // ... your existing code to create requestData ...
    
    // Save to paymentRequests
    approval.push(requestData);
    localStorage.setItem('approval', JSON.stringify(approval));
    
    // 🚨 CRITICAL FIX: ALSO SAVE TO approvalsData
    saveToApprovalsData(requestData); // Add this line
    
    // ... rest of your code ...
}
// Add this function to operations.js (at the end of the file)
function saveToApprovalsData(requestData) {
    // Get existing approvals data from approvals.js
    let approvalsData = JSON.parse(localStorage.getItem('approvalsData')) || [];
    
    // Convert to approval format expected by approvals.js
    const approvalRecord = {
        id: `APP-${new Date().getFullYear()}-${String(approvalsData.length + 1).padStart(4, '0')}`,
        type: 'Payment Request',
        typeCode: 'payment',
        description: `Payment for ${requestData.project}`,
        department: requestData.sector || 'Operations',
        amount: requestData.totalAmount,
        currency: 'USD',
        requestedBy: requestData.createdBy || 'System User',
        requestorEmail: 'user@company.com', // In real app, get from user data
        requestDate: requestData.requestDate,
        dueDate: requestData.dueDate,
        priority: requestData.totalAmount > 50000 ? 'high' : 'medium',
        status: requestData.status.toLowerCase() || 'pending',
        statusText: requestData.status || 'Pending',
        approvalLevel: 1,
        requiresMD: requestData.totalAmount > 100000,
        requiresDMD: requestData.totalAmount > 50000,
        attachments: 0,
        notes: requestData.purpose,
        timeline: requestData.approvals || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Add to approvals data
    approvalsData.push(approvalRecord);
    
    // Save back to localStorage
    localStorage.setItem('approvalsData', JSON.stringify(approvalsData));
    console.log('Saved to approvals data:', approvalRecord.id);
}