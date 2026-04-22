// Grades Page Functionality
// Handles gradebook, assignments, and grade management

class GradesPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.gradebookTable = document.getElementById('gradebook-table');
    this.studentFilter = document.getElementById('student-filter');
    this.subjectFilter = document.getElementById('subject-filter');
    this.termFilter = document.getElementById('term-filter');
    this.addGradeBtn = document.getElementById('add-grade-btn');
    this.grades = [];

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.loadGrades();
    this.setupEventListeners();
  }

  initSidebar() {
    this.sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        this.sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  setupEventListeners() {
    if (this.studentFilter) {
      this.studentFilter.addEventListener('change', () => this.loadGrades());
    }
    if (this.subjectFilter) {
      this.subjectFilter.addEventListener('change', () => this.loadGrades());
    }
    if (this.termFilter) {
      this.termFilter.addEventListener('change', () => this.loadGrades());
    }
    if (this.addGradeBtn) {
      this.addGradeBtn.addEventListener('click', () => this.showAddGradeModal());
    }
  }

  async loadGrades() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/grades', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to load grades');

      const data = await response.json();

      if (data.success) {
        this.grades = data.data.grades;
        this.renderGrades();
        this.updateStatistics();
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Grades load error:', error);
      window.EliteApp.showNotification('Unable to load grades', 'error');
      window.EliteApp.hideLoading();
    }
  }

  renderGrades() {
    if (!this.gradebookTable) return;

    const tbody = this.gradebookTable.querySelector('tbody');
    if (!tbody) return;

    if (this.grades.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No grades recorded yet</td></tr>';
      return;
    }

    tbody.innerHTML = this.grades.map(grade => `
      <tr class="hover:bg-gray-50 transition-colors">
        <td class="px-4 py-3 text-gray-800">${grade.studentName}</td>
        <td class="px-4 py-3 text-gray-600">${grade.subject}</td>
        <td class="px-4 py-3 text-gray-600">${grade.assignment}</td>
        <td class="px-4 py-3 font-semibold ${this.getGradeColor(grade.grade)}">${grade.grade}</td>
        <td class="px-4 py-3 text-gray-600">${grade.maxPoints}</td>
        <td class="px-4 py-3 text-gray-500 text-sm">${grade.date}</td>
      </tr>
    `).join('');
  }

  getGradeColor(grade) {
    const score = parseInt(grade);
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  }

  updateStatistics() {
    const avgEl = document.getElementById('average-grade');
    const highestEl = document.getElementById('highest-grade');
    const lowestEl = document.getElementById('lowest-grade');
    const totalEl = document.getElementById('total-assignments');

    if (this.grades.length > 0) {
      const scores = this.grades.map(g => parseInt(g.grade));
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      const highest = Math.max(...scores);
      const lowest = Math.min(...scores);

      if (avgEl) avgEl.textContent = avg.toFixed(1);
      if (highestEl) highestEl.textContent = highest;
      if (lowestEl) lowestEl.textContent = lowest;
      if (totalEl) totalEl.textContent = this.grades.length;
    }
  }

  showAddGradeModal() {
    window.EliteApp.showNotification('Grade entry form opening...', 'info');
  }

  async exportReportCard() {
    window.EliteApp.showLoading();
    
    try {
      const response = await fetch('/api/grades/export', {
        headers: window.EliteApp.getAuthHeaders()
      });

      const data = await response.json();

      if (data.success) {
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'report_card.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
        window.EliteApp.showNotification('Report card exported', 'success');
      }
    } catch (error) {
      console.error('Export error:', error);
      window.EliteApp.showNotification('Failed to export report card', 'error');
    } finally {
      window.EliteApp.hideLoading();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.gradesPage = new GradesPage();
});