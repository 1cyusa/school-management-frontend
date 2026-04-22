// Teachers Page Functionality
// Handles teacher management, profiles, and subject assignments

class TeachersPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.teachersTable = document.getElementById('teachers-table');
    this.searchInput = document.getElementById('search-input');
    this.departmentFilter = document.getElementById('department-filter');
    this.addTeacherBtn = document.getElementById('add-teacher-btn');
    this.teachers = [];
    this.filteredTeachers = [];

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.loadTeachers();
    this.setupEventListeners();
  }

  initSidebar() {
    this.sidebarLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  setupEventListeners() {
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => this.filterTeachers(e.target.value));
    }
    if (this.departmentFilter) {
      this.departmentFilter.addEventListener('change', () => this.filterTeachers(this.searchInput?.value || ''));
    }
    if (this.addTeacherBtn) {
      this.addTeacherBtn.addEventListener('click', () => this.showAddTeacherModal());
    }
  }

  async loadTeachers() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/teachers', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to load teachers');

      const data = await response.json();

      if (data.success) {
        this.teachers = data.data.teachers;
        this.filteredTeachers = [...this.teachers];
        this.renderTeachers();
        this.updateCounts();
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Teachers load error:', error);
      window.EliteApp.showNotification('Unable to load teachers', 'error');
      window.EliteApp.hideLoading();
    }
  }

  renderTeachers() {
    if (!this.teachersTable) return;

    const tbody = this.teachersTable.querySelector('tbody');
    if (!tbody) return;

    if (this.filteredTeachers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No teachers found</td></tr>';
      return;
    }

    tbody.innerHTML = this.filteredTeachers.map(teacher => `
      <tr class="hover:bg-gray-50 transition-colors cursor-pointer" onclick="window.teachersPage.viewTeacher(${teacher.id})">
        <td class="px-4 py-3">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-bold">
              ${teacher.name.charAt(0)}
            </div>
            <div>
              <div class="font-medium text-gray-800">${teacher.name}</div>
              <div class="text-xs text-gray-500">${teacher.title}</div>
            </div>
          </div>
        </td>
        <td class="px-4 py-3 text-gray-600">${teacher.employeeId}</td>
        <td class="px-4 py-3 text-gray-600">${teacher.department}</td>
        <td class="px-4 py-3 text-gray-600">${teacher.subjects.join(', ')}</td>
        <td class="px-4 py-3 text-gray-600">${teacher.email}</td>
        <td class="px-4 py-3">
          <span class="px-3 py-1 rounded-full text-xs font-medium ${
            teacher.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }">${teacher.status}</span>
        </td>
      </tr>
    `).join('');
  }

  filterTeachers(query) {
    const dept = this.departmentFilter?.value || '';
    
    this.filteredTeachers = this.teachers.filter(t => {
      const matchesSearch = !query || 
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        t.employeeId.toLowerCase().includes(query.toLowerCase()) ||
        t.email.toLowerCase().includes(query.toLowerCase());
      
      const matchesDept = !dept || t.department === dept;
      
      return matchesSearch && matchesDept;
    });
    
    this.renderTeachers();
  }

  updateCounts() {
    const totalEl = document.getElementById('total-teachers');
    const activeEl = document.getElementById('active-teachers');
    const deptEl = document.getElementById('departments');

    if (totalEl) totalEl.textContent = this.teachers.length;
    if (activeEl) activeEl.textContent = this.teachers.filter(t => t.status === 'Active').length;
    if (deptEl) {
      const departments = [...new Set(this.teachers.map(t => t.department))];
      deptEl.textContent = departments.length;
    }
  }

  viewTeacher(id) {
    window.EliteApp.showNotification(`Opening teacher profile ${id}...`, 'info');
  }

  showAddTeacherModal() {
    window.EliteApp.showNotification('Opening teacher addition form...', 'info');
  }

  async exportTeachers() {
    window.EliteApp.showLoading();
    
    try {
      const response = await fetch('/api/teachers/export', {
        headers: window.EliteApp.getAuthHeaders()
      });

      const data = await response.json();

      if (data.success) {
        const blob = new Blob([data.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'teachers.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        window.EliteApp.showNotification('Teachers exported', 'success');
      }
    } catch (error) {
      console.error('Export error:', error);
      window.EliteApp.showNotification('Failed to export', 'error');
    } finally {
      window.EliteApp.hideLoading();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.teachersPage = new TeachersPage();
});