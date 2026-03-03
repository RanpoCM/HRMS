// ==================== EMPLOYEES MODULE ====================

const EmployeesModule = {
    /**
     * Initialize employees module
     */
    init() {
        this.loadEmployeeSelects();
    },

    /**
     * Load employee dropdowns
     */
    loadEmployeeSelects() {
        const deptSelect = document.getElementById('employeeDepartment');
        const filterSelect = document.getElementById('departmentFilter');
        const managerSelect = document.getElementById('departmentManager');
        
        const deptOptions = '<option value="">Select Department</option>' + 
            departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
        
        if (deptSelect) deptSelect.innerHTML = deptOptions;
        if (filterSelect) filterSelect.innerHTML = '<option value="">All Departments</option>' + 
            departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
        if (managerSelect) {
            managerSelect.innerHTML = '<option value="">Select Manager</option>' + 
                employees.map(e => `<option value="${e.firstName} ${e.lastName}">${e.firstName} ${e.lastName}</option>`).join('');
        }
    },

    /**
     * Load employees page
     */
    loadPage() {
        this.loadEmployeeSelects();
        this.filter();
    },

    /**
     * Filter employees based on search/filter inputs
     */
    filter() {
        const searchEl = document.getElementById('employeeSearch');
        const deptEl = document.getElementById('departmentFilter');
        const statusEl = document.getElementById('statusFilter');
        
        const search = searchEl ? searchEl.value.toLowerCase() : '';
        const dept = deptEl ? deptEl.value : '';
        const status = statusEl ? statusEl.value : '';

        const filtered = employees.filter(emp => {
            const matchSearch = emp.firstName.toLowerCase().includes(search) || 
                              emp.lastName.toLowerCase().includes(search) ||
                              emp.email.toLowerCase().includes(search) ||
                              emp.position.toLowerCase().includes(search);
            const matchDept = !dept || emp.department === dept;
            const matchStatus = !status || emp.status === status;
            return matchSearch && matchDept && matchStatus;
        });

        this.renderTable(filtered);
    },

    /**
     * Render employees table
     */
    renderTable(data) {
        const tbody = document.getElementById('employeesTableBody');
        if (!tbody) return;
        
        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:40px">No employees found. Click "Add Employee" to create one.</td></tr>';
            return;
        }

        tbody.innerHTML = data.map(emp => `
            <tr>
                <td>
                    <div class="employee-cell">
                        <div class="employee-avatar">${getInitials(emp.firstName, emp.lastName)}</div>
                        <div class="employee-info">
                            <h4>${emp.firstName} ${emp.lastName}</h4>
                            <p>Hired: ${emp.hireDate}</p>
                        </div>
                    </div>
                </td>
                <td>${getDepartmentName(emp.department)}</td>
                <td>${emp.position}</td>
                <td>${emp.email}</td>
                <td>${emp.phone}</td>
                <td><span class="status-badge ${emp.status}">${emp.status}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-icon btn-secondary" onclick="EmployeesModule.view('${emp.id}')" title="View"><i class="fas fa-eye"></i></button>
                        <button class="btn btn-icon btn-secondary" onclick="EmployeesModule.edit('${emp.id}')" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-icon btn-secondary" onclick="EmployeesModule.delete('${emp.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        const infoEl = document.getElementById('employeePaginationInfo');
        if (infoEl) infoEl.textContent = `Showing ${data.length} of ${employees.length} employee${employees.length !== 1 ? 's' : ''}`;
    },

    /**
     * Save employee (create or update)
     */
    save() {
        const id = document.getElementById('employeeId').value;
        const data = {
            firstName: document.getElementById('employeeFirstName').value.trim(),
            lastName: document.getElementById('employeeLastName').value.trim(),
            email: document.getElementById('employeeEmail').value.trim(),
            phone: document.getElementById('employeePhone').value.trim(),
            department: document.getElementById('employeeDepartment').value,
            position: document.getElementById('employeePosition').value.trim(),
            salary: parseFloat(document.getElementById('employeeSalary').value),
            hireDate: document.getElementById('employeeHireDate').value,
            status: document.getElementById('employeeStatus').value,
            address: document.getElementById('employeeAddress').value.trim()
        };

        // Validation
        if (!data.firstName || !data.lastName || !data.email || !data.department || !data.position || !data.salary || !data.hireDate) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        // Check duplicate email
        const duplicate = employees.find(e => e.email === data.email && (!id || e.id !== id));
        if (duplicate) {
            showToast('An employee with this email already exists', 'error');
            return;
        }

        if (id) {
            const index = employees.findIndex(e => e.id === id);
            if (index > -1) {
                employees[index] = { ...employees[index], ...data };
                showToast('Employee updated successfully!', 'success');
            }
        } else {
            data.id = generateId();
            employees.push(data);
            // Initialize leave balance for new employee
            leaveBalances[data.id] = {
                Annual: 20, Sick: 10, Personal: 5, Maternity: 90, Paternity: 14,
                used: { Annual: 0, Sick: 0, Personal: 0, Maternity: 0, Paternity: 0 }
            };
            showToast('Employee added successfully!', 'success');
        }

        StorageManager.setEmployees(employees);
        StorageManager.setLeaveBalances(leaveBalances);
        
        closeModal('employeeModal');
        document.getElementById('employeeForm').reset();
        this.loadPage();
        DepartmentsModule.loadPage();
    },

    /**
     * View employee details
     */
    view(id) {
        const emp = employees.find(e => e.id === id);
        if (!emp) return;
        
        showToast(`Viewing: ${emp.firstName} ${emp.lastName} - ${emp.position}`, 'info');
    },

    /**
     * Edit employee
     */
    edit(id) {
        const emp = employees.find(e => e.id === id);
        if (!emp) return;

        document.getElementById('employeeId').value = emp.id;
        document.getElementById('employeeFirstName').value = emp.firstName;
        document.getElementById('employeeLastName').value = emp.lastName;
        document.getElementById('employeeEmail').value = emp.email;
        document.getElementById('employeePhone').value = emp.phone;
        document.getElementById('employeeDepartment').value = emp.department;
        document.getElementById('employeePosition').value = emp.position;
        document.getElementById('employeeSalary').value = emp.salary;
        document.getElementById('employeeHireDate').value = emp.hireDate;
        document.getElementById('employeeStatus').value = emp.status;
        document.getElementById('employeeAddress').value = emp.address || '';

        document.getElementById('employeeModalTitle').textContent = 'Edit Employee';
        openModal('employeeModal');
    },

    /**
     * Delete employee
     */
    delete(id) {
        const emp = employees.find(e => e.id === id);
        if (!emp) return;
        
        if (confirm(`Are you sure you want to delete ${emp.firstName} ${emp.lastName}?`)) {
            employees = employees.filter(e => e.id !== id);
            delete leaveBalances[id];
            
            StorageManager.setEmployees(employees);
            StorageManager.setLeaveBalances(leaveBalances);
            
            this.loadPage();
            DepartmentsModule.loadPage();
            showToast('Employee deleted!', 'success');
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EmployeesModule };
}
