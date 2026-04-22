// Students Page Functionality
// Handles student management, profiles, and enrollment

class StudentsPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.studentsTable = document.getElementById('students-table');
    this.searchInput = document.getElementById('search-input');
    this.addStudentBtn = document.getElementById('add-student-btn');
    this.students = [];
    this.filteredStudents = [];

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.loadStudents();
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
      this.searchInput.addEventListener('input', (e) => this.filterStudents(e.target.value));
    }
    if (this.addStudentBtn) {
      this.addStudentBtn.addEventListener('click', () => this.showAddStudentModal());
    }
  }

  async loadStudents() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/students', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to load students');

      const data = await response.json();

      if (data.success) {
        this.students = data.data.students;
        this.filteredStudents = [...this.students];
        this.renderStudents();
        this.updateCounts();
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Students load error:', error);
      window.EliteApp.showNotification('Unable to load students', 'error');
      window.EliteApp.hideLoading();
    }
  }

  renderStudents() {
    if (!this.studentsTable) return;

    const tbody = this.studentsTable.querySelector('tbody');
    if (!tbody) return;

    if (this.filteredStudents.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No students found</td></tr>';
      return;
    }

    tbody.innerHTML = this.filteredStudents.map(student => `
      <tr class="hover:bg-gray-50 transition-colors cursor-pointer" onclick="window.studentsPage.viewStudent(${student.id})">
        <td class="px-4 py-3">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-bold">
              ${student.name.charAt(0)}
            </div>
            <span class="font-medium text-gray-800">${student.name}</span>
          </div>
        </td>
        <td class="px-4 py-3 text-gray-600">${student.studentId}</td>
        <td class="px-4 py-3 text-gray-600">${student.grade}</td>
        <td class="px-4 py-3 text-gray-600">${student.email}</td>
        <td class="px-4 py-3">
          <span class="px-3 py-1 rounded-full text-xs font-medium ${
            student.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }">${student.status}</span>
        </td>
        <td class="px-4 py-3 text-gray-500">${student.enrolledDate}</td>
      </tr>
    `).join('');
  }

  filterStudents(query) {
    if (!query) {
      this.filteredStudents = [...this.students];
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredStudents = this.students.filter(s => 
        s.name.toLowerCase().includes(lowerQuery) ||
        s.studentId.toLowerCase().includes(lowerQuery) ||
        s.email.toLowerCase().includes(lowerQuery)
      );
    }
    this.renderStudents();
  }

  updateCounts() {
    const totalEl = document.getElementById('total-students');
    const activeEl = document.getElementById('active-students');
    const newEl = document.getElementById('new-students');

    if (totalEl) totalEl.textContent = this.students.length;
    if (activeEl) activeEl.textContent = this.students.filter(s => s.status === 'Active').length;
    if (newEl) newEl.textContent = this.students.filter(s => s.isNew).length;
  }

  viewStudent(id) {
    window.EliteApp.showNotification(`Opening student profile ${id}...`, 'info');
  }

  showAddStudentModal() {
    window.EliteApp.showNotification('Opening enrollment form...', 'info');
  }

  async exportStudents() {
    window.EliteApp.showLoading();
    
    try {
      const response = await fetch('/api/students/export', {
        headers: window.EliteApp.getAuthHeaders()
      });

      const data = await response.json();

      if (data.success) {
        const blob = new Blob([data.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'students.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        window.EliteApp.showNotification('Students exported', 'success');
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
  window.studentsPage = new StudentsPage();
});