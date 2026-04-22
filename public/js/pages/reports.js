// Reports Page Functionality
// Handles report generation, analytics, and data exports

class ReportsPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.reportType = document.getElementById('report-type');
    this.dateRange = document.getElementById('date-range');
    this.generateBtn = document.getElementById('generate-btn');
    this.exportBtn = document.getElementById('export-btn');
    this.reportPreview = document.getElementById('report-preview');
    this.currentReport = null;

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.setupEventListeners();
    this.loadReportTypes();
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
    if (this.generateBtn) {
      this.generateBtn.addEventListener('click', () => this.generateReport());
    }
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.exportReport());
    }
  }

  loadReportTypes() {
    this.reportTypes = [
      { id: 'attendance', name: 'Attendance Report', description: 'Daily and monthly attendance summaries' },
      { id: 'grades', name: 'Grade Report', description: 'Student performance and grade distribution' },
      { id: 'enrollment', name: 'Enrollment Report', description: 'Student enrollment statistics' },
      { id: 'financial', name: 'Financial Report', description: 'Fee collection and financial summary' },
      { id: 'teacher', name: 'Teacher Report', description: 'Teacher assignments and workload' }
    ];
  }

  async generateReport() {
    if (!this.reportType) {
      window.EliteApp.showNotification('Please select a report type', 'warning');
      return;
    }

    try {
      window.EliteApp.showLoading();

      const type = this.reportType.value;
      const dateRange = this.dateRange?.value || 'month';

      const response = await fetch(`/api/reports/${type}?range=${dateRange}`, {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to generate report');

      const data = await response.json();

      if (data.success) {
        this.currentReport = data.data;
        this.renderReport();
        window.EliteApp.showNotification('Report generated successfully', 'success');
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Report generation error:', error);
      window.EliteApp.showNotification('Failed to generate report', 'error');
      window.EliteApp.hideLoading();
    }
  }

  renderReport() {
    if (!this.reportPreview || !this.currentReport) return;

    const { title, headers, rows, summary } = this.currentReport;

    let html = `
      <div class="mb-6">
        <h3 class="text-xl font-bold text-gray-800 mb-2">${title}</h3>
        <p class="text-gray-500 text-sm">Generated: ${new Date().toLocaleDateString()}</p>
      </div>
    `;

    if (summary) {
      html += `
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          ${Object.entries(summary).map(([key, value]) => `
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm text-gray-500 capitalize">${key.replace(/([A-Z])/g, ' $1')}</div>
              <div class="text-2xl font-bold text-gray-800">${value}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (headers && rows) {
      html += `
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-gray-100">
                ${headers.map(h => `<th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">${h}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map(row => `
                <tr class="border-b border-gray-200 hover:bg-gray-50">
                  ${row.map(cell => `<td class="px-4 py-3 text-gray-600">${cell}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    this.reportPreview.innerHTML = html;
  }

  async exportReport() {
    if (!this.currentReport) {
      window.EliteApp.showNotification('Please generate a report first', 'warning');
      return;
    }

    window.EliteApp.showLoading();
    
    try {
      const response = await fetch('/api/reports/export', {
        method: 'POST',
        headers: {
          ...window.EliteApp.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(this.currentReport)
      });

      const data = await response.json();

      if (data.success) {
        const blob = new Blob([data.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report_${new Date().toISOString().split('T')[0]}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        window.EliteApp.showNotification('Report exported successfully', 'success');
      }
    } catch (error) {
      console.error('Export error:', error);
      window.EliteApp.showNotification('Failed to export report', 'error');
    } finally {
      window.EliteApp.hideLoading();
    }
  }

  async scheduleReport() {
    window.EliteApp.showNotification('Scheduling report...', 'info');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.reportsPage = new ReportsPage();
});