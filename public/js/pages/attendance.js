// Attendance Page Functionality
// Handles attendance tracking, records, and reporting

class AttendancePage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.attendanceTable = document.getElementById('attendance-table');
    this.dateFilter = document.getElementById('date-filter');
    this.classFilter = document.getElementById('class-filter');
    this.exportBtn = document.getElementById('export-btn');
    this.attendanceRecords = [];

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.loadAttendance();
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
    if (this.dateFilter) {
      this.dateFilter.addEventListener('change', () => this.loadAttendance());
    }
    if (this.classFilter) {
      this.classFilter.addEventListener('change', () => this.loadAttendance());
    }
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.exportAttendance());
    }
  }

  async loadAttendance() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/attendance', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to load attendance');

      const data = await response.json();

      if (data.success) {
        this.attendanceRecords = data.data.records;
        this.renderAttendance();
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Attendance load error:', error);
      window.EliteApp.showNotification('Unable to load attendance records', 'error');
      window.EliteApp.hideLoading();
    }
  }

  renderAttendance() {
    if (!this.attendanceTable) return;

    const tbody = this.attendanceTable.querySelector('tbody');
    if (!tbody) return;

    if (this.attendanceRecords.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">No attendance records found</td></tr>';
      return;
    }

    tbody.innerHTML = this.attendanceRecords.map(record => `
      <tr class="hover:bg-gray-50 transition-colors">
        <td class="px-4 py-3 text-gray-800">${record.studentName}</td>
        <td class="px-4 py-3 text-gray-600">${record.class}</td>
        <td class="px-4 py-3 text-gray-600">${record.date}</td>
        <td class="px-4 py-3">
          <span class="px-3 py-1 rounded-full text-xs font-medium ${
            record.status === 'Present' ? 'bg-green-100 text-green-800' :
            record.status === 'Absent' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }">${record.status}</span>
        </td>
        <td class="px-4 py-3 text-gray-500 text-sm">${record.notes || '-'}</td>
      </tr>
    `).join('');
  }

  async exportAttendance() {
    window.EliteApp.showNotification('Preparing export...', 'info');
    
    try {
      const response = await fetch('/api/attendance/export', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Export failed');

      const data = await response.json();
      
      if (data.success) {
        const blob = new Blob([data.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        window.EliteApp.showNotification('Attendance exported successfully', 'success');
      }
    } catch (error) {
      console.error('Export error:', error);
      window.EliteApp.showNotification('Failed to export attendance', 'error');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.attendancePage = new AttendancePage();
});