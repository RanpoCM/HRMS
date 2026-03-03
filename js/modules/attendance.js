// ==================== ATTENDANCE MODULE ====================

const AttendanceModule = {
    /**
     * Initialize attendance module
     */
    init() {
        this.loadEmployeeSelects();
    },

    /**
     * Load employee dropdowns
     */
    loadEmployeeSelects() {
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
    },

    /**
     * Load attendance page
     */
    loadPage() {
        this.loadEmployeeSelects();
        this.updateCounts();
        this.renderCalendar();
        this.filter();
    },

    /**
     * Update attendance counts
     */
    updateCounts() {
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
    },

    /**
     * Render attendance calendar
     */
    renderCalendar() {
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
            
            html += `<div class="${className}" onclick="AttendanceModule.filterByDate('${dayStr}')">${i}</div>`;
        }
        calendar.innerHTML = html;
    },

    /**
     * Filter attendance by date
     */
    filter() {
        const dateEl = document.getElementById('attendanceDateFilter');
        const date = dateEl ? dateEl.value : getTodayDate();
        let filtered = attendance.filter(a => a.date === date);
        this.renderTable(filtered);
    },

    /**
     * Filter by specific date from calendar
     */
    filterByDate(date) {
        const dateInput = document.getElementById('attendanceDateFilter');
        if (dateInput) {
            dateInput.value = date;
            this.filter();
        }
    },

    /**
     * Render attendance table
     */
    renderTable(data) {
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
    },

    /**
     * Open mark attendance modal
     */
    mark() {
        this.loadEmployeeSelects();
        const dateInput = document.getElementById('markAttendanceDate');
        if (dateInput) {
            dateInput.value = getTodayDate();
        }
        openModal('markAttendanceModal');
    },

    /**
     * Save attendance record
     */
    save() {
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
            showToast('Attendance already marked for this employee on this date', 'error');
            return;
        }

        // Calculate working hours
        const workingHours = calculateWorkingHours(checkIn, checkOut);

        attendance.push({
            id: generateId(),
            employeeId,
            date,
            checkIn,
            checkOut: checkOut || '',
            status,
            workingHours: Math.max(0, workingHours)
        });

        StorageManager.setAttendance(attendance);
        
        closeModal('markAttendanceModal');
        this.loadPage();
        showToast('Attendance marked successfully!', 'success');
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AttendanceModule };
}
