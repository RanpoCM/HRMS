// ==================== HRMS APPLICATION - ENHANCED VERSION ====================

// Sample Data
let employees = [
    { id: '1', firstName: 'John', lastName: 'Smith', email: 'john.smith@company.com', phone: '+1 234 567 8901', department: 'Engineering', position: 'Software Engineer', salary: 75000, hireDate: '2023-01-15', status: 'active', address: '123 Main St' },
    { id: '2', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah.j@company.com', phone: '+1 234 567 8902', department: 'HR', position: 'HR Manager', salary: 65000, hireDate: '2022-06-20', status: 'active', address: '456 Oak Ave' },
    { id: '3', firstName: 'Michael', lastName: 'Brown', email: 'michael.b@company.com', phone: '+1 234 567 8903', department: 'Marketing', position: 'Marketing Director', salary: 80000, hireDate: '2021-03-10', status: 'active', address: '789 Pine Rd' },
    { id: '4', firstName: 'Emily', lastName: 'Davis', email: 'emily.d@company.com', phone: '+1 234 567 8904', department: 'Finance', position: 'Financial Analyst', salary: 60000, hireDate: '2023-08-01', status: 'active', address: '321 Elm St' },
    { id: '5', firstName: 'David', lastName: 'Wilson', email: 'david.w@company.com', phone: '+1 234 567 8905', department: 'Engineering', position: 'Senior Developer', salary: 90000, hireDate: '2020-11-05', status: 'active', address: '654 Maple Dr' }
];

let departments = [
    { id: 'Engineering', name: 'Engineering', description: 'Software development and technical operations', manager: 'David Wilson' },
    { id: 'HR', name: 'Human Resources', description: 'Employee management and recruitment', manager: 'Sarah Johnson' },
    { id: 'Marketing', name: 'Marketing', description: 'Marketing and brand management', manager: 'Michael Brown' },
    { id: 'Finance', name: 'Finance', description: 'Financial planning and accounting', manager: 'Emily Davis' }
];

let leaveRequests = [
    { id: '1', employeeId: '1', type: 'Annual', startDate: '2024-02-15', endDate: '2024-02-20', days: 5, reason: 'Family vacation', status: 'pending' },
    { id: '2', employeeId: '2', type: 'Sick', startDate: '2024-02-10', endDate: '2024-02-12', days: 3, reason: 'Medical appointment', status: 'approved' },
    { id: '3', employeeId: '3', type: 'Personal', startDate: '2024-02-25', endDate: '2024-02-25', days: 1, reason: 'Personal matter', status: 'pending' }
];

let attendance = [];
let payroll = [];
let settings = {
    companyName: 'Acme Corporation',
    companyAddress: '123 Business Street, Suite 100, City, State 12345',
    companyPhone: '+1 (555) 123-4567',
    companyEmail: 'contact@acmecorp.com',
    workingHours: { start: '09:00', end: '18:00' },
    leaveTypes: [
        { type: 'Annual', days: 20 },
        { type: 'Sick', days: 10 },
        { type: 'Personal', days: 5 },
        { type: 'Maternity', days: 90 },
        { type: 'Paternity', days: 14 }
    ]
};

// Leave balances per employee
let leaveBalances = {};

let currentReportType = 'employee';

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    initializeLeaveBalances();
    setupEventListeners();
    loadPage('dashboard');
    renderCalendar();
    setDefaultDates();
});

function setDefaultDates() {
    const today = getTodayDate();
    const leaveStart = document.getElementById('leaveStartDate');
    const leaveEnd = document.getElementById('leaveEndDate');
    const attDate = document.getElementById('attendanceDateFilter');
    const payrollMonth = document.getElementById('payrollMonth');
    
    if (leaveStart) leaveStart.value = today;
    if (leaveEnd) leaveEnd.value = today;
    if (attDate) attDate.value = today;
    if (payrollMonth) payrollMonth.value = today.substring(0, 7);
}

function initializeLeaveBalances() {
    employees.forEach(emp => {
        leaveBalances[emp.id] = {
            Annual: 20,
            Sick: 10,
            Personal: 5,
            Maternity: 90,
            Paternity: 14,
            used: { Annual: 0, Sick: 0, Personal: 0, Maternity: 0, Paternity: 0 }
        };
    });
}

function loadFromStorage() {
    const storedEmployees = localStorage.getItem('hrms_employees');
    const storedDepartments = localStorage.getItem('hrms_departments');
    const storedLeave = localStorage.getItem('hrms_leave');
    const storedAttendance = localStorage.getItem('hrms_attendance');
    const storedPayroll = localStorage.getItem('hrms_payroll');
    const storedSettings = localStorage.getItem('hrms_settings');
    const storedBalances = localStorage.getItem('hrms_leave_balances');
    
    if (storedEmployees) employees = JSON.parse(storedEmployees);
    if (storedDepartments) departments = JSON.parse(storedDepartments);
    if (storedLeave) leaveRequests = JSON.parse(storedLeave);
    if (storedAttendance) attendance = JSON.parse(storedAttendance);
    if (storedPayroll) payroll = JSON.parse(storedPayroll);
    if (storedSettings) settings = JSON.parse(storedSettings);
    if (storedBalances) leaveBalances = JSON.parse(storedBalances);
}

function saveToStorage() {
    localStorage.setItem('hrms_employees', JSON.stringify(employees));
    localStorage.setItem('hrms_departments', JSON.stringify(departments));
    localStorage.setItem('hrms_leave', JSON.stringify(leaveRequests));
    localStorage.setItem('hrms_attendance', JSON.stringify(attendance));
    localStorage.setItem('hrms_payroll', JSON.stringify(payroll));
    localStorage.setItem('hrms_settings', JSON.stringify(settings));
    localStorage.setItem('hrms_leave_balances', JSON.stringify(leaveBalances));
}

// ==================== EVENT LISTENERS ====================

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            loadPage(page);
        });
    });

    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('active');
        });
    }

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
}

// ==================== PAGE LOADING ====================

function loadPage(pageName) {
    // Update nav
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const navLink = document.querySelector(`[data-page="${pageName}"]`);
    if (navLink) navLink.classList.add('active');

    // Update page sections
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    const pageSection = document.getElementById(pageName + 'Page');
    if (pageSection) pageSection.classList.add('active');

    // Update title
    const titles = {
        dashboard: 'Dashboard',
        employees: 'Employees',
        departments: 'Departments',
        leave: 'Leave Management',
        attendance: 'Attendance',
        payroll: 'Payroll',
        reports: 'Reports',
        settings: 'Settings'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[pageName] || 'Dashboard';

    // Load page content
    switch(pageName) {
        case 'dashboard': loadDashboard(); break;
        case 'employees': loadEmployees(); break;
        case 'departments': loadDepartments(); break;
        case 'leave': loadLeave(); break;
        case 'attendance': loadAttendance(); break;
        case 'payroll': loadPayroll(); break;
        case 'reports': loadReports(); break;
        case 'settings': loadSettings(); break;
    }
}

// ==================== DASHBOARD ====================

function loadDashboard() {
    const totalEl = document.getElementById('totalEmployees');
    const deptEl = document.getElementById('totalDepartments');
    const pendingEl = document.getElementById('pendingLeaves');
    const attEl = document.getElementById('todayAttendance');
    const today = getTodayDate();
    
    if (totalEl) totalEl.textContent = employees.length;
    if (deptEl) deptEl.textContent = departments.length;
    if (pendingEl) pendingEl.textContent = leaveRequests.filter(l => l.status === 'pending').length;
    if (attEl) attEl.textContent = attendance.filter(a => a.date === today).length;

    // Recent employees
    const recentContainer = document.getElementById('recentEmployees');
    if (recentContainer) {
        const recentEmps = employees.slice(0, 5);
        if (recentEmps.length === 0) {
            recentContainer.innerHTML = '<p style="color:var(--text-secondary);text-align:center;padding:20px">No employees yet</p>';
        } else {
            recentContainer.innerHTML = recentEmps.map(emp => `
                <div class="employee-row">
                    <div class="employee-avatar">${emp.firstName[0]}${emp.lastName[0]}</div>
                    <div class="employee-info">
                        <h4>${emp.firstName} ${emp.lastName}</h4>
                        <p>${emp.position}</p>
                    </div>
                    <span class="status-badge ${emp.status}">${emp.status}</span>
                </div>
            `).join('');
        }
    }

    // Recent leave requests
    const leaveContainer = document.getElementById('recentLeaveRequests');
    if (leaveContainer) {
        const recentLeave = leaveRequests.slice(0, 5);
        if (recentLeave.length === 0) {
            leaveContainer.innerHTML = '<p style="color:var(--text-secondary);text-align:center;padding:20px">No leave requests</p>';
        } else {
            leaveContainer.innerHTML = recentLeave.map(leave => {
                const emp = employees.find(e => e.id === leave.employeeId);
                return `
                    <li class="activity-item">
                        <div class="activity-icon leave"><i class="fas fa-calendar-minus"></i></div>
                        <div class="activity-content">
                            <div class="activity-title">${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'} - ${leave.type}</div>
                            <div class="activity-time">${leave.startDate} to ${leave.endDate} (${leave.days} days)</div>
                        </div>
                        <span class="status-badge ${leave.status}">${leave.status}</span>
                    </li>
                `;
            }).join('');
        }
    }
}

// ==================== EMPLOYEES ====================

function loadEmployees() {
    // Initialize selects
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

    filterEmployees();
}

function filterEmployees() {
    const searchEl = document.getElementById('employeeSearch');
    const deptEl = document.getElementById('departmentFilter');
    const statusEl = document.getElementById('statusFilter');
    
    const search = searchEl ? searchEl.value.toLowerCase() : '';
    const dept = deptEl ? deptEl.value : '';
    const status = statusEl ? statusEl.value : '';

    let filtered = employees.filter(emp => {
        const matchSearch = emp.firstName.toLowerCase().includes(search) || 
                          emp.lastName.toLowerCase().includes(search) ||
                          emp.email.toLowerCase().includes(search) ||
                          emp.position.toLowerCase().includes(search);
        const matchDept = !dept || emp.department === dept;
        const matchStatus = !status || emp.status === status;
        return matchSearch && matchDept && matchStatus;
    });

    renderEmployeesTable(filtered);
}

function renderEmployeesTable(data) {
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
                    <div class="employee-avatar">${emp.firstName[0]}${emp.lastName[0]}</div>
                    <div class="employee-info">
                        <h4>${emp.firstName} ${emp.lastName}</h4>
                        <p>Hired: ${emp.hireDate}</p>
                    </div>
                </div>
            </td>
            <td>${emp.department}</td>
            <td>${emp.position}</td>
            <td>${emp.email}</td>
            <td>${emp.phone}</td>
            <td><span class="status-badge ${emp.status}">${emp.status}</span></td>
            <td>
                <div class="action-btns">
                    <button class="btn btn-icon btn-secondary" onclick="viewEmployee('${emp.id}')" title="View"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-icon btn-secondary" onclick="editEmployee('${emp.id}')" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-icon btn-secondary" onclick="deleteEmployee('${emp.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    
    const infoEl = document.getElementById('employeePaginationInfo');
    if (infoEl) infoEl.textContent = `Showing ${data.length} of ${employees.length} employee${employees.length !== 1 ? 's' : ''}`;
}

function saveEmployee() {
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
        data.id = Date.now().toString();
        employees.push(data);
        // Initialize leave balance for new employee
        leaveBalances[data.id] = {
            Annual: 20, Sick: 10, Personal: 5, Maternity: 90, Paternity: 14,
            used: { Annual: 0, Sick: 0, Personal: 0, Maternity: 0, Paternity: 0 }
        };
        showToast('Employee added successfully!', 'success');
    }

    saveToStorage();
    closeModal('employeeModal');
    document.getElementById('employeeForm').reset();
    loadEmployees();
    loadDepartments();
}

function viewEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;
    
    showToast(`Viewing: ${emp.firstName} ${emp.lastName} - ${emp.position}`, 'info');
}

function editEmployee(id) {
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
}

function deleteEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;
    
    if (confirm(`Are you sure you want to delete ${emp.firstName} ${emp.lastName}?`)) {
        employees = employees.filter(e => e.id !== id);
        delete leaveBalances[id];
        saveToStorage();
        loadEmployees();
        loadDepartments();
        showToast('Employee deleted!', 'success');
    }
}

// ==================== DEPARTMENTS ====================

function loadDepartments() {
    const container = document.getElementById('departmentsGrid');
    if (!container) return;
    
    if (departments.length === 0) {
        container.innerHTML = '<p style="color:var(--text-secondary);text-align:center;padding:40px;grid-column:1/-1">No departments yet. Click "Add Department" to create one.</p>';
        return;
    }
    
    container.innerHTML = departments.map(dept => {
        const count = employees.filter(e => e.department === dept.id).length;
        return `
            <div class="card">
                <h3 class="card-title">${dept.name}</h3>
                <p style="color:var(--text-secondary);margin:12px 0">${dept.description || 'No description'}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px">
                    <span><i class="fas fa-user"></i> ${dept.manager || 'No manager'}</span>
                    <span><i class="fas fa-users"></i> ${count} employees</span>
                </div>
                <div style="margin-top:16px;display:flex;gap:8px">
                    <button class="btn btn-sm btn-primary" onclick="editDepartment('${dept.id}')"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteDepartment('${dept.id}')"><i class="fas fa-trash"></i> Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function saveDepartment() {
    const id = document.getElementById('departmentId').value;
    const data = {
        name: document.getElementById('departmentName').value.trim(),
        description: document.getElementById('departmentDescription').value.trim(),
        manager: document.getElementById('departmentManager').value
    };

    if (!data.name) {
        showToast('Department name is required', 'error');
        return;
    }

    if (id) {
        const index = departments.findIndex(d => d.id === id);
        if (index > -1) {
            departments[index] = { ...departments[index], ...data };
            showToast('Department updated!', 'success');
        }
    } else {
        // Check for duplicate
        if (departments.find(d => d.name.toLowerCase() === data.name.toLowerCase())) {
            showToast('A department with this name already exists', 'error');
            return;
        }
        data.id = data.name;
        departments.push(data);
        showToast('Department added!', 'success');
    }

    saveToStorage();
    closeModal('departmentModal');
    document.getElementById('departmentForm').reset();
    loadDepartments();
}

function editDepartment(id) {
    const dept = departments.find(d => d.id === id);
    if (!dept) return;

    document.getElementById('departmentId').value = dept.id;
    document.getElementById('departmentName').value = dept.name;
    document.getElementById('departmentDescription').value = dept.description || '';
    document.getElementById('departmentManager').value = dept.manager || '';

    document.getElementById('departmentModalTitle').textContent = 'Edit Department';
    openModal('departmentModal');
}

function deleteDepartment(id) {
    const dept = departments.find(d => d.id === id);
    if (!dept) return;
    
    const empCount = employees.filter(e => e.department === id).length;
    let message = `Are you sure you want to delete the ${dept.name} department?`;
    if (empCount > 0) {
        message += ` This department has ${empCount} employee(s).`;
    }
    
    if (confirm(message)) {
        departments = departments.filter(d => d.id !== id);
        // Update employees in this department
        employees.forEach(emp => {
            if (emp.department === id) {
                emp.department = '';
            }
        });
        saveToStorage();
        loadDepartments();
        showToast('Department deleted!', 'success');
    }
}

// ==================== LEAVE ====================

function loadLeave() {
    // Initialize employee select
    const empSelect = document.getElementById('leaveEmployee');
    if (empSelect) {
        empSelect.innerHTML = '<option value="">Select Employee</option>' + 
            employees.filter(e => e.status === 'active').map(e => `<option value="${e.id}">${e.firstName} ${e.lastName}</option>`).join('');
    }
    
    // Initialize payroll employee select
    const payrollEmpSelect = document.getElementById('payrollEmployee');
    if (payrollEmpSelect) {
        payrollEmpSelect.innerHTML = '<option value="">All Employees</option>' + 
            employees.map(e => `<option value="${e.id}">${e.firstName} ${e.lastName}</option>`).join('');
    }
    
    // Render leave balance cards
    renderLeaveBalances();
    
    renderLeaveTable(leaveRequests);
}

function renderLeaveBalances() {
    const container = document.getElementById('leaveBalanceGrid');
    if (!container) return;
    
    const totalAnnual = settings.leaveTypes.find(l => l.type === 'Annual')?.days || 20;
    const totalSick = settings.leaveTypes.find(l => l.type === 'Sick')?.days || 10;
    const pending = leaveRequests.filter(l => l.status === 'pending').length;
    const approved = leaveRequests.filter(l => l.status === 'approved').length;
    const rejected = leaveRequests.filter(l => l.status === 'rejected').length;
    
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
}

function renderLeaveTable(data) {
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
                <td>${leave.reason}</td>
                <td><span class="status-badge ${leave.status}">${leave.status}</span></td>
                <td>
                    <div class="action-btns">
                        ${leave.status === 'pending' ? `
                        <button class="btn btn-sm btn-success" onclick="approveLeave('${leave.id}')" title="Approve"><i class="fas fa-check"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="rejectLeave('${leave.id}')" title="Reject"><i class="fas fa-times"></i></button>
                        ` : ''}
                        <button class="btn btn-sm btn-secondary" onclick="deleteLeave('${leave.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function saveLeaveRequest() {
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

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Check leave balance
    const balance = leaveBalances[employeeId];
    if (balance) {
        const used = balance.used[type] || 0;
        const total = settings.leaveTypes.find(l => l.type === type)?.days || 0;
        if (used + days > total) {
            showToast(`Insufficient ${type} leave balance. You have ${total - used} days remaining.`, 'error');
            return;
        }
    }

    const newLeave = {
        id: Date.now().toString(),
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
    saveToStorage();
    closeModal('leaveRequestModal');
    document.getElementById('leaveRequestForm').reset();
    setDefaultDates();
    loadLeave();
    showToast('Leave request submitted!', 'success');
}

function approveLeave(id) {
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
    
    saveToStorage();
    loadLeave();
    showToast('Leave approved!', 'success');
}

function rejectLeave(id) {
    const leave = leaveRequests.find(l => l.id === id);
    if (!leave) return;
    
    leave.status = 'rejected';
    saveToStorage();
    loadLeave();
    showToast('Leave rejected!', 'success');
}

function deleteLeave(id) {
    if (confirm('Delete this leave request?')) {
        leaveRequests = leaveRequests.filter(l => l.id !== id);
        saveToStorage();
        loadLeave();
        showToast('Leave request deleted!', 'success');
    }
}

function filterLeaveRequests(status) {
    document.querySelectorAll('#leavePage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    let filtered = leaveRequests;
    if (status !== 'all') {
        filtered = leaveRequests.filter(l => l.status === status);
    }
    renderLeaveTable(filtered);
}

// ==================== ATTENDANCE ====================

function loadAttendance() {
    // Update counts
    const today = getTodayDate();
    const todayAtt = attendance.filter(a => a.date === today);
    const activeEmployees = employees.filter(e => e.status === 'active').length;
    
    const presentEl = document.getElementById('presentCount');
    const absentEl = document.getElementById('absentCount');
    const lateEl = document.getElementById('lateCount');
    
    const present = todayAtt.filter(a => a.status === 'present').length;
    const late = todayAtt.filter(a => a.status === 'late').length;
    const absent = activeEmployees - present - late;
    
    if (presentEl) presentEl.textContent = present;
    if (absentEl) absentEl.textContent = Math.max(0, absent);
    if (lateEl) lateEl.textContent = late;

    filterAttendance();
}

function filterAttendance() {
    const dateEl = document.getElementById('attendanceDateFilter');
    const date = dateEl ? dateEl.value : getTodayDate();
    let filtered = attendance.filter(a => a.date === date);
    renderAttendanceTable(filtered);
}

function renderAttendanceTable(data) {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;
    
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:40px">No attendance records for this date.</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(att => {
        const emp = employees.find(e => e.id === att.employeeId);
        return `
            <tr>
                <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</strong></td>
                <td>${att.date}</td>
                <td>${att.checkIn || '-'}</td>
                <td>${att.checkOut || '-'}</td>
                <td>${att.workingHours || 0} hrs</td>
                <td><span class="status-badge ${att.status}">${att.status}</span></td>
            </tr>
        `;
    }).join('');
}

function markAttendance() {
    // Show a better modal for marking attendance
    const empSelect = document.getElementById('markAttendanceEmployee');
    if (empSelect) {
        const activeEmployees = employees.filter(e => e.status === 'active');
        empSelect.innerHTML = '<option value="">Select Employee</option>' + 
            activeEmployees.map(e => `<option value="${e.id}">${e.firstName} ${e.lastName}</option>`).join('');
    }
    
    // Set current time
    const checkInTime = document.getElementById('markCheckIn');
    if (checkInTime) {
        checkInTime.value = new Date().toTimeString().slice(0, 5);
    }
    
    openModal('markAttendanceModal');
}

function saveMarkAttendance() {
    const employeeId = document.getElementById('markAttendanceEmployee').value;
    const date = document.getElementById('markAttendanceDate').value || getTodayDate();
    const checkIn = document.getElementById('markCheckIn').value;
    const checkOut = document.getElementById('markCheckOut').value;
    const status = document.getElementById('markAttendanceStatus').value;

    if (!employeeId || !checkIn) {
        showToast('Please select an employee and check-in time', 'error');
        return;
    }

    // Check if already marked
    const existing = attendance.find(a => a.employeeId === employeeId && a.date === date);
    if (existing) {
        showToast('Attendance already marked for this employee today', 'error');
        return;
    }

    // Calculate working hours
    let workingHours = 0;
    if (checkIn && checkOut) {
        const [inH, inM] = checkIn.split(':').map(Number);
        const [outH, outM] = checkOut.split(':').map(Number);
        workingHours = ((outH * 60 + outM) - (inH * 60 + inM)) / 60;
    }

    attendance.push({
        id: Date.now().toString(),
        employeeId,
        date,
        checkIn,
        checkOut: checkOut || '',
        status,
        workingHours: Math.max(0, workingHours)
    });

    saveToStorage();
    closeModal('markAttendanceModal');
    loadAttendance();
    showToast('Attendance marked successfully!', 'success');
}

// ==================== PAYROLL ====================

function loadPayroll() {
    // Calculate totals
    const totalSalary = employees.reduce((sum, e) => sum + (e.salary || 0), 0);
    const totalDeductions = payroll.reduce((sum, p) => sum + (p.deductions || 0), 0);
    const totalBonuses = payroll.reduce((sum, p) => sum + (p.bonus || 0), 0);
    const netPay = totalSalary + totalBonuses - totalDeductions;

    const totalSalaryEl = document.getElementById('totalSalary');
    const totalDedEl = document.getElementById('totalDeductions');
    const totalBonusEl = document.getElementById('totalBonuses');
    const netPayEl = document.getElementById('netPay');

    if (totalSalaryEl) totalSalaryEl.textContent = formatCurrency(totalSalary);
    if (totalDedEl) totalDedEl.textContent = formatCurrency(totalDeductions);
    if (totalBonusEl) totalBonusEl.textContent = formatCurrency(totalBonuses);
    if (netPayEl) netPayEl.textContent = formatCurrency(netPay);

    renderPayrollTable();
}

function renderPayrollTable() {
    const tbody = document.getElementById('payrollTableBody');
    if (!tbody) return;
    
    if (!payroll.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:40px">No payroll records. Click "Generate Payroll" to create one.</td></tr>';
        return;
    }

    tbody.innerHTML = payroll.map(p => {
        const emp = employees.find(e => e.id === p.employeeId);
        return `
            <tr>
                <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</strong><br><small style="color:var(--text-secondary)">${p.month}</small></td>
                <td>${formatCurrency(p.baseSalary)}</td>
                <td style="color:var(--warning)">+${formatCurrency(p.bonus)}</td>
                <td style="color:var(--accent)">-${formatCurrency(p.deductions)}</td>
                <td><strong style="color:var(--success)">${formatCurrency(p.netPay)}</strong></td>
                <td><span class="status-badge ${p.status}">${p.status}</span></td>
                <td><button class="btn btn-sm btn-secondary" onclick="viewPayrollSlip('${p.id}')"><i class="fas fa-file-invoice"></i></button></td>
            </tr>
        `;
    }).join('');
}

function generatePayroll() {
    const month = document.getElementById('payrollMonth').value;
    const employeeId = document.getElementById('payrollEmployee').value;
    const bonus = parseFloat(document.getElementById('payrollBonus').value) || 0;
    const deductions = parseFloat(document.getElementById('payrollDeductions').value) || 0;

    if (!month) {
        showToast('Please select a month', 'error');
        return;
    }

    // Check if payroll already exists for this month
    const existingMonth = payroll.find(p => p.month === month && (!employeeId || p.employeeId === employeeId));
    if (existingMonth && !confirm('Payroll already exists for this month. Generate again?')) {
        return;
    }

    let employeesToProcess = employees;
    if (employeeId) {
        employeesToProcess = employees.filter(e => e.id === employeeId);
    }

    employeesToProcess.forEach(emp => {
        const monthlySalary = (emp.salary || 0) / 12;
        const tax = monthlySalary * 0.1; // 10% tax
        const netPay = monthlySalary + bonus - deductions - tax;
        
        // Remove existing payroll for this employee/month
        payroll = payroll.filter(p => !(p.employeeId === emp.id && p.month === month));
        
        payroll.push({
            id: Date.now().toString() + Math.random(),
            employeeId: emp.id,
            month,
            baseSalary: monthlySalary,
            bonus,
            deductions,
            tax,
            netPay,
            status: 'paid',
            generatedAt: new Date().toISOString()
        });
    });

    saveToStorage();
    closeModal('payrollModal');
    document.getElementById('payrollForm').reset();
    setDefaultDates();
    loadPayroll();
    showToast(`Payroll generated for ${employeesToProcess.length} employee(s)!`, 'success');
}

function viewPayrollSlip(id) {
    const p = payroll.find(pay => pay.id === id);
    if (!p) return;
    
    const emp = employees.find(e => e.id === p.employeeId);
    const slipContent = `
        PAYSLIP - ${p.month}
        ====================
        Employee: ${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}
        Department: ${emp?.department || 'N/A'}
        Position: ${emp?.position || 'N/A'}
        
        Earnings:
        Base Salary: ${formatCurrency(p.baseSalary)}
        Bonus: ${formatCurrency(p.bonus)}
        
        Deductions:
        Tax (10%): ${formatCurrency(p.tax)}
        Other: ${formatCurrency(p.deductions)}
        
        ====================
        NET PAY: ${formatCurrency(p.netPay)}
        ====================
    `;
    alert(slipContent);
}

// ==================== REPORTS ====================

function loadReports() {
    // Set default report type
    currentReportType = 'employee';
    generateReport('employee');
}

function showReport(type) {
    document.querySelectorAll('#reportsPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    currentReportType = type;
    generateReport(type);
}

function generateReport(type) {
    const content = document.getElementById('reportContent');
    if (!content) return;

    let html = '';
    const today = getTodayDate();

    switch(type) {
        case 'employee':
            const activeCount = employees.filter(e => e.status === 'active').length;
            const inactiveCount = employees.filter(e => e.status === 'inactive').length;
            const deptCount = departments.length;
            
            html = `
                <div style="padding:20px">
                    <h4 style="margin-bottom:20px">Employee Summary</h4>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px">
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--success)">${activeCount}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Active</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--accent)">${inactiveCount}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Inactive</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--info)">${deptCount}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Departments</div>
                        </div>
                    </div>
                    <h5 style="margin-bottom:12px">Employees by Department</h5>
                    <table style="width:100%;font-size:14px">
                        <tr style="border-bottom:1px solid var(--border)">
                            <th style="padding:8px;text-align:left">Department</th>
                            <th style="padding:8px;text-align:right">Count</th>
                        </tr>
                        ${departments.map(d => {
                            const count = employees.filter(e => e.department === d.id).length;
                            return `<tr style="border-bottom:1px solid var(--border)"><td style="padding:8px">${d.name}</td><td style="padding:8px;text-align:right">${count}</td></tr>`;
                        }).join('')}
                    </table>
                </div>
            `;
            break;
            
        case 'attendance':
            const totalPresent = attendance.filter(a => a.status === 'present').length;
            const totalLate = attendance.filter(a => a.status === 'late').length;
            const totalAbsent = attendance.length - totalPresent - totalLate;
            const avgHours = attendance.length > 0 ? (attendance.reduce((sum, a) => sum + (a.workingHours || 0), 0) / attendance.length).toFixed(1) : 0;
            
            html = `
                <div style="padding:20px">
                    <h4 style="margin-bottom:20px">Attendance Summary</h4>
                    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px">
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--success)">${totalPresent}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Present</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--warning)">${totalLate}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Late</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--accent)">${totalAbsent}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Absent</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--info)">${avgHours}h</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Avg Hours</div>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case 'leave':
            const pendingLeave = leaveRequests.filter(l => l.status === 'pending').length;
            const approvedLeave = leaveRequests.filter(l => l.status === 'approved').length;
            const rejectedLeave = leaveRequests.filter(l => l.status === 'rejected').length;
            const totalDays = leaveRequests.reduce((sum, l) => sum + (l.days || 0), 0);
            
            html = `
                <div style="padding:20px">
                    <h4 style="margin-bottom:20px">Leave Summary</h4>
                    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px">
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--warning)">${pendingLeave}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Pending</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--success)">${approvedLeave}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Approved</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--accent)">${rejectedLeave}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Rejected</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--info)">${totalDays}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Total Days</div>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case 'payroll':
            const totalPayroll = payroll.reduce((sum, p) => sum + (p.netPay || 0), 0);
            const totalBonus = payroll.reduce((sum, p) => sum + (p.bonus || 0), 0);
            const totalTax = payroll.reduce((sum, p) => sum + (p.tax || 0), 0);
            
            html = `
                <div style="padding:20px">
                    <h4 style="margin-bottom:20px">Payroll Summary</h4>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px">
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--success)">${formatCurrency(totalPayroll)}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Total Net Pay</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--warning)">${formatCurrency(totalBonus)}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Total Bonus</div>
                        </div>
                        <div style="background:var(--bg);padding:16px;border-radius:8px;text-align:center">
                            <div style="font-size:32px;font-weight:700;color:var(--accent)">${formatCurrency(totalTax)}</div>
                            <div style="font-size:12px;color:var(--text-secondary)">Total Tax</div>
                        </div>
                    </div>
                </div>
            `;
            break;
    }

    content.innerHTML = html;
}

function exportReport() {
    let data = [];
    let filename = '';
    
    switch(currentReportType) {
        case 'employee':
            data = employees.map(e => ({
                Name: `${e.firstName} ${e.lastName}`,
                Email: e.email,
                Phone: e.phone,
                Department: e.department,
                Position: e.position,
                Salary: e.salary,
                HireDate: e.hireDate,
                Status: e.status
            }));
            filename = 'employees_report.csv';
            break;
        case 'attendance':
            data = attendance.map(a => {
                const emp = employees.find(e => e.id === a.employeeId);
                return {
                    Employee: emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown',
                    Date: a.date,
                    CheckIn: a.checkIn,
                    CheckOut: a.checkOut || 'N/A',
                    Hours: a.workingHours,
                    Status: a.status
                };
            });
            filename = 'attendance_report.csv';
            break;
        case 'leave':
            data = leaveRequests.map(l => {
                const emp = employees.find(e => e.id === l.employeeId);
                return {
                    Employee: emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown',
                    Type: l.type,
                    StartDate: l.startDate,
                    EndDate: l.endDate,
                    Days: l.days,
                    Reason: l.reason,
                    Status: l.status
                };
            });
            filename = 'leave_report.csv';
            break;
        case 'payroll':
            data = payroll.map(p => {
                const emp = employees.find(e => e.id === p.employeeId);
                return {
                    Employee: emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown',
                    Month: p.month,
                    BaseSalary: p.baseSalary,
                    Bonus: p.bonus,
                    Tax: p.tax,
                    Deductions: p.deductions,
                    NetPay: p.netPay,
                    Status: p.status
                };
            });
            filename = 'payroll_report.csv';
            break;
    }

    // Convert to CSV
    if (data.length === 0) {
        showToast('No data to export', 'error');
        return;
    }
    
    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))
    ].join('\n');

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast(`Report exported as ${filename}`, 'success');
}

// ==================== SETTINGS ====================

function loadSettings() {
    // Load company info
    const companyName = document.getElementById('companyName');
    const companyAddress = document.getElementById('companyAddress');
    const companyPhone = document.getElementById('companyPhone');
    const companyEmail = document.getElementById('companyEmail');
    
    if (companyName) companyName.value = settings.companyName || '';
    if (companyAddress) companyAddress.value = settings.companyAddress || '';
    if (companyPhone) companyPhone.value = settings.companyPhone || '';
    if (companyEmail) companyEmail.value = settings.companyEmail || '';
}

function saveSettings() {
    settings.companyName = document.getElementById('companyName').value;
    settings.companyAddress = document.getElementById('companyAddress').value;
    settings.companyPhone = document.getElementById('companyPhone').value;
    settings.companyEmail = document.getElementById('companyEmail').value;
    
    saveToStorage();
    showToast('Settings saved successfully!', 'success');
}

function showSettingsTab(tabName) {
    document.querySelectorAll('#settingsPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    showToast(`Showing ${tabName} settings`, 'info');
}

// ==================== UTILITIES ====================

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function showToast(message, type) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = toast?.querySelector('.toast-icon i');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.className = `toast ${type} show`;
        
        if (toastIcon) {
            toastIcon.className = type === 'success' ? 'fas fa-check' : 
                                type === 'error' ? 'fas fa-times' : 'fas fa-info-circle';
        }
        
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

function navigateTo(page) {
    loadPage(page);
}

function showNotifications() {
    const pending = leaveRequests.filter(l => l.status === 'pending').length;
    showToast(`You have ${pending} pending leave request(s)`, 'info');
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function formatCurrency(amount) {
    return '$' + (amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function renderCalendar() {
    const calendar = document.getElementById('attendanceCalendar');
    if (!calendar) return;

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    let html = days.map(d => `<div class="calendar-header">${d}</div>`).join('');
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Empty cells for days before first
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day" style="visibility:hidden"></div>';
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const att = attendance.find(a => a.date === dayStr);
        let className = 'calendar-day';
        
        if (i === today.getDate()) className += ' today';
        else if (att) className += ` ${att.status}`;
        
        html += `<div class="${className}" onclick="filterAttendanceByDate('${dayStr}')">${i}</div>`;
    }
    calendar.innerHTML = html;
}

function filterAttendanceByDate(date) {
    const dateInput = document.getElementById('attendanceDateFilter');
    if (dateInput) {
        dateInput.value = date;
        filterAttendance();
    }
}
