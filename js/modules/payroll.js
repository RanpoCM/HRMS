// ==================== PAYROLL MODULE ====================

const PayrollModule = {
    /**
     * Load payroll page
     */
    loadPage() {
        this.updateTotals();
        this.renderTable();
    },

    /**
     * Update payroll totals
     */
    updateTotals() {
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
    },

    /**
     * Render payroll table
     */
    renderTable() {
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
                    <td><button class="btn btn-sm btn-secondary" onclick="PayrollModule.viewSlip('${p.id}')"><i class="fas fa-file-invoice"></i></button></td>
                </tr>
            `;
        }).join('');
    },

    /**
     * Generate payroll
     */
    generate() {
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
                id: generateId(),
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

        StorageManager.setPayroll(payroll);
        
        closeModal('payrollModal');
        document.getElementById('payrollForm').reset();
        setDefaultDates();
        
        this.loadPage();
        showToast(`Payroll generated for ${employeesToProcess.length} employee(s)!`, 'success');
    },

    /**
     * View payroll slip
     */
    viewSlip(id) {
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
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PayrollModule };
}
