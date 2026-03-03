// ==================== STORAGE UTILITY ====================

const STORAGE_KEYS = {
    EMPLOYEES: 'hrms_employees',
    DEPARTMENTS: 'hrms_departments',
    LEAVE: 'hrms_leave',
    ATTENDANCE: 'hrms_attendance',
    PAYROLL: 'hrms_payroll',
    SETTINGS: 'hrms_settings',
    LEAVE_BALANCES: 'hrms_leave_balances'
};

class StorageManager {
    /**
     * Load all data from localStorage
     */
    static loadAll() {
        const data = {
            employees: this.getEmployees(),
            departments: this.getDepartments(),
            leaveRequests: this.getLeaveRequests(),
            attendance: this.getAttendance(),
            payroll: this.getPayroll(),
            settings: this.getSettings(),
            leaveBalances: this.getLeaveBalances()
        };
        return data;
    }

    /**
     * Save all data to localStorage
     */
    static saveAll(data) {
        this.setEmployees(data.employees);
        this.setDepartments(data.departments);
        this.setLeaveRequests(data.leaveRequests);
        this.setAttendance(data.attendance);
        this.setPayroll(data.payroll);
        this.setSettings(data.settings);
        this.setLeaveBalances(data.leaveBalances);
    }

    // Employees
    static getEmployees() {
        return this.get(STORAGE_KEYS.EMPLOYEES, INITIAL_DATA.employees);
    }

    static setEmployees(data) {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(data));
    }

    // Departments
    static getDepartments() {
        return this.get(STORAGE_KEYS.DEPARTMENTS, INITIAL_DATA.departments);
    }

    static setDepartments(data) {
        localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(data));
    }

    // Leave Requests
    static getLeaveRequests() {
        return this.get(STORAGE_KEYS.LEAVE, INITIAL_DATA.leaveRequests);
    }

    static setLeaveRequests(data) {
        localStorage.setItem(STORAGE_KEYS.LEAVE, JSON.stringify(data));
    }

    // Attendance
    static getAttendance() {
        return this.get(STORAGE_KEYS.ATTENDANCE, []);
    }

    static setAttendance(data) {
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(data));
    }

    // Payroll
    static getPayroll() {
        return this.get(STORAGE_KEYS.PAYROLL, []);
    }

    static setPayroll(data) {
        localStorage.setItem(STORAGE_KEYS.PAYROLL, JSON.stringify(data));
    }

    // Settings
    static getSettings() {
        return this.get(STORAGE_KEYS.SETTINGS, INITIAL_DATA.settings);
    }

    static setSettings(data) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
    }

    // Leave Balances
    static getLeaveBalances() {
        return this.get(STORAGE_KEYS.LEAVE_BALANCES, {});
    }

    static setLeaveBalances(data) {
        localStorage.setItem(STORAGE_KEYS.LEAVE_BALANCES, JSON.stringify(data));
    }

    // Generic get/set methods
    static get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error(`Error loading ${key} from storage:`, error);
            return defaultValue;
        }
    }

    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error saving ${key} to storage:`, error);
            return false;
        }
    }

    /**
     * Clear all HRMS data from localStorage
     */
    static clearAll() {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    /**
     * Export all data as JSON
     */
    static exportData() {
        const data = {
            employees: this.getEmployees(),
            departments: this.getDepartments(),
            leaveRequests: this.getLeaveRequests(),
            attendance: this.getAttendance(),
            payroll: this.getPayroll(),
            settings: this.getSettings(),
            leaveBalances: this.getLeaveBalances(),
            exportedAt: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    }

    /**
     * Import data from JSON
     */
    static importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.employees) this.setEmployees(data.employees);
            if (data.departments) this.setDepartments(data.departments);
            if (data.leaveRequests) this.setLeaveRequests(data.leaveRequests);
            if (data.attendance) this.setAttendance(data.attendance);
            if (data.payroll) this.setPayroll(data.payroll);
            if (data.settings) this.setSettings(data.settings);
            if (data.leaveBalances) this.setLeaveBalances(data.leaveBalances);
            return { success: true };
        } catch (error) {
            console.error('Error importing data:', error);
            return { success: false, message: error.message };
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageManager, STORAGE_KEYS };
}
