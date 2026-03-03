// ==================== HELPER UTILITIES ====================

/**
 * Get today's date in YYYY-MM-DD format
 */
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

/**
 * Format currency amount
 */
function formatCurrency(amount) {
    return '$' + (amount || 0).toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Calculate days between two dates
 */
function calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Calculate working hours between check-in and check-out
 */
function calculateWorkingHours(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    const [inH, inM] = checkIn.split(':').map(Number);
    const [outH, outM] = checkOut.split(':').map(Number);
    return ((outH * 60 + outM) - (inH * 60 + inM)) / 60;
}

/**
 * Generate a unique ID
 */
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

/**
 * Get employee full name by ID
 */
function getEmployeeName(employeeId) {
    const emp = employees.find(e => e.id === employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
}

/**
 * Get employee initials
 */
function getEmployeeInitials(firstName, lastName) {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

/**
 * Get department name by ID
 */
function getDepartmentName(departmentId) {
    const dept = departments.find(d => d.id === departmentId);
    return dept ? dept.name : 'Unknown';
}

/**
 * Get current month in YYYY-MM format
 */
function getCurrentMonth() {
    return getTodayDate().substring(0, 7);
}

/**
 * Truncate text with ellipsis
 */
function truncateText(text, maxLength = 50) {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Capitalize first letter
 */
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Get status color class
 */
function getStatusClass(status) {
    const classes = {
        active: 'success',
        inactive: 'secondary',
        pending: 'warning',
        approved: 'success',
        rejected: 'danger',
        present: 'success',
        late: 'warning',
        absent: 'danger',
        paid: 'success',
        unpaid: 'warning'
    };
    return classes[status] || 'secondary';
}

/**
 * Export to CSV
 */
function exportToCSV(data, filename) {
    if (!data || data.length === 0) return false;
    
    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    return true;
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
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

/**
 * Open modal
 */
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Close modal
 */
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

/**
 * Navigate to page
 */
function navigateTo(page) {
    loadPage(page);
}

/**
 * Get initials from name
 */
function getInitials(firstName, lastName) {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getTodayDate,
        formatCurrency,
        formatDate,
        calculateDays,
        calculateWorkingHours,
        generateId,
        getEmployeeName,
        getEmployeeInitials,
        getDepartmentName,
        getCurrentMonth,
        truncateText,
        debounce,
        capitalize,
        getStatusClass,
        exportToCSV,
        showToast,
        openModal,
        closeModal,
        navigateTo,
        getInitials
    };
}
