// ==================== DEPARTMENTS MODULE ====================

const DepartmentsModule = {
    /**
     * Load departments page
     */
    loadPage() {
        this.render();
    },

    /**
     * Render departments grid
     */
    render() {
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
                        <button class="btn btn-sm btn-primary" onclick="DepartmentsModule.edit('${dept.id}')"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="DepartmentsModule.delete('${dept.id}')"><i class="fas fa-trash"></i> Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Save department (create or update)
     */
    save() {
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

        StorageManager.setDepartments(departments);
        closeModal('departmentModal');
        document.getElementById('departmentForm').reset();
        this.loadPage();
    },

    /**
     * Edit department
     */
    edit(id) {
        const dept = departments.find(d => d.id === id);
        if (!dept) return;

        document.getElementById('departmentId').value = dept.id;
        document.getElementById('departmentName').value = dept.name;
        document.getElementById('departmentDescription').value = dept.description || '';
        document.getElementById('departmentManager').value = dept.manager || '';

        document.getElementById('departmentModalTitle').textContent = 'Edit Department';
        openModal('departmentModal');
    },

    /**
     * Delete department
     */
    delete(id) {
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
            
            StorageManager.setDepartments(departments);
            StorageManager.setEmployees(employees);
            
            this.loadPage();
            showToast('Department deleted!', 'success');
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DepartmentsModule };
}
