// Assignments Page Functionality
class AssignmentsPage {
  constructor() {
    this.assignmentsTable = document.getElementById('assignments-table');
    this.addAssignmentBtn = document.getElementById('add-assignment-btn');
    this.assignments = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadAssignments();
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (this.addAssignmentBtn) this.addAssignmentBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening assignment form...', 'info'));
  }

  async loadAssignments() {
    try {
      window.EliteApp.showLoading();
      this.assignments = [
        { id: 1, title: 'Algebra Homework', subject: 'Mathematics', class: 'Grade 9A', dueDate: '2026-04-22', points: 100, status: 'Active' },
        { id: 2, title: 'Essay Writing', subject: 'English', class: 'Grade 9B', dueDate: '2026-04-24', points: 50, status: 'Active' },
        { id: 3, title: 'Science Project', subject: 'Science', class: 'Grade 10A', dueDate: '2026-05-01', points: 150, status: 'Active' },
        { id: 4, title: 'History Report', subject: 'History', class: 'Grade 10B', dueDate: '2026-04-28', points: 75, status: 'Active' }
      ];
      this.renderAssignments();
      window.EliteApp.hideLoading();
    } catch (error) { console.error(error); window.EliteApp.hideLoading(); }
  }

  renderAssignments() {
    const tbody = this.assignmentsTable?.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = this.assignments.map(a => `<tr class="hover:bg-gray-50"><td class="px-4 py-3 font-medium text-gray-800">${a.title}</td><td class="px-4 py-3 text-gray-600">${a.subject}</td><td class="px-4 py-3 text-gray-600">${a.class}</td><td class="px-4 py-3 text-gray-600">${a.dueDate}</td><td class="px-4 py-3 text-gray-600">${a.points}</td><td class="px-4 py-3"><span class="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">${a.status}</span></td></tr>`).join('');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.assignmentsPage = new AssignmentsPage(); });