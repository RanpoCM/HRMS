// ==================== HRMS APPLICATION - MODULAR VERSION ====================

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    initializeLeaveBalances();
    setupEventListeners();
    loadPage('dashboard');
    setDefaultDates();
});

function loadFromStorage() {
    employees = StorageManager.getEmployees();
    departments = StorageManager.getDepartments();
    leaveRequests = StorageManager.getLeaveRequests();
    attendance = StorageManager.getAttendance();
    payroll = StorageManager.getPayroll();
    settings = StorageManager.getSettings();
    leaveBalances = StorageManager.getLeaveBalances();
}

function initializeLeaveBalances() {
    employees.forEach(emp => {
        if (!leaveBalances[emp.id]) {
            leaveBalances[emp.id] = {
                Annual: 20,
                Sick: 10,
                Personal: 5,
                Maternity: 90,
                Paternity: 14,
                used: { Annual: 0, Sick: 0, Personal: 0, Maternity: 0, Paternity: 0 }
            };
        }
    });
    StorageManager.setLeaveBalances(leaveBalances);
}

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
        case 'employees': EmployeesModule.loadPage(); break;
        case 'departments': DepartmentsModule.loadPage(); break;
        case 'leave': LeaveModule.loadPage(); break;
        case 'attendance': AttendanceModule.loadPage(); break;
        case 'payroll': PayrollModule.loadPage(); break;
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
                    <div class="employee-avatar">${getInitials(emp.firstName, emp.lastName)}</div>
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
                            <div class="activity-title">${getEmployeeName(leave.employeeId)} - ${leave.type}</div>
                            <div class="activity-time">${leave.startDate} to ${leave.endDate} (${leave.days} days)</div>
                        </div>
                        <span class="status-badge ${leave.status}">${leave.status}</span>
                    </li>
                `;
            }).join('');
        }
    }
}

// ==================== REPORTS ====================

function loadReports() {
    currentReportType = 'employee';
    generateReport('employee');
}

function showReport(type) {
    document.querySelectorAll('#reportsPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
    currentReportType = type;
    generateReport(type);
}

function generateReport(type) {
    const content = document.getElementById('reportContent');
    if (!content) return;

    let html = '';

    switch(type) {
        case 'employee':
            const activeCount = employees.filter(e => e.status === 'active').length;
            const inactiveCount = employees.filter(e => e.status === 'inactive').length;
            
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
                            <div style="font-size:32px;font-weight:700;color:var(--info)">${departments.length}</div>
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
                Department: getDepartmentName(e.department),
                Position: e.position,
                Salary: e.salary,
                HireDate: e.hireDate,
                Status: e.status
            }));
            filename = 'employees_report.csv';
            break;
        case 'attendance':
            data = attendance.map(a => ({
                Employee: getEmployeeName(a.employeeId),
                Date: a.date,
                CheckIn: a.checkIn,
                CheckOut: a.checkOut || 'N/A',
                Hours: a.workingHours,
                Status: a.status
            }));
            filename = 'attendance_report.csv';
            break;
        case 'leave':
            data = leaveRequests.map(l => ({
                Employee: getEmployeeName(l.employeeId),
                Type: l.type,
                StartDate: l.startDate,
                EndDate: l.endDate,
                Days: l.days,
                Reason: l.reason,
                Status: l.status
            }));
            filename = 'leave_report.csv';
            break;
        case 'payroll':
            data = payroll.map(p => ({
                Employee: getEmployeeName(p.employeeId),
                Month: p.month,
                BaseSalary: p.baseSalary,
                Bonus: p.bonus,
                Tax: p.tax,
                Deductions: p.deductions,
                NetPay: p.netPay,
                Status: p.status
            }));
            filename = 'payroll_report.csv';
            break;
    }

    if (exportToCSV(data, filename)) {
        showToast(`Report exported as ${filename}`, 'success');
    } else {
        showToast('No data to export', 'error');
    }
}

// ==================== SETTINGS ====================

function loadSettings() {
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
    
    StorageManager.setSettings(settings);
    showToast('Settings saved successfully!', 'success');
}

function showSettingsTab(tabName) {
    document.querySelectorAll('#settingsPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
    showToast(`Showing ${tabName} settings`, 'info');
}

// ==================== GLOBAL FUNCTIONS ====================

function showNotifications() {
    const pending = leaveRequests.filter(l => l.status === 'pending').length;
    showToast(`You have ${pending} pending leave request(s)`, 'info');
}
