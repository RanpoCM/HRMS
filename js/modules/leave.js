// ==================== LEAVE MODULE ====================

const LeaveModule = {
    currentFilter: 'all',

    /**
     * Initialize leave module
     */
    init() {
        this.loadEmployeeSelects();
    },

    /**
     * Load employee dropdowns
     */
    loadEmployeeSelects() {
        const empSelect = document.getElementById('leaveEmployee');
        if (empSelect) {
            empSelect.innerHTML = '<option value="">Select Employee</option>' + 
                employees.filter(e => e.status === 'active').map(e => `<option value="${e.id}">${e.firstName} ${e.lastName}</option>`).join('');
        }
        
        const payrollEmpSelect = document.getElementById('payrollEmployee');
        if (payrollEmpSelect) {
            payrollEmpSelect.innerHTML = '<option value="">All Employees</option>' + 
                employees.map(e => `<option value="${e.id}">${e.firstName} ${e.lastName}</option>`).join('');
        }
    },

    /**
     * Load leave page
     */
    loadPage() {
        this.loadEmployeeSelects();
        this.renderBalances();
        this.renderTable(leaveRequests);
    },

    /**
     * Render leave balance cards
     */
    renderBalances() {
        const container = document.getElementById('leaveBalanceGrid');
        if (!container) return;
        
        const totalAnnual = settings.leaveTypes?.find(l => l.type === 'Annual')?.days || 20;
        const totalSick = settings.leaveTypes?.find(l => l.type === 'Sick')?.days || 10;
        const pending = leaveRequests.filter(l => l.status === 'pending').length;
        const approved = leaveRequests.filter(l => l.status === 'approved').length;
        
        container.innerHTML = `
            <div class="leave-balance-card">
                <div class="leave-balance-value" style="color:var(--success)">${totalAnnual}</div>
                <div class="leave-balance-label">Annual Leave (Total)</div>
            </div>
            <div class="leave-balance-card">
                <div class="leave-balance-value" style="color:var(--accent)">${totalSick}</div>
                <div class="leave-balance-label">Sick Leave (Total)</div>
            </div>
            <div class="leave-balance-card">
                <div class="leave-balance-value" style="color:var(--warning)">${pending}</div>
                <div class="leave-balance-label">Pending Requests</div>
            </div>
            <div class="leave-balance-card">
                <div class="leave-balance-value" style="color:var(--info)">${approved}</div>
                <div class="leave-balance-label">Approved This Month</div>
            </div>
        `;
    },

    /**
     * Render leave requests table
     */
    renderTable(data) {
        const tbody = document.getElementById('leaveTableBody');
        if (!tbody) return;
        
        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-secondary);padding:40px">No leave requests found.</td></tr>';
            return;
        }

        tbody.innerHTML = data.map(leave => {
            const emp = employees.find(e => e.id === leave.employeeId);
            return `
                <tr>
                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</strong></td>
                    <td>${leave.type}</td>
                    <td>${leave.startDate}</td>
                    <td>${leave.endDate}</td>
                    <td>${leave.days}</td>
                    <td>${truncateText(leave.reason, 30)}</td>
                    <td><span class="status-badge ${leave.status}">${leave.status}</span></td>
                    <td>
                        <div class="action-btns">
                            ${leave.status === 'pending' ? `
                            <button class="btn btn-sm btn-success" onclick="LeaveModule.approve('${leave.id}')" title="Approve"><i class="fas fa-check"></i></button>
                            <button class="btn btn-sm btn-danger" onclick="LeaveModule.reject('${leave.id}')" title="Reject"><i class="fas fa-times"></i></button>
                            ` : ''}
                            <button class="btn btn-sm btn-secondary" onclick="LeaveModule.delete('${leave.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    /**
     * Filter leave requests
     */
    filter(status) {
        this.currentFilter = status;
        
        document.querySelectorAll('#leavePage .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        if (event && event.target) {
            event.target.classList.add('active');
        }
        
        let filtered = leaveRequests;
        if (status !== 'all') {
            filtered = leaveRequests.filter(l => l.status === status);
        }
        this.renderTable(filtered);
    },

    /**
     * Save leave request
     */
    saveRequest() {
        const employeeId = document.getElementById('leaveEmployee').value;
        const type = document.getElementById('leaveType').value;
        const startDate = document.getElementById('leaveStartDate').value;
        const endDate = document.getElementById('leaveEndDate').value;
        const reason = document.getElementById('leaveReason').value.trim();

        if (!employeeId || !startDate || !endDate || !reason) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        // Check dates
        if (new Date(startDate) > new Date(endDate)) {
            showToast('End date must be after start date', 'error');
            return;
        }

        const days = calculateDays(startDate, endDate);

        // Check leave balance
        const balance = leaveBalances[employeeId];
        if (balance) {
            const used = balance.used[type] || 0;
            const total = settings.leaveTypes?.find(l => l.type === type)?.days || 0;
            if (used + days > total) {
                showToast(`Insufficient ${type} leave balance. You have ${total - used} days remaining.`, 'error');
                return;
            }
        }

        const newLeave = {
            id: generateId(),
            employeeId,
            type,
            startDate,
            endDate,
            days,
            reason,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        leaveRequests.push(newLeave);
        StorageManager.setLeaveRequests(leaveRequests);
        
        closeModal('leaveRequestModal');
        document.getElementById('leaveRequestForm').reset();
        setDefaultDates();
        
        this.loadPage();
        showToast('Leave request submitted!', 'success');
    },

    /**
     * Approve leave request
     */
    approve(id) {
        const leave = leaveRequests.find(l => l.id === id);
        if (!leave) return;
        
        leave.status = 'approved';
        
        // Update leave balance
        if (leaveBalances[leave.employeeId]) {
            if (!leaveBalances[leave.employeeId].used[leave.type]) {
                leaveBalances[leave.employeeId].used[leave.type] = 0;
            }
            leaveBalances[leave.employeeId].used[leave.type] += leave.days;
        }
        
        StorageManager.setLeaveRequests(leaveRequests);
        StorageManager.setLeaveBalances(leaveBalances);
        
        this.loadPage();
        showToast('Leave approved!', 'success');
    },

    /**
     * Reject leave request
     */
    reject(id) {
        const leave = leaveRequests.find(l => l.id === id);
        if (!leave) return;
        
        leave.status = 'rejected';
        StorageManager.setLeaveRequests(leaveRequests);
        
        this.loadPage();
        showToast('Leave rejected!', 'success');
    },

    /**
     * Delete leave request
     */
    delete(id) {
        if (confirm('Delete this leave request?')) {
            leaveRequests = leaveRequests.filter(l => l.id !== id);
            StorageManager.setLeaveRequests(leaveRequests);
            
            this.loadPage();
            showToast('Leave request deleted!', 'success');
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LeaveModule };
}
