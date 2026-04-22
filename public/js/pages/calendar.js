// Calendar Page Functionality
class CalendarPage {
  constructor() {
    this.calendarBody = document.getElementById('calendar-body');
    this.currentMonthEl = document.getElementById('current-month');
    this.eventsList = document.getElementById('events-list');
    this.currentDate = new Date();
    this.events = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadEvents();
    this.renderCalendar();
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('prev-month')?.addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.renderCalendar(); });
    document.getElementById('next-month')?.addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.renderCalendar(); });
    document.getElementById('add-event-btn')?.addEventListener('click', () => window.EliteApp.showNotification('Opening event form...', 'info'));
  }

  loadEvents() {
    this.events = [
      { title: 'Mid-Term Exams', date: '2026-04-25', type: 'exam' },
      { title: 'Parent-Teacher Meeting', date: '2026-04-30', type: 'event' },
      { title: 'Science Fair', date: '2026-05-05', type: 'activity' },
      { title: 'Labor Day', date: '2026-05-01', type: 'holiday' }
    ];
    this.renderEventsList();
  }

  renderCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    this.currentMonthEl.textContent = `${months[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let html = '';
    let day = 1;
    
    for (let i = 0; i < 6; i++) {
      html += '<tr>';
      for (let j = 0; j < 7; j++) {
        if ((i === 0 && j < firstDay) || day > daysInMonth) {
          html += '<td class="px-2 py-4 text-center text-gray-300">-</td>';
        } else {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasEvent = this.events.some(e => e.date === dateStr);
          const isToday = new Date().toISOString().split('T')[0] === dateStr;
          html += `<td class="px-2 py-4 text-center ${isToday ? 'bg-black text-white rounded-full' : 'text-gray-700'} cursor-pointer hover:bg-gray-100">${day}${hasEvent ? '<span class="block text-xs text-blue-500">●</span>' : ''}</td>`;
          day++;
        }
      }
      html += '</tr>';
    }
    if (this.calendarBody) this.calendarBody.innerHTML = html;
  }

  renderEventsList() {
    if (!this.eventsList) return;
    this.eventsList.innerHTML = this.events.map(e => `<div class="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"><div class="text-2xl">${e.type === 'holiday' ? '🎉' : e.type === 'exam' ? '✍️' : '📅'}</div><div><p class="font-medium text-gray-800">${e.title}</p><p class="text-sm text-gray-500">${e.date}</p></div></div>`).join('');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.calendarPage = new CalendarPage(); });