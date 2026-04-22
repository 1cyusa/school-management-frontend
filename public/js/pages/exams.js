// Exams Page Functionality
class ExamsPage {
  constructor() {
    this.examsTable = document.getElementById('exams-table');
    this.addExamBtn = document.getElementById('add-exam-btn');
    this.exams = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadExams();
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (this.addExamBtn) this.addExamBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening exam scheduler...', 'info'));
  }

  async loadExams() {
    try {
      window.EliteApp.showLoading();
      this.exams = [
        { id: 1, name: 'Mid-Term Math', subject: 'Mathematics', class: 'Grade 9A', date: '2026-04-25', time: '09:00', status: 'Scheduled' },
        { id: 2, name: 'Mid-Term English', subject: 'English', class: 'Grade 9B', date: '2026-04-26', time: '09:00', status: 'Scheduled' },
        { id: 3, name: 'Final Science', subject: 'Science', class: 'Grade 10A', date: '2026-05-10', time: '10:00', status: 'Scheduled' },
        { id: 4, name: 'Unit Test Physics', subject: 'Physics', class: 'Grade 11A', date: '2026-05-15', time: '09:00', status: 'Scheduled' }
      ];
      this.renderExams();
      window.EliteApp.hideLoading();
    } catch (error) { console.error(error); window.EliteApp.hideLoading(); }
  }

  renderExams() {
    const tbody = this.examsTable?.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = this.exams.map(e => `<tr class="hover:bg-gray-50"><td class="px-4 py-3 font-medium text-gray-800">${e.name}</td><td class="px-4 py-3 text-gray-600">${e.subject}</td><td class="px-4 py-3 text-gray-600">${e.class}</td><td class="px-4 py-3 text-gray-600">${e.date}</td><td class="px-4 py-3 text-gray-600">${e.time}</td><td class="px-4 py-3"><span class="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">${e.status}</span></td></tr>`).join('');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.examsPage = new ExamsPage(); });