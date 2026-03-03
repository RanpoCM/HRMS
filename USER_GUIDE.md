# HRMS - User Guide

## How to Use the Human Resources Management System

### Getting Started

1. Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari)
2. The system will load with sample data automatically
3. All data is saved to your browser's localStorage

---

## Navigation

Use the **sidebar** on the left to navigate between different modules:
- **Dashboard** - Overview and statistics
- **Employees** - Manage employee records
- **Departments** - Manage departments
- **Leave Management** - Handle leave requests
- **Attendance** - Track employee attendance
- **Payroll** - Generate and manage payroll
- **Reports** - View and export reports
- **Settings** - Configure system settings

---

## Features Guide

### 1. Dashboard
- View total employees count
- View total departments count
- View pending leave requests
- View today's attendance
- See recent employees list
- See recent leave requests

### 2. Employees Module
**Add New Employee:**
1. Click "Add Employee" button
2. Fill in the form:
   - First Name (required)
   - Last Name (required)
   - Email (required)
   - Phone
   - Department (select from dropdown)
   - Position (required)
   - Salary (required)
   - Hire Date (required)
   - Status (Active/Inactive)
   - Address
3. Click "Save Employee"

**Edit Employee:**
1. Find the employee in the table
2. Click the edit icon (pencil)
3. Modify the fields
4. Click "Save Employee"

**Delete Employee:**
1. Find the employee in the table
2. Click the trash icon
3. Confirm deletion in the popup

**Search/Filter Employees:**
- Use the search box to find by name or email
- Use department dropdown to filter by department
- Use status dropdown to filter by active/inactive

---

### 3. Departments Module
**Add Department:**
1. Click "Add Department" button
2. Fill in:
   - Department Name (required)
   - Description
   - Manager
3. Click "Save Department"

**Edit/Delete Department:**
- Use the Edit/Delete buttons on each department card

---

### 4. Leave Management Module
**Request Leave:**
1. Click "Request Leave" button
2. Fill in:
   - Employee (select)
   - Leave Type (Annual, Sick, Personal, etc.)
   - Start Date
   - End Date
   - Reason
3. Click "Submit Request"

**Approve/Reject Leave:**
1. Go to Leave Management page
2. Find pending requests
3. Click checkmark (approve) or X (reject)

**Filter Leave Requests:**
- Use tabs: All, Pending, Approved, Rejected

---

### 5. Attendance Module
**Mark Attendance:**
1. Click "Mark Attendance" button
2. Attendance is recorded for today

**View Attendance:**
- Use the date filter to view specific dates
- See present, absent, and late counts

---

### 6. Payroll Module
**Generate Payroll:**
1. Click "Generate Payroll" button
2. Select month
3. Optionally select specific employee
4. Add bonus amount
5. Add deductions amount
6. Click "Generate"

**View Payroll:**
- See total salary, deductions, bonuses, and net pay
- Each employee's breakdown is shown in the table

---

### 7. Reports Module
1. Select report type (Employee, Attendance, Leave, Payroll)
2. Click "Export Report" to download data

---

### 8. Settings Module
1. Edit company information:
   - Company Name
   - Company Address
   - Phone
   - Email
2. Click "Save Settings"

---

## Data Storage

- All data is stored in your browser's **localStorage**
- Data persists between sessions
- To clear all data, clear your browser's localStorage

---

## Tips

- Use the search box in the header for quick global search
- Click the hamburger menu icon on mobile devices
- Toast notifications confirm successful actions
- Modals can be closed by clicking outside or the X button

---

## Support

For issues or questions, check the console (F12) for error messages.
