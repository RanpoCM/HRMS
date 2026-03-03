// ==================== INITIAL DATA ====================

const INITIAL_DATA = {
    employees: [
        { id: '1', firstName: 'John', lastName: 'Smith', email: 'john.smith@company.com', phone: '+1 234 567 8901', department: 'Engineering', position: 'Software Engineer', salary: 75000, hireDate: '2023-01-15', status: 'active', address: '123 Main St' },
        { id: '2', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah.j@company.com', phone: '+1 234 567 8902', department: 'HR', position: 'HR Manager', salary: 65000, hireDate: '2022-06-20', status: 'active', address: '456 Oak Ave' },
        { id: '3', firstName: 'Michael', lastName: 'Brown', email: 'michael.b@company.com', phone: '+1 234 567 8903', department: 'Marketing', position: 'Marketing Director', salary: 80000, hireDate: '2021-03-10', status: 'active', address: '789 Pine Rd' },
        { id: '4', firstName: 'Emily', lastName: 'Davis', email: 'emily.d@company.com', phone: '+1 234 567 8904', department: 'Finance', position: 'Financial Analyst', salary: 60000, hireDate: '2023-08-01', status: 'active', address: '321 Elm St' },
        { id: '5', firstName: 'David', lastName: 'Wilson', email: 'david.w@company.com', phone: '+1 234 567 8905', department: 'Engineering', position: 'Senior Developer', salary: 90000, hireDate: '2020-11-05', status: 'active', address: '654 Maple Dr' }
    ],
    
    departments: [
        { id: 'Engineering', name: 'Engineering', description: 'Software development and technical operations', manager: 'David Wilson' },
        { id: 'HR', name: 'Human Resources', description: 'Employee management and recruitment', manager: 'Sarah Johnson' },
        { id: 'Marketing', name: 'Marketing', description: 'Marketing and brand management', manager: 'Michael Brown' },
        { id: 'Finance', name: 'Finance', description: 'Financial planning and accounting', manager: 'Emily Davis' }
    ],
    
    leaveRequests: [
        { id: '1', employeeId: '1', type: 'Annual', startDate: '2024-02-15', endDate: '2024-02-20', days: 5, reason: 'Family vacation', status: 'pending' },
        { id: '2', employeeId: '2', type: 'Sick', startDate: '2024-02-10', endDate: '2024-02-12', days: 3, reason: 'Medical appointment', status: 'approved' },
        { id: '3', employeeId: '3', type: 'Personal', startDate: '2024-02-25', endDate: '2024-02-25', days: 1, reason: 'Personal matter', status: 'pending' }
    ],
    
    settings: {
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
    }
};

// Application State
let employees = [];
let departments = [];
let leaveRequests = [];
let attendance = [];
let payroll = [];
let settings = {};
let leaveBalances = {};
let currentReportType = 'employee';

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { INITIAL_DATA };
}
