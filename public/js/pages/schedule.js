// Schedule Page Functionality
class SchedulePage {
  constructor() {
    this.timetableTable = document.getElementById('timetable-table');
    this.classSelect = document.getElementById('class-select');
    this.addScheduleBtn = document.getElementById('add-schedule-btn');
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadTimetable();
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (this.classSelect) this.classSelect.addEventListener('change', () => this.loadTimetable());
    if (this.addScheduleBtn) this.addScheduleBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening timetable form...', 'info'));
  }

  loadTimetable() {
    const periods = ['8:00 - 8:45', '9:00 - 9:45', '10:00 - 10:45', '11:00 - 11:45', '13:00 - 13:45', '14:00 - 14:45'];
    const schedule = [
      { time: periods[0], mon: 'Math', tue: 'English', wed: 'Math', thu: 'English', fri: 'History' },
      { time: periods[1], mon: 'English', tue: 'Science', wed: 'History', thu: 'Science', fri: 'Math' },
      { time: periods[2], mon: 'Science', tue: 'History', wed: 'English', thu: 'Math', fri: 'Science' },
      { time: periods[3], mon: 'History', tue: 'Math', wed: 'Science', thu: 'History', fri: 'English' },
      { time: periods[4], mon: 'Art', tue: 'PE', wed: 'Art', thu: 'PE', fri: 'Sports' },
      { time: periods[5], mon: 'Music', tue: 'Library', wed: 'Study', thu: 'Assembly', fri: 'Home Ec' }
    ];
    const tbody = this.timetableTable?.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = schedule.map(s => `<tr class="hover:bg-gray-50"><td class="px-4 py-3 text-gray-600 font-medium">${s.time}</td><td class="px-4 py-3 text-gray-800">${s.mon}</td><td class="px-4 py-3 text-gray-800">${s.tue}</td><td class="px-4 py-3 text-gray-800">${s.wed}</td><td class="px-4 py-3 text-gray-800">${s.thu}</td><td class="px-4 py-3 text-gray-800">${s.fri}</td></tr>`).join('');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.schedulePage = new SchedulePage(); });